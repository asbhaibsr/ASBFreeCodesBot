/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { BoxGeometry, ConeGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { bossDetail, hullTex } from '../graphics/Detail.js';   /* ASB v84: boss par detail */
const BOSS_CONFIGS = {
    dreadnought: {
        hp: 50,
        size: {
            width: 6,
            height: 3,
            depth: 3
        },
        fireInterval: 1.8,
        spreadThreshold: 0.5,
        spreadCount: 3,
        rushThreshold: 0.3,
        rushSpeed: 15,
        rushInterval: 4.0,
        movementType: 'sway',
        swayAmplitude: 4,
        swayPeriod: 3.0
    },
    destroyer: {
        hp: 120,
        size: {
            width: 5,
            height: 2.5,
            depth: 2.5
        },
        fireInterval: 0.8,
        spreadThreshold: 0.4,
        spreadCount: 5,
        rushThreshold: 0,
        rushSpeed: 0,
        rushInterval: 0,
        movementType: 'strafe',
        strafeRadius: 6,
        strafePeriod: 4.0
    },
    annihilator: {
        hp: 250,
        size: {
            width: 8,
            height: 4,
            depth: 4
        },
        fireInterval: 1.2,
        spreadThreshold: 0.5,
        spreadCount: 7,
        rushThreshold: 0.5,
        rushSpeed: 20,
        rushInterval: 10.0,
        movementType: 'tracking',
        swayAmplitude: 2,
        swayPeriod: 2.0
    }
};
const RUSH_DURATION = 1.2;
export class Boss {
    object = new Group();
    meshes = [];
    hp = 0;
    maxHP = 0;
    active = false;
    config = BOSS_CONFIGS.dreadnought;
    swayPhase = 0;
    strafePhase = 0;
    centerX = 0;
    centerZ = 0;
    fireCooldown = 0;
    rushCooldown = 0;
    isRushing = false;
    rushDuration = 0;
    onFire;
    constructor(){
        this.object.visible = false;
    }
    get position() {
        return this.object.position;
    }
    get currentHP() {
        return this.hp;
    }
    get maxHitPoints() {
        return this.maxHP;
    }
    spawn(position, type = 'dreadnought', onFire) {
        this.clearGeometry();
        this.config = BOSS_CONFIGS[type];
        this.hp = this.config.hp;
        this.maxHP = this.config.hp;
        this.centerX = position.x;
        this.centerZ = position.z;
        this.swayPhase = 0;
        this.strafePhase = 0;
        this.fireCooldown = this.config.fireInterval;
        this.rushCooldown = this.config.rushInterval;
        this.isRushing = false;
        this.rushDuration = 0;
        this.onFire = onFire;
        this.object.position.copy(position);
        this.buildGeometry();
        this.active = true;
        this.object.visible = true;
    }
    update(delta, playerPosition) {
        if (!this.active) {
            return;
        }
        const hpPercent = this.maxHP > 0 ? this.hp / this.maxHP : 0;
        if (this.config.rushThreshold > 0 && hpPercent <= this.config.rushThreshold && playerPosition) {
            this.rushCooldown -= delta;
            if (this.isRushing) {
                this.rushDuration -= delta;
                const direction = new Vector3().copy(playerPosition).sub(this.object.position);
                direction.y = 0;
                direction.normalize();
                this.object.position.addScaledVector(direction, this.config.rushSpeed * delta);
                if (this.rushDuration <= 0) {
                    this.isRushing = false;
                    this.rushCooldown = this.config.rushInterval;
                }
            } else if (this.rushCooldown <= 0) {
                this.isRushing = true;
                this.rushDuration = RUSH_DURATION;
            }
        }
        if (!this.isRushing) {
            this.updateMovement(delta);
        }
        this.fireCooldown -= delta;
        if (this.fireCooldown <= 0 && this.onFire && playerPosition) {
            this.fire(playerPosition, hpPercent);
            this.fireCooldown = this.config.fireInterval;
        }
    }
    updateMovement(delta) {
        switch(this.config.movementType){
            case 'sway':
                this.swayPhase += delta;
                const swayOffset = Math.sin(this.swayPhase / (this.config.swayPeriod ?? 3) * Math.PI * 2) * (this.config.swayAmplitude ?? 4);
                this.object.position.x = this.centerX + swayOffset;
                break;
            case 'strafe':
                this.strafePhase += delta;
                const angle = this.strafePhase / (this.config.strafePeriod ?? 4) * Math.PI * 2;
                const radius = this.config.strafeRadius ?? 6;
                this.object.position.x = this.centerX + Math.cos(angle) * radius;
                this.object.position.z = this.centerZ + Math.sin(angle) * radius * 0.3;
                break;
            case 'tracking':
                this.swayPhase += delta;
                const trackSway = Math.sin(this.swayPhase / (this.config.swayPeriod ?? 2) * Math.PI * 2) * (this.config.swayAmplitude ?? 2);
                const targetX = this.centerX + trackSway;
                this.object.position.x += (targetX - this.object.position.x) * 0.5 * delta;
                break;
        }
    }
    takeDamage(amount) {
        if (!this.active) {
            return false;
        }
        this.hp = Math.max(0, this.hp - amount);
        if (this.hp <= 0) {
            this.deactivate();
            return true;
        }
        return false;
    }
    deactivate() {
        if (!this.active) {
            return;
        }
        this.active = false;
        this.object.visible = false;
    }
    isActive() {
        return this.active;
    }
    dispose() {
        this.clearGeometry();
    }
    fire(playerPosition, hpPercent) {
        if (!this.onFire) {
            return;
        }
        const direction = new Vector3().copy(playerPosition).sub(this.object.position);
        direction.y = 0;
        direction.normalize();
        const origin = new Vector3().copy(this.object.position);
        origin.y += 0.5;
        origin.addScaledVector(direction, 2.0);
        const shouldSpread = hpPercent <= this.config.spreadThreshold;
        const bulletCount = shouldSpread ? this.config.spreadCount : 1;
        if (bulletCount === 1) {
            this.onFire(origin, direction);
        } else {
            const spreadAngle = Math.PI / 8;
            const angleStep = spreadAngle * 2 / (bulletCount - 1);
            const startAngle = -spreadAngle;
            for(let i = 0; i < bulletCount; i++){
                const angle = startAngle + angleStep * i;
                const spreadDir = direction.clone();
                const cos = Math.cos(angle);
                const sin = Math.sin(angle);
                const x = spreadDir.x * cos - spreadDir.z * sin;
                const z = spreadDir.x * sin + spreadDir.z * cos;
                spreadDir.set(x, 0, z).normalize();
                this.onFire(origin, spreadDir);
            }
        }
    }
    clearGeometry() {
        this.meshes.forEach((mesh)=>{
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) {
                mesh.material.forEach((material)=>material.dispose());
            } else {
                mesh.material.dispose();
            }
            this.object.remove(mesh);
        });
        this.meshes.length = 0;
    }
    buildGeometry() {
        const size = this.config.size;
        const hull = new Mesh(new BoxGeometry(size.width, size.height, size.depth), new MeshStandardMaterial({
            color: 0x7f1d1d,
            emissive: 0x450a0a,
            metalness: 0.6,
            roughness: 0.3
        }));
        this.addMesh(hull);
        const cannonScale = size.width / 6;
        const cannonGeometry = new ConeGeometry(0.4 * cannonScale, 1.5 * cannonScale, 8);
        cannonGeometry.rotateX(Math.PI / 2);
        const cannonMaterial = new MeshStandardMaterial({
            color: 0xdc2626,
            emissive: 0x991b1b
        });
        const cannonOffset = size.width * 0.4;
        const leftCannon = new Mesh(cannonGeometry, cannonMaterial);
        leftCannon.position.set(-cannonOffset, 0, 1.0 * cannonScale);
        this.addMesh(leftCannon);
        const rightCannon = new Mesh(cannonGeometry.clone(), cannonMaterial.clone());
        rightCannon.position.set(cannonOffset, 0, 1.0 * cannonScale);
        this.addMesh(rightCannon);
        const coreSize = Math.min(size.width, size.height, size.depth) * 0.3;
        const core = new Mesh(new BoxGeometry(coreSize, coreSize, coreSize), new MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.8
        }));
        core.position.set(0, 0, size.depth * 0.2);
        this.addMesh(core);
        try { hull.material.map = hullTex('#6b2222', '#ff6a3c'); hull.material.color.set(0xffffff); hull.material.needsUpdate = true;
            const cm = core.material; core.onBeforeRender = function(){ cm.emissiveIntensity = 1.2 + Math.sin(performance.now() / 180) * .8; };
            bossDetail(size).forEach((p)=>{ p[0].position.set(p[1][0], p[1][1], p[1][2]); this.addMesh(p[0]); }); } catch (e) {}
    }
    addMesh(mesh) {
        this.meshes.push(mesh);
        this.object.add(mesh);
    }
}
