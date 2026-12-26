/* Copyright by - @asbhaibsr · Antariksh Jung v84: jahaaz, dushman, boss aur antariksh ki asli jaisi detail (sirf dikhawat — khel ke niyam wahi). */
import {
    AdditiveBlending, BackSide, DirectionalLight, HemisphereLight, BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
    Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Points, PointsMaterial, RepeatWrapping, Scene, Shape, ShaderMaterial,
    SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector2, Vector3, PMREMGenerator, PlaneGeometry
} from 'three';

export const LITE = (() => { try { if (/[?&]lite=1/.test(location.search) || localStorage.getItem('asb_lite') === '1') return true; const dm = navigator.deviceMemory || 4, hc = navigator.hardwareConcurrency || 4; return dm <= 2 || (hc <= 4 && /Android [5-9]\b/.test(navigator.userAgent)); } catch (e) { return false; } })();
const T = {};
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true, rx = 1, ry = 1) { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }
function rnd(a, b) { return a + Math.random() * (b - a); }

/* jahaaz ki chadar: panel lines, rivet, patti, ghisaav */
export function hullTex(base, accent) {
    const k = base + '|' + accent; if (T[k]) return T[k];
    const W = 256, [c, x] = cvs(W, W); x.fillStyle = base; x.fillRect(0, 0, W, W);
    const im = x.getImageData(0, 0, W, W), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0);
    for (let i = 0; i < 26; i++) { const px = rnd(0, W), py = rnd(0, W), w = rnd(18, 70), h = rnd(14, 60); x.fillStyle = 'rgba(255,255,255,' + rnd(.02, .07) + ')'; x.fillRect(px, py, w, h); x.strokeStyle = 'rgba(0,0,0,.38)'; x.lineWidth = 1.2; x.strokeRect(px + .5, py + .5, w, h); }
    x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 1.5; for (let g = 0; g <= W; g += 64) { x.beginPath(); x.moveTo(g, 0); x.lineTo(g, W); x.stroke(); x.beginPath(); x.moveTo(0, g); x.lineTo(W, g); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.35)'; for (let g = 8; g < W; g += 16) for (const r of [4, 60, 124, 188, 252]) { x.fillRect(g, r, 1.6, 1.6); x.fillRect(r, g, 1.6, 1.6); }
    x.fillStyle = accent; x.fillRect(0, 98, W, 10); x.fillRect(0, 112, W, 4); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < W; i += 20) x.fillRect(i, 98, 10, 10);
    for (let i = 0; i < 7; i++) { const px = rnd(0, W), py = rnd(0, W), r = rnd(10, 34), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(20,16,12,.22)'); g.addColorStop(1, 'rgba(20,16,12,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    return (T[k] = tex(c));
}
export function glowTex() {
    if (T.glow) return T.glow; const [c, x] = cvs(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (T.glow = tex(c));
}
const SPR = {};
function glowMat(col, op = 1) { const k = col + ':' + op; return SPR[k] || (SPR[k] = new SpriteMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, depthWrite: false, blending: AdditiveBlending })); }
export function glowSprite(col, s, op) { const sp = new Sprite(glowMat(col, op)); sp.scale.set(s, s, 1); return sp; }

