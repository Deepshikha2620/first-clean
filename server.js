const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { createHash, randomBytes } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const seedProducts = require("./products");
const { createOtpProvider } = require("./otp");

const root = __dirname;
const mediaTypes = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };
const pages = {
  "/": "index.html", "/index.html": "index.html", "/policies.html": "policies.html", "/signin": "admin.html", "/admin": "admin.html",
  "/admin.html": "admin.html", "/styles.css": "styles.css", "/admin.css": "admin.css",
  "/script.js": "script.js", "/products.js": "products.js", "/admin.js": "admin.js"
};
const nextStatus = { placed: "accepted", accepted: "delivered" };
const sessionAge = 8 * 60 * 60;
const tokenPattern = /^[a-f0-9]{64}$/;
const catalogPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const otpAge = 5 * 60;
const resendAfter = 30;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function renderCatalogCard(product) {
  const name = escapeHtml(product.name);
  const image = product.imageUrl || (product.img ? `assests/products/${encodeURIComponent(product.img)}` : "");
  const photo = image
    ? `<div class="card-img"><img src="${escapeHtml(image)}" alt="${name}" loading="lazy"></div>`
    : `<div class="card-img no-photo">${name}</div>`;
  const sizes = Object.entries(product.sizes).map(([size, price]) =>
    `<p>${escapeHtml(size)} · ₹${catalogPrice.format(price)}${product.stock?.[size] === 0 ? " · Out of stock" : ""}</p>`
  ).join("");
  return `<article class="card" id="prod-${escapeHtml(product.id)}">${photo}<div class="card-body"><h3>${name}</h3>${sizes}</div></article>`;
}

function fail(status, message, code) {
  throw Object.assign(new Error(message), { status, code });
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function textField(value, label, max, required = true) {
  if (!required && (value === undefined || value === "")) return "";
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) fail(400, `Enter a valid ${label}.`);
  return value.trim();
}

async function readJson(req, limit = 32 * 1024) {
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) fail(415, "Send JSON data.");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) fail(413, "The request is too large.");
    chunks.push(chunk);
  }
  let value;
  try { value = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { fail(400, "The request contains invalid JSON."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(400, "Send a JSON object.");
  return value;
}

function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

function orderAddress(input) {
  const address = input || {};
  const result = {
    coName: textField(address.coName, "name", 60),
    coPhone: textField(address.coPhone, "10-digit phone number", 10),
    coEmail: textField(address.coEmail, "email", 80, false),
    coAddr: textField(address.coAddr, "delivery address", 200),
    coLandmark: textField(address.coLandmark, "landmark", 80, false),
    coCity: textField(address.coCity, "city", 40),
    coPin: textField(address.coPin, "pincode", 6)
  };
  if (!/^[6-9]\d{9}$/.test(result.coPhone) || !/^[1-9]\d{5}$/.test(result.coPin)) fail(400, "Check the phone number and pincode.");
  if (result.coEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.coEmail)) fail(400, "Enter a valid email address.");
  return result;
}

function catalogVariants(variants) {
  if (!Array.isArray(variants) || variants.length < 1 || variants.length > 20) fail(400, "Enter between 1 and 20 sizes.");
  const sizes = new Map();
  const stock = new Map();
  for (const variant of variants) {
    const size = textField(variant?.size, "size", 30);
    if (sizes.has(size)) fail(400, "Each size must be unique.");
    const { price, quantity } = variant;
    const paise = Math.round(price * 100);
    if (typeof price !== "number" || !(paise > 0 && paise <= 100000000) || paise / 100 !== price) {
      fail(400, "Enter a valid price in rupees with up to two decimal places.");
    }
    if (quantity !== null && (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 1000000)) {
      fail(400, "Enter a whole stock quantity between 0 and 1,000,000, or leave it blank.");
    }
    sizes.set(size, paise / 100);
    stock.set(size, quantity);
  }
  return { sizes: Object.fromEntries(sizes), stock: Object.fromEntries(stock) };
}

function photoFile(image) {
  if (!image) return null;
  if (typeof image !== "string") fail(400, "Choose a JPEG, PNG, or WebP photo.");
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) fail(400, "Choose a JPEG, PNG, or WebP photo.");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 2 * 1024 * 1024) fail(413, "Choose a photo smaller than 2 MB.");
  const extension = match[1];
  const isJpeg = bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (!({ jpeg: isJpeg, png: isPng, webp: isWebp })[extension]) fail(400, "The photo format does not match its file type.");
  return { bytes, name: `${randomBytes(16).toString("hex")}.${extension}` };
}

