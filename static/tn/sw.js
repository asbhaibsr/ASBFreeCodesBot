/* TRUST NOTHING — offline: pehli baar ke baad bina net ke chalta hai */
var C = "tn-v4";
importScripts("/tn/assets.js");
var A = self.TN_ASSETS || { atlas: {}, bg: {} };
var FILES = ["/tn/", "/tn/manifest.webmanifest", "/tn/icon-192.png", "/tn/icon-512.png", "/tn/assets.js"]
  .concat(Object.keys(A.atlas).map(function (k) { return "/tn/" + A.atlas[k].src; }))
  .concat(Object.keys(A.bg).map(function (k) { return "/tn/" + A.bg[k].src; }));
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("tn-") === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/tn/") !== 0) return;
  var key = u.pathname === "/tn/index.html" ? "/tn/" : u.pathname;
  if (key === "/tn/") {         // game ka page: pehle net (naya version turant), net na ho to phone wali copy
    e.respondWith(caches.open(C).then(function (c) {
      return fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; })
        .catch(function () { return c.match(key); });
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;          // pehle phone wali copy (turant + offline), peeche se nayi copy
    });
  }));
});
