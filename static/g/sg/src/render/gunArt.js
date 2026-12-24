/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { makeRng } from '../sim/rng.js';
function canvas(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    return {
        c,
        g
    };
}
function toTexture(c, repeat = 1) {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapLinearFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function noise(g, size, rng, amount, alpha) {
    for(let i = 0; i < amount; i++){
        const x = rng() * size, y = rng() * size;
        const v = rng() * 255 | 0;
        g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
        g.fillRect(x, y, 1 + (rng() * 2 | 0), 1 + (rng() * 2 | 0));
    }
}
function skinGunmetal() {
    const { c, g } = canvas(64);
    const rng = makeRng('gun-gunmetal').float;
    g.fillStyle = '#c4c8cc';
    g.fillRect(0, 0, 64, 64);
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.2)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(24,26,30,0.26)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    for(let y = 0; y < 64; y += 1){
        const a = rng() < 0.18 ? 0.16 : 0.06;
        g.fillStyle = rng() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(30,34,40,${a})`;
        g.fillRect(0, y, 64, 1);
    }
    for (const x of [
        9,
        53
    ]){
        g.fillStyle = 'rgba(30,34,40,0.55)';
        g.fillRect(x, 0, 2, 64);
        g.fillStyle = 'rgba(255,255,255,0.4)';
        g.fillRect(x + 2, 0, 1, 64);
    }
    for(let i = 0; i < 10; i++){
        const x = rng() * 64, y = rng() * 64, len = 4 + rng() * 10, a = (rng() - 0.5) * 0.5;
        g.strokeStyle = rng() < 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(40,44,50,0.4)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
    }
    noise(g, 64, rng, 180, 0.07);
    return c;
}
function skinGrip() {
    const { c, g } = canvas(64);
    const rng = makeRng('gun-grip').float;
    g.fillStyle = '#cdbaa6';
    g.fillRect(0, 0, 64, 64);
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(40,30,24,0.22)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    g.lineWidth = 1.2;
    for(let k = -64; k < 128; k += 6){
        g.strokeStyle = 'rgba(50,36,28,0.42)';
        g.beginPath();
        g.moveTo(k, 0);
        g.lineTo(k + 64, 64);
        g.stroke();
        g.beginPath();
        g.moveTo(k + 64, 0);
        g.lineTo(k, 64);
        g.stroke();
    }
    g.fillStyle = '#c3b09c';
    g.fillRect(0, 0, 64, 4);
    g.fillRect(0, 60, 64, 4);
    g.fillRect(0, 0, 4, 64);
    g.fillRect(60, 0, 4, 64);
    g.strokeStyle = 'rgba(40,28,22,0.55)';
    g.lineWidth = 1;
    g.strokeRect(4.5, 4.5, 55, 55);
    noise(g, 64, rng, 160, 0.08);
    return c;
}
function skinGlove() {
    const { c, g } = canvas(64);
    const rng = makeRng('gun-glove').float;
    g.fillStyle = '#3c4047';
    g.fillRect(0, 0, 64, 64);
    for(let y = 2; y < 64; y += 8){
        g.fillStyle = 'rgba(10,12,14,0.7)';
        g.fillRect(0, y + 3, 64, 2);
        g.fillStyle = 'rgba(130,136,144,0.35)';
        g.fillRect(0, y, 64, 1);
    }
    for (const x of [
        16,
        48
    ]){
        g.fillStyle = 'rgba(12,14,16,0.65)';
        g.fillRect(x, 0, 2, 64);
        g.fillStyle = 'rgba(90,96,104,0.25)';
        g.fillRect(x + 2, 0, 1, 64);
    }
    noise(g, 64, rng, 220, 0.1);
    return c;
}
function skinGauntlet() {
    const { c, g } = canvas(64);
    const rng = makeRng('gun-gauntlet').float;
    g.fillStyle = '#dedcd4';
    g.fillRect(0, 0, 64, 64);
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.18)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(30,32,36,0.22)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    for (const x of [
        21,
        43
    ]){
        g.fillStyle = 'rgba(40,44,48,0.6)';
        g.fillRect(x, 0, 2, 64);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x + 2, 0, 1, 64);
    }
    g.fillStyle = 'rgba(40,44,48,0.6)';
    g.fillRect(0, 31, 64, 2);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(0, 33, 64, 1);
    for (const [x, y] of [
        [
            21,
            31
        ],
        [
            43,
            31
        ],
        [
            10,
            6
        ],
        [
            32,
            6
        ],
        [
            54,
            6
        ],
        [
            10,
            58
        ],
        [
            32,
            58
        ],
        [
            54,
            58
        ]
    ]){
        g.fillStyle = 'rgba(30,32,36,0.7)';
        g.beginPath();
        g.arc(x + 1, y + 1, 1.8, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.beginPath();
        g.arc(x + 0.5, y + 0.5, 0.9, 0, Math.PI * 2);
        g.fill();
    }
    for(let i = 0; i < 14; i++){
        const x = rng() * 64, y = rng() * 64, len = 3 + rng() * 9, a = (rng() - 0.5) * 1.2;
        g.strokeStyle = rng() < 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(50,54,60,0.4)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
    }
    noise(g, 64, rng, 200, 0.07);
    return c;
}
let cache = null;
export function getGunArt() {
    if (cache) return cache;
    cache = {
        gunmetal: toTexture(skinGunmetal()),
        grip: toTexture(skinGrip()),
        glove: toTexture(skinGlove()),
        gauntlet: toTexture(skinGauntlet())
    };
    return cache;
}
export const GUN_FLASH = [
    0xffe2a0,
    0xffc23a,
    0xffd28a,
    0xb8ff7a,
    0x9aff5a,
    0x9ff4ff,
    0xb44dff
];
export function gunPalette() {
    const art = getGunArt();
    return {
        steel: new THREE.MeshLambertMaterial({
            map: art.gunmetal,
            color: 0x9ea4aa
        }),
        iron: new THREE.MeshLambertMaterial({
            color: 0x1c1e22
        }),
        grip: new THREE.MeshLambertMaterial({
            map: art.grip,
            color: 0x6e5646
        }),
        glove: new THREE.MeshLambertMaterial({
            map: art.glove,
            color: 0xffffff
        }),
        gauntlet: new THREE.MeshLambertMaterial({
            map: art.gauntlet,
            color: 0x848c84
        }),
        hot: (color)=>new THREE.MeshBasicMaterial({
                color
            })
    };
}
