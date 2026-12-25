/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
// ASB Rewards — Cloudflare Worker (free). Domain -> free servers + tez loading.
//   asbrewards.online (+ www) -> MAIN, up.asbrewards.online -> UPLOAD
// Tez kaise: page / photo / game files Cloudflare ke paas (edge cache) rakhe jaate hain — server so raha ho tab bhi turant khulta hai.
// Server jaagta rahe: Settings -> Triggers -> Cron Triggers -> "*/10 * * * *" (har 10 min ping).
// v55: Settings -> Variables and Secrets -> Add -> Type "Secret", naam EDGE_SECRET (wahi value dono Koyeb service me bhi EDGE_SECRET).
const MAIN = "https://worrying-theodosia-asbhaibsr-5d8015e1.apps.mistral.run";
const UPLOAD = "https://weak-marabel-arsadsaifi784-aea37dfa.cloud.mistral.run";
const APEX = "asbrewards.online";
// kaunsi cheez kitni der edge par rahe (second). HTML thodi der, photo / game files lambi.
const EDGE = [
  [/^\/$/, 60],
  [/^\/tn\/(index\.html|games)?$/, 60],
  [/^\/tn\/(assets\.js|manifest\.webmanifest|icon-[a-z0-9-]+\.png)$/, 3600],
  [/^\/tn\/a\/[a-z0-9_-]+\.webp$/, 604800],
  [/^\/(brand|icons|spin|sfx|play)\/[A-Za-z0-9_.-]+$/, 604800],
  [/^\/(icon-[a-z0-9-]+\.png|manifest\.webmanifest|ads\.txt|privacy|terms|rules)$/, 3600],
];

// v16.1: HTML page (home, games, privacy…) hamesha pehle server se TAAZA — purani copy sirf tab jab server na mile.
// (pehle purani copy pehle jaati thi — naya deploy / Monetag verify meta kuch jagah der se dikhta tha)
const FRESH = /^\/$|^\/tn\/(index\.html|games)?$|^\/(privacy|terms|rules)$/;

function edgeTtl(url) {
  for (const [re, ttl] of EDGE) if (re.test(url.pathname)) return ttl;
  return 0;
}

async function toOrigin(request, src, origin, env) {
  const dst = new URL(src.pathname + src.search, origin);
  const headers = new Headers(request.headers);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip);
  // v55: Worker ka pehchaan-patra — Koyeb par EDGE_SECRET same ho tabhi ye visitor IP maana jaata hai (koi aur Worker naqli IP nahi bhej sakta)
  headers.delete("x-asb-edge");
  if (env && env.EDGE_SECRET) headers.set("x-asb-edge", env.EDGE_SECRET);
  headers.set("x-forwarded-host", src.hostname);
  headers.set("x-forwarded-proto", "https");
  const init = { method: request.method, headers, redirect: "manual" };
  if (!["GET", "HEAD"].includes(request.method)) init.body = request.body;
  const res = await fetch(dst.toString(), init);
  const loc = res.headers.get("location");
  if (loc && loc.startsWith(origin.origin)) {
    const out = new Response(res.body, res);
    out.headers.set("location", "https://" + src.hostname + loc.slice(origin.origin.length));
    return out;
  }
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const src = new URL(request.url);
    // v80: 🔒 http:// se aaye to hamesha https:// (Cloudflare me "Always Use HTTPS" chalu na ho tab bhi)
    if (src.protocol === "http:") {
      src.protocol = "https:";
      if (src.hostname === "www." + APEX) src.hostname = APEX;
      return Response.redirect(src.toString(), 301);
    }
    if (src.hostname === "www." + APEX) {
      src.hostname = APEX;
      return Response.redirect(src.toString(), 301);
    }
    const origin = new URL(src.hostname.startsWith("up.") ? UPLOAD : MAIN);
    const ttl = request.method === "GET" && !src.hostname.startsWith("up.") ? edgeTtl(src) : 0;
    if (!ttl) {
      try {
        return await toOrigin(request, src, origin, env);
      } catch (e) {
        return new Response("Server abhi so raha hai — 20 second baad dobara kholo 🙏", { status: 503,
          headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "20" } });
      }
    }
    // ---- edge cache: pehle Cloudflare ki copy (turant), purani ho to peeche se nayi le aao
    const cache = caches.default;
    const key = new Request("https://" + APEX + src.pathname + src.search, { method: "GET" });   // ?v= bhi key me — naya version turant
    const hit = await cache.match(key);
    const refresh = async () => {
      const h = new Headers(request.headers);
      h.delete("if-none-match"); h.delete("if-modified-since");
      const r = await toOrigin(new Request(request.url, { method: "GET", headers: h }), src, origin, env);
      if (r.status === 200) {
        const c = new Response(r.clone().body, r);
        c.headers.set("cache-control", "public, max-age=" + Math.max(ttl, 86400));
        c.headers.set("x-edge-at", String(Date.now()));
        c.headers.delete("set-cookie");
        ctx.waitUntil(cache.put(key, c));
      }
      return r;
    };
    if (FRESH.test(src.pathname)) {
      try {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), 6000);
        const h = new Headers(request.headers);
        h.delete("if-none-match"); h.delete("if-modified-since");
        const r = await toOrigin(new Request(request.url, { method: "GET", headers: h, signal: ac.signal }), src, origin, env);
        clearTimeout(timer);
        if (r.status === 200) {
          const c = new Response(r.clone().body, r);
          c.headers.set("cache-control", "public, max-age=86400");
          c.headers.set("x-edge-at", String(Date.now()));
          c.headers.delete("set-cookie");
          ctx.waitUntil(cache.put(key, c));
          const out = new Response(r.body, r);
          out.headers.set("cache-control", "no-cache");
          return out;
        }
        if (!hit) return r;
      } catch (e) {
        if (!hit) return new Response("Server abhi so raha hai — 20 second baad dobara kholo 🙏", { status: 503,
          headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "20" } });
      }
      const old = new Response(hit.body, hit);          // server nahi mila -> purani copy (site band na dikhe)
      old.headers.set("cache-control", "no-cache");
      old.headers.set("x-edge", "stale");
      return old;
    }
    if (hit) {
      const age = (Date.now() - Number(hit.headers.get("x-edge-at") || 0)) / 1000;
      if (age > ttl) ctx.waitUntil(refresh().catch(() => {}));
      const out = new Response(hit.body, hit);
      out.headers.set("cache-control", ttl <= 60 ? "no-cache" : "public, max-age=" + ttl);
      out.headers.set("x-edge", "hit");
      return out;
    }
    try {
      return await refresh();
    } catch (e) {
      return new Response("Server abhi so raha hai — 20 second baad dobara kholo 🙏", { status: 503,
        headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "20" } });
    }
  },
  // Cron trigger: server ko jagaaye rakho (free server 1 ghanta khaali rahe to so jata hai)
  async scheduled(event, env, ctx) {
    ctx.waitUntil(Promise.allSettled([fetch(MAIN + "/health"), fetch(UPLOAD + "/")]));
  },
};
