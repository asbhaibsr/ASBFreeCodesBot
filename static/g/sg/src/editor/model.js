/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { compileBlueprint, expandDoorCells, stripCosmetics, validateBlueprint } from '../sim/blueprint.js';
import { placeCosmetics } from '../sim/cosmetics.js';
import { makeRng } from '../sim/rng.js';
import { ENEMIES } from '../sim/enemyTypes.js';
import { WEAPONS } from '../sim/weapons.js';
import { CELL, GRID_H, GRID_W, ECONOMY_FLOOR } from '../sim/types.js';
import { encodeBlueprint, decodeBlueprint } from '../sim/mapcodec.js';
export const EDITOR_MIN_ROOM = 3;
export { ECONOMY_FLOOR } from '../sim/types.js';
export const DEFAULT_START_ROOM = {
    x: 36,
    z: 36,
    w: 8,
    h: 8
};
export function emptyBlueprint() {
    const r = DEFAULT_START_ROOM;
    return {
        codec: 1,
        title: 'UNTITLED',
        cosmeticSeed: 1,
        sealBreak: {
            type: 'gun',
            gun: 2
        },
        rooms: [
            {
                id: 0,
                x: r.x,
                z: r.z,
                w: r.w,
                h: r.h,
                theme: 'industrial',
                kind: 'start',
                outdoor: false
            }
        ],
        corridors: [],
        doors: [],
        pickups: [],
        enemies: [],
        playerStart: {
            x: r.x + Math.floor(r.w / 2),
            z: r.z + Math.floor(r.h / 2),
            yaw: Math.PI / 2
        }
    };
}
export function cloneBlueprint(bp) {
    return JSON.parse(JSON.stringify(bp));
}
function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
}
function inGrid(x, z) {
    return x >= 0 && z >= 0 && x < GRID_W && z < GRID_H;
}
function cellKey(x, z) {
    return z * GRID_W + x;
}
function inRoom(r, x, z) {
    return x >= r.x && x < r.x + r.w && z >= r.z && z < r.z + r.h;
}
function roomOrAdjacent(r, x, z) {
    return x >= r.x - 1 && x < r.x + r.w + 1 && z >= r.z - 1 && z < r.z + r.h + 1;
}
function clampRect(r) {
    const x = clamp(r.x, 0, GRID_W - 1);
    const z = clamp(r.z, 0, GRID_H - 1);
    const w = clamp(r.w, 1, GRID_W - x);
    const h = clamp(r.h, 1, GRID_H - z);
    return {
        x,
        z,
        w,
        h
    };
}
function sameRect(a, b) {
    return a.x === b.x && a.z === b.z && a.w === b.w && a.h === b.h;
}
export function carveEditorGrid(bp) {
    const grid = new Uint8Array(GRID_W * GRID_H);
    const carve = (r)=>{
        for(let z = r.z; z < r.z + r.h; z++){
            for(let x = r.x; x < r.x + r.w; x++){
                if (inGrid(x, z)) grid[cellKey(x, z)] = 1;
            }
        }
    };
    for (const r of bp.rooms)carve(r);
    for (const c of bp.corridors)carve(c);
    return grid;
}
export function corridorLegsBetween(a, b) {
    const ax = a.x + Math.floor(a.w / 2), az = a.z + Math.floor(a.h / 2);
    const bx = b.x + Math.floor(b.w / 2), bz = b.z + Math.floor(b.h / 2);
    const legs = [];
    if (ax !== bx) {
        legs.push(clampRect({
            x: Math.min(ax, bx) - 1,
            z: az - 1,
            w: Math.abs(ax - bx) + 3,
            h: 3
        }));
    }
    if (az !== bz) {
        legs.push(clampRect({
            x: bx - 1,
            z: Math.min(az, bz) - 1,
            w: 3,
            h: Math.abs(az - bz) + 3
        }));
    }
    return legs;
}
export function corridorRectFromCells(x0, z0, x1, z1) {
    if (Math.abs(x1 - x0) >= Math.abs(z1 - z0)) {
        const midZ = clamp(Math.round((z0 + z1) / 2) - 1, 0, GRID_H - 3);
        return clampRect({
            x: Math.min(x0, x1),
            z: midZ,
            w: Math.abs(x1 - x0) + 1,
            h: 3
        });
    }
    const midX = clamp(Math.round((x0 + x1) / 2) - 1, 0, GRID_W - 3);
    return clampRect({
        x: midX,
        z: Math.min(z0, z1),
        w: 3,
        h: Math.abs(z1 - z0) + 1
    });
}
export function inferAxis(grid, x, z) {
    const floor = (cx, cz)=>inGrid(cx, cz) && grid[cellKey(cx, cz)] === 1;
    const horiz = (floor(x, z - 1) ? 1 : 0) + (floor(x, z + 1) ? 1 : 0);
    const vert = (floor(x - 1, z) ? 1 : 0) + (floor(x + 1, z) ? 1 : 0);
    return horiz >= vert ? 'x' : 'z';
}
export function economyWarning(bp) {
    let enemyHp = 0;
    for (const e of bp.enemies)enemyHp += ENEMIES[e.type]?.hp ?? 0;
    if (enemyHp <= 0) return null;
    let dmg = WEAPONS[0].spawnAmmo * WEAPONS[0].damage;
    for (const pk of bp.pickups){
        if (pk.kind === 'ammo') {
            const w = WEAPONS.find((g)=>g.ammo === (pk.ammoType ?? 'bullets')) ?? WEAPONS[0];
            dmg += (pk.amount ?? w.boxAmmo) * w.damage;
        } else if (pk.kind === 'gun') {
            const w = WEAPONS[(pk.gun ?? 2) - 1] ?? WEAPONS[0];
            dmg += w.spawnAmmo * w.damage;
        }
    }
    if (dmg < enemyHp * ECONOMY_FLOOR) {
        return `economy ${dmg.toFixed(0)} dmg vs ${(enemyHp * ECONOMY_FLOOR).toFixed(0)} needed (2.2× HP)`;
    }
    return null;
}
export function validateEditor(bp) {
    const errors = validateBlueprint(bp);
    const warn = economyWarning(bp);
    return {
        errors,
        warnings: warn ? [
            warn
        ] : []
    };
}
export function previewCosmeticDots(bp) {
    if (!bp.rooms.length) return [];
    const grid = carveEditorGrid(bp);
    const rooms = bp.rooms.map((r)=>({
            id: r.id,
            x: r.x,
            z: r.z,
            w: r.w,
            h: r.h,
            cx: (r.x + r.w / 2) * CELL,
            cz: (r.z + r.h / 2) * CELL,
            theme: r.theme,
            outdoor: r.outdoor,
            kind: r.kind,
            routeDist: 0
        }));
    const placed = placeCosmetics(grid, rooms, makeRng(`cos|${bp.cosmeticSeed >>> 0}`));
    const dots = [];
    for (const l of placed.lights){
        dots.push({
            x: l.x / CELL,
            z: l.z / CELL,
            kind: 'light'
        });
    }
    for (const d of placed.decors){
        dots.push({
            x: d.x / CELL,
            z: d.z / CELL,
            kind: 'decor'
        });
    }
    return dots;
}
export class EditorDoc {
    bp;
    libraryId = null;
    constructor(bp){
        this.bp = bp ? cloneBlueprint(bp) : emptyBlueprint();
    }
    snapshot() {
        return cloneBlueprint(this.bp);
    }
    load(bp, libraryId = null) {
        this.bp = cloneBlueprint(bp);
        if (!this.bp.rooms) this.bp.rooms = [];
        if (!this.bp.corridors) this.bp.corridors = [];
        if (!this.bp.doors) this.bp.doors = [];
        if (!this.bp.pickups) this.bp.pickups = [];
        if (!this.bp.enemies) this.bp.enemies = [];
        if (!this.bp.secrets) this.bp.secrets = [];
        this.libraryId = libraryId;
    }
    reset() {
        this.bp = emptyBlueprint();
        this.libraryId = null;
    }
    setTitle(title) {
        this.bp.title = title.slice(0, 40) || 'UNTITLED';
    }
    setCosmeticSeed(seed) {
        this.bp.cosmeticSeed = seed >>> 0;
    }
    setSealBreak(sb) {
        this.bp.sealBreak = sb.type === 'key' ? {
            type: 'key'
        } : {
            type: 'gun',
            gun: clamp(sb.gun, 1, 7)
        };
    }
    setSealBreakMessage(msg) {
        const t = msg.trim().slice(0, 80);
        if (t) this.bp.sealBreakMessage = t;
        else delete this.bp.sealBreakMessage;
    }
    nextRoomId() {
        let max = -1;
        for (const r of this.bp.rooms)if (r.id > max) max = r.id;
        return max + 1;
    }
    roomAt(x, z) {
        let best = null;
        for (const r of this.bp.rooms){
            if (!inRoom(r, x, z)) continue;
            if (!best || r.w * r.h < best.w * best.h) best = r;
        }
        return best;
    }
    roomIdForCell(x, z) {
        const inside = this.roomAt(x, z);
        if (inside) return inside.id;
        let best = null;
        for (const r of this.bp.rooms){
            if (!roomOrAdjacent(r, x, z)) continue;
            if (!best || r.w * r.h < best.w * best.h) best = r;
        }
        return best ? best.id : null;
    }
    stampRoom(opts) {
        const kind = opts.kind ?? 'spine';
        const theme = opts.theme ?? 'industrial';
        let { x, z, w, h } = opts;
        w = Math.max(EDITOR_MIN_ROOM, w);
        h = Math.max(EDITOR_MIN_ROOM, h);
        const rect = clampRect({
            x,
            z,
            w,
            h
        });
        if (rect.w < EDITOR_MIN_ROOM || rect.h < EDITOR_MIN_ROOM) return null;
        if (kind === 'start' || kind === 'arena' || kind === 'antechamber') {
            for (const r of this.bp.rooms){
                if (r.kind === kind) r.kind = 'spine';
            }
        }
        const room = {
            id: this.nextRoomId(),
            x: rect.x,
            z: rect.z,
            w: rect.w,
            h: rect.h,
            theme,
            kind,
            outdoor: !!opts.outdoor
        };
        this.bp.rooms.push(room);
        return room;
    }
    linkRooms(aId, bId) {
        const a = this.bp.rooms.find((r)=>r.id === aId);
        const b = this.bp.rooms.find((r)=>r.id === bId);
        if (!a || !b || a.id === b.id) return [];
        const legs = corridorLegsBetween(a, b);
        const added = [];
        for (const leg of legs){
            if (this.bp.corridors.some((c)=>sameRect(c, leg))) continue;
            this.bp.corridors.push(leg);
            added.push(leg);
        }
        return added;
    }
    stampCorridorRect(rect) {
        const c = clampRect(rect);
        if (!this.bp.corridors.some((ex)=>sameRect(ex, c))) this.bp.corridors.push(c);
        return c;
    }
    applyCorridorClicks(x0, z0, x1, z1) {
        const ra = this.roomAt(x0, z0);
        const rb = this.roomAt(x1, z1);
        if (ra && rb && ra.id !== rb.id) return this.linkRooms(ra.id, rb.id);
        return [
            this.stampCorridorRect(corridorRectFromCells(x0, z0, x1, z1))
        ];
    }
    stampDoor(cx, cz, axis, locked = false) {
        if (!inGrid(cx, cz)) return;
        const grid = carveEditorGrid(this.bp);
        const ax = axis ?? inferAxis(grid, cx, cz);
        if (this.bp.doors.some((d)=>d.cx === cx && d.cz === cz && d.axis === ax)) {
            this.bp.doors = this.bp.doors.filter((d)=>!(d.cx === cx && d.cz === cz && d.axis === ax));
            return;
        }
        this.bp.doors.push({
            cx,
            cz,
            axis: ax,
            locked
        });
    }
    stampSeal(cx, cz, axis) {
        if (!inGrid(cx, cz)) return;
        const grid = carveEditorGrid(this.bp);
        const ax = axis ?? inferAxis(grid, cx, cz);
        this.bp.seal = {
            cells: expandDoorCells(cx, cz, ax),
            axis: ax
        };
    }
    clearSealOverride() {
        delete this.bp.seal;
    }
    stampPickup(p) {
        const roomId = p.roomId ?? this.roomIdForCell(p.x, p.z);
        if (roomId === null) return false;
        if (!inGrid(p.x, p.z)) return false;
        if (p.kind === 'key') {
            this.bp.pickups = this.bp.pickups.filter((pk)=>pk.kind !== 'key');
        }
        if (p.kind === 'gun') {
            const gun = clamp(p.gun ?? 2, 2, 7);
            this.bp.pickups = this.bp.pickups.filter((pk)=>!(pk.kind === 'gun' && pk.gun === gun));
            this.bp.pickups.push({
                kind: 'gun',
                gun,
                x: p.x,
                z: p.z,
                roomId
            });
            return true;
        }
        const next = {
            kind: p.kind,
            x: p.x,
            z: p.z,
            roomId
        };
        if (p.kind === 'ammo') {
            next.ammoType = p.ammoType ?? 'bullets';
            if (p.amount) next.amount = p.amount;
        }
        if (p.kind === 'powerup') next.powerup = p.powerup ?? 'ward';
        this.bp.pickups.push(next);
        return true;
    }
    stampEnemy(type, x, z, yaw = 0) {
        const roomId = this.roomIdForCell(x, z);
        if (roomId === null || !inGrid(x, z)) return false;
        this.bp.enemies.push({
            type,
            x,
            z,
            yaw,
            roomId
        });
        return true;
    }
    setPlayerStart(x, z, yaw = Math.PI / 2) {
        if (!inGrid(x, z)) return false;
        this.bp.playerStart = {
            x,
            z,
            yaw
        };
        return true;
    }
    eraseAt(x, z) {
        if (!inGrid(x, z)) return null;
        const ei = this.bp.enemies.findIndex((e)=>e.x === x && e.z === z);
        if (ei >= 0) {
            this.bp.enemies.splice(ei, 1);
            return 'enemy';
        }
        const pi = this.bp.pickups.findIndex((p)=>p.x === x && p.z === z);
        if (pi >= 0) {
            this.bp.pickups.splice(pi, 1);
            return 'pickup';
        }
        if (this.bp.playerStart && this.bp.playerStart.x === x && this.bp.playerStart.z === z) {
            delete this.bp.playerStart;
            return 'start';
        }
        const di = this.bp.doors.findIndex((d)=>{
            const cells = expandDoorCells(d.cx, d.cz, d.axis);
            return cells.some(([cx, cz])=>cx === x && cz === z) || d.cx === x && d.cz === z;
        });
        if (di >= 0) {
            this.bp.doors.splice(di, 1);
            return 'door';
        }
        if (this.bp.seal?.cells.some(([cx, cz])=>cx === x && cz === z)) {
            this.clearSealOverride();
            return 'seal';
        }
        const room = this.roomAt(x, z);
        if (room) {
            const starts = this.bp.rooms.filter((r)=>r.kind === 'start');
            if (room.kind === 'start' && starts.length <= 1) {
                return 'blocked-start';
            }
            this.bp.rooms = this.bp.rooms.filter((r)=>r.id !== room.id);
            this.bp.pickups = this.bp.pickups.filter((p)=>p.roomId !== room.id);
            this.bp.enemies = this.bp.enemies.filter((e)=>e.roomId !== room.id);
            return 'room';
        }
        const ci = this.bp.corridors.findIndex((c)=>inRoom(c, x, z));
        if (ci >= 0) {
            this.bp.corridors.splice(ci, 1);
            return 'corridor';
        }
        return null;
    }
    validate() {
        return validateEditor(this.bp);
    }
    compile() {
        return compileBlueprint(this.bp);
    }
    encode() {
        return encodeBlueprint(stripCosmetics(this.bp));
    }
    static decode(code) {
        return decodeBlueprint(code);
    }
}
