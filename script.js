// WhatsApp number used for orders (country code + number, no "+")
const WHATSAPP_NUMBER = "918084684187";

// Orders are emailed here via formsubmit.co (first order sends an activation email to this address)
const ORDER_EMAIL = "k.superfirstclean@gmail.com";

const I18N = {
  en: {
    nav_products: "Products", nav_about: "About", nav_wholesale: "Wholesale", nav_contact: "Contact", cart: "Cart",
    hero_title: "Keep your home spotlessly clean!",
    hero_sub: "Highly effective cleaning products from K. Super Clean Bihar.",
    shop_now: "SHOP NOW!", order_whatsapp: "Chat on WhatsApp", premium: "PREMIUM QUALITY",
    flip_hint: "Tap the card to reveal products", flip_back_hint: "Tap the card to flip back",
    back_kicker: "One brand. Every corner clean.", stat_products: "products", stat_germs: "germ kill", stat_cod: "available",
    our_products: "Our Products", products_sub: "Order with cash on delivery. Sign in to track your account orders.",
    and_more: "...and many more. Call us for the full list.",
    about_title: "About Us",
    about_text: "K. Super Clean Bihar is a Manufacturer & Distributor of all types of Home Cleaning Products under the brand FIRST CLEAN. We make quality, affordable products for homes, offices, hotels and shops.",
    feat1: "Premium quality at affordable price", feat2: "Manufactured in Bihar", feat3: "Home delivery available", feat4: "Wholesale & retail orders",
    wholesale_title: "Wholesale & Distributor Enquiry",
    wholesale_text: "Shopkeepers, hotels and distributors - get special wholesale prices and offers. Contact us today!",
    enquire_now: "Enquire Now", contact_title: "Contact Us", phone: "Phone", email: "Email", location: "Address", directions: "Get Directions on Google Maps",
    ph_name: "Your name", ph_phone: "Your phone number", ph_msg: "Your message / order", send_whatsapp: "Send on WhatsApp",
    footer_tag: "HIGHLY EFFECTIVE CLEANING PRODUCTS", your_cart: "Your Cart", total: "Total", checkout: "Order on WhatsApp",
    add: "Add to Cart", added: "Added!", empty: "Your cart is empty.",
    "dish-wash": ["Dish Wash", "Power of 100 lemons. Removes tough grease and leaves utensils shining."],
    "floor-cleaner": ["White Floor Cleaner", "Disinfectant floor cleaner with long-lasting fragrance for sparkling floors."],
    "toilet-cleaner": ["Toilet Cleaner", "Super Power Plus 10/10 stain removal. Kills 99.9% of germs."],
    "hand-wash": ["Hand Wash", "Gentle and germ-protection hand wash for the whole family."],
    "bathroom-cleaner": ["Bathroom Cleaner", "Removes hard water stains from tiles, taps and basins."],
    "glass-cleaner": ["Glass Cleaner", "All-in-1 Shine spray. 2X more shine for glass, mirrors, car and screens."],
    "liquid-detergent": ["Liquid Detergent", "Smart washing solution. Removes dirt and stains, keeps clothes bright."],
    "hard-cleaner": ["Hard Cleaner", "Powerful cleaner for heavy and stubborn stains."],
    "black-phenyl": ["Black Phenyle", "Black disinfectant fluid for floors, drains and toilets."],
    "white-phenyl": ["White Phenyle", "Disinfectant with fresh fragrance for floors, bathrooms and toilets."],
    "tiles-cleaner": ["Tiles Cleaner", "Germ protection and stain removal for bathroom and kitchen tiles."],
    "tap-sink-cleaner": ["Tap & Sink Cleaner", "Removes hard water marks and stains from taps and sinks."],
    wa_order: "Hello First Clean, I want to order:", wa_enquiry: "Hello First Clean, I want wholesale / distributor details.",
    wa_hello: "Hello First Clean, I want to know about your products.",
    pay_place: "Pay & Place Order", co_title: "Delivery Details", ph_phone10: "10-digit mobile number",
    ph_addr: "House no., street, area", ph_landmark: "Landmark (optional)", ph_city: "City / Town", ph_pin: "Pincode",
    co_pay: "Payment Method", pay_upi: "UPI (Google Pay / PhonePe / Paytm)", pay_cod: "Cash on Delivery (COD)",
    place_order: "Place Order", pay_now: "Pay with UPI", open_upi: "Open UPI App", scan_qr: "Or scan this QR code with any UPI app",
    ph_utr: "12-digit UPI Transaction ID (UTR)", paid_send: "I have paid - Send Order", order_done: "Order placed!",
    order_id: "Order ID", order_done_msg: "Track your order in My Orders as First Clean accepts and delivers it.",
    wa_receipt: "Send receipt to my WhatsApp", wa_owner: "Open order in WhatsApp",
    pay_online: "Pay Online - UPI / Card / Netbanking",
    pay_error: "Online payment could not start. Please try again or choose Cash on Delivery.",
    pay_verify_fail: "Payment could not be verified. If money was deducted, please contact us on WhatsApp with your Order ID.",
    my_orders: "My Orders", ph_email: "Email (to get your receipt)", orders_note: "Your saved orders and their latest status.",
    no_orders: "No orders yet.", back: "← Back", print_receipt: "Print / Save Receipt", receipt: "Order Receipt",
    bill_to: "Deliver to", item: "Item", qty: "Qty", amount: "Amount", payment: "Payment", date: "Date",
    thank_you: "Thank you for shopping with First Clean!", mail_sending: "Sending order details by email...",
    mail_sent: "Order details emailed successfully.", mail_failed: "Email could not be sent. Your order is saved.",
    sign_in: "Sign in", my_account: "My account", refresh_orders: "Refresh orders", loading_orders: "Loading your orders…",
    place_whatsapp: "Place order and open WhatsApp", open_whatsapp: "Continue to WhatsApp",
    guest_checkout: "Send your request in WhatsApp. First Clean will confirm availability and delivery in the chat.",
    guest_done: "WhatsApp order request ready", guest_done_msg: "Save this receipt for your records. First Clean will confirm your order in WhatsApp.",
    request_receipt: "Order Request Receipt", request_id: "Request reference",
    session_expired: "Your sign-in expired. You can continue with a WhatsApp request.",
    checkout_stock: "Check the size and quantity. One or more items are unavailable in the quantity selected.",
    whatsapp_opened: "Press Send in WhatsApp to share the order with First Clean.",
    whatsapp_retry: "Use the WhatsApp button below to share your order details.", sign_in_orders: "Sign in to see your orders.",
    status_placed: "Placed", status_accepted: "Order accepted", status_delivered: "Delivered", status_local: "Saved on this device",
    status_awaiting: "Awaiting shop confirmation", stock_left: "in stock", out_of_stock: "Out of stock",
    catalog_offline: "Live prices are temporarily unavailable. First Clean can confirm prices on WhatsApp.",
    checkout_unavailable: "The store could not complete the request. Please try again."
  },
  hi: {
    nav_products: "उत्पाद", nav_about: "हमारे बारे में", nav_wholesale: "होलसेल", nav_contact: "संपर्क", cart: "कार्ट",
    hero_title: "अपने घर को रखें बिल्कुल साफ़!",
    hero_sub: "के. सुपर क्लीन बिहार के अत्यधिक प्रभावी सफ़ाई उत्पाद।",
    shop_now: "अभी खरीदें!", order_whatsapp: "WhatsApp पर बात करें", premium: "प्रीमियम क्वालिटी",
    flip_hint: "उत्पाद देखने के लिए कार्ड पर टैप करें", flip_back_hint: "कार्ड वापस पलटने के लिए टैप करें",
    back_kicker: "एक ब्रांड। हर कोना साफ़।", stat_products: "उत्पाद", stat_germs: "कीटाणु नाश", stat_cod: "उपलब्ध",
    our_products: "हमारे उत्पाद", products_sub: "कैश ऑन डिलीवरी पर ऑर्डर करें। खाते से किए गए ऑर्डर की स्थिति देखने के लिए साइन इन करें।",
    and_more: "...और भी बहुत कुछ। पूरी सूची के लिए कॉल करें।",
    about_title: "हमारे बारे में",
    about_text: "के. सुपर क्लीन बिहार, FIRST CLEAN ब्रांड के अंतर्गत सभी प्रकार के घरेलू सफ़ाई उत्पादों का निर्माता और वितरक है। हम घर, ऑफिस, होटल और दुकानों के लिए अच्छी गुणवत्ता और किफ़ायती उत्पाद बनाते हैं।",
    feat1: "किफ़ायती दाम में प्रीमियम क्वालिटी", feat2: "बिहार में निर्मित", feat3: "होम डिलीवरी उपलब्ध", feat4: "होलसेल और रिटेल ऑर्डर",
    wholesale_title: "होलसेल और डिस्ट्रीब्यूटर पूछताछ",
    wholesale_text: "दुकानदार, होटल और डिस्ट्रीब्यूटर - विशेष होलसेल दाम और ऑफ़र पाएं। आज ही संपर्क करें!",
    enquire_now: "अभी पूछें", contact_title: "संपर्क करें", phone: "फ़ोन", email: "ईमेल", location: "पता", directions: "Google Maps पर रास्ता देखें",
    ph_name: "आपका नाम", ph_phone: "आपका फ़ोन नंबर", ph_msg: "आपका संदेश / ऑर्डर", send_whatsapp: "WhatsApp पर भेजें",
    footer_tag: "अत्यधिक प्रभावी सफ़ाई उत्पाद", your_cart: "आपका कार्ट", total: "कुल", checkout: "WhatsApp पर ऑर्डर करें",
    add: "कार्ट में डालें", added: "जोड़ा गया!", empty: "आपका कार्ट खाली है।",
    "dish-wash": ["डिश वॉश", "100 नींबुओं की शक्ति। ज़िद्दी चिकनाई हटाए, बर्तन चमकाए।"],
    "floor-cleaner": ["व्हाइट फ्लोर क्लीनर", "लंबे समय तक खुशबू वाला कीटाणुनाशक फ्लोर क्लीनर।"],
    "toilet-cleaner": ["टॉयलेट क्लीनर", "सुपर पावर प्लस 10/10 दाग हटाने वाला। 99.9% कीटाणु मारे।"],
    "hand-wash": ["हैंड वॉश", "पूरे परिवार के लिए कोमल और कीटाणु-सुरक्षा हैंड वॉश।"],
    "bathroom-cleaner": ["बाथरूम क्लीनर", "टाइल्स, नल और बेसिन से खारे पानी के दाग हटाए।"],
    "glass-cleaner": ["ग्लास क्लीनर", "ऑल-इन-1 शाइन स्प्रे। कांच, शीशे, कार और स्क्रीन के लिए 2X ज़्यादा चमक।"],
    "liquid-detergent": ["लिक्विड डिटरजेंट", "स्मार्ट वॉशिंग सॉल्यूशन। गंदगी और दाग हटाए, कपड़े चमकदार रखे।"],
    "hard-cleaner": ["हार्ड क्लीनर", "भारी और ज़िद्दी दागों के लिए शक्तिशाली क्लीनर।"],
    "black-phenyl": ["ब्लैक फिनाइल", "फ़र्श, नाली और टॉयलेट के लिए काला कीटाणुनाशक द्रव।"],
    "white-phenyl": ["व्हाइट फिनाइल", "फ़र्श, बाथरूम और टॉयलेट के लिए ताज़ी खुशबू वाला कीटाणुनाशक।"],
    "tiles-cleaner": ["टाइल्स क्लीनर", "बाथरूम और किचन टाइल्स के लिए कीटाणु सुरक्षा और दाग हटाने वाला।"],
    "tap-sink-cleaner": ["टैप और सिंक क्लीनर", "नल और सिंक से खारे पानी के निशान और दाग हटाए।"],
    wa_order: "नमस्ते First Clean, मुझे ऑर्डर करना है:", wa_enquiry: "नमस्ते First Clean, मुझे होलसेल / डिस्ट्रीब्यूटर जानकारी चाहिए।",
    wa_hello: "नमस्ते First Clean, मुझे आपके उत्पादों के बारे में जानना है।",
    pay_place: "भुगतान करें और ऑर्डर दें", co_title: "डिलीवरी विवरण", ph_phone10: "10 अंकों का मोबाइल नंबर",
    ph_addr: "मकान नं., गली, क्षेत्र", ph_landmark: "लैंडमार्क (वैकल्पिक)", ph_city: "शहर / कस्बा", ph_pin: "पिनकोड",
    co_pay: "भुगतान का तरीका", pay_upi: "UPI (Google Pay / PhonePe / Paytm)", pay_cod: "कैश ऑन डिलीवरी (COD)",
    place_order: "ऑर्डर करें", pay_now: "UPI से भुगतान करें", open_upi: "UPI ऐप खोलें", scan_qr: "या किसी भी UPI ऐप से यह QR कोड स्कैन करें",
    ph_utr: "12 अंकों का UPI ट्रांज़ैक्शन ID (UTR)", paid_send: "मैंने भुगतान कर दिया - ऑर्डर भेजें", order_done: "ऑर्डर हो गया!",
    order_id: "ऑर्डर ID", order_done_msg: "ऑर्डर स्वीकार होने और डिलीवरी की स्थिति मेरे ऑर्डर में देखें।",
    wa_receipt: "रसीद मेरे WhatsApp पर भेजें", wa_owner: "WhatsApp में ऑर्डर खोलें",
    pay_online: "ऑनलाइन भुगतान - UPI / कार्ड / नेटबैंकिंग",
    pay_error: "ऑनलाइन भुगतान शुरू नहीं हो सका। दोबारा कोशिश करें या कैश ऑन डिलीवरी चुनें।",
    pay_verify_fail: "भुगतान की पुष्टि नहीं हो सकी। अगर पैसे कटे हैं तो ऑर्डर ID के साथ WhatsApp पर संपर्क करें।",
    my_orders: "मेरे ऑर्डर", ph_email: "ईमेल (रसीद पाने के लिए)", orders_note: "आपके सेव किए गए ऑर्डर और उनकी ताज़ा स्थिति।",
    no_orders: "अभी कोई ऑर्डर नहीं।", back: "← वापस", print_receipt: "रसीद प्रिंट / सेव करें", receipt: "ऑर्डर रसीद",
    bill_to: "डिलीवरी पता", item: "सामान", qty: "मात्रा", amount: "राशि", payment: "भुगतान", date: "तारीख",
    thank_you: "First Clean से खरीदारी के लिए धन्यवाद!", mail_sending: "ऑर्डर विवरण ईमेल किया जा रहा है...",
    mail_sent: "ऑर्डर विवरण ईमेल हो गया।", mail_failed: "ईमेल नहीं जा सका। आपका ऑर्डर सेव है।",
    sign_in: "साइन इन", my_account: "मेरा खाता", refresh_orders: "ऑर्डर अपडेट करें", loading_orders: "ऑर्डर लोड हो रहे हैं…",
    place_whatsapp: "ऑर्डर दें और WhatsApp खोलें", open_whatsapp: "WhatsApp पर जाएँ",
    guest_checkout: "अपना अनुरोध WhatsApp पर भेजें। First Clean चैट में उपलब्धता और डिलीवरी की पुष्टि करेगा।",
    guest_done: "WhatsApp ऑर्डर अनुरोध तैयार है", guest_done_msg: "यह रसीद अपने रिकॉर्ड के लिए सेव करें। First Clean WhatsApp पर ऑर्डर की पुष्टि करेगा।",
    request_receipt: "ऑर्डर अनुरोध की रसीद", request_id: "अनुरोध नंबर",
    session_expired: "आपका साइन इन खत्म हो गया है। आप WhatsApp पर अनुरोध भेज सकते हैं।",
    checkout_stock: "साइज़ और मात्रा देखें। एक या अधिक सामान चुनी गई मात्रा में उपलब्ध नहीं हैं।",
    whatsapp_opened: "First Clean को ऑर्डर भेजने के लिए WhatsApp में Send दबाएँ।",
    whatsapp_retry: "ऑर्डर का विवरण भेजने के लिए नीचे दिए गए WhatsApp बटन का उपयोग करें।", sign_in_orders: "अपने ऑर्डर देखने के लिए साइन इन करें।",
    status_placed: "ऑर्डर मिला", status_accepted: "ऑर्डर स्वीकार हुआ", status_delivered: "डिलीवरी हुई", status_local: "इस डिवाइस पर सेव किया गया",
    status_awaiting: "दुकान की पुष्टि बाकी है", stock_left: "स्टॉक में", out_of_stock: "स्टॉक खत्म",
    catalog_offline: "ताज़ा कीमतें अभी उपलब्ध नहीं हैं। First Clean WhatsApp पर कीमतों की पुष्टि कर सकता है।",
    checkout_unavailable: "अनुरोध पूरा नहीं हो सका। कृपया दोबारा कोशिश करें।"
  }
};

