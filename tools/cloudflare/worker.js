// ASB Rewards — Cloudflare Worker (free). Apna domain Koyeb / Mistral ke free server se jodta hai.
//   asbrewards.online, www.asbrewards.online  -> MAIN   (bot + Mini App + /tn/ game + /p/ post links)
//   up.asbrewards.online                       -> UPLOAD (upload site)
// Cloudflare -> Workers & Pages -> Create -> "Hello World" -> Edit code -> ye poora code paste -> Deploy.
// Phir Worker -> Settings -> Domains & Routes -> Add -> Custom domain: asbrewards.online, www.asbrewards.online, up.asbrewards.online
const MAIN = "https://worrying-theodosia-asbhaibsr-5d8015e1.apps.mistral.run";
const UPLOAD = "https://weak-marabel-arsadsaifi784-aea37dfa.cloud.mistral.run";
const APEX = "asbrewards.online";

export default {
  async fetch(request) {
    const src = new URL(request.url);
    if (src.hostname === "www." + APEX) {                       // www -> bina www
      src.hostname = APEX;
      return Response.redirect(src.toString(), 301);
    }
    const origin = new URL(src.hostname.startsWith("up.") ? UPLOAD : MAIN);
    const dst = new URL(src.pathname + src.search, origin);
    const headers = new Headers(request.headers);
    const ip = request.headers.get("cf-connecting-ip");
    if (ip) headers.set("x-forwarded-for", ip);                 // asli visitor IP aage (rate limit sahi chale)
    headers.set("x-forwarded-host", src.hostname);
    headers.set("x-forwarded-proto", "https");
    const init = { method: request.method, headers, redirect: "manual" };
    if (!["GET", "HEAD"].includes(request.method)) init.body = request.body;
    let res;
    try {
      res = await fetch(dst.toString(), init);
    } catch (e) {
      return new Response("Server abhi so raha hai — 20 second baad dobara kholo 🙏", { status: 503,
        headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "20" } });
    }
    const loc = res.headers.get("location");
    if (loc && loc.startsWith(origin.origin)) {                 // server apne purane address par bheje to apne domain par lao
      const out = new Response(res.body, res);
      out.headers.set("location", "https://" + src.hostname + loc.slice(origin.origin.length));
      return out;
    }
    return res;
  },
};
