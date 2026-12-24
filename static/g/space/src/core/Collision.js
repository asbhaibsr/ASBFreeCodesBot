/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { Vector3 } from 'three';
const BULLET_RADIUS = 0.15;
const ENEMY_RADIUS = 1.0;
const PLAYER_RADIUS = 1.0;
const BOSS_RADIUS = 3.0;
function sphereIntersects(pos1, radius1, pos2, radius2) {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    const dz = pos1.z - pos2.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    const radiusSum = radius1 + radius2;
    return distSq <= radiusSum * radiusSum;
}
export function checkBulletEnemyCollisions(bullets, enemies) {
    const hits = [];
    for (const bullet of bullets){
        if (!bullet.isActive()) {
            continue;
        }
        for (const enemy of enemies){
            if (!enemy.isActive()) {
                continue;
            }
            if (sphereIntersects(bullet.mesh.position, BULLET_RADIUS, enemy.position, ENEMY_RADIUS)) {
                hits.push({
                    bullet,
                    enemy
                });
            }
        }
    }
    return hits;
}
export function checkPlayerEnemyCollision(player, enemies) {
    for (const enemy of enemies){
        if (!enemy.isActive()) {
            continue;
        }
        if (sphereIntersects(player.position, PLAYER_RADIUS, enemy.position, ENEMY_RADIUS)) {
            return enemy;
        }
    }
    return null;
}
export function checkBulletBossCollisions(bullets, boss) {
    if (!boss.isActive()) {
        return [];
    }
    const hits = [];
    for (const bullet of bullets){
        if (!bullet.isActive()) {
            continue;
        }
        if (sphereIntersects(bullet.mesh.position, BULLET_RADIUS, boss.position, BOSS_RADIUS)) {
            hits.push(bullet);
        }
    }
    return hits;
}
export function checkBossBulletPlayerCollision(bossBullets, player) {
    for (const bullet of bossBullets){
        if (!bullet.isActive()) {
            continue;
        }
        if (sphereIntersects(bullet.mesh.position, BULLET_RADIUS, player.position, PLAYER_RADIUS)) {
            return bullet;
        }
    }
    return null;
}
