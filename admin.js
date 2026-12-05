const byId = (id) => document.getElementById(id);
const otpForm = byId("otpForm");
const productForm = byId("productForm");
const variants = byId("variantRows");
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const labels = { placed: "Placed", accepted: "Order accepted", delivered: "Delivered" };
let otpAvailable = false;
let localOtp = false;
let awaitingCode = false;
let resendTimer;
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

function setOtpStage(codeStage) {
  awaitingCode = codeStage;
  byId("otpPhoneField").hidden = codeStage;
  byId("otpCodeField").hidden = !codeStage;
  byId("otpActions").hidden = !codeStage;
  otpForm.elements.phone.disabled = codeStage;
  otpForm.elements.phone.required = !codeStage;
  otpForm.elements.code.disabled = !codeStage;
  otpForm.elements.code.required = codeStage;
  otpForm.elements.code.value = "";
  byId("otpTitle").textContent = codeStage ? "Enter your one-time code" : "Enter your mobile number";
  byId("otpHint").textContent = codeStage
    ? (localOtp ? "Enter the one-time test code for this preview." : `Code sent to +91 ${otpForm.elements.phone.value}.`)
    : (localOtp ? "SMS delivery is not connected in this preview." : "We’ll send a one-time code to sign you in.");
  byId("otpSubmit").textContent = codeStage ? "Verify and sign in" : localOtp ? "Generate test code" : "Send code";
  byId("otpResend").textContent = localOtp ? "Generate another test code" : "Resend code";
}

async function prepareOtp() {
  const requestedRole = role;
  const status = await api("/api/auth/otp");
  if (role !== requestedRole) return;
  otpAvailable = status.available;
  localOtp = status.local;
  setOtpStage(false);
  byId("otpSignIn").hidden = false;
  byId("otpSubmit").disabled = !otpAvailable;
  if (!otpAvailable) message("SMS sign-in is not available yet.", true);
}

async function showSession() {
  const session = await api("/api/admin/session");
  if (role !== "admin") return;
  byId("dashboard").hidden = !session.signedIn;
  byId("logout").hidden = !session.signedIn;
  byId("otpSignIn").hidden = session.signedIn;
  if (session.signedIn) return refreshPanel();
  products = [];
  orders = [];
  byId("adminOrders").replaceChildren();
  byId("adminProducts").replaceChildren();
  productForm.hidden = true;
  productForm.reset();
  await prepareOtp();
}

async function showCustomerSession() {
  const { customer } = await api("/api/customer/session");
  if (role !== "customer") return;
  byId("otpSignIn").hidden = Boolean(customer);
  byId("customerAccount").hidden = !customer;
  if (!customer) return prepareOtp();
  const next = new URLSearchParams(location.search).get("next");
  if (next === "checkout" || next === "orders") return location.replace(`/#${next}`);
  byId("customerIdentity").textContent = [customer.name, customer.phone].filter(Boolean).join(" · ");
}

function showRole(nextRole) {
  role = nextRole;
  otpForm.reset();
  clearTimeout(resendTimer);
  setOtpStage(false);
  message();
  byId("customerRole").setAttribute("aria-pressed", String(role === "customer"));
  byId("adminRole").setAttribute("aria-pressed", String(role === "admin"));
  byId("accountTitle").textContent = role === "admin" ? "First Clean Admin" : "Sign in to First Clean";
  byId("dashboard").hidden = true;
  byId("logout").hidden = true;
  byId("customerAccount").hidden = true;
  byId("otpSubmit").disabled = true;
  (role === "admin" ? showSession() : showCustomerSession()).catch(handleError);
}

async function requestCode() {
  const requestedRole = role;
  const result = await api("/api/auth/otp/request", { role, phone: otpForm.elements.phone.value.trim() });
  if (role !== requestedRole) return;
  localOtp = result.local;
  setOtpStage(true);
  otpForm.elements.code.focus();
  const resend = byId("otpResend");
  resend.disabled = true;
  clearTimeout(resendTimer);
  resendTimer = setTimeout(() => { resend.disabled = false; }, result.resendAfter * 1000);
}

otpForm.onsubmit = async (event) => {
  event.preventDefault();
  if (!otpAvailable) return;
  const button = byId("otpSubmit");
  const requestedRole = role;
  button.disabled = true;
  message();
  try {
    if (!awaitingCode) {
      await requestCode();
    } else {
      await api("/api/auth/otp/verify", { role, code: otpForm.elements.code.value.trim() });
      if (role !== requestedRole) return;
      otpForm.reset();
      await (role === "admin" ? showSession() : showCustomerSession());
    }
  } catch (error) {
    if (role === requestedRole) {
      if (error.code === "otp_expired") byId("otpResend").disabled = false;
      handleError(error);
    }
  } finally {
    if (role === requestedRole) button.disabled = !otpAvailable;
  }
};

byId("otpEdit").onclick = () => {
  message();
  setOtpStage(false);
  otpForm.elements.phone.focus();
};
byId("otpResend").onclick = async () => {
  const button = byId("otpResend");
  button.disabled = true;
  message();
  try { await requestCode(); }
  catch (error) {
    handleError(error);
    button.disabled = false;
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
