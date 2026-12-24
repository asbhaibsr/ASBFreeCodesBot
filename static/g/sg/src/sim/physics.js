/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { CELL } from './types.js';
export function isSolidCell(state, cx, cz, mode = 'collision') {
    if (cx < 0 || cz < 0 || cx >= state.map.w || cz >= state.map.h) return true;
    if (state.map.grid[cz * state.map.w + cx] === 0) return true;
    for (const d of state.doors){
        const blocks = mode === 'visual' ? !d.opening && d.offset <= 0 : d.offset < 0.65;
        if (blocks) {
            for (const [x, z] of d.cells)if (x === cx && z === cz) return true;
        }
    }
    for (const s of state.secrets){
        const blocks = mode === 'visual' ? !s.opening && s.offset <= 0 : s.offset < 0.65;
        if (blocks) {
            for (const [x, z] of s.cells)if (x === cx && z === cz) return true;
        }
    }
    if (state.sealIntact) {
        for (const [x, z] of state.map.seal.cells)if (x === cx && z === cz) return true;
    }
    return false;
}
export function circleFits(state, x, z, r) {
    const c0x = Math.floor((x - r) / CELL), c1x = Math.floor((x + r) / CELL);
    const c0z = Math.floor((z - r) / CELL), c1z = Math.floor((z + r) / CELL);
    for(let cz = c0z; cz <= c1z; cz++){
        for(let cx = c0x; cx <= c1x; cx++){
            if (!isSolidCell(state, cx, cz)) continue;
            const px = Math.max(cx * CELL, Math.min(x, (cx + 1) * CELL));
            const pz = Math.max(cz * CELL, Math.min(z, (cz + 1) * CELL));
            const dx = x - px, dz = z - pz;
            if (dx * dx + dz * dz < r * r) return false;
        }
    }
    return true;
}
export function moveCircle(state, x, z, dx, dz, r) {
    let nx = x, nz = z;
    if (circleFits(state, x + dx, z, r)) nx = x + dx;
    if (circleFits(state, nx, z + dz, r)) nz = z + dz;
    return {
        x: nx,
        z: nz
    };
}
export function pushCircleOut(state, x, z, r, ox, oz, orad) {
    const dx = x - ox, dz = z - oz;
    const minD = r + orad;
    const d2 = dx * dx + dz * dz;
    if (d2 >= minD * minD) return {
        x,
        z
    };
    if (d2 < 1e-8) return moveCircle(state, x, z, minD, 0, r);
    const d = Math.sqrt(d2);
    const push = minD - d;
    return moveCircle(state, x, z, dx / d * push, dz / d * push, r);
}
export function raycastCylinder(ox, oy, oz, dirX, dirY, dirZ, cx, cz, radius, yMin, yMax, maxDist) {
    if (radius <= 0 || maxDist < 0 || yMax < yMin) return null;
    const fx = ox - cx, fz = oz - cz;
    const a = dirX * dirX + dirZ * dirZ;
    const b = 2 * (fx * dirX + fz * dirZ);
    const c = fx * fx + fz * fz - radius * radius;
    let cyl0, cyl1;
    if (a < 1e-16) {
        if (c > 0) return null;
        cyl0 = -Infinity;
        cyl1 = Infinity;
    } else {
        const disc = b * b - 4 * a * c;
        if (disc < 0) return null;
        const sqrtD = Math.sqrt(disc);
        const inv = 0.5 / a;
        cyl0 = (-b - sqrtD) * inv;
        cyl1 = (-b + sqrtD) * inv;
    }
    let y0, y1;
    if (Math.abs(dirY) < 1e-12) {
        if (oy < yMin || oy > yMax) return null;
        y0 = -Infinity;
        y1 = Infinity;
    } else {
        y0 = (yMin - oy) / dirY;
        y1 = (yMax - oy) / dirY;
        if (y0 > y1) {
            const tmp = y0;
            y0 = y1;
            y1 = tmp;
        }
    }
    const tEnter = cyl0 > y0 ? cyl0 : y0;
    const tExit = cyl1 < y1 ? cyl1 : y1;
    if (tEnter > tExit) return null;
    if (tExit < 0 || tEnter > maxDist) return null;
    if (tEnter < 0) return 0;
    return tEnter;
}
export function raycastWall(state, x0, z0, dirX, dirZ, maxDist, mode = 'collision') {
    let cx = Math.floor(x0 / CELL), cz = Math.floor(z0 / CELL);
    const stepX = dirX > 0 ? 1 : -1;
    const stepZ = dirZ > 0 ? 1 : -1;
    const tDeltaX = dirX !== 0 ? Math.abs(CELL / dirX) : Infinity;
    const tDeltaZ = dirZ !== 0 ? Math.abs(CELL / dirZ) : Infinity;
    let tMaxX = dirX !== 0 ? (dirX > 0 ? (cx + 1) * CELL - x0 : x0 - cx * CELL) / Math.abs(dirX) : Infinity;
    let tMaxZ = dirZ !== 0 ? (dirZ > 0 ? (cz + 1) * CELL - z0 : z0 - cz * CELL) / Math.abs(dirZ) : Infinity;
    if (isSolidCell(state, cx, cz, mode)) return {
        dist: 0,
        x: x0,
        z: z0,
        cell: [
            cx,
            cz
        ]
    };
    let t = 0;
    for(let i = 0; i < 256; i++){
        if (tMaxX < tMaxZ) {
            t = tMaxX;
            tMaxX += tDeltaX;
            cx += stepX;
        } else {
            t = tMaxZ;
            tMaxZ += tDeltaZ;
            cz += stepZ;
        }
        if (t > maxDist) return {
            dist: maxDist,
            x: x0 + dirX * maxDist,
            z: z0 + dirZ * maxDist,
            cell: null
        };
        if (isSolidCell(state, cx, cz, mode)) {
            return {
                dist: t,
                x: x0 + dirX * t,
                z: z0 + dirZ * t,
                cell: [
                    cx,
                    cz
                ]
            };
        }
    }
    return {
        dist: maxDist,
        x: x0 + dirX * maxDist,
        z: z0 + dirZ * maxDist,
        cell: null
    };
}
export function hasLineOfSight(state, x0, z0, x1, z1, mode = 'collision') {
    const dx = x1 - x0, dz = z1 - z0;
    const d = Math.hypot(dx, dz);
    if (d < 0.001) return true;
    const hit = raycastWall(state, x0, z0, dx / d, dz / d, d, mode);
    return hit.dist >= d - 0.01;
}
export function hasVisualLineOfSight(state, x0, z0, x1, z1) {
    return hasLineOfSight(state, x0, z0, x1, z1, 'visual');
}
export function findPath(state, sx, sz, tx, tz) {
    const w = state.map.w, h = state.map.h;
    const start = Math.floor(sz / CELL) * w + Math.floor(sx / CELL);
    const goal = Math.floor(tz / CELL) * w + Math.floor(tx / CELL);
    if (start === goal) return [
        {
            x: tx,
            z: tz
        }
    ];
    const open = [
        start
    ];
    const gScore = new Map([
        [
            start,
            0
        ]
    ]);
    const fScore = new Map([
        [
            start,
            0
        ]
    ]);
    const cameFrom = new Map();
    const goalX = goal % w, goalZ = goal / w | 0;
    const closed = new Set();
    let guard = 0;
    while(open.length && guard++ < 4000){
        let bi = 0;
        for(let i = 1; i < open.length; i++){
            const f = fScore.get(open[i]) ?? Infinity;
            if (f < (fScore.get(open[bi]) ?? Infinity)) bi = i;
        }
        const cur = open.splice(bi, 1)[0];
        if (cur === goal) {
            const path = [];
            let c = cur;
            while(c !== undefined){
                path.push({
                    x: (c % w + 0.5) * CELL,
                    z: ((c / w | 0) + 0.5) * CELL
                });
                c = cameFrom.get(c);
            }
            path.reverse();
            path.shift();
            path[path.length - 1] = {
                x: tx,
                z: tz
            };
            return path;
        }
        closed.add(cur);
        const cx = cur % w, cz = cur / w | 0;
        for (const [dx, dz] of [
            [
                1,
                0
            ],
            [
                -1,
                0
            ],
            [
                0,
                1
            ],
            [
                0,
                -1
            ]
        ]){
            const nx = cx + dx, nz = cz + dz;
            if (nx < 0 || nz < 0 || nx >= w || nz >= h) continue;
            const nk = nz * w + nx;
            if (closed.has(nk)) continue;
            if (isSolidCell(state, nx, nz)) continue;
            const ng = (gScore.get(cur) ?? Infinity) + 1;
            if (ng < (gScore.get(nk) ?? Infinity)) {
                cameFrom.set(nk, cur);
                gScore.set(nk, ng);
                const hEst = Math.abs(nx - goalX) + Math.abs(nz - goalZ);
                fScore.set(nk, ng + hEst * 1.05);
                if (!open.includes(nk)) open.push(nk);
            }
        }
    }
    return null;
}
export function roomAt(map, x, z) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (const r of map.rooms){
        if (cx >= r.x && cx < r.x + r.w && cz >= r.z && cz < r.z + r.h) return r.id;
    }
    return -1;
}
