/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🎬 ASB 3D Studio — Mini App / website ke har feature ki 3D reel (1080x1920).
   Tareeka (open-3d-skills, MIT ke idea se): sab 3D code se bana (koi model file nahi), studio light + chamakta farsh + bloom,
   frame-exact recording (record.py virtual clock). window.SCRIPT = {shots:[{t:"title"|"phone"|"coins"|"gift"|"wheel"|"icon"|"fact"|"screens"|"cta", d, ...}], brand, tag, theme, bg:"city"?} */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { setupScreens } from './screens.js';

const S = window.SCRIPT || { shots: [{ t: 'title', d: 3, lines: ['ASB', 'REWARDS'], sub: 'Demo' }, { t: 'cta', d: 3 }] };
const W = innerWidth, H = innerHeight, DPR = Math.min(2, devicePixelRatio || 1);
const THEME = Object.assign({ a: '#a855f7', b: '#22d3ee', gold: '#ffc83d', bg0: '#1a0b3d', bg1: '#05020f' }, S.theme || {});
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = { out: (k) => 1 - Math.pow(1 - k, 3), inOut: (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  back: (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  elastic: (k) => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * (2 * Math.PI / 3)) + 1 };
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- renderer, studio ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace; $('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, .1, 200);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
{ const c = document.createElement('canvas'); c.width = 16; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, THEME.bg1); g.addColorStop(.55, THEME.bg0); g.addColorStop(1, THEME.bg1); x.fillStyle = g; x.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
scene.add(new THREE.HemisphereLight(0xb9a6ff, 0x120822, .6));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 6, 6); scene.add(key);
const rimA = new THREE.PointLight(new THREE.Color(THEME.a), 60, 30); rimA.position.set(-5, 2, -2); scene.add(rimA);
const rimB = new THREE.PointLight(new THREE.Color(THEME.b), 50, 30); rimB.position.set(5, 1, -1); scene.add(rimB);
/* chamakta farsh (asli reflection) + halka rang */
const FLOOR_Y = -2.6;
const mirror = new Reflector(new THREE.PlaneGeometry(40, 40), { textureWidth: Math.round(W * DPR / 2), textureHeight: Math.round(H * DPR / 2), color: 0x777788 });
mirror.rotation.x = -Math.PI / 2; mirror.position.y = FLOOR_Y; scene.add(mirror);
const tint = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x0b0418, transparent: true, opacity: .62 }));
tint.rotation.x = -Math.PI / 2; tint.position.y = FLOOR_Y + .01; scene.add(tint);
/* peeche neon chhalle */
const rings = new THREE.Group(); scene.add(rings);
[[THEME.a, 5.2, 0], [THEME.b, 6.4, 1.2], [THEME.gold, 7.6, 2.4]].forEach(([c, r, ph]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .045, 12, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.2) }));
  m.position.set(0, 1.2, -9); m.userData.ph = ph; rings.add(m); });
