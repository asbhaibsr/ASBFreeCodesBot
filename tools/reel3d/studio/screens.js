/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   ──────────────────────────────────────────────────────────── */
/* 📱 v83 "Screen Reel" — har line ek alag app ki screen me (payment, dhadkan, duniya, chat, alarm…), kai phone ek raaste par,
   EK camera, koi cut nahi; rang dheere-dheere gehra hota jaata hai. (Idea: Instagram ki "lyrics in phone screens" reel — code apna.)
   🏙 "city" background: code se bana shehar (Blender procedural city wale idea se): building + khidkiyon ki roshni, sadak, neon board,
   street light, baadal, dhoop ki kirne, dhundh (fog). Koi image / model file nahi. */
export function setupScreens(X) {
  const { THREE, canvasTex, ease, seg, rng, THEME, RoundedBoxGeometry } = X;
  const SW = 780, SH = 1520;
  const R = (x, a, b, c, d, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + c, b, a + c, b + d, r); x.arcTo(a + c, b + d, a, b + d, r); x.arcTo(a, b + d, a, b, r); x.arcTo(a, b, a + c, b, r); x.closePath(); };
  const F = (w, s) => `${w} ${s}px Poppins, "Noto Sans Devanagari", "Noto Sans", "Noto Color Emoji", sans-serif`;
  function wrap(x, txt, maxW, lh, cx, y, align = 'center', maxL = 6) {
    const ws = String(txt || '').split(/\s+/); const ls = []; let cur = '';
    ws.forEach((w) => { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { ls.push(cur); cur = w; } else cur = t; }); if (cur) ls.push(cur);
    x.textAlign = align; ls.slice(0, maxL).forEach((l, i) => x.fillText(l, cx, y + i * lh)); return ls.length; }
  function status(x, dark = true) { x.fillStyle = dark ? 'rgba(255,255,255,.85)' : 'rgba(20,20,30,.85)'; x.font = F(700, 30); x.textAlign = 'left'; x.fillText('9:41', 44, 58);
    x.textAlign = 'right'; x.fillText('5G ▮▮▮ 100%', SW - 44, 58); }
  function head(x, title, col) { x.fillStyle = col; x.font = F(800, 40); x.textAlign = 'left'; x.fillText(title, 44, 150); }
  const pal = () => ({ a: THEME.a, b: THEME.b, g: THEME.gold });
  /* har app ka chitra: (x, k = 0..1 progress, it = {text, sub, num}) */
  const APPS = {
    pay(x, k, it) { const p = pal(); x.fillStyle = '#0d1b2a'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Payment', '#fff');
      const c = ease.back(seg(k, .08, .45)); x.save(); x.translate(SW / 2, 470); x.scale(c, c); x.fillStyle = '#16a34a'; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); const q = seg(k, .3, .55); x.moveTo(-70, 0); x.lineTo(-70 + 50 * Math.min(1, q * 2), 50 * Math.min(1, q * 2)); if (q > .5) x.lineTo(-20 + 110 * (q - .5) * 2, 50 - 120 * (q - .5) * 2); x.stroke(); x.restore();
      x.fillStyle = '#fff'; x.font = F(800, 92); x.textAlign = 'center'; const n = it.num || ''; x.fillText(n ? '₹' + Math.round(Number(n.replace(/\D/g, '')) * ease.out(seg(k, .35, .8))).toLocaleString('en-IN') : '✓', SW / 2, 780);
      x.fillStyle = '#86efac'; x.font = F(700, 36); x.fillText('Payment successful', SW / 2, 850);
      x.globalAlpha = seg(k, .45, .75); x.fillStyle = 'rgba(255,255,255,.08)'; R(x, 60, 930, SW - 120, 330, 36); x.fill(); x.fillStyle = '#fff'; x.font = F(800, 44); wrap(x, it.text, SW - 180, 58, SW / 2, 1020); x.globalAlpha = 1;
      x.fillStyle = 'rgba(255,255,255,.4)'; x.font = F(600, 28); x.fillText('UPI · Ref 2026 · ASB', SW / 2, 1330); },
    heart(x, k, it) { x.fillStyle = '#12050a'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Heart Rate', '#fb7185');
      const bpm = Math.round(72 + 60 * ease.inOut(seg(k, .1, .9))); const beat = 1 + Math.max(0, Math.sin(k * 40)) * .12;
      x.save(); x.translate(SW / 2, 470); x.scale(beat, beat); x.fillStyle = '#e11d48'; x.font = F(400, 260); x.textAlign = 'center'; x.fillText('❤', 0, 90); x.restore();
      x.fillStyle = '#fff'; x.font = F(800, 120); x.textAlign = 'center'; x.fillText(String(bpm), SW / 2, 800); x.font = F(700, 34); x.fillStyle = '#fda4af'; x.fillText('BPM', SW / 2, 850);
      x.strokeStyle = '#f43f5e'; x.lineWidth = 7; x.shadowColor = '#f43f5e'; x.shadowBlur = 18; x.beginPath(); const L = Math.floor(seg(k, 0, .8) * 60);
      for (let i = 0; i <= L; i++) { const px = 40 + i * (SW - 80) / 60, ph = i % 15; const py = 1000 + (ph === 6 ? -120 : ph === 7 ? 90 : ph === 8 ? -30 : 0); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.shadowBlur = 0;
      x.globalAlpha = seg(k, .4, .7); x.fillStyle = '#fff'; x.font = F(800, 46); wrap(x, it.text, SW - 140, 60, SW / 2, 1180); x.globalAlpha = 1; },
    earth(x, k, it) { x.fillStyle = '#020617'; x.fillRect(0, 0, SW, SH); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${(i * 37 % 10) / 14})`; x.fillRect((i * 151) % SW, (i * 263) % 1100, 3, 3); }
      status(x); head(x, 'Maps', '#93c5fd'); const cx = SW / 2, cy = 560, r = 250; const g = x.createRadialGradient(cx - 80, cy - 90, 30, cx, cy, r); g.addColorStop(0, '#60a5fa'); g.addColorStop(.6, '#1d4ed8'); g.addColorStop(1, '#0b1e5b');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#22c55e';
      const off = k * 600; for (let i = 0; i < 7; i++) { const bx = ((i * 190 + off) % 1100) - 300; x.beginPath(); x.ellipse(cx - r + bx, cy - 120 + (i % 3) * 110, 90, 55, i, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(cx, cy, Math.abs(Math.cos(i / 3 + k * 2)) * r, r, 0, 0, 7); x.stroke(); } x.restore();
      const pin = ease.back(seg(k, .3, .6)); x.fillStyle = '#ef4444'; x.beginPath(); x.arc(cx + 40, cy - 40 - (1 - pin) * 200, 26, 0, 7); x.fill();
      x.globalAlpha = seg(k, .4, .7); x.fillStyle = 'rgba(15,23,42,.92)'; R(x, 50, 920, SW - 100, 360, 40); x.fill(); x.fillStyle = '#fff'; x.font = F(800, 46); wrap(x, it.text, SW - 160, 60, SW / 2, 1010); x.globalAlpha = 1; },
    chat(x, k, it) { x.fillStyle = '#0b141a'; x.fillRect(0, 0, SW, SH); status(x); x.fillStyle = '#202c33'; x.fillRect(0, 80, SW, 110); x.fillStyle = '#e9edef'; x.font = F(700, 38); x.textAlign = 'left'; x.fillText(it.who || 'Apna', 120, 150);
      x.fillStyle = '#6b7280'; x.beginPath(); x.arc(72, 135, 34, 0, 7); x.fill();
      const t = seg(k, .05, .35); if (t < 1) { x.fillStyle = '#202c33'; R(x, 50, 300, 170, 80, 30); x.fill(); for (let i = 0; i < 3; i++) { x.fillStyle = `rgba(233,237,239,${.4 + .6 * Math.abs(Math.sin(k * 30 + i))})`; x.beginPath(); x.arc(95 + i * 40, 340, 10, 0, 7); x.fill(); } }
      else { x.font = F(700, 44); const w = Math.min(SW - 160, x.measureText(it.text).width + 60); const lines = Math.ceil((x.measureText(it.text).width + 60) / (SW - 160)); const h = 40 + lines * 58;
        const a = ease.back(seg(k, .35, .55)); x.save(); x.translate(50, 300); x.scale(a, a); x.fillStyle = '#005c4b'; R(x, 0, 0, w, h + 20, 30); x.fill(); x.fillStyle = '#e9edef'; wrap(x, it.text, SW - 220, 58, 30, 66, 'left'); x.restore(); }
      x.globalAlpha = seg(k, .65, .85); x.fillStyle = '#53bdeb'; x.font = F(700, 28); x.textAlign = 'right'; x.fillText('✓✓ seen', SW - 60, 980); x.globalAlpha = 1; },
    alarm(x, k, it) { x.fillStyle = '#0a0a0f'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Alarm', '#fbbf24'); const cx = SW / 2, cy = 560, r = 230;
      x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.strokeStyle = '#fbbf24'; x.lineWidth = 14; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + 6.283 * ease.inOut(seg(k, 0, .9))); x.stroke();
      const sh = Math.sin(k * 70) * (k > .3 && k < .7 ? 10 : 0); x.fillStyle = '#fff'; x.font = F(800, 130); x.textAlign = 'center'; x.fillText(/^\d{1,2}$/.test(it.num || '') ? it.num + ':00' : (it.num || '5:00'), cx + sh, cy + 45);
      x.globalAlpha = seg(k, .3, .6); x.fillStyle = 'rgba(251,191,36,.12)'; R(x, 60, 900, SW - 120, 340, 40); x.fill(); x.fillStyle = '#fde68a'; x.font = F(800, 46); wrap(x, it.text, SW - 180, 60, cx, 990); x.globalAlpha = 1;
      x.fillStyle = '#fbbf24'; R(x, 120, 1320, SW - 240, 110, 55); x.fill(); x.fillStyle = '#1a1200'; x.font = F(800, 40); x.fillText('Utho', cx, 1390); },
    battery(x, k, it) { x.fillStyle = '#05140c'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Battery', '#4ade80'); const lv = ease.inOut(seg(k, .05, .85));
      x.strokeStyle = '#4ade80'; x.lineWidth = 12; R(x, SW / 2 - 140, 260, 280, 520, 40); x.stroke(); x.fillStyle = '#4ade80'; R(x, SW / 2 - 50, 228, 100, 34, 10); x.fill();
      const hh = 490 * lv; x.fillStyle = lv < .3 ? '#f97316' : '#22c55e'; R(x, SW / 2 - 124, 760 - hh, 248, hh, 26); x.fill();
      x.fillStyle = '#fff'; x.font = F(800, 96); x.textAlign = 'center'; x.fillText(Math.round(lv * 100) + '%', SW / 2, 900); x.font = F(700, 32); x.fillStyle = '#86efac'; x.fillText('⚡ Charging', SW / 2, 960);
      x.globalAlpha = seg(k, .35, .65); x.fillStyle = '#fff'; x.font = F(800, 46); wrap(x, it.text, SW - 140, 60, SW / 2, 1080); x.globalAlpha = 1; },
    calendar(x, k, it) { x.fillStyle = '#fafafa'; x.fillRect(0, 0, SW, SH); status(x, false); head(x, 'Calendar', '#dc2626'); const d0 = Number(it.num) || 12;
      x.font = F(700, 34); x.textAlign = 'center'; for (let i = 0; i < 35; i++) { const cx = 90 + (i % 7) * 100, cy = 260 + Math.floor(i / 7) * 100, d = i - 2;
        if (d < 1 || d > 31) continue; if (d === d0) { const a = ease.back(seg(k, .2, .5)); x.fillStyle = '#dc2626'; x.beginPath(); x.arc(cx, cy - 12, 42 * a, 0, 7); x.fill(); x.fillStyle = '#fff'; } else x.fillStyle = '#222'; x.fillText(String(d), cx, cy); }
      x.globalAlpha = seg(k, .4, .7); x.fillStyle = '#fee2e2'; R(x, 50, 860, SW - 100, 360, 36); x.fill(); x.fillStyle = '#dc2626'; x.fillRect(50, 860, 16, 360); x.fillStyle = '#111'; x.font = F(800, 46); wrap(x, it.text, SW - 180, 60, SW / 2, 960); x.globalAlpha = 1; },
    weather(x, k, it) { const g = x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#1e3a8a'); g.addColorStop(1, '#0ea5e9'); x.fillStyle = g; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Weather', '#fff');
      x.fillStyle = '#fde047'; x.beginPath(); x.arc(SW / 2 + 60, 460, 120, 0, 7); x.fill(); const cl = k * 140; x.fillStyle = 'rgba(255,255,255,.92)';
      [[-120, 0, 110], [-20, -40, 130], [90, 10, 100]].forEach(([dx, dy, r]) => { x.beginPath(); x.arc(SW / 2 + dx - 140 + cl, 540 + dy, r, 0, 7); x.fill(); });
      x.fillStyle = 'rgba(191,219,254,.9)'; for (let i = 0; i < 26; i++) { const yy = (i * 97 + k * 900) % 360; x.fillRect(100 + (i * 53) % 560, 640 + yy, 5, 30); }
      x.fillStyle = '#fff'; x.font = F(800, 120); x.textAlign = 'center'; x.fillText((it.num || '27') + '°', SW / 2, 1100);
      x.globalAlpha = seg(k, .35, .65); x.font = F(800, 46); wrap(x, it.text, SW - 140, 60, SW / 2, 1200); x.globalAlpha = 1; },
    music(x, k, it) { x.fillStyle = '#121212'; x.fillRect(0, 0, SW, SH); status(x); const g = x.createLinearGradient(0, 200, 0, 760); g.addColorStop(0, THEME.a); g.addColorStop(1, '#1db954');
      x.fillStyle = g; R(x, 110, 200, SW - 220, SW - 220, 30); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 24; i++) { const h = 40 + 180 * Math.abs(Math.sin(k * 18 + i * .7)); x.fillRect(150 + i * 20, 580 - h / 2, 12, h); }
      x.fillStyle = '#fff'; x.font = F(800, 46); x.textAlign = 'left'; wrap(x, it.text, SW - 160, 60, 80, 880, 'left', 3); x.fillStyle = '#b3b3b3'; x.font = F(600, 32); x.fillText(it.sub || 'Now playing', 80, 1080);
      x.fillStyle = '#535353'; R(x, 80, 1150, SW - 160, 10, 5); x.fill(); x.fillStyle = '#1db954'; R(x, 80, 1150, (SW - 160) * k, 10, 5); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(SW / 2, 1300, 70, 0, 7); x.fill(); x.fillStyle = '#121212'; x.fillRect(SW / 2 - 22, 1270, 14, 60); x.fillRect(SW / 2 + 8, 1270, 14, 60); },
    search(x, k, it) { x.fillStyle = '#fff'; x.fillRect(0, 0, SW, SH); status(x, false); x.fillStyle = '#4285f4'; x.font = F(800, 90); x.textAlign = 'center'; x.fillText('Search', SW / 2, 360);
      x.strokeStyle = '#ddd'; x.lineWidth = 4; R(x, 50, 430, SW - 100, 110, 55); x.stroke(); const s = String(it.text || ''); const n = Math.floor(s.length * seg(k, .05, .55));
      x.fillStyle = '#222'; x.font = F(600, 36); x.textAlign = 'left'; const shown = s.slice(0, n); const w = x.measureText(shown).width; x.save(); x.beginPath(); x.rect(80, 440, SW - 170, 90); x.clip(); x.fillText(shown, Math.min(110, SW - 120 - w), 500); x.restore();
      if (Math.floor(k * 12) % 2) { x.fillStyle = '#4285f4'; x.fillRect(Math.min(110 + w, SW - 110), 465, 4, 50); }
      x.globalAlpha = seg(k, .6, .85); for (let i = 0; i < 4; i++) { x.fillStyle = '#1a0dab'; x.fillRect(60, 640 + i * 180, 420 - i * 40, 26); x.fillStyle = '#ccc'; x.fillRect(60, 690 + i * 180, SW - 140, 16); x.fillRect(60, 720 + i * 180, SW - 260, 16); } x.globalAlpha = 1; },
    compass(x, k, it) { x.fillStyle = '#0c1410'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Compass', '#fcd34d'); const cx = SW / 2, cy = 600, r = 260, a = -1.2 + 1.9 * ease.out(seg(k, 0, .7)) + Math.sin(k * 20) * .03 * (1 - k);
      x.strokeStyle = '#fcd34d'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.font = F(800, 40); x.fillStyle = '#fef3c7'; x.textAlign = 'center'; [['N', 0], ['E', 1.57], ['S', 3.14], ['W', 4.71]].forEach(([c, t]) => x.fillText(c, cx + Math.sin(t) * (r - 50), cy - Math.cos(t) * (r - 50) + 14));
      x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = '#16a34a'; x.beginPath(); x.moveTo(0, -r + 30); x.lineTo(26, 0); x.lineTo(-26, 0); x.fill(); x.fillStyle = '#64748b'; x.beginPath(); x.moveTo(0, r - 30); x.lineTo(26, 0); x.lineTo(-26, 0); x.fill(); x.restore();
      x.fillStyle = '#fcd34d'; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill(); x.globalAlpha = seg(k, .45, .75); x.fillStyle = '#fff'; x.font = F(800, 46); wrap(x, it.text, SW - 140, 60, cx, 1000); x.globalAlpha = 1; },
    notes(x, k, it) { x.fillStyle = '#fef9c3'; x.fillRect(0, 0, SW, SH); status(x, false); head(x, 'Notes', '#a16207'); x.strokeStyle = 'rgba(161,98,7,.2)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(40, 240 + i * 80); x.lineTo(SW - 40, 240 + i * 80); x.stroke(); }
      const s = String(it.text || ''); const n = Math.floor(s.length * seg(k, .05, .7)); x.fillStyle = '#3f2d00'; x.font = F(700, 50); wrap(x, s.slice(0, n), SW - 120, 80, 60, 300, 'left', 10); },
    notif(x, k, it) { const g = x.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, '#312e81'); g.addColorStop(1, '#831843'); x.fillStyle = g; x.fillRect(0, 0, SW, SH); status(x);
      x.fillStyle = '#fff'; x.font = F(300, 170); x.textAlign = 'center'; x.fillText('9:41', SW / 2, 420); x.font = F(600, 36); x.fillText('Friday, 26 December', SW / 2, 480);
      const a = ease.back(seg(k, .15, .45)); x.save(); x.translate(0, (1 - a) * -300); x.globalAlpha = Math.min(1, a); x.fillStyle = 'rgba(255,255,255,.88)'; R(x, 40, 600, SW - 80, 300, 40); x.fill();
      x.fillStyle = THEME.a; R(x, 70, 630, 64, 64, 16); x.fill(); x.fillStyle = '#333'; x.font = F(700, 28); x.textAlign = 'left'; x.fillText(it.who || 'Yaad dila raha hu', 155, 672); x.fillStyle = '#111'; x.font = F(800, 40); wrap(x, it.text, SW - 160, 52, 70, 760, 'left', 3); x.restore(); x.globalAlpha = 1; },
    steps(x, k, it) { x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH); status(x); head(x, 'Fitness', '#a3e635'); const cx = SW / 2, cy = 560; [['#fa114f', 250, .95], ['#a3e635', 195, .8], ['#00d9ff', 140, .65]].forEach(([c, r, f]) => {
        x.strokeStyle = c + '33'; x.lineWidth = 46; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.strokeStyle = c; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -1.57, -1.57 + 6.283 * f * ease.out(seg(k, .05, .8))); x.stroke(); });
      x.fillStyle = '#fff'; x.font = F(800, 90); x.textAlign = 'center'; x.fillText(Math.round(Number(it.num || 10000) * ease.out(seg(k, .1, .8))).toLocaleString('en-IN'), cx, 960); x.font = F(700, 32); x.fillStyle = '#a3e635'; x.fillText('kadam', cx, 1010);
      x.globalAlpha = seg(k, .4, .7); x.fillStyle = '#fff'; x.font = F(800, 46); wrap(x, it.text, SW - 140, 60, cx, 1120); x.globalAlpha = 1; },
  };
  const APP_LIST = Object.keys(APPS);
  const LIGHT = { calendar: 1, search: 1, notes: 1 };

  /* ---------- 🖥 v85: sirf phone nahi — hoarding, laptop, LED TV, smartwatch (Asad: "baar baar phone hi kyu") ---------- */
  const PW = { billboard: [1280, 720], laptop: [1280, 800], tv: [1280, 720], watch: [600, 720] };
  function typed(s, k) { return s.slice(0, Math.floor(s.length * seg(k, .05, .6))); }
  const PAINT = {
    billboard(x, k, it, w, h) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b0a24'); g.addColorStop(1, '#2a0f3d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = THEME.a; x.lineWidth = 14; x.shadowColor = THEME.a; x.shadowBlur = 40; R(x, 30, 30, w - 60, h - 60, 36); x.stroke(); x.shadowBlur = 0;
      x.fillStyle = THEME.gold; x.font = F(800, 40); x.textAlign = 'left'; x.fillText('★ ASB Rewards', 80, 120);
      x.fillStyle = '#fff'; x.shadowColor = THEME.b; x.shadowBlur = 30; x.font = F(900, 92); wrap(x, typed(String(it.text || ''), k), w - 180, 110, w / 2, 300, 'center', 4); x.shadowBlur = 0;
      if (it.num) { x.fillStyle = THEME.gold; x.font = F(900, 70); x.textAlign = 'center'; x.globalAlpha = seg(k, .5, .7); x.fillText(it.num, w / 2, h - 90); x.globalAlpha = 1; } },
    laptop(x, k, it, w, h) { x.fillStyle = '#f4f5fb'; x.fillRect(0, 0, w, h); x.fillStyle = '#e3e5ef'; x.fillRect(0, 0, w, 70); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(40 + i * 34, 35, 11, 0, 7); x.fill(); });
      x.fillStyle = '#fff'; R(x, 160, 16, w - 320, 38, 19); x.fill(); x.fillStyle = '#667'; x.font = F(600, 24); x.textAlign = 'left'; x.fillText('🔒 asbrewards.online', 186, 44);
      x.fillStyle = THEME.a; x.fillRect(0, 70, w, 90); x.fillStyle = '#fff'; x.font = F(800, 40); x.fillText('ASB Rewards', 60, 128);
      x.fillStyle = '#14122b'; x.font = F(900, 72); wrap(x, typed(String(it.text || ''), k), w - 160, 86, 80, 290, 'left', 3);
      const p = ease.out(seg(k, .3, .9)); x.fillStyle = '#dfe1ee'; R(x, 80, h - 150, w - 160, 30, 15); x.fill(); x.fillStyle = THEME.gold; R(x, 80, h - 150, (w - 160) * p, 30, 15); x.fill();
      x.fillStyle = '#556'; x.font = F(700, 28); x.fillText(Math.round(p * 100) + '% ' + (it.num || ''), 80, h - 170); },
    tv(x, k, it, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#071a3a'); g.addColorStop(1, '#0a0f1f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#e11d48'; R(x, 50, 46, 180, 64, 12); x.fill(); x.fillStyle = '#fff'; x.font = F(900, 40); x.textAlign = 'center'; x.fillText('● LIVE', 140, 92);
      x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = F(900, 84); wrap(x, typed(String(it.text || ''), k), w - 140, 100, 70, 280, 'left', 3);
      x.fillStyle = THEME.gold; x.fillRect(0, h - 110, w, 110); x.fillStyle = '#111'; x.font = F(800, 42); const tk = '  ⚡ Free code drop · 💸 UPI redeem · 🎮 Games · 👥 Dost bulao  '; const tw = x.measureText(tk).width; const off = -(k * tw * 1.2) % tw; x.fillText(tk + tk + tk, off, h - 40); },
    watch(x, k, it, w, h) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .42; x.strokeStyle = THEME.a + '44'; x.lineWidth = 26; x.beginPath(); x.arc(cx, cy, 200, 0, 7); x.stroke();
      x.strokeStyle = THEME.a; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, 200, -1.57, -1.57 + 6.28 * ease.out(seg(k, .05, .8))); x.stroke();
      x.fillStyle = '#fff'; x.font = F(900, it.num ? 120 : 96); x.textAlign = 'center'; x.fillText(it.num || '9:41', cx, cy + 40); x.font = F(800, 40); x.fillStyle = THEME.gold; x.globalAlpha = seg(k, .3, .6); wrap(x, String(it.text || ''), w - 80, 50, cx, h * .82, 'center', 2); x.globalAlpha = 1; } };
  function mkProp(kind, i, r) { const [cw, ch] = PW[kind]; const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const G = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x1b1d26, metalness: .8, roughness: .3 }), metal = new THREE.MeshStandardMaterial({ color: 0xb8bcc8, metalness: 1, roughness: .25 });
    let sw = 3.6, sh = sw * ch / cw, scr;
    if (kind === 'billboard') { sw = 4.6; sh = sw * ch / cw; const fr = new THREE.Mesh(new RoundedBoxGeometry(sw + .3, sh + .3, .2, 4, .08), dark); G.add(fr); for (const px of [-sw * .32, sw * .32]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 3.4, 10), metal); pl.position.set(px, -sh / 2 - 1.7, -.05); G.add(pl); }
      const lt = new THREE.Mesh(new THREE.BoxGeometry(sw, .08, .3), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 1.2 })); lt.position.set(0, sh / 2 + .2, .25); G.add(lt); }
    else if (kind === 'laptop') { sw = 3.4; sh = sw * ch / cw; const lid = new THREE.Mesh(new RoundedBoxGeometry(sw + .16, sh + .16, .08, 4, .06), metal); G.add(lid); const base = new THREE.Mesh(new RoundedBoxGeometry(sw + .16, .1, 2.2, 4, .05), metal); base.position.set(0, -sh / 2 - .02, 1.1); G.add(base);
      const kb = new THREE.Mesh(new THREE.PlaneGeometry(sw - .3, 1.3), new THREE.MeshStandardMaterial({ color: 0x23252e, roughness: .6 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, -sh / 2 + .04, 1.0); G.add(kb); G.rotation.x = -.12; }
    else if (kind === 'tv') { sw = 4.2; sh = sw * ch / cw; const fr = new THREE.Mesh(new RoundedBoxGeometry(sw + .14, sh + .14, .12, 4, .04), dark); G.add(fr); const st = new THREE.Mesh(new THREE.BoxGeometry(.18, 1.1, .12), dark); st.position.set(0, -sh / 2 - .55, -.08); G.add(st); const ft = new THREE.Mesh(new THREE.BoxGeometry(1.6, .06, .7), dark); ft.position.set(0, -sh / 2 - 1.1, 0); G.add(ft); }
    else { sw = 1.8; sh = sw * ch / cw; const bd = new THREE.Mesh(new RoundedBoxGeometry(sw + .3, sh + .3, .4, 6, .3), metal); G.add(bd); for (const sy of [1, -1]) { const strap = new THREE.Mesh(new RoundedBoxGeometry(sw * .8, 1.6, .16, 4, .08), new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.a), roughness: .7 })); strap.position.set(0, sy * (sh / 2 + .9), -.05); G.add(strap); }
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .2, 14), metal); crown.rotation.z = Math.PI / 2; crown.position.set(sw / 2 + .22, .3, 0); G.add(crown); }
    scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: kind === 'laptop' ? 0x4a4a4a : 0x666666 })); scr.position.z = kind === 'laptop' ? .045 : kind === 'watch' ? .205 : .112; G.add(scr);
    return { ph2: G, x, tex, scr, w: cw, h: ch }; }

  /* ---------- 📱 bahut saare phone, ek raasta, ek camera ---------- */
  function mkScreens(sh) {
    const items = (sh.items || []).slice(0, 16); const n = items.length || 1, g = new THREE.Group(), r = rng(21);
    const per = (sh.d - 1.2) / n, phones = [];
    items.forEach((it, i) => { if (it.prop && PW[it.prop]) { const P = mkProp(it.prop, i, r), side = i % 2 ? 1 : -1; P.ph2.position.set(side * (1.0 + r() * .4), (it.prop === 'billboard' ? .9 : .1) + (r() - .5) * .5, -i * 6.2); P.ph2.rotation.y = -side * .32 + P.ph2.rotation.y; g.add(P.ph2);
        phones.push(Object.assign(P, { it, app: '_' + it.prop, t0: .6 + i * per, last: -1 })); PAINT[it.prop](P.x, 0, it, P.w, P.h); P.tex.needsUpdate = true; return; }
      const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const pw = 2.0, ph = pw * SH / SW, ph2 = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(pw + .18, ph + .18, .2, 6, .17), new THREE.MeshStandardMaterial({ color: 0x14141c, metalness: .95, roughness: .22 })); ph2.add(body);
      const edge = new THREE.Mesh(new RoundedBoxGeometry(pw + .24, ph + .24, .14, 6, .19), new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.a), metalness: 1, roughness: .2, emissive: new THREE.Color(THEME.a), emissiveIntensity: .25 })); edge.position.z = -.04; ph2.add(edge);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0x666666 })); scr.position.z = .102; ph2.add(scr);
      const side = i % 2 ? 1 : -1; ph2.position.set(side * (1.25 + r() * .5), .2 + (r() - .5) * .9, -i * 6.2); ph2.rotation.set((r() - .5) * .12, -side * .38, (r() - .5) * .1);
      g.add(ph2); const app = APPS[it.app] ? it.app : APP_LIST[i % APP_LIST.length]; phones.push({ ph2, x, tex, scr, it, app, t0: .6 + i * per, last: -1 });
      APPS[app](x, 0, it); tex.needsUpdate = true; });
    const tint = document.getElementById('tint');
    function where(lt) { const f = clamp01((lt - .6) / (per * n)); const q = f * n; const i = Math.min(n - 1, Math.floor(q)), fr = q - i;
      const A = phones[i].ph2.position, B = (phones[i + 1] || phones[i]).ph2.position; const m = ease.inOut(clamp01((fr - .62) / .38));
      return { i, fr, m, A, B }; }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    return { g,
      cam(lt) { const w = where(lt); const ax = w.A.x * .78, bx = w.B.x * .78; const z = w.A.z + 7.4 + (w.B.z - w.A.z) * w.m;
        const intro = lt < .6 ? (1 - ease.out(lt / .6)) * 3 : 0; const arc = Math.sin(w.m * Math.PI) * 1.1;   /* beech raaste upar uthkar agle phone tak */
        return [ax + (bx - ax) * w.m + Math.sin(lt * .7) * .12, .35 + arc * .5 + Math.sin(lt * .9) * .08 + intro * .4, z + intro + arc * .6]; },
      look(lt) { const w = where(lt); return [w.A.x + (w.B.x - w.A.x) * w.m, .2 + (w.A.y + (w.B.y - w.A.y) * w.m) * .5, w.A.z + (w.B.z - w.A.z) * w.m]; },
      up(lt) { phones.forEach((p, i) => { const k = clamp01((lt - p.t0 + per * .35) / (per * .9)); const act = lt > p.t0 - per * .7 && lt < p.t0 + per * 1.4;
          const glow = act ? 1 : .45, cap = LIGHT[p.app] ? .62 : 1; p.scr.material.color.setScalar((.38 + .62 * glow * (lt > p.t0 - .3 ? 1 : .6)) * cap);   /* safed screen bloom me na jale */
          if (act && Math.abs(k - p.last) > .004) { if (p.app[0] === '_') { p.x.clearRect(0, 0, p.w, p.h); PAINT[p.it.prop](p.x, k, p.it, p.w, p.h); } else { p.x.clearRect(0, 0, SW, SH); APPS[p.app](p.x, k, p.it); } p.tex.needsUpdate = true; p.last = k; }
          p.ph2.position.y += (Math.sin(lt * 1.2 + i) * .002); });
        if (tint) { const deep = clamp01(lt / sh.d); tint.style.opacity = String(deep * (sh.deep != null ? sh.deep : .42)); } } };
  }

  /* ---------- 🏙 code se bana shehar ---------- */
  function buildCity(scene, keep) {
    const g = new THREE.Group(); scene.add(g); const r = rng(77);
    const dusk = new THREE.Color(THEME.city || '#2a1650');
    scene.fog = new THREE.FogExp2(dusk.clone().multiplyScalar(.55), .028);
    scene.background = canvasTex(16, 512, (x) => { const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b0626'); gr.addColorStop(.45, '#3b1a6b'); gr.addColorStop(.7, '#f97316'); gr.addColorStop(1, '#1a0b2e'); x.fillStyle = gr; x.fillRect(0, 0, 16, 512); });
    /* sadak + footpath */
    const road = canvasTex(256, 1024, (x, w, h) => { x.fillStyle = '#1b1b22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(255,255,255,${r() * .05})`; x.fillRect(r() * w, r() * h, 2, 2); }
      x.fillStyle = '#f5c542'; x.fillRect(w / 2 - 5, 0, 4, h); x.fillRect(w / 2 + 3, 0, 4, h); x.fillStyle = '#ddd'; for (let y = 0; y < h; y += 120) { x.fillRect(30, y, 6, 60); x.fillRect(w - 36, y, 6, 60); } });
    road.wrapS = road.wrapT = THREE.RepeatWrapping; road.repeat.set(1, 14);
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(9, 160), new THREE.MeshStandardMaterial({ map: road, roughness: .55, metalness: .25 })); rd.rotation.x = -Math.PI / 2; rd.position.set(0, -2.6, -70); g.add(rd);
    [-1, 1].forEach((s) => { const sw = new THREE.Mesh(new THREE.BoxGeometry(3, .25, 160), new THREE.MeshStandardMaterial({ color: 0x3a3a46, roughness: .8 })); sw.position.set(s * 6, -2.5, -70); g.add(sw); });
    /* building: 3 tarah ki khidkiyan (alag repeat) — InstancedMesh = halka */
    function winTex(cols, rows, seed) { const rr = rng(seed); return canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#16131f'; x.fillRect(0, 0, w, h); const cw = w / cols, chh = h / rows;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = rr() < .38; x.fillStyle = on ? ['#ffd58a', '#fff1c1', '#9be7ff', '#ffb36b'][(rr() * 4) | 0] : '#232032'; x.fillRect(i * cw + cw * .18, j * chh + chh * .2, cw * .64, chh * .55); } }); }
    [[4, 10, 1], [5, 18, 2], [6, 28, 3]].forEach(([cols, rows, sd], vi) => { const t = winTex(cols, rows, sd); const mat = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: 1.1, roughness: .6, metalness: .3 });
      const cnt = 34, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, cnt); const dm = new THREE.Object3D(), col = new THREE.Color();
      for (let i = 0; i < cnt; i++) { const s = i % 2 ? 1 : -1, hgt = [5, 9, 15][vi] + r() * [3, 5, 9][vi], wd = 3 + r() * 2.4; dm.position.set(s * (9 + r() * 3 + vi * 1.4), -2.6 + hgt / 2, 6 - i * 4.6 - r() * 2 - vi * 1.5); dm.scale.set(wd, hgt, 3 + r() * 3); dm.rotation.y = 0; dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
        col.setHSL(.68 + r() * .12, .25, .45 + r() * .25); im.setColorAt(i, col); } g.add(im); });
    /* neon board (apne shabd) */
    const WORDS = THEME.signs || ['ASB', 'CHAI', 'HOTEL', 'SALE', 'GAMES', '24x7', 'METRO', 'CAFE', 'MOBILE', 'BAZAAR'];
    for (let i = 0; i < 16; i++) { const wd = WORDS[i % WORDS.length], s = i % 2 ? 1 : -1, cl = ['#ff3d71', '#22d3ee', '#a855f7', '#facc15', '#34d399'][i % 5];
      const tx = canvasTex(128, 512, (x, w, h) => { x.fillStyle = '#0a0612'; x.fillRect(0, 0, w, h); x.strokeStyle = cl; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = cl; x.shadowColor = cl; x.shadowBlur = 18; x.font = '800 70px Poppins, sans-serif'; x.textAlign = 'center';
        wd.split('').slice(0, 6).forEach((ch, j) => x.fillText(ch, w / 2, 90 + j * 76)); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 3.4), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) })); m.position.set(s * (7.7 + r() * .6), 1 + r() * 4, 2 - i * 9.5); m.rotation.y = -s * Math.PI / 2 * .85; g.add(m); }
    /* street light */
    const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd58a').multiplyScalar(3), toneMapped: false }), poleM = new THREE.MeshStandardMaterial({ color: 0x2b2b35, metalness: .8, roughness: .4 });
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, z = 4 - i * 8.5; const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 5.4, 8), poleM); p.position.set(s * 4.8, 0, z); g.add(p);
      const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 8), lampM); l.position.set(s * 4.3, 2.75, z); g.add(l); }
    /* baadal (dheere chalte) */
    const cloudT = canvasTex(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const gx = x.createRadialGradient(0, 0, 0, 0, 0, 60 + r() * 60); gx.addColorStop(0, 'rgba(255,220,240,.22)'); gx.addColorStop(1, 'rgba(255,220,240,0)');
        x.save(); x.translate(r() * w, h * .3 + r() * h * .5); x.scale(1.8, 1); x.fillStyle = gx; x.beginPath(); x.arc(0, 0, 120, 0, 7); x.fill(); x.restore(); } });
    const clouds = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: .8, fog: false })); c.position.set(-30 + i * 14, 16 + (i % 3) * 3, -90 - i * 6); clouds.push(c); g.add(c); }
    /* dhoop ki kirne (sun shafts) */
    const shaftM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb36b'), transparent: true, opacity: .07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const shafts = []; for (let i = 0; i < 5; i++) { const sft = new THREE.Mesh(new THREE.ConeGeometry(4 + i, 40, 24, 1, true), shaftM); sft.position.set(-14 + i * 7, 12, -60 - i * 10); sft.rotation.z = .5; shafts.push(sft); g.add(sft); }
    const sun = new THREE.DirectionalLight(0xffb36b, 1.4); sun.position.set(-20, 12, -40); scene.add(sun);
    (keep || []).forEach((o) => { if (o) o.visible = false; });
    return { g, up(t) { clouds.forEach((c, i) => { c.position.x = -30 + i * 14 + ((t * .6 + i * 3) % 20); }); shafts.forEach((s, i) => { s.material.opacity = .05 + .03 * Math.sin(t * .8 + i); });
      sun.intensity = 1.2 + .3 * Math.sin(t * .5); } };
  }
  return { mkScreens, buildCity, APP_LIST };
}
