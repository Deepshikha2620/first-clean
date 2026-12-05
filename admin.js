const byId = (id) => document.getElementById(id);
const productForm = byId("productForm");
const variants = byId("variantRows");
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const labels = { placed: "Placed", accepted: "Order accepted", delivered: "Delivered" };
let googleAvailable = false;
let signInView = 0;
let role = new URLSearchParams(location.search).get("role") === "admin" || /^\/admin(?:\.html)?$/.test(location.pathname) ? "admin" : "customer";
let activePanel = "orders";
let products = [];
let orders = [];
let orderChanges = 0;
let orderRequest = false;
let editingProduct = null;

async function api(url, data) {
  const options = data === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  };
  const response = await fetch(url, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error || "The store server could not complete the request."), { status: response.status, code: result.code });
  return result;
}

function element(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

function message(text = "", error = false) {
  byId("adminMessage").textContent = text;
  byId("adminMessage").classList.toggle("error", error);
}

function handleError(error) {
  if (error.status === 401 && !byId("dashboard").hidden) showSession().catch(() => {});
  message(error.message, true);
}

async function prepareSignIn() {
  const view = signInView;
  const status = await api("/api/auth/google");
  if (view !== signInView) return;
  googleAvailable = role === "admin" ? status.adminAvailable : status.available;
  const emailAvailable = role === "customer" && status.emailAvailable;
  const phoneAvailable = role === "customer" && status.phoneAvailable;
  byId("googleSignIn").hidden = !googleAvailable;
  byId("googleButton").disabled = !googleAvailable;
  byId("codeSignIn").hidden = !emailAvailable && !phoneAvailable;
  byId("codeChannels").hidden = !emailAvailable || !phoneAvailable;
  if (phoneAvailable || emailAvailable) showCodeChannel(phoneAvailable ? "phone" : "email");
  if (!googleAvailable && !emailAvailable && !phoneAvailable) {
    message(role === "admin"
      ? "Connect Supabase and Google and set an approved Google account to enable admin sign-in."
      : "Account sign-in is unavailable right now. You can still order on WhatsApp from your cart.", true);
  }
}

async function showSession() {
  const view = signInView;
  const session = await api("/api/admin/session");
  if (role !== "admin" || view !== signInView) return;
  byId("dashboard").hidden = !session.signedIn;
  byId("logout").hidden = !session.signedIn;
  byId("googleSignIn").hidden = true;
  if (session.signedIn) return refreshPanel();
  products = [];
  orders = [];
  byId("adminOrders").replaceChildren();
  byId("adminProducts").replaceChildren();
  productForm.hidden = true;
  productForm.reset();
  await prepareSignIn();
}

async function showCustomerSession() {
  const view = signInView;
  const { customer } = await api("/api/customer/session");
  if (role !== "customer" || view !== signInView) return;
  byId("googleSignIn").hidden = true;
  byId("codeSignIn").hidden = true;
  byId("customerAccount").hidden = !customer;
  if (!customer) return prepareSignIn();
  const next = new URLSearchParams(location.search).get("next");
  if (next === "checkout" || next === "orders") return location.replace(`/#${next}`);
  byId("customerIdentity").textContent = [customer.name, customer.email || customer.phone].filter(Boolean).join(" · ");
}

function showRole(nextRole) {
  role = nextRole;
  const view = ++signInView;
  googleAvailable = false;
  message();
  byId("customerRole").setAttribute("aria-pressed", String(role === "customer"));
  byId("adminRole").setAttribute("aria-pressed", String(role === "admin"));
  byId("accountTitle").textContent = role === "admin" ? "First Clean Admin" : "Sign in to First Clean";
  byId("googleHint").textContent = role === "admin" ? "Use the Google account approved for First Clean admin access." : "Sign in to save and track your orders.";
  byId("dashboard").hidden = true;
  byId("logout").hidden = true;
  byId("customerAccount").hidden = true;
  byId("googleSignIn").hidden = true;
  byId("googleButton").disabled = true;
  byId("codeSignIn").hidden = true;
  resetCodeSignIn();
  (role === "admin" ? showSession() : showCustomerSession()).catch((error) => {
    if (view === signInView) handleError(error);
  });
}

const codeRequestForm = byId("codeRequestForm");
const codeVerifyForm = byId("codeVerifyForm");
const codeSendButton = codeRequestForm.querySelector("button[type=submit]");
const codeVerifyButton = codeVerifyForm.querySelector("button[type=submit]");
const mobileInput = byId("signInMobile");
const emailInput = byId("signInEmail");
let codeChannel = "email";
let codeView = 0;
let codeDestination = "";
let captchaLoading;
let captchaWidget = null;

function loadPhoneCaptcha() {
  if (captchaWidget !== null) return Promise.resolve(captchaWidget);
  if (!captchaLoading) {
    captchaLoading = api("/api/auth/phone/captcha").then(async ({ siteKey }) => {
      if (!window.grecaptcha?.render) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          const timer = setTimeout(() => finish(false), 15000);
          function finish(loaded) {
            clearTimeout(timer);
            delete window.firstCleanCaptchaReady;
            if (loaded) resolve();
            else {
              script.remove();
              reject(new Error("The verification check could not load. Try again."));
            }
          }
          window.firstCleanCaptchaReady = () => finish(true);
          script.onerror = () => finish(false);
          script.src = "https://www.google.com/recaptcha/api.js?onload=firstCleanCaptchaReady&render=explicit";
          document.head.append(script);
        });
      }
      captchaWidget = window.grecaptcha.render("phoneCaptcha", { sitekey: siteKey, size: "compact" });
      return captchaWidget;
    }).finally(() => { captchaLoading = null; });
  }
  return captchaLoading;
}

