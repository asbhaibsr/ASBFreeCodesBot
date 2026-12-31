/* Copyright by - @asbhaibsr · All rights reserved. · Bina likhit permission copy / use / bechna mana hai — LICENSE dekho. */
/* v109 · ASB reels ka brand layer — har reel template (feature / story / day) me same app wala look:
   1) shuruaat me 3D sikka "mint" hota hai (kinare se ghoom kar saamne) + shockwave
   2) caption ke shabd 3D tiles ki tarah ghoom kar jud'te hain (safed = baingani gehrai, khaas shabd = sona)
   3) upar sone ki patti — poori reel ki progress, aage ek chhota ghoomta sikka
   4) hook aur end par portal ke chhalle (alag speed), end par sone ki roshni ki kirne
   Sab kuch frame ke time (t) se banta hai — wall clock nahi — isliye har render ek jaisa. Bas MIT/apna code. */
(function () {
  "use strict";
  var D = document, W = 1080, H = 1920;
  var STUDIO = !!(window.SCRIPT && SCRIPT.shots) && typeof window.R !== "function";      // reel3d studio (3D reel / fact / screen reel)
  if (window.__bfx || (!STUDIO && (typeof window.R !== "function" || !window.DATA || !DATA.scenes))) return; window.__bfx = 1;
  var PLAIN = STUDIO && SCRIPT.shots.some(function (x) { return x.t === "fact" || x.t === "screens"; });   // fact / screen reel: ASB ka sikka nahi, sirf sundar text
  var css = [
    "@font-face{font-family:BfxPop;src:url('" + (STUDIO ? "./run/" : "fonts/") + "Poppins-Bold.ttf');font-weight:800}",
    "#bfx{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;z-index:9000;overflow:hidden;transform-origin:0 0}",
    STUDIO ? "#bfxp{display:none}#bar{background:linear-gradient(90deg,#7c5cff,#ffd34d)!important;box-shadow:0 0 12px rgba(255,211,77,.7)}#cap b .bw.g{color:transparent}" : "",
    "#bfxc{position:absolute;left:0;top:0;width:1080px;height:1920px}",
    "#bfxp{position:absolute;left:60px;right:60px;top:22px;height:8px;border-radius:8px;background:rgba(255,255,255,.14);box-shadow:inset 0 1px 2px rgba(0,0,0,.5)}",
    "#bfxp i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:8px;background:linear-gradient(90deg,#7c5cff,#ffd34d);box-shadow:0 0 14px rgba(255,211,77,.8)}",
    ".bw{display:inline-block;text-shadow:none!important;transform-origin:50% 100%;backface-visibility:hidden;",
    "  filter:drop-shadow(0 3px 0 #8f7bf0) drop-shadow(0 3px 0 #4b33b8) drop-shadow(0 3px 0 #2b1277) drop-shadow(0 10px 14px rgba(0,0,0,.55))}",
    ".bw.g{background:linear-gradient(180deg,#fffbe6 0%,#ffe48a 30%,#ffd34d 55%,#e8a317 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;",
    "  filter:drop-shadow(0 3px 0 #c98a10) drop-shadow(0 3px 0 #8a5200) drop-shadow(0 3px 0 #4a2600) drop-shadow(0 10px 14px rgba(0,0,0,.55))}"
  ].join("\n");
  var st = D.createElement("style"); st.textContent = css; D.head.appendChild(st);
  var root = D.createElement("div"); root.id = "bfx";
  root.innerHTML = '<canvas id="bfxc" width="1080" height="1920"></canvas><div id="bfxp"><i></i></div>';
  D.body.appendChild(root);          // #st me nahi — template har scene par #st saaf karta hai
  if (STUDIO) { var fit = function () { root.style.transform = "scale(" + (innerWidth / W) + ")"; }; fit(); addEventListener("resize", fit); }
  var cv = D.getElementById("bfxc"), cx = cv.getContext("2d"), bar = root.querySelector("#bfxp i");

  var starts = [], total = 0; (STUDIO ? SCRIPT.shots : DATA.scenes).forEach(function (s) { starts.push(total); total += +s.d || 0; });
  var NS = starts.length;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function eo(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function bk(x) { x = cl(x); var c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ── 3D sikka (canvas): ang = Y-axis ghoomaav (0 = saamne) ── */
  function coin(x, y, r, ang, a) {
    var c = Math.cos(ang), sx = Math.max(.03, Math.abs(c)), th = Math.abs(Math.sin(ang)) * r * .22, dir = Math.sin(ang) >= 0 ? 1 : -1;
    cx.save(); cx.globalAlpha = a; cx.translate(x, y);
    for (var k = 10; k >= 0; k--) { cx.beginPath(); cx.ellipse(dir * th * k / 10, 0, r * sx, r, 0, 0, Math.PI * 2); cx.fillStyle = k === 10 ? "#4a2600" : (k % 2 ? "#a86400" : "#7a4300"); cx.fill(); }
    var g = cx.createRadialGradient(-r * sx * .35, -r * .4, r * .08, 0, 0, r * 1.02);
    g.addColorStop(0, "#fffbe6"); g.addColorStop(.35, "#ffe48a"); g.addColorStop(.7, "#ffc21a"); g.addColorStop(1, "#b9770a");
    cx.beginPath(); cx.ellipse(0, 0, r * sx, r, 0, 0, Math.PI * 2); cx.fillStyle = g; cx.fill();
    cx.lineWidth = r * .06; cx.strokeStyle = "rgba(122,67,0,.8)"; cx.beginPath(); cx.ellipse(0, 0, r * sx * .84, r * .84, 0, 0, Math.PI * 2); cx.stroke();
    cx.lineWidth = r * .025; cx.strokeStyle = "rgba(255,246,196,.8)"; cx.beginPath(); cx.ellipse(0, 0, r * sx * .78, r * .78, 0, 0, Math.PI * 2); cx.stroke();
    for (var d = 0; d < 36; d++) { var q = d / 36 * Math.PI * 2; cx.beginPath(); cx.moveTo(Math.cos(q) * r * sx * .9, Math.sin(q) * r * .9); cx.lineTo(Math.cos(q) * r * sx * .97, Math.sin(q) * r * .97); cx.strokeStyle = "rgba(90,48,0,.45)"; cx.lineWidth = r * .02; cx.stroke(); }
    cx.scale(sx, 1); cx.font = "800 " + Math.round(r * .58) + "px BfxPop,Poppins,sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.fillStyle = "rgba(90,48,0,.7)"; cx.fillText("ASB", r * .025, r * .07);
    cx.fillStyle = "rgba(255,251,230,.95)"; cx.fillText("ASB", -r * .012, r * .03);
    var sh = cx.createLinearGradient(-r, -r, r, r); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(.48, "rgba(255,255,255,.0)"); sh.addColorStop(.52, "rgba(255,255,255,.45)"); sh.addColorStop(.56, "rgba(255,255,255,0)");
    cx.globalCompositeOperation = "source-atop"; cx.fillStyle = sh; cx.fillRect(-r, -r, r * 2, r * 2);
    cx.restore();
  }
  /* ── portal ke chhalle ── */
  function rings(x, y, T, a) {
    cx.save(); cx.translate(x, y); cx.globalAlpha = a;
    [[300, .35, 26, "#ffd34d"], [430, -.22, 40, "#a78bfa"], [570, .14, 60, "#ffd34d"]].forEach(function (R_, n) {
      cx.save(); cx.rotate(T * R_[1]); cx.setLineDash([R_[2], R_[2] * .7]); cx.lineWidth = n === 1 ? 5 : 3; cx.strokeStyle = R_[3];
      cx.shadowColor = R_[3]; cx.shadowBlur = 16; cx.beginPath(); cx.ellipse(0, 0, R_[0], R_[0] * .34, 0, 0, Math.PI * 2); cx.stroke(); cx.restore();
    });
    cx.restore();
  }
  function rays(x, y, T, a) {
    cx.save(); cx.translate(x, y); cx.rotate(T * .25); cx.globalAlpha = a; cx.globalCompositeOperation = "lighter";
    for (var k = 0; k < 14; k++) { var q = k / 14 * Math.PI * 2; var g = cx.createLinearGradient(0, 0, Math.cos(q) * 900, Math.sin(q) * 900); g.addColorStop(0, "rgba(255,211,77,.35)"); g.addColorStop(1, "rgba(255,211,77,0)");
      cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, 900, q - .07, q + .07); cx.closePath(); cx.fillStyle = g; cx.fill(); }
    cx.restore();
  }
  function sparks(x, y, T, n, spread, a) {
    cx.save(); cx.globalCompositeOperation = "lighter";
    for (var k = 0; k < n; k++) { var ph = (T * (.35 + rnd(k) * .4) + rnd(k + 3)) % 1, ang = rnd(k + 7) * Math.PI * 2, rr = spread * (.3 + ph * .9);
      var px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * .8 - ph * 120, s = (1 - ph) * (3 + rnd(k + 11) * 5);
      cx.globalAlpha = a * (1 - ph); cx.fillStyle = k % 3 ? "#ffd34d" : "#fff6c4"; cx.beginPath(); cx.arc(px, py, s, 0, Math.PI * 2); cx.fill(); }
    cx.restore();
  }

  /* ── caption: shabd -> 3D tiles ── */
  var EMO = /[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/;
  function split(cap) {
    var words = [];
    (function walk(n, gold) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/); if (parts.length === 1 && !parts[0]) return;
          var frag = D.createDocumentFragment();
          parts.forEach(function (p) { if (!p) return; if (/^\s+$/.test(p)) { frag.appendChild(D.createTextNode(p)); return; }
            var s = D.createElement("span"); s.className = "bw" + (gold && !EMO.test(p) ? " g" : ""); s.textContent = p; frag.appendChild(s); words.push(s); });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !/^(IMG|SVG|CANVAS|BR)$/i.test(c.tagName) && !c.classList.contains("bw")) {
          var cs = getComputedStyle(c), col = cs.color, m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(col) || [], goldy = +m[1] > 200 && +m[2] > 150 && +m[3] < 140;
          walk(c, gold || /^(B|EM|STRONG|MARK)$/.test(c.tagName) && goldy || goldy);
        }
      });
    })(cap, false);
    return words;
  }
  var CAPS = [];
  function captions(i, t) {
    var caps = [].slice.call(D.querySelectorAll("#cap,.cap")).filter(function (c, k, a) { return a.indexOf(c) === k && c.offsetParent !== null && !c.closest("#bfx"); });
    caps.forEach(function (cap) {
      var nsc = cap.__bfxScene !== i, W_ = cap.__bfxW || [];
      if (!W_.length || !W_[0].isConnected) cap.__bfxW = split(cap);                 // template ne text dobara likha (studio har frame likhta hai) — phir se tod do
      if (cap.__bfxSig !== cap.textContent) { cap.__bfxSig = cap.textContent; cap.__bfxT0 = nsc ? 0 : t; }   // naya scene = 0 se; scene ke beech naya text = abhi se
      if (nsc) { cap.__bfxScene = i; if (cap.__bfxT0 == null || cap.__bfxT0 > t) cap.__bfxT0 = 0; }
      var t0 = cap.__bfxT0 || 0;
      (cap.__bfxW || []).forEach(function (w, k) {
        var a = t - t0 - .05 - k * .065, p = cl(a / .42), e = bk(p);
        w.style.opacity = a < 0 ? "0" : String(cl(a / .12));
        w.style.transform = p >= 1 ? "" : "perspective(700px) translateY(" + ((1 - e) * 46).toFixed(1) + "px) rotateX(" + ((1 - eo(p)) * -100).toFixed(1) + "deg)";
      });
    });
  }

  if (STUDIO) {
    /* studio.js har frame ke aakhir me (caption likhne ke baad) ye bulata hai: t = poori video ka time */
    window.__bfxFrame = function (t, tot) {
      try {
        if (tot) total = tot; cx.clearRect(0, 0, W, H); captions(0, t);
        if (PLAIN) return;
        if (t < .95) { intro(t, t); return; }
        var ea = cl((t - (total - 3.2)) / .6); if (ea > 0) { rays(540, 820, t, .3 * ea); sparks(540, 820, t, 22, 460, ea); }
      } catch (e) { if (!window.__bfxErr) { window.__bfxErr = 1; console.error("bfx", e && e.message); } }
    };
  } else {
    var _R = window.R;
    window.R = function (i, t) {
      var r = _R.apply(this, arguments);
      try { frame(i, t); } catch (e) { if (!window.__bfxErr) { window.__bfxErr = 1; console.error("bfx", e && e.message); } }
      return r;
    };
  }
  function intro(t, T) {
      var fade = 1 - cl((t - .6) / .35);
      cx.save(); cx.globalAlpha = fade; var bgG = cx.createRadialGradient(540, 860, 60, 540, 960, 1300); bgG.addColorStop(0, "#2b1277"); bgG.addColorStop(1, "#0b0f1f"); cx.fillStyle = bgG; cx.fillRect(0, 0, W, H); cx.restore();
      rays(540, 880, T, .55 * fade * eo(t / .4));
      var sw = cl((t - .36) / .5); if (sw > 0 && sw < 1) { cx.save(); cx.globalAlpha = (1 - sw) * .8 * fade; cx.lineWidth = 14 * (1 - sw) + 2; cx.strokeStyle = "#ffd34d"; cx.shadowColor = "#ffd34d"; cx.shadowBlur = 30; cx.beginPath(); cx.arc(540, 880, 240 + sw * 520, 0, Math.PI * 2); cx.stroke(); cx.restore(); }
      var ang = (1 - eo(t / .5)) * 1.53, sc = .62 + .38 * bk(t / .5);
      coin(540, 880 + (1 - eo(t / .45)) * 90, 250 * sc, ang, fade);
      sparks(540, 880, T, 26, 420, fade);
      cx.save(); cx.globalAlpha = fade * eo((t - .3) / .3); cx.font = "800 96px BfxPop,Poppins,sans-serif"; cx.textAlign = "center"; cx.fillStyle = "#4a2600"; cx.fillText("ASB REWARDS", 540, 1262);
      var tg = cx.createLinearGradient(0, 1180, 0, 1262); tg.addColorStop(0, "#fffbe6"); tg.addColorStop(.5, "#ffd34d"); tg.addColorStop(1, "#e8a317"); cx.fillStyle = tg; cx.fillText("ASB REWARDS", 540, 1254); cx.restore();
  }
  function frame(i, t) {
    var T = (starts[i] || 0) + t, s = DATA.scenes[i] || {}, last = i === NS - 1, d = +s.d || 1;
    bar.style.width = (cl(T / total) * 100).toFixed(2) + "%";
    cx.clearRect(0, 0, W, H);
    // progress ka chhota sikka (patti ke aage)
    var bx = 60 + cl(T / total) * (W - 120);
    coin(bx, 26, 17, T * 2.4, .95);
    captions(i, t);
    // hook: sikka mint intro (pehle 0.95s)
    if (i === 0 && t < .95) { intro(t, T); return; }
    // hook (baaki) aur end: portal ke chhalle + chingari
    if (i === 0) { var ha = .55 * cl((t - .8) / .4) * (1 - cl((t - (d - .5)) / .5)); rings(540, 1060, T, ha); sparks(540, 1000, T, 14, 380, ha); }
    if (last) {
      var ea = cl(t / .5);
      rays(540, 820, T, .32 * ea); rings(540, 860, T, .45 * ea); sparks(540, 820, T, 22, 460, ea);
    }
  }
})();
