/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { glowSprite } from '../graphics/Detail.js';   /* ASB v84: goli ki chamak */
const BULLET_SPEED = 42;
export class Bullet {
    mesh;
    velocity = new Vector3();
    lifeRemaining = 0;
    active = false;
    constructor(){
        const geometry = new CylinderGeometry(0.08, 0.08, 1.4, 6);
        geometry.rotateX(Math.PI / 2);
        const material = new MeshStandardMaterial({
            color: 0xfcd34d,
            emissive: 0xf59e0b
        });
        this.mesh = new Mesh(geometry, material);
        try { this.mesh.add(glowSprite(0xffc23d, 1.1, .85)); } catch (e) {}
        this.mesh.visible = false;
    }
    fire(origin, direction, bulletSpeed = BULLET_SPEED, range = 50) {
        this.mesh.position.copy(origin);
        this.velocity.copy(direction).normalize().multiplyScalar(bulletSpeed);
        this.lifeRemaining = range / bulletSpeed;
        this.active = true;
        this.mesh.visible = true;
    }
    update(delta) {
        if (!this.active) {
            return;
        }
        this.lifeRemaining -= delta;
        if (this.lifeRemaining <= 0) {
            this.deactivate();
            return;
        }
        this.mesh.position.addScaledVector(this.velocity, delta);
    }
    deactivate() {
        this.active = false;
        this.mesh.visible = false;
    }
    isActive() {
        return this.active;
    }
}
export class BulletPool {
    group = new Group();
    bullets;
    constructor(capacity = 32){
        this.bullets = Array.from({
            length: capacity
        }, ()=>new Bullet());
        this.bullets.forEach((bullet)=>this.group.add(bullet.mesh));
    }
    fire(origin, direction, bulletSpeed, range) {
        const bullet = this.findAvailable();
        bullet.fire(origin, direction, bulletSpeed, range);
    }
    update(delta) {
        this.bullets.forEach((bullet)=>bullet.update(delta));
    }
    getActiveBullets() {
        return this.bullets.filter((bullet)=>bullet.isActive());
    }
    dispose() {
        this.bullets.forEach((bullet)=>{
            bullet.deactivate();
            bullet.mesh.geometry.dispose();
            if (Array.isArray(bullet.mesh.material)) {
                bullet.mesh.material.forEach((material)=>material.dispose());
            } else {
                bullet.mesh.material.dispose();
            }
        });
    }
    findAvailable() {
        const inactive = this.bullets.find((bullet)=>!bullet.isActive());
        if (inactive) {
            return inactive;
        }
        return this.bullets[0];
    }
}