function resetCodeSignIn() {
  codeView++;
  codeDestination = "";
  codeRequestForm.reset();
  codeVerifyForm.reset();
  codeRequestForm.hidden = false;
  codeVerifyForm.hidden = true;
  codeSendButton.disabled = false;
  codeVerifyButton.disabled = false;
  byId("codeStartAgain").disabled = false;
  byId("mobileChannel").disabled = false;
  byId("emailChannel").disabled = false;
  if (captchaWidget !== null) window.grecaptcha.reset(captchaWidget);
}

function showCodeChannel(channel) {
  codeChannel = channel;
  resetCodeSignIn();
  const mobile = channel === "phone";
  byId("codeTitle").textContent = mobile ? "Sign in or register with mobile" : "Sign in with an email code";
  byId("mobileChannel").setAttribute("aria-pressed", String(mobile));
  byId("emailChannel").setAttribute("aria-pressed", String(!mobile));
  byId("mobileLabel").hidden = !mobile;
  byId("mobileHint").hidden = !mobile;
  byId("phoneCaptcha").hidden = !mobile;
  byId("emailLabel").hidden = mobile;
  mobileInput.disabled = !mobile;
  emailInput.disabled = mobile;
  codeSendButton.textContent = mobile ? "Text me a code" : "Send email code";
  if (mobile) {
    const view = codeView;
    loadPhoneCaptcha().catch((error) => {
      if (view === codeView) handleError(error);
    });
  }
}

byId("mobileChannel").onclick = () => {
  if (codeChannel !== "phone") { message(); showCodeChannel("phone"); }
};
byId("emailChannel").onclick = () => {
  if (codeChannel !== "email") { message(); showCodeChannel("email"); }
};

codeRequestForm.onsubmit = async (event) => {
  event.preventDefault();
  if (role !== "customer" || byId("codeSignIn").hidden || codeRequestForm.hidden || codeSendButton.disabled) return;
  const view = codeView;
  const channel = codeChannel;
  const mobile = channel === "phone";
  const destination = (mobile ? mobileInput : emailInput).value.trim();
  codeSendButton.disabled = true;
  byId("mobileChannel").disabled = true;
  byId("emailChannel").disabled = true;
  message();
  try {
    let details = { email: destination };
    if (mobile) {
      const widget = await loadPhoneCaptcha();
      if (view !== codeView) return;
      const captcha = window.grecaptcha.getResponse(widget);
      if (!captcha) throw new Error("Complete the verification check before requesting a text code.");
      details = { phone: destination, captcha };
    }
    await api(`/api/auth/${channel}/send`, details);
    if (view !== codeView) return;
    codeDestination = destination;
    codeRequestForm.hidden = true;
    codeVerifyForm.hidden = false;
    byId("codeHint").textContent = mobile
      ? `Enter the code we sent to +91 ${destination}.`
      : `Check ${destination} for your code, including the spam folder.`;
    byId("signInCode").focus();
  } catch (error) {
    if (view === codeView) handleError(error);
  } finally {
    if (view === codeView) {
      if (mobile && captchaWidget !== null) window.grecaptcha.reset(captchaWidget);
      codeSendButton.disabled = false;
      byId("mobileChannel").disabled = false;
      byId("emailChannel").disabled = false;
    }
  }
};

