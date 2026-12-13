/* ASB Games (TRUST NOTHING + saare games /tn/games) — offline: pehli baar ke baad bina net ke chalta hai */
var C = "tn-v25";
importScripts("/tn/assets.js");
var A = self.TN_ASSETS || { atlas: {}, bg: {} };
var FILES = ["/tn/", "/tn/manifest.webmanifest", "/tn/icon-192.png", "/tn/icon-512.png", "/tn/assets.js", "/tn/fx.mp3"]
  .concat(Object.keys(A.atlas).map(function (k) { return "/tn/" + A.atlas[k].src; }))
  .concat(Object.keys(A.bg).map(function (k) { return "/tn/" + A.bg[k].src; }));
/* games page ki cheezein — ek-ek karke (koi ek na mile to baaki phir bhi phone me aa jayein) */
var GAMES = ["/tn/games", "/play/gx.v20-0-0.js", "/play/hex.v20-0-0.js", "/play/maze.v20-0-0.js", "/play/line.v20-0-0.js", "/play/dabba.v20-0-0.js", "/play/bhool.v20-0-0.js", "/play/water.v20-0-0.js", "/play/shelf.v20-0-0.js", "/play/jam.v20-0-0.js", "/play/vo_game.mp3?v=1",
  "/brand/rm_banner.webp?v=1", "/brand/tn_banner.webp?v=1", "/brand/dj_banner.webp?v=1", "/brand/bb_banner.webp?v=1",
  "/brand/rm_icon.webp?v=1", "/brand/tn_icon.webp?v=1", "/brand/dj_icon.webp?v=1", "/brand/bb_icon.webp?v=1",
  "/brand/rm_logo.webp?v=1", "/brand/tn_logo.webp?v=1", "/brand/dj_logo.webp?v=1", "/brand/bb_logo.webp?v=1",
  "/brand/rm_bg.webp?v=1", "/brand/tn_bg.webp?v=1", "/brand/dj_bg.webp?v=1", "/brand/bb_bg.webp?v=1",
  "/brand/rm_offline.webp?v=1", "/brand/rm_shapes.webp?v=1", "/brand/mz_tile.webp?v=1", "/brand/ln_tile.webp?v=1", "/brand/ln_banner.webp?v=1", "/brand/tn_chal.webp?v=1", "/brand/tn14_banner.webp?v=1", "/brand/asbgames_banner.webp?v=1", "/brand/rm_hint.webp?v=1", "/brand/rm_timer.webp?v=1", "/brand/ui_star.webp?v=1", "/brand/ui_trophy.webp?v=1", "/brand/ui_hand.webp?v=1",
  "/brand/gm_heart.webp?v=1", "/brand/gm_heart_x.webp?v=1", "/brand/gm_sun.webp?v=1", "/brand/gm_moon.webp?v=1", "/brand/gm_offline.webp?v=1",
  "/brand/dj_gem_o.webp?v=1", "/brand/dj_gem_r.webp?v=1", "/brand/dj_gem_g.webp?v=1", "/brand/bb_man.webp?v=1", "/brand/bb_man_win.webp?v=1",
  "/brand/bb_man_fear.webp?v=1", "/brand/bb_ghost.webp?v=1", "/brand/bb_chest.webp?v=1", "/brand/bb_key.webp?v=1", "/brand/bb_door.webp?v=1",
  /* v16.2: naye games + naye icons */
  "/brand/g_bulb.webp?v=1", "/brand/g_undo.webp?v=1", "/brand/jm_ambulance.webp?v=1", "/brand/jm_auto_black.webp?v=1", "/brand/jm_auto_green.webp?v=1", "/brand/jm_banner.webp?v=1", "/brand/jm_bus_blue.webp?v=1", "/brand/jm_bus_green.webp?v=1", "/brand/jm_bus_red.webp?v=1", "/brand/jm_bus_yellow.webp?v=1", "/brand/jm_car_blue.webp?v=1", "/brand/jm_car_cyan.webp?v=1", "/brand/jm_car_green.webp?v=1", "/brand/jm_car_orange.webp?v=1", "/brand/jm_car_pink.webp?v=1", "/brand/jm_car_purple.webp?v=1", "/brand/jm_car_red.webp?v=1", "/brand/jm_car_yellow.webp?v=1", "/brand/jm_icon.webp?v=1", "/brand/jm_jb_back.webp?v=1", "/brand/jm_jb_gear.webp?v=1", "/brand/jm_jb_hint.webp?v=1", "/brand/jm_jb_play.webp?v=1", "/brand/jm_jb_shuffle.webp?v=1", "/brand/jm_jb_undo.webp?v=1", "/brand/jm_jt_arrow.webp?v=1", "/brand/jm_jt_barrier.webp?v=1", "/brand/jm_jt_coin.webp?v=1", "/brand/jm_jt_cone.webp?v=1", "/brand/jm_jt_exit.webp?v=1", "/brand/jm_jt_grass.webp?v=1", "/brand/jm_jt_park.webp?v=1", "/brand/jm_jt_road.webp?v=1", "/brand/jm_jt_seats.webp?v=1", "/brand/jm_jt_star.webp?v=1", "/brand/jm_jt_stop.webp?v=1", "/brand/jm_jt_wall.webp?v=1", "/brand/jm_kid_blue.webp?v=1", "/brand/jm_kid_blue_j.webp?v=1", "/brand/jm_kid_cyan.webp?v=1", "/brand/jm_kid_cyan_j.webp?v=1", "/brand/jm_kid_green.webp?v=1", "/brand/jm_kid_green_j.webp?v=1", "/brand/jm_kid_orange.webp?v=1", "/brand/jm_kid_orange_j.webp?v=1", "/brand/jm_kid_pink.webp?v=1", "/brand/jm_kid_pink_j.webp?v=1", "/brand/jm_kid_purple.webp?v=1", "/brand/jm_kid_purple_j.webp?v=1", "/brand/jm_kid_red.webp?v=1", "/brand/jm_kid_red_j.webp?v=1", "/brand/jm_kid_yellow.webp?v=1", "/brand/jm_kid_yellow_j.webp?v=1", "/brand/jm_taxi.webp?v=1", "/brand/jm_truck_blue.webp?v=1", "/brand/jm_truck_orange.webp?v=1", "/brand/ln_banner2.webp?v=1", "/brand/ln_icon.webp?v=1", "/brand/mz_banner.webp?v=1", "/brand/mz_door.webp?v=1", "/brand/mz_hero_d.webp?v=1", "/brand/mz_hero_u.webp?v=1", "/brand/mz_hero_l.webp?v=1", "/brand/mz_hero_r.webp?v=1", "/brand/mz_icon.webp?v=1", "/brand/rs_banner.webp?v=1", "/brand/rs_icon.webp?v=1", "/brand/sh_apple.webp?v=1", "/brand/sh_b_back.webp?v=1", "/brand/sh_b_gear.webp?v=1", "/brand/sh_b_pause.webp?v=1", "/brand/sh_b_play.webp?v=1", "/brand/sh_banana.webp?v=1", "/brand/sh_banner.webp?v=1", "/brand/sh_biscuit.webp?v=1", "/brand/sh_book.webp?v=1", "/brand/sh_box.webp?v=1", "/brand/sh_cap.webp?v=1", "/brand/sh_car.webp?v=1", "/brand/sh_carrot.webp?v=1", "/brand/sh_chai.webp?v=1", "/brand/sh_cheese.webp?v=1", "/brand/sh_chips.webp?v=1", "/brand/sh_clock.webp?v=1", "/brand/sh_coin.webp?v=1", "/brand/sh_cola.webp?v=1", "/brand/sh_combo.webp?v=1", "/brand/sh_crayon.webp?v=1", "/brand/sh_crown.webp?v=1", "/brand/sh_cupcake.webp?v=1", "/brand/sh_diya.webp?v=1", "/brand/sh_donut.webp?v=1", "/brand/sh_football.webp?v=1", "/brand/sh_giftbox.webp?v=1", "/brand/sh_glasses.webp?v=1", "/brand/sh_gulab.webp?v=1", "/brand/sh_icecream.webp?v=1", "/brand/sh_icon.webp?v=1", "/brand/sh_jalebi.webp?v=1", "/brand/sh_kite.webp?v=1", "/brand/sh_ladoo.webp?v=1", "/brand/sh_lolly.webp?v=1", "/brand/sh_magnet.webp?v=1", "/brand/sh_mango.webp?v=1", "/brand/sh_match3.webp?v=1", "/brand/sh_melon.webp?v=1", "/brand/sh_milk.webp?v=1", "/brand/sh_p_freeze.webp?v=1", "/brand/sh_p_hammer.webp?v=1", "/brand/sh_p_magnet.webp?v=1", "/brand/sh_p_shuffle.webp?v=1", "/brand/sh_pencil.webp?v=1", "/brand/sh_phones.webp?v=1", "/brand/sh_rocket.webp?v=1", "/brand/sh_samosa.webp?v=1", "/brand/sh_shelf.webp?v=1", "/brand/sh_shelf_full.webp?v=1", "/brand/sh_shelf_glow.webp?v=1", "/brand/sh_shelf_lock.webp?v=1", "/brand/sh_shoe.webp?v=1", "/brand/sh_star.webp?v=1", "/brand/sh_teddy.webp?v=1", "/brand/sh_timer.webp?v=1", "/brand/sh_umbrella.webp?v=1", "/brand/wb_b_back.webp?v=1", "/brand/wb_b_gear.webp?v=1", "/brand/wb_b_hint.webp?v=1", "/brand/wb_b_plus.webp?v=1", "/brand/wb_b_restart.webp?v=1", "/brand/wb_b_undo.webp?v=1", "/brand/wb_banner.webp?v=1", "/brand/wb_bg.webp?v=1", "/brand/wb_bottle.webp?v=1", "/brand/wb_bottle_cloth.webp?v=1", "/brand/wb_bottle_cork.webp?v=1", "/brand/wb_bottle_crack.webp?v=1", "/brand/wb_bottle_glow.webp?v=1", "/brand/wb_bottle_lock.webp?v=1", "/brand/wb_bottle_pour.webp?v=1", "/brand/wb_bottle_q.webp?v=1", "/brand/wb_bottle_small.webp?v=1", "/brand/wb_bubbles.webp?v=1", "/brand/wb_cork.webp?v=1", "/brand/wb_cork_gold.webp?v=1", "/brand/wb_flask.webp?v=1", "/brand/wb_icon.webp?v=1", "/brand/wb_l_blue.webp?v=1", "/brand/wb_l_brown.webp?v=1", "/brand/wb_l_green.webp?v=1", "/brand/wb_l_lime.webp?v=1", "/brand/wb_l_orange.webp?v=1", "/brand/wb_l_pink.webp?v=1", "/brand/wb_l_purple.webp?v=1", "/brand/wb_l_red.webp?v=1", "/brand/wb_l_sky.webp?v=1", "/brand/wb_l_teal.webp?v=1", "/brand/wb_l_white.webp?v=1", "/brand/wb_l_yellow.webp?v=1", "/brand/wb_sparkle.webp?v=1", "/brand/wb_splash.webp?v=1", "/brand/wb_stream.webp?v=1"];
