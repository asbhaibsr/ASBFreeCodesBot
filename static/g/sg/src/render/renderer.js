/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
import { WALL_H } from '../sim/types.js';
import { PlayerRenderer } from './players.js';
import { enemyVolumeY } from '../sim/enemyTypes.js';
import { buildWorld } from './world.js';
import { EnemyRenderer } from './enemies.js';
import { PickupRenderer } from './pickups.js';
import { FxRenderer } from './fx.js';
import { buildViewModel } from './viewmodels.js';
import { GUN_FLASH } from './gunArt.js';
import { getTextures } from './textures.js';
import './campaignTextures.js';
import { CAMPAIGN_FOG } from './campaignDecor.js';
import { hasVisualLineOfSight } from '../sim/physics.js';
import { applyRadialFogDeep, installRadialFog } from './radialFog.js';
import { U84, dust } from './torch84.js';   /* ASB v84 */
import { disposeOwnedObject } from './dispose.js';
const MAZE_FOG = 0x0b0709;
const MAZE_FOG_NEAR = 10;
const MAZE_FOG_FAR = 58;
export class GameRenderer {
    renderer;
    scene = new THREE.Scene();
    camera;
    vmScene = new THREE.Scene();
    vmCamera;
    world = null;
    enemies;
    others;
    showAllEnemies = false;
    pickups;
    fx;
    viewModel = null;
    vmHolder = new THREE.Group();
    currentGun = 0;
    viewBob = 0;
    torch;
    muzzleSprite = null;
    muzzleLife = 0;
    baseFov = 75;
    renderFrames = 0;
    constructor(canvas, e2e = false){
        installRadialFog();
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: !e2e,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: e2e
        });
        this.renderer.setPixelRatio(e2e ? 1 : Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.25;   /* ASB: zyada asli roshni */
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.autoClear = false;
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);
        this.camera.rotation.order = 'YXZ';
        this.vmCamera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.02, 10);
        this.scene.fog = new THREE.Fog(MAZE_FOG, MAZE_FOG_NEAR, MAZE_FOG_FAR);
        this.scene.add(new THREE.AmbientLight(0x77706d, 1.35));
        const hemi = new THREE.HemisphereLight(0x5a4850, 0x2a2226, 0.7);
        this.scene.add(hemi);
        this.torch = new THREE.PointLight(0xffd9a0, 26, 14, 1.8);
        this.scene.add(this.torch);
        this.vmScene.add(new THREE.AmbientLight(0x777168, 1.1));
        const vmKey = new THREE.DirectionalLight(0xfff1d8, 1.3);
        vmKey.position.set(-0.6, 1, 0.4);
        this.vmScene.add(vmKey);
        this.vmScene.add(this.vmHolder);
        this.enemies = new EnemyRenderer(this.scene);
        this.others = new PlayerRenderer(this.scene);
        this.pickups = new PickupRenderer(this.scene);
        this.fx = new FxRenderer(this.scene);
    }
    get domElement() {
        return this.renderer.domElement;
    }
    resize() {
        const w = window.innerWidth, h = window.innerHeight;
        this.renderer.setSize(w, h);
        const aspect = w / h;
        this.camera.aspect = aspect;
        const targetH = THREE.MathUtils.degToRad(this.baseFov);
        if (aspect < 1) {
            const targetHFov = THREE.MathUtils.degToRad(88);
            const vFov = 2 * Math.atan(Math.tan(targetHFov / 2) / aspect);
            this.camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vFov), 75, 110);
        } else {
            this.camera.fov = this.baseFov;
        }
        void targetH;
        this.camera.updateProjectionMatrix();
        this.vmCamera.aspect = aspect;
        this.vmCamera.updateProjectionMatrix();
    }
    setRun(sim, artId) {
        if (this.world) {
            this.world.dispose();
        }
        this.fx.clearTransient();
        this.enemies.dispose();
        this.others.dispose();
        this.enemies.syncStart(sim.enemies);
        this.pickups.dispose();
        this.pickups.syncStart(sim.pickups);
        const resolved = artId;
        this.world = buildWorld(sim.map, resolved);
        this.scene.add(this.world.group);
        this.scene.fog = resolved ? new THREE.Fog(CAMPAIGN_FOG[resolved], 8, 52) : new THREE.Fog(MAZE_FOG, MAZE_FOG_NEAR, MAZE_FOG_FAR);
        applyRadialFogDeep(this.scene);
        this.setGun(1);
        this.prefetchDynamicMeshes();
    }
    prefetchDynamicMeshes() {
        this.enemies.setAllVisible(true);
        this.pickups.setAllVisible(true);
        try {
            this.renderer.compile(this.scene, this.camera);
            this.renderer.compile(this.vmScene, this.vmCamera);
        } catch  {}
    }
    setGun(id) {
        if (id === this.currentGun && this.viewModel) return;
        this.currentGun = id;
        if (this.viewModel) {
            this.muzzleSprite = null;
            this.muzzleLife = 0;
            disposeOwnedObject(this.viewModel.group);
        }
        this.viewModel = buildViewModel(id);
        this.vmHolder.add(this.viewModel.group);
        this.vmHolder.position.y = -0.35;
    }
    updateMuzzleSprite(color, size) {
        if (!this.viewModel) return;
        if (this.muzzleSprite) {
            disposeOwnedObject(this.muzzleSprite);
            this.muzzleSprite = null;
        }
        const mat = new THREE.SpriteMaterial({
            map: getTextures().flash,
            color,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            depthTest: false
        });
        const s = new THREE.Sprite(mat);
        s.scale.setScalar(size);
        this.viewModel.muzzle.add(s);
        this.muzzleSprite = s;
        this.muzzleLife = 0.085;
    }
    get muzzleState() {
        const s = this.muzzleSprite;
        return {
            alive: this.muzzleLife > 0,
            attached: !!s && !!s.parent,
            opacity: s ? s.material.opacity : -1,
            gunVisible: !!this.viewModel && this.viewModel.group.parent === this.vmHolder
        };
    }
    fireVisual(gunId, yaw, pitch, px, pz) {
        const sizes = [
            0.5,
            1.6,
            0.8,
            0.7,
            1.1,
            0.9,
            1.8
        ];
        const colors = GUN_FLASH;
        this.setGun(gunId);
        this.updateMuzzleSprite(colors[gunId - 1], sizes[gunId - 1]);
        const dx = -Math.sin(yaw) * Math.cos(pitch);
        const dz = -Math.cos(yaw) * Math.cos(pitch);
        this.fx.muzzleFlashWorld(px + dx * 1.4, 1.6, pz + dz * 1.4, sizes[gunId - 1] * 0.8, colors[gunId - 1]);
    }
    update(dt, sim, inputMoving) {
        const p = sim.player;
        this.camera.position.set(p.x, 1.7, p.z);
        if (sim.phase === 'dying') {
            const t = Math.min(1, sim.phaseTimer / 0.8);
            this.camera.position.y = 1.7 - t * 1.2;
            this.camera.rotation.z = t * 0.5;
        } else if (sim.phase === 'dead') {
            this.camera.position.y = 0.5;
            this.camera.rotation.z = 0.5;
        } else {
            this.camera.rotation.z = 0;
        }
        if (this.world?.sky) this.world.sky.position.copy(this.camera.position);
        this.torch.position.copy(this.camera.position);
        try { const t = performance.now() / 1000, fl = 1 + Math.sin(t * 9.1) * .035 + Math.sin(t * 23.7) * .025 + (Math.random() - .5) * .03; U84.uTorch.value.copy(this.camera.position); U84.uK.value = fl; this.torch.intensity = 26 * fl;
            if (this._dust === undefined) this._dust = dust(this.scene); if (this._dust) this._dust(this.camera.position); } catch (e) {}
        this.setGun(p.gun);
        this.vmHolder.position.y = Math.min(0, this.vmHolder.position.y + dt * 2.4);
        if (inputMoving) this.viewBob += dt;
        if (this.viewModel) {
            this.viewModel.update(dt, {
                moving: inputMoving ? 1 : 0,
                firing: p.fireCd > 0.04,
                recoil: Math.max(0, Math.min(1, p.fireCd / 0.25)),
                time: this.viewBob
            });
        }
        if (this.muzzleLife > 0) {
            this.muzzleLife -= dt;
            if (this.muzzleSprite) {
                this.muzzleSprite.material.opacity = Math.max(0, this.muzzleLife / 0.085);
                this.muzzleSprite.material.rotation = (this.muzzleSprite.material.rotation ?? 0) + dt * 30;
            }
            if (this.muzzleLife <= 0 && this.muzzleSprite) {
                disposeOwnedObject(this.muzzleSprite);
                this.muzzleSprite = null;
            }
        }
        if (this.world) {
            for (const d of sim.doors){
                const mesh = this.world.doorMeshes.get(d.id);
                if (mesh) mesh.position.y = WALL_H * 0.72 / 2 + d.offset * (WALL_H * 0.72 + 0.25);
            }
            for (const s of sim.secrets){
                const mesh = this.world.plateMeshes.get(s.id);
                if (mesh) mesh.position.y = WALL_H * 0.72 / 2 + s.offset * (WALL_H * 0.72 + 0.25);
            }
            this.world.sealMesh.visible = sim.sealIntact;
            if (sim.sealIntact) {
                this.world.sealMesh.children[0].rotation.y += dt * 0.4;
                const mat = this.world.sealMesh.children[0].material;
                mat.opacity = 0.45 + Math.sin(performance.now() / 300) * 0.12;
            }
        }
        this.enemies.syncStart(sim.enemies);
        this.enemies.update(dt, sim.enemies, this.camera, sim.time);
        this.pickups.syncStart(sim.pickups);
        this.pickups.update(dt, sim.pickups);
        this.fx.syncProjectiles(sim.projectiles);
        this.fx.update(dt);
        this.camera.updateMatrixWorld();
        const frustum = new THREE.Frustum();
        const projScreen = new THREE.Matrix4();
        projScreen.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(projScreen);
        const box = new THREE.Box3();
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        for (const e of sim.enemies){
            const rig = this.enemies.rigs.get(e.id);
            if (!rig) continue;
            center.set(e.x, enemyVolumeY(e.def).yCenter, e.z);
            size.set(e.def.radius * 2.5, e.def.height * 1.2, e.def.radius * 2.5);
            box.setFromCenterAndSize(center, size);
            const visible = this.showAllEnemies || sim.phase === 'playing' && Math.hypot(e.x - p.x, e.z - p.z) < 55 && hasVisualLineOfSight(sim, p.x, p.z, e.x, e.z) && frustum.intersectsBox(box);
            rig.group.visible = visible;
        }
    }
    updateArena(dt, view, remotes, moving) {
        this.update(dt, view, moving);
        this.others.update(dt, remotes, this.camera, view);
    }
    get enemyRigInfo() {
        return this.enemies.rigInfo();
    }
    get enemyUpdateCount() {
        return this.enemies.updateCount;
    }
    get debugStats() {
        return {
            frames: this.renderFrames,
            geometries: this.renderer.info.memory.geometries,
            textures: this.renderer.info.memory.textures
        };
    }
    render() {
        this.renderFrames++;
        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);
        this.renderer.clearDepth();
        this.renderer.render(this.vmScene, this.vmCamera);
    }
    poseCamera(x, y, z, yaw, pitch) {
        this.camera.position.set(x, y, z);
        this.camera.rotation.set(pitch, yaw, 0);
        if (this.world?.sky) this.world.sky.position.copy(this.camera.position);
    }
}