codeVerifyForm.onsubmit = async (event) => {
  event.preventDefault();
  if (role !== "customer" || byId("codeSignIn").hidden || codeVerifyForm.hidden || !codeDestination || codeVerifyButton.disabled) return;
  const view = codeView;
  const code = byId("signInCode").value;
  const details = codeChannel === "phone" ? { code } : { email: codeDestination, code };
  const change = byId("codeStartAgain");
  codeVerifyButton.disabled = true;
  change.disabled = true;
  byId("mobileChannel").disabled = true;
  byId("emailChannel").disabled = true;
  message();
  try {
    await api(`/api/auth/${codeChannel}/verify`, details);
    if (view !== codeView) return;
    await showCustomerSession();
  } catch (error) {
    if (view === codeView) handleError(error);
  } finally {
    if (view === codeView) {
      codeVerifyButton.disabled = false;
      change.disabled = false;
      byId("mobileChannel").disabled = false;
      byId("emailChannel").disabled = false;
    }
  }
};

byId("codeStartAgain").onclick = () => {
  const destination = codeDestination;
  const input = codeChannel === "phone" ? mobileInput : emailInput;
  resetCodeSignIn();
  input.value = destination;
  input.focus();
  message();
};

byId("googleButton").onclick = async () => {
  if (!googleAvailable) return;
  const button = byId("googleButton");
  const requestedRole = role;
  button.disabled = true;
  message();
  try {
    const next = new URLSearchParams(location.search).get("next");
    const { url } = await api("/api/auth/google/start", { role, next });
    if (role !== requestedRole) return;
    location.assign(url);
  } catch (error) {
    if (role !== requestedRole) return;
    button.disabled = !googleAvailable;
    handleError(error);
  }
};
byId("customerRole").onclick = () => showRole("customer");
byId("adminRole").onclick = () => showRole("admin");
byId("customerLogout").onclick = async () => {
  try {
    await api("/api/customer/logout", {});
    message("Signed out.");
    await showCustomerSession();
  } catch (error) { handleError(error); }
};

byId("logout").onclick = async () => {
  try {
    await api("/api/admin/logout", {});
    message("Signed out.");
    await showSession();
  } catch (error) { handleError(error); }
};

function renderOrders(expanded = new Set()) {
  const list = byId("adminOrders");
  const filter = byId("orderFilter").value;
  const visible = orders.filter((order) => !filter || order.status === filter);
  list.replaceChildren();
  if (!visible.length) return list.append(element("p", "small", "No orders to show."));
  for (const order of visible) {
    const card = element("details", "admin-panel admin-order");
    card.dataset.id = order.id;
    card.open = expanded.has(order.id);
    const summary = element("summary");
    summary.append(element("strong", "", `${order.id} · ${order.addr.coName} · ${money.format(order.total)}`));
    summary.append(element("span", `order-status status-${order.status}`, labels[order.status]));
    const content = element("div");
    content.append(element("p", "", `Placed ${dateFormat.format(new Date(order.date))} · ${order.payment}`));
    const addr = order.addr;
    content.append(element("address", "", [addr.coPhone, addr.coEmail, addr.coAddr, addr.coLandmark, `${addr.coCity} ${addr.coPin}`].filter(Boolean).join(" · ")));
    const items = element("ul");
    for (const item of order.items) items.append(element("li", "", `${item.name} (${item.size}) × ${item.qty} · ${money.format(item.amount)}`));
    content.append(items);
    if (order.status !== "placed") content.append(element("p", "small", `Updated ${dateFormat.format(new Date(order.statusUpdatedAt))}`));
    if (order.status !== "delivered") {
      const status = order.status === "placed" ? "accepted" : "delivered";
      const button = element("button", "btn btn-green", status === "accepted" ? "Accept order" : "Mark delivered");
      button.type = "button";
      button.onclick = async () => {
        button.disabled = true;
        try {
          const result = await api("/api/admin/orders/status", { id: order.id, status });
          orderChanges++;
          orders = orders.map((entry) => entry.id === order.id ? result.order : entry);
          message(`${order.id} · ${labels[status]}`);
          renderOrders(new Set([order.id]));
        } catch (error) { handleError(error); }
        finally { button.disabled = false; }
      };
      content.append(button);
    }
    card.append(summary, content);
    list.append(card);
  }
}

function renderProducts() {
  const list = byId("adminProducts");
  list.replaceChildren();
  for (const product of products) {
    const item = element("article", "admin-panel admin-product");
    const details = element("div");
    details.append(element("h3", "", product.name));
    for (const [size, price] of Object.entries(product.sizes)) {
      const stock = product.stock?.[size];
      details.append(element("p", "", `${size} · ${money.format(price)} · ${stock == null ? "Stock untracked" : `${stock} in stock`}`));
    }
    const edit = element("button", "orders-btn", "Edit");
    edit.type = "button";
    edit.setAttribute("aria-label", `Edit ${product.name}`);
    edit.onclick = () => openProduct(product);
    item.append(details, edit);
    list.append(item);
  }
}

