/* Copyright by - @asbhaibsr */
/* v108 · ASB Rewards login 3D stage — apna code, koi bahar ki library nahi (canvas 2D + 3D projection).
   Kya dikhta hai: ghoomta asli sone ka ASB coin (reeded kinara, bezel ke moti, chamak ki patti, peeche sitara),
   uske charon taraf 3D orbit me inaam ke token (aage-peeche depth ke saath), peeche ghoomti roshni ki kirne,
   paas aati sunehri dhool (3D starfield), tairte kaanch ke tukde, phone hilane / ungli ghumane par 3D parallax.
   Shuru me coin door se ghoomta hua aata hai, utarte hi shockwave + chingari. Coin dabao = tez ghoomega + chingari.
   ASBL3D.mount(el, {mini:true|false}) → {stop()}. Reduced-motion par sirf ek sundar sthir frame. */
(function () {
  "use strict";
  if (window.ASBL3D) return;
  var RM = false;
  try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var IM = {};
  function img(src) { if (IM[src]) return IM[src]; var i = new Image(); i.decoding = "async"; i.src = src; IM[src] = i; return i; }
  function ok(i) { return i && i.complete && i.naturalWidth > 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eob(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }

  /* ---------- sprites (ek baar banao, har frame sirf drawImage) ---------- */
  function glowSprite(r, g, b, s) {
    var c = mk(s, s), x = c.getContext("2d"), gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",1)"); gr.addColorStop(0.25, "rgba(" + r + "," + g + "," + b + ",.45)");
    gr.addColorStop(0.6, "rgba(" + r + "," + g + "," + b + ",.08)"); gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
    x.fillStyle = gr; x.fillRect(0, 0, s, s); return c;
  }
  function starSprite(s) {
    var c = mk(s, s), x = c.getContext("2d"), h = s / 2;
    x.translate(h, h); x.globalCompositeOperation = "lighter";
    var g = x.createRadialGradient(0, 0, 0, 0, 0, h * 0.5); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,220,120,0)");
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, h * 0.5, 0, 7); x.fill();
    for (var k = 0; k < 2; k++) {
      x.save(); x.rotate(k * Math.PI / 2);
      var l = x.createLinearGradient(-h, 0, h, 0); l.addColorStop(0, "rgba(255,230,160,0)"); l.addColorStop(0.5, "rgba(255,255,255,.95)"); l.addColorStop(1, "rgba(255,230,160,0)");
      x.fillStyle = l; x.beginPath(); x.moveTo(-h, 0); x.quadraticCurveTo(0, -h * 0.07, h, 0); x.quadraticCurveTo(0, h * 0.07, -h, 0); x.fill(); x.restore();
    }
    return c;
  }
  var SPR = null;
  function sprites() {
    if (SPR) return SPR;
    SPR = { gold: glowSprite(255, 196, 60, 128), vio: glowSprite(140, 92, 255, 128), cyan: glowSprite(56, 200, 255, 128), white: glowSprite(255, 250, 235, 64), star: starSprite(96) };
    return SPR;
  }
  var TOK = ["l_gift", "l_gem", "e_game", "l_coins", "e_trophy", "e_wheel", "e_bolt"];

  function mount(host, o) {
    o = o || {};
    var mini = !!o.mini, S = sprites();
    var logo = img(o.logo || "/brand/logo_v2.webp?v=1");
    var icons = TOK.map(function (n) { return img("/icons/" + n + ".webp?v=6"); });
    var cv = document.createElement("canvas"); cv.className = "l3cv"; cv.setAttribute("aria-hidden", "true");
    host.insertBefore(cv, host.firstChild);
    var ctx = cv.getContext("2d");
    var W = 1, H = 1, D = 1, R = 50, CX = 0, CY = 0, FACE = null, BACK = null, RAYS = null, faceR = 0, alive = true, raf = 0;
    var t0 = 0, last = 0, T = 0, spinB = 0, ang = 0.6;
    var px = 0, py = 0, tx = 0, ty = 0;                        /* parallax: abhi aur lakshya */
    var dust = [], shards = [], sparks = [], waves = [];
    var NDUST = mini ? 26 : 90;

    function resize() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height); D = Math.min(1.5, window.devicePixelRatio || 1);   /* v109: kam RAM wale Android par halka — canvas max 1.5x */
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.width = W + "px"; cv.style.height = H + "px";
      R = mini ? Math.min(W * 0.2, H * 0.3) : Math.min(W * 0.23, H * 0.3);
      CX = W / 2; CY = mini ? H * 0.5 : H * 0.47;
      buildFaces(); buildRays();
    }
    /* ---- coin ka chehra: sone ka bezel + moti + beech me ASB logo ---- */
    function bezel(x, r) {
      var g = x.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, "#fff3b8"); g.addColorStop(0.22, "#ffd34d"); g.addColorStop(0.5, "#e59a12"); g.addColorStop(0.75, "#ffcf47"); g.addColorStop(1, "#8a4f00");
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
      var g2 = x.createLinearGradient(r, r, -r, -r);                       /* andar ki naali (ulta ujala = gehrai) */
      g2.addColorStop(0, "#fff0a8"); g2.addColorStop(0.5, "#c47a06"); g2.addColorStop(1, "#6b3a00");
      x.fillStyle = g2; x.beginPath(); x.arc(0, 0, r * 0.9, 0, 7); x.fill();
      for (var i = 0; i < 40; i++) {                                         /* bezel ke moti */
        var a = i / 40 * Math.PI * 2, bx = Math.cos(a) * r * 0.95, by = Math.sin(a) * r * 0.95, br = r * 0.022;
        var bg = x.createRadialGradient(bx - br * 0.4, by - br * 0.4, 0, bx, by, br * 1.2);
        bg.addColorStop(0, "#fffbe0"); bg.addColorStop(0.6, "#f2b52a"); bg.addColorStop(1, "#7a4300");
        x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill();
      }
    }
    function buildFaces() {
      var r = Math.round(R * D), s = r * 2 + 4; faceR = r;
      FACE = mk(s, s); var x = FACE.getContext("2d"); x.translate(s / 2, s / 2); bezel(x, r);
      x.save(); x.beginPath(); x.arc(0, 0, r * 0.86, 0, 7); x.clip();
      x.fillStyle = "#120726"; x.fillRect(-r, -r, 2 * r, 2 * r);
      if (ok(logo)) { var k = (r * 0.86 * 2) / (logo.naturalWidth * 0.93); x.drawImage(logo, -logo.naturalWidth * k / 2, -logo.naturalHeight * k / 2, logo.naturalWidth * k, logo.naturalHeight * k); }
      else { x.fillStyle = "#ffd34d"; x.font = "900 " + (r * 0.55) + "px Poppins,system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ASB", 0, 0); }
      var vg = x.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 0.88); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.45)");
      x.fillStyle = vg; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
      x.lineWidth = r * 0.025; x.strokeStyle = "rgba(255,245,200,.85)"; x.beginPath(); x.arc(0, 0, r * 0.865, 0, 7); x.stroke();
      /* peeche ka chehra: baingani enamel + ubhra sitara + ASB REWARDS */
      BACK = mk(s, s); var y = BACK.getContext("2d"); y.translate(s / 2, s / 2); bezel(y, r);
      var eg = y.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 0.86); eg.addColorStop(0, "#6c3cff"); eg.addColorStop(0.7, "#2b0f78"); eg.addColorStop(1, "#16063d");
      y.fillStyle = eg; y.beginPath(); y.arc(0, 0, r * 0.86, 0, 7); y.fill();
      y.save(); y.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.2 : r * 0.46; y.lineTo(Math.cos(a) * rr, Math.sin(a) * rr - r * 0.1); }
      y.closePath(); var sg = y.createLinearGradient(-r * 0.4, -r * 0.5, r * 0.4, r * 0.3); sg.addColorStop(0, "#fff6c4"); sg.addColorStop(0.5, "#ffc21f"); sg.addColorStop(1, "#b06a00");
      y.shadowColor = "rgba(0,0,0,.5)"; y.shadowBlur = r * 0.06; y.shadowOffsetY = r * 0.03; y.fillStyle = sg; y.fill(); y.restore();
      y.fillStyle = "#ffe48a"; y.textAlign = "center"; y.textBaseline = "middle"; y.font = "800 " + (r * 0.15) + "px Poppins,system-ui";
      y.fillText("ASB REWARDS", 0, r * 0.52);
    }
    function buildRays() {
      var s = Math.round(R * 6 * D); RAYS = mk(s, s); var x = RAYS.getContext("2d"), h = s / 2; x.translate(h, h);
      for (var i = 0; i < 14; i++) {
        x.save(); x.rotate(i / 14 * Math.PI * 2 + (i % 2) * 0.08);
        var g = x.createLinearGradient(0, 0, h, 0); g.addColorStop(0, "rgba(255,210,90,.34)"); g.addColorStop(0.5, "rgba(255,170,40,.1)"); g.addColorStop(1, "rgba(255,170,40,0)");
        x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(h, -h * (i % 2 ? 0.05 : 0.09)); x.lineTo(h, h * (i % 2 ? 0.05 : 0.09)); x.closePath(); x.fill(); x.restore();
      }
    }
    function seed() {
      dust = [];
      for (var i = 0; i < NDUST; i++) dust.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), c: Math.random() < 0.2 ? 1 : 0 });
      shards = [];
      var n = mini ? 3 : 8;
      for (var j = 0; j < n; j++) shards.push({ x: (Math.random() * 2 - 1) * 0.95, y: (Math.random() * 2 - 1) * 0.85, d: 0.3 + Math.random() * 0.9, s: 0.18 + Math.random() * 0.3, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.9, b: Math.random() * 6, vb: 0.3 + Math.random() * 0.6, k: j % 3 });
    }
    /* ---- 3D projection: coin ke frame me (Y ghoom → X jhuk) ---- */
    var cy_ = 0, sy_ = 0, cx_ = 0, sx_ = 0, F = 1, kz = 1;
    function prj(x, y, z, out) {
      var x1 = x * cy_ + z * sy_, z1 = -x * sy_ + z * cy_;
      var y2 = y * cx_ - z1 * sx_, z2 = y * sx_ + z1 * cx_;
      var s = F / (F - z2) * kz;
      out.x = CX + x1 * s; out.y = CY - y2 * s; out.z = z2; return out;
    }
    var P0 = {}, P1 = {}, P2 = {}, P3 = {}, PC = {}, PU = {}, PV = {};
    function coin(ox, oy, k) {
      var r = R, h = R * 0.13, N = 64, L = [-0.45, 0.55, 0.7];             /* L = roshni ki disha */
      CXs = CX; CYs = CY; CX += ox; CY += oy; kz = k; F = R * 7;
      cy_ = Math.cos(ang); sy_ = Math.sin(ang);
      var tilt = 0.18 + py * 0.12; cx_ = Math.cos(tilt); sx_ = Math.sin(tilt);
      /* chehre ka normal (0,0,1) ghuma ke — kaunsa chehra dikhega */
      var nz = (-0 * sy_ + 1 * cy_) * cx_, front = nz > 0;
      /* kinara (reeded edge) — sirf jo patti camera ki taraf hai */
      for (var i = 0; i < N; i++) {
        var a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, am = (a0 + a1) / 2;
        var nx = Math.cos(am), ny = Math.sin(am);
        var rnx = nx * cy_, rnz1 = -nx * sy_, rny = ny * cx_ - rnz1 * sx_, rnz = ny * sx_ + rnz1 * cx_;
        if (rnz <= -0.02) continue;
        prj(Math.cos(a0) * r, Math.sin(a0) * r, h, P0); prj(Math.cos(a1) * r, Math.sin(a1) * r, h, P1);
        prj(Math.cos(a1) * r, Math.sin(a1) * r, -h, P2); prj(Math.cos(a0) * r, Math.sin(a0) * r, -h, P3);
        var lum = 0.32 + 0.68 * Math.max(0, rnx * L[0] + rny * L[1] + rnz * L[2]);
        lum += Math.pow(Math.max(0, rnz), 18) * 0.5;
        if (i % 2) lum *= 0.8;
        lum = cl(lum, 0, 1.25);
        var R0 = cl(120 + 150 * lum, 0, 255) | 0, G0 = cl(66 + 150 * lum, 0, 255) | 0, B0 = cl(0 + 90 * lum * lum, 0, 255) | 0;
        ctx.fillStyle = "rgb(" + R0 + "," + G0 + "," + B0 + ")";
        ctx.beginPath(); ctx.moveTo(P0.x, P0.y); ctx.lineTo(P1.x, P1.y); ctx.lineTo(P2.x, P2.y); ctx.lineTo(P3.x, P3.y); ctx.closePath(); ctx.fill();
      }
      /* chehra: affine (center + u + v) — chhote perspective ke saath bilkul theek */
      var zf = front ? h : -h;
      prj(0, 0, zf, PC); prj(r, 0, zf, PU); prj(0, r, zf, PV);
      var ux = (PU.x - PC.x) / faceR, uy = (PU.y - PC.y) / faceR, vx = (PV.x - PC.x) / faceR, vy = (PV.y - PC.y) / faceR;
      ctx.save();
      ctx.setTransform(D * ux * (front ? 1 : -1), D * uy * (front ? 1 : -1), -D * vx, -D * vy, D * PC.x, D * PC.y);
      var img_ = front ? FACE : BACK, s = img_.width;
      ctx.drawImage(img_, -s / 2, -s / 2);
      /* chamak ki patti (coin ghoomte hi chehre par se guzarti hai) + andhera jab roshni se door */
      ctx.beginPath(); ctx.arc(0, 0, faceR * 0.995, 0, 7); ctx.clip();
      var band = -Math.sin(ang * 1.0 + 0.6) * faceR * 1.6;
      var g = ctx.createLinearGradient(band - faceR * 0.5, -faceR, band + faceR * 0.5, faceR);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,250,225,.42)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(-faceR, -faceR, faceR * 2, faceR * 2);
      ctx.globalCompositeOperation = "source-over";
      var lit = Math.abs(nz);
      ctx.fillStyle = "rgba(10,4,30," + ((1 - lit) * 0.55).toFixed(3) + ")"; ctx.fillRect(-faceR, -faceR, faceR * 2, faceR * 2);
      ctx.restore();
      /* seedha samne aaye to lens flare */
      if (lit > 0.95) {
        var f = (lit - 0.95) / 0.05; ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = f * 0.9;
        var ss = R * 1.5; ctx.drawImage(S.star, PC.x - R * 0.42 - ss / 2, PC.y - R * 0.4 - ss / 2, ss, ss);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      }
      CX = CXs; CY = CYs; kz = 1;
      return nz;
    }
    var CXs = 0, CYs = 0;
    function tokens(t, behind, ox, oy, appear) {
      var n = mini ? 5 : 7, rx = R * (mini ? 1.95 : 1.72), ry = R * 0.36, tilt = -0.16 + px * 0.08;
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      for (var i = 0; i < n; i++) {
        var ph = t * 0.5 + i / n * Math.PI * 2, d = Math.sin(ph);
        if ((d < 0) !== behind) continue;
        var pop = cl((appear - i * 0.09) / 0.45, 0, 1); if (pop <= 0) continue;
        var ex = Math.cos(ph) * rx, ey = d * ry, x = CX + ox + ex * ct - ey * st, y = CY + oy + R * 0.1 + ex * st + ey * ct;
        var sc = (0.72 + 0.3 * d) * eob(pop), sz = R * (mini ? 0.36 : 0.4) * sc;
        ctx.globalAlpha = (0.5 + 0.5 * (d + 1) / 2) * pop;
        ctx.globalCompositeOperation = "lighter"; ctx.drawImage(i % 2 ? S.vio : S.gold, x - sz * 1.3, y - sz * 1.3, sz * 2.6, sz * 2.6); ctx.globalCompositeOperation = "source-over";
        var g = ctx.createRadialGradient(x - sz * 0.25, y - sz * 0.35, sz * 0.05, x, y, sz * 0.62);
        g.addColorStop(0, "rgba(120,96,255,.95)"); g.addColorStop(0.7, "rgba(36,18,96,.95)"); g.addColorStop(1, "rgba(18,8,52,.95)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, sz * 0.6, 0, 7); ctx.fill();
        ctx.lineWidth = Math.max(1, sz * 0.06); ctx.strokeStyle = "rgba(255,214,110,.9)"; ctx.stroke();
        var ic = icons[i % icons.length];
        if (ok(ic)) { var is = sz * 0.78, wob = Math.sin(t * 2 + i) * 0.08; ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.drawImage(ic, -is / 2, -is / 2, is, is); ctx.restore(); }
        ctx.beginPath(); ctx.ellipse(x - sz * 0.2, y - sz * 0.32, sz * 0.26, sz * 0.1, -0.5, 0, 7); ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    function orbitPath(ox, oy, front) {
      var rx = R * (mini ? 1.95 : 1.72), ry = R * 0.36, tilt = -0.16 + px * 0.08;
      ctx.save(); ctx.translate(CX + ox, CY + oy + R * 0.1); ctx.rotate(tilt);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      var g = ctx.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, "rgba(255,214,110,0)"); g.addColorStop(0.5, front ? "rgba(255,214,110,.55)" : "rgba(160,130,255,.3)"); g.addColorStop(1, "rgba(255,214,110,0)");
      ctx.strokeStyle = g; ctx.lineWidth = front ? 2 : 1.2; ctx.stroke(); ctx.restore();
    }
    function drawDust(dt, warp) {
      ctx.globalCompositeOperation = "lighter";
      var sp = (0.07 + warp * 1.6) * dt;
      for (var i = 0; i < dust.length; i++) {
        var p = dust[i], oz = p.z; p.z -= sp;
        if (p.z < 0.04) { p.z = 1; p.x = Math.random() * 2 - 1; p.y = Math.random() * 2 - 1; oz = p.z; }
        var k = 0.32 / p.z, x = CX + p.x * W * k - px * (1 - p.z) * 26, y = CY + p.y * H * k * 0.8 - py * (1 - p.z) * 26;
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) { p.z = 0.02; continue; }
        var a = cl((1 - p.z) * 1.4, 0, 1), s = (1 - p.z) * (mini ? 7 : 10) + 1.5;
        ctx.globalAlpha = a;
        if (warp > 0.08) {
          var k0 = 0.32 / oz, x0 = CX + p.x * W * k0, y0 = CY + p.y * H * k0 * 0.8;
          ctx.strokeStyle = p.c ? "rgba(140,200,255,.8)" : "rgba(255,214,110,.8)"; ctx.lineWidth = Math.max(1, s * 0.18);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
        }
        ctx.drawImage(p.c ? S.cyan : S.gold, x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    function drawShards(dt, front) {
      for (var i = 0; i < shards.length; i++) {
        var q = shards[i]; if ((q.d < 0.6) !== front) continue;
        q.a += q.va * dt; q.b += q.vb * dt;
        var x = CX + q.x * W * 0.5 - px * 30 * q.d, y = CY + q.y * H * 0.5 - py * 22 * q.d + Math.sin(T * 0.7 + i) * 6;
        var s = q.s * R * (front ? 1.25 : 0.9), sx = Math.cos(q.b) * s, sy = s;
        ctx.save(); ctx.translate(x, y); ctx.rotate(q.a); ctx.scale(Math.max(0.12, Math.abs(Math.cos(q.b))), 1);
        ctx.beginPath();
        if (q.k === 0) { ctx.moveTo(0, -sy); ctx.lineTo(sy * 0.86, sy * 0.5); ctx.lineTo(-sy * 0.86, sy * 0.5); }
        else if (q.k === 1) { ctx.moveTo(0, -sy); ctx.lineTo(sy * 0.62, 0); ctx.lineTo(0, sy); ctx.lineTo(-sy * 0.62, 0); }
        else { var rr = sy * 0.3; ctx.moveTo(-sy * 0.6 + rr, -sy * 0.6); ctx.arcTo(sy * 0.6, -sy * 0.6, sy * 0.6, sy * 0.6, rr); ctx.arcTo(sy * 0.6, sy * 0.6, -sy * 0.6, sy * 0.6, rr); ctx.arcTo(-sy * 0.6, sy * 0.6, -sy * 0.6, -sy * 0.6, rr); ctx.arcTo(-sy * 0.6, -sy * 0.6, sy * 0.6, -sy * 0.6, rr); }
        ctx.closePath();
        var g = ctx.createLinearGradient(-sy, -sy, sy, sy);
        g.addColorStop(0, q.k === 1 ? "rgba(255,214,110,.32)" : "rgba(124,92,255,.32)"); g.addColorStop(1, q.k === 2 ? "rgba(56,200,255,.14)" : "rgba(255,255,255,.05)");
        ctx.fillStyle = g; ctx.globalAlpha = front ? 0.75 : 0.9; ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(255,255,255," + (0.25 + 0.35 * Math.abs(Math.sin(q.b))).toFixed(2) + ")"; ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
        void sx;
      }
    }
    function burst(x, y, n, pw) {
      for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * pw; sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pw * 0.3, l: 1, s: 3 + Math.random() * 7, c: Math.random() < 0.3 }); }
      if (sparks.length > 220) sparks.splice(0, sparks.length - 220);
    }
    function drawSparks(dt) {
      ctx.globalCompositeOperation = "lighter";
      for (var i = sparks.length - 1; i >= 0; i--) {
        var p = sparks[i]; p.l -= dt * 1.1; if (p.l <= 0) { sparks.splice(i, 1); continue; }
        p.vy += 380 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = p.l; var s = p.s * (0.5 + p.l);
        ctx.drawImage(p.c ? S.star : S.gold, p.x - s, p.y - s, s * 2, s * 2);
      }
      for (var j = waves.length - 1; j >= 0; j--) {
        var w = waves[j]; w.p += dt / w.d; if (w.p >= 1) { waves.splice(j, 1); continue; } if (w.p <= 0) continue;
        var e = eo(w.p); ctx.globalAlpha = (1 - w.p) * 0.9; ctx.lineWidth = 3 + 9 * (1 - w.p);
        ctx.strokeStyle = w.c; ctx.beginPath(); ctx.ellipse(w.x, w.y, R * (0.9 + e * 2.6), R * (0.3 + e * 0.9), 0, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    /* v109: khazane ka portal — 3 chhalle, har ek alag raftaar aur alag gehrai (parallax) par */
    function portal(t, ox, oy, p) {
      var L = [[1.32, .35, 0.9, "rgba(167,139,250,", 14], [1.62, .65, -0.55, "rgba(255,211,77,", 22], [1.98, 1.0, 0.32, "rgba(56,189,248,", 30]];
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < L.length; i++) {
        var q = L[i], r = R * q[0] * (0.6 + 0.4 * eo(p)), x = CX + ox * q[1] * 1.6, y = CY + oy * q[1] * 1.6;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * q[2]);
        ctx.setLineDash([r * 0.18, r * 0.09, r * 0.04, r * 0.09]); ctx.lineWidth = Math.max(1.5, R * 0.035 - i);
        ctx.strokeStyle = q[3] + (0.42 - i * 0.08) * p + ")"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
        ctx.setLineDash([]); ctx.lineWidth = 1; ctx.strokeStyle = q[3] + (0.18 * p) + ")"; ctx.beginPath(); ctx.arc(0, 0, r + q[4] * 0.12, 0, 7); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    var landed = false;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!host.isConnected) { api.stop(); return; }
      if (document.hidden || host.offsetParent === null) { last = now; return; }
      if (!t0) { t0 = now; last = now; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now; T = (now - t0) / 1000;
      draw(dt, T);
    }
    function draw(dt, t) {
      px += (tx - px) * Math.min(1, dt * 4); py += (ty - py) * Math.min(1, dt * 4);
      var INTRO = mini ? 0.8 : 1.15, p = cl(t / INTRO, 0, 1);
      var k = mini ? eob(p) : (0.06 + 0.94 * eob(p));
      spinB *= Math.pow(0.25, dt);
      ang += dt * (1.05 + spinB + (1 - p) * (1 - p) * 26);
      if (!landed && p >= 1) {
        landed = true; waves.push({ x: CX, y: CY + R * 0.95, p: 0, d: 0.9, c: "rgba(255,214,110,.9)" }); waves.push({ x: CX, y: CY + R * 0.95, p: -0.25, d: 1.1, c: "rgba(140,110,255,.8)" });
        burst(CX, CY, mini ? 18 : 40, R * 4.5);
      }
      ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
      var bob = Math.sin(t * 1.6) * R * 0.06, ox = -px * R * 0.18, oy = -py * R * 0.12 + bob;
      /* peeche: roshni ki kirne + halo */
      ctx.globalCompositeOperation = "lighter";
      var rs = RAYS.width / D; ctx.save(); ctx.translate(CX + ox * 0.6, CY + oy * 0.6); ctx.rotate(t * 0.12); ctx.globalAlpha = 0.85 * p;
      ctx.drawImage(RAYS, -rs / 2, -rs / 2, rs, rs); ctx.rotate(-t * 0.27); ctx.globalAlpha = 0.45 * p; ctx.drawImage(RAYS, -rs * 0.4, -rs * 0.4, rs * 0.8, rs * 0.8); ctx.restore();
      var hs = R * 5.2 * k; ctx.globalAlpha = 0.6 + 0.12 * Math.sin(t * 2.2); ctx.drawImage(S.vio, CX + ox - hs / 2, CY + oy - hs / 2, hs, hs);
      hs = R * 3.4 * k; ctx.globalAlpha = 0.75; ctx.drawImage(S.gold, CX + ox - hs / 2, CY + oy - hs / 2, hs, hs);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      portal(t, ox, oy, p);
      drawDust(dt, (1 - p) * (mini ? 0.3 : 1));
      drawShards(dt, false);
      /* zameen par parchhai */
      var sh = ctx.createRadialGradient(CX + ox, CY + R * 1.32, 0, CX + ox, CY + R * 1.32, R * 1.1 * k);
      sh.addColorStop(0, "rgba(0,0,0," + (0.45 - bob / R).toFixed(3) + ")"); sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(CX + ox, CY + R * 1.32, R * 1.1 * k, R * 0.22 * k, 0, 0, 7); ctx.fill();
      var ap = mini ? cl((t - 0.3) / 0.8, 0, 1) : cl((t - 0.85) / 0.9, 0, 1);
      orbitPath(ox, oy, false); tokens(t, true, ox, oy, ap * 1.6);
      var nz = coin(ox, oy, k);
      orbitPath(ox, oy, true); tokens(t, false, ox, oy, ap * 1.6);
      /* kinare par chamakta glint */
      var gl = Math.pow(Math.max(0, Math.sin(t * 1.3)), 24);
      if (gl > 0.02) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = gl; var gs = R * 0.9; ctx.drawImage(S.star, CX + ox + R * 0.62 * (nz > 0 ? 1 : -1) - gs / 2, CY + oy - R * 0.66 - gs / 2, gs, gs); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      drawShards(dt, true);
      drawSparks(dt);
    }
    function still() { t0 = 1; landed = true; T = 2.4; ang = 0.55; px = tx = 0; py = ty = 0; draw(0.016, 2.4); }
    /* ---- input: ungli / mouse / phone ka jhukav ---- */
    function onMove(e) {
      var r = host.getBoundingClientRect(), c = e.touches ? e.touches[0] : e; if (!c) return;
      tx = cl((c.clientX - r.left) / Math.max(1, r.width) * 2 - 1, -1, 1); ty = cl((c.clientY - r.top) / Math.max(1, r.height) * 2 - 1, -1, 1);
    }
    function onTilt(e) { if (e.gamma == null) return; tx = cl(e.gamma / 28, -1, 1); ty = cl((e.beta - 40) / 30, -1, 1); }
    function onTap(e) {
      var r = host.getBoundingClientRect(), c = e.changedTouches ? e.changedTouches[0] : e; if (!c) return;
      var x = c.clientX - r.left, y = c.clientY - r.top;
      if (Math.hypot(x - CX, y - CY) < R * 1.3) {
        spinB = Math.min(spinB + 14, 30); burst(CX, CY, 26, R * 4); waves.push({ x: CX, y: CY + R * 0.95, p: 0, d: 0.7, c: "rgba(255,214,110,.85)" });
        try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback) Telegram.WebApp.HapticFeedback.impactOccurred("medium"); else if (navigator.vibrate) navigator.vibrate(12); } catch (er) {}
        if (RM) still();
      }
    }
    var ro = null;
    resize(); seed();
    try { ro = new ResizeObserver(function () { resize(); if (RM) still(); }); ro.observe(host); } catch (e) { window.addEventListener("resize", resize); }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt, { passive: true });
    host.addEventListener("click", onTap);
    logo.addEventListener("load", function () { buildFaces(); if (RM) still(); });
    if (RM) still(); else raf = requestAnimationFrame(frame);
    var api = {
      stop: function () {
        alive = false; cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove); window.removeEventListener("deviceorientation", onTilt); host.removeEventListener("click", onTap);
        try { ro && ro.disconnect(); } catch (e) {}
        if (cv.parentNode) cv.parentNode.removeChild(cv);
      },
      /* test / video ke liye: manual ghadi */
      _step: function (ms) { if (!t0) { t0 = 1; } T += ms / 1000; draw(ms / 1000, T); },
      _manual: function () { alive = false; cancelAnimationFrame(raf); T = 0; t0 = 1; landed = false; },
      burst: function () { onTap({ clientX: host.getBoundingClientRect().left + CX, clientY: host.getBoundingClientRect().top + CY }); }
    };
    return api;
  }
  window.ASBL3D = { mount: mount, v: 108 };

  /* =====================================================================================
     Login screen ko 3D tijori banao: #auth (Mini App / app), website login sheet, captcha taala
     ===================================================================================== */
  var CSS =
    "@keyframes l3rot{to{transform:rotate(360deg)}}@keyframes l3grid{to{background-position:0 64px,0 0}}" +
    "@keyframes l3edge{to{background-position:200% 0}}@keyframes l3liq{to{background-position:250% 0}}" +
    "@keyframes l3w{0%{opacity:0;transform:translateY(.5em) rotateX(-95deg)}60%{opacity:1;transform:translateY(-.06em) rotateX(14deg)}100%{opacity:1;transform:none}}" +
    "@keyframes l3wo{to{opacity:0;transform:translateY(-.45em) rotateX(80deg)}}@keyframes l3sh{to{background-position:200% 0}}" +
    "@keyframes l3up{0%{transform:translateY(105%)}70%{transform:translateY(-2%)}100%{transform:none}}" +
    "@keyframes l3flip{0%{opacity:0;transform:perspective(700px) rotateX(-75deg) translateY(16px)}70%{opacity:1;transform:perspective(700px) rotateX(8deg)}100%{opacity:1;transform:none}}" +
    "@keyframes l3top{from{opacity:0;transform:translateY(-24px)}}@keyframes l3rip{to{transform:scale(1);opacity:0}}" +
    "@keyframes l3pl{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(2px,-3px) rotate(-8deg)}}" +
    "@keyframes l3bob{50%{transform:translateY(-4px)}}" +
    /* ---- #auth: andhera kamra + ghoomti aurora + chalti 3D zameen ---- */
    "#auth.l3{background:radial-gradient(90% 55% at 50% 28%,#2b1277 0%,#140a40 42%,#07041a 100%)!important}" +
    "#auth.l3>.l3aur{position:fixed;left:-35%;top:-30%;width:170%;height:120%;pointer-events:none;z-index:0;opacity:.75;filter:blur(50px);" +
      "background:conic-gradient(from 0deg at 50% 50%,rgba(124,92,255,0),rgba(124,92,255,.5),rgba(42,171,238,.32),rgba(255,180,40,.3),rgba(236,72,153,.25),rgba(124,92,255,0));animation:l3rot 26s linear infinite}" +
    "#auth.l3>*:not(.l3aur){position:relative;z-index:1}" +
    "#auth.l3 .au-top{animation:l3top .7s .15s cubic-bezier(.2,1.2,.4,1) both}" +
    "#auth.l3 .alogo2{animation:l3bob 3.4s ease-in-out infinite!important;filter:drop-shadow(0 6px 16px rgba(255,190,50,.45))!important}" +
    "#auth.l3 .au-lang,#auth.l3 .au-help{background:rgba(255,255,255,.07)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}" +
    "#auth.l3 .au-hero{position:relative;padding:0 16px 10px!important;animation:none!important;justify-content:flex-end!important}" +
    "#auth.l3 .au-vp{display:none!important}" +
    "#auth.l3 .l3stage{position:relative;flex:1 1 auto;min-height:190px;margin:0 -16px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    "#auth.l3 .l3stage canvas{position:absolute;inset:0;width:100%;height:100%}" +
    "#auth.l3 .l3floor{position:absolute;left:-30%;right:-30%;bottom:0;height:52%;pointer-events:none;transform:perspective(260px) rotateX(64deg);transform-origin:50% 100%;" +
      "background-image:linear-gradient(rgba(255,200,80,.5) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(140,110,255,.45) 1.5px,transparent 1.5px);background-size:100% 32px,44px 100%;" +
      "-webkit-mask:linear-gradient(180deg,transparent,#000 45%,transparent);mask:linear-gradient(180deg,transparent,#000 45%,transparent);animation:l3grid 1.6s linear infinite;opacity:.8}" +
    "#auth.l3 .l3cap{text-align:center;perspective:600px;min-height:5.2em;padding:0 4px}" +
    "#auth.l3 .l3cap h2{font:800 1.62rem/1.18 Poppins,system-ui;letter-spacing:-.01em;margin:0}" +
    "#auth.l3 .l3cap h2 span{display:inline-block;transform-origin:50% 100%;background:linear-gradient(90deg,#fff 0%,#fff3c4 30%,#ffc93d 50%,#fff3c4 70%,#fff 100%);background-size:200% 100%;" +
      "-webkit-background-clip:text;background-clip:text;color:transparent;animation:l3w .7s cubic-bezier(.2,1.25,.4,1) both,l3sh 3.5s linear infinite;animation-delay:calc(var(--i)*70ms),0s;text-shadow:none}" +
    "#auth.l3 .l3cap.out h2 span{animation:l3wo .32s ease-in both;animation-delay:calc(var(--i)*30ms)}" +
    "#auth.l3 .l3cap p{color:#c9c2f0;font-size:.92rem;margin:8px auto 0;max-width:30ch;animation:l3flip .7s .25s cubic-bezier(.2,1.2,.4,1) both}" +
    "#auth.l3 .l3cap.out p{opacity:0;transition:opacity .25s}" +
    "#auth.l3 .au-ctl{margin:8px auto 0!important;max-width:220px}#auth.l3 .au-arrow{display:none!important}#auth.l3 .au-prog i{height:3px!important}" +
    "@media (max-height:780px){#auth.l3 .l3cap p{display:none}#auth.l3 .l3cap{min-height:2.4em}#auth.l3 .l3cap h2{font-size:1.4rem}}" +
    "#auth.l3 .au-prog i b{background:linear-gradient(90deg,#ffd34d,#ff9f1c)!important;box-shadow:0 0 10px rgba(255,200,61,.8)}" +
    /* ---- kaanch ka sheet, 3D jhukav, upar chalti roshni ---- */
    "#auth.l3 .au-sheet{background:linear-gradient(180deg,rgba(40,26,104,.66),rgba(14,9,40,.94))!important;-webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);" +
      "border-top:0!important;box-shadow:0 -30px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.16)!important;transform:perspective(1100px) rotateX(var(--l3rx,0deg)) rotateY(var(--l3ry,0deg));" +
      "transition:transform .3s ease-out;animation:l3up .85s .25s cubic-bezier(.2,1.1,.3,1) both!important;transform-style:preserve-3d}" +
    "#auth.l3 .au-sheet::after{content:'';position:absolute;left:8%;right:8%;top:0;height:2px;border-radius:2px;pointer-events:none;background:linear-gradient(90deg,transparent,#ffd34d,#a78bfa,#38bdf8,#ffd34d,transparent);background-size:200% 100%;animation:l3edge 2.6s linear infinite;box-shadow:0 0 14px rgba(255,210,90,.7)}" +
    "#auth.l3 .au-view:not([hidden])>*{animation:l3flip .7s cubic-bezier(.2,1.2,.4,1) both!important;transform-origin:50% 0}" +
    "#auth.l3 .au-view>*:nth-child(1){animation-delay:.5s!important}#auth.l3 .au-view>*:nth-child(2){animation-delay:.58s!important}#auth.l3 .au-view>*:nth-child(3){animation-delay:.66s!important}" +
    "#auth.l3 .au-view>*:nth-child(4){animation-delay:.74s!important}#auth.l3 .au-view>*:nth-child(5){animation-delay:.82s!important}#auth.l3 .au-view>*:nth-child(6){animation-delay:.9s!important}#auth.l3 .au-view>*:nth-child(n+7){animation-delay:.98s!important}" +
    /* ---- buttons: liquid sona / neela, 3D kinara, dabane par neeche, ungli ke neeche roshni ---- */
    ".l3b{position:relative;overflow:hidden;isolation:isolate;transition:transform .12s ease,box-shadow .12s ease!important}" +
    ".l3b>.l3spot{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(120px 80px at var(--mx,50%) var(--my,50%),rgba(255,255,255,.35),transparent 70%);opacity:0;transition:opacity .2s}" +
    ".l3b:hover>.l3spot,.l3b.l3p>.l3spot{opacity:1}.l3b>*:not(.l3spot):not(.l3rip){position:relative;z-index:1}" +
    ".l3rip{position:absolute;z-index:0;border-radius:50%;pointer-events:none;width:240px;height:240px;margin:-120px 0 0 -120px;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(255,255,255,0) 70%);transform:scale(0);animation:l3rip .6s ease-out forwards}" +
    "#auth.l3 .au-btn.tg{background:linear-gradient(110deg,#1d9bf0 0%,#38bdf8 22%,#7c5cff 50%,#38bdf8 78%,#1d9bf0 100%)!important;background-size:250% 100%!important;animation:l3liq 5s linear infinite!important;" +
      "box-shadow:0 5px 0 #2140b0,0 16px 34px rgba(56,150,255,.5),inset 0 1px 0 rgba(255,255,255,.55)!important;height:56px!important}" +
    "#auth.l3 .au-btn.tg svg{animation:l3pl 2.4s ease-in-out infinite}" +
    "#auth.l3 .au-btn.tg:active,#auth.l3 .au-btn.tg.l3p{transform:translateY(4px)!important;box-shadow:0 1px 0 #2140b0,0 6px 14px rgba(56,150,255,.35),inset 0 1px 0 rgba(255,255,255,.4)!important}" +
    "#auth.l3 .au-btn.gold{box-shadow:0 5px 0 #a85d00,0 14px 30px rgba(255,170,30,.45),inset 0 1px 0 rgba(255,255,255,.7)!important}" +
    "#auth.l3 .au-btn.gold:active,#auth.l3 .au-btn.gold.l3p{transform:translateY(4px)!important;box-shadow:0 1px 0 #a85d00,0 6px 14px rgba(255,170,30,.35)!important}" +
    "#auth.l3 .au-btn.em{background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03))!important;border:0!important;box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18)!important}" +
    "#auth.l3 .au-btn.em::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.5px;z-index:0;pointer-events:none;background:conic-gradient(from var(--sa,0deg),rgba(255,214,110,.9),rgba(255,255,255,.15),rgba(167,139,250,.9),rgba(255,255,255,.15),rgba(255,214,110,.9));" +
      "-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:sspin 4s linear infinite}" +
    "#auth.l3 .au-btn.em:active,#auth.l3 .au-btn.em.l3p{transform:translateY(3px)!important;box-shadow:0 1px 0 rgba(0,0,0,.35)!important}" +
    "#auth.l3 .au-agree input:checked+.au-box{animation:l3tick .45s cubic-bezier(.2,1.6,.4,1);box-shadow:0 0 0 4px rgba(255,200,61,.2),0 0 16px rgba(255,200,61,.6)}@keyframes l3tick{0%{transform:scale(.5) rotate(-20deg)}70%{transform:scale(1.25) rotate(6deg)}100%{transform:none}}" +
    /* ---- website login sheet: upar chhota 3D coin stage ---- */
    ".sheet.w4lg .l3mini{position:relative;height:150px;margin:-6px -6px 2px;cursor:pointer;-webkit-tap-highlight-color:transparent}.sheet.w4lg .l3mini canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".sheet.w4lg.l3s .w4lgo,.sheet.w4lg.l3s .w4lbn{display:none!important}.sheet.w4lg.l3s .w4lh{justify-content:center;text-align:center}" +
    ".sheet.w4lg.l3s .w4lh b{font:800 1.25rem/1.2 Poppins,system-ui;background:linear-gradient(90deg,#fff,#ffe9a8,#ffc93d,#fff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:l3sh 3.5s linear infinite}" +
    ".w4lc .btn.gold.l3b:active,.w4lc .btn.gold.l3p{transform:translateY(4px)!important;box-shadow:0 1px 0 #a85d00!important}" +
    /* ---- 🔐 captcha = 3D taala: 5 pahiye, har akshar par ghoom kar lock ---- */
    ".cap88.l3k input{color:transparent!important;caret-color:transparent!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important;position:relative;z-index:3;letter-spacing:0!important;height:62px!important}" +
    ".cap88.l3k input::placeholder{color:transparent!important}" +
    ".l3lock{grid-area:in;position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;height:62px;pointer-events:none;perspective:420px}" +
    ".l3pad{position:relative;flex:none;width:30px;height:40px;margin-right:4px}" +
    ".l3pad::before{content:'';position:absolute;left:6px;top:0;width:18px;height:20px;border:4px solid #ffcf47;border-bottom:0;border-radius:12px 12px 0 0;transform-origin:100% 100%;transition:transform .5s cubic-bezier(.3,1.6,.5,1),border-color .3s}" +
    ".l3pad::after{content:'';position:absolute;left:0;bottom:0;width:30px;height:24px;border-radius:7px;background:linear-gradient(180deg,#ffe58a,#e09a12 60%,#9a5a00);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.4)}" +
    ".l3pad i{position:absolute;z-index:1;left:12px;bottom:7px;width:6px;height:9px;border-radius:3px;background:#3b2000}" +
    ".cap88.ok .l3pad::before{transform:translateY(-7px) rotate(-28deg);border-color:#4ade80}.cap88.ok .l3pad::after{background:linear-gradient(180deg,#86efac,#16a34a 60%,#0d5c2a)}" +
    ".l3t{position:relative;width:44px;height:56px;transform-style:preserve-3d}" +
    ".l3t .l3wh{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .2s}" +
    ".l3t .l3f{position:absolute;inset:0;display:grid;place-items:center;border-radius:11px;font:900 1.6rem/1 Poppins,system-ui;color:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden;" +
      "background:linear-gradient(180deg,#3a2690,#1a0f4a 55%,#120a34);box-shadow:inset 0 0 0 1.5px rgba(255,214,110,.55),inset 0 8px 10px rgba(255,255,255,.08),inset 0 -8px 12px rgba(0,0,0,.4)}" +
    ".l3t .l3f:nth-child(1){transform:translateZ(28px)}.l3t .l3f:nth-child(2){transform:rotateX(90deg) translateZ(28px)}.l3t .l3f:nth-child(3){transform:rotateX(180deg) translateZ(28px)}.l3t .l3f:nth-child(4){transform:rotateX(270deg) translateZ(28px)}" +
    ".l3t .l3f:nth-child(1){color:rgba(255,255,255,.22)}.l3t.on .l3f:nth-child(1){color:#fff;text-shadow:0 0 12px rgba(255,214,110,.7)}" +
    ".l3t.roll .l3wh{animation:l3roll .62s cubic-bezier(.2,1.25,.35,1)}@keyframes l3roll{from{transform:rotateX(-450deg)}to{transform:rotateX(0)}}" +
    ".l3t.cur .l3f:nth-child(1){box-shadow:inset 0 0 0 2px #ffd34d,0 0 18px rgba(255,211,77,.65),inset 0 -8px 12px rgba(0,0,0,.4);animation:l3cur 1s ease-in-out infinite}@keyframes l3cur{50%{box-shadow:inset 0 0 0 2px #fff1b0,0 0 26px rgba(255,211,77,.95),inset 0 -8px 12px rgba(0,0,0,.4)}}" +
    ".cap88.ok .l3t .l3f:nth-child(1){background:linear-gradient(180deg,#34d399,#059669 60%,#065f46);box-shadow:inset 0 0 0 1.5px #bbf7d0,0 0 18px rgba(52,211,153,.7);transition:background .3s;transition-delay:calc(var(--i)*70ms)}" +
    ".cap88.ok .l3t{animation:l3okp .5s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(var(--i)*70ms)}@keyframes l3okp{50%{transform:translateY(-8px) scale(1.08)}}" +
    ".cap88.l3bad .l3lock{animation:shk88 .45s}.cap88.l3bad .l3t .l3f:nth-child(1){background:linear-gradient(180deg,#f87171,#dc2626 60%,#7f1d1d);box-shadow:inset 0 0 0 1.5px #fecaca,0 0 18px rgba(248,113,113,.8)}" +
    ".cap88.l3bad .l3pad{animation:l3padj .5s ease-in-out}@keyframes l3padj{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}" +
    ".cap88.l3drop .l3t{animation:l3fall .55s cubic-bezier(.5,0,.8,.4) both;animation-delay:calc(var(--i)*55ms)}@keyframes l3fall{to{transform:translateY(46px) rotateX(-110deg) rotate(calc(var(--i)*7deg - 14deg));opacity:0}}" +
    ".cap88.l3back .l3t{animation:l3in .55s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i)*55ms)}@keyframes l3in{from{transform:translateY(-36px) rotateX(120deg);opacity:0}}" +
    ".cap88.l3k small{text-align:center}" +
    "@media (prefers-reduced-motion:reduce){#auth.l3 *,#auth.l3>.l3aur,.l3t,.l3t .l3wh,.cap88 .l3lock,.sheet.w4lg .l3mini *{animation:none!important;transition:none!important}}";
  var styled = false;
  function style() { if (styled) return; styled = true; var st = document.createElement("style"); st.id = "l3css"; st.textContent = CSS; document.head.appendChild(st); }

  /* ---- buttons ko 3D + ungli ki roshni + ripple ---- */
  function btn3(b) {
    if (!b || b.__l3) return; b.__l3 = 1; b.classList.add("l3b");
    var sp = document.createElement("span"); sp.className = "l3spot"; b.insertBefore(sp, b.firstChild);
    function pos(e) { var r = b.getBoundingClientRect(), c = e.touches ? e.touches[0] : e; if (!c) return null; return [c.clientX - r.left, c.clientY - r.top]; }
    b.addEventListener("pointermove", function (e) { var p = pos(e); if (p) { b.style.setProperty("--mx", p[0] + "px"); b.style.setProperty("--my", p[1] + "px"); } }, { passive: true });
    b.addEventListener("pointerdown", function (e) {
      var p = pos(e); if (!p) return; b.style.setProperty("--mx", p[0] + "px"); b.style.setProperty("--my", p[1] + "px"); b.classList.add("l3p");
      if (RM) return; var rp = document.createElement("span"); rp.className = "l3rip"; rp.style.left = p[0] + "px"; rp.style.top = p[1] + "px"; b.appendChild(rp); setTimeout(function () { rp.remove(); }, 650);
    }, { passive: true });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove("l3p"); }, { passive: true }); });
  }

  /* ---- #auth ---- */
  var AUTH = null;
  function capText(fig) {
    var h = fig && fig.querySelector("h2"), p = fig && fig.querySelector("p");
    return [(h && h.textContent || "").replace(/\s+/g, " ").trim(), (p && p.textContent || "").replace(/\s+/g, " ").trim()];
  }
  function setupAuth(A) {
    if (A.__l3) return; A.__l3 = 1; style(); A.classList.add("l3");
    var aur = document.createElement("div"); aur.className = "l3aur"; A.insertBefore(aur, A.firstChild);
    var hero = A.querySelector("#auHero"); if (!hero) return;
    var stg = document.createElement("div"); stg.className = "l3stage"; stg.setAttribute("role", "img"); stg.setAttribute("aria-label", "ASB Rewards");
    var fl = document.createElement("div"); fl.className = "l3floor"; stg.appendChild(fl);
    hero.insertBefore(stg, hero.firstChild);
    var cap = document.createElement("div"); cap.className = "l3cap"; cap.setAttribute("aria-live", "polite");
    var h2 = document.createElement("h2"), p = document.createElement("p"); h2.__m83w = 1; p.__m83w = 1; cap.appendChild(h2); cap.appendChild(p);
    var ctl = hero.querySelector(".au-ctl"); hero.insertBefore(cap, ctl || null);
    var stage = mount(stg, {});
    AUTH = { stage: stage };
    /* caption: slideshow ki current slide ka text (translate hua) — shabd 3D palat kar aate hain */
    var tr = A.querySelector("#auTrack"), lastKey = "", busy = 0;
    function cur() { var m = /translateX\((-?[\d.]+)%\)/.exec(tr && tr.style.transform || ""); return m ? Math.round(-parseFloat(m[1]) / 100) : 0; }
    function paint(force) {
      if (!tr) return; var fig = tr.children[cur()] || tr.children[0], tx = capText(fig), key = tx.join("|");
      if (!force && key === lastKey) return; var first = !lastKey; lastKey = key;
      function put() {
        h2.textContent = ""; tx[0].split(" ").forEach(function (w, i) { if (!w) return; var s = document.createElement("span"); s.style.setProperty("--i", i); s.textContent = w; h2.appendChild(s); h2.appendChild(document.createTextNode(" ")); });
        p.textContent = tx[1]; cap.classList.remove("out"); p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
      }
      if (first || RM) { put(); return; }
      cap.classList.add("out"); clearTimeout(busy); busy = setTimeout(put, 330);
    }
    paint(true);
    try { new MutationObserver(function () { paint(false); }).observe(tr, { attributes: true, attributeFilter: ["style"], subtree: true, childList: true, characterData: true }); } catch (e) {}
    setInterval(function () { if (!A.hidden) paint(false); }, 1500);   /* bhasha badle to bhi */
    /* sheet ka 3D jhukav: ungli / phone ke saath */
    var sh = A.querySelector(".au-sheet");
    function tilt(x, y) { if (!sh || RM) return; sh.style.setProperty("--l3ry", (x * 3).toFixed(2) + "deg"); sh.style.setProperty("--l3rx", (-y * 2.5).toFixed(2) + "deg"); }
    window.addEventListener("deviceorientation", function (e) { if (e.gamma != null && !A.hidden) tilt(cl(e.gamma / 30, -1, 1), cl((e.beta - 40) / 30, -1, 1)); }, { passive: true });
    A.addEventListener("pointermove", function (e) { tilt(e.clientX / Math.max(1, innerWidth) * 2 - 1, e.clientY / Math.max(1, innerHeight) * 2 - 1); }, { passive: true });
    [].forEach.call(A.querySelectorAll(".au-btn"), btn3);
  }
  /* ---- website sheet ---- */
  function setupSheet(sh) {
    if (!sh || sh.__l3) return; sh.__l3 = 1; style(); sh.classList.add("l3s");
    var m = document.createElement("div"); m.className = "l3mini"; m.setAttribute("aria-hidden", "true"); sh.insertBefore(m, sh.firstChild);
    var stg = mount(m, { mini: true });
    var iv = setInterval(function () { if (!sh.isConnected) { clearInterval(iv); stg.stop(); } else [].forEach.call(sh.querySelectorAll(".btn.gold,.w4em"), btn3); }, 500);
  }
  window.__l3w = setupSheet;
  /* ---- 🔐 captcha taala ---- */
  function norm(v) { return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5); }
  var RCH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function setupCap(c) {
    if (!c || c.__l3) return; var inp = c.querySelector("input"); if (!inp) return; c.__l3 = 1; style(); c.classList.add("l3k");
    var row = document.createElement("div"); row.className = "l3lock"; row.setAttribute("aria-hidden", "true");
    var pad = document.createElement("span"); pad.className = "l3pad"; pad.appendChild(document.createElement("i")); row.appendChild(pad);
    var cells = [];
    for (var i = 0; i < 5; i++) {
      var t = document.createElement("span"); t.className = "l3t"; t.style.setProperty("--i", i);
      var wh = document.createElement("span"); wh.className = "l3wh";
      for (var k = 0; k < 4; k++) { var f = document.createElement("span"); f.className = "l3f"; f.textContent = k ? RCH.charAt(Math.random() * RCH.length | 0) : "•"; wh.appendChild(f); }
      t.appendChild(wh); row.appendChild(t); cells.push(t);
    }
    inp.parentNode.insertBefore(row, inp);
    var prev = "", lock = 0;
    function show(v) {
      for (var j = 0; j < 5; j++) {
        var cel = cells[j], ch = v.charAt(j), f0 = cel.firstChild.firstChild, was = prev.charAt(j);
        cel.classList.toggle("on", !!ch); cel.classList.toggle("cur", j === v.length && document.activeElement === inp);
        if (ch && ch !== was) {
          f0.textContent = ch; [].forEach.call(cel.firstChild.children, function (ff, q) { if (q) ff.textContent = RCH.charAt(Math.random() * RCH.length | 0); });
          cel.classList.remove("roll"); void cel.offsetWidth; if (!RM) cel.classList.add("roll");
        } else if (!ch) f0.textContent = "•";
      }
      prev = v;
    }
    function hap(k) { try { var H = window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback; if (H) { k === "err" ? H.notificationOccurred("error") : k === "ok" ? H.notificationOccurred("success") : H.selectionChanged(); } else if (navigator.vibrate) navigator.vibrate(k === "err" ? [30, 40, 30] : 8); } catch (e) {} }
    inp.addEventListener("input", function () {
      if (lock) return;
      var v = norm(inp.value); show(v); if (v.length) hap();
      setTimeout(function () {
        if (c.classList.contains("ok")) { c.classList.remove("l3bad"); hap("ok"); return; }
        if (v.length >= 5) {                                           /* galat — laal, taala jhatka, pahiye gir kar wapas */
          lock = 1; hap("err"); c.classList.add("l3bad");
          setTimeout(function () { c.classList.add("l3drop"); }, 420);
          setTimeout(function () {
            c.classList.remove("l3bad", "l3drop"); inp.value = ""; prev = ""; lock = 0;
            try { inp.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
            show(""); c.classList.add("l3back"); setTimeout(function () { c.classList.remove("l3back"); }, 700);
            try { inp.focus({ preventScroll: true }); } catch (e) {}
          }, 1050);
        }
      }, 0);
    });
    inp.addEventListener("focus", function () { show(norm(inp.value)); });
    inp.addEventListener("blur", function () { cells.forEach(function (x) { x.classList.remove("cur"); }); });
    var rf = c.querySelector("button");
    if (rf) rf.addEventListener("click", function () { setTimeout(function () { show(norm(inp.value)); c.classList.add("l3back"); setTimeout(function () { c.classList.remove("l3back"); }, 700); }, 30); });
    show(norm(inp.value));
  }
  function scan() {
    try {
      var A = document.getElementById("auth"); if (A && !A.hidden) setupAuth(A);
      [].forEach.call(document.querySelectorAll(".cap88:not(.l3k)"), setupCap);
      [].forEach.call(document.querySelectorAll(".sheet.w4lg:not(.l3s)"), setupSheet);
      if (A && A.__l3) [].forEach.call(A.querySelectorAll(".au-btn"), btn3);
    } catch (e) {}
  }
  (window.__l3q || []).forEach(function (s) { try { setupSheet(s); } catch (e) {} });
  scan(); setInterval(scan, 600);
})();