/* v16.2: maut wale stickers */
/* v17: start screen + naye games ki tasveerein */
GAMES = GAMES.concat(["/tn/a/start.webp"], ["/brand/at_bhool.webp?v=1", "/brand/at_dabba.webp?v=1", "/brand/at_jam.webp?v=1", "/brand/at_rang.webp?v=1", "/brand/at_shelf.webp?v=1", "/brand/at_tn.webp?v=1", "/brand/at_ui.webp?v=1", "/brand/at_water.webp?v=1", "/brand/bgx_bhool.webp?v=1", "/brand/bgx_dabba.webp?v=1", "/brand/bgx_jam.webp?v=1", "/brand/bgx_jam2.webp?v=1", "/brand/bgx_rang.webp?v=1", "/brand/bgx_shelf.webp?v=1", "/brand/bgx_teer.webp?v=1", "/brand/bgx_water.webp?v=1", "/brand/bn2_bhool.webp?v=1", "/brand/bn2_dabba.webp?v=1", "/brand/bn2_daily.webp?v=1", "/brand/bn2_hex.webp?v=1", "/brand/bn2_jam.webp?v=1", "/brand/bn2_line.webp?v=1", "/brand/bn2_maze.webp?v=1", "/brand/bn2_rm.webp?v=1", "/brand/bn2_shelf.webp?v=1", "/brand/bn2_teer.webp?v=1", "/brand/bn2_tn.webp?v=1", "/brand/bn2_water.webp?v=1", "/brand/ic2_app.webp?v=1", "/brand/ic2_bhool.webp?v=1", "/brand/ic2_dabba.webp?v=1", "/brand/ic2_hex.webp?v=1", "/brand/ic2_jam.webp?v=1", "/brand/ic2_line.webp?v=1", "/brand/ic2_maze.webp?v=1", "/brand/ic2_rm.webp?v=1", "/brand/ic2_shelf.webp?v=1", "/brand/ic2_teer.webp?v=1", "/brand/ic2_tn.webp?v=1", "/brand/ic2_water.webp?v=1", "/brand/tx_candy.webp?v=1", "/brand/tx_marble.webp?v=1", "/brand/tx_mint.webp?v=1", "/brand/tx_neon.webp?v=1", "/brand/tx_night.webp?v=1", "/brand/tx_paper.webp?v=1", "/brand/tx_sand.webp?v=1", "/brand/tx_slate.webp?v=1", "/brand/tx_wood.webp?v=1"]);
GAMES = GAMES.concat(["/brand/at_bh4.webp?v=1", "/brand/at_db4.webp?v=1", "/brand/at_dk4.webp?v=1", "/brand/at_dkg4.webp?v=1", "/brand/at_teer4.webp?v=1", "/brand/bgx_bhool4.webp?v=1", "/brand/bgx_bhool4n.webp?v=1", "/brand/bgx_dabba4.webp?v=1", "/brand/bgx_shelf4.webp?v=1", "/brand/bgx_teer4a.webp?v=1", "/brand/bgx_teer4b.webp?v=1", "/brand/bgx_teer4c.webp?v=1", "/brand/bgx_teer4d.webp?v=1", "/brand/bgx_water4.webp?v=1"]);   // v18: round 4 ki nayi art
GAMES = GAMES.concat(["rx_laugh","rx_skull","rx_facepalm","rx_clown","rx_lol","rx_noob","rx_oops","rx_why","rx_trust","rx_angry","rx_shock"].map(function (n) { return "/tn/a/" + n + ".webp"; }));
/* v18: TRUST NOTHING ka naya khel (tn4) */
GAMES = GAMES.concat(["/tn/assets4.js"], ["/tn/a/bld4.webp", "/tn/a/boss4.webp", "/tn/a/btn4.webp", "/tn/a/card4.webp", "/tn/a/furn4.webp", "/tn/a/fx4.webp", "/tn/a/gnd4.webp", "/tn/a/goon4.webp", "/tn/a/help4.webp", "/tn/a/hero4.webp", "/tn/a/hud4.webp", "/tn/a/in_bedroom.webp", "/tn/a/in_cave.webp", "/tn/a/in_kitchen.webp", "/tn/a/in_shop.webp", "/tn/a/int4.webp", "/tn/a/item4.webp", "/tn/a/map4.webp", "/tn/a/prop4.webp", "/tn/a/robo4.webp", "/tn/a/sky4.webp", "/tn/a/sky_day.webp", "/tn/a/sky_night.webp", "/tn/a/sky_storm.webp", "/tn/a/sky_sunset.webp", "/tn/a/start4.webp", "/tn/a/trap4.webp", "/tn/a/troll4.webp", "/tn/a/veh4.webp", "/tn/a/w_baraf_0.webp", "/tn/a/w_baraf_1.webp", "/tn/a/w_baraf_2.webp", "/tn/a/w_gaon_0.webp", "/tn/a/w_gaon_1.webp", "/tn/a/w_gaon_2.webp", "/tn/a/w_haveli_0.webp", "/tn/a/w_haveli_1.webp", "/tn/a/w_haveli_2.webp", "/tn/a/w_jungle_0.webp", "/tn/a/w_jungle_1.webp", "/tn/a/w_jungle_2.webp", "/tn/a/w_registan_0.webp", "/tn/a/w_registan_1.webp", "/tn/a/w_registan_2.webp", "/tn/a/w_shehar_0.webp", "/tn/a/w_shehar_1.webp", "/tn/a/w_shehar_2.webp"]);
GAMES = GAMES.concat(["/tn/a/hero7.webp", "/tn/a/tn7.webp"], ["/brand/ui5_back.webp?v=1", "/brand/ui5_home.webp?v=1", "/brand/ui5_pause.webp?v=1", "/brand/ui5_play.webp?v=1", "/brand/ui5_retry.webp?v=1", "/brand/ui5_challenge.webp?v=1", "/brand/ui5_crown.webp?v=1", "/brand/ui5_medal.webp?v=1"]);   // v19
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
