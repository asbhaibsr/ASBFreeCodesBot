/* Copyright by - @asbhaibsr */
/* v108 · Neeche kheencho = Khadaan wala miner bachcha page todta hai (pull-to-refresh, apne andaaz me).
   Upar se rassi par miner utarta hai (jitna kheencho utna neeche), "Chhodo!" par chhodte hi kulhadi maarta hai →
   page par daraar (SVG crack), roshni ki chamak, page hilta hai, patthar ke tukde udte hain, purana page
   neeche gir kar dhundhla → naya data aata hai → naya page uchhal kar wapas, miner rassi se upar chadh jaata hai.
   Apna code, koi library nahi. Mini App me window.__asbReload() se data, website par bhi wahi (na ho to page reload). */
(function () {
  "use strict";
  if (window.ASBPull) return;
  var RM = false;
  try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function en() { try { return localStorage.getItem("asb_lang") !== "hi"; } catch (e) { return true; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function hap(k) { try { var H = window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback; if (H) H.impactOccurred(k || "light"); else if (navigator.vibrate) navigator.vibrate(k === "heavy" ? 20 : 8); } catch (e) {} }
  /* kd2_dig: 4 frame [x, w, h] — neeche se baraabar (sheet ki unchai 432) */
  var DIG = [[0, 201, 432], [205, 202, 417], [411, 227, 302], [642, 222, 354]], SH = 432, SW = 864;
  var CSS =
    "#pl108{position:fixed;left:0;right:0;top:0;height:0;z-index:2147480000;pointer-events:none}" +
    "#pl108 .plr{position:absolute;left:50%;top:0;width:3px;margin-left:-1.5px;background:repeating-linear-gradient(180deg,#d9a441 0 6px,#a8741f 6px 12px);box-shadow:0 0 6px rgba(0,0,0,.5);transform-origin:50% 0}" +
    "#pl108 .plm{position:absolute;left:50%;top:0;width:92px;height:120px;margin-left:-46px;background-repeat:no-repeat;filter:drop-shadow(0 8px 12px rgba(0,0,0,.55));transform-origin:50% 8%}" +
    "#pl108 .plt{position:absolute;left:50%;top:0;transform:translateX(-50%);white-space:nowrap;padding:6px 12px;border-radius:999px;font:800 12px/1 Poppins,system-ui;color:#2a1600;background:linear-gradient(180deg,#ffe680,#ffb300);box-shadow:0 3px 0 #a85d00,0 8px 18px rgba(0,0,0,.4);opacity:0;transition:opacity .15s}" +
    "#pl108 .plt.on{opacity:1}" +
    "#plfx{position:fixed;inset:0;z-index:2147480001;pointer-events:none;overflow:hidden}" +
    "#plfx svg{position:absolute;inset:0;width:100%;height:100%}" +
    "#plfx .plf{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),rgba(255,240,200,.9),rgba(255,200,80,.25) 18%,transparent 40%)}" +
    "#plfx .plk{position:absolute;left:0;top:0;background-repeat:no-repeat;will-change:transform}" +
    "#plfx .plok{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);padding:9px 16px;border-radius:999px;font:800 13px/1 Poppins,system-ui;color:#fff;background:linear-gradient(135deg,#22c55e,#0ea5a3);box-shadow:0 10px 24px rgba(0,0,0,.4)}";
  var host = null, rope, man, tip, fx = null, busy = false, sy = 0, dy = 0, on = false, armed = false, target = null;
  var TH = 92;
  function ensure() {
    if (host) return;
    var st = el("style"); st.id = "pl108css"; st.textContent = CSS; document.head.appendChild(st);
    host = el("div"); host.id = "pl108"; rope = el("div", "plr"); man = el("div", "plm"); tip = el("div", "plt");
    host.appendChild(rope); host.appendChild(man); host.appendChild(tip); document.body.appendChild(host);
    frame(0);
  }
  function frame(i) {
    var f = DIG[i], k = 120 / SH;                                         /* sheet ko 120px unchai par */
    man.style.backgroundImage = "url(/brand/kd2_dig.webp)";
    man.style.backgroundSize = (SW * k) + "px " + (SH * k) + "px";
    man.style.width = (f[1] * k) + "px"; man.style.marginLeft = (-f[1] * k / 2) + "px";
    man.style.backgroundPosition = (-f[0] * k) + "px " + (-(SH - f[2]) * k) + "px";
    man.style.height = "120px";
  }
  function scrollTop() { var s = document.scrollingElement || document.documentElement; return Math.max(s.scrollTop || 0, window.scrollY || 0); }
  function blocked(t) {
    if (!t || !t.closest) return true;
    if (t.closest("input,textarea,select,canvas,.sheet-bg,.drawer-bg,.khw,.rmw,.gmw,.ogw,#auth:not([hidden]),#panel:not([hidden]),#st108,#boot,.hp,[data-nopull]")) return true;
    for (var e = t; e && e !== document.body; e = e.parentElement) {   /* andar ka scroll wala dabba upar nahi hai to nahi */
      if (e.scrollHeight > e.clientHeight + 4) { var o = getComputedStyle(e).overflowY; if ((o === "auto" || o === "scroll") && e.scrollTop > 0) return true; }
    }
    return false;
  }
  function pageEl() {
    var a = document.getElementById("app");
    if (a && !a.hidden) return document.querySelector("#app section.tab.active") || a;
    var g = document.querySelector("#mgate.wsite"); if (g) return g.querySelector("main,.wmain") || g;
    return null;
  }
  function pose(d) {
    var y = Math.min(d, 170), sw = Math.sin(Date.now() / 260) * (d > TH ? 6 : 3);
    rope.style.height = (y + 14) + "px"; rope.style.transform = "rotate(" + (sw * 0.3) + "deg)";
    man.style.transform = "translateY(" + (y - 104) + "px) rotate(" + sw + "deg)";
    tip.style.top = (Math.max(0, y) + 22) + "px";
    var a = d > TH;
    if (a !== armed) { armed = a; tip.textContent = a ? (en() ? "Let go — smash! ⛏" : "Chhodo — todo! ⛏") : (en() ? "Pull to dig ⬇" : "Neeche kheencho ⬇"); if (a) hap(); frame(a ? 1 : 0); }
    tip.classList.toggle("on", d > 26);
  }
  function reset(anim) {
    if (!host) return;
    if (anim && !RM) {
      var y = parseFloat((man.style.transform.match(/translateY\((-?[\d.]+)px/) || [0, 0])[1]);
      var a1 = man.animate([{ transform: "translateY(" + y + "px)" }, { transform: "translateY(-150px)" }], { duration: 420, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" });
      rope.animate([{ height: rope.style.height }, { height: "0px" }], { duration: 420, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" });
      a1.onfinish = function () { try { a1.cancel(); } catch (e) {} man.style.transform = "translateY(-150px)"; rope.style.height = "0px"; try { rope.getAnimations().forEach(function (x) { x.cancel(); }); } catch (e) {} };
    } else { man.style.transform = "translateY(-150px)"; rope.style.height = "0px"; }
    tip.classList.remove("on"); armed = false; frame(0);
  }
  /* ---- daraar: beech se tedhi-medhi lakeerein ---- */
  function crack(x, y) {
    var W = innerWidth, H = innerHeight, svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '">', n = 9;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + Math.random() * 0.4, px = x, py = y, d = "M" + x.toFixed(1) + " " + y.toFixed(1), L = 0, len = 120 + Math.random() * Math.max(W, H) * 0.55;
      while (L < len) { var s = 18 + Math.random() * 34; a += (Math.random() - 0.5) * 0.7; px += Math.cos(a) * s; py += Math.sin(a) * s; L += s; d += " L" + px.toFixed(1) + " " + py.toFixed(1); }
      svg += '<path d="' + d + '" fill="none" stroke="rgba(255,236,190,.95)" stroke-width="' + (2.6 - i * 0.15).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="' + (0.22 + i * 0.02).toFixed(2) + 's" fill="freeze"/></path>';
      svg += '<path d="' + d + '" fill="none" stroke="rgba(20,8,40,.75)" stroke-width="' + (5.5 - i * 0.3).toFixed(2) + '" stroke-linecap="round" transform="translate(1.5 2)" opacity=".55" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="' + (0.22 + i * 0.02).toFixed(2) + 's" fill="freeze"/></path>';
    }
    return svg + "</svg>";
  }
  function rocks(x, y) {
    var src = "/brand/kd3_r_patthar.webp", fw = 221, fh = 230, n = RM ? 0 : 12;
    for (var i = 0; i < n; i++) {
      var r = el("i", "plk"), s = 26 + Math.random() * 34, k = s / fh, f = i % 2 ? 0 : 3;
      r.style.width = (fw * k) + "px"; r.style.height = s + "px"; r.style.backgroundImage = "url(" + src + ")"; r.style.backgroundSize = (884 * k) + "px " + s + "px"; r.style.backgroundPosition = (-f * fw * k) + "px 0";
      fx.appendChild(r);
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 160 + Math.random() * 260, vx = Math.cos(a) * v, vy = Math.sin(a) * v, T = 1.1, ks = [];
      for (var q = 0; q <= 8; q++) { var t = q / 8 * T; ks.push({ transform: "translate(" + (x + vx * t - fw * k / 2) + "px," + (y + vy * t + 900 * t * t - s / 2) + "px) rotate(" + (t * (i % 2 ? 540 : -480)) + "deg)", opacity: q < 7 ? 1 : 0 }); }
      (function (rr) { var an = rr.animate(ks, { duration: T * 1000, easing: "linear", fill: "forwards" }); an.onfinish = function () { rr.remove(); }; })(r);
    }
  }
  function smash() {
    busy = true; var pg = pageEl(), W = innerWidth;
    var my = parseFloat((man.style.transform.match(/translateY\((-?[\d.]+)px/) || [0, 60])[1]);
    var hx = W / 2 + 34, hy = Math.max(110, my + 120);
    fx = el("div"); fx.id = "plfx"; document.body.appendChild(fx);
    tip.classList.remove("on");
    /* kulhadi: upar utha (frame 0) → zor se neeche (frame 2) */
    frame(0);
    var up = man.animate([{ transform: "translateY(" + my + "px) rotate(0deg)" }, { transform: "translateY(" + (my + 16) + "px) rotate(-16deg)" }], { duration: 160, easing: "ease-out", fill: "forwards" });
    setTimeout(function () {
      frame(2); hap("heavy");
      man.animate([{ transform: "translateY(" + (my + 16) + "px) rotate(-16deg)" }, { transform: "translateY(" + (my + 30) + "px) rotate(14deg)" }, { transform: "translateY(" + (my + 22) + "px) rotate(6deg)" }], { duration: 260, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "forwards" });
      var fl = el("div", "plf"); fl.style.setProperty("--x", hx + "px"); fl.style.setProperty("--y", hy + "px"); fx.appendChild(fl);
      fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
      var cw = el("div"); cw.innerHTML = crack(hx, hy); fx.appendChild(cw);
      rocks(hx, hy);
      if (pg && !RM) {
        pg.style.transformOrigin = "50% " + hy + "px";
        pg.animate([{ transform: "none" }, { transform: "translate(-7px,5px) rotate(-.6deg)" }, { transform: "translate(6px,-4px) rotate(.5deg)" }, { transform: "translate(-3px,2px)" }, { transform: "none" }], { duration: 300 });
        setTimeout(function () {
          pg.__pa = pg.animate([{ transform: "none", opacity: 1, filter: "blur(0)" }, { transform: "translateY(70px) rotate(2.2deg) scale(.93)", opacity: 0.12, filter: "blur(3px)" }], { duration: 480, easing: "cubic-bezier(.55,0,.9,.5)", fill: "forwards" });
          cw.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(60px)" }], { duration: 480, easing: "cubic-bezier(.55,0,.9,.5)", fill: "forwards" });
        }, 380);
      }
      var t0 = Date.now(), p;
      var app = document.getElementById("app"), inApp = !!(app && !app.hidden);      /* website par poora page naya (login popup nahi) */
      try { p = inApp && window.__asbReload ? Promise.resolve(window.__asbReload()) : null; } catch (e) { p = null; }
      if (!p) { setTimeout(function () { location.reload(); }, 950); return; }
      var done = function () {
        setTimeout(function () {
          if (pg && pg.__pa) {
            try { pg.__pa.cancel(); } catch (e) {}
            pg.animate([{ transform: "translateY(-46px) scale(.97)", opacity: 0, filter: "blur(3px)" }, { transform: "translateY(6px) scale(1.005)", opacity: 1, filter: "blur(0)", offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 560, easing: "cubic-bezier(.2,1.2,.4,1)" });
          }
          var okb = el("div", "plok", en() ? "✨ Fresh!" : "✨ Taaza!"); fx.appendChild(okb);
          okb.animate([{ opacity: 0, transform: "translateX(-50%) translateY(-14px) scale(.8)" }, { opacity: 1, transform: "translateX(-50%) scale(1)", offset: 0.2 }, { opacity: 1, transform: "translateX(-50%) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translateX(-50%) translateY(-10px)" }], { duration: 1500, fill: "forwards" });
          setTimeout(function () { if (fx) { fx.remove(); fx = null; } }, 1600);
          frame(3); reset(true); busy = false;
        }, Math.max(0, 900 - (Date.now() - t0)));
      };
      p.then(done, done);
    }, 170);
    void up;
  }
  function start(e) {
    if (busy || e.touches.length !== 1 || scrollTop() > 2 || blocked(e.target)) { on = false; return; }
    on = true; sy = e.touches[0].clientY; dy = 0; target = e.target;
  }
  function move(e) {
    if (!on || busy) return;
    var d = e.touches[0].clientY - sy;
    if (d < 0 || scrollTop() > 2) { if (dy > 0) reset(false); on = false; return; }
    if (d < 14) return;
    ensure(); dy = (d - 14) * 0.62; pose(dy);
  }
  function end() {
    if (!on) return; on = false;
    if (!host) return;
    if (dy > TH && !busy) smash(); else reset(true);
    dy = 0;
  }
  document.addEventListener("touchstart", start, { passive: true });
  document.addEventListener("touchmove", move, { passive: true });
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
  window.ASBPull = { v: 108, _sim: function (d) { ensure(); dy = d; pose(d); }, _release: function () { if (dy > TH) smash(); else reset(true); dy = 0; } };
})();
