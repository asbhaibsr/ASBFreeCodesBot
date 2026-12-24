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
function skinPlate() {
    const { c, g } = canvas(64);
    const rng = makeRng('skin-marine-plate').float;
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
function skinSuit() {
    const { c, g } = canvas(64);
    const rng = makeRng('skin-marine-suit').float;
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
function shadowBlob() {
    const { c, g } = canvas(64);
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
}
let cache = null;
export function getPlayerArt() {
    if (cache) return cache;
    cache = {
        plate: toTexture(skinPlate()),
        suit: toTexture(skinSuit()),
        shadow: toTexture(shadowBlob())
    };
    return cache;
}