function readLocal(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function readSavedCart() {
  try {
    const items = JSON.parse(readLocal("fc_cart"));
    if (Array.isArray(items)) {
      return items.filter((item) => typeof item?.id === "string" && typeof item.size === "string" && Number.isSafeInteger(item.qty) && item.qty > 0);
    }
  } catch { /* A cart from an older browser session may be unreadable. */ }
  return [];
}

let lang = readLocal("fc_lang") === "en" ? "en" : "hi";
let cart = readSavedCart();
let catalog = PRODUCTS;
let liveCatalog = false;
let customer = null;

const t = (key) => I18N[lang][key] ?? I18N.en[key];
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const productImg = (p) => p.imageUrl || (p.img ? `assests/products/${encodeURIComponent(p.img)}` : "");
const productText = (p) => [p.customName ? p.name : t(p.id)?.[0] || p.name, p.description || t(p.id)?.[1] || ""];
const findProduct = (id) => catalog.find((p) => p.id === id);
const stockLimit = (product, size) => Math.min(product?.stock?.[size] ?? 1000, 1000);
const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const money = (amount) => `₹${rupees.format(amount)}`;

async function storeApi(url, data) {
  const settings = data === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  };
  const response = await fetch(url, settings);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error || t("checkout_unavailable")), { code: result.code, status: response.status });
  return result;
}