/* chamakti dhool */
const dust = (() => { const n = 420, r = rng(7), p = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * 18; p[i * 3 + 1] = r() * 12 - 3; p[i * 3 + 2] = -r() * 14 + 2; s.push(r()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pt = new THREE.Points(g, new THREE.PointsMaterial({ size: .05, color: 0xffe7a8, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); pt.userData = { base: p.slice(), s }; scene.add(pt); return pt; })();

const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .62, .5, .9); composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------- materials, text ---------- */
const M = {
  gold: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.gold), metalness: 1, roughness: .28, emissive: new THREE.Color('#7a4a00'), emissiveIntensity: .25 }),
  goldSide: new THREE.MeshStandardMaterial({ color: 0xa4660f, metalness: 1, roughness: .35 }),
  white: new THREE.MeshStandardMaterial({ color: 0xd9d2f2, metalness: .5, roughness: .32 }),
  purple: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.a), metalness: .6, roughness: .3 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0c0c12, metalness: .9, roughness: .25 }),
};
let FONT = null;
const strip = (s) => String(s || '').replace(/[^\x20-\x7E₹]/g, '').replace(/\s+/g, ' ').trim();
function text3d(str, size, front = M.gold, side = M.goldSide, maxW = 3.1) {
  const s = strip(str); if (!FONT || !s) return new THREE.Group();
  const g = new TextGeometry(s, { font: FONT, size, depth: size * .28, curveSegments: 5, bevelEnabled: true, bevelThickness: size * .05, bevelSize: size * .035, bevelSegments: 3 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, 0);
  const m = new THREE.Mesh(g, [front, side]); const w = b.max.x - b.min.x; const grp = new THREE.Group(); grp.add(m); if (w > maxW) grp.scale.setScalar(maxW / w); return grp; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const loadTex = (src) => new Promise((res) => new THREE.TextureLoader().load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));

const SCR = setupScreens({ THREE, canvasTex, ease, seg, rng, THEME, RoundedBoxGeometry });   /* v83: 📱 screen reel + 🏙 shehar */
let CITY = null;
/* ---------- shots ---------- */
const SHOTS = [];
let T0 = 0;
S.shots.forEach((sh) => { sh.t0 = T0; T0 += sh.d; });
const TOTAL = T0;

function mkTitle(sh) { const g = new THREE.Group(); const lines = (sh.lines || [sh.text || '']).slice(0, 3);
  lines.forEach((ln, i) => { const t = text3d(ln, i === 0 ? .95 : .8, i % 2 ? M.white : M.gold, i % 2 ? M.purple : M.goldSide, 2.75); t.position.y = (lines.length - 1) * .5 - i * 1.0; t.userData.i = i; g.add(t); });
  const coins = sh.coins === false ? (() => { const e = new THREE.Group(); e.userData.up = () => {}; return e; })() : coinField(14, 11, 3.2); g.add(coins);
  return { g, cam: (lt) => [0, .9 - lt * .05, 9.4 - lt * .5], up(lt) { g.children.forEach((t) => { if (t.userData.i == null) return; const k = ease.back(seg(lt, .12 + t.userData.i * .18, .8 + t.userData.i * .18));
      t.position.z = -6 * (1 - k); t.rotation.x = (1 - k) * 1.2; t.rotation.y = Math.sin(lt * 1.4 + t.userData.i) * .12; t.scale.setScalar((t.userData.s0 || (t.userData.s0 = t.scale.x)) * (.2 + .8 * k)); });
    coins.userData.up(lt); } }; }
/* tairte sikke */
function coinGeo() { return new THREE.CylinderGeometry(.32, .32, .07, 40); }
const COIN_FACE = canvasTex(256, 256, (x, w) => { const g = x.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#ffc83d'); g.addColorStop(1, '#b7791f');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); x.strokeStyle = '#8a5a0b'; x.lineWidth = 14; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke();
  x.fillStyle = '#7a4a05'; x.font = '900 150px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('₹', 128, 138); });
const COIN_MATS = [new THREE.MeshStandardMaterial({ color: 0xd9a21b, metalness: 1, roughness: .3 }), new THREE.MeshStandardMaterial({ map: COIN_FACE, metalness: .8, roughness: .32 }), new THREE.MeshStandardMaterial({ map: COIN_FACE, metalness: .85, roughness: .28 })];
function coinField(n, seed, spread) { const g = new THREE.Group(), r = rng(seed); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(coinGeo(), COIN_MATS); c.userData = { x: (r() - .5) * spread * 2, y: (r() - .5) * 5, z: -2 - r() * 4, ph: r() * 6, sp: .5 + r() } ; g.add(c); }
  g.userData.up = (lt) => g.children.forEach((c) => { const u = c.userData; c.position.set(u.x + Math.sin(lt * .6 + u.ph) * .3, u.y + Math.sin(lt * u.sp + u.ph) * .4, u.z); c.rotation.set(Math.PI / 2 + Math.sin(lt + u.ph) * .5, 0, lt * u.sp * 2 + u.ph); }); return g; }
/* 📱 phone with the REAL Mini App screen */
function mkPhone(sh, tex) { const g = new THREE.Group(); const pw = 2.05, ph = pw * 1520 / 780 + .28;
  const body = new THREE.Mesh(new RoundedBoxGeometry(pw + .2, ph + .2, .22, 6, .18), new THREE.MeshStandardMaterial({ color: 0x15151d, metalness: .95, roughness: .2 })); g.add(body);
  const edge = new THREE.Mesh(new RoundedBoxGeometry(pw + .26, ph + .26, .16, 6, .2), new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.a), metalness: 1, roughness: .18, emissive: new THREE.Color(THEME.a), emissiveIntensity: .35 })); edge.position.z = -.04; g.add(edge);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(pw, pw * 1520 / 780), new THREE.MeshBasicMaterial({ map: tex || null, color: tex ? 0xdedede : 0x222233, toneMapped: false })); scr.position.z = .112; g.add(scr);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(.05, 20), new THREE.MeshBasicMaterial({ color: 0x000000 })); cam.position.set(0, ph / 2 - .05, .113); g.add(cam);
  /* ungli ka tap — chhalla jahan button hai */
  let ring = null; const sw = pw, shh = pw * 1520 / 780;
  if (sh.tap) { const [x, y, w, h] = sh.tap; ring = new THREE.Mesh(new THREE.RingGeometry(.16, .22, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(THEME.gold).multiplyScalar(2), transparent: true, opacity: 0, toneMapped: false }));
    ring.position.set((x + w / 2 - .5) * sw, (.5 - (y + h / 2)) * shh, .13); g.add(ring);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.11, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false })); dot.position.copy(ring.position); dot.position.z = .131; g.add(dot); ring.userData.dot = dot; }
  const side = (sh.n || 0) % 2 ? -1 : 1;
  return { g, cam: (lt) => { const k = ease.inOut(seg(lt, 0, sh.d)); return [side * .5 * (1 - k), .1, 9.4 - k * 1.1]; },
    up(lt) { const k = ease.back(seg(lt, 0, .75)); g.rotation.y = side * (1 - k) * 1.1 + Math.sin(lt * .9) * .05; g.rotation.x = (1 - k) * .25 + Math.sin(lt * .7) * .025; g.position.y = -.15 + Math.sin(lt * 1.3) * .06 - (1 - k) * 3;
      if (ring) { const at = sh.tapAt != null ? sh.tapAt : sh.d * .55, q = lt - at; const on = q > 0 && q < .9; const p = on ? q / .9 : 0; ring.material.opacity = on ? 1 - p : 0; ring.scale.setScalar(1 + p * 1.8); ring.userData.dot.material.opacity = q > -.15 && q < .35 ? .85 : 0; } } }; }
