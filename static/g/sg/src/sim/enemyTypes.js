/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { PLAYER_EYE } from './types.js';
export const ENEMIES = {
    husk: {
        type: 'husk',
        name: 'Husk',
        hp: 30,
        speed: 3.4,
        radius: 0.55,
        height: 1.9,
        flying: false,
        hoverY: 0,
        hoverBob: 0,
        muzzleOffset: {
            forward: 0.53,
            right: 0.09,
            up: 0.30
        },
        sightRange: 24,
        sightFov: 1.0,
        hearRange: 28,
        wakeRadius: 5,
        attackRange: 19,
        attackMinRange: 0,
        projectile: 'plasma',
        projSpeed: 15,
        projGravity: 0,
        projRadius: 0.28,
        burst: 1,
        burstGap: 0,
        damage: 8,
        splashRadius: 0,
        attackInterval: 1.5,
        windup: 0.35,
        reaction: 0.6,
        accuracy: 0.09,
        painChance: 0.5,
        painTime: 0.32,
        scoreWeight: 1
    },
    crawler: {
        type: 'crawler',
        name: 'Crawler',
        hp: 18,
        speed: 5.2,
        radius: 0.5,
        height: 1.0,
        flying: false,
        hoverY: 0,
        hoverBob: 0,
        muzzleOffset: {
            forward: 0.64,
            right: 0,
            up: -0.34
        },
        sightRange: 18,
        sightFov: 1.3,
        hearRange: 22,
        wakeRadius: 4,
        attackRange: 7.5,
        attackMinRange: 0,
        projectile: 'spit',
        projSpeed: 18,
        projGravity: 3,
        projRadius: 0.22,
        burst: 2,
        burstGap: 0.18,
        damage: 5,
        splashRadius: 0,
        attackInterval: 0.9,
        windup: 0.2,
        reaction: 0.4,
        accuracy: 0.11,
        painChance: 0.7,
        painTime: 0.25,
        scoreWeight: 1
    },
    slab: {
        type: 'slab',
        name: 'Slab',
        hp: 110,
        speed: 2.3,
        radius: 0.9,
        height: 2.6,
        flying: false,
        hoverY: 0,
        hoverBob: 0,
        muzzleOffset: {
            forward: 0.50,
            right: 0.68,
            up: -1.12
        },
        sightRange: 22,
        sightFov: 0.9,
        hearRange: 26,
        wakeRadius: 5,
        attackRange: 16,
        attackMinRange: 0,
        projectile: 'fireball',
        projSpeed: 11,
        projGravity: 0,
        projRadius: 0.45,
        burst: 1,
        burstGap: 0,
        damage: 20,
        splashRadius: 2.6,
        attackInterval: 2.2,
        windup: 0.55,
        reaction: 0.8,
        accuracy: 0.07,
        painChance: 0.25,
        painTime: 0.4,
        scoreWeight: 3
    },
    wisp: {
        type: 'wisp',
        name: 'Wisp',
        hp: 34,
        speed: 4.6,
        radius: 0.5,
        height: 1.1,
        flying: true,
        hoverY: 2.3,
        hoverBob: 0.18,
        muzzleOffset: {
            forward: 0.34,
            right: 0,
            up: -0.10
        },
        sightRange: 26,
        sightFov: 1.2,
        hearRange: 30,
        wakeRadius: 6,
        attackRange: 18,
        attackMinRange: 0,
        projectile: 'bolt',
        projSpeed: 17,
        projGravity: 0,
        projRadius: 0.2,
        burst: 3,
        burstGap: 0.14,
        damage: 6,
        splashRadius: 0,
        attackInterval: 1.4,
        windup: 0.25,
        reaction: 0.5,
        accuracy: 0.1,
        painChance: 0.6,
        painTime: 0.28,
        scoreWeight: 2
    },
    hierophant: {
        type: 'hierophant',
        name: 'Hierophant',
        hp: 170,
        speed: 3.4,
        radius: 0.72,
        height: 2.5,
        flying: false,
        hoverY: 0,
        hoverBob: 0,
        muzzleOffset: {
            forward: 0.24,
            right: 0,
            up: 0.27
        },
        sightRange: 28,
        sightFov: 1.1,
        hearRange: 34,
        wakeRadius: 6,
        attackRange: 20,
        attackMinRange: 0,
        projectile: 'orb',
        projSpeed: 14,
        projGravity: 0,
        projRadius: 0.32,
        burst: 3,
        burstGap: 0.22,
        damage: 12,
        splashRadius: 0,
        attackInterval: 2.4,
        windup: 0.5,
        reaction: 0.45,
        accuracy: 0.06,
        painChance: 0.3,
        painTime: 0.36,
        scoreWeight: 5
    },
    fiend: {
        type: 'fiend',
        name: 'Fiend',
        hp: 240,
        speed: 2.7,
        radius: 0.85,
        height: 2.8,
        flying: false,
        hoverY: 0,
        hoverBob: 0,
        muzzleOffset: {
            forward: 0.90,
            right: 0,
            up: 0.20
        },
        sightRange: 26,
        sightFov: 1.0,
        hearRange: 32,
        wakeRadius: 6,
        attackRange: 18,
        attackMinRange: 0,
        projectile: 'fireball',
        projSpeed: 12,
        projGravity: 0,
        projRadius: 0.4,
        burst: 2,
        burstGap: 0.28,
        damage: 16,
        splashRadius: 1.8,
        attackInterval: 2.0,
        windup: 0.5,
        reaction: 0.55,
        accuracy: 0.065,
        painChance: 0.28,
        painTime: 0.38,
        scoreWeight: 4
    }
};
const FLYER_VOL_MARGIN = 0.05;
export function enemyVolumeY(def) {
    if (def.flying) {
        const half = def.height * 0.5 + def.hoverBob + FLYER_VOL_MARGIN;
        return {
            yMin: def.hoverY - half,
            yMax: def.hoverY + half,
            yCenter: def.hoverY
        };
    }
    return {
        yMin: 0.1,
        yMax: def.height + 0.15,
        yCenter: def.height * 0.6
    };
}
export function enemyGunRadius(def) {
    if (def.type === 'crawler') return 1.1;
    return def.radius + 0.12;
}
export const CLOSE_GUN_LOFT_DIST = 6;
export function enemyGunVolumeY(def, distXZ = 99) {
    const v = enemyVolumeY(def);
    if (def.flying) return v;
    let yMax = v.yMax;
    if (distXZ <= CLOSE_GUN_LOFT_DIST) {
        yMax = Math.max(yMax, PLAYER_EYE + 0.35);
    }
    return {
        yMin: 0,
        yMax,
        yCenter: v.yCenter
    };
}
export function noiseHearRadius(loudness, hearRange) {
    return loudness * 0.45 + hearRange;
}
export const DEATH_NOISE_RADIUS = 16;
