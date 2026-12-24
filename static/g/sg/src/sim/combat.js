/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { isSolidCell, raycastCylinder, raycastWall } from './physics.js';
import { CELL } from './types.js';
export function spreadDir(dirX, dirY, dirZ, a, r) {
    const rightX = dirZ, rightZ = -dirX;
    const rl = Math.hypot(rightX, rightZ) || 1;
    const rxn = rightX / rl, rzn = rightZ / rl;
    const ca = Math.cos(a) * r;
    const sa = Math.sin(a) * r;
    let sx = dirX + rxn * ca;
    let sy = dirY + sa;
    let sz = dirZ + rzn * ca;
    const sl = Math.hypot(sx, sy, sz);
    if (sl > 1e-12) {
        sx /= sl;
        sy /= sl;
        sz /= sl;
    }
    return {
        dirX: sx,
        dirY: sy,
        dirZ: sz
    };
}
export function damageAtRange(w, t, base) {
    if (t <= w.falloffStart) return base;
    if (t >= w.falloffEnd) return base * w.falloffMin;
    const f = (t - w.falloffStart) / (w.falloffEnd - w.falloffStart);
    return base * (1 - f * (1 - w.falloffMin));
}
export function sweepHitscan(solid, ox, oy, oz, dirX, dirY, dirZ, maxRange, bodies) {
    const wall = raycastWall(solid, ox, oz, dirX, dirZ, maxRange);
    const maxD = Math.min(wall.dist, maxRange);
    let tracerD = maxD;
    if (dirY < -1e-8) {
        const tFloor = (0 - oy) / dirY;
        if (tFloor > 0) tracerD = Math.min(tracerD, tFloor);
    }
    const hits = [];
    for (const b of bodies){
        const t = raycastCylinder(ox, oy, oz, dirX, dirY, dirZ, b.x, b.z, b.radius, b.yMin, b.yMax, maxD + 0.45);
        if (t === null) continue;
        hits.push({
            id: b.id,
            t
        });
    }
    hits.sort((a, b)=>a.t - b.t);
    return {
        wall,
        hits,
        tracerEnd: tracerD
    };
}
export function integrateProjectile(solid, p, dt, bodies) {
    p.vy -= p.gravity * dt;
    const nx = p.x + p.vx * dt;
    const ny = p.y + p.vy * dt;
    const nz = p.z + p.vz * dt;
    const hitCell = [
        Math.floor(nx / CELL),
        Math.floor(nz / CELL)
    ];
    if (isSolidCell(solid, hitCell[0], hitCell[1])) {
        return {
            kind: 'wall',
            x: p.x,
            y: p.y,
            z: p.z,
            hitCell
        };
    }
    if (ny <= p.radius && p.gravity > 0) {
        return {
            kind: 'ground',
            x: p.x,
            y: p.y,
            z: p.z,
            hitCell
        };
    }
    const span = Math.hypot(nx - p.x, ny - p.y, nz - p.z);
    if (span < 1e-12) {
        let best = null;
        let bestT = 0;
        for (const b of bodies){
            const dx = b.x - nx;
            const dz = b.z - nz;
            const rr = b.radius;
            if (dx * dx + dz * dz < rr * rr && ny >= b.yMin && ny <= b.yMax) {
                const t = 0;
                if (t !== null && t <= bestT) best = b;
            }
        }
        if (best) {
            return {
                kind: 'body',
                bodyId: best.id,
                x: p.x,
                y: p.y,
                z: p.z,
                hitCell
            };
        }
    } else {
        const inv = 1 / span;
        const pdx = (nx - p.x) * inv;
        const pdy = (ny - p.y) * inv;
        const pdz = (nz - p.z) * inv;
        let bestT = span;
        let best = null;
        for (const b of bodies){
            const t = raycastCylinder(p.x, p.y, p.z, pdx, pdy, pdz, b.x, b.z, b.radius, b.yMin, b.yMax, span);
            if (t === null) continue;
            if (t !== null && t <= bestT) {
                bestT = t;
                best = b;
            }
        }
        if (best) {
            p.x += pdx * bestT;
            p.y += pdy * bestT;
            p.z += pdz * bestT;
            return {
                kind: 'body',
                bodyId: best.id,
                x: p.x,
                y: p.y,
                z: p.z,
                hitCell
            };
        }
    }
    p.x = nx;
    p.y = ny;
    p.z = nz;
    return null;
}
export function splashFactors(px, pz, radius, bodies) {
    const out = [];
    for (const b of bodies){
        const d = Math.hypot(b.x - px, b.z - pz);
        if (d >= radius + b.radius) continue;
        const f = 1 - Math.max(0, d - b.radius) / radius;
        out.push({
            id: b.id,
            factor: Math.max(0.25, f)
        });
    }
    return out;
}