/* 💰 sikkon ki baarish + bada amount */
function mkCoins(sh) { const g = new THREE.Group(), r = rng(3), n = 46, cs = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(coinGeo(), COIN_MATS); c.userData = { x: (r() - .5) * 5.2, z: -r() * 3 + .5, t: r() * 1.4, spin: (r() - .5) * 14, tilt: r() * 6 }; g.add(c); cs.push(c); }
  const amt = text3d(sh.amount || '+500', 1.1, M.gold, M.goldSide, 2.9); amt.position.set(0, .9, .5); g.add(amt);
  return { g, cam: (lt) => [Math.sin(lt * .4) * .6, .6, 9.2 - lt * .35], up(lt) {
    cs.forEach((c) => { const u = c.userData, q = Math.max(0, lt - u.t), y0 = 7; let y = y0 - 9.8 * .55 * q * q; const fy = FLOOR_Y + .05;
      if (y < fy) { const tq = Math.sqrt((y0 - fy) / (9.8 * .55)), v = 9.8 * 1.1 * tq * .32, q2 = q - tq; y = fy + Math.max(0, v * q2 - 4.9 * q2 * q2); }
      c.position.set(u.x, y, u.z); const rest = y <= fy + .01 && q > .3; c.rotation.set(rest ? Math.PI / 2 : u.tilt + q * u.spin, 0, rest ? u.tilt : q * u.spin * .6); });
    const k = ease.elastic(seg(lt, .35, 1.5)); amt.scale.setScalar((amt.userData.s0 || (amt.userData.s0 = amt.scale.x)) * Math.max(.01, k)); amt.rotation.y = Math.sin(lt * 1.2) * .25; } }; }
