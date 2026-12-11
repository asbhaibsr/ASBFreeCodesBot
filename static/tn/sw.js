/* ASB Games (TRUST NOTHING + saare games /tn/games) — offline: pehli baar ke baad bina net ke chalta hai */
var C = "tn-v15";
importScripts("/tn/assets.js");
var A = self.TN_ASSETS || { atlas: {}, bg: {} };
var FILES = ["/tn/", "/tn/manifest.webmanifest", "/tn/icon-192.png", "/tn/icon-512.png", "/tn/assets.js", "/tn/fx.mp3"]
  .concat(Object.keys(A.atlas).map(function (k) { return "/tn/" + A.atlas[k].src; }))
  .concat(Object.keys(A.bg).map(function (k) { return "/tn/" + A.bg[k].src; }));
/* games page ki cheezein — ek-ek karke (koi ek na mile to baaki phir bhi phone me aa jayein) */
var GAMES = ["/tn/games", "/play/hex.v14-2-0.js", "/play/maze.v14-2-0.js", "/play/line.v14-2-0.js", "/play/dabba.v14-2-0.js", "/play/bhool.v14-2-0.js", "/play/vo_game.mp3?v=1",
  "/brand/rm_banner.webp?v=1", "/brand/tn_banner.webp?v=1", "/brand/dj_banner.webp?v=1", "/brand/bb_banner.webp?v=1",
  "/brand/rm_icon.webp?v=1", "/brand/tn_icon.webp?v=1", "/brand/dj_icon.webp?v=1", "/brand/bb_icon.webp?v=1",
  "/brand/rm_logo.webp?v=1", "/brand/tn_logo.webp?v=1", "/brand/dj_logo.webp?v=1", "/brand/bb_logo.webp?v=1",
  "/brand/rm_bg.webp?v=1", "/brand/tn_bg.webp?v=1", "/brand/dj_bg.webp?v=1", "/brand/bb_bg.webp?v=1",
  "/brand/rm_offline.webp?v=1", "/brand/rm_shapes.webp?v=1", "/brand/mz_tile.webp?v=1", "/brand/ln_tile.webp?v=1", "/brand/ln_banner.webp?v=1", "/brand/tn_chal.webp?v=1", "/brand/tn14_banner.webp?v=1", "/brand/asbgames_banner.webp?v=1", "/brand/rm_hint.webp?v=1", "/brand/rm_timer.webp?v=1", "/brand/ui_star.webp?v=1", "/brand/ui_trophy.webp?v=1", "/brand/ui_hand.webp?v=1",
  "/brand/gm_heart.webp?v=1", "/brand/gm_heart_x.webp?v=1", "/brand/gm_sun.webp?v=1", "/brand/gm_moon.webp?v=1", "/brand/gm_offline.webp?v=1",
  "/brand/dj_gem_o.webp?v=1", "/brand/dj_gem_r.webp?v=1", "/brand/dj_gem_g.webp?v=1", "/brand/bb_man.webp?v=1", "/brand/bb_man_win.webp?v=1",
  "/brand/bb_man_fear.webp?v=1", "/brand/bb_ghost.webp?v=1", "/brand/bb_chest.webp?v=1", "/brand/bb_key.webp?v=1", "/brand/bb_door.webp?v=1"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return c.addAll(FILES).then(function () {
      return Promise.all(GAMES.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("tn-") === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function fresh(e, key) {          // page: pehle net (naya version turant), net na ho to phone wali copy
  e.respondWith(caches.open(C).then(function (c) {
    return fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; })
      .catch(function () { return c.match(key); });
  }));
}
function stale(e, key) {          // baaki: pehle phone wali copy (turant + offline), peeche se nayi copy
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
}
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  var p = u.pathname;
  if (p === "/tn/" || p === "/tn/index.html") return fresh(e, "/tn/");
  if (p === "/tn/games") return fresh(e, "/tn/games");
  if (p.indexOf("/tn/") === 0) return stale(e, p);
  if (/^\/(play|brand|sfx)\/[A-Za-z0-9_.-]+$/.test(p) || p === "/icon-192.png") return stale(e, p + u.search);
});