function updateAccountLink() {
  document.getElementById("accountLinkLabel").textContent = t(customer ? "my_account" : "sign_in");
}

async function loadCustomer() {
  const { customer: profile } = await storeApi("/api/customer/session");
  if ((customer?.id || customer?.phone) !== (profile?.id || profile?.phone)) clearOrderHistory();
  customer = profile;
  updateAccountLink();
  return profile;
}

async function refreshCatalog() {
  const notice = document.getElementById("catalogMessage");
  try {
    const { products } = await storeApi("/api/products");
    if (!Array.isArray(products)) throw Error(t("catalog_offline"));
    const changed = !liveCatalog || JSON.stringify(catalog) !== JSON.stringify(products);
    liveCatalog = true;
    notice.hidden = true;
    if (changed) {
      catalog = products;
      applyLanguage();
      saveCart();
      if (!modal.hidden && !coForm.hidden) updateCheckoutSummary();
    }
  } catch (error) {
    notice.textContent = t("catalog_offline");
    notice.hidden = false;
    throw error;
  }
}

const revealer = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
    }), { threshold: 0.15 })
  : null;

function renderTicker() {
  const track = document.getElementById("tickerTrack");
  track.replaceChildren();
  // Two copies so the loop scrolls seamlessly
  for (let copy = 0; copy < 2; copy++) {
    catalog.forEach((p) => {
      const a = document.createElement("a");
      a.className = "ticker-item";
      a.href = `#prod-${p.id}`;
      if (copy) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
      if (productImg(p)) {
        const img = document.createElement("img");
        img.src = productImg(p);
        img.alt = "";
        a.appendChild(img);
      }
      a.append(productText(p)[0]);
      track.appendChild(a);
    });
  }
}