/* 🎁 gift khulta hai */
function mkGift(sh) { const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: .35, roughness: .32 });
  const box = new THREE.Mesh(new RoundedBoxGeometry(2, 1.6, 2, 4, .08), red); box.position.y = FLOOR_Y + .8; g.add(box);
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.62, 2.02), M.gold); rib1.position.copy(box.position); g.add(rib1); const rib2 = rib1.clone(); rib2.rotation.y = Math.PI / 2; g.add(rib2);
  const lid = new THREE.Group(); const lm = new THREE.Mesh(new RoundedBoxGeometry(2.25, .42, 2.25, 4, .08), red); lid.add(lm); const lr = new THREE.Mesh(new THREE.BoxGeometry(.34, .44, 2.27), M.gold); lid.add(lr); const lr2 = lr.clone(); lr2.rotation.y = Math.PI / 2; lid.add(lr2);
  [-1, 1].forEach((s) => { const b = new THREE.Mesh(new THREE.TorusGeometry(.32, .1, 12, 32), M.gold); b.position.set(s * .32, .42, 0); b.rotation.set(0, Math.PI / 2, s * .6); lid.add(b); });
  lid.position.y = FLOOR_Y + 1.8; g.add(lid);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, .9, 7, 40, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(THEME.gold).multiplyScalar(1.6), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.y = FLOOR_Y + 5.1; g.add(beam);
  const rw = text3d(sh.amount || 'REWARD', 1.0); rw.position.set(0, FLOOR_Y + 1.6, .2); g.add(rw);
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 140); const cr = rng(5), CF = [];
  const pal = [THEME.gold, THEME.a, THEME.b, '#ff3d71', '#ffffff'].map((c) => new THREE.Color(c));
  for (let i = 0; i < 140; i++) { CF.push({ vx: (cr() - .5) * 6, vy: 4 + cr() * 6, vz: (cr() - .5) * 4, sp: cr() * 12 }); conf.setColorAt(i, pal[i % pal.length]); } g.add(conf);
  const dm = new THREE.Object3D();
  return { g, cam: (lt) => [Math.sin(lt * .5) * .8, .4 + seg(lt, 1, 2.4) * .8, 9 - lt * .4], up(lt) { const open = 1.05;
      const sh_ = lt < open ? Math.sin(lt * 38) * .05 * seg(lt, .1, open) : 0; box.rotation.z = rib1.rotation.z = sh_; rib2.rotation.z = sh_;
      const q = Math.max(0, lt - open); lid.position.y = FLOOR_Y + 1.8 + q * 6 - 4.9 * q * q * .25; lid.rotation.set(q * 2.2, q * 1.2, q * .8); lid.position.x = q * 1.5; lid.visible = lid.position.y > FLOOR_Y - 1;
      beam.material.opacity = clamp(q * 1.5, 0, .55); beam.scale.set(1, clamp(q * 2, .01, 1), 1);
      const k = ease.back(seg(lt, open + .15, open + .9)); rw.position.y = FLOOR_Y + 1.6 + k * 2.6; rw.scale.setScalar((rw.userData.s0 || (rw.userData.s0 = rw.scale.x)) * Math.max(.01, k)); rw.rotation.y = Math.sin(lt * 1.5) * .2;
      for (let i = 0; i < 140; i++) { const c = CF[i], qq = q * .9; dm.position.set(c.vx * qq, FLOOR_Y + 1.6 + c.vy * qq - 4.9 * qq * qq, c.vz * qq); dm.rotation.set(qq * c.sp, qq * c.sp * .7, 0); dm.scale.setScalar(q > 0 ? 1 : 0); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix); }
      conf.instanceMatrix.needsUpdate = true; } }; }
