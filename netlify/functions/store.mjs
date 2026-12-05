import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import seedProducts from "../../products.js";
import values from "../../store-values.js";

export const config = { path: ["/api/products", "/media/*"] };

const { fail, textField, orderAddress, catalogVariants, photoFile } = values;
const siteDefault = "https://first-clean.netlify.app";
const callbackPath = "/api/auth/google/callback/";
const phonePath = "/api/auth/phone/";
const flowAge = 10 * 60;
const sessionAge = 8 * 60 * 60;
const hexToken = /^[a-f0-9]{64}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const userIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const indianMobile = /^\+91[6-9]\d{9}$/;
const photoName = /^[a-f0-9]{32}\.(jpeg|png|webp)$/;
const roleName = (value) => value === "admin" ? "admin" : "customer";
const nextPage = (value) => ["checkout", "orders"].includes(value) ? value : "";
const hash = (value) => createHash("sha256").update(value).digest("hex");

function urlOrigin(value, allowLocal = false) {
  try {
    const url = new URL(value);
    const secure = url.protocol === "https:" || (allowLocal && url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname));
    if (secure && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) return url.origin;
  } catch { /* Missing or invalid configuration. */ }
  return null;
}

function cookieValue(req, name) {
  const pair = (req.headers.get("cookie") || "").split(/;\s*/).find((part) => part.startsWith(`${name}=`));
  return pair?.slice(name.length + 1) || "";
}

function json(payload, status = 200, cookies = []) {
  const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(payload, { status, headers });
}

async function readJson(req, maxBytes = 32 * 1024) {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") || "")) fail(415, "Send JSON data.");
  if (Number(req.headers.get("content-length")) > maxBytes) fail(413, "The request is too large.");
  const reader = req.body?.getReader();
  if (!reader) fail(400, "Send a JSON object.");
  const chunks = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      fail(413, "The request is too large.");
    }
    chunks.push(value);
  }
  let input;
  try { input = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { fail(400, "The request contains invalid JSON."); }
  if (!input || typeof input !== "object" || Array.isArray(input)) fail(400, "Send a JSON object.");
  return input;
}

function checkout(input) {
  if (typeof input.requestId !== "string" || !hexToken.test(input.requestId)) fail(400, "Please open checkout again and retry.");
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 100) fail(400, "Add at least one item to your cart.");
  const seen = new Set();
  const items = input.items.map((item) => {
    const id = textField(item?.id, "product", 80);
    const size = textField(item.size, "size", 30);
    const { qty, price } = item;
    if (!Number.isInteger(qty) || qty < 1 || qty > 1000 || typeof price !== "number" || !(price > 0 && price <= 1000000)) {
      fail(400, "Check the items and quantities in your cart.");
    }
    const key = JSON.stringify([id, size]);
    if (seen.has(key)) fail(400, "Combine matching items before placing your order.");
    seen.add(key);
    return { id, size, price, qty };
  });
  return { id: `FC-${randomBytes(6).toString("hex").toUpperCase()}`, requestKey: hash(input.requestId), addr: orderAddress(input.addr), items };
}

function productEdit(input) {
  const editing = input.id !== undefined;
  const id = editing ? textField(input.id, "product ID", 80) : `product-${randomBytes(8).toString("hex")}`;
  if (editing && (!Number.isSafeInteger(input.version) || input.version < 1)) fail(400, "Refresh the product before editing it.");
  const product = {
    id, name: textField(input.name, "product name", 90), description: textField(input.description, "description", 500, false),
    ...catalogVariants(input.variants)
  };
  const file = photoFile(input.photo);
  const photo = file ? { name: file.name, mime: `image/${file.name.split(".").pop()}`, data: file.bytes.toString("base64") } : null;
  return { id, product, version: editing ? input.version : null, photo };
}

