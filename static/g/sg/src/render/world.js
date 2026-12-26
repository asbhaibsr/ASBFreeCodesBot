/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { disposeOwnedObject } from './dispose.js';
import { CELL, CEIL_H, WALL_H, cellToWorld } from '../sim/types.js';
import { findExposedWallFace, reachableFloorCells, secretPlatePublicFace } from '../sim/blueprint.js';
import { getTextures } from './textures.js';
import { getCampaignTextures, SECRET_HINT_COLORS } from './campaignTextures.js';
import { applyCampaignDecor, CAMPAIGN_AMBIENT, CAMPAIGN_DOOR_EMISSIVE } from './campaignDecor.js';
import { applyRadialFog } from './radialFog.js';
import { torchLit } from './torch84.js';   /* ASB v84: mashaal ki roshni + ubhar */
function newMesh() {
    return {
        pos: [],
        norm: [],
        uv: [],
        col: []
    };
}
function pushQuad(m, a, b, c, d, normal, uvX, uvY, colors) {
    const tris = [
        a,
        b,
        c,
        a,
        c,
        d
    ];
    const uvs = [
        [
            0,
            0
        ],
        [
            uvX,
            0
        ],
        [
            uvX,
            uvY
        ],
        [
            0,
            0
        ],
        [
            uvX,
            uvY
        ],
        [
            0,
            uvY
        ]
    ];
    const cols = [
        colors[0],
        colors[1],
        colors[2],
        colors[0],
        colors[2],
        colors[3]
    ];
    for(let i = 0; i < 6; i++){
        m.pos.push(tris[i].x, tris[i].y, tris[i].z);
        m.norm.push(normal.x, normal.y, normal.z);
        m.uv.push(uvs[i][0], uvs[i][1]);
        m.col.push(cols[i].r, cols[i].g, cols[i].b);
    }
}
function bakeColor(lights, x, y, z, ambient, skyLit) {
    const out = ambient.clone();
    if (skyLit) out.add(new THREE.Color(0.32, 0.28, 0.34));
    for (const L of lights){
        const d = Math.hypot(L.x - x, L.z - z) + Math.abs(L.y - y) * 0.4;
        if (d > L.radius) continue;
        const f = (1 - d / L.radius) ** 1.6 * L.intensity;
        out.r += L.color[0] * f;
        out.g += L.color[1] * f;
        out.b += L.color[2] * f;
    }
    out.r = Math.min(1.15, out.r);
    out.g = Math.min(1.15, out.g);
    out.b = Math.min(1.15, out.b);
    return out;
}
function roomThemeAt(map, cx, cz) {
    for (const r of map.rooms){
        if (cx >= r.x && cx < r.x + r.w && cz >= r.z && cz < r.z + r.h) {
            return {
                theme: r.theme,
                outdoor: r.outdoor
            };
        }
    }
    let best = null;
    let bestD = Infinity;
    for (const r of map.rooms){
        const d = Math.hypot(r.cx / CELL - cx, r.cz / CELL - cz);
        if (d < bestD) {
            bestD = d;
            best = r;
        }
    }
    return {
        theme: best ? best.theme : 'stone',
        outdoor: false
    };
}
export function buildWorld(map, artId) {
    const tex = getTextures();
    const resolved = artId;
    const camp = resolved ? getCampaignTextures(resolved) : null;
    const group = new THREE.Group();
    const disposables = [];
    const closedSecretCells = new Set();
    for (const s of map.secrets ?? [])for (const [x, z] of s.cells)closedSecretCells.add(z * map.w + x);
    const publicReach = reachableFloorCells(map.grid, map.w, map.h, Math.floor(map.playerStart.x / CELL), Math.floor(map.playerStart.z / CELL), closedSecretCells);
    const buckets = new Map();
    const bucket = (kind)=>{
        if (!buckets.has(kind)) buckets.set(kind, newMesh());
        return buckets.get(kind);
    };
    const themeAmbient = {
        industrial: new THREE.Color(0.22, 0.24, 0.22),
        organic: new THREE.Color(0.26, 0.13, 0.13),
        stone: new THREE.Color(0.18, 0.21, 0.25),
        tech: new THREE.Color(0.18, 0.17, 0.27)
    };
    const campAmb = resolved ? new THREE.Color().fromArray(CAMPAIGN_AMBIENT[resolved]) : null;
    const V = (x, y, z)=>new THREE.Vector3(x, y, z);
    for(let cz = 0; cz < map.h; cz++){
        for(let cx = 0; cx < map.w; cx++){
            if (map.grid[cz * map.w + cx] !== 1) continue;
            const { theme, outdoor } = roomThemeAt(map, cx, cz);
            const x0 = cx * CELL, x1 = x0 + CELL;
            const z0 = cz * CELL, z1 = z0 + CELL;
            const amb = campAmb ?? themeAmbient[theme];
            const surf = camp ? 'campaign' : theme;
            {
                const m = bucket(`floor:${surf}`);
                const c00 = bakeColor(map.lights, x0, 0, z0, amb, outdoor);
                const c10 = bakeColor(map.lights, x1, 0, z0, amb, outdoor);
                const c11 = bakeColor(map.lights, x1, 0, z1, amb, outdoor);
                const c01 = bakeColor(map.lights, x0, 0, z1, amb, outdoor);
                pushQuad(m, V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, z0), V(x0, 0, z0), V(0, 1, 0), 1, 1, [
                    c01,
                    c11,
                    c10,
                    c00
                ]);
            }
            if (!outdoor) {
                const m = bucket(`ceil:${surf}`);
                const c00 = bakeColor(map.lights, x0, CEIL_H, z0, amb, false);
                const c10 = bakeColor(map.lights, x1, CEIL_H, z0, amb, false);
                const c11 = bakeColor(map.lights, x1, CEIL_H, z1, amb, false);
                const c01 = bakeColor(map.lights, x0, CEIL_H, z1, amb, false);
                pushQuad(m, V(x0, CEIL_H, z0), V(x1, CEIL_H, z0), V(x1, CEIL_H, z1), V(x0, CEIL_H, z1), V(0, -1, 0), 1, 1, [
                    c00,
                    c10,
                    c11,
                    c01
                ]);
            }
            const solidAt = (x, z)=>x < 0 || z < 0 || x >= map.w || z >= map.h || map.grid[z * map.w + x] === 0;
            const sides = [
                [
                    0,
                    -1,
                    V(0, 0, 1)
                ],
                [
                    0,
                    1,
                    V(0, 0, -1)
                ],
                [
                    -1,
                    0,
                    V(1, 0, 0)
                ],
                [
                    1,
                    0,
                    V(-1, 0, 0)
                ]
            ];
            const m = bucket(`wall:${surf}`);
            const bake = (p)=>bakeColor(map.lights, p.x, p.y, p.z, amb, outdoor);
            for (const [dx, dz, n] of sides){
                if (!solidAt(cx + dx, cz + dz)) continue;
                let a, b, c, d;
                if (n.z === 1) {
                    a = V(x0, 0, z0);
                    b = V(x1, 0, z0);
                    c = V(x1, WALL_H, z0);
                    d = V(x0, WALL_H, z0);
                } else if (n.z === -1) {
                    a = V(x1, 0, z1);
                    b = V(x0, 0, z1);
                    c = V(x0, WALL_H, z1);
                    d = V(x1, WALL_H, z1);
                } else if (n.x === 1) {
                    a = V(x0, 0, z1);
                    b = V(x0, 0, z0);
                    c = V(x0, WALL_H, z0);
                    d = V(x0, WALL_H, z1);
                } else {
                    a = V(x1, 0, z0);
                    b = V(x1, 0, z1);
                    c = V(x1, WALL_H, z1);
                    d = V(x1, WALL_H, z0);
                }
                pushQuad(m, a, b, c, d, n, 1, WALL_H / CELL, [
                    bake(a),
                    bake(b),
                    bake(c),
                    bake(d)
                ]);
            }
        }
    }
    for (const [kind, m] of buckets){
        if (!m.pos.length) continue;
        const [type, themeStr] = kind.split(':');
        const theme = themeStr;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.norm, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(m.uv, 2));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(m.col, 3));
        disposables.push(geo);
        const texture = camp ? type === 'floor' ? camp.floors : type === 'ceil' ? camp.ceilings : camp.walls : type === 'floor' ? tex.floors[theme] : type === 'ceil' ? tex.ceilings[theme] : tex.walls[theme];
        const wallRepeat = type === 'wall' ? 1 : 1;
        const mat = new THREE.MeshBasicMaterial({
            map: texture,
            vertexColors: true,
            fog: true,
            side: type === 'wall' ? THREE.FrontSide : THREE.DoubleSide
        });
        try { torchLit(mat); } catch (e) {}
        applyRadialFog(mat);
        void wallRepeat;
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = true;
        group.add(mesh);
    }
    const decalGeo = new THREE.PlaneGeometry(CELL * 0.82, CELL * 0.82);
    disposables.push(decalGeo);
    for (const d of map.decors){
        const size = d.kind === 'tendrils' ? CELL : CELL * 0.8;
        const geo = d.kind === 'tendrils' ? new THREE.PlaneGeometry(size, size) : decalGeo;
        if (d.kind === 'tendrils') disposables.push(geo);
        const mat = new THREE.MeshBasicMaterial({
            map: tex.decals[d.kind],
            transparent: true,
            depthWrite: false,
            fog: true
        });
        applyRadialFog(mat);
        if (d.kind === 'lamp') {
            mat.color = new THREE.Color(2.2, 1.9, 1.4);
        }
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(d.x, d.y, d.z);
        mesh.rotation.y = d.facing;
        mesh.renderOrder = 1;
        group.add(mesh);
    }
    const doorMeshes = new Map();
    for (const d of map.doors){
        const geo = new THREE.BoxGeometry(d.axis === 'x' ? 0.5 : CELL * 3, WALL_H * 0.72, d.axis === 'x' ? CELL * 3 : 0.5);
        disposables.push(geo);
        const mat = new THREE.MeshLambertMaterial({
            map: camp?.door ?? tex.door,
            emissive: new THREE.Color(resolved ? CAMPAIGN_DOOR_EMISSIVE[resolved] : 0x2a1000)
        });
        applyRadialFog(mat);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(d.x, WALL_H * 0.72 / 2, d.z);
        group.add(mesh);
        doorMeshes.set(d.id, mesh);
    }
    const plateMeshes = new Map();
    for (const s of map.secrets ?? []){
        const room = map.rooms.find((r)=>r.id === s.roomId);
        const theme = room?.theme ?? 'stone';
        const geo = new THREE.BoxGeometry(s.axis === 'x' ? 0.5 : CELL * 3, WALL_H * 0.72, s.axis === 'x' ? CELL * 3 : 0.5);
        disposables.push(geo);
        const wallTex = camp?.walls ?? tex.walls[theme];
        const mat = new THREE.MeshLambertMaterial({
            map: wallTex
        });
        applyRadialFog(mat);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(s.x, WALL_H * 0.72 / 2, s.z);
        group.add(mesh);
        plateMeshes.set(s.id, mesh);
        const publicFace = room ? secretPlatePublicFace(room, s.cx, s.cz, s.axis) : {
            dx: 0,
            dz: 1
        };
        const crack = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 2.6, WALL_H * 0.55), new THREE.MeshBasicMaterial({
            color: resolved ? SECRET_HINT_COLORS[resolved] : 0xffc850,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: true
        }));
        applyRadialFog(crack.material);
        crack.position.y = 0;
        if (s.axis === 'x') {
            crack.rotation.y = publicFace.dx < 0 ? -Math.PI / 2 : Math.PI / 2;
            crack.position.x = publicFace.dx * 0.28;
        } else {
            crack.rotation.y = publicFace.dz < 0 ? Math.PI : 0;
            crack.position.z = publicFace.dz * 0.28;
        }
        mesh.add(crack);
        if (s.trigger && (s.kind === 'remote-use' || s.kind === 'remote-shoot')) {
            const face = findExposedWallFace(map.grid, map.w, map.h, s.trigger.x, s.trigger.z, publicReach);
            const tx = cellToWorld(s.trigger.x) + (face?.dx ?? 0) * (CELL / 2 + 0.04);
            const tz = cellToWorld(s.trigger.z) + (face?.dz ?? 0) * (CELL / 2 + 0.04);
            const isLever = s.kind === 'remote-use';
            const trig = new THREE.Group();
            if (isLever) {
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), new THREE.MeshLambertMaterial({
                    color: 0x8a7a50
                }));
                arm.position.y = 1.4;
                arm.rotation.z = 0.45;
                trig.add(arm);
                const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({
                    color: 0xffc850
                }));
                knob.position.set(0.22, 1.7, 0);
                trig.add(knob);
            } else {
                const sigil = new THREE.Mesh(new THREE.CircleGeometry(0.45, 12), new THREE.MeshBasicMaterial({
                    color: 0xa24bff,
                    transparent: true,
                    opacity: 0.7,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                    side: THREE.DoubleSide
                }));
                applyRadialFog(sigil.material);
                sigil.position.y = 1.65;
                trig.add(sigil);
            }
            trig.position.set(tx, 0, tz);
            if (face) trig.rotation.y = Math.atan2(face.dx, face.dz);
            group.add(trig);
        }
    }
    const sealMesh = new THREE.Group();
    {
        const geo = new THREE.PlaneGeometry(CELL * 3, CEIL_H);
        disposables.push(geo);
        const mat = new THREE.MeshBasicMaterial({
            color: 0x7a1aff,
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false
        });
        const plane = new THREE.Mesh(geo, mat);
        plane.position.y = CEIL_H / 2;
        sealMesh.add(plane);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 8, 24), new THREE.MeshBasicMaterial({
            color: 0xd7a5ff,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending
        }));
        disposables.push(ring.geometry);
        ring.position.y = 2.2;
        sealMesh.add(ring);
        sealMesh.position.set(map.seal.x, 0, map.seal.z);
        if (map.seal.axis === 'x') sealMesh.rotation.y = Math.PI / 2;
        group.add(sealMesh);
    }
    let sky = null;
    {
        const geo = new THREE.SphereGeometry(380, 24, 16);
        disposables.push(geo);
        const skyMap = camp?.sky ?? tex.sky;
        skyMap.wrapS = THREE.ClampToEdgeWrapping;
        skyMap.wrapT = THREE.ClampToEdgeWrapping;
        const mat = new THREE.MeshBasicMaterial({
            map: skyMap,
            side: THREE.BackSide,
            fog: false,
            depthWrite: false
        });
        sky = new THREE.Mesh(geo, mat);
        sky.frustumCulled = false;
        sky.renderOrder = -1;
        group.add(sky);
    }
    if (camp && resolved) {
        applyCampaignDecor(group, map, resolved, camp, disposables);
    }
    return {
        group,
        doorMeshes,
        plateMeshes,
        sealMesh,
        sky,
        dispose: ()=>{
            disposeOwnedObject(group);
        }
    };
}