let cardUpdaters = [];

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (revealer) revealer.disconnect();
  const cards = document.createDocumentFragment();
  cardUpdaters = [];
  catalog.forEach((p, i) => {
    const [name, desc] = productText(p);
    const card = document.createElement("div");
    card.className = "card reveal";
    card.id = `prod-${p.id}`;
    card.style.setProperty("--card-delay", `${(i % 4) * 90}ms`);

    const imgBox = document.createElement("div");
    imgBox.className = "card-img";
    if (productImg(p)) {
      const img = document.createElement("img");
      img.src = productImg(p);
      img.alt = name;
      imgBox.appendChild(img);
    } else {
      imgBox.classList.add("no-photo");
      imgBox.textContent = name;
    }

    const body = document.createElement("div");
    body.className = "card-body";
    const h3 = document.createElement("h3");
    h3.textContent = name;
    const pDesc = document.createElement("p");
    pDesc.textContent = desc;
    const price = document.createElement("div");
    price.className = "price";
    const availability = el("div", "stock-message");

    const actions = document.createElement("div");
    actions.className = "card-actions";
    const select = document.createElement("select");
    Object.keys(p.sizes).forEach((s) => select.add(new Option(s, s)));

    const btn = document.createElement("button");
    btn.className = "btn btn-red";
    btn.textContent = t("add");
    btn.onclick = () => addToCart(p.id, select.value);

    const whatsapp = el("button", "btn btn-green card-whatsapp", t("checkout"));
    whatsapp.type = "button";
    whatsapp.setAttribute("aria-label", `${t("checkout")} — ${name}`);
    whatsapp.onclick = () => openCheckout({ id: p.id, size: select.value });

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";
    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Remove one ${name}`);
    const count = document.createElement("span");
    count.setAttribute("aria-live", "polite");
    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Add one more ${name}`);
    const stepBy = (delta) => {
      const idx = cart.findIndex((c) => c.id === p.id && c.size === select.value);
      if (idx >= 0) changeQty(idx, delta);
    };
    minus.onclick = () => stepBy(-1);
    plus.onclick = () => stepBy(1);
    stepper.append(minus, count, plus);

    const update = () => {
      price.textContent = money(p.sizes[select.value]);
      const stock = p.stock?.[select.value];
      availability.textContent = stock == null ? "" : stock === 0 ? t("out_of_stock") : `${stock} ${t("stock_left")}`;
      const item = cart.find((c) => c.id === p.id && c.size === select.value);
      btn.hidden = !!item;
      btn.disabled = stock === 0;
      whatsapp.disabled = stock === 0;
      stepper.hidden = !item;
      if (item) count.textContent = item.qty;
      plus.disabled = Boolean(item && item.qty >= stockLimit(p, select.value));
      card.classList.toggle("in-cart", cart.some((c) => c.id === p.id));
    };
    select.onchange = update;
    cardUpdaters.push(update);
    update();

    actions.append(select, btn, stepper, whatsapp);
    body.append(h3, pDesc, price, availability, actions);
    card.append(imgBox, body);
    cards.appendChild(card);
  });
  grid.replaceChildren(cards);
  if (revealer) for (const card of grid.children) revealer.observe(card);
  else for (const card of grid.children) card.classList.add("in");
}

