/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { GUN_FLASH, gunPalette } from './gunArt.js';
const HOLD_POS = new THREE.Vector3(0.25, -0.22, -0.6);
const HOLD_ROT = new THREE.Euler(0.06, 0.12, 0.02);
const BORE_Y = 0.055;
const GRIP_LEAN = -0.25;
function box(w, h, d, m) {
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
}
function tube(rt, rb, h, m, seg = 8) {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    g.rotation.x = Math.PI / 2;
    return g;
}
function spike(r, h, m, seg = 5) {
    const g = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
    g.rotation.x = -Math.PI / 2;
    return g;
}
function bore(r, m) {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.004, 8), m);
    g.rotation.x = Math.PI / 2;
    return g;
}
function buildHand(p, side) {
    const hand = new THREE.Group();
    const inner = new THREE.Group();
    inner.scale.x = side;
    hand.add(inner);
    const palm = box(0.04, 0.095, 0.075, p.glove);
    palm.position.set(0.04, -0.03, -0.004);
    inner.add(palm);
    for(let i = 0; i < 4; i++){
        const y = 0.012 - i * 0.022;
        const f = box(0.078, 0.019, 0.024, p.glove);
        f.position.set(0.004, y, -0.046 + i * 0.002);
        inner.add(f);
        const tip = box(0.022, 0.019, 0.034, p.glove);
        tip.position.set(-0.04, y, -0.024 + i * 0.002);
        inner.add(tip);
    }
    const thumb = box(0.022, 0.062, 0.024, p.glove);
    thumb.position.set(-0.034, 0.024, -0.014);
    thumb.rotation.x = -1.25;
    inner.add(thumb);
    const wrist = new THREE.Group();
    wrist.position.set(0.04, -0.075, 0.05);
    wrist.rotation.set(0.6, 0.25, 0);
    const cuff = box(0.085, 0.09, 0.11, p.gauntlet);
    cuff.position.set(0, 0, 0.05);
    wrist.add(cuff);
    const arm = tube(0.04, 0.045, 0.3, p.glove, 6);
    arm.position.set(0, 0, 0.24);
    wrist.add(arm);
    inner.add(wrist);
    return hand;
}
function gripHand(p) {
    return buildHand(p, 1);
}
function forendHand(p) {
    const h = buildHand(p, -1);
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0));
    h.quaternion.setFromRotationMatrix(m);
    return h;
}
function gripFrame(p, w, h, d) {
    const frame = new THREE.Group();
    frame.rotation.x = GRIP_LEAN;
    const core = box(w, h, d, p.iron);
    core.position.set(0, -h / 2 + 0.005, 0);
    frame.add(core);
    for (const s of [
        -1,
        1
    ]){
        const panel = box(0.006, h * 0.72, d * 0.8, p.grip);
        panel.position.set(s * (w / 2 + 0.002), -h / 2 - 0.006, 0.002);
        frame.add(panel);
    }
    return frame;
}
function triggerGuard(p, zFront, zBack, yTop) {
    const g = new THREE.Group();
    const len = zBack - zFront;
    const bar = box(0.012, 0.008, len, p.iron);
    bar.position.set(0, yTop - 0.04, (zFront + zBack) / 2);
    g.add(bar);
    const front = box(0.012, 0.044, 0.008, p.iron);
    front.position.set(0, yTop - 0.02, zFront);
    g.add(front);
    const trigger = box(0.008, 0.026, 0.007, p.iron);
    trigger.position.set(0, yTop - 0.02, zBack - 0.02);
    trigger.rotation.x = 0.35;
    g.add(trigger);
    return g;
}
function baseGroup() {
    const group = new THREE.Group();
    const holder = new THREE.Group();
    holder.position.copy(HOLD_POS);
    holder.rotation.copy(HOLD_ROT);
    group.add(holder);
    return {
        group,
        holder
    };
}
function stdUpdate(holder, extra) {
    return (dt, s)=>{
        const bob = s.moving * Math.sin(s.time * 9.2) * 0.012;
        const bobY = s.moving * Math.abs(Math.cos(s.time * 9.2)) * 0.014;
        const kick = s.recoil * s.recoil;
        holder.position.set(HOLD_POS.x + bob, HOLD_POS.y + bobY + kick * 0.03, HOLD_POS.z + kick * 0.09);
        holder.rotation.set(HOLD_ROT.x + kick * 0.16, HOLD_ROT.y - bob * 0.6, HOLD_ROT.z);
        if (extra) extra(dt, s);
    };
}
function buildPistol(p, hands) {
    const gun = new THREE.Group();
    const grip = gripFrame(p, 0.04, 0.13, 0.055);
    gun.add(grip);
    const frame = box(0.046, 0.04, 0.2, p.iron);
    frame.position.set(0, 0.012, -0.075);
    gun.add(frame);
    gun.add(triggerGuard(p, -0.105, -0.02, 0.0));
    const slide = new THREE.Group();
    const body = box(0.05, 0.046, 0.26, p.steel);
    body.position.set(0, BORE_Y, -0.1);
    slide.add(body);
    const crown = tube(0.025, 0.025, 0.24, p.steel, 8);
    crown.scale.y = 0.55;
    crown.position.set(0, BORE_Y + 0.022, -0.09);
    slide.add(crown);
    const rearSight = box(0.03, 0.012, 0.014, p.iron);
    rearSight.position.set(0, BORE_Y + 0.04, 0.02);
    slide.add(rearSight);
    const frontSight = box(0.012, 0.014, 0.012, p.iron);
    frontSight.position.set(0, BORE_Y + 0.04, -0.215);
    slide.add(frontSight);
    const bead = box(0.006, 0.006, 0.004, p.hot(GUN_FLASH[0]));
    bead.position.set(0, BORE_Y + 0.042, -0.208);
    slide.add(bead);
    gun.add(slide);
    const barrel = tube(0.015, 0.015, 0.06, p.iron, 8);
    barrel.position.set(0, BORE_Y, -0.245);
    gun.add(barrel);
    const hole = bore(0.011, p.hot(0x050506));
    hole.position.set(0, BORE_Y, -0.276);
    gun.add(hole);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, BORE_Y, -0.28);
    gun.add(muzzle);
    if (hands) grip.add(gripHand(p));
    return {
        gun,
        muzzle,
        animate: (_dt, s)=>{
            slide.position.z = s.recoil * 0.05;
        }
    };
}
function buildShotgun(p, hands) {
    const gun = new THREE.Group();
    const boreY = BORE_Y + 0.02;
    const grip = gripFrame(p, 0.044, 0.12, 0.06);
    gun.add(grip);
    const receiver = box(0.12, 0.085, 0.22, p.iron);
    receiver.position.set(0, 0.035, -0.01);
    gun.add(receiver);
    const strap = box(0.124, 0.018, 0.22, p.steel);
    strap.position.set(0, 0.085, -0.01);
    gun.add(strap);
    gun.add(triggerGuard(p, -0.1, -0.03, 0.0));
    const stock = box(0.06, 0.07, 0.22, p.grip);
    stock.position.set(0, 0.02, 0.2);
    stock.rotation.x = 0.16;
    gun.add(stock);
    for (const s of [
        -1,
        1
    ]){
        const barrel = tube(0.026, 0.028, 0.5, p.steel, 8);
        barrel.position.set(0.031 * s, boreY, -0.36);
        gun.add(barrel);
    }
    const rib = box(0.018, 0.02, 0.46, p.iron);
    rib.position.set(0, boreY + 0.022, -0.34);
    gun.add(rib);
    const jaw = box(0.13, 0.085, 0.06, p.steel);
    jaw.position.set(0, boreY, -0.6);
    gun.add(jaw);
    for (const s of [
        -1,
        1
    ]){
        const hole = bore(0.02, p.hot(0x050506));
        hole.position.set(0.031 * s, boreY, -0.632);
        gun.add(hole);
    }
    for (const [x, y] of [
        [
            -0.05,
            0.036
        ],
        [
            0,
            0.04
        ],
        [
            0.05,
            0.036
        ],
        [
            -0.035,
            -0.036
        ],
        [
            0.035,
            -0.036
        ]
    ]){
        const tooth = spike(0.012, 0.055, p.iron, 5);
        tooth.position.set(x, boreY + y, -0.645);
        gun.add(tooth);
    }
    const pump = new THREE.Group();
    const forend = box(0.1, 0.06, 0.17, p.grip);
    forend.position.set(0, boreY - 0.055, -0.3);
    pump.add(forend);
    gun.add(pump);
    const saddle = box(0.008, 0.05, 0.14, p.steel);
    saddle.position.set(-0.064, 0.035, -0.02);
    gun.add(saddle);
    for(let i = 0; i < 3; i++){
        const hull = tube(0.011, 0.011, 0.05, p.grip, 6);
        hull.position.set(-0.076, 0.035, -0.06 + i * 0.04);
        gun.add(hull);
        const head = tube(0.012, 0.012, 0.012, p.hot(GUN_FLASH[1]), 6);
        head.position.set(-0.076, 0.035, -0.06 + i * 0.04 + 0.03);
        gun.add(head);
    }
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, boreY, -0.66);
    gun.add(muzzle);
    if (hands) {
        grip.add(gripHand(p));
        const support = forendHand(p);
        support.position.set(0, boreY - 0.085, -0.3);
        pump.add(support);
    }
    return {
        gun,
        muzzle,
        animate: (_dt, s)=>{
            pump.position.z = s.recoil * 0.1;
        }
    };
}
function buildChaingun(p, hands) {
    const gun = new THREE.Group();
    const body = box(0.11, 0.1, 0.22, p.iron);
    body.position.set(0, 0, -0.05);
    gun.add(body);
    const barrelCluster = new THREE.Group();
    barrelCluster.position.set(0, 0.02, -0.16);
    for(let i = 0; i < 6; i++){
        const a = Math.PI * 2 / 6 * i;
        const b = tube(0.014, 0.014, 0.4, p.steel, 8);
        b.position.set(Math.cos(a) * 0.032, Math.sin(a) * 0.032, -0.14);
        barrelCluster.add(b);
    }
    const shroud = tube(0.055, 0.055, 0.1, p.iron, 12);
    shroud.position.set(0, 0.02, 0.04);
    gun.add(shroud);
    gun.add(barrelCluster);
    const ammoBox = box(0.09, 0.09, 0.1, p.steel);
    ammoBox.position.set(-0.09, -0.04, -0.02);
    gun.add(ammoBox);
    const feed = box(0.03, 0.02, 0.16, p.iron);
    feed.position.set(-0.05, 0.02, -0.06);
    gun.add(feed);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0.02, -0.44);
    gun.add(muzzle);
    if (hands) {
        const h = gripHand(p);
        h.position.set(0, -0.06, 0.08);
        gun.add(h);
        const f = forendHand(p);
        f.position.set(-0.08, -0.06, -0.04);
        gun.add(f);
    }
    let spin = 0;
    let spinVel = 0;
    return {
        gun,
        muzzle,
        animate: (dt, s)=>{
            const target = s.firing ? 26 : 0;
            spinVel += (target - spinVel) * Math.min(1, dt * (s.firing ? 6 : 2.2));
            spin += spinVel * dt;
            barrelCluster.rotation.z = spin;
        }
    };
}
function buildSpiker(p, hands) {
    const gun = new THREE.Group();
    const body = box(0.09, 0.09, 0.3, p.steel);
    body.position.set(0, 0.01, -0.1);
    gun.add(body);
    const magazine = box(0.05, 0.16, 0.07, p.iron);
    magazine.position.set(0, -0.1, -0.02);
    magazine.rotation.x = -0.12;
    gun.add(magazine);
    for(let i = 0; i < 4; i++){
        const nail = box(0.008, 0.008, 0.09, p.steel);
        nail.position.set(-0.02 + i * 0.013, 0.065, -0.02);
        gun.add(nail);
    }
    const muzzleBlock = box(0.06, 0.06, 0.08, p.iron);
    muzzleBlock.position.set(0, 0.01, -0.28);
    gun.add(muzzleBlock);
    const tip = tube(0.012, 0.02, 0.1, p.steel, 6);
    tip.position.set(0, 0.01, -0.36);
    gun.add(tip);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), p.hot(GUN_FLASH[3]));
    coil.position.set(0, 0.01, -0.24);
    gun.add(coil);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0.01, -0.42);
    gun.add(muzzle);
    if (hands) {
        const h = gripHand(p);
        h.position.set(0, -0.06, 0.06);
        gun.add(h);
        const f = forendHand(p);
        f.position.set(0, -0.05, -0.2);
        gun.add(f);
    }
    return {
        gun,
        muzzle
    };
}
function buildBile(p, hands) {
    const gun = new THREE.Group();
    const body = tube(0.075, 0.08, 0.42, p.steel, 14);
    body.position.set(0, 0.03, -0.16);
    gun.add(body);
    const mouth = tube(0.085, 0.075, 0.05, p.iron, 14);
    mouth.position.set(0, 0.03, -0.38);
    gun.add(mouth);
    const drum = tube(0.09, 0.09, 0.09, p.iron, 12);
    drum.rotation.x = 0;
    drum.position.set(0, -0.03, -0.1);
    gun.add(drum);
    const grip = box(0.05, 0.12, 0.06, p.iron);
    grip.position.set(0, -0.11, 0.05);
    grip.rotation.x = 0.3;
    gun.add(grip);
    const goo = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 12), p.hot(GUN_FLASH[4]));
    goo.rotation.y = Math.PI / 2;
    goo.position.set(0, 0.06, -0.16);
    gun.add(goo);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0.03, -0.42);
    gun.add(muzzle);
    if (hands) {
        const h = gripHand(p);
        h.position.set(0, -0.08, 0.07);
        gun.add(h);
    }
    return {
        gun,
        muzzle,
        animate: (_dt, s)=>{
            drum.rotation.z = s.recoil * 1.2;
        }
    };
}
function buildSunlance(p, hands) {
    const gun = new THREE.Group();
    const body = box(0.075, 0.085, 0.28, p.steel);
    body.position.set(0, BORE_Y, -0.07);
    gun.add(body);
    const shroud = box(0.095, 0.045, 0.2, p.iron);
    shroud.position.set(0, BORE_Y + 0.055, -0.06);
    gun.add(shroud);
    const barrel = tube(0.022, 0.026, 0.36, p.iron, 10);
    barrel.position.set(0, BORE_Y, -0.38);
    gun.add(barrel);
    const rings = [];
    for(let i = 0; i < 3; i++){
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 14), p.hot(GUN_FLASH[5]));
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0, BORE_Y, -0.28 - i * 0.11);
        gun.add(ring);
        rings.push(ring);
    }
    const scope = tube(0.02, 0.02, 0.14, p.iron, 8);
    scope.position.set(0, BORE_Y + 0.09, -0.06);
    gun.add(scope);
    const grip = box(0.045, 0.12, 0.06, p.iron);
    grip.position.set(0, -0.06, 0.08);
    grip.rotation.x = 0.28;
    gun.add(grip);
    const cell = box(0.05, 0.06, 0.1, p.iron);
    cell.position.set(0, BORE_Y - 0.07, 0.0);
    gun.add(cell);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, BORE_Y, -0.56);
    gun.add(muzzle);
    if (hands) {
        const h = gripHand(p);
        h.position.set(0, -0.02, 0.1);
        gun.add(h);
        const f = forendHand(p);
        f.position.set(0, BORE_Y - 0.045, -0.2);
        gun.add(f);
    }
    return {
        gun,
        muzzle,
        animate: (_dt, s)=>{
            rings.forEach((r, i)=>{
                const k = 0.7 + 0.3 * Math.sin(s.time * 6 - i) + s.recoil;
                r.material.color.setRGB(0.62 * k, 0.96 * k, Math.min(1, k));
            });
        }
    };
}
function buildSeventh(p, hands) {
    const gun = new THREE.Group();
    const body = box(0.14, 0.12, 0.34, p.steel);
    body.position.set(0, 0.02, -0.12);
    gun.add(body);
    const barrel = tube(0.06, 0.075, 0.3, p.iron, 12);
    barrel.position.set(0, 0.03, -0.4);
    gun.add(barrel);
    const crown = tube(0.085, 0.06, 0.06, p.steel, 12);
    crown.position.set(0, 0.03, -0.56);
    gun.add(crown);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), p.hot(0x1a0330));
    core.position.set(0, 0.06, -0.05);
    gun.add(core);
    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({
        color: 0x9a3bff,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
    }));
    coreGlow.position.copy(core.position);
    gun.add(coreGlow);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 16), p.iron);
    cage.rotation.y = Math.PI / 2;
    cage.position.copy(core.position);
    gun.add(cage);
    for (const s of [
        -1,
        1
    ]){
        const fin = box(0.02, 0.09, 0.16, p.steel);
        fin.position.set(0.075 * s, 0.05, -0.2);
        fin.rotation.z = 0.25 * s;
        gun.add(fin);
    }
    const grip = box(0.05, 0.13, 0.06, p.iron);
    grip.position.set(0, -0.12, 0.1);
    grip.rotation.x = 0.3;
    gun.add(grip);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0.03, -0.6);
    gun.add(muzzle);
    if (hands) {
        const h = gripHand(p);
        h.position.set(0, -0.1, 0.12);
        gun.add(h);
        const f = forendHand(p);
        f.position.set(0, -0.03, -0.3);
        gun.add(f);
    }
    return {
        gun,
        muzzle,
        animate: (_dt, s)=>{
            const k = 0.9 + Math.sin(s.time * 7) * 0.12 + s.recoil * 1.4;
            core.scale.setScalar(k);
            coreGlow.material.opacity = 0.25 + (k - 0.9) * 0.5;
        }
    };
}
const builders = [
    buildPistol,
    buildShotgun,
    buildChaingun,
    buildSpiker,
    buildBile,
    buildSunlance,
    buildSeventh
];
export function buildViewModel(gunId) {
    const { group, holder } = baseGroup();
    const parts = builders[gunId - 1](gunPalette(), true);
    holder.add(parts.gun);
    return {
        group,
        muzzle: parts.muzzle,
        update: stdUpdate(holder, parts.animate)
    };
}
export function buildWorldGun(gunId) {
    const parts = builders[gunId - 1](gunPalette(), false);
    const gun = parts.gun;
    const bounds = new THREE.Box3().setFromObject(gun);
    const centre = bounds.getCenter(new THREE.Vector3());
    gun.position.sub(centre);
    const g = new THREE.Group();
    g.add(gun);
    g.scale.setScalar(1.35);
    g.rotation.y = Math.PI / 2 + 0.4;
    return g;
}