/* 🎡 bonus wheel */
function mkWheel(sh) { const g = new THREE.Group(), wheel = new THREE.Group(); g.add(wheel); const n = 8, R = 2.3, cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#eab308'];
  const labels = (sh.labels || ['5', '10', '50', '5', '100', '10', '20', '500']);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .3, 24, 1, false, i * 2 * Math.PI / n, 2 * Math.PI / n), new THREE.MeshStandardMaterial({ color: cols[i], metalness: .4, roughness: .35 }));
    m.rotation.x = Math.PI / 2; wheel.add(m); const lb = text3d(labels[i % labels.length], .36, M.white, M.purple); const a = (i + .5) * 2 * Math.PI / n; lb.position.set(Math.sin(a) * R * .68, Math.cos(a) * R * .68, .24); lb.rotation.z = -a; wheel.add(lb); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + .06, .12, 16, 96), M.gold); wheel.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 32), M.gold); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(.3, .7, 4), M.white); ptr.rotation.z = Math.PI; ptr.position.set(0, R + .5, .35); g.add(ptr);
  const win = text3d(sh.amount || '+500', .9); win.position.set(0, -3.05, .6); g.add(win);
  g.position.y = .45; g.scale.setScalar(.66); const stop = (sh.stop != null ? sh.stop : 7) * 2 * Math.PI / n + Math.PI / n;
  return { g, cam: (lt) => [0, .5, 9.6 - lt * .25], up(lt) { const k = ease.out(seg(lt, .2, sh.d * .72)); wheel.rotation.z = -(k * Math.PI * 2 * 5 + k * (2 * Math.PI - stop));
      ptr.rotation.z = Math.PI + Math.sin(lt * 30) * .12 * (1 - k); const w = ease.back(seg(lt, sh.d * .72, sh.d * .72 + .5)); win.scale.setScalar((win.userData.s0 || (win.userData.s0 = win.scale.x)) * Math.max(.01, w)); } }; }
/* 🃏 bada 3D icon card (Asad ke 3D icon) */
function mkIcon(sh, tex) { const g = new THREE.Group(); const card = new THREE.Mesh(new RoundedBoxGeometry(2.8, 2.8, .3, 6, .3), new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.a), metalness: .7, roughness: .25, emissive: new THREE.Color(THEME.a), emissiveIntensity: .25 })); g.add(card);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: tex || null, transparent: true, toneMapped: false })); face.position.z = .16; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.05, .06, 12, 120), M.gold); rim.position.z = -.05; g.add(rim);
  const t = text3d(sh.label || '', .55, M.white, M.purple); t.position.set(0, -2.3, .2); g.add(t); g.position.y = .4;
  return { g, cam: (lt) => [0, .4, 9 - lt * .3], up(lt) { const k = ease.elastic(seg(lt, 0, 1.2)); g.scale.setScalar(Math.max(.01, k)); g.rotation.y = Math.sin(lt * 1.2) * .35; rim.rotation.z = lt; } }; }
/* 📣 end: logo + JOIN */
function mkCta(sh, tex) { const g = new THREE.Group(); const plate = new THREE.Mesh(new RoundedBoxGeometry(2.6, 2.6, .34, 6, .5), M.black); plate.position.y = 1.3; g.add(plate);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: tex || null, transparent: true, toneMapped: false })); face.position.set(0, 1.3, .18); g.add(face);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(1.75, .07, 12, 120), new THREE.MeshBasicMaterial({ color: new THREE.Color(THEME.b).multiplyScalar(2.5) })); glow.position.set(0, 1.3, -.1); g.add(glow);
  const j = text3d(sh.big || 'JOIN KARO', .7, M.gold, M.goldSide, 2.9); j.position.set(0, -1.05, .3); g.add(j);
  return { g, cam: (lt) => [0, .3, 9.8 - lt * .4], up(lt) { const k = ease.back(seg(lt, 0, .8)); plate.rotation.y = face.rotation.y = (1 - k) * Math.PI * 2 + Math.sin(lt * 1.2) * .2; face.position.z = .18;
      face.position.x = plate.position.x; glow.scale.setScalar(1 + Math.sin(lt * 5) * .04); const k2 = ease.elastic(seg(lt, .5, 1.6)); j.scale.setScalar((j.userData.s0 || (j.userData.s0 = j.scale.x)) * Math.max(.01, k2)); } }; }

