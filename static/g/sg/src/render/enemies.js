/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { disposeOwnedObject } from './dispose.js';
import { getTextures } from './textures.js';
import { ENEMIES } from '../sim/enemyTypes.js';
import { applyRadialFog, applyRadialFogDeep } from './radialFog.js';
function mat(skin, color = 0xffffff) {
    const m = new THREE.MeshLambertMaterial({
        map: skin,
        color
    });
    applyRadialFog(m);
    return m;
}
function cyl(rt, rb, h, m, seg = 7) {
    return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
}
function sph(r, m, seg = 10) {
    return new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), m);
}
function cone(r, h, m, seg = 7) {
    return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
}
function eyeMesh(r, color) {
    const m = new THREE.MeshBasicMaterial({
        color
    });
    applyRadialFog(m);
    return {
        mesh: sph(r, m, 6),
        mat: m
    };
}
const EYE_FLARE_WHITE = new THREE.Color(1, 1, 1);
function clampColor01(c) {
    c.r = Math.min(1, Math.max(0, c.r));
    c.g = Math.min(1, Math.max(0, c.g));
    c.b = Math.min(1, Math.max(0, c.b));
    return c;
}
function buildHusk(tex) {
    const skin = mat(tex.skins.husk);
    const bone = new THREE.MeshLambertMaterial({
        color: 0xb8b1a0
    });
    applyRadialFog(bone);
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const accent = new THREE.MeshBasicMaterial({
        color: 0x9dff3a
    });
    applyRadialFog(accent);
    const profile = [
        [
            0.15,
            0.0
        ],
        [
            0.12,
            0.14
        ],
        [
            0.14,
            0.32
        ],
        [
            0.23,
            0.52
        ],
        [
            0.25,
            0.66
        ],
        [
            0.19,
            0.8
        ],
        [
            0.07,
            0.88
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 7), skin);
    torso.scale.z = 0.72;
    torso.position.set(0, 0.92, 0);
    torso.rotation.set(0.16, 0, -0.1);
    body.add(torso);
    for (const [x, y, h, tilt] of [
        [
            -0.02,
            1.36,
            0.13,
            -0.25
        ],
        [
            -0.05,
            1.24,
            0.11,
            0.1
        ]
    ]){
        const split = new THREE.Mesh(new THREE.BoxGeometry(0.025, h, 0.05), accent);
        split.position.set(x, y, 0.2);
        split.rotation.set(0.16, 0, tilt);
        body.add(split);
    }
    const hump = sph(0.17, skin, 8);
    hump.scale.set(1.25, 0.5, 0.9);
    hump.position.set(-0.24, 1.78, -0.02);
    hump.rotation.z = 0.4;
    body.add(hump);
    const neckPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.03, 1.74, 0.08),
        new THREE.Vector3(0.0, 1.82, 0.24),
        new THREE.Vector3(0.04, 1.81, 0.4)
    ]);
    body.add(new THREE.Mesh(new THREE.TubeGeometry(neckPath, 5, 0.055, 5, false), skin));
    const head = new THREE.Group();
    const skull = sph(0.12, bone, 8);
    skull.scale.set(0.82, 1.22, 0.95);
    head.add(skull);
    const jaw = cyl(0.045, 0.075, 0.16, bone, 6);
    jaw.position.set(0, -0.19, 0.05);
    jaw.rotation.x = 0.5;
    head.add(jaw);
    const maw = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({
        color: 0x06080a
    }));
    applyRadialFog(maw.material);
    maw.scale.set(1.2, 1, 0.6);
    maw.position.set(0, -0.11, 0.1);
    head.add(maw);
    const eyes = [];
    for (const [x, y, r] of [
        [
            -0.05,
            0.05,
            0.038
        ],
        [
            0.05,
            0.04,
            0.028
        ]
    ]){
        const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 6), accent);
        eye.position.set(x, y, 0.1);
        head.add(eye);
        eyes.push(eye);
    }
    head.position.set(0.06, 1.79, 0.46);
    head.rotation.set(0.22, 0, 0.3);
    body.add(head);
    const arms = [];
    const longArm = new THREE.Group();
    longArm.position.set(0.3, 1.62, 0.02);
    longArm.rotation.z = 0.28;
    const bonePath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.07, -0.55, -0.04),
        new THREE.Vector3(0.02, -1.12, 0.06)
    ]);
    longArm.add(new THREE.Mesh(new THREE.TubeGeometry(bonePath, 6, 0.055, 5, false), skin));
    const hook = cone(0.06, 0.34, bone, 5);
    hook.position.set(0.02, -1.25, 0.1);
    hook.rotation.set(Math.PI - 0.5, 0, 0);
    longArm.add(hook);
    body.add(longArm);
    arms.push(longArm);
    const shortArm = new THREE.Group();
    shortArm.position.set(-0.3, 1.74, 0.06);
    shortArm.rotation.z = 0.25;
    const upper = cyl(0.045, 0.035, 0.32, skin, 6);
    upper.position.y = -0.16;
    shortArm.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.32;
    elbow.rotation.x = -1.9;
    const fore = cyl(0.035, 0.025, 0.28, skin, 6);
    fore.position.y = -0.14;
    elbow.add(fore);
    const talon = cone(0.03, 0.12, bone, 5);
    talon.position.y = -0.32;
    talon.rotation.x = Math.PI;
    elbow.add(talon);
    shortArm.add(elbow);
    body.add(shortArm);
    arms.push(shortArm);
    const legs = [];
    for (const s of [
        -1,
        1
    ]){
        const hip = new THREE.Group();
        hip.position.set(0.13 * s, 0.94, 0);
        const thigh = cyl(0.07, 0.055, 0.5, skin, 6);
        thigh.position.y = -0.25;
        hip.add(thigh);
        const knee = new THREE.Group();
        knee.position.y = -0.5;
        const shin = cyl(0.05, 0.065, 0.46, skin, 6);
        shin.position.y = -0.23;
        knee.add(shin);
        const foot = cyl(0.04, 0.06, 0.2, bone, 5);
        foot.position.set(0, -0.44, 0.07);
        foot.rotation.x = Math.PI / 2 - 0.3;
        knee.add(foot);
        if (s > 0) {
            knee.rotation.x = 0.5;
        } else {
            hip.rotation.z = 0.08;
        }
        hip.add(knee);
        body.add(hip);
        legs.push(hip);
    }
    const shadow = shadowMesh(0.6);
    group.add(shadow);
    return {
        group,
        yawGroup,
        body,
        head,
        eyes,
        legs,
        arms,
        extras: [],
        eyeMat: accent,
        baseY: 0,
        radius: 0.55,
        height: 1.9,
        shadow
    };
}
function buildCrawler(tex) {
    const chitin = mat(tex.skins.crawler);
    const chitin2 = mat(tex.skins.crawler, 0xb08090);
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const abdomen = sph(0.42, chitin, 10);
    abdomen.scale.set(1, 0.75, 1.25);
    abdomen.position.set(0, 0.52, -0.3);
    body.add(abdomen);
    const markings = sph(0.2, new THREE.MeshBasicMaterial({
        color: 0x8a1622
    }), 8);
    markings.scale.set(1, 0.4, 1.1);
    markings.position.set(0, 0.72, -0.3);
    body.add(markings);
    const thorax = sph(0.3, chitin2, 9);
    thorax.scale.set(1, 0.8, 1);
    thorax.position.set(0, 0.48, 0.22);
    body.add(thorax);
    const head = new THREE.Group();
    const skull = sph(0.2, chitin, 8);
    skull.scale.set(1.1, 0.8, 0.9);
    head.add(skull);
    const fangs = cone(0.035, 0.14, chitin2, 5);
    fangs.position.set(-0.07, -0.12, 0.14);
    fangs.rotation.x = Math.PI;
    head.add(fangs);
    const fangs2 = fangs.clone();
    fangs2.position.x = 0.07;
    head.add(fangs2);
    const eyes = [];
    const eyePos = [
        [
            -0.09,
            0.08,
            0.14
        ],
        [
            0.09,
            0.08,
            0.14
        ],
        [
            -0.05,
            0.0,
            0.17
        ],
        [
            0.05,
            0.0,
            0.17
        ]
    ];
    for (const [x, y, z] of eyePos){
        const { mesh } = eyeMesh(0.032, 0xff2b2b);
        mesh.position.set(x, y, z);
        head.add(mesh);
        eyes.push(mesh);
    }
    head.position.set(0, 0.5, 0.5);
    body.add(head);
    const legs = [];
    for(let i = 0; i < 6; i++){
        const side = i < 3 ? -1 : 1;
        const idx = i % 3;
        const hip = new THREE.Group();
        hip.position.set(side * 0.2, 0.46, 0.24 - idx * 0.26);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.52, 6), chitin);
        upper.rotation.z = Math.PI / 2;
        upper.position.set(side * 0.24, 0.12, 0);
        hip.add(upper);
        const knee = new THREE.Group();
        knee.position.set(side * 0.47, 0.12, 0);
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.012, 0.58, 6), chitin);
        lower.position.y = -0.28;
        knee.add(lower);
        knee.rotation.z = side * -0.38;
        hip.add(knee);
        hip.rotation.z = side * -0.12;
        hip.rotation.x = (idx - 1) * 0.14;
        body.add(hip);
        legs.push(hip);
    }
    const shadow = shadowMesh(0.72);
    group.add(shadow);
    return {
        group,
        yawGroup,
        body,
        head,
        eyes,
        legs,
        arms: [],
        extras: [],
        eyeMat: eyes[0].material,
        baseY: 0,
        radius: 0.5,
        height: 1.0,
        shadow
    };
}
function buildSlab(tex) {
    const hide = mat(tex.skins.slab);
    const iron = new THREE.MeshLambertMaterial({
        color: 0x7a766c
    });
    applyRadialFog(iron);
    const accent = new THREE.MeshBasicMaterial({
        color: 0xffd23a
    });
    applyRadialFog(accent);
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const profile = [
        [
            0.42,
            0.0
        ],
        [
            0.66,
            0.22
        ],
        [
            0.76,
            0.52
        ],
        [
            0.72,
            0.84
        ],
        [
            0.56,
            1.1
        ],
        [
            0.3,
            1.28
        ],
        [
            0.08,
            1.34
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 8), hide);
    torso.scale.z = 0.8;
    torso.position.set(0, 0.86, 0);
    torso.rotation.set(0.1, 0, 0.06);
    body.add(torso);
    const crest = sph(0.5, hide, 8);
    crest.scale.set(1.05, 0.34, 0.95);
    crest.position.set(0, 2.06, -0.34);
    crest.rotation.x = -0.45;
    body.add(crest);
    const head = new THREE.Group();
    const visor = sph(0.22, iron, 8);
    visor.scale.set(1.25, 0.72, 0.9);
    head.add(visor);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), accent);
    eye.position.set(0.02, 0.01, 0.17);
    head.add(eye);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.04), new THREE.MeshBasicMaterial({
        color: 0x140806
    }));
    applyRadialFog(slit.material);
    slit.position.set(0, -0.11, 0.18);
    head.add(slit);
    head.position.set(0.04, 1.72, 0.6);
    head.rotation.x = 0.12;
    body.add(head);
    const arms = [];
    const gunArm = new THREE.Group();
    gunArm.position.set(0.82, 1.86, 0.08);
    gunArm.rotation.z = -0.18;
    const gunPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.12, -0.34, 0.04),
        new THREE.Vector3(0.06, -0.64, 0.02)
    ]);
    gunArm.add(new THREE.Mesh(new THREE.TubeGeometry(gunPath, 5, 0.15, 6, false), hide));
    const bell = new THREE.Group();
    bell.position.set(0.06, -0.64, 0.02);
    bell.rotation.x = Math.PI - 0.7;
    const bellProfile = [
        [
            0.14,
            0.0
        ],
        [
            0.18,
            0.2
        ],
        [
            0.2,
            0.42
        ],
        [
            0.3,
            0.56
        ],
        [
            0.32,
            0.62
        ],
        [
            0.24,
            0.62
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    bell.add(new THREE.Mesh(new THREE.LatheGeometry(bellProfile, 8), iron));
    const breech = sph(0.2, iron, 8);
    breech.scale.set(1, 0.7, 1);
    bell.add(breech);
    const throat = cyl(0.23, 0.2, 0.08, accent, 8);
    throat.position.y = 0.58;
    bell.add(throat);
    gunArm.add(bell);
    body.add(gunArm);
    arms.push(gunArm);
    const braceArm = new THREE.Group();
    braceArm.position.set(-0.82, 1.86, 0.08);
    braceArm.rotation.z = 0.12;
    const bracePath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.22, -0.6, 0.12),
        new THREE.Vector3(-0.2, -1.5, 0.3)
    ]);
    braceArm.add(new THREE.Mesh(new THREE.TubeGeometry(bracePath, 6, 0.15, 6, false), hide));
    const knuckle = sph(0.24, iron, 8);
    knuckle.scale.set(1.2, 0.7, 1.1);
    knuckle.position.set(-0.2, -1.56, 0.32);
    braceArm.add(knuckle);
    body.add(braceArm);
    arms.push(braceArm);
    const legs = [];
    for (const s of [
        -1,
        1
    ]){
        const hip = new THREE.Group();
        hip.position.set(0.38 * s, 0.95, 0);
        hip.rotation.z = s * -0.1;
        const thigh = cyl(0.2, 0.17, 0.5, hide, 7);
        thigh.position.y = -0.25;
        hip.add(thigh);
        const knee = new THREE.Group();
        knee.position.y = -0.5;
        knee.rotation.z = s * 0.1;
        const shin = cyl(0.16, 0.2, 0.38, hide, 7);
        shin.position.y = -0.19;
        knee.add(shin);
        const foot = sph(0.24, iron, 7);
        foot.scale.set(1.1, 0.4, 1.4);
        foot.position.set(0, -0.36, 0.1);
        knee.add(foot);
        hip.add(knee);
        body.add(hip);
        legs.push(hip);
    }
    const shadow = shadowMesh(1.0);
    group.add(shadow);
    return {
        group,
        yawGroup,
        body,
        head,
        eyes: [
            eye
        ],
        legs,
        arms,
        extras: [],
        eyeMat: accent,
        baseY: 0,
        radius: 0.9,
        height: 2.6,
        shadow
    };
}
function buildWisp(tex) {
    const shell = new THREE.MeshLambertMaterial({
        map: tex.skins.wisp,
        color: 0xbfd4ff,
        emissive: new THREE.Color(0x16283f)
    });
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), shell);
    core.scale.set(1, 1.25, 1);
    body.add(core);
    const heart = sph(0.2, new THREE.MeshBasicMaterial({
        color: 0x8df1ff
    }), 8);
    body.add(heart);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), new THREE.MeshBasicMaterial({
        color: 0x2b9fd8,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    body.add(halo);
    const face = new THREE.Group();
    const eyes = [];
    for (const s of [
        -1,
        1
    ]){
        const { mesh } = eyeMesh(0.05, 0xaef6ff);
        mesh.position.set(0.12 * s, 0.08, 0.34);
        face.add(mesh);
        eyes.push(mesh);
    }
    const maw = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 6), new THREE.MeshBasicMaterial({
        color: 0x06121e
    }));
    maw.rotation.x = Math.PI;
    maw.position.set(0, -0.1, 0.34);
    face.add(maw);
    body.add(face);
    const wings = [];
    for (const s of [
        -1,
        1
    ]){
        const wing = new THREE.Group();
        const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), new THREE.MeshBasicMaterial({
            color: 0x6fd0f2,
            transparent: true,
            opacity: 0.75,
            side: THREE.DoubleSide,
            depthWrite: false
        }));
        blade.position.x = s * 0.42;
        wing.add(blade);
        wing.position.y = 0.1;
        body.add(wing);
        wings.push(wing);
    }
    const tentacles = [];
    for(let i = 0; i < 4; i++){
        const t = new THREE.Group();
        const seg = cyl(0.03, 0.015, 0.6, shell, 5);
        seg.position.y = -0.3;
        t.add(seg);
        t.position.set((i - 1.5) * 0.14, -0.35, 0.1);
        body.add(t);
        tentacles.push(t);
    }
    const shadow = shadowMesh(0.55);
    group.add(shadow);
    const rig = {
        group,
        yawGroup,
        body,
        eyes,
        legs: [],
        arms: [],
        extras: [
            ...wings,
            ...tentacles
        ],
        eyeMat: eyes[0].material,
        baseY: 2.3,
        radius: 0.5,
        height: 1.1,
        shadow
    };
    body.position.y = rig.baseY;
    return rig;
}
function buildHierophant(tex) {
    const robeMat = mat(tex.skins.hierophant);
    const bone = new THREE.MeshLambertMaterial({
        color: 0xd9d2bd
    });
    applyRadialFog(bone);
    const gold = new THREE.MeshLambertMaterial({
        color: 0xb8913c
    });
    applyRadialFog(gold);
    const accent = new THREE.MeshBasicMaterial({
        color: 0xc44dff
    });
    applyRadialFog(accent);
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const profile = [
        [
            0.5,
            0.0
        ],
        [
            0.44,
            0.28
        ],
        [
            0.32,
            0.75
        ],
        [
            0.27,
            1.15
        ],
        [
            0.3,
            1.5
        ],
        [
            0.35,
            1.72
        ],
        [
            0.22,
            1.86
        ],
        [
            0.08,
            1.92
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const robe = new THREE.Mesh(new THREE.LatheGeometry(profile, 8), robeMat);
    robe.position.y = 0.25;
    body.add(robe);
    const hem = new THREE.Group();
    for (const [x, len] of [
        [
            0.22,
            0.75
        ],
        [
            -0.26,
            0.65
        ],
        [
            0.0,
            0.95
        ]
    ]){
        const path = new THREE.CatmullRomCurve3([
            new THREE.Vector3(x, 0.32, -0.3),
            new THREE.Vector3(x * 1.4, 0.16, -0.3 - len * 0.45),
            new THREE.Vector3(x * 1.2, 0.04, -0.3 - len)
        ]);
        hem.add(new THREE.Mesh(new THREE.TubeGeometry(path, 5, 0.045, 5, false), robeMat));
    }
    body.add(hem);
    const legs = [
        hem
    ];
    const head = new THREE.Group();
    const cowl = sph(0.2, robeMat, 8);
    cowl.scale.set(1.1, 1.15, 1.0);
    cowl.position.set(0, 0.02, -0.06);
    head.add(cowl);
    const mask = sph(0.13, bone, 8);
    mask.scale.set(0.8, 1.35, 0.7);
    mask.position.set(0, -0.02, 0.12);
    head.add(mask);
    const eyes = [];
    for (const s of [
        -1,
        1
    ]){
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), accent);
        eye.position.set(0.05 * s, 0.05, 0.2);
        head.add(eye);
        eyes.push(eye);
    }
    const mitreProfile = [
        [
            0.14,
            0.0
        ],
        [
            0.15,
            0.08
        ],
        [
            0.11,
            0.2
        ],
        [
            0.05,
            0.28
        ],
        [
            0.0,
            0.31
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const mitre = new THREE.Mesh(new THREE.LatheGeometry(mitreProfile, 7), bone);
    mitre.position.set(0, 0.1, -0.02);
    head.add(mitre);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 5, 10), gold);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.18, -0.02);
    head.add(band);
    head.position.set(0, 2.08, 0.04);
    head.rotation.x = -0.06;
    body.add(head);
    const arms = [];
    for (const s of [
        -1,
        1
    ]){
        const shoulder = new THREE.Group();
        shoulder.position.set(0.3 * s, 1.92, 0.02);
        shoulder.rotation.z = s * 0.12;
        const path = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.12 * s, -0.4, 0.1),
            new THREE.Vector3(0.06 * s, -0.62, 0.3)
        ]);
        shoulder.add(new THREE.Mesh(new THREE.TubeGeometry(path, 5, 0.07, 5, false), robeMat));
        const hand = sph(0.07, bone, 6);
        hand.scale.set(0.8, 1.3, 0.8);
        hand.position.set(0.06 * s, -0.68, 0.34);
        shoulder.add(hand);
        if (s < 0) {
            const staff = cyl(0.02, 0.025, 2.5, bone, 5);
            staff.position.set(0.06 * s, -0.68 + 0.45, 0.4);
            shoulder.add(staff);
            const finial = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 5, 10), gold);
            finial.position.set(0.06 * s, -0.68 + 0.45 + 1.3, 0.4);
            shoulder.add(finial);
        }
        body.add(shoulder);
        arms.push(shoulder);
    }
    const extras = [];
    for (const [x, z] of [
        [
            0.66,
            0.12
        ],
        [
            -0.7,
            -0.08
        ],
        [
            0.1,
            -0.52
        ]
    ]){
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), accent);
        orb.position.set(x, 2.02, z);
        body.add(orb);
        extras.push(orb);
    }
    const shadow = shadowMesh(0.8);
    group.add(shadow);
    return {
        group,
        yawGroup,
        body,
        head,
        eyes,
        legs,
        arms,
        extras,
        eyeMat: accent,
        baseY: 0,
        radius: 0.72,
        height: 2.5,
        shadow
    };
}
function buildFiend(tex) {
    const hide = mat(tex.skins.fiend);
    const bone = new THREE.MeshLambertMaterial({
        color: 0xd8cdb4
    });
    applyRadialFog(bone);
    const accent = new THREE.MeshBasicMaterial({
        color: 0xff7a2a
    });
    applyRadialFog(accent);
    const group = new THREE.Group();
    const yawGroup = new THREE.Group();
    const body = new THREE.Group();
    group.add(yawGroup);
    yawGroup.add(body);
    const profile = [
        [
            0.3,
            0.0
        ],
        [
            0.36,
            0.3
        ],
        [
            0.5,
            0.7
        ],
        [
            0.62,
            1.0
        ],
        [
            0.66,
            1.2
        ],
        [
            0.5,
            1.4
        ],
        [
            0.16,
            1.5
        ]
    ].map(([r, y])=>new THREE.Vector2(r, y));
    const chest = new THREE.Mesh(new THREE.LatheGeometry(profile, 8), hide);
    chest.scale.z = 0.8;
    chest.position.set(0, 1.05, -0.02);
    chest.rotation.set(0.35, 0, 0.04);
    body.add(chest);
    const head = new THREE.Group();
    const skull = sph(0.2, hide, 8);
    skull.scale.set(1.1, 0.8, 1.3);
    head.add(skull);
    const jaw = sph(0.14, hide, 7);
    jaw.scale.set(0.8, 0.45, 1.25);
    jaw.position.set(0, -0.15, 0.12);
    jaw.rotation.x = 0.25;
    head.add(jaw);
    const maw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({
        color: 0x1a0505
    }));
    applyRadialFog(maw.material);
    maw.scale.set(1.2, 0.6, 1);
    maw.position.set(0, -0.08, 0.2);
    head.add(maw);
    const eyes = [];
    for (const s of [
        -1,
        1
    ]){
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), accent);
        eye.position.set(0.1 * s, 0.07, 0.19);
        head.add(eye);
        eyes.push(eye);
    }
    for (const s of [
        -1,
        1
    ]){
        const hornPath = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.12 * s, 0.1, -0.06),
            new THREE.Vector3(0.36 * s, 0.22, -0.14),
            new THREE.Vector3(0.52 * s, 0.45, 0.06)
        ]);
        head.add(new THREE.Mesh(new THREE.TubeGeometry(hornPath, 6, 0.06, 5, false), bone));
    }
    head.position.set(0, 2.34, 0.72);
    head.rotation.x = 0.2;
    body.add(head);
    const arms = [];
    for (const s of [
        -1,
        1
    ]){
        const shoulder = new THREE.Group();
        shoulder.position.set(0.62 * s, 2.12, 0.34);
        shoulder.rotation.z = s * (s < 0 ? -0.18 : -0.08);
        const path = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.14 * s, -0.55, -0.02),
            new THREE.Vector3(0.1 * s, -1.05, 0.14)
        ]);
        shoulder.add(new THREE.Mesh(new THREE.TubeGeometry(path, 6, 0.11, 6, false), hide));
        const hand = sph(0.13, hide, 7);
        hand.scale.set(0.9, 1.1, 1.1);
        hand.position.set(0.1 * s, -1.1, 0.16);
        shoulder.add(hand);
        const claw = cone(0.055, 0.32, bone, 5);
        claw.position.set(0.1 * s, -1.24, 0.3);
        claw.rotation.x = Math.PI - 0.55;
        shoulder.add(claw);
        body.add(shoulder);
        arms.push(shoulder);
    }
    const legs = [];
    for (const s of [
        -1,
        1
    ]){
        const hip = new THREE.Group();
        hip.position.set(0.28 * s, 1.05, -0.05);
        const thighG = new THREE.Group();
        thighG.rotation.x = -0.5;
        const thigh = cyl(0.15, 0.12, 0.6, hide, 7);
        thigh.position.y = -0.3;
        thighG.add(thigh);
        const shankG = new THREE.Group();
        shankG.position.y = -0.6;
        shankG.rotation.x = 1.0;
        const shank = cyl(0.1, 0.09, 0.5, hide, 6);
        shank.position.y = -0.25;
        shankG.add(shank);
        const hoof = sph(0.13, bone, 6);
        hoof.scale.set(0.9, 0.45, 1.5);
        hoof.position.set(0, -0.5, 0.06);
        hoof.rotation.x = -0.5;
        shankG.add(hoof);
        thighG.add(shankG);
        hip.add(thighG);
        body.add(hip);
        legs.push(hip);
    }
    const tail = new THREE.Group();
    tail.position.set(0, 1.05, -0.28);
    const tailPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06, -0.55, -0.28),
        new THREE.Vector3(0.02, -1.0, -0.42),
        new THREE.Vector3(-0.02, -0.82, -0.8)
    ]);
    tail.add(new THREE.Mesh(new THREE.TubeGeometry(tailPath, 8, 0.09, 6, false), hide));
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), accent);
    ember.position.set(-0.02, -0.82, -0.8);
    tail.add(ember);
    tail.rotation.x = 1.1;
    body.add(tail);
    const shadow = shadowMesh(0.95);
    group.add(shadow);
    return {
        group,
        yawGroup,
        body,
        head,
        eyes,
        legs,
        arms,
        extras: [
            tail
        ],
        eyeMat: accent,
        baseY: 0,
        radius: 0.85,
        height: 2.8,
        shadow
    };
}
function shadowMesh(r) {
    const tex = getTextures();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({
        map: tex.shadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.85
    }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    m.renderOrder = 2;
    return m;
}
export class EnemyRenderer {
    rigs = new Map();
    scene;
    time = 0;
    updateCount = 0;
    constructor(scene){
        this.scene = scene;
    }
    build(type) {
        const tex = getTextures();
        const rig = (()=>{
            switch(type){
                case 'crawler':
                    return buildCrawler(tex);
                case 'slab':
                    return buildSlab(tex);
                case 'wisp':
                    return buildWisp(tex);
                case 'hierophant':
                    return buildHierophant(tex);
                case 'fiend':
                    return buildFiend(tex);
                default:
                    return buildHusk(tex);
            }
        })();
        rig.eyeBase = rig.eyeMat.color.clone();
        return rig;
    }
    syncStart(enemies) {
        const alive = new Set(enemies.map((e)=>e.id));
        for (const [id, rig] of this.rigs){
            if (!alive.has(id)) {
                disposeOwnedObject(rig.group);
                this.rigs.delete(id);
            }
        }
        for (const e of enemies){
            if (!this.rigs.has(e.id)) {
                const rig = this.build(e.type);
                applyRadialFogDeep(rig.group);
                this.rigs.set(e.id, rig);
                this.scene.add(rig.group);
            }
        }
    }
    update(dt, enemies, camera, simTime) {
        this.time += dt;
        this.updateCount++;
        for (const e of enemies){
            const rig = this.rigs.get(e.id);
            if (!rig) continue;
            rig.group.position.set(e.x, 0, e.z);
            rig.yawGroup.rotation.y = e.yaw;
            if (e.dead) {
                const dt2 = simTime - e.deathTime;
                const fall = Math.min(1, dt2 / 0.45);
                rig.group.rotation.x = -fall * Math.PI / 2 * 0.92;
                rig.body.position.y = rig.baseY * (1 - fall);
                if (dt2 > 1.6) {
                    const sink = Math.min(1, (dt2 - 1.6) / 1.2);
                    rig.group.position.y = -sink * (rig.height + 0.4);
                    rig.shadow.material.opacity = 0.85 * (1 - sink);
                }
                const base = rig.eyeBase;
                if (base) rig.eyeMat.color.copy(base).multiplyScalar(Math.pow(0.9, dt2 * 60));
                continue;
            }
            const def = ENEMIES[e.type];
            const moving = e.state === 'chase';
            const speedNorm = moving ? e.speed / 5 : 0;
            if (e.type === 'crawler') {
                rig.legs.forEach((leg, i)=>{
                    const ph = e.animPhase * 14 + i * 1.7;
                    const baseZ = (Math.floor(i / 3) * 2 - 1) * -0.12;
                    const baseAng = leg.rotation.z;
                    void baseAng;
                    leg.rotation.x = (i % 3 - 1) * 0.14 + Math.sin(ph) * 0.4 * speedNorm;
                    leg.rotation.z = baseZ + Math.cos(ph) * 0.1 * speedNorm;
                });
                rig.body.position.y = rig.baseY + Math.abs(Math.sin(e.animPhase * 14)) * 0.04 * speedNorm;
            } else if (e.type === 'wisp') {
                rig.body.position.y = rig.baseY + Math.sin(e.animPhase * 2.2) * def.hoverBob;
                rig.body.rotation.z = Math.sin(e.animPhase * 1.4) * 0.12;
                rig.extras.forEach((w, i)=>{
                    if (i < 2) w.rotation.y = Math.sin(e.animPhase * 26 + i * Math.PI) * 0.7;
                    else w.rotation.x = Math.sin(e.animPhase * 3 + i) * 0.25;
                });
            } else if (e.type === 'hierophant') {
                rig.legs.forEach((l)=>{
                    l.rotation.y = Math.sin(e.animPhase * 4) * 0.1 * speedNorm;
                });
                rig.body.position.y = rig.baseY + Math.sin(e.animPhase * 2) * 0.05 + speedNorm * Math.abs(Math.sin(e.animPhase * 5)) * 0.08;
                rig.extras.forEach((p, i)=>{
                    p.position.y = 2.02 + Math.sin(e.animPhase * 3 + i * 2) * 0.06;
                });
            } else {
                rig.legs.forEach((leg, i)=>{
                    leg.rotation.x = Math.sin(e.animPhase * 7 + i * Math.PI) * 0.55 * speedNorm;
                });
                rig.arms.forEach((arm, i)=>{
                    arm.rotation.x = 0.3 - Math.sin(e.animPhase * 7 + i * Math.PI) * 0.4 * speedNorm;
                });
                rig.body.position.y = rig.baseY + Math.abs(Math.sin(e.animPhase * 7)) * 0.045 * speedNorm;
                if (e.type === 'slab') rig.body.rotation.x = 0.06 + Math.sin(e.animPhase * 3) * 0.02;
                if (e.type === 'fiend') {
                    rig.extras.forEach((t)=>{
                        t.rotation.x = 1.1 + Math.sin(e.animPhase * 3) * 0.12 * speedNorm;
                    });
                }
            }
            const base = rig.eyeBase;
            if (e.state === 'attack') {
                const t = Math.min(1, e.timer / Math.max(0.01, def.windup));
                rig.body.rotation.x = -0.22 * t;
                rig.arms.forEach((a)=>{
                    a.rotation.x = -0.9 * t;
                });
                if (base) {
                    rig.eyeMat.color.copy(base).lerp(EYE_FLARE_WHITE, t * 0.7).multiplyScalar(1 + t * 0.8);
                    clampColor01(rig.eyeMat.color);
                }
            } else if (e.state === 'pain') {
                rig.body.rotation.x = 0.3;
                if (base) {
                    rig.eyeMat.color.copy(base).lerp(EYE_FLARE_WHITE, 0.6).multiplyScalar(1.35);
                    clampColor01(rig.eyeMat.color);
                }
            } else {
                rig.body.rotation.x = e.type === 'slab' ? 0.06 : e.type === 'fiend' ? 0.08 : 0;
                if (base) rig.eyeMat.color.copy(base);
            }
            void camera;
        }
    }
    dispose() {
        for (const [, rig] of this.rigs)disposeOwnedObject(rig.group);
        this.rigs.clear();
    }
    rigInfo() {
        const out = [];
        for (const [id, rig] of this.rigs){
            out.push({
                id,
                visible: rig.group.visible,
                x: +rig.group.position.x.toFixed(1),
                z: +rig.group.position.z.toFixed(1),
                scale: rig.group.scale.x,
                rotX: +rig.group.rotation.x.toFixed(2)
            });
        }
        return out;
    }
    setAllVisible(v) {
        for (const [, rig] of this.rigs)rig.group.visible = v;
    }
}