function addVariant(size = "", price = "", stock = "") {
  const row = element("div", "admin-variant");
  for (const field of [
    { title: "Size", name: "size", value: size, required: true, maxLength: 30, placeholder: "500 ml" },
    { title: "Price (₹)", name: "price", value: price, required: true, type: "number", min: .01, max: 1000000, step: .01 },
    { title: "Stock", name: "stock", value: stock, type: "number", min: 0, max: 1000000, step: 1 }
  ]) {
    const label = element("label", "", field.title);
    const input = element("input");
    const { title, ...attributes } = field;
    Object.assign(input, attributes);
    label.append(input);
    row.append(label);
  }
  const remove = element("button", "orders-btn", "Remove size");
  remove.type = "button";
  remove.onclick = () => { if (variants.children.length > 1) row.remove(); };
  row.append(remove);
  variants.append(row);
}

function openProduct(product = null) {
  message();
  editingProduct = product;
  productForm.reset();
  productForm.elements.name.value = product?.name || "";
  productForm.elements.description.value = product?.description || "";
  byId("productFormTitle").textContent = product ? "Edit product" : "Add product";
  variants.replaceChildren();
  if (product) {
    for (const [size, price] of Object.entries(product.sizes)) addVariant(size, price, product.stock?.[size] ?? "");
  } else addVariant();
  productForm.hidden = false;
  productForm.elements.name.focus();
}

function readPhoto(file) {
  if (!file) return Promise.resolve(null);
  if (file.size > 2 * 1024 * 1024) return Promise.reject(new Error("Choose a photo smaller than 2 MB."));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The photo could not be read."));
    reader.readAsDataURL(file);
  });
}

productForm.onsubmit = async (event) => {
  event.preventDefault();
  const button = productForm.querySelector("button:not([type])");
  button.disabled = true;
  try {
    const input = {
      id: editingProduct?.id, version: editingProduct?.version, name: productForm.elements.name.value,
      description: productForm.elements.description.value, photo: await readPhoto(productForm.elements.photo.files[0]),
      variants: Array.from(variants.children, (row) => {
        const [size, price, stock] = row.querySelectorAll("input");
        return { size: size.value, price: price.valueAsNumber, quantity: stock.value === "" ? null : stock.valueAsNumber };
      })
    };
    const { product } = await api("/api/admin/products", input);
    if (editingProduct) products = products.map((entry) => entry.id === product.id ? product : entry);
    else products.push(product);
    productForm.hidden = true;
    productForm.reset();
    renderProducts();
    message(`${product.name} saved.`);
  } catch (error) { handleError(error); }
  finally { button.disabled = false; }
};

async function refreshPanel() {
  if (activePanel === "orders") {
    if (orderRequest) return;
    orderRequest = true;
    const version = orderChanges;
    try {
      const result = await api("/api/admin/orders");
      if (version !== orderChanges || byId("dashboard").hidden) return;
      if (byId("adminOrders").children.length && JSON.stringify(orders) === JSON.stringify(result.orders)) return;
      orders = result.orders;
      const expanded = new Set(Array.from(byId("adminOrders").querySelectorAll("details[open]"), (card) => card.dataset.id));
      renderOrders(expanded);
    } finally { orderRequest = false; }
  } else {
    const result = await api("/api/products");
    products = result.products;
    renderProducts();
  }
}

function showPanel(panel) {
  activePanel = panel;
  message();
  byId("ordersPanel").hidden = panel !== "orders";
  byId("productsPanel").hidden = panel !== "products";
  byId("showOrders").setAttribute("aria-pressed", String(panel === "orders"));
  byId("showProducts").setAttribute("aria-pressed", String(panel === "products"));
  refreshPanel().catch(handleError);
}

byId("showOrders").onclick = () => showPanel("orders");
byId("showProducts").onclick = () => showPanel("products");
byId("refreshAdmin").onclick = () => refreshPanel().catch(handleError);
byId("orderFilter").onchange = () => renderOrders();
byId("newProduct").onclick = () => openProduct();
byId("cancelProduct").onclick = () => { productForm.hidden = true; productForm.reset(); };
byId("addVariant").onclick = () => { if (variants.children.length < 20) addVariant(); };
setInterval(() => {
  if (!document.hidden && !byId("dashboard").hidden && activePanel === "orders") refreshPanel().catch(handleError);
}, 10000);
showRole(role);
const authError = new URLSearchParams(location.search).get("auth");
const authMessages = {
  expired: "This sign-in attempt expired. Continue with Google again.",
  failed: "Google sign-in could not be completed. Please try again.",
  admin: "This Google account is not approved for First Clean admin access.",
  unavailable: "The store could not complete sign-in. Please try again later."
};
if (Object.hasOwn(authMessages, authError)) message(authMessages[authError], true);