/* 🧠 v80.1 fact: bada emoji card ghoomta hua aata hai, upar #number, neeche 3D sona heading, chamakte tukde */
function emojiTex(e) { return canvasTex(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '380px "Noto Color Emoji", "Apple Color Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(e || '✨'), w / 2, h / 2 + 24); }); }
function mkFact(sh) { const g = new THREE.Group(), side = (sh.n || 0) % 2 ? 1 : -1;
  const col = new THREE.Color([THEME.a, THEME.b, '#f43f5e', '#22c55e', '#f59e0b'][((sh.n || 1) - 1) % 5]);
  const card = new THREE.Mesh(new RoundedBoxGeometry(2.2, 2.2, .3, 6, .28), new THREE.MeshStandardMaterial({ color: col, metalness: .65, roughness: .26, emissive: col, emissiveIntensity: .3 })); g.add(card);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.85), new THREE.MeshBasicMaterial({ map: emojiTex(sh.emoji), transparent: true, toneMapped: false })); face.position.z = .16; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, .05, 12, 120), M.gold); rim.position.z = -.06; g.add(rim);
  const head = new THREE.Group(); (sh.lines || [sh.head || '']).slice(0, 2).forEach((ln, i) => { const t = text3d(ln, i ? .36 : .46, i ? M.white : M.gold, i ? M.purple : M.goldSide, i ? 2.4 : 2.9); t.position.y = -i * .46; head.add(t); });
  const HY = -1.5; head.position.set(0, HY, .35); g.add(head); g.position.y = 1.15;
  const bits = new THREE.Group(), r = rng(11 + (sh.n || 0)); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.07 + r() * .07), new THREE.MeshBasicMaterial({ color: new THREE.Color([THEME.gold, '#ffffff', THEME.b][i % 3]).multiplyScalar(1.6), toneMapped: false }));
    m.userData = { a: r() * 6.3, rr: 2.1 + r() * 1.3, y: (r() - .5) * 3.2, sp: .3 + r() * .7 }; bits.add(m); } g.add(bits);
  return { g, cam: (lt) => { const k = ease.inOut(seg(lt, 0, sh.d)); return [side * .55 * (1 - k), .55, 9.6 - k * .7]; },
    up(lt) { const k = ease.elastic(seg(lt, 0, 1.1)); card.scale.setScalar(Math.max(.01, k)); face.scale.setScalar(Math.max(.01, k)); rim.scale.setScalar(Math.max(.01, k));
      const ry = (1 - ease.out(seg(lt, 0, .9))) * side * Math.PI * 1.5 + Math.sin(lt * 1.1) * .18; card.rotation.y = face.rotation.y = rim.rotation.y = ry; rim.rotation.z = lt * .8;
      const kh = ease.back(seg(lt, .45, 1.15)); head.position.y = HY - (1 - kh) * 1.4; head.scale.setScalar(Math.max(.01, kh)); head.rotation.y = Math.sin(lt * 1.3) * .1;
      bits.children.forEach((b) => { const u = b.userData, a = u.a + lt * u.sp; b.position.set(Math.cos(a) * u.rr, u.y + Math.sin(lt * 1.5 + u.a) * .25, Math.sin(a) * u.rr * .5); b.rotation.set(lt * 2, lt * 1.3, 0); b.scale.setScalar(ease.out(seg(lt, .2, .9))); }); } }; }

/* ---------- caption overlay (HTML — saaf Hinglish + emoji) ---------- */
function setCap(sh, lt) { const cap = $('cap'), sub = $('sub'), num = $('num');
  const kIn = ease.out(seg(lt, .1, .5)), kOut = seg(lt, sh.d - .3, sh.d);
  cap.innerHTML = fmt(sh.cap || ''); sub.innerHTML = fmt(sh.sub || ''); num.textContent = sh.n ? String(sh.n) : ''; num.style.display = sh.n ? 'grid' : 'none';
  const o = kIn * (1 - kOut); cap.style.opacity = o; cap.style.transform = `translateY(${(1 - kIn) * -30}px) scale(${.92 + .08 * kIn})`;
  const k2 = ease.out(seg(lt, .35, .8)); sub.style.opacity = k2 * (1 - kOut); sub.style.transform = `translateY(${(1 - k2) * 30}px)`; }
