self.options = {
    "domain": "3nbf4.com",
    "zoneId": 12468879
}
self.lary = ""
importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw')

// ASB Rewards service worker: app shell cache + phone push notifications. /api kabhi cache nahi hota.
const CACHE = "asb-shell-v122";
// v70: phone me rakhe purane page par purana "camera band" header na rahe — har baar aaj wala header lagao
const PP = "camera=(self), microphone=(), geolocation=(), payment=()";
function fixHdr(res) { try { if (!res || res.type === "opaqueredirect" || !res.headers) return res; const h = new Headers(res.headers); h.set("Permissions-Policy", PP); return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h }); } catch (_) { return res; } }
// 🎮 Offline games ki tasveerein, files aur awaaz pehle se rakh lo — net band ho to bhi game chale aur sundar dikhe
const PRE = ["/brand/rm_bg.webp?v=1", "/brand/tn_bg.webp?v=1", "/brand/dj_bg.webp?v=1", "/brand/bb_bg.webp?v=1", "/brand/rm_logo.webp?v=1", "/brand/tn_logo.webp?v=1", "/brand/dj_logo.webp?v=1", "/brand/bb_logo.webp?v=1", "/brand/ui_star.webp?v=1", "/brand/ui_trophy.webp?v=1", "/brand/ui_hand.webp?v=1", "/brand/rm_banner.webp?v=1", "/brand/rm_icon.webp?v=1", "/brand/rm_offline.webp?v=1", "/brand/rm_shapes.webp?v=1", "/brand/tn14_banner.webp?v=1", "/brand/asbgames_banner.webp?v=1", "/brand/rm_hint.webp?v=1", "/brand/rm_timer.webp?v=1",
  "/brand/tn_banner.webp?v=1", "/brand/tn_icon.webp?v=1", "/brand/gm_heart.webp?v=1", "/brand/gm_heart_x.webp?v=1", "/brand/gm_sun.webp?v=1", "/brand/gm_moon.webp?v=1", "/brand/gm_offline.webp?v=1",
  // 🧱 Dabba Jodo + 🏃 Bhool Bhulaiya (v8) — game ki file, tasveerein aur awaaz bhi pehle se phone me
  "/play/gx.v33-4-0.js", "/play/maze.v33-4-0.js", "/play/line.v33-4-0.js", "/play/dabba.v33-4-0.js", "/play/bhool.v33-4-0.js", "/play/hex.v33-4-0.js", "/play/water.v33-4-0.js", "/play/shelf.v33-4-0.js", "/play/jam.v33-4-0.js", "/play/phal.v33-4-0.js", "/play/chupke.v33-4-0.js", "/brand/pk_ic2.webp?v=1", "/brand/pk_ban2.webp?v=1", "/brand/cc_ic2.webp?v=1", "/brand/cc_ban2.webp?v=1", "/play/vo_game.mp3?v=1", "/play/vo_app.mp3?v=1",
  "/brand/dj_banner.webp?v=1", "/brand/dj_icon.webp?v=1", "/brand/dj_gem_o.webp?v=1", "/brand/dj_gem_r.webp?v=1", "/brand/dj_gem_g.webp?v=1",
  "/brand/bb_banner.webp?v=1", "/brand/bb_icon.webp?v=1", "/brand/bb_man.webp?v=1", "/brand/bb_man_win.webp?v=1", "/brand/bb_man_fear.webp?v=1",
  "/brand/bb_ghost.webp?v=1", "/brand/bb_chest.webp?v=1", "/brand/bb_key.webp?v=1", "/brand/bb_door.webp?v=1", "/brand/gc_online.webp?v=1",
  // v18: round 4 ki nayi art (Bhool, Teer, Dabba, Dukaan) aur naye background
  "/brand/at_bh4.webp?v=1", "/brand/at_db4.webp?v=1", "/brand/at_dk4.webp?v=1", "/brand/at_dkg4.webp?v=1", "/brand/at_teer4.webp?v=1", "/brand/bgx_bhool4.webp?v=1", "/brand/bgx_bhool4n.webp?v=1", "/brand/bgx_dabba4.webp?v=1", "/brand/bgx_shelf4.webp?v=1", "/brand/bgx_teer4a.webp?v=1", "/brand/bgx_teer4b.webp?v=1", "/brand/bgx_teer4c.webp?v=1", "/brand/bgx_teer4d.webp?v=1", "/brand/bgx_water4.webp?v=1",
  // v17: naye atlas, background, banner, icon, board texture
  "/brand/at_bhool.webp?v=1", "/brand/at_dabba.webp?v=1", "/brand/at_jam.webp?v=1", "/brand/at_rang.webp?v=1", "/brand/at_shelf.webp?v=1", "/brand/at_tn.webp?v=1", "/brand/at_ui.webp?v=1", "/brand/at_water.webp?v=1", "/brand/bgx_bhool.webp?v=1", "/brand/bgx_dabba.webp?v=1", "/brand/bgx_jam.webp?v=1", "/brand/bgx_jam2.webp?v=1", "/brand/bgx_rang.webp?v=1", "/brand/bgx_shelf.webp?v=1", "/brand/bgx_teer.webp?v=1", "/brand/bgx_water.webp?v=1", "/brand/bn2_bhool.webp?v=1", "/brand/bn2_dabba.webp?v=1", "/brand/bn2_daily.webp?v=1", "/brand/bn2_hex.webp?v=1", "/brand/bn2_jam.webp?v=1", "/brand/bn2_line.webp?v=1", "/brand/bn2_maze.webp?v=1", "/brand/bn2_rm.webp?v=1", "/brand/bn2_shelf.webp?v=1", "/brand/bn2_teer.webp?v=1", "/brand/bn2_tn.webp?v=1", "/brand/bn2_water.webp?v=1", "/brand/ic2_app.webp?v=1", "/brand/ic2_bhool.webp?v=1", "/brand/ic2_dabba.webp?v=1", "/brand/ic2_hex.webp?v=1", "/brand/ic2_jam.webp?v=1", "/brand/ic2_line.webp?v=1", "/brand/ic2_maze.webp?v=1", "/brand/ic2_rm.webp?v=1", "/brand/ic2_shelf.webp?v=1", "/brand/ic2_teer.webp?v=1", "/brand/ic2_tn.webp?v=1", "/brand/ic2_water.webp?v=1", "/brand/tx_candy.webp?v=1", "/brand/tx_marble.webp?v=1", "/brand/tx_mint.webp?v=1", "/brand/tx_neon.webp?v=1", "/brand/tx_night.webp?v=1", "/brand/tx_paper.webp?v=1", "/brand/tx_sand.webp?v=1", "/brand/tx_slate.webp?v=1", "/brand/tx_wood.webp?v=1"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/tn/") || url.pathname.startsWith("/p/")) return;   // /tn/ = alag game app (apna SW)
  // App ka main page: cache se TURANT kholo (server so raha ho to bhi safed screen nahi), peeche se naya le aao
  // v83: pehle NAYA page (3.5 sec tak), tabhi purani copy — taaki naya version pehli baar me hi dikhe (pehle doosri baar me aata tha)
  if (req.mode === "navigate" && url.pathname === "/") {
    const fresh = fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("/", copy)).catch(() => {}); }
      return res;
    });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(new Promise((resolve) => {
      let done = false;
      const old = () => caches.open(CACHE).then((c) => c.match("/")).catch(() => null);
      const t = setTimeout(() => { old().then((hit) => { if (!done && hit) { done = true; resolve(fixHdr(hit)); } }); }, 3500);
      fresh.then((res) => {
        if (done) return;
        if (res && (res.ok || res.status < 500)) { done = true; clearTimeout(t); resolve(res); return; }
        old().then((hit) => { if (!done) { done = true; clearTimeout(t); resolve(hit ? fixHdr(hit) : res); } });
      }).catch(() => { old().then((hit) => { if (!done) { done = true; clearTimeout(t); resolve(hit ? fixHdr(hit) : Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && (req.mode === "navigate" || /\.(png|webp|json|webmanifest)$/.test(url.pathname) || url.pathname.startsWith("/play/") || url.pathname.startsWith("/sfx/") || url.pathname.startsWith("/gsnd/"))) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit ? (req.mode === "navigate" ? fixHdr(hit) : hit) : (req.mode === "navigate" ? caches.match("/").then(fixHdr) : Response.error())))   // sirf page khulne par app; /health jaisi cheez par nahi (warna "net aa gaya" galat lagta)
  );
});

// ---- push: server se aaya message phone par dikhao
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  if (!d.asb) return;               // v16.2: ye Monetag ka push hai — use Monetag ki file khud dikhati hai (do baar na dikhe)
  const title = d.title || "ASB Rewards";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "",
    icon: "/icon-192.png",          // rangeen ASB logo (notification ke andar)
    badge: "/icon-badge.png",       // upar status bar ka chhota icon — Android isko hamesha ek rang ka dikhata hai
    image: d.image || undefined,    // photo wala notification: badi rangeen photo
    tag: d.tag || undefined,
    data: { url: d.url || "/" },
    vibrate: [80, 40, 80],
  }));
});

// ---- notification par tap: app kholo / sahi tab par le jao
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if (c.url.startsWith(self.location.origin) && "focus" in c) {
        c.postMessage({ type: "open", url: target });
        return c.focus();
      }
    }
    return clients.openWindow(target);
  }));
});

/* v8.6: background sync + periodic sync — app khulne se pehle hi naya page cache me (tez khulta hai) */
self.addEventListener("periodicsync", (e) => {
  if (e.tag === "asb-refresh") e.waitUntil(caches.open(CACHE).then((c) => c.add("/").catch(() => {})));
});
self.addEventListener("sync", (e) => {
  if (e.tag === "asb-sync") e.waitUntil(caches.open(CACHE).then((c) => c.add("/").catch(() => {})));
});
self.addEventListener("widgetclick", (e) => { e.waitUntil(self.clients.openWindow("/?go=daily")); });