function createStorefrontServer({ dataDir = path.join(root, "data"), origin, otpProvider = createOtpProvider(), adminMobile = process.env.FIRST_CLEAN_ADMIN_MOBILE } = {}) {
  if (adminMobile && !/^[6-9]\d{9}$/.test(adminMobile)) throw new Error("FIRST_CLEAN_ADMIN_MOBILE must be a 10-digit mobile number.");
  const mediaDir = path.join(dataDir, "media");
  fs.mkdirSync(mediaDir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(dataDir, "store.sqlite"));
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, tracker TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('placed','accepted','delivered')),
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customers (
      phone TEXT PRIMARY KEY, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, address TEXT
    );
  `);

  function transaction(work) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  const insertProduct = db.prepare("INSERT INTO products (id, data) VALUES (?, ?)");
  const updateProduct = db.prepare("UPDATE products SET data = ?, version = version + 1 WHERE id = ?");
  const findProduct = db.prepare("SELECT data, version FROM products WHERE id = ?");
  const listProducts = db.prepare("SELECT data, version FROM products ORDER BY rowid");
  transaction(() => {
    if (!db.prepare("PRAGMA table_info(orders)").all().some((column) => column.name === "customer_phone")) {
      db.exec("ALTER TABLE orders ADD COLUMN customer_phone TEXT REFERENCES customers(phone)");
    }
    db.exec("CREATE INDEX IF NOT EXISTS orders_by_customer ON orders(customer_phone)");
    if (db.prepare("SELECT 1 FROM products LIMIT 1").get()) return;
    for (const product of seedProducts) insertProduct.run(product.id, JSON.stringify(product));
  });
  const productFrom = (row) => ({ ...JSON.parse(row.data), version: row.version });
  const orderFrom = (row) => ({ ...JSON.parse(row.data), status: row.status, statusUpdatedAt: row.updated_at });

  const findTracking = db.prepare("SELECT id, data, status, updated_at, customer_phone FROM orders WHERE tracker = ?");
  const findOrder = db.prepare("SELECT data, status, updated_at FROM orders WHERE id = ?");
  const findCustomer = db.prepare("SELECT phone, name, address FROM customers WHERE phone = ?");
  const ordersForCustomer = db.prepare("SELECT data, status, updated_at FROM orders WHERE customer_phone = ? ORDER BY rowid DESC");
  const sessions = new Map();
  const otpChallenges = new Map();
  const otpRequests = new Map();

  function trustedOrigin(req) {
    if (origin) return req.headers.origin === origin;
    const port = server.address().port;
    return [`http://127.0.0.1:${port}`, `http://localhost:${port}`, `http://[::1]:${port}`].includes(req.headers.origin);
  }

  function localRequest(req) {
    const { address, port } = server.address();
    return !origin && ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress)
      && ["127.0.0.1", "::1"].includes(address)
      && [`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`].includes(req.headers.host);
  }

  function sessionKey(req, role) {
    const cookiePattern = role === "admin" ? /(?:^|;\s*)fc_admin=([a-f0-9]{64})(?:;|$)/ : /(?:^|;\s*)fc_customer=([a-f0-9]{64})(?:;|$)/;
    const value = cookiePattern.exec(req.headers.cookie || "")?.[1];
    return value && digest(value);
  }

  function activeSession(req, role) {
    const key = sessionKey(req, role);
    const session = sessions.get(key);
    if (session && session.expires <= Date.now()) sessions.delete(key);
    else if (session?.role === role) return session;
    return null;
  }

  function setAuthCookie(res, name, token, seconds, cookiePath) {
    const secure = origin?.startsWith("https:") ? "; Secure" : "";
    res.appendHeader("Set-Cookie", `${name}=${token}; Max-Age=${seconds}; Path=${cookiePath}; HttpOnly; SameSite=Strict${secure}`);
  }

  function sessionCookie(res, role, token, seconds) {
    setAuthCookie(res, `fc_${role}`, token, seconds, role === "admin" ? "/api/admin" : "/api");
  }

  function endSession(req, role) {
    if (activeSession(req, role)) sessions.delete(sessionKey(req, role));
  }

  function startSession(req, res, role, phone) {
    endSession(req, role);
    for (const [key, session] of sessions) if (session.expires <= Date.now()) sessions.delete(key);
    const token = randomBytes(32).toString("hex");
    sessions.set(digest(token), { role, phone, expires: Date.now() + sessionAge * 1000 });
    sessionCookie(res, role, token, sessionAge);
  }

  function limitOtpSends(req, phone) {
    const now = Date.now();
    for (const [key, entry] of otpRequests) if (entry.until <= now) otpRequests.delete(key);
    const keys = [`phone:${phone}`, `ip:${req.socket.remoteAddress}`];
    const entries = keys.map((key) => otpRequests.get(key) || { count: 0, until: now + 10 * 60 * 1000, last: 0 });
    if (entries[0].count >= 5 || entries[1].count >= 35) fail(429, "Too many code requests. Try again in 10 minutes.");
    if (now - entries[0].last < resendAfter * 1000) fail(429, "Wait 30 seconds before requesting another code.");
    entries.forEach((entry, index) => otpRequests.set(keys[index], { ...entry, count: entry.count + 1, last: now }));
  }

  function otpChallengeKey(req) {
    const value = /(?:^|;\s*)fc_otp=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || "")?.[1];
    return value && digest(value);
  }

  async function otpApi(req, res, route) {
    const available = Boolean(otpProvider && (!otpProvider.local || localRequest(req)));
    if (route === "GET /api/auth/otp") return json(res, 200, { available, local: available && otpProvider.local });
    if (!available) fail(503, "SMS sign-in is not available yet.");
    const input = await readJson(req, 2048);
    const previousKey = otpChallengeKey(req);
    if (route === "POST /api/auth/otp/request") {
      const phone = textField(input.phone, "10-digit mobile number", 10);
      const { role } = input;
      if (!/^[6-9]\d{9}$/.test(phone)) fail(400, "Enter a valid 10-digit mobile number.");
      if (role !== "customer" && role !== "admin") fail(400, "Choose Customer or Admin.");
      if (role === "admin" && !adminMobile) fail(503, "The admin mobile number has not been configured.");
      if (role === "admin" && phone !== adminMobile) fail(403, "Enter the admin mobile number.");
      limitOtpSends(req, phone);
      for (const [key, entry] of otpChallenges) if (entry.expires <= Date.now()) otpChallenges.delete(key);
      let reference;
      try { reference = await otpProvider.send(phone); }
      catch { fail(502, "The code could not be sent. Try again in a moment."); }
      const token = randomBytes(32).toString("hex");
      otpChallenges.delete(previousKey);
      otpChallenges.set(digest(token), { role, phone, reference, attempts: 0, expires: Date.now() + otpAge * 1000 });
      setAuthCookie(res, "fc_otp", token, otpAge, "/api/auth/otp");
      return json(res, 200, { resendAfter, local: otpProvider.local });
    }
    if (route === "POST /api/auth/otp/verify") {
      const challenge = otpChallenges.get(previousKey);
      if (!challenge || challenge.role !== input.role || challenge.expires <= Date.now() || challenge.attempts >= 5) {
        fail(401, "Request a new code to continue.", "otp_expired");
      }
      if (typeof input.code !== "string" || !/^\d{4,10}$/.test(input.code)) fail(400, "Enter the numbers from your code.");
      if (challenge.checking) fail(409, "The code is already being checked.");
      challenge.attempts++;
      challenge.checking = true;
      let approved;
      try { approved = await otpProvider.check(challenge.reference, input.code); }
      catch { fail(502, "The code could not be checked. Try again in a moment."); }
      finally { challenge.checking = false; }
      if (!approved) {
        if (challenge.attempts >= 5) fail(401, "Request a new code to continue.", "otp_expired");
        fail(401, "That code did not match. Try again.");
      }
      if (!otpChallenges.delete(previousKey) || challenge.expires <= Date.now()) fail(401, "Request a new code to continue.", "otp_expired");
      if (challenge.role === "customer") {
        // Keep legacy password columns available for existing databases without creating password credentials.
        db.prepare("INSERT OR IGNORE INTO customers (phone, name, salt, hash) VALUES (?, '', '', '')").run(challenge.phone);
      }
      const phoneLimit = otpRequests.get(`phone:${challenge.phone}`);
      if (phoneLimit) phoneLimit.last = 0;
      startSession(req, res, challenge.role, challenge.phone);
      setAuthCookie(res, "fc_otp", "", 0, "/api/auth/otp");
      return json(res, 200, { signedIn: true });
    }
    fail(404, "This address could not be found.");
  }

  function placeOrder(input, customer) {
    if (typeof input.requestId !== "string" || !tokenPattern.test(input.requestId)) fail(400, "Please open checkout again and retry.");
    const tracker = digest(input.requestId);
    return transaction(() => {
      const existing = findTracking.get(tracker);
      if (existing) {
        if (existing.customer_phone !== customer.phone) fail(409, "Please open checkout again and retry.");
        return orderFrom(existing);
      }

      const addr = orderAddress(input.addr);
      if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 100) fail(400, "Add at least one item to your cart.");
      const touched = new Map();
      const seen = new Set();
      let totalPaise = 0;
      const items = input.items.map((item) => {
        if (!item || typeof item.id !== "string" || typeof item.size !== "string" || !Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > 1000) fail(400, "Check the items and quantities in your cart.");
        const lineKey = JSON.stringify([item.id, item.size]);
        if (seen.has(lineKey)) fail(400, "Combine matching items before placing your order.");
        seen.add(lineKey);
        const row = findProduct.get(item.id);
        if (!row) fail(409, "A product in your cart is no longer available.", "catalog_changed");
        const product = touched.get(item.id) || JSON.parse(row.data);
        if (!Object.hasOwn(product.sizes, item.size) || product.sizes[item.size] !== item.price) {
          fail(409, "A price or size in your cart changed. Review the updated cart and submit again.", "catalog_changed");
        }
        const remaining = product.stock?.[item.size];
        if (remaining != null) {
          if (remaining < item.qty) fail(409, `${product.name} (${item.size}) has only ${remaining} left. Review the updated cart.`, "catalog_changed");
          product.stock[item.size] -= item.qty;
          touched.set(item.id, product);
        }
        const amountPaise = Math.round(product.sizes[item.size] * 100) * item.qty;
        totalPaise += amountPaise;
        return { id: item.id, name: product.name, size: item.size, qty: item.qty, amount: amountPaise / 100 };
      });
      for (const [id, product] of touched) updateProduct.run(JSON.stringify(product), id);
      const order = {
        id: `FC-${randomBytes(6).toString("hex").toUpperCase()}`, date: new Date().toISOString(),
        items, total: totalPaise / 100, addr, payment: "Cash on Delivery"
      };
      db.prepare("INSERT INTO orders (id, tracker, data, status, updated_at, customer_phone) VALUES (?, ?, ?, 'placed', ?, ?)")
        .run(order.id, tracker, JSON.stringify(order), order.date, customer.phone);
      db.prepare("UPDATE customers SET address = ?, name = CASE WHEN name = '' THEN ? ELSE name END WHERE phone = ?")
        .run(JSON.stringify(addr), addr.coName, customer.phone);
      return { ...order, status: "placed", statusUpdatedAt: order.date };
    });
  }

  async function customerApi(req, res, route) {
    const session = activeSession(req, "customer");
    const customer = session && findCustomer.get(session.phone);
    if (route === "GET /api/customer/session") {
      return json(res, 200, { customer: customer ? { name: customer.name, phone: customer.phone, address: JSON.parse(customer.address) } : null });
    }
    if (route === "POST /api/customer/logout") {
      endSession(req, "customer");
      sessionCookie(res, "customer", "", 0);
      return json(res, 200, { signedIn: false });
    }
    if (!customer) fail(401, "Sign in to your customer account first.");
    if (route === "GET /api/customer/orders") return json(res, 200, { orders: ordersForCustomer.all(customer.phone).map(orderFrom) });
    if (route === "POST /api/customer/import-orders") {
      const { keys } = await readJson(req, 8192);
      if (!Array.isArray(keys) || keys.length > 50 || keys.some((key) => typeof key !== "string" || !tokenPattern.test(key))) fail(400, "Saved orders could not be opened.");
      const imported = transaction(() => {
        const ids = [];
        for (const key of new Set(keys)) {
          const order = findTracking.get(digest(key));
          if (!order) continue;
          if (!order.customer_phone && orderFrom(order).addr.coPhone === customer.phone) {
            db.prepare("UPDATE orders SET customer_phone = ? WHERE id = ?").run(customer.phone, order.id);
            ids.push(order.id);
          } else if (order.customer_phone === customer.phone) ids.push(order.id);
        }
        return ids;
      });
      return json(res, 200, { imported });
    }
    fail(404, "This address could not be found.");
  }

  function saveProduct(input) {
    const variants = catalogVariants(input.variants);
    const name = textField(input.name, "product name", 90);
    const description = textField(input.description, "description", 500, false);
    const photo = photoFile(input.photo);
    let writtenFile;
    try {
      return transaction(() => {
        const id = input.id || `product-${randomBytes(8).toString("hex")}`;
        const existing = input.id ? findProduct.get(id) : null;
        if (input.id && !existing) fail(404, "The product could not be found.");
        if (existing && input.version !== existing.version) fail(409, "This product changed since you opened it. Reload it and try again.");
        const previous = existing ? JSON.parse(existing.data) : {};
        const product = { ...previous, id, name, description, ...variants };
        if (!existing || previous.name !== name) product.customName = true;
        if (photo) {
          writtenFile = path.join(mediaDir, photo.name);
          fs.writeFileSync(writtenFile, photo.bytes, { flag: "wx", mode: 0o600 });
          product.imageUrl = `/media/${photo.name}`;
        }
        if (existing) updateProduct.run(JSON.stringify(product), id);
        else insertProduct.run(id, JSON.stringify(product));
        return productFrom(findProduct.get(id));
      });
    } catch (error) {
      if (writtenFile) fs.rmSync(writtenFile, { force: true });
      throw error;
    }
  }

  async function adminApi(req, res, route) {
    if (route === "GET /api/admin/session") {
      return json(res, 200, { signedIn: Boolean(activeSession(req, "admin")) });
    }
    if (!activeSession(req, "admin")) fail(401, "Sign in as an admin first.");
    if (route === "POST /api/admin/logout") {
      endSession(req, "admin");
      sessionCookie(res, "admin", "", 0);
      return json(res, 200, { signedIn: false });
    }
    if (route === "POST /api/admin/products") {
      const input = await readJson(req, 3 * 1024 * 1024);
      if (input.id != null && typeof input.id !== "string") fail(400, "Enter a valid product ID.");
      return json(res, input.id ? 200 : 201, { product: saveProduct(input) });
    }
    if (route === "GET /api/admin/orders") {
      return json(res, 200, { orders: db.prepare("SELECT data, status, updated_at FROM orders ORDER BY rowid DESC").all().map(orderFrom) });
    }
    if (route === "POST /api/admin/orders/status") {
      const { id, status } = await readJson(req);
      if (typeof id !== "string" || !["accepted", "delivered"].includes(status)) fail(400, "Choose a valid order status.");
      const order = transaction(() => {
        const current = findOrder.get(id);
        if (!current) fail(404, "The order could not be found.");
        if (current.status === status) return orderFrom(current);
        if (nextStatus[current.status] !== status) fail(409, "Accept the order before marking it delivered.");
        db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), id);
        return orderFrom(findOrder.get(id));
      });
      return json(res, 200, { order });
    }
    fail(404, "This address could not be found.");
  }

  function serveFile(req, res, pathname) {
    let file;
    if (Object.hasOwn(pages, pathname)) file = path.join(root, pages[pathname]);
    else if (/^\/media\/[a-f0-9]{32}\.(jpeg|png|webp)$/.test(pathname)) file = path.join(mediaDir, path.basename(pathname));
    else if (/^\/assests\/(?:products\/)?[^/\\]+\.(?:jpeg|jpg|png|webp|mp4)$/i.test(pathname)) file = path.join(root, pathname.slice(1));
    if (!file || !fs.existsSync(file)) fail(404, "This address could not be found.");
    const ext = path.extname(file).toLowerCase();
    const size = fs.statSync(file).size;
    const contentType = mediaTypes[ext] || ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css" })[ext] + "; charset=utf-8";
    const headers = { "Content-Type": contentType, "Content-Length": size, "Cache-Control": mediaTypes[ext] ? "public, max-age=3600" : "no-cache" };
    if (ext === ".html") {
      headers["Content-Security-Policy"] = "default-src 'self'; connect-src 'self' https://formsubmit.co; frame-src https://www.google.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
    }
    if (pathname === "/" || pathname === "/index.html") {
      const cards = listProducts.all().map(productFrom).map(renderCatalogCard).join("");
      const html = fs.readFileSync(file, "utf8").replace("<!-- catalog -->", () => cards);
      headers["Content-Length"] = Buffer.byteLength(html);
      res.writeHead(200, headers);
      return res.end(req.method === "HEAD" ? undefined : html);
    }
    const range = ext === ".mp4" && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    if (ext === ".mp4") headers["Accept-Ranges"] = "bytes";
    let streamOptions;
    if (range) {
      const start = Number(range[1]);
      const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || end < start) {
        res.writeHead(416, { "Content-Range": `bytes */${size}` });
        return res.end();
      }
      headers["Content-Length"] = end - start + 1;
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
      streamOptions = { start, end };
    }
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(file, streamOptions);
    stream.on("error", () => res.destroy());
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  }

  const server = http.createServer({ requestTimeout: 20000 }, async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "same-origin");
    try {
      let pathname;
      try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
      catch { fail(400, "Invalid request address."); }
      if (pathname.includes("\0")) fail(400, "Invalid request address.");
      const route = `${req.method} ${pathname}`;
      if (pathname.startsWith("/api/")) {
        if (req.method === "POST" && (!trustedOrigin(req) || req.headers["sec-fetch-site"] === "cross-site")) fail(403, "Open the store directly to continue.");
        if (pathname === "/api/auth/otp" || pathname.startsWith("/api/auth/otp/")) return await otpApi(req, res, route);
        if (pathname.startsWith("/api/admin/")) return await adminApi(req, res, route);
        if (pathname.startsWith("/api/customer/")) return await customerApi(req, res, route);
        if (route === "GET /api/products") return json(res, 200, { products: listProducts.all().map(productFrom) });
        if (route === "POST /api/orders") {
          const customer = activeSession(req, "customer");
          if (!customer) fail(401, "Sign in to place your order.");
          return json(res, 200, { order: placeOrder(await readJson(req), customer) });
        }
        fail(404, "This address could not be found.");
      }
      if (req.method !== "GET" && req.method !== "HEAD") fail(405, "This method is unavailable.");
      serveFile(req, res, pathname);
    } catch (error) {
      if (res.headersSent || res.destroyed) return res.destroy();
      if (!error.status) console.error(error.message);
      json(res, error.status || 500, { error: error.status ? error.message : "The store could not complete the request.", code: error.code });
    }
  });
  server.on("close", () => db.close());
  return server;
}

if (require.main === module) {
  const localConfig = path.join(root, ".env");
  if (fs.existsSync(localConfig)) process.loadEnvFile(localConfig);
  const port = Number(process.env.PORT || 8000);
  const server = createStorefrontServer({
    dataDir: process.env.FIRST_CLEAN_DATA_DIR,
    origin: process.env.FIRST_CLEAN_ORIGIN
  });
  server.listen(port, process.env.FIRST_CLEAN_HOST || "127.0.0.1", () => {
    console.log(`First Clean is running at http://127.0.0.1:${server.address().port}/`);
  });
}

module.exports = { createStorefrontServer, renderCatalogCard };
