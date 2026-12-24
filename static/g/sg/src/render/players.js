/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { disposeOwnedObject } from './dispose.js';
import { PLAYER_HEIGHT } from '../sim/types.js';
import { hasVisualLineOfSight } from '../sim/physics.js';
import { applyRadialFog, applyRadialFogDeep } from './radialFog.js';
import { getPlayerArt } from './playerArt.js';
export const PLAYER_PALETTES = [
    0xd8483a,
    0x3a8ce0,
    0xe8c83c,
    0x48c850,
    0xa050e0,
    0xe8842a,
    0x38d0b8,
    0xe868b0,
    0x88a038,
    0xd8dcd8
];
const RUN_SPEED = 6.5;
const STRIDE = 3.6;
const SPEED_WINDOW = 0.1;
const TELEPORT = 2.5;
function box(w, h, d, m) {
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
}
function cyl(rt, rb, h, m, seg = 7) {
    return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
}
function sph(r, m, seg = 8) {
    return new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), m);
}
function lambert(color, map) {
    const m = new THREE.MeshLambertMaterial(map ? {
        map,
        color
    } : {
        color
    });
    applyRadialFog(m);
    return m;
}
export class PlayerRenderer {
    scene;
    rigs = new Map();
    sphere = new THREE.Sphere();
    constructor(scene){
        this.scene = scene;
    }
    update(dt, others, camera, solid) {
        const seen = new Set();
        camera.updateMatrixWorld();
        const frustum = new THREE.Frustum();
        frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        const cam = camera.position;
        for (const p of others){
            seen.add(p.id);
            let rig = this.rigs.get(p.id);
            if (!rig) {
                rig = this.makeRig(p);
                this.rigs.set(p.id, rig);
                this.scene.add(rig.group);
            }
            rig.group.position.set(p.x, 0, p.z);
            rig.group.rotation.y = p.yaw;
            this.trackSpeed(rig, p, dt);
            const dist = Math.hypot(p.x - cam.x, p.z - cam.z);
            this.sphere.center.set(p.x, PLAYER_HEIGHT * 0.5, p.z);
            this.sphere.radius = PLAYER_HEIGHT * 0.65;
            const inRange = dist < 60 && frustum.intersectsSphere(this.sphere);
            const los = inRange && hasVisualLineOfSight(solid, cam.x, cam.z, p.x, p.z);
            rig.group.visible = !!los;
            if (los) {
                if (p.alive) this.animateAlive(rig, dt);
                else this.animateDeath(rig, dt);
            } else if (!p.alive && rig.deathT < 0) {
                rig.deathT = 0;
            }
            this.setName(rig, p);
        }
        for (const [id, rig] of this.rigs){
            if (seen.has(id)) continue;
            disposeOwnedObject(rig.group);
            this.rigs.delete(id);
        }
    }
    dispose() {
        for (const rig of this.rigs.values())disposeOwnedObject(rig.group);
        this.rigs.clear();
    }
    trackSpeed(rig, p, dt) {
        if (!rig.hasPrev) {
            rig.px = p.x;
            rig.pz = p.z;
            rig.hasPrev = true;
        }
        const d = Math.hypot(p.x - rig.px, p.z - rig.pz);
        rig.px = p.x;
        rig.pz = p.z;
        if (d < TELEPORT) rig.distAcc += d;
        rig.timeAcc += dt;
        if (rig.timeAcc >= SPEED_WINDOW) {
            rig.speedTarget = Math.min(RUN_SPEED * 1.25, rig.distAcc / rig.timeAcc);
            rig.distAcc = 0;
            rig.timeAcc = 0;
        }
        rig.speed += (rig.speedTarget - rig.speed) * Math.min(1, dt * 10);
        if (rig.speed < 0.05) rig.speed = 0;
        rig.phase += dt * rig.speed * STRIDE;
        rig.time += dt;
    }
    animateAlive(rig, dt) {
        void dt;
        if (rig.deathT >= 0) {
            rig.deathT = -1;
            rig.body.rotation.set(0, 0, 0);
            rig.body.position.y = 0;
            rig.head.rotation.set(0, 0, 0);
            rig.shadow.material.opacity = 0.85;
        }
        const amp = Math.min(1, rig.speed / RUN_SPEED);
        const idle = 1 - amp;
        const ph = rig.phase;
        const t = rig.time;
        for(let i = 0; i < 2; i++){
            const lp = ph + i * Math.PI;
            rig.legs[i].rotation.x = Math.sin(lp) * 0.62 * amp;
            rig.knees[i].rotation.x = -Math.max(0, Math.cos(lp)) * 0.75 * amp - 0.05;
        }
        const swing = [
            0.22,
            0.55
        ];
        const rest = [
            0.35,
            0.1
        ];
        for(let i = 0; i < 2; i++){
            rig.arms[i].rotation.x = rest[i] + Math.sin(ph + i * Math.PI + Math.PI) * swing[i] * amp + Math.sin(t * 1.3 + i) * 0.02 * idle;
        }
        rig.elbows[0].rotation.x = 1.25 + Math.sin(t * 1.3) * 0.03 * idle;
        rig.elbows[1].rotation.x = 0.55 + Math.max(0, -Math.sin(ph)) * 0.5 * amp;
        rig.torso.position.y = Math.abs(Math.sin(ph)) * 0.05 * amp + Math.sin(t * 1.6) * 0.008 * idle;
        rig.torso.rotation.x = -0.12 * amp;
        rig.torso.rotation.y = Math.sin(ph) * 0.09 * amp;
        rig.torso.rotation.z = Math.sin(ph) * 0.03 * amp;
        rig.head.rotation.x = 0.06 * amp + Math.sin(t * 0.7) * 0.03 * idle;
        rig.head.rotation.y = Math.sin(t * 0.45) * 0.08 * idle - rig.torso.rotation.y;
    }
    animateDeath(rig, dt) {
        if (rig.deathT < 0) rig.deathT = 0;
        rig.deathT += dt;
        const t = rig.deathT;
        const buckle = Math.min(1, t / 0.28);
        const fallT = Math.max(0, Math.min(1, (t - 0.18) / 0.55));
        const fall = fallT * fallT;
        for(let i = 0; i < 2; i++){
            rig.legs[i].rotation.x = 0.5 * buckle + (i === 0 ? 0.25 : -0.15) * fall;
            rig.knees[i].rotation.x = -1.3 * buckle;
            rig.arms[i].rotation.x = 0.4 + 1.0 * fall;
            rig.arms[i].rotation.z = (i === 0 ? 0.12 : -0.12) + (i === 0 ? 0.55 : -0.45) * fall;
            rig.elbows[i].rotation.x = (i === 0 ? 1.25 : 0.55) * (1 - fall) + 0.2 * fall;
        }
        rig.torso.position.y = -0.34 * buckle;
        rig.torso.rotation.x = -0.35 * buckle;
        rig.torso.rotation.y = 0;
        rig.torso.rotation.z = 0.12 * fall;
        rig.head.rotation.x = -0.5 * buckle + 0.9 * fall;
        rig.body.rotation.x = -(Math.PI / 2 - 0.12) * fall;
        rig.body.position.y = 0.12 * fall;
        rig.shadow.material.opacity = 0.85 - 0.35 * fall;
    }
    makeRig(p) {
        const color = PLAYER_PALETTES[p.colorIndex % PLAYER_PALETTES.length];
        const art = getPlayerArt();
        const armour = lambert(color, art.plate);
        const steel = lambert(0x848c84, art.plate);
        const suit = lambert(0xffffff, art.suit);
        const black = lambert(0x1c1e22);
        const visorM = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.45)
        });
        applyRadialFog(visorM);
        const group = new THREE.Group();
        const body = new THREE.Group();
        const torso = new THREE.Group();
        group.add(body);
        body.add(torso);
        const pelvis = box(0.34, 0.18, 0.24, suit);
        pelvis.position.y = 0.94;
        torso.add(pelvis);
        const belt = box(0.37, 0.07, 0.27, black);
        belt.position.y = 1.03;
        torso.add(belt);
        const buckle = box(0.1, 0.06, 0.03, steel);
        buckle.position.set(0, 1.03, -0.14);
        torso.add(buckle);
        const profile = [
            [
                0.17,
                0.0
            ],
            [
                0.21,
                0.12
            ],
            [
                0.27,
                0.3
            ],
            [
                0.29,
                0.42
            ],
            [
                0.25,
                0.5
            ],
            [
                0.1,
                0.55
            ]
        ].map(([r, y])=>new THREE.Vector2(r, y));
        const cuirass = new THREE.Mesh(new THREE.LatheGeometry(profile, 8), armour);
        cuirass.scale.z = 0.7;
        cuirass.position.y = 1.0;
        torso.add(cuirass);
        const pack = box(0.26, 0.3, 0.12, steel);
        pack.position.set(0, 1.3, 0.22);
        torso.add(pack);
        const neck = cyl(0.07, 0.08, 0.12, suit, 6);
        neck.position.y = 1.58;
        torso.add(neck);
        const head = new THREE.Group();
        head.position.y = 1.6;
        const dome = sph(0.19, armour, 8);
        dome.scale.set(1, 1.0, 1.08);
        dome.position.y = 0.11;
        head.add(dome);
        const brow = box(0.28, 0.05, 0.12, steel);
        brow.position.set(0, 0.16, -0.15);
        head.add(brow);
        const visor = box(0.22, 0.06, 0.08, visorM);
        visor.position.set(0, 0.1, -0.18);
        head.add(visor);
        const jaw = box(0.2, 0.07, 0.1, steel);
        jaw.position.set(0, 0.02, -0.14);
        head.add(jaw);
        const fin = box(0.03, 0.07, 0.24, steel);
        fin.position.set(0, 0.265, 0.0);
        head.add(fin);
        torso.add(head);
        for (const s of [
            1,
            -1
        ]){
            const pad = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), armour);
            pad.scale.set(1, 0.8, 1);
            pad.position.set(0.36 * s, 1.47, 0);
            torso.add(pad);
        }
        const arms = [];
        const elbows = [];
        for (const s of [
            1,
            -1
        ]){
            const shoulder = new THREE.Group();
            shoulder.position.set(0.36 * s, 1.46, 0);
            shoulder.rotation.z = 0.12 * s;
            if (s > 0) shoulder.rotation.y = 0.8;
            const upper = cyl(0.065, 0.06, 0.3, suit, 6);
            upper.position.y = -0.15;
            shoulder.add(upper);
            const elbow = new THREE.Group();
            elbow.position.y = -0.3;
            const gauntlet = box(0.14, 0.28, 0.14, steel);
            gauntlet.position.y = -0.15;
            elbow.add(gauntlet);
            const hand = sph(0.06, black, 6);
            hand.position.y = -0.32;
            elbow.add(hand);
            if (s > 0) elbow.add(this.rifle(black, steel));
            shoulder.add(elbow);
            torso.add(shoulder);
            arms.push(shoulder);
            elbows.push(elbow);
        }
        const legs = [];
        const knees = [];
        for (const s of [
            1,
            -1
        ]){
            const hip = new THREE.Group();
            hip.position.set(0.15 * s, 0.95, 0);
            const thigh = cyl(0.09, 0.075, 0.42, suit, 6);
            thigh.position.y = -0.21;
            hip.add(thigh);
            const knee = new THREE.Group();
            knee.position.y = -0.43;
            const shin = cyl(0.07, 0.065, 0.34, suit, 6);
            shin.position.y = -0.17;
            knee.add(shin);
            const guard = box(0.14, 0.3, 0.07, steel);
            guard.position.set(0, -0.17, -0.06);
            knee.add(guard);
            const boot = box(0.17, 0.2, 0.28, black);
            boot.position.set(0, -0.42, -0.04);
            knee.add(boot);
            hip.add(knee);
            body.add(hip);
            legs.push(hip);
            knees.push(knee);
        }
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({
            map: art.shadow,
            transparent: true,
            depthWrite: false,
            opacity: 0.85
        }));
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.02;
        shadow.renderOrder = 2;
        group.add(shadow);
        const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({
            depthTest: true
        }));
        nameSprite.position.y = PLAYER_HEIGHT + 0.45;
        nameSprite.scale.set(1.6, 0.4, 1);
        group.add(nameSprite);
        applyRadialFogDeep(group);
        return {
            id: p.id,
            group,
            body,
            torso,
            head,
            legs,
            knees,
            arms,
            elbows,
            shadow,
            nameSprite,
            labelKey: '',
            px: p.x,
            pz: p.z,
            hasPrev: true,
            distAcc: 0,
            timeAcc: 0,
            speedTarget: 0,
            speed: 0,
            phase: 0,
            time: 0,
            deathT: p.alive ? -1 : 1
        };
    }
    rifle(black, steel) {
        const gun = new THREE.Group();
        const receiver = box(0.1, 0.14, 0.66, black);
        gun.add(receiver);
        const barrel = cyl(0.03, 0.03, 0.32, steel, 6);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, -0.02, 0.46);
        gun.add(barrel);
        const mag = box(0.06, 0.16, 0.08, steel);
        mag.position.set(0, 0.12, -0.02);
        gun.add(mag);
        const stock = box(0.07, 0.11, 0.2, steel);
        stock.position.set(0, 0.0, -0.4);
        gun.add(stock);
        gun.rotation.x = Math.PI / 2;
        gun.position.set(-0.02, -0.36, 0.11);
        return gun;
    }
    setName(rig, p) {
        const key = `${p.name}:${Math.round(p.hp / 5)}`;
        if (rig.labelKey === key) return;
        rig.labelKey = key;
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const g = c.getContext('2d');
        g.clearRect(0, 0, 256, 64);
        g.fillStyle = 'rgba(0,0,0,0.55)';
        g.fillRect(0, 0, 256, 64);
        g.fillStyle = '#e8e4c8';
        g.font = '20px monospace';
        g.textAlign = 'center';
        g.fillText(p.name.slice(0, 16), 128, 28);
        g.fillStyle = '#3a3a3a';
        g.fillRect(20, 40, 216, 10);
        g.fillStyle = '#c22a2a';
        g.fillRect(20, 40, 216 * Math.max(0, Math.min(1, p.hp / 100)), 10);
        const tex = new THREE.CanvasTexture(c);
        const sprite = rig.nameSprite;
        sprite.material.map?.dispose();
        sprite.userData.ownedTextures = [
            tex
        ];
        sprite.material.map = tex;
        sprite.material.needsUpdate = true;
    }
}