const fmt = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>');

/* ---------- load + run ---------- */
let BUILT = [];
async function build() {
  try { const f = await new TTFLoader().loadAsync(S.font || './run/Poppins-Bold.ttf'); FONT = new Font(f); } catch (e) { console.error('font', e); }
  if (S.bg === 'city') CITY = SCR.buildCity(scene, [mirror, tint, rings]);
  if (S.theme && S.theme.deep) { const tn = $('tint'); if (tn) tn.style.background = `radial-gradient(120% 80% at 50% 55%, transparent 25%, ${S.theme.deep} 100%)`; }
  for (const sh of S.shots) { let o; const tex = sh.img ? await loadTex(sh.img) : null;
    if (sh.t === 'title') o = mkTitle(sh); else if (sh.t === 'phone') o = mkPhone(sh, tex); else if (sh.t === 'coins') o = mkCoins(sh); else if (sh.t === 'gift') o = mkGift(sh);
    else if (sh.t === 'wheel') o = mkWheel(sh); else if (sh.t === 'icon') o = mkIcon(sh, tex); else if (sh.t === 'fact') o = mkFact(sh); else if (sh.t === 'screens') o = SCR.mkScreens(sh);
    else o = mkCta(sh, tex || (sh.emoji ? emojiTex(sh.emoji) : null));
    o.sh = sh; o.g.visible = false; scene.add(o.g); BUILT.push(o); }
  $('brand').textContent = S.brand != null ? S.brand : '@ASBFreeCodesBot'; if (S.tag != null) $('logoTag').textContent = S.tag;
  window.__ready = true; }
let TT = 0;
window.__recordFrame = (t) => { TT = t; };
function frame(now) { if (!window.__recording) TT = (now / 1000) % (TOTAL || 1);
  const t = clamp(TT, 0, TOTAL - 1e-4); let cur = BUILT[0];
  for (const o of BUILT) { const on = t >= o.sh.t0 && t < o.sh.t0 + o.sh.d; o.g.visible = on; if (on) cur = o; }
  if (CITY) CITY.up(t);
  if (cur) { const lt = t - cur.sh.t0; cur.up(lt); const c = cur.cam(lt); camera.position.set(c[0], c[1], c[2]); const L = cur.look ? cur.look(lt) : [0, c[1] * .4, 0]; camera.lookAt(L[0], L[1], L[2]);
    /* cut par jhatka: halka zoom + safed chamak */
    const kc = seg(lt, 0, .28); camera.fov = 38 + (1 - ease.out(kc)) * 10; camera.updateProjectionMatrix(); $('flash').style.opacity = String((1 - kc) * (cur.sh.t0 > 0 ? .5 : 0));
    setCap(cur.sh, lt); }
  rings.children.forEach((r, i) => { r.rotation.z = t * (.12 + i * .05) + r.userData.ph; r.rotation.x = Math.sin(t * .3 + i) * .25; });
  const p = dust.geometry.attributes.position.array, b = dust.userData.base; for (let i = 0; i < p.length; i += 3) { p[i + 1] = b[i + 1] + ((t * .25 * (dust.userData.s[i / 3] + .3)) % 6); p[i] = b[i] + Math.sin(t * .5 + i) * .2; } dust.geometry.attributes.position.needsUpdate = true;
  rimA.intensity = 50 + Math.sin(t * 2) * 15; rimB.intensity = 45 + Math.cos(t * 1.7) * 12;
  $('bar').style.width = (t / TOTAL * 100).toFixed(2) + '%';
  if (window.__bfxFrame) try { window.__bfxFrame(t, TOTAL); } catch (e) {}      /* v109: ASB brand layer (run/brand_fx.js) — 3D text, sikka intro, kirne */
  composer.render(); requestAnimationFrame(frame); }
build().then(() => requestAnimationFrame(frame));
