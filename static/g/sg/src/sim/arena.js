/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { makeRng } from './rng.js';
import { CELL, PLAYER_EYE, PLAYER_HEIGHT, PLAYER_RADIUS, cellToWorld } from './types.js';
import { STEP_DT, emptyInput } from './sim.js';
import { WEAPONS } from './weapons.js';
import { DIFFICULTIES } from './difficulty.js';
import { aimDirFromLook } from './aim.js';
import { circleFits, moveCircle, pushCircleOut } from './physics.js';
import { spreadDir, damageAtRange, sweepHitscan, integrateProjectile, splashFactors } from './combat.js';
import { generateArena } from './arenagen.js';
import { createPowerupState } from './powerups.js';
import { ARENA_DEATH_LOCKOUT, ARENA_GEN_VERSION, ARENA_IDLE_S, ARENA_LAST_HIT_S, ARENA_MAX_PLAYERS, ARENA_MIN_SPAWN_DIST, ARENA_RESPAWN, ARENA_SPAWN_PROTECT } from './arenaConstants.js';
export class ArenaSim {
    map;
    doors = [];
    secrets = [];
    sealIntact = false;
    time = 0;
    tick = 0;
    players = [];
    projectiles = [];
    pickups = [];
    events = [];
    rng;
    seed;
    nextPlayerId = 0;
    nextColorIndex = 0;
    nextProjectileId = 1;
    nextShotId = 1;
    spawnCells = [];
    explored;
    secretCell;
    powerups;
    constructor(seed){
        this.seed = seed;
        this.map = generateArena(seed);
        this.rng = makeRng(`arena|${seed}|v${ARENA_GEN_VERSION}`);
        this.powerups = createPowerupState();
        this.explored = new Uint8Array(this.map.w * this.map.h).fill(1);
        this.secretCell = new Uint8Array(this.map.w * this.map.h);
        this.pickups = this.map.pickups.map((p)=>({
                ...p,
                taken: false,
                respawnAt: 0
            }));
        for(let cz = 0; cz < this.map.h; cz++){
            for(let cx = 0; cx < this.map.w; cx++){
                if (this.map.grid[cz * this.map.w + cx] !== 1) continue;
                if (!this.map.rooms.some((r)=>cx >= r.x && cx < r.x + r.w && cz >= r.z && cz < r.z + r.h)) continue;
                const x = cellToWorld(cx);
                const z = cellToWorld(cz);
                if (!circleFits(this, x, z, PLAYER_RADIUS)) continue;
                this.spawnCells.push({
                    cx,
                    cz
                });
            }
        }
        if (!this.spawnCells.length) {
            this.spawnCells.push({
                cx: this.map.rooms[0]?.x ?? 1,
                cz: this.map.rooms[0]?.z ?? 1
            });
        }
    }
    sanitizeName(input) {
        const t = input.trim();
        const ok = t.length >= 2 && t.length <= 16 && /^[A-Za-z0-9][A-Za-z0-9 _\\-]*$/.test(t);
        return ok ? t : 'PLAYER';
    }
    join(name) {
        if (this.players.length >= ARENA_MAX_PLAYERS) return 'full';
        const base = this.sanitizeName(name);
        let candidate = base;
        let suffix = 2;
        const liveNames = new Set(this.players.map((p)=>p.name));
        while(liveNames.has(candidate)){
            candidate = `${base} (${suffix++})`;
        }
        const p = {
            id: this.nextPlayerId++,
            name: candidate,
            colorIndex: this.nextColorIndex++ % ARENA_MAX_PLAYERS,
            x: 0,
            z: 0,
            yaw: 0,
            pitch: 0,
            hp: 100,
            gun: 1,
            owned: [
                false,
                true,
                false,
                false,
                false,
                false,
                false,
                false
            ],
            ammo: {
                bullets: WEAPONS[0].spawnAmmo,
                shells: 0,
                nails: 0,
                grenades: 0,
                cores: 0,
                void: 0
            },
            fireCd: 0,
            dryCd: 0,
            bloom: 0,
            alive: true,
            deathTimer: 0,
            protectUntil: 0,
            spawnCount: 0,
            frags: 0,
            deaths: 0,
            lastHitBy: null,
            input: {
                ...emptyInput(),
                yaw: 0,
                pitch: 0
            },
            queued: [],
            queuedSeqs: [],
            lastSeq: 0,
            lastQueuedSeq: 0,
            idleFor: 0,
            corpse: null,
            kicked: false
        };
        this.respawn(p);
        this.events.push({
            t: 'playerJoin',
            id: p.id,
            name: p.name,
            colorIndex: p.colorIndex
        });
        this.players.push(p);
        return p;
    }
    leave(id) {
        const idx = this.players.findIndex((p)=>p.id === id);
        if (idx < 0) return;
        this.players.splice(idx, 1);
        this.events.push({
            t: 'playerLeave',
            id
        });
    }
    pushInput(id, spawnCount, seq, inputs) {
        const p = this.players.find((pp)=>pp.id === id);
        if (!p || !p.alive || spawnCount !== p.spawnCount) return;
        for(let i = 0; i < inputs.length; i++){
            const s = seq + i;
            if (s <= p.lastQueuedSeq) continue;
            if (s !== p.lastQueuedSeq + 1) break;
            const raw = inputs[i];
            const frame = {
                ...raw,
                moveX: Math.max(-1, Math.min(1, raw.moveX)),
                moveZ: Math.max(-1, Math.min(1, raw.moveZ)),
                pitch: Math.max(-Math.PI / 2, Math.min(Math.PI / 2, raw.pitch))
            };
            if (p.queued.length >= 8) break;
            p.queued.push(frame);
            p.queuedSeqs.push(s);
            p.lastQueuedSeq = s;
            p.input = frame;
        }
    }
    weaponDamageBase(w) {
        return w.damage * DIFFICULTIES.normal.playerDamageOut;
    }
    step(dt = STEP_DT) {
        if (this.players.length === 0) return;
        this.time += dt;
        this.tick++;
        for (const p of this.players){
            if (!p.alive) {
                p.deathTimer -= dt;
                if (p.deathTimer <= 0) this.respawn(p);
                continue;
            }
            if (p.queued.length) {
                p.input = p.queued.shift();
                p.lastSeq = p.queuedSeqs.shift() ?? p.lastSeq;
            } else {
                p.input = {
                    ...emptyInput(),
                    yaw: p.input.yaw,
                    pitch: p.input.pitch
                };
            }
            const prevYaw = p.yaw;
            const prevPitch = p.pitch;
            p.yaw = p.input.yaw;
            p.pitch = p.input.pitch;
            const speed = 6.5;
            const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
            const rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
            let dx = fx * p.input.moveZ + rx * p.input.moveX;
            let dz = fz * p.input.moveZ + rz * p.input.moveX;
            const len = Math.hypot(dx, dz);
            if (len > 1) {
                dx /= len;
                dz /= len;
            }
            const moved = moveCircle(this, p.x, p.z, dx * speed * dt, dz * speed * dt, PLAYER_RADIUS);
            p.x = moved.x;
            p.z = moved.z;
            for (const other of this.players){
                if (!other.alive || other.id === p.id) continue;
                const out = pushCircleOut(this, p.x, p.z, PLAYER_RADIUS, other.x, other.z, PLAYER_RADIUS);
                p.x = out.x;
                p.z = out.z;
            }
            p.fireCd = Math.max(0, p.fireCd - dt);
            p.dryCd = Math.max(0, p.dryCd - dt);
            if (!p.input.fire) p.bloom = Math.max(0, p.bloom - dt * 0.9);
            if (p.input.switchGun !== null && p.input.switchGun >= 1 && p.input.switchGun <= 7) {
                const g = p.input.switchGun;
                if (p.owned[g]) p.gun = g;
            }
            if (p.input.fire) {
                this.tryFire(p);
            }
            this.checkPickups(p);
            const movedEnough = Math.abs(p.input.moveX) > 1e-6 || Math.abs(p.input.moveZ) > 1e-6;
            const lookChanged = Math.abs(p.yaw - prevYaw) > 1e-8 || Math.abs(p.pitch - prevPitch) > 1e-8;
            if (!movedEnough && !p.input.fire && !lookChanged) p.idleFor += dt;
            else p.idleFor = 0;
            if (!p.kicked && p.idleFor >= ARENA_IDLE_S) {
                p.kicked = true;
                this.events.push({
                    t: 'kick',
                    id: p.id,
                    reason: 'idle'
                });
            }
        }
        this.stepProjectiles(dt);
        for (const pk of this.pickups){
            if (pk.taken && this.time >= pk.respawnAt) {
                pk.taken = false;
                this.events.push({
                    t: 'padRespawn',
                    id: pk.id
                });
            }
        }
    }
    ownedMask(p) {
        let mask = 0;
        for(let g = 1; g <= 7; g++)if (p.owned[g]) mask |= 1 << g - 1;
        return mask;
    }
    snapshot() {
        return {
            tick: this.tick,
            players: this.players.map((p)=>({
                    id: p.id,
                    name: p.name,
                    colorIndex: p.colorIndex,
                    x: p.x,
                    z: p.z,
                    yaw: p.yaw,
                    pitch: p.pitch,
                    hp: p.alive ? p.hp : 0,
                    gun: p.gun,
                    ownedMask: this.ownedMask(p),
                    alive: p.alive,
                    protect: Math.max(0, p.protectUntil - this.time),
                    frags: p.frags,
                    deaths: p.deaths,
                    spawnCount: p.spawnCount,
                    lastSeq: p.lastSeq,
                    ammo: {
                        ...p.ammo
                    }
                })),
            projectiles: this.projectiles.map((pr)=>({
                    id: pr.id,
                    ownerId: pr.ownerId,
                    kind: pr.kind,
                    x: pr.x,
                    y: pr.y,
                    z: pr.z,
                    vx: pr.vx,
                    vy: pr.vy,
                    vz: pr.vz,
                    gravity: pr.gravity,
                    radius: pr.radius,
                    age: pr.age
                })),
            pickups: this.pickups.map((pk)=>({
                    id: pk.id,
                    taken: pk.taken
                }))
        };
    }
    takeEvents() {
        const e = this.events;
        this.events = [];
        return e;
    }
    respawn(p) {
        p.alive = true;
        p.deathTimer = 0;
        p.hp = 100;
        p.gun = 1;
        p.owned = [
            false,
            true,
            false,
            false,
            false,
            false,
            false,
            false
        ];
        p.ammo = {
            bullets: WEAPONS[0].spawnAmmo,
            shells: 0,
            nails: 0,
            grenades: 0,
            cores: 0,
            void: 0
        };
        p.fireCd = 0;
        p.dryCd = 0;
        p.bloom = 0;
        p.lastHitBy = null;
        p.idleFor = 0;
        p.kicked = false;
        const spawnRng = makeRng(`spawn|${this.seed}|${p.id}|${p.spawnCount}`);
        p.spawnCount++;
        const prev = p.corpse ? {
            cx: Math.floor(p.corpse.x / CELL),
            cz: Math.floor(p.corpse.z / CELL)
        } : null;
        let best = this.spawnCells[spawnRng.int(this.spawnCells.length)];
        let bestDist = -Infinity;
        const living = this.players.filter((q)=>q.id !== p.id && q.alive);
        for(let i = 0; i < 12; i++){
            const c = this.spawnCells[spawnRng.int(this.spawnCells.length)];
            if (prev && c.cx === prev.cx && c.cz === prev.cz) continue;
            let nearest = Infinity;
            for (const q of living){
                const d = Math.hypot(cellToWorld(c.cx) - q.x, cellToWorld(c.cz) - q.z);
                nearest = Math.min(nearest, d);
            }
            if (!living.length) nearest = ARENA_MIN_SPAWN_DIST + 1;
            if (nearest > bestDist) {
                bestDist = nearest;
                best = c;
            }
            if (bestDist >= ARENA_MIN_SPAWN_DIST && i >= 3) break;
        }
        if (prev && best.cx === prev.cx && best.cz === prev.cz && this.spawnCells.length > 1) {
            for(let i = 0; i < this.spawnCells.length; i++){
                const c = this.spawnCells[i];
                if (c.cx === prev.cx && c.cz === prev.cz) continue;
                best = c;
                break;
            }
        }
        p.x = cellToWorld(best.cx);
        p.z = cellToWorld(best.cz);
        p.yaw = spawnRng.float() * Math.PI * 2;
        p.pitch = 0;
        p.protectUntil = this.time + ARENA_SPAWN_PROTECT;
        p.corpse = {
            x: p.x,
            z: p.z,
            yaw: p.yaw
        };
        p.input = {
            ...emptyInput(),
            yaw: p.yaw,
            pitch: p.pitch,
            switchGun: null
        };
        p.queued = [];
        p.queuedSeqs = [];
        p.lastSeq = 0;
        p.lastQueuedSeq = 0;
        this.events.push({
            t: 'playerSpawn',
            id: p.id
        });
    }
    tryFire(p) {
        if (p.fireCd > 0) return;
        const w = WEAPONS[p.gun - 1];
        const ammoKey = w.ammo;
        if (p.ammo[ammoKey] <= 0) {
            if (p.dryCd <= 0) {
                this.events.push({
                    t: 'dryfire',
                    id: p.id,
                    gun: p.gun
                });
                p.dryCd = 0.45;
            }
            p.fireCd = 0.25;
            return;
        }
        if (p.protectUntil > this.time) p.protectUntil = this.time;
        p.ammo[ammoKey] -= 1;
        p.fireCd = w.fireInterval;
        this.events.push({
            t: 'shot',
            id: p.id,
            shotId: this.nextShotId++,
            spawnCount: p.spawnCount,
            inputSeq: p.lastSeq,
            gun: p.gun,
            x: p.x,
            z: p.z,
            yaw: p.yaw,
            pitch: p.pitch
        });
        const composed = aimDirFromLook(p.yaw, p.pitch);
        const dirBase = composed;
        const eye = PLAYER_EYE;
        const baseDamage = this.weaponDamageBase(w);
        if (w.hitscan) {
            for(let pellet = 0; pellet < w.pellets; pellet++){
                let sx = dirBase.dirX;
                let sy = dirBase.dirY;
                let sz = dirBase.dirZ;
                const spread = w.spread + (w.id === 3 ? p.bloom : 0);
                if (spread > 0) {
                    const a = this.rng.float() * Math.PI * 2;
                    const r = Math.sqrt(this.rng.float()) * spread;
                    const spreaded = spreadDir(dirBase.dirX, dirBase.dirY, dirBase.dirZ, a, r);
                    sx = spreaded.dirX;
                    sy = spreaded.dirY;
                    sz = spreaded.dirZ;
                }
                this.hitscanShotPlayer(p, sx, sy, sz, baseDamage, w.pierce, w, pellet === 0);
            }
            if (w.id === 3) {
                p.bloom = Math.min(w.bloomMax, p.bloom + w.bloomMax / w.bloomTime * w.fireInterval);
            }
        } else {
            const proj = w.projectile;
            const spread = w.spread;
            let sx = dirBase.dirX;
            let sy = dirBase.dirY;
            let sz = dirBase.dirZ;
            if (spread > 0) {
                const a = this.rng.float() * Math.PI * 2;
                const r = Math.sqrt(this.rng.float()) * spread;
                const spreaded = spreadDir(dirBase.dirX, dirBase.dirY, dirBase.dirZ, a, r);
                sx = spreaded.dirX;
                sy = spreaded.dirY;
                sz = spreaded.dirZ;
            }
            const pr = {
                id: this.nextProjectileId++,
                kind: proj.kind,
                ownerId: p.id,
                x: p.x + sx * 0.6,
                y: eye - 0.25 + sy * 0.6,
                z: p.z + sz * 0.6,
                vx: sx * proj.speed,
                vy: sy * proj.speed,
                vz: sz * proj.speed,
                gravity: proj.gravity,
                radius: proj.radius,
                damage: baseDamage,
                splashRadius: w.splash?.radius ?? 0,
                damageSelfPct: w.splash?.damageSelfPct ?? 0,
                age: 0
            };
            this.projectiles.push(pr);
            this.events.push({
                t: 'spawnProjectile',
                id: p.id,
                projectileId: pr.id,
                ownerId: p.id,
                kind: pr.kind,
                x: pr.x,
                y: pr.y,
                z: pr.z,
                vx: pr.vx,
                vy: pr.vy,
                vz: pr.vz,
                gravity: pr.gravity,
                radius: pr.radius,
                age: pr.age
            });
        }
    }
    hitscanShotPlayer(shooter, dirX, dirY, dirZ, damage, pierce, w, visual) {
        const bodies = [];
        const living = this.players.filter((p)=>p.alive && p.id !== shooter.id);
        for (const v of living){
            bodies.push({
                id: v.id,
                x: v.x,
                z: v.z,
                radius: PLAYER_RADIUS,
                yMin: 0,
                yMax: PLAYER_HEIGHT
            });
        }
        const { hits, tracerEnd } = sweepHitscan(this, shooter.x, PLAYER_EYE, shooter.z, dirX, dirY, dirZ, 120, bodies);
        let hitAny = false;
        for (const h of hits){
            const victim = this.players.find((p)=>p.id === h.id);
            if (!victim || !victim.alive) continue;
            this.damagePlayer(victim, shooter.id, h.t, damageAtRange(w, h.t, damage), shooter.x, shooter.z);
            hitAny = true;
            if (!pierce) break;
        }
        if (visual) {
            const endT = pierce ? tracerEnd : hitAny && hits.length ? hits[0].t : tracerEnd;
            const x1 = shooter.x + dirX * endT;
            const z1 = shooter.z + dirZ * endT;
            if (w.id === 6) {
                this.events.push({
                    t: 'beam',
                    id: shooter.id,
                    x0: shooter.x,
                    y0: PLAYER_EYE,
                    z0: shooter.z,
                    x1,
                    y1: PLAYER_EYE + dirY * endT,
                    z1
                });
            } else {
                this.events.push({
                    t: 'tracer',
                    id: shooter.id,
                    x0: shooter.x,
                    y0: PLAYER_EYE,
                    z0: shooter.z,
                    x1,
                    y1: PLAYER_EYE + dirY * endT,
                    z1,
                    kind: 'bullets'
                });
            }
        }
    }
    damagePlayer(victim, fromId, _t, damage, fromX, fromZ) {
        if (!victim.alive) return;
        if (victim.protectUntil > this.time) return;
        const dmg = Math.max(1, damage);
        victim.hp -= dmg;
        const ang = Math.atan2(fromX - victim.x, fromZ - victim.z);
        let rel = ang - (victim.yaw + Math.PI);
        while(rel > Math.PI)rel -= Math.PI * 2;
        while(rel < -Math.PI)rel += Math.PI * 2;
        this.events.push({
            t: 'playerHurt',
            id: victim.id,
            damage: dmg,
            fromAngle: rel
        });
        if (dmg > 0) victim.lastHitBy = {
            id: fromId,
            at: this.time
        };
        const killed = victim.hp <= 0;
        this.events.push({
            t: 'hitPlayer',
            id: victim.id,
            x: victim.x,
            y: PLAYER_HEIGHT * 0.55,
            z: victim.z,
            killed
        });
        if (killed) this.handleDeath(victim);
    }
    handleDeath(v) {
        v.alive = false;
        v.deathTimer = ARENA_DEATH_LOCKOUT;
        v.corpse = {
            x: v.x,
            z: v.z,
            yaw: v.yaw
        };
        this.events.push({
            t: 'playerDie',
            id: v.id
        });
        v.deaths += 1;
        const credit = v.lastHitBy && this.time - v.lastHitBy.at <= ARENA_LAST_HIT_S ? v.lastHitBy : null;
        if (credit && credit.id !== v.id) {
            const killer = this.players.find((p)=>p.id === credit.id);
            if (killer) {
                killer.frags += 1;
                this.events.push({
                    t: 'frag',
                    killerId: killer.id,
                    victimId: v.id,
                    suicide: false
                });
            }
        } else {
            v.frags = Math.max(0, v.frags - 1);
            this.events.push({
                t: 'frag',
                killerId: v.id,
                victimId: v.id,
                suicide: true
            });
        }
    }
    stepProjectiles(dt) {
        const keep = [];
        for (const pr of this.projectiles){
            pr.age += dt;
            if (pr.age > 8) {
                this.events.push({
                    t: 'despawnProjectile',
                    projectileId: pr.id
                });
                continue;
            }
            const bodies = [];
            const owner = this.players.find((p)=>p.id === pr.ownerId);
            for (const v of this.players){
                if (!v.alive) continue;
                if (v.id === pr.ownerId) continue;
                bodies.push({
                    id: v.id,
                    x: v.x,
                    z: v.z,
                    radius: PLAYER_RADIUS + pr.radius,
                    yMin: 0 - pr.radius,
                    yMax: PLAYER_HEIGHT + pr.radius
                });
            }
            const impact = integrateProjectile(this, pr, dt, bodies);
            if (!impact) {
                keep.push(pr);
                continue;
            }
            if (impact.kind === 'body' && pr.splashRadius <= 0 && impact.bodyId !== undefined) {
                const victim = this.players.find((p)=>p.id === impact.bodyId);
                if (victim) this.damagePlayer(victim, pr.ownerId, pr.age, pr.damage, pr.x, pr.z);
            }
            if (pr.splashRadius > 0) {
                this.events.push({
                    t: 'explosion',
                    id: pr.ownerId,
                    x: pr.x,
                    y: pr.y,
                    z: pr.z,
                    radius: pr.splashRadius
                });
                const victimBodies = [];
                for (const v of this.players){
                    if (!v.alive) continue;
                    if (v.id === pr.ownerId) continue;
                    victimBodies.push({
                        id: v.id,
                        x: v.x,
                        z: v.z,
                        radius: PLAYER_RADIUS,
                        yMin: 0,
                        yMax: PLAYER_HEIGHT
                    });
                }
                const factors = splashFactors(pr.x, pr.z, pr.splashRadius, victimBodies);
                for (const f of factors){
                    const victim = this.players.find((p)=>p.id === f.id);
                    if (!victim) continue;
                    this.damagePlayer(victim, pr.ownerId, pr.age, pr.damage * f.factor, pr.x, pr.z);
                }
                if (owner && owner.alive) {
                    const pd = Math.hypot(owner.x - pr.x, owner.z - pr.z);
                    if (pd < pr.splashRadius * 0.8) {
                        const f = 1 - pd / (pr.splashRadius * 0.8);
                        this.damagePlayer(owner, pr.ownerId, pr.age, pr.damage * pr.damageSelfPct * f, pr.x, pr.z);
                    }
                }
            }
            this.events.push({
                t: 'despawnProjectile',
                projectileId: pr.id
            });
        }
        this.projectiles = keep;
    }
    checkPickups(p) {
        for (const pk of this.pickups){
            if (pk.taken) continue;
            if (Math.hypot(pk.x - p.x, pk.z - p.z) > 1.1) continue;
            switch(pk.kind){
                case 'medikit':
                    {
                        if (p.hp >= 100) continue;
                        p.hp = Math.min(100, p.hp + 25);
                        pk.taken = true;
                        pk.respawnAt = this.time + ARENA_RESPAWN.medikit;
                        this.events.push({
                            t: 'pickup',
                            playerId: p.id,
                            pickupId: pk.id,
                            kind: 'medikit',
                            label: '+25 HEALTH'
                        });
                        break;
                    }
                case 'ammo':
                    {
                        const t = pk.ammoType;
                        p.ammo[t] = Math.min(WEAPONS.find((w)=>w.ammo === t).maxAmmo, p.ammo[t] + (pk.amount ?? 0));
                        pk.taken = true;
                        pk.respawnAt = this.time + ARENA_RESPAWN.ammo;
                        this.events.push({
                            t: 'pickup',
                            playerId: p.id,
                            pickupId: pk.id,
                            kind: 'ammo',
                            label: `+${pk.amount ?? 0}`
                        });
                        break;
                    }
                case 'gun':
                    {
                        const g = pk.gun;
                        if (g < 1 || g > 7) continue;
                        const w = WEAPONS[g - 1];
                        const isNew = !p.owned[g];
                        p.owned[g] = true;
                        p.ammo[w.ammo] = Math.min(w.maxAmmo, p.ammo[w.ammo] + w.spawnAmmo);
                        if (isNew) p.gun = g;
                        pk.taken = true;
                        pk.respawnAt = this.time + (g === 7 ? ARENA_RESPAWN.gun7 : ARENA_RESPAWN.gun);
                        this.events.push({
                            t: 'pickup',
                            playerId: p.id,
                            pickupId: pk.id,
                            kind: 'gun',
                            label: w.short
                        });
                        break;
                    }
                default:
                    break;
            }
        }
    }
}