/* chalti hui aag (engine) — har frame halka jhilmil */
function flame(col, len, r) {
    const g = new ConeGeometry(r, len, 12, 1, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, -len / 2);
    const m = new MeshBasicMaterial({ color: col, transparent: true, opacity: .75, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
    const f = new Mesh(g, m); const t0 = Math.random() * 10; f.onBeforeRender = function () { const t = performance.now() / 1000 + t0; const k = .85 + Math.sin(t * 40) * .08 + Math.sin(t * 23) * .07; f.scale.set(1, 1, k); m.opacity = .55 + .25 * k; };
    return f;
}
function blink(mesh, speed, phase) { const m = mesh.material; mesh.onBeforeRender = function () { const t = performance.now() / 1000; m.emissiveIntensity = Math.sin(t * speed + phase) > .6 ? 3 : .25; }; return mesh; }

function wingShape(span, root, tip, sweep) { const s = new Shape(); s.moveTo(0, root / 2); s.lineTo(span, root / 2 - sweep); s.lineTo(span, root / 2 - sweep - tip); s.lineTo(0, -root / 2); s.lineTo(0, root / 2); return s; }
function wingGeo(span, root, tip, sweep, th) { const g = new ExtrudeGeometry(wingShape(span, root, tip, sweep), { depth: th, bevelEnabled: true, bevelThickness: th * .35, bevelSize: th * .5, bevelSegments: 1 }); g.rotateX(Math.PI / 2); g.translate(0, th / 2, 0); return g; }

/* 🚀 khiladi ka jahaaz — nok +z ki taraf */
export function playerShip() {
    const G = new Group(), ht = hullTex('#cfd8e3', '#2f7dff'), ht2 = hullTex('#3a4458', '#ffb020');
    const skin = new MeshStandardMaterial({ map: ht, metalness: .75, roughness: .32 }), dark = new MeshStandardMaterial({ map: ht2, metalness: .7, roughness: .45 });
    const glass = new MeshStandardMaterial({ color: 0x0b1e3a, metalness: 1, roughness: .05, emissive: 0x0a2a55, emissiveIntensity: .6 });
    const prof = [[0, -1.25], [.3, -1.2], [.42, -.9], [.45, -.2], [.38, .4], [.24, .95], [.08, 1.3], [0, 1.38]].map(p => new Vector2(p[0], p[1]));
    const fg = new LatheGeometry(prof, 18); fg.rotateX(Math.PI / 2); fg.scale(1, .62, 1); const fus = new Mesh(fg, skin); G.add(fus);
    const cg = new SphereGeometry(.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2); cg.scale(1, .75, 2.1); const can = new Mesh(cg, glass); can.position.set(0, .2, .28); G.add(can);
    const cf = new Mesh(new TorusGeometry(.3, .03, 6, 24, Math.PI), dark); cf.scale.set(1, .75, 1); cf.rotation.y = Math.PI / 2; cf.position.set(0, .2, .28); G.add(cf);
    for (const s of [-1, 1]) {
        const w = new Mesh(wingGeo(1.15, 1.1, .32, .72, .07), skin); w.scale.x = s; w.position.set(s * .32, -.04, -.15); G.add(w);
        const tipL = new Mesh(new SphereGeometry(.05, 8, 6), new MeshStandardMaterial({ color: s < 0 ? 0xff3344 : 0x33ff88, emissive: s < 0 ? 0xff2233 : 0x22ff77, emissiveIntensity: 1 })); tipL.position.set(s * 1.46, 0, -.78); G.add(blink(tipL, 5, s));
        const pod = new Mesh(new CylinderGeometry(.06, .08, .9, 8), dark); pod.rotation.x = Math.PI / 2; pod.position.set(s * .95, -.06, -.1); G.add(pod);
        const fin = new Mesh(wingGeo(.42, .55, .18, .32, .05), dark); fin.rotation.z = s * -Math.PI / 2.6; fin.scale.x = s; fin.position.set(s * .2, .18, -.85); G.add(fin);
        const noz = new Mesh(new CylinderGeometry(.16, .2, .36, 14, 1, true), dark); noz.rotation.x = Math.PI / 2; noz.position.set(s * .2, -.02, -1.28); G.add(noz);
        const core = new Mesh(new CylinderGeometry(.13, .13, .05, 14), new MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x4cc9ff, emissiveIntensity: 2.2 })); core.rotation.x = Math.PI / 2; core.position.set(s * .2, -.02, -1.38); G.add(core);
        const fl = flame(0x5ad7ff, 1.1, .14); fl.position.set(s * .2, -.02, -1.42); G.add(fl);
        const gs = glowSprite(0x58c8ff, 1.3, .9); gs.position.set(s * .2, -.02, -1.55); G.add(gs);
    }
    G.scale.setScalar(.9);
    /* v85: mudte waqt jahaaz jhukta hai (asli plane jaisa) */
    const wp = new Vector3(), lp = new Vector3(), dv = new Vector3(); let has = false;
    fus.onBeforeRender = function () { G.getWorldPosition(wp); if (has) { dv.subVectors(wp, lp); if (G.parent) { const q = G.parent.getWorldQuaternion(new G.quaternion.constructor()).invert(); dv.applyQuaternion(q); }
        const tgt = Math.max(-.65, Math.min(.65, -dv.x * 14)), tp = Math.max(-.25, Math.min(.25, dv.z * 6)); G.rotation.z += (tgt - G.rotation.z) * .12; G.rotation.x += (tp - G.rotation.x) * .1; } lp.copy(wp); has = true; };
    return G;
}

