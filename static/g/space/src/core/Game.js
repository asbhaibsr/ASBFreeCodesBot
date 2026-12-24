/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { AmbientLight, Clock, Color, DirectionalLight, GridHelper, Group, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, Scene, Vector3 } from 'three';
import { Renderer } from '../graphics/Renderer.js';
import { GameCamera } from '../graphics/Camera.js';
import { Player } from './Player.js';
import { BulletPool } from './Bullet.js';
import { EnemyManager } from './Enemy.js';
import { checkBulletEnemyCollisions, checkPlayerEnemyCollision, checkBulletBossCollisions, checkBossBulletPlayerCollision } from './Collision.js';
import { HUD } from '../ui/HUD.js';
import { GameOver } from '../ui/GameOver.js';
import { Shop } from '../ui/Shop.js';
import { BossHealthBar } from '../ui/BossHealthBar.js';
import { StageClear } from '../ui/StageClear.js';
import { PartsManager } from './PartsManager.js';
import { Boss } from './Boss.js';
import { BossBulletPool } from './BossBullet.js';
export class Game {
    scene = new Scene();
    renderer;
    camera;
    player;
    bullets;
    enemies;
    boss;
    bossBullets;
    bossHealthBar;
    stageClear;
    hud;
    gameOver;
    shop;
    partsManager;
    clock = new Clock();
    resizeHandler = ()=>this.handleResize();
    shopKeyHandler = (e)=>this.handleShopKey(e);
    stageClearKeyHandler = (e)=>this.handleStageClearKey(e);
    animationFrameId = null;
    elapsed = 0;
    isGameOver = false;
    bossActive = false;
    currentBossType = null;
    currentStage = 1;
    stageSequence = [
        'dreadnought',
        'destroyer',
        'annihilator'
    ];
    isFinalVictory = false;
    cameraTarget = new Vector3();
    cameraOffset = new Vector3(0, 20, 15);
    desiredCameraPosition = new Vector3();
    scrollables = [];
    constructor(options){
        this.renderer = new Renderer(options.container);
        this.camera = new GameCamera();
        this.bullets = new BulletPool();
        this.enemies = new EnemyManager();
        this.bossBullets = new BossBulletPool();
        this.boss = new Boss();
        this.partsManager = new PartsManager();
        this.hud = new HUD({
            container: options.container,
            partsManager: this.partsManager
        });
        this.gameOver = new GameOver({
            container: options.container,
            onRestart: ()=>this.restart()
        });
        this.shop = new Shop({
            container: options.container,
            partsManager: this.partsManager,
            onClose: ()=>this.handleShopClose()
        });
        this.bossHealthBar = new BossHealthBar({
            container: options.container
        });
        this.stageClear = new StageClear({
            container: options.container,
            onRestart: ()=>this.restart(),
            onContinue: ()=>this.proceedToNextStage()
        });
        this.player = new Player({
            camera: this.camera.instance,
            inputElement: options.container,
            partsManager: this.partsManager,
            onFire: (origin, direction)=>this.handlePlayerFire(origin, direction)
        });
        this.initializeScene();
    }
    start() {
        if (this.animationFrameId !== null) {
            return;
        }
        this.clock.start();
        this.handleResize();
        window.addEventListener('resize', this.resizeHandler);
        window.addEventListener('keydown', this.shopKeyHandler);
        window.addEventListener('keydown', this.stageClearKeyHandler);
        this.animationFrameId = requestAnimationFrame(this.loop);
        setTimeout(()=>{
            if (this.currentStage === 1 && !this.bossActive) {
                this.spawnBoss('dreadnought');
            }
        }, 15000);
    }
    dispose() {
        this.stop();
        this.renderer.dispose();
        this.player.dispose();
        this.bullets.dispose();
        this.enemies.dispose();
        this.boss.dispose();
        this.bossBullets.dispose();
        this.hud.dispose();
        this.gameOver.dispose();
        this.shop.dispose();
        this.bossHealthBar.dispose();
        this.stageClear.dispose();
        this.partsManager.dispose();
        window.removeEventListener('resize', this.resizeHandler);
        window.removeEventListener('keydown', this.shopKeyHandler);
        window.removeEventListener('keydown', this.stageClearKeyHandler);
    }
    stop() {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }
    loop = ()=>{
        const delta = this.clock.getDelta();
        this.elapsed += delta;
        this.update(delta);
        this.renderer.render(this.scene, this.camera.instance);
        this.animationFrameId = requestAnimationFrame(this.loop);
    };
    update(delta) {
        if (this.isGameOver || this.shop.isVisible() || this.stageClear.isVisible()) {
            return;
        }
        this.player.update(delta);
        const roll = Math.sin(this.elapsed * 1.2) * 0.12;
        this.player.object.rotation.z = roll;
        this.cameraTarget.copy(this.player.position);
        this.camera.lookAt(this.cameraTarget);
        this.desiredCameraPosition.copy(this.player.position).add(this.cameraOffset);
        this.camera.moveTowards(this.desiredCameraPosition, 0.08);
        this.bullets.update(delta);
        this.enemies.update(delta);
        const bulletHits = checkBulletEnemyCollisions(this.bullets.getActiveBullets(), this.enemies.getActiveEnemies());
        bulletHits.forEach((hit)=>{
            hit.bullet.deactivate();
            hit.enemy.deactivate();
            this.enemies.incrementKillCount();
            const scoreGained = 10;
            this.hud.addScore(scoreGained);
            this.partsManager.addScore(scoreGained);
        });
        const playerHit = checkPlayerEnemyCollision(this.player, this.enemies.getActiveEnemies());
        if (playerHit) {
            playerHit.deactivate();
            this.hud.addHP(-10);
            if (this.hud.getHP() <= 0) {
                this.triggerGameOver();
            }
        }
        if (this.boss.isActive()) {
            this.boss.update(delta, this.player.position);
            this.bossBullets.update(delta);
            this.bossHealthBar.update(this.boss.currentHP);
            const bossHits = checkBulletBossCollisions(this.bullets.getActiveBullets(), this.boss);
            bossHits.forEach((bullet)=>{
                bullet.deactivate();
                const defeated = this.boss.takeDamage(10);
                if (defeated) {
                    this.handleBossDefeat();
                }
            });
            const bossBulletHit = checkBossBulletPlayerCollision(this.bossBullets.getActiveBullets(), this.player);
            if (bossBulletHit) {
                bossBulletHit.deactivate();
                const damage = bossBulletHit.getDamage();
                this.hud.addHP(-damage);
                if (this.hud.getHP() <= 0) {
                    this.triggerGameOver();
                }
            }
        }
        this.scrollFloor(delta);
    }
    triggerGameOver() {
        this.isGameOver = true;
        this.gameOver.show(this.hud.getScore());
    }
    restart() {
        this.isGameOver = false;
        this.isFinalVictory = false;
        this.bossActive = false;
        this.currentBossType = null;
        this.currentStage = 1;
        this.hud.reset();
        this.player.object.position.set(0, 0, 0);
        this.bullets.getActiveBullets().forEach((bullet)=>bullet.deactivate());
        this.enemies.getActiveEnemies().forEach((enemy)=>enemy.deactivate());
        this.bossBullets.getActiveBullets().forEach((bullet)=>bullet.deactivate());
        if (this.boss.isActive()) {
            this.boss.deactivate();
        }
        this.bossHealthBar.hide();
        this.enemies.setSpawningEnabled(true);
        setTimeout(()=>{
            if (this.currentStage === 1 && !this.bossActive) {
                this.spawnBoss('dreadnought');
            }
        }, 15000);
    }
    spawnBoss(type) {
        this.bossActive = true;
        this.currentBossType = type;
        this.enemies.setSpawningEnabled(false);
        const bossPosition = new Vector3(0, 0, -20);
        this.boss.spawn(bossPosition, type, (origin, direction)=>{
            this.bossBullets.fire(origin, direction);
        });
        const bossNames = {
            dreadnought: 'DREADNOUGHT',
            destroyer: 'DESTROYER',
            annihilator: 'ANNIHILATOR'
        };
        this.bossHealthBar.show(this.boss.maxHitPoints, bossNames[type]);
    }
    handleBossDefeat() {
        this.bossActive = false;
        this.bossHealthBar.hide();
        const bossCoreDrops = {
            dreadnought: 1,
            destroyer: 1,
            annihilator: 3
        };
        const coreCount = this.currentBossType ? bossCoreDrops[this.currentBossType] : 1;
        this.partsManager.addBossCore(coreCount);
        const bossScore = 100;
        this.hud.addScore(bossScore);
        this.partsManager.addScore(bossScore);
        if (this.currentStage === 3) {
            this.triggerFinalVictory(coreCount);
        } else {
            this.stageClear.show(this.hud.getScore(), coreCount, false);
        }
        this.currentBossType = null;
    }
    proceedToNextStage() {
        this.currentStage++;
        this.enemies.setSpawningEnabled(true);
        setTimeout(()=>{
            if (this.currentStage <= 3) {
                const nextBoss = this.stageSequence[this.currentStage - 1];
                this.spawnBoss(nextBoss);
            }
        }, 5000);
    }
    triggerFinalVictory(coreCount) {
        this.isFinalVictory = true;
        this.stageClear.show(this.hud.getScore(), coreCount, true);
    }
    handleStageClearKey(e) {
        if (e.key === ' ' && this.stageClear.isVisible() && !this.isFinalVictory) {
            this.stageClear.hide();
            this.proceedToNextStage();
        }
    }
    scrollFloor(delta) {
        const speed = 6;
        this.scrollables.forEach((object)=>{
            object.position.z += delta * speed;
            if (object.position.z > 6) {
                object.position.z -= 12;
            }
        });
    }
    handleResize() {
        const { width, height } = this.renderer.getSize();
        const safeWidth = Math.max(width, 1);
        const safeHeight = Math.max(height, 1);
        this.renderer.resize(safeWidth, safeHeight);
        this.camera.setAspect(safeWidth / safeHeight);
    }
    initializeScene() {
        this.scene.background = new Color('#020617');
        const ambient = new AmbientLight(0xffffff, 0.45);
        const directional = new DirectionalLight(0xffffff, 0.9);
        directional.position.set(4, 8, 6);
        this.scene.add(this.player.object);
        this.scene.add(this.bullets.group);
        this.scene.add(this.enemies.group);
        this.scene.add(this.boss.object);
        this.scene.add(this.bossBullets.group);
        const runwaySegments = this.createRunwaySegments();
        runwaySegments.forEach((segment)=>this.scene.add(segment));
        const helper = new GridHelper(40, 20, 0x1d4ed8, 0x1e293b);
        helper.position.y = -0.49;
        this.scene.add(ambient, directional, helper);
    }
    createRunwaySegments() {
        const segments = [];
        for(let i = 0; i < 2; i += 1){
            const segment = new Group();
            const plane = new Mesh(new PlaneGeometry(8, 12), new MeshStandardMaterial({
                color: 0x0f172a,
                metalness: 0.1,
                roughness: 0.8
            }));
            plane.rotation.x = -Math.PI / 2;
            plane.position.y = -0.5;
            const stripMaterial = new MeshStandardMaterial({
                color: 0xfbbf24,
                emissive: 0xf59e0b
            });
            const strip = new Mesh(new PlaneGeometry(0.3, 8), stripMaterial);
            strip.rotation.x = -Math.PI / 2;
            strip.position.set(0, -0.48, 0);
            segment.add(plane, strip);
            segment.position.z = -i * 12;
            segments.push(segment);
            this.scrollables.push(segment);
        }
        return segments;
    }
    handleShopKey(e) {
        if (e.key.toLowerCase() === 's' && !this.isGameOver) {
            if (this.shop.isVisible()) {
                this.shop.hide();
            } else {
                this.shop.show();
            }
        } else if (e.key === 'Escape' && this.shop.isVisible()) {
            this.shop.hide();
        }
    }
    handleShopClose() {}
    handlePlayerFire(origin, direction) {
        const laserStats = this.partsManager.getCurrentStats('laser_cannon');
        const bulletSpeed = laserStats?.bulletSpeed ?? 40;
        const range = laserStats?.range ?? 50;
        this.bullets.fire(origin, direction, bulletSpeed, range);
    }
}
