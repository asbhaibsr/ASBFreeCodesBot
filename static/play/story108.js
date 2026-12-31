/* Copyright by - @asbhaibsr */
/* v108 · "REWARDS" shabd ki kahani — app / Mini App / website khulte hi din me ek baar (tap karo = skip).
   Kahani: akshar upar se gir kar jamte hain → ASB ka sone ka coin lurhakta hua aata hai aur "S" ko takkar →
   saare akshar domino ki tarah ek ke baad ek gir jaate hain → coin 3D ghoomta hua upar uchhalta hai, usme se
   7 chhote sikke nikal kar har akshar par girte hain → har akshar sikka lagte hi uchhal kar khada aur sunehra →
   coin shabd ke upar baith kar ASB Rewards ka logo ban jaata hai → chamak → parda hat jaata hai.
   Apna code (Web Animations API), koi library nahi. ASBStory.play() se kabhi bhi chala sakte ho. */
(function () {
  "use strict";
  if (window.ASBStory) return;
  var RM = false;
  try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function day() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function en() { return lg("asb_lang") !== "hi"; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function hap(k) { try { var H = window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback; if (H) H.impactOccurred(k || "light"); else if (navigator.vibrate) navigator.vibrate(k === "heavy" ? 18 : 8); } catch (e) {} }
  var CSS =
    "#st108{position:fixed;inset:0;z-index:2147481500;display:grid;place-items:center;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;" +
      "background:radial-gradient(80% 55% at 50% 45%,#2b1277 0%,#130938 55%,#07041a 100%);font-family:Poppins,system-ui,sans-serif}" +
    "#st108 .stg{position:relative;display:flex;flex-direction:column;align-items:center}" +
    "#st108 .stw{position:relative;display:flex;align-items:flex-end;gap:.02em;font-weight:900;font-size:min(16vw,96px);line-height:1;letter-spacing:0;padding:0 .2em}" +
    "#st108 .stl{display:inline-block;color:#efe9ff;transform-origin:0% 100%;will-change:transform;" +
      "text-shadow:0 1px 0 #c9bdf5,0 2px 0 #b3a3ef,0 3px 0 #9d8ae6,0 4px 0 #8571da,0 5px 0 #6c58c9,0 6px 0 #5440b0,0 10px 18px rgba(0,0,0,.55);transition:color .35s,text-shadow .35s}" +
    "#st108 .stl.g{color:#ffd34d;text-shadow:0 1px 0 #f2b52a,0 2px 0 #e09a12,0 3px 0 #c98306,0 4px 0 #b06a00,0 5px 0 #925500,0 6px 0 #6b3a00,0 0 24px rgba(255,200,61,.7),0 12px 20px rgba(0,0,0,.5)}" +
    "#st108 .stc{position:absolute;left:0;top:0;width:min(17vw,100px);height:min(17vw,100px);margin:calc(min(17vw,100px)/-2) 0 0 calc(min(17vw,100px)/-2);border-radius:50%;z-index:3;" +
      "background:#140726 url(/brand/logo_v2.webp?v=1) center/112% no-repeat;box-shadow:0 0 0 4px #ffcf47,0 0 0 7px #9a5a00,0 0 30px rgba(255,200,61,.75),0 12px 24px rgba(0,0,0,.5)}" +
    "#st108 .stc::after{content:'';position:absolute;inset:0;border-radius:50%;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%)}" +
    "#st108 .stm{position:absolute;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;z-index:4;background:radial-gradient(circle at 35% 30%,#fff6c4,#ffcf3f 45%,#c47a06 80%);box-shadow:0 0 0 2px #9a5a00 inset,0 0 14px rgba(255,200,61,.9)}" +
    "#st108 .stp{position:absolute;left:0;top:0;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 10px #ffd34d;z-index:4}" +
    "#st108 .sts{position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:3px solid rgba(255,214,110,.9);z-index:2}" +
    "#st108 .stt{margin-top:22px;color:#cfc6ff;font-weight:700;font-size:min(4.2vw,20px);letter-spacing:.06em;opacity:0}" +
    "#st108 .stk{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;color:rgba(255,255,255,.45);font-size:12px;font-weight:600}" +
    "#st108 .stsh{position:absolute;inset:-10% -20%;pointer-events:none;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);transform:translateX(-120%);z-index:5;mix-blend-mode:overlay}";
  var playing = false;
  function play(opt) {
    opt = opt || {};
    if (playing) return Promise.resolve(false);
    playing = true; window.__story108 = 1;
    return new Promise(function (done) {
      if (!document.getElementById("st108css")) { var st = el("style"); st.id = "st108css"; st.textContent = CSS; document.head.appendChild(st); }
      var O = el("div"); O.id = "st108"; O.setAttribute("role", "img"); O.setAttribute("aria-label", "ASB Rewards");
      var G = el("div", "stg"), Wd = el("div", "stw"), word = "REWARDS", L = [];
      for (var i = 0; i < word.length; i++) { var b = el("b", "stl", word.charAt(i)); L.push(b); Wd.appendChild(b); }
      var tag = el("div", "stt", en() ? "Earn  ·  Play  ·  Win  ·  Redeem" : "Kamao  ·  Khelo  ·  Jeeto  ·  Redeem");
      G.appendChild(Wd); G.appendChild(tag); O.appendChild(G);
      O.appendChild(el("div", "stk", en() ? "Tap to skip" : "Skip karne ke liye tap karo"));
      var C = el("div", "stc"); C.style.transform = "translate(-300px,-300px)"; O.appendChild(C);
      var SH = el("div", "stsh"); O.appendChild(SH);
      document.body.appendChild(O);
      var timers = [], anims = [], over = false;
      function T(ms, f) { timers.push(setTimeout(function () { if (!over) f(); }, ms)); }
      function A(e, k, o) { try { var a = e.animate(k, o); anims.push(a); return a; } catch (er) { return null; } }
      function finish(skip) {
        if (over) return; over = true; timers.forEach(clearTimeout);
        var f = A(O, [{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "scale(1.08)", filter: "blur(8px)" }], { duration: skip ? 260 : 520, easing: "cubic-bezier(.6,0,.8,.4)", fill: "forwards" });
        var end = function () { O.remove(); playing = false; window.__story108 = 0; try { document.dispatchEvent(new Event("story108")); } catch (e) {} done(true); };
        if (f) f.onfinish = end; else end();
      }
      O.addEventListener("click", function () { hap(); finish(true); });
      A(O, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: "backwards" });
      var OR = O.getBoundingClientRect();
      function box(e) { var r = e.getBoundingClientRect(); return { l: r.left - OR.left, t: r.top - OR.top, r: r.right - OR.left, b: r.bottom - OR.top, w: r.width, h: r.height, cx: r.left - OR.left + r.width / 2, cy: r.top - OR.top + r.height / 2 }; }
      function dust(x, y, n, col) {
        for (var k = 0; k < n; k++) {
          var p = el("i", "stp"); if (col) p.style.background = col; O.appendChild(p);
          var a = Math.PI + Math.random() * Math.PI, v = 20 + Math.random() * 50;
          var an = A(p, [{ transform: "translate(" + x + "px," + y + "px) scale(1)", opacity: 1 }, { transform: "translate(" + (x + Math.cos(a) * v) + "px," + (y + Math.sin(a) * v * 0.6) + "px) scale(.2)", opacity: 0 }], { duration: 520 + Math.random() * 260, easing: "cubic-bezier(.15,.8,.3,1)", fill: "forwards" });
          (function (pp) { if (an) an.onfinish = function () { pp.remove(); }; else pp.remove(); })(p);
        }
      }
      /* 1) akshar upar se girte hain */
      L.forEach(function (b, i) {
        var r0 = (i % 2 ? 1 : -1) * (12 + i * 3);
        A(b, [{ transform: "translateY(-110vh) rotate(" + r0 + "deg)", opacity: 1 },
              { transform: "translateY(0) rotate(0) scale(1.14,.8)", offset: 0.72 },
              { transform: "translateY(-7%) scale(.95,1.06)", offset: 0.86 }, { transform: "none" }],
          { duration: 700, delay: 60 * i, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "backwards" });
        T(60 * i + 500, function () { var q = box(b); dust(q.cx, q.b, 5); if (i === L.length - 1) hap(); });
      });
      /* 2) coin lurhakta aata hai, "S" ko takkar */
      var cs = 0, base = 0, hitX = 0, rot = 0;
      T(1050, function () {
        var s = box(L[L.length - 1]); cs = C.getBoundingClientRect().width / 2; base = s.b - cs - 2; hitX = s.r + cs - 2;
        var sx = OR.width + cs * 2, dist = sx - hitX; rot = -dist / cs * 57.3;
        A(C, [{ transform: "translate(" + sx + "px," + base + "px) rotate(0deg)" }, { transform: "translate(" + hitX + "px," + base + "px) rotate(" + rot + "deg)" }],
          { duration: 680, easing: "cubic-bezier(.4,0,.9,.7)", fill: "forwards" });
      });
      /* 3) domino: S → D → R → A → W → E → R */
      var ANG = [-86, -52, -50, -50, -50, -50, -48];
      T(1720, function () {
        hap("medium");
        A(C, [{ transform: "translate(" + hitX + "px," + base + "px) rotate(" + rot + "deg)" }, { transform: "translate(" + (hitX + cs * 0.5) + "px," + base + "px) rotate(" + (rot + 28.6) + "deg)" }], { duration: 260, easing: "ease-out", fill: "forwards" });
        for (var j = L.length - 1; j >= 0; j--) {
          (function (b, k, n) {
            var a = ANG[k];
            A(b, [{ transform: "none" }, { transform: "rotate(" + (a - 6) + "deg)", offset: 0.82 }, { transform: "rotate(" + a + "deg)" }],
              { duration: 400, delay: n * 95, easing: "cubic-bezier(.55,0,.9,.55)", fill: "forwards" });
            T(1720 - 1720 + n * 95 + 330, function () { var q = box(b); dust(q.l + 4, q.b, 3); });
          })(L[j], j, L.length - 1 - j);
        }
      });
      T(1720 + 6 * 95 + 420, function () {                                  /* aakhri gira — zameen hili */
        hap("heavy"); A(G, [{ transform: "translate(0,0)" }, { transform: "translate(-6px,4px)" }, { transform: "translate(5px,-3px)" }, { transform: "translate(-3px,2px)" }, { transform: "none" }], { duration: 320 });
      });
      /* 4) coin 3D ghoomta hua upar */
      var top = 0, cx = 0;
      T(2850, function () {
        var w = box(Wd); cx = w.cx; top = w.t - cs * 2.4;
        var r1 = rot + 28.6;
        A(C, [{ transform: "translate(" + (hitX + cs * 0.5) + "px," + base + "px) rotate(" + r1 + "deg) rotateY(0deg) scale(1)" },
              { transform: "translate(" + ((hitX + cx) / 2) + "px," + (top - 40) + "px) rotate(" + (r1 / 2) + "deg) rotateY(540deg) scale(1.35)", offset: 0.6 },
              { transform: "translate(" + cx + "px," + top + "px) rotate(0deg) rotateY(1080deg) scale(1.5)" }],
          { duration: 760, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
      });
      /* 5) coin se 7 sikke nikal kar har akshar par */
      T(3640, function () {
        hap("medium");
        var ring = el("i", "sts"); O.appendChild(ring);
        var ra = A(ring, [{ transform: "translate(" + cx + "px," + top + "px) scale(.4)", opacity: 1 }, { transform: "translate(" + cx + "px," + top + "px) scale(2.6)", opacity: 0 }], { duration: 600, easing: "ease-out", fill: "forwards" });
        if (ra) ra.onfinish = function () { ring.remove(); };
        A(C, [{ transform: "translate(" + cx + "px," + top + "px) scale(1.5)" }, { transform: "translate(" + cx + "px," + top + "px) scale(1.8)" }, { transform: "translate(" + cx + "px," + top + "px) scale(1.5)" }], { duration: 300, fill: "forwards" });
        L.forEach(function (b, i) {
          var m = el("i", "stm"); O.appendChild(m);
          var q = box(b), tx = q.cx, ty = q.t + q.h * 0.2, mx = (cx + tx) / 2, my = Math.min(top, ty) - 70 - Math.abs(i - 3) * 8;
          var an = A(m, [{ transform: "translate(" + cx + "px," + top + "px) scale(.4)" }, { transform: "translate(" + mx + "px," + my + "px) scale(1.1)", offset: 0.5 }, { transform: "translate(" + tx + "px," + ty + "px) scale(1)" }],
            { duration: 520, delay: i * 55, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" });
          T(3640 - 3640 + i * 55 + 520, function () {
            m.remove(); dust(tx, ty, 6, "#ffd34d"); hap();
            var a = ANG[i];
            A(b, [{ transform: "rotate(" + a + "deg)" }, { transform: "translateY(-18%) rotate(10deg) scale(1.08)", offset: 0.55 }, { transform: "translateY(2%) rotate(-3deg) scale(.98,1.03)", offset: 0.8 }, { transform: "none" }],
              { duration: 560, easing: "cubic-bezier(.3,1.3,.5,1)", fill: "forwards" });
            b.classList.add("g");
          });
          void an;
        });
      });
      /* 6) coin shabd ke upar baith kar logo — chamak + tagline */
      T(4520, function () {
        var w = box(Wd), y = w.t - cs * 1.25;
        A(C, [{ transform: "translate(" + cx + "px," + top + "px) scale(1.5) rotate(0)" }, { transform: "translate(" + w.cx + "px," + y + "px) scale(1.05) rotate(360deg)" }], { duration: 560, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "forwards" });
        A(SH, [{ transform: "translateX(-120%)" }, { transform: "translateX(120%)" }], { duration: 900, delay: 300, easing: "ease-in-out", fill: "forwards" });
        A(tag, [{ opacity: 0, transform: "translateY(14px)", letterSpacing: ".3em" }, { opacity: 1, transform: "none", letterSpacing: ".06em" }], { duration: 600, delay: 260, easing: "cubic-bezier(.2,1,.3,1)", fill: "forwards" });
      });
      T(opt.hold || 5900, function () { finish(false); });
    });
  }
  /* din me ek baar, boot screen hatne ke baad (login screen par nahi — wahan apni 3D tijori hai) */
  function ready() {
    var bt = document.getElementById("boot");
    if (bt && !bt.classList.contains("hide") && getComputedStyle(bt).display !== "none" && bt.offsetHeight) return false;
    var au = document.getElementById("auth"); if (au && !au.hidden) return null;
    var app = document.getElementById("app"), site = document.querySelector("#mgate.wsite");
    if (!(app && !app.hidden) && !site) return false;
    if (document.querySelector(".sheet-bg,.khw,.rmw,.gmw,#st108")) return false;
    return true;
  }
  function auto() {
    if (RM || navigator.webdriver || window.__fxNoAuto || lg("asb_story") === day() || document.hidden) return;
    var tries = 0;
    (function tick() {
      var r = ready();
      if (r === null) return;                   /* login screen — aaj nahi */
      if (r) { ls("asb_story", day()); play(); return; }
      if (++tries < 40) setTimeout(tick, 500);
    })();
  }
  window.ASBStory = { play: play, v: 108 };
  if (document.readyState === "complete") setTimeout(auto, 400); else window.addEventListener("load", function () { setTimeout(auto, 400); });
})();