/* 👾 dushman — kaante wala jahaaz, laal aankh */
export function enemyParts() {
    const ht = hullTex('#5a1a22', '#ff5a3c');
    const skin = new MeshStandardMaterial({ map: ht, metalness: .65, roughness: .38, emissive: 0x2a0606, emissiveIntensity: .6 });
    const dark = new MeshStandardMaterial({ color: 0x1c1d24, metalness: .8, roughness: .35 });
    const eye = new MeshStandardMaterial({ color: 0xff5040, emissive: 0xff2a10, emissiveIntensity: 2.4 });
    const out = [];
    const bg = new SphereGeometry(.55, 16, 12); bg.scale(1, .55, 1.7); out.push([new Mesh(bg, skin), [0, .2, 0]]);
    const ey = new SphereGeometry(.2, 12, 8); ey.scale(1.3, .6, 1); out.push([new Mesh(ey, eye), [0, .33, .55]]);
    for (const s of [-1, 1]) {
        const w = new Mesh(wingGeo(1.25, .9, .2, -.45, .06), skin.clone()); w.scale.x = s; w.position.set(s * .35, .12, -.2); w.rotation.z = s * .18; out.push([w, null]);
        const pr = new ConeGeometry(.09, .9, 6); pr.rotateX(Math.PI / 2); out.push([new Mesh(pr, dark.clone()), [s * .32, .16, .95]]);
        const tl = new Mesh(new SphereGeometry(.05, 6, 6), new MeshStandardMaterial({ color: 0xffaa33, emissive: 0xff7a00, emissiveIntensity: 1 })); out.push([blink(tl, 6, s * 2), [s * 1.5, .2, -.58]]);
    }
    const ng = new CylinderGeometry(.22, .3, .5, 12, 1, true); ng.rotateX(Math.PI / 2); out.push([new Mesh(ng, dark.clone()), [0, .18, -.95]]);
    const fl = flame(0xff7a2a, .9, .16); out.push([fl, [0, .18, -1.18], true]);
    return out;
}

/* 👹 boss ke upar chhoti cheezein (greebles), chamakti patti */
export function bossDetail(size) {
    const out = [], w = size.width, h = size.height, dpt = size.depth;
    const dark = new MeshStandardMaterial({ map: hullTex('#2b2f3a', '#ff3b30'), metalness: .8, roughness: .35 });
    const glow = new MeshStandardMaterial({ color: 0xff4a3a, emissive: 0xff2a1a, emissiveIntensity: 2 });
    const n = LITE ? 8 : 18;
    for (let i = 0; i < n; i++) { const bw = rnd(.08, .22) * w, bh = rnd(.08, .3) * h, bd = rnd(.06, .2) * dpt; const m = new Mesh(new BoxGeometry(bw, bh, bd), dark.clone()); out.push([m, [rnd(-.42, .42) * w, h / 2 + bh / 2, rnd(-.42, .42) * dpt]]); }
    for (const s of [-1, 1]) { const st = new Mesh(new BoxGeometry(.04 * w, .06 * h, dpt * .92), glow.clone()); out.push([st, [s * w * .52, 0, 0]]); }
    const fr = new Mesh(new BoxGeometry(w * .7, h * .1, .04 * dpt), glow.clone()); out.push([fr, [0, h * .2, dpt * .51]]);
    return out;
}

