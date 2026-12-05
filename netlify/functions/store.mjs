export const config = { path: ["/api/*", "/media/*"] };

const storeCookie = /^fc_(?:customer|admin|otp)=/;
const maxBodyBytes = 3 * 1024 * 1024;

function problem(message, status, code) {
  return Response.json({ error: message, code }, { status, headers: { "Cache-Control": "no-store" } });
}

function backendOrigin(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) return url.origin;
  } catch { /* The backend is not configured. */ }
  return null;
}

export default async function store(request) {
  const incoming = new URL(request.url);
  const api = /^\/api\/[a-z0-9/-]+$/.test(incoming.pathname);
  const image = /^\/media\/[a-f0-9]{32}\.(jpeg|png|webp)$/.test(incoming.pathname);
  if (!api && !image) return problem("This address could not be found.", 404);
  if (!["GET", "HEAD", "POST"].includes(request.method) || (image && request.method === "POST")) {
    return problem("This method is unavailable.", 405);
  }

  const backend = backendOrigin(process.env.FIRST_CLEAN_BACKEND_URL);
  if (!backend || backend === incoming.origin) {
    return problem("Online sign-in and checkout are temporarily unavailable.", 503, "backend_unavailable");
  }

  const headers = new Headers();
  let body;
  if (request.method === "POST") {
    if (request.headers.get("origin") !== incoming.origin || request.headers.get("sec-fetch-site") === "cross-site") {
      return problem("Open the store directly to continue.", 403);
    }
    const contentType = request.headers.get("content-type") || "";
    if (!/^application\/json\b/i.test(contentType)) return problem("Send JSON data.", 415);
    if (Number(request.headers.get("content-length")) > maxBodyBytes) return problem("The request is too large.", 413);
    body = await request.arrayBuffer();
    if (body.byteLength > maxBodyBytes) return problem("The request is too large.", 413);
    headers.set("Content-Type", contentType);
    headers.set("Origin", incoming.origin);
  }
  if (api) {
    const cookies = (request.headers.get("cookie") || "").split(/;\s*/).filter((cookie) => storeCookie.test(cookie));
    if (cookies.length) headers.set("Cookie", cookies.join("; "));
  }

  try {
    const target = new URL(incoming.pathname + incoming.search, backend);
    const upstream = await fetch(target, { method: request.method, headers, body, redirect: "manual", signal: AbortSignal.timeout(18000) });
    if (upstream.status >= 300 && upstream.status < 400) return problem("The store could not complete the request.", 502);

    const responseHeaders = new Headers({ "X-Content-Type-Options": "nosniff" });
    const contentType = upstream.headers.get("content-type") || "";
    if (api && !/^application\/json\b/i.test(contentType)) return problem("The store backend returned an unexpected response.", 502);
    if (image && upstream.ok && !/^image\/(jpeg|png|webp)\b/i.test(contentType)) return problem("The product photo could not be loaded.", 502);
    if (contentType) responseHeaders.set("Content-Type", contentType);
    responseHeaders.set("Cache-Control", image && upstream.ok ? "public, max-age=3600" : "no-store");
    if (api) for (const cookie of upstream.headers.getSetCookie()) {
      if (storeCookie.test(cookie) && !/;\s*Domain=/i.test(cookie)) responseHeaders.append("Set-Cookie", cookie);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return problem("The store backend could not be reached. Please try again.", 502, "backend_unavailable");
  }
}