function addToCart(id, size) {
  const item = cart.find((c) => c.id === id && c.size === size);
  if ((item?.qty || 0) >= stockLimit(findProduct(id), size)) return;
  if (item) item.qty++;
  else cart.push({ id, size, qty: 1 });
  saveCart();
}

function changeQty(index, delta) {
  const item = cart[index];
  if (!item || (delta > 0 && item.qty >= stockLimit(findProduct(item.id), item.size))) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
}

function itemPrice(c) {
  const p = findProduct(c.id);
  return p ? p.sizes[c.size] || 0 : 0;
}

function saveCart() {
  if (liveCatalog) cart = cart.filter((c) => Object.hasOwn(findProduct(c.id)?.sizes || {}, c.size));
  localStorage.setItem("fc_cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  cardUpdaters.forEach((u) => u());
  document.getElementById("cartCount").textContent = cart.reduce((s, c) => s + c.qty, 0);
  const box = document.getElementById("cartItems");
  box.replaceChildren();
  if (!cart.length) {
    const p = document.createElement("p");
    p.textContent = t("empty");
    box.appendChild(p);
  }
  cart.forEach((c, i) => {
    const product = findProduct(c.id);
    if (!product) return;
    const row = document.createElement("div");
    row.className = "cart-row";
    const label = document.createElement("span");
    label.textContent = `${productText(product)[0]} (${c.size})`;
    const qty = document.createElement("div");
    qty.className = "qty";
    const minus = document.createElement("button");
    minus.textContent = "-";
    minus.onclick = () => changeQty(i, -1);
    const n = document.createElement("span");
    n.textContent = c.qty;
    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => changeQty(i, 1);
    plus.disabled = c.qty >= stockLimit(product, c.size);
    const amt = document.createElement("strong");
    amt.textContent = money(itemPrice(c) * c.qty);
    qty.append(minus, n, plus);
    row.append(label, qty, amt);
    box.appendChild(row);
  });
  document.getElementById("cartTotal").textContent = rupees.format(cartTotal());
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  updateAccountLink();
  const refresh = document.getElementById("refreshOrders");
  refresh.setAttribute("aria-label", t("refresh_orders"));
  refresh.title = t("refresh_orders");
  document.getElementById("heroWhatsapp").href = waLink(t("wa_hello"));
  document.getElementById("floatWhatsapp").href = waLink(t("wa_hello"));
  document.getElementById("wholesaleWhatsapp").href = waLink(t("wa_enquiry"));
  renderProducts();
  renderTicker();
  renderFlipProducts();
  updateFlipHint();
  renderCart();
}

function toggleCart(open) {
  document.getElementById("cartDrawer").classList.toggle("open", open);
  document.getElementById("overlay").classList.toggle("show", open);
}

document.getElementById("cartBtn").onclick = () => toggleCart(true);
document.getElementById("closeCart").onclick = () => toggleCart(false);
document.getElementById("overlay").onclick = () => toggleCart(false);

const orderTotal = (items) => items.reduce((sum, c) => sum + Math.round(itemPrice(c) * 100) * c.qty, 0) / 100;
const cartTotal = () => orderTotal(cart);

// ---- Cash on Delivery checkout ----
const modal = document.getElementById("checkoutModal");
const coForm = document.getElementById("coForm");
const coDone = document.getElementById("coDone");
const ADDR_FIELDS = ["coName", "coPhone", "coEmail", "coAddr", "coLandmark", "coCity", "coPin"];
let lastOrder = null;
let checkoutSelection = null;
let checkoutProfile = null;
let checkoutOpening = false;
let orderSubmitting = false;

const coError = document.getElementById("coError");
const coSubmit = coForm.querySelector('button[type="submit"]');
const coQuantity = document.getElementById("coQty");

function showStep(step) {
  coForm.hidden = step !== coForm;
  coDone.hidden = step !== coDone;
  modal.setAttribute("aria-labelledby", step === coForm ? "coTitle" : "doneTitle");
}

function checkoutItems() {
  return checkoutSelection ? [{ ...checkoutSelection, qty: coQuantity.valueAsNumber }] : cart;
}

function canOrder(item) {
  const product = findProduct(item.id);
  return Object.hasOwn(product?.sizes || {}, item.size) && Number.isSafeInteger(item.qty)
    && item.qty >= 1 && item.qty <= stockLimit(product, item.size);
}

function updateCheckoutSummary() {
  const items = checkoutItems();
  if (checkoutSelection) coQuantity.max = stockLimit(findProduct(checkoutSelection.id), checkoutSelection.size);
  coSubmit.disabled = orderSubmitting || !items.length || !items.every(canOrder);
  const lines = items.filter((item) => findProduct(item.id)).map((item) => {
    const name = productText(findProduct(item.id))[0];
    return canOrder(item) ? `${name} (${item.size}) × ${item.qty} = ${money(orderTotal([item]))}` : `${name} (${item.size})`;
  });
  if (items.length && items.every(canOrder)) lines.push(`${t("total")}: ${money(orderTotal(items))}`);
  else lines.push(t("checkout_stock"));
  document.getElementById("coSummary").textContent = lines.join("\n");
}

function updateCheckoutMode() {
  const guest = !checkoutProfile;
  document.getElementById("guestCheckout").hidden = !guest;
  const email = document.getElementById("coEmail");
  email.hidden = guest;
  email.disabled = guest;
  if (guest) email.value = "";
  coSubmit.textContent = t(guest ? "open_whatsapp" : "place_whatsapp");
}

async function openCheckout(selection = null) {
  if ((!selection && !cart.length) || checkoutOpening || orderSubmitting) return;
  checkoutOpening = true;
  checkoutProfile = await loadCustomer().catch(() => null);
  checkoutOpening = false;
  checkoutSelection = selection;
  coQuantity.value = "1";
  coQuantity.disabled = !selection;
  document.getElementById("coQuickQuantity").hidden = !selection;

  const saved = checkoutProfile?.address || { coName: checkoutProfile?.name, coPhone: checkoutProfile?.phone, coEmail: checkoutProfile?.email };
  ADDR_FIELDS.forEach((id) => { document.getElementById(id).value = saved[id] || ""; });
  updateCheckoutMode();
  updateCheckoutSummary();
  coError.textContent = "";
  showStep(coForm);
  toggleCart(false);
  modal.hidden = false;
  (selection ? coQuantity : document.getElementById("coName")).focus();
}

coQuantity.oninput = updateCheckoutSummary;

function closeCheckout() { modal.hidden = true; }

const fullAddress = (a) => `${a.coAddr}${a.coLandmark ? `, ${a.coLandmark}` : ""}, ${a.coCity} - ${a.coPin}`;
const fmtDate = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function orderStatusBadge(order) {
  const status = order.status || "local";
  return el("span", `order-status status-${status}`, t(`status_${status}`));
}

function buildReceipt(o) {
  const r = el("div", "receipt");
  const head = el("div", "rc-head");
  const logo = el("img");
  logo.src = "assests/logo.jpeg";
  logo.alt = "First Clean";
  const shop = el("div");
  shop.append(el("strong", "", "K. Super Clean Bihar"), el("div", "", "Shastri Nagar, Road No. 6, Munger, Bihar - 811201"), el("div", "", "8084684187, 7004752147"), el("div", "", ORDER_EMAIL));
  head.append(logo, shop);

  const meta = el("div", "rc-meta");
  meta.append(
    el("h4", "", t(o.request ? "request_receipt" : "receipt")),
    el("div", "", `${t(o.request ? "request_id" : "order_id")}: ${o.id}`),
    el("div", "", `${t("date")}: ${fmtDate(o.date)}`),
    el("div", "", `${t("payment")}: ${o.payment === "Cash on Delivery" ? t("pay_cod") : o.payment}`),
    orderStatusBadge(o)
  );

  const to = el("div", "rc-to");
  to.append(el("strong", "", t("bill_to")), el("div", "", o.addr.coName), el("div", "", o.addr.coPhone));
  if (o.addr.coEmail) to.append(el("div", "", o.addr.coEmail));
  to.append(el("div", "", fullAddress(o.addr)));

  const table = el("table", "rc-table");
  const hr = el("tr");
  [t("item"), t("qty"), t("amount")].forEach((h) => hr.append(el("th", "", h)));
  table.append(hr);
  o.items.forEach((i) => {
    const tr = el("tr");
    tr.append(el("td", "", `${i.name} (${i.size})`), el("td", "", String(i.qty)), el("td", "", money(i.amount)));
    table.append(tr);
  });
  const tot = el("tr", "rc-total");
  tot.append(el("td", "", t("total")), el("td"), el("td", "", money(o.total)));
  table.append(tot);

  r.append(head, meta, to, table, el("p", "rc-thanks", t(o.request ? "guest_checkout" : "thank_you")));
  return r;
}

function printReceipt(o) {
  document.getElementById("printArea").replaceChildren(buildReceipt(o));
  window.print();
}

async function emailOrder(o) {
  const body = {
    _subject: `New Order ${o.id} - ₹${o.total}`, _template: "table", _captcha: "false",
    "Order ID": o.id, Date: fmtDate(o.date), Name: o.addr.coName, Phone: o.addr.coPhone,
    Email: o.addr.coEmail || "-", Address: fullAddress(o.addr),
    Items: o.items.map((i) => `${i.name} (${i.size}) x ${i.qty} = ₹${i.amount}`).join(" | "),
    Total: `₹${o.total}`, Payment: o.payment
  };
  // Customer gets a copy as their email receipt
  if (o.addr.coEmail) body._cc = o.addr.coEmail;
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${ORDER_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    return res.ok && String(data.success) === "true";
  } catch {
    return false;
  }
}

function receiptText(o) {
  const heading = o.request ? "WhatsApp Order Request" : "Order Receipt";
  const reference = o.request ? "Request reference" : "Order ID";
  const items = o.items.map((i, n) => `${n + 1}. ${i.name} (${i.size}) x ${i.qty} = ${money(i.amount)}`).join("\n");
  const closing = o.request ? "Please confirm availability and delivery." : "Thank you for shopping with First Clean!";
  return `*FIRST CLEAN - ${heading}*\n${reference}: *${o.id}*\nDate: ${fmtDate(o.date)}\n\n${items}\n\n` +
    `*Total: ${money(o.total)}*\nPayment: ${o.payment}\n\n` +
    `*Deliver to:*\n${o.addr.coName}\n${o.addr.coPhone}\n${fullAddress(o.addr)}\n\n${closing}`;
}

// Opens the customer's own WhatsApp "Message yourself" chat when it's their number
const sendReceiptToCustomer = (o) =>
  window.open(`https://wa.me/91${o.addr.coPhone}?text=${encodeURIComponent(receiptText(o))}`, "_blank", "noopener");

function showOrderConfirmation(order, whatsappOpened) {
  lastOrder = order;
  document.getElementById("doneTitle").textContent = t(order.request ? "guest_done" : "order_done");
  document.getElementById("doneMessage").textContent = t(order.request ? "guest_done_msg" : "order_done_msg");
  document.getElementById("doneOrders").hidden = Boolean(order.request);
  document.getElementById("waDone").hidden = Boolean(order.request);
  document.getElementById("doneReceipt").replaceChildren(buildReceipt(order));
  document.getElementById("whatsappStatus").textContent = t(whatsappOpened ? "whatsapp_opened" : "whatsapp_retry");
  const status = document.getElementById("mailStatus");
  status.textContent = order.request ? "" : t("mail_sending");
  if (!order.request) {
    emailOrder(order).then((ok) => {
      if (lastOrder === order) status.textContent = t(ok ? "mail_sent" : "mail_failed");
    });
  }
  showStep(coDone);
}

document.getElementById("payPlaceBtn").onclick = () => openCheckout();
document.getElementById("coClose").onclick = closeCheckout;
modal.onclick = (e) => { if (e.target === modal) closeCheckout(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeCheckout(); });

function checkoutRequestId(addr, items) {
  const signature = JSON.stringify({ account: checkoutProfile.id || checkoutProfile.phone, addr, items: items.map(({ id, size, qty }) => ({ id, size, qty })) });
  const previous = JSON.parse(sessionStorage.getItem("fc_checkout_attempt") || "null");
  if (previous?.signature === signature && previous.requestId) return previous.requestId;
  const requestId = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  sessionStorage.setItem("fc_checkout_attempt", JSON.stringify({ requestId, signature }));
  return requestId;
}

function whatsappOrderRequest(addr, items) {
  return {
    id: `WA-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
    date: new Date().toISOString(), status: "awaiting", payment: "Cash on Delivery", request: true, addr,
    total: orderTotal(items),
    items: items.map((item) => ({ ...item, name: findProduct(item.id).name, amount: orderTotal([item]) }))
  };
}

coForm.onsubmit = async (event) => {
  event.preventDefault();
  const selection = checkoutItems();
  if (orderSubmitting || !selection.length || !selection.every(canOrder)) return;
  const profile = checkoutProfile;
  const items = selection.map((item) => ({ ...item, price: itemPrice(item) }));
  const addr = Object.fromEntries(ADDR_FIELDS.map((id) => [id, document.getElementById(id).value.trim()]));
  orderSubmitting = true;
  coSubmit.disabled = true;
  coError.textContent = "";
  // Open the tab during the click so browsers can allow it after checkout saves.
  let whatsappTab;
  try {
    whatsappTab = window.open("about:blank", "_blank");
    if (whatsappTab) whatsappTab.opener = null;
  } catch { /* The order confirmation offers a WhatsApp button if opening the tab fails. */ }
  try {
    const { order } = profile
      ? await storeApi("/api/orders", { addr, items, requestId: checkoutRequestId(addr, items) })
      : { order: whatsappOrderRequest(addr, items) };
    if (profile !== checkoutProfile) {
      whatsappTab?.close();
      return;
    }
    if (!order) throw Error(t("checkout_unavailable"));
    let whatsappOpened = false;
    if (whatsappTab && !whatsappTab.closed) {
      try {
        whatsappTab.location.replace(waLink(receiptText(order)));
        whatsappOpened = true;
      } catch { whatsappTab.close(); }
    }
    showOrderConfirmation(order, whatsappOpened);
    if (!order.request) {
      if (!checkoutSelection) {
        for (const item of cart) {
          item.qty -= items.find((ordered) => ordered.id === item.id && ordered.size === item.size)?.qty || 0;
        }
        cart = cart.filter((item) => item.qty > 0);
        saveCart();
      }
      sessionStorage.removeItem("fc_checkout_attempt");
      refreshCatalog().catch(() => {});
    }
  } catch (error) {
    whatsappTab?.close();
    if (profile !== checkoutProfile) return;
    if (error.status === 401) {
      checkoutProfile = null;
      updateCheckoutMode();
    }
    coError.textContent = error.status === 401 ? t("session_expired") : error.message;
    if (error.code === "catalog_changed") {
      await refreshCatalog().catch(() => {});
    }
  } finally {
    orderSubmitting = false;
    updateCheckoutSummary();
  }
};

// ---- Account order history ----
const ordersModal = document.getElementById("ordersModal");
const ordersListView = document.getElementById("ordersListView");
const orderView = document.getElementById("orderView");
const ordersMessage = document.getElementById("ordersMessage");
const orderRefresh = document.getElementById("refreshOrders");
let accountOrders = [];
let viewingOrder = null;
let refreshingOrders = false;

function clearOrderHistory() {
  accountOrders = [];
  viewingOrder = null;
  document.getElementById("ordersList").replaceChildren();
  document.getElementById("orderReceipt").replaceChildren();
  document.getElementById("printArea").replaceChildren();
  ordersModal.hidden = true;
  if (checkoutProfile) {
    checkoutProfile = null;
    lastOrder = null;
    coForm.reset();
    document.getElementById("doneReceipt").replaceChildren();
    closeCheckout();
  }
}

function renderOrderList() {
  const list = document.getElementById("ordersList");
  list.replaceChildren();
  if (!accountOrders.length) list.append(el("p", "", t("no_orders")));
  accountOrders.forEach((o) => {
    const row = el("button", "order-row");
    const left = el("div");
    left.append(el("strong", "", o.id), el("div", "small", `${fmtDate(o.date)} · ${o.items.length} ${t("item")}`));
    const summary = el("div", "order-row-summary");
    summary.append(orderStatusBadge(o), el("strong", "price", money(o.total)));
    row.append(left, summary);
    row.onclick = () => showOrder(o);
    list.append(row);
  });
}

function showOrder(order) {
  viewingOrder = order;
  document.getElementById("orderReceipt").replaceChildren(buildReceipt(order));
  ordersListView.hidden = true;
  orderView.hidden = false;
}

async function refreshOrderStatuses() {
  if (refreshingOrders || !customer) return;
  const account = customer.id || customer.phone;
  refreshingOrders = true;
  orderRefresh.disabled = true;
  try {
    const { orders } = await storeApi("/api/customer/orders");
    if ((customer?.id || customer?.phone) !== account) return;
    if (!document.getElementById("ordersList").children.length || JSON.stringify(orders) !== JSON.stringify(accountOrders)) {
      accountOrders = orders;
      renderOrderList();
      const updated = viewingOrder && orders.find((order) => order.id === viewingOrder.id);
      if (!orderView.hidden && updated) showOrder(updated);
    }
    ordersMessage.textContent = "";
  } catch (error) {
    if (error.status === 401 && (customer?.id || customer?.phone) === account) {
      customer = null;
      clearOrderHistory();
      updateAccountLink();
      location.assign("/signin?next=orders");
    } else ordersMessage.textContent = error.message;
  } finally {
    refreshingOrders = false;
    orderRefresh.disabled = false;
  }
}

async function openOrders() {
  closeCheckout();
  toggleCart(false);
  try {
    if (!await loadCustomer()) return location.assign("/signin?next=orders");
    ordersMessage.textContent = t("loading_orders");
  } catch (error) { ordersMessage.textContent = error.message; }
  ordersListView.hidden = false;
  orderView.hidden = true;
  ordersModal.hidden = false;
  refreshOrderStatuses();
}

orderRefresh.onclick = refreshOrderStatuses;

setInterval(() => {
  if (!ordersModal.hidden && !document.hidden) refreshOrderStatuses();
}, 10000);

document.getElementById("ordersBtn").onclick = openOrders;
document.getElementById("doneOrders").onclick = openOrders;
document.getElementById("ordersClose").onclick = () => { ordersModal.hidden = true; };
ordersModal.onclick = (e) => { if (e.target === ordersModal) ordersModal.hidden = true; };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") ordersModal.hidden = true; });
document.getElementById("backToOrders").onclick = () => { ordersListView.hidden = false; orderView.hidden = true; };
document.getElementById("printOrder").onclick = () => printReceipt(viewingOrder);
document.getElementById("printDone").onclick = () => printReceipt(lastOrder);
document.getElementById("waOrder").onclick = () => sendReceiptToCustomer(viewingOrder);
document.getElementById("waDone").onclick = () => sendReceiptToCustomer(lastOrder);
document.getElementById("waOwnerDone").onclick = () => window.open(waLink(receiptText(lastOrder)), "_blank", "noopener");

document.getElementById("contactForm").onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("cName").value.trim();
  const phone = document.getElementById("cPhone").value.trim();
  const msg = document.getElementById("cMsg").value.trim();
  window.open(waLink(`Name: ${name}\nPhone: ${phone}\n${msg}`), "_blank", "noopener");
};

const langSelect = document.getElementById("langSelect");
langSelect.value = lang;
langSelect.onchange = () => {
  lang = langSelect.value;
  localStorage.setItem("fc_lang", lang);
  applyLanguage();
};

document.getElementById("year").textContent = new Date().getFullYear();

const flipCard = document.getElementById("flipCard");
const flipToggle = document.getElementById("flipToggle");
const flipInner = flipCard.querySelector(".flip-inner");
const flipFront = flipInner.querySelector(".flip-front");
const flipProducts = document.getElementById("flipProducts");
const backGrid = document.getElementById("backGrid");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function renderFlipProducts() {
  document.getElementById("backCount").textContent = `${catalog.length}+`;
  const revealStep = Math.min(95, 2200 / Math.max(1, catalog.length - 1));
  backGrid.replaceChildren(...catalog.map((product, index) => {
    const [name] = productText(product);
    const link = document.createElement("a");
    link.className = "back-product";
    link.href = `#prod-${product.id}`;
    link.title = name;
    link.setAttribute("aria-label", name);
    link.style.setProperty("--tile-delay", `${Math.round(index * revealStep)}ms`);

    if (productImg(product)) {
      const image = document.createElement("img");
      image.src = productImg(product);
      image.alt = "";
      link.appendChild(image);
    } else {
      link.textContent = name;
    }

    return link;
  }));
}

