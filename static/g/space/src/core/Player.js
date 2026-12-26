/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from 'three';
import { playerShip } from '../graphics/Detail.js';   /* ASB v84: detail wala jahaaz */
const AIM_LERP = 0.35;
const CAMERA_PLANE_OFFSET = 0.5;
const PLAY_AREA = {
    minX: -7,
    maxX: 7,
    minZ: -9,
    maxZ: 5
};
export class Player {
    object = new Group();
    camera;
    inputElement;
    partsManager;
    onFire;
    keys = new Set();
    raycaster = new Raycaster();
    mouseNDC = new Vector2();
    groundPlane = new Plane(new Vector3(0, 1, 0), CAMERA_PLANE_OFFSET);
    aimPoint = new Vector3();
    tmp = new Vector3();
    fireOrigin = new Vector3();
    fireDirection = new Vector3();
    moveDirection = new Vector3();
    pointerFiring = false;
    spaceFiring = false;
    fireCooldown = 0;
    fireRequest = false;
    keyDownHandler = (event)=>this.handleKey(event, true);
    keyUpHandler = (event)=>this.handleKey(event, false);
    pointerMoveHandler = (event)=>this.handlePointer(event);
    pointerLeaveHandler = ()=>{
        this.mouseNDC.set(0, 0);
        this.pointerFiring = false;
    };
    pointerDownHandler = ()=>this.setPointerFiring(true);
    pointerUpHandler = ()=>this.setPointerFiring(false);
    constructor(options){
        this.camera = options.camera;
        this.inputElement = options.inputElement;
        this.partsManager = options.partsManager;
        this.onFire = options.onFire;
        this.object.add(this.createHull());
        this.attachEventListeners();
    }
    get position() {
        return this.object.position;
    }
    update(delta) {
        this.updateMovement(delta);
        this.updateAim();
        this.updateFire(delta);
    }
    dispose() {
        window.removeEventListener('keydown', this.keyDownHandler);
        window.removeEventListener('keyup', this.keyUpHandler);
        this.inputElement.removeEventListener('pointermove', this.pointerMoveHandler);
        this.inputElement.removeEventListener('pointerleave', this.pointerLeaveHandler);
        this.inputElement.removeEventListener('pointerdown', this.pointerDownHandler);
        window.removeEventListener('pointerup', this.pointerUpHandler);
    }
    attachEventListeners() {
        window.addEventListener('keydown', this.keyDownHandler);
        window.addEventListener('keyup', this.keyUpHandler);
        this.inputElement.addEventListener('pointermove', this.pointerMoveHandler);
        this.inputElement.addEventListener('pointerleave', this.pointerLeaveHandler);
        this.inputElement.addEventListener('pointerdown', this.pointerDownHandler);
        window.addEventListener('pointerup', this.pointerUpHandler);
    }
    handleKey(event, pressed) {
        const key = event.code;
        if (key === 'Space') {
            event.preventDefault();
            this.spaceFiring = pressed;
            if (pressed) {
                this.queueFire();
            }
            return;
        }
        if ([
            'KeyW',
            'KeyA',
            'KeyS',
            'KeyD'
        ].includes(key)) {
            event.preventDefault();
            if (pressed) {
                this.keys.add(key);
            } else {
                this.keys.delete(key);
            }
        }
    }
    handlePointer(event) {
        const rect = this.inputElement.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * 2 - 1;
        const y = -((event.clientY - rect.top) / rect.height * 2 - 1);
        this.mouseNDC.set(x, y);
    }
    updateMovement(delta) {
        const direction = this.moveDirection;
        direction.set((this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0), 0, (this.keys.has('KeyS') ? 1 : 0) - (this.keys.has('KeyW') ? 1 : 0));
        if (direction.lengthSq() > 0) {
            direction.normalize();
            const moveSpeed = this.getMoveSpeed();
            this.object.position.addScaledVector(direction, moveSpeed * delta);
        }
        this.clampPosition();
    }
    getMoveSpeed() {
        const boosterStats = this.partsManager.getCurrentStats('booster');
        return boosterStats?.moveSpeed ?? 12;
    }
    getFireInterval() {
        const multiStats = this.partsManager.getCurrentStats('multi_shot');
        return multiStats?.fireInterval ?? 0.18;
    }
    updateAim() {
        this.raycaster.setFromCamera(this.mouseNDC, this.camera);
        const hitPoint = this.raycaster.ray.intersectPlane(this.groundPlane, this.tmp);
        if (hitPoint) {
            this.aimPoint.lerp(hitPoint, AIM_LERP);
            const lookTarget = this.tmp.copy(this.aimPoint);
            lookTarget.y = this.object.position.y;
            this.object.lookAt(lookTarget);
        }
    }
    updateFire(delta) {
        this.fireCooldown = Math.max(0, this.fireCooldown - delta);
        const wantsFire = this.pointerFiring || this.spaceFiring || this.fireRequest;
        if (!wantsFire || this.fireCooldown > 0) {
            if (!this.pointerFiring && !this.spaceFiring) {
                this.fireRequest = false;
            }
            return;
        }
        this.fire();
        this.fireCooldown = this.getFireInterval();
        this.fireRequest = this.pointerFiring || this.spaceFiring;
    }
    fire() {
        if (!this.onFire) {
            return;
        }
        const multiStats = this.partsManager.getCurrentStats('multi_shot');
        const bulletCount = multiStats?.bulletCount ?? 1;
        const spreadAngle = multiStats?.spreadAngle ?? 0;
        const direction = this.fireDirection.copy(this.aimPoint).sub(this.object.position);
        direction.y = 0;
        if (direction.lengthSq() === 0) {
            direction.set(0, 0, 1);
        }
        direction.normalize();
        const origin = this.fireOrigin.copy(this.object.position);
        origin.y += 0.15;
        origin.addScaledVector(direction, 0.9);
        if (bulletCount === 1) {
            this.onFire(origin.clone(), direction.clone());
        } else {
            const spreadRad = spreadAngle * Math.PI / 180;
            const angleStep = spreadRad * 2 / (bulletCount - 1);
            const startAngle = -spreadRad;
            for(let i = 0; i < bulletCount; i++){
                const angle = startAngle + angleStep * i;
                const spreadDir = direction.clone();
                const cos = Math.cos(angle);
                const sin = Math.sin(angle);
                const x = spreadDir.x * cos - spreadDir.z * sin;
                const z = spreadDir.x * sin + spreadDir.z * cos;
                spreadDir.set(x, spreadDir.y, z).normalize();
                this.onFire(origin.clone(), spreadDir);
            }
        }
    }
    queueFire() {
        this.fireRequest = true;
    }
    setPointerFiring(state) {
        this.pointerFiring = state;
        if (state) {
            this.queueFire();
        }
    }
    clampPosition() {
        this.object.position.x = Math.max(PLAY_AREA.minX, Math.min(PLAY_AREA.maxX, this.object.position.x));
        this.object.position.z = Math.max(PLAY_AREA.minZ, Math.min(PLAY_AREA.maxZ, this.object.position.z));
    }
    createHull() {
        try { return playerShip(); } catch (e) {}
        const hull = new Mesh(new BoxGeometry(1.2, 0.6, 2.4), new MeshStandardMaterial({
            color: 0x60a5fa,
            emissive: 0x1d4ed8
        }));
        const canopy = new Mesh(new BoxGeometry(0.6, 0.4, 0.8), new MeshStandardMaterial({
            color: 0xf0f9ff,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.4
        }));
        canopy.position.set(0, 0.2, 0.2);
        const thruster = new Mesh(new BoxGeometry(0.4, 0.4, 0.6), new MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x075985
        }));
        thruster.position.set(0, -0.1, -1.2);
        const group = new Group();
        group.add(hull, canopy, thruster);
        return group;
    }
}