/* 🌌 antariksh: grah, chattanein, nebula, gol taare, chamak (env) */
export function space(scene, renderer) {
    const deco = new Group(); deco.name = 'asb-space84'; scene.add(deco);
    scene.traverse(o => { if (o.type === 'GridHelper') o.visible = false; });
    const rim = new DirectionalLight(0x7fc0ff, 1.3); rim.position.set(-6, 7, -14); const hemi = new HemisphereLight(0x8ab4ff, 0x1a1030, .55); deco.add(rim, hemi);
    /* deck: dhaatu ki plate + hazard patti + chalti batti */
    const [c, x] = cvs(256, 384); x.fillStyle = '#1b2130'; x.fillRect(0, 0, 256, 384);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) { const v = rnd(-8, 8); x.fillStyle = 'rgb(' + (40 + v | 0) + ',' + (46 + v | 0) + ',' + (60 + v | 0) + ')'; x.fillRect(q * 64 + 2, r * 64 + 2, 60, 60); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(q * 64 + 2, r * 64 + 2, 60, 3); }
    for (let i = 0; i < 1600; i++) { x.fillStyle = 'rgba(0,0,0,' + rnd(.05, .2) + ')'; x.fillRect(Math.random() * 256, Math.random() * 384, 2, 2); }
    for (const sx of [0, 236]) for (let y = 0; y < 384; y += 24) { x.fillStyle = '#f2b51c'; x.fillRect(sx, y, 20, 12); x.fillStyle = '#121418'; x.fillRect(sx, y + 12, 20, 12); }
    const deckT = tex(c);
    const [c2, x2] = cvs(32, 256); x2.fillStyle = '#000'; x2.fillRect(0, 0, 32, 256); for (let y = 8; y < 256; y += 64) { x2.fillStyle = '#ffffff'; x2.fillRect(8, y, 16, 34); }
    const dashT = tex(c2, false);
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.parameters) return; const p = o.geometry.parameters;
        if (p.width === 8 && p.height === 12) { o.material = new MeshStandardMaterial({ map: deckT, metalness: .65, roughness: .45, transparent: true, opacity: .96 }); o.receiveShadow = false; }
        if (p.width === .3 && p.height === 8) { o.material = new MeshBasicMaterial({ color: 0x7cd7ff, alphaMap: dashT, transparent: true, blending: AdditiveBlending, depthWrite: false }); o.scale.x = 1.4; } });
    /* gol taare (pehle chaukor dikhte the) */
    const st = scene.getObjectByName('asb-stars'); if (st) { st.material.map = glowTex(); st.material.size = .75; st.material.needsUpdate = true; }
    const pts = [], col = []; const tint = [new Color(0xffffff), new Color(0xa8c8ff), new Color(0xffd7a8), new Color(0xc7b2ff)];
    for (let i = 0; i < (LITE ? 500 : 1400); i++) { pts.push(rnd(-220, 220), rnd(-150, -30), rnd(-260, 120)); const t2 = tint[i % 4]; col.push(t2.r, t2.g, t2.b); }
    const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(pts, 3)); sg.setAttribute('color', new Float32BufferAttribute(col, 3));
    deco.add(new Points(sg, new PointsMaterial({ size: 1.6, map: glowTex(), vertexColors: true, transparent: true, opacity: .85, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true })));
    /* nebula ke baadal */
    const [nc, nx] = cvs(256, 256); for (let i = 0; i < 26; i++) { const px = rnd(40, 216), py = rnd(40, 216), r = rnd(30, 90), g = nx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); nx.fillStyle = g; nx.fillRect(0, 0, 256, 256); }
    const nT = tex(nc); [[0x7b3cff, -110, -150, -210, 200], [0x1fa3ff, 110, -140, -180, 170], [0xff3fa0, 20, -170, -280, 260]].forEach(n => { const sp = new Sprite(new SpriteMaterial({ map: nT, color: n[0], transparent: true, opacity: .3, depthWrite: false, blending: AdditiveBlending })); sp.position.set(n[1], n[2], n[3]); sp.scale.set(n[4], n[4], 1); deco.add(sp); });
    /* grah + vayumandal ki chamak */
    const [pc, px_] = cvs(512, 256); const pg = px_.createLinearGradient(0, 0, 0, 256); pg.addColorStop(0, '#2d4f8f'); pg.addColorStop(.5, '#3f78b8'); pg.addColorStop(1, '#1d335f'); px_.fillStyle = pg; px_.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 60; i++) { px_.fillStyle = 'rgba(' + (Math.random() < .5 ? '230,240,255' : '20,40,80') + ',' + rnd(.05, .2) + ')'; px_.fillRect(0, rnd(0, 256), 512, rnd(2, 12)); }
    for (let i = 0; i < 40; i++) { px_.fillStyle = 'rgba(255,255,255,' + rnd(.05, .18) + ')'; px_.beginPath(); px_.ellipse(rnd(0, 512), rnd(0, 256), rnd(10, 60), rnd(3, 10), 0, 0, 7); px_.fill(); }
    const planet = new Mesh(new SphereGeometry(48, 48, 32), new MeshStandardMaterial({ map: tex(pc), roughness: .9, metalness: 0, emissive: 0x0a1630, emissiveIntensity: .25 })); planet.position.set(-105, -150, -230); deco.add(planet);
    const atm = new Mesh(new SphereGeometry(52, 48, 32), new ShaderMaterial({ side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-abs(dot(n,v)),3.); gl_FragColor=vec4(vec3(.3,.6,1.)*f*.75,f*.6); }' })); atm.position.copy(planet.position); deco.add(atm);
    const moon = new Mesh(new IcosahedronGeometry(7, 3), new MeshStandardMaterial({ color: 0x9a9aa6, roughness: 1, flatShading: true })); moon.position.set(95, -120, -260); deco.add(moon);
    /* chattanein (asteroid) — neeche dheere tairti */
    const rocks = []; const rm = new MeshStandardMaterial({ color: 0x6d6258, roughness: .95, metalness: .05, flatShading: true });
    for (let i = 0; i < (LITE ? 10 : 24); i++) { const g = new IcosahedronGeometry(rnd(.6, 2.2), 1), p = g.attributes.position, v = new Vector3(); for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); v.multiplyScalar(rnd(.78, 1.18)); p.setXYZ(j, v.x, v.y, v.z); } g.computeVertexNormals();
        const r = new Mesh(g, rm); r.position.set((Math.random() < .5 ? -1 : 1) * rnd(7, 34), rnd(-16, -5), rnd(-70, 20)); r.userData.sp = rnd(1.5, 4); r.userData.rv = new Vector3(rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5)); deco.add(r); rocks.push(r); }
    /* roshni: peeche se neeli rim, upar se garam */
    try { const env = new Scene(); const sky = new Mesh(new SphereGeometry(40, 24, 12), new MeshBasicMaterial({ color: 0x0b1430, side: BackSide })); env.add(sky);
        [[0x6fb6ff, -20, 18, -10, 30, 10], [0xffc27a, 22, 25, 18, 20, 10], [0xc59bff, 0, -20, 20, 40, 8]].forEach(l => { const q = new Mesh(new PlaneGeometry(l[4], l[5]), new MeshBasicMaterial({ color: l[0], side: DoubleSide })); q.position.set(l[1], l[2], l[3]); q.lookAt(0, 0, 0); env.add(q); });
        const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = 1; pm.dispose(); } catch (e) {}
    let last = performance.now();
    return function tick() { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
        planet.rotation.y += dt * .01; moon.rotation.y += dt * .05;
        for (const r of rocks) { r.position.z += dt * r.userData.sp; r.rotation.x += dt * r.userData.rv.x; r.rotation.y += dt * r.userData.rv.y; if (r.position.z > 24) { r.position.z = -75; r.position.x = (Math.random() < .5 ? -1 : 1) * rnd(7, 34); } } };
}