function updateFlipHint() {
  flipToggle.textContent = t(flipCard.classList.contains("flipped") ? "flip_back_hint" : "flip_hint");
}

function flip() {
  const isFlipped = flipCard.classList.toggle("flipped");
  flipToggle.setAttribute("aria-expanded", String(isFlipped));
  flipFront.inert = isFlipped;
  flipProducts.inert = !isFlipped;
  updateFlipHint();
}

flipCard.onpointermove = (e) => {
  if (e.pointerType !== "mouse" || reducedMotion.matches) return;
  const r = flipCard.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  flipInner.style.setProperty("--ry", `${x * 10}deg`);
  flipInner.style.setProperty("--rx", `${-y * 8}deg`);
};
flipCard.onpointerleave = () => {
  flipInner.style.setProperty("--ry", "0deg");
  flipInner.style.setProperty("--rx", "0deg");
};
let flipTimer;

function scheduleFlip() {
  clearTimeout(flipTimer);
  if (reducedMotion.matches || document.hidden) return;
  flipTimer = setTimeout(() => {
    if (!flipProducts.matches(":focus-within")) flip();
    scheduleFlip();
  }, 6500);
}

function flipManually() {
  flip();
  scheduleFlip();
}

flipToggle.onclick = flipManually;
flipCard.onclick = (event) => {
  if (!event.target.closest("a")) flipManually();
};
document.addEventListener("visibilitychange", scheduleFlip);
reducedMotion.addEventListener?.("change", scheduleFlip);

applyLanguage();
scheduleFlip();
refreshCatalog().catch(() => {});

function openRequestedView() {
  const view = location.hash;
  if (view !== "#checkout" && view !== "#orders") return false;
  history.replaceState(null, "", location.pathname + location.search);
  if (view === "#checkout") openCheckout();
  else openOrders();
  return true;
}

if (!openRequestedView()) loadCustomer().catch(() => {});
window.addEventListener("hashchange", openRequestedView);
window.addEventListener("focus", () => {
  if (modal.hidden) refreshCatalog().catch(() => {});
  loadCustomer().catch(() => {});
});