export function createSupabaseStore(env = process.env, send = fetch) {
  const site = urlOrigin(env.FIRST_CLEAN_ORIGIN || siteDefault, true);
  const project = urlOrigin(env.SUPABASE_URL);
  const secret = env.SUPABASE_SECRET_KEY;
  const publishable = env.SUPABASE_PUBLISHABLE_KEY;
  const adminEmail = (env.FIRST_CLEAN_ADMIN_EMAIL || "").trim().toLowerCase();
  const databaseReady = Boolean(site && project && secret?.startsWith("sb_secret_"));
  const loginReady = Boolean(databaseReady && publishable?.startsWith("sb_publishable_"));
  const googleReady = loginReady && env.FIRST_CLEAN_GOOGLE_SIGN_IN !== "0";
  const emailReady = loginReady && env.FIRST_CLEAN_EMAIL_OTP === "1";
  const firebaseKey = env.FIREBASE_SMS_API_KEY;
  const firebaseProject = env.FIREBASE_SMS_PROJECT_ID;
  const phoneReady = Boolean(databaseReady && env.FIRST_CLEAN_FIREBASE_SMS === "1"
    && /^[a-zA-Z0-9_-]{30,80}$/.test(firebaseKey || "") && /^[a-z0-9-]{6,30}$/.test(firebaseProject || ""));
  const secure = site?.startsWith("https:") ? "; Secure" : "";

  function cookie(name, value, { path = "/api", age = sessionAge, sameSite = "Strict" } = {}) {
    return `${name}=${value}; Path=${path}; Max-Age=${age}; HttpOnly; SameSite=${sameSite}${secure}`;
  }

  function sessionKey(req, role) {
    const token = cookieValue(req, `fc_${role}`);
    return hexToken.test(token) ? hash(token) : null;
  }

  function startPayload(flow, purpose = "google") {
    const payload = Buffer.from(JSON.stringify(flow)).toString("base64url");
    return `${payload}.${flowSignature(payload, purpose)}`;
  }

  function openPayload(value, purpose = "google") {
    const [payload, signature] = value.split(".");
    const maxPayload = purpose === "google" ? 1000 : 3500;
    if (!payload || !/^[a-zA-Z0-9_-]{43}$/.test(signature || "") || payload.length > maxPayload) return null;
    const signed = flowSignature(payload, purpose);
    if (!timingSafeEqual(Buffer.from(signed), Buffer.from(signature))) return null;
    try { return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); }
    catch { return null; }
  }

  function flowSignature(encoded, purpose) {
    return createHmac("sha256", secret).update(`${purpose}-flow:${encoded}`).digest("base64url");
  }

  async function rpc(action, args = {}, procedure = "first_clean_store") {
    if (!databaseReady) fail(503, "Online sign-in and checkout are waiting for Supabase configuration.", "backend_unavailable");
    const response = await send(`${project}/rest/v1/rpc/${procedure}`, {
      method: "POST", headers: { apikey: secret, "Content-Type": "application/json" },
      body: JSON.stringify({ p_action: action, p_data: { ...args, adminEmail } }), signal: AbortSignal.timeout(12000)
    });
    const result = await response.json();
    if (!response.ok) {
      if (["PT400", "PT401", "PT403", "PT404", "PT409", "PT429"].includes(result?.code)) {
        fail(Number(result.code.slice(2)), result.message, result.details === "catalog_changed" ? result.details : undefined);
      }
      fail(503, "The Supabase store is unavailable. Check that its database migration has been applied.", "backend_unavailable");
    }
    return result;
  }

  const phoneRpc = (action, args) => rpc(action, args, "first_clean_phone_store");

  function googleStart(input) {
    if (!googleReady) fail(503, "Google sign-in is unavailable right now.");
    const role = roleName(input.role);
    if (role === "admin" && !adminEmail) fail(503, "The admin Google account has not been configured.");
    const state = randomBytes(16).toString("hex");
    const verifier = randomBytes(32).toString("base64url");
    const url = new URL(`${project}/auth/v1/authorize`);
    url.search = new URLSearchParams({
      provider: "google", redirect_to: `${site}${callbackPath}${state}`,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "s256", prompt: "select_account"
    }).toString();
    const stateCookie = cookie("fc_google_flow", startPayload({ role, state, verifier, next: nextPage(input.next), expires: Date.now() + flowAge * 1000 }), {
      path: callbackPath.slice(0, -1), age: flowAge, sameSite: "Lax"
    });
    return json({ url: url.href }, 200, [stateCookie]);
  }

  async function googleCallback(req, url) {
    const flight = googleReady ? openPayload(cookieValue(req, "fc_google_flow")) : null;
    const role = roleName(flight?.role);
    const next = nextPage(flight?.next);
    const cookies = [cookie("fc_google_flow", "", { path: callbackPath.slice(0, -1), age: 0, sameSite: "Lax" })];
    function back(error) {
      const params = new URLSearchParams({ role, auth: error });
      if (next) params.set("next", next);
      const headers = new Headers({ Location: `${site}/signin?${params}`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
      for (const value of cookies) headers.append("Set-Cookie", value);
      return new Response(null, { status: 303, headers });
    }
    if (!flight || flight.expires <= Date.now() || url.pathname !== callbackPath + flight.state) return back("expired");
    const code = url.searchParams.get("code");
    if (!code || code.length > 256) return back("failed");
    try {
      const response = await send(`${project}/auth/v1/token?grant_type=pkce`, {
        method: "POST", headers: { apikey: publishable, "Content-Type": "application/json" },
        body: JSON.stringify({ auth_code: code, code_verifier: flight.verifier }), signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) return back("failed");
      const { user } = await response.json();
      const email = user?.email?.toLowerCase();
      const confirmedGoogle = user?.identities?.some((identity) => identity.provider === "google"
        && identity.identity_data?.email_verified === true && identity.identity_data.email?.toLowerCase() === email);
      if (!email || !user.email_confirmed_at || !confirmedGoogle || !userIdPattern.test(user.id || "")) return back("failed");
      if (role === "admin" && email !== adminEmail) return back("admin");
      cookies.push(await createSession(req, role, user, email));
      const destination = role === "admin" ? "/admin" : next ? `/#${next}` : "/signin";
      const headers = new Headers({ Location: site + destination, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
      for (const value of cookies) headers.append("Set-Cookie", value);
      return new Response(null, { status: 303, headers });
    } catch {
      return back("unavailable");
    }
  }

  async function createSession(req, role, user, email) {
    const token = randomBytes(32).toString("hex");
    const name = String(user.user_metadata?.full_name || user.user_metadata?.name || "").trim().slice(0, 60);
    await rpc("create_session", { role, id: user.id, email, name, session: hash(token), previous: sessionKey(req, role) });
    return cookie(`fc_${role}`, token, { path: role === "admin" ? "/api/admin" : "/api" });
  }

  async function emailOtp(req, clientIp, verify) {
    if (!emailReady) fail(503, "Email code sign-in is unavailable right now.");
    const input = await readJson(req);
    const email = textField(input.email, "email address", 254).toLowerCase();
    if (!emailPattern.test(email)) fail(400, "Enter a valid email address.");

    const token = verify ? textField(input.code, "six-digit code", 6) : "";
    if (verify && !/^\d{6}$/.test(token)) fail(400, "Enter the six-digit code from your email.");
    const headers = { apikey: secret, "Content-Type": "application/json" };
    if (isIP(clientIp || "")) headers["Sb-Forwarded-For"] = clientIp;
    const response = await send(`${project}/auth/v1/${verify ? "verify" : "otp"}`, {
      method: "POST", headers, signal: AbortSignal.timeout(12000),
      body: JSON.stringify(verify ? { email, token, type: "email" } : { email, create_user: true })
    });
    if (response.status === 429) fail(429, "Too many attempts. Wait a minute and try again.");
    if (!response.ok) {
      if (verify && [400, 401, 403, 422].includes(response.status)) fail(400, "That code is incorrect or expired. Check it or request a new code.");
      fail(503, "Email sign-in is temporarily unavailable. Please try again later.");
    }
    if (!verify) return json({ sent: true });

    const { user } = await response.json();
    if (!user?.email_confirmed_at || user.email?.toLowerCase() !== email || !userIdPattern.test(user.id || "")) {
      fail(400, "That code could not be verified. Please request a new code.");
    }
    return json({ signedIn: true }, 200, [await createSession(req, "customer", user, email)]);
  }

  async function firebase(endpoint, data) {
    const url = new URL(`https://identitytoolkit.googleapis.com/v1/${endpoint}`);
    url.searchParams.set("key", firebaseKey);
    const response = await send(url.href, {
      method: data ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Origin: site, Referer: site + "/" },
      body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(12000), redirect: "error"
    });
    return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
  }

  async function phoneCaptcha() {
    if (!phoneReady) fail(503, "Mobile sign-in is unavailable right now.");
    const result = await firebase("recaptchaParams");
    const { recaptchaSiteKey } = result.data;
    if (!result.ok || typeof recaptchaSiteKey !== "string" || !/^[a-zA-Z0-9_-]{20,128}$/.test(recaptchaSiteKey)) {
      fail(503, "Could not load the mobile verification check. Try again later.");
    }
    return json({ siteKey: recaptchaSiteKey });
  }

  async function sendPhoneCode(req) {
    if (!phoneReady) fail(503, "Mobile sign-in is unavailable right now.");
    const input = await readJson(req);
    const phoneNumber = `+91${textField(input.phone, "mobile number", 10)}`;
    if (!indianMobile.test(phoneNumber)) fail(400, "Enter a valid 10-digit Indian mobile number.");
    const recaptchaToken = textField(input.captcha, "verification check", 6000);
    const reservation = randomBytes(32).toString("hex");
    const phoneKey = createHmac("sha256", secret).update(`sms-quota:${phoneNumber}`).digest("hex");
    await phoneRpc("reserve_sms", { reservation, phoneKey });
    const result = await firebase("accounts:sendVerificationCode", { phoneNumber, recaptchaToken });
    if (!result.ok) {
      const error = String(result.data.error?.message || "").split(" : ")[0];
      if (["CAPTCHA_CHECK_FAILED", "INVALID_APP_CREDENTIAL", "MISSING_APP_CREDENTIAL", "INVALID_RECAPTCHA_TOKEN"].includes(error)) {
        await phoneRpc("release_sms", { reservation });
        fail(400, "The verification check expired or failed. Complete it again and retry.");
      }
      if (result.status === 429 || ["QUOTA_EXCEEDED", "TOO_MANY_ATTEMPTS_TRY_LATER"].includes(error)) {
        fail(429, "SMS is temporarily limited. Try again later or use another sign-in option.");
      }
      fail(503, "The store could not send a text code. Try again later or use another sign-in option.");
    }
    const { sessionInfo } = result.data;
    if (typeof sessionInfo !== "string" || !sessionInfo) fail(502, "Mobile verification could not start.");
    const flow = startPayload({ sessionInfo, phoneNumber, expires: Date.now() + flowAge * 1000 }, "phone");
    if (flow.length > 3550) fail(502, "Mobile verification could not start.");
    return json({ sent: true }, 200, [cookie("fc_phone_flow", flow, { path: phonePath, age: flowAge })]);
  }

  async function verifyPhoneCode(req) {
    if (!phoneReady) fail(503, "Mobile sign-in is unavailable right now.");
    const flow = openPayload(cookieValue(req, "fc_phone_flow"), "phone");
    if (!flow || flow.expires <= Date.now()) fail(400, "This request expired. Request a new text code.");
    const input = await readJson(req);
    const code = textField(input.code, "six-digit code", 6);
    if (!/^\d{6}$/.test(code)) fail(400, "Enter the six-digit code from your text message.");
    const result = await firebase("accounts:signInWithPhoneNumber", { sessionInfo: flow.sessionInfo, code });
    if (result.status === 429) fail(429, "Too many attempts. Please wait and try again.");
    if (!result.ok) fail(400, "That code is incorrect or expired. Check it or request a new code.");
    const { localId, phoneNumber } = result.data;
    if (typeof localId !== "string" || !localId || localId.length > 128 || phoneNumber !== flow.phoneNumber) {
      fail(400, "That code could not be verified. Please request a new code.");
    }
    const token = randomBytes(32).toString("hex");
    await phoneRpc("create_session", {
      identity: `${firebaseProject}:${localId}`, phone: phoneNumber.slice(3),
      session: hash(token), previous: sessionKey(req, "customer")
    });
    return json({ signedIn: true }, 200, [
      cookie("fc_customer", token), cookie("fc_phone_flow", "", { path: phonePath, age: 0 })
    ]);
  }

  return async function store(req, context) {
    const url = new URL(req.url);
    const route = `${req.method} ${url.pathname}`;
    try {
      if (route === "GET /api/auth/google") {
        return json({ available: googleReady, adminAvailable: googleReady && Boolean(adminEmail), emailAvailable: emailReady, phoneAvailable: phoneReady });
      }
      if (req.method === "POST" && (!site || url.origin !== site || req.headers.get("origin") !== site || req.headers.get("sec-fetch-site") === "cross-site")) {
        fail(403, "Open the store directly to continue.");
      }
      if (route === "POST /api/auth/google/start") return googleStart(await readJson(req));
      if (req.method === "GET" && url.origin === site && url.pathname.startsWith(callbackPath)) return googleCallback(req, url);
      if (route === "POST /api/auth/email/send") return await emailOtp(req, context?.ip, false);
      if (route === "POST /api/auth/email/verify") return await emailOtp(req, context?.ip, true);
      if (route === "GET /api/auth/phone/captcha") return await phoneCaptcha();
      if (route === "POST /api/auth/phone/send") return await sendPhoneCode(req);
      if (route === "POST /api/auth/phone/verify") return await verifyPhoneCode(req);

      const customer = { session: sessionKey(req, "customer") };
      const admin = { session: sessionKey(req, "admin") };
      if (route === "GET /api/products") return json({ products: databaseReady ? await rpc("catalog", { seed: seedProducts }) : seedProducts });
      if (route === "GET /api/customer/session") {
        return json(customer.session
          ? await (phoneReady ? phoneRpc("customer_session", customer) : rpc("customer_session", customer))
          : { customer: null });
      }
      if (route === "GET /api/admin/session") return json(admin.session ? await rpc("admin_session", admin) : { signedIn: false });
      if (route === "POST /api/customer/logout" || route === "POST /api/admin/logout") {
        const role = url.pathname.split("/")[2];
        const session = sessionKey(req, role);
        if (session) await rpc("logout", { role, session });
        return json({ signedIn: false }, 200, [cookie(`fc_${role}`, "", { path: role === "admin" ? "/api/admin" : "/api", age: 0 })]);
      }
      if (route === "GET /api/customer/orders") return json({ orders: await rpc("customer_orders", customer) });
      if (route === "GET /api/admin/orders") return json({ orders: await rpc("admin_orders", admin) });
      if (route === "POST /api/orders") return json({ order: await rpc("place_order", { ...checkout(await readJson(req)), ...customer }) }, 201);
      if (route === "POST /api/admin/products") {
        const input = await readJson(req, 3 * 1024 * 1024);
        return json({ product: await rpc("save_product", { ...productEdit(input), ...admin }) }, input.id ? 200 : 201);
      }
      if (route === "POST /api/admin/orders/status") {
        const input = await readJson(req);
        if (!["accepted", "delivered"].includes(input.status)) fail(400, "Choose a valid order status.");
        return json({ order: await rpc("order_status", { id: textField(input.id, "order ID", 40), status: input.status, ...admin }) });
      }
      const filename = url.pathname.slice("/media/".length);
      if (["GET", "HEAD"].includes(req.method) && url.pathname.startsWith("/media/") && photoName.test(filename)) {
        const photo = await rpc("photo", { name: filename });
        if (!photo) fail(404, "The product photo could not be found.");
        return new Response(req.method === "HEAD" ? null : Buffer.from(photo.data, "base64"), {
          headers: { "Content-Type": photo.mime, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" }
        });
      }
      fail(404, "This address could not be found.");
    } catch (error) {
      return json({ error: error.status ? error.message : "The store could not complete the request.", code: error.code }, error.status || 502);
    }
  };
}

const store = createSupabaseStore();

export default function publicStore(req, context) {
  const pathname = new URL(req.url).pathname;
  if (pathname === "/api/products" || pathname.startsWith("/media/")) return store(req, context);
  return json({ error: "This address could not be found." }, 404);
}
