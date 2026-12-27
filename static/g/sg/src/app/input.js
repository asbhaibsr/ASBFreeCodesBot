/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { tx, ty } from '../asb/land89.js';   /* ASB v89: tedhi screen me touch ka sahi point */
export function isEditableTarget(target) {
    if (!(target instanceof Element)) return false;
    return !!target.closest('input, textarea, [contenteditable]');
}
export class InputManager {
    canvas;
    screens;
    state = {
        moveX: 0,
        moveZ: 0,
        yawDelta: 0,
        pitchDelta: 0,
        fire: false,
        use: false,
        gunSwitch: null,
        wheel: 0
    };
    pointerLocked = false;
    sensitivity = 1;
    paused = false;
    isTouch = false;
    keys = new Set();
    touchMove = null;
    touchLook = null;
    onPointerLockChange = null;
    onPauseToggle = null;
    onMapToggle = null;
    onScoreboardToggle = null;
    onLook = null;
    e2eClick = false;
    stickBase = null;
    stickNub = null;
    constructor(canvas, screens){
        this.canvas = canvas;
        this.screens = screens;
        this.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
        this.bindDesktop();
        this.bindTouch();
    }
    setCallbacks(cbs) {
        this.onPointerLockChange = cbs.onPointerLockChange ?? null;
        this.onPauseToggle = cbs.onPauseToggle ?? null;
        this.onMapToggle = cbs.onMapToggle ?? null;
        this.onScoreboardToggle = cbs.onScoreboardToggle ?? null;
        this.onLook = cbs.onLook ?? null;
    }
    requestLock() {
        if (this.isTouch) return;
        this.canvas.requestPointerLock?.();
    }
    releaseLock() {
        if (document.pointerLockElement) document.exitPointerLock?.();
    }
    bindDesktop() {
        window.addEventListener('keydown', (e)=>{
            if (isEditableTarget(e.target)) return;
            if (e.repeat) {
                if (e.code === 'Tab') e.preventDefault();
                return;
            }
            this.keys.add(e.code);
            if (e.code === 'KeyM') {
                e.preventDefault();
                this.onMapToggle?.();
            }
            if (e.code === 'Tab') {
                e.preventDefault();
                this.onScoreboardToggle?.();
            }
            if (e.code === 'Escape') {
                this.onPauseToggle?.();
            }
            if (e.code === 'KeyE') this.state.use = true;
            if (e.code.startsWith('Digit')) {
                const n = Number(e.code.slice(5));
                if (n >= 1 && n <= 7) this.state.gunSwitch = n;
            }
        });
        window.addEventListener('keyup', (e)=>this.keys.delete(e.code));
        window.addEventListener('blur', ()=>{
            this.keys.clear();
            this.state.fire = false;
            if (!this.paused) this.onPauseToggle?.();
        });
        document.addEventListener('pointerlockchange', ()=>{
            this.pointerLocked = document.pointerLockElement === this.canvas;
            this.onPointerLockChange?.();
        });
        this.canvas.addEventListener('mousedown', (e)=>{
            if (e.button === 0 && (this.pointerLocked || this.e2eClick)) this.state.fire = true;
        });
        window.addEventListener('mouseup', (e)=>{
            if (e.button === 0) this.state.fire = false;
        });
        document.addEventListener('mousemove', (e)=>{
            if (!this.pointerLocked) return;
            const dyaw = -e.movementX * 0.0022 * this.sensitivity;
            const dpitch = -e.movementY * 0.0022 * this.sensitivity;
            if (this.onLook) this.onLook(dyaw, dpitch);
            else {
                this.state.yawDelta += dyaw;
                this.state.pitchDelta += dpitch;
            }
        });
        window.addEventListener('wheel', (e)=>{
            if (this.pointerLocked) {
                e.preventDefault();
                this.state.wheel += Math.sign(e.deltaY);
            }
        }, {
            passive: false
        });
        window.addEventListener('contextmenu', (e)=>{
            if (this.pointerLocked) e.preventDefault();
        });
    }
    bindTouch() {
        const zone = this.screens.root.querySelector('#stick-zone');
        this.stickBase = this.screens.root.querySelector('#stick-base');
        this.stickNub = this.screens.root.querySelector('#stick-nub');
        if (!zone) return;
        zone.addEventListener('touchstart', (e)=>{
            e.preventDefault();
            if (this.touchMove) return;
            const t = e.changedTouches[0];
            this.touchMove = {
                id: t.identifier,
                baseX: tx(t),
                baseY: ty(t),
                x: tx(t),
                y: ty(t)
            };
            if (this.stickBase) {
                this.stickBase.classList.remove('hidden');
                this.stickBase.style.left = `${tx(t)}px`;
                this.stickBase.style.top = `${ty(t)}px`;
            }
        }, {
            passive: false
        });
        const moveHandler = (e)=>{
            for (const t of Array.from(e.changedTouches)){
                if (this.touchMove && t.identifier === this.touchMove.id) {
                    this.touchMove.x = tx(t);
                    this.touchMove.y = ty(t);
                    const dx = tx(t) - this.touchMove.baseX;
                    const dy = ty(t) - this.touchMove.baseY;
                    const max = 56;
                    const len = Math.hypot(dx, dy);
                    const k = len > max ? max / len : 1;
                    if (this.stickNub) {
                        this.stickNub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
                    }
                } else if (this.touchLook && t.identifier === this.touchLook.id) {
                    const dyaw = -(tx(t) - this.touchLook.lastX) * 0.005 * this.sensitivity;
                    const dpitch = -(ty(t) - this.touchLook.lastY) * 0.005 * this.sensitivity;
                    if (this.onLook) this.onLook(dyaw, dpitch);
                    else {
                        this.state.yawDelta += dyaw;
                        this.state.pitchDelta += dpitch;
                    }
                    this.touchLook.lastX = tx(t);
                    this.touchLook.lastY = ty(t);
                }
            }
        };
        window.addEventListener('touchmove', moveHandler, {
            passive: false
        });
        const endHandler = (e)=>{
            for (const t of Array.from(e.changedTouches)){
                if (this.touchMove && t.identifier === this.touchMove.id) {
                    this.touchMove = null;
                    if (this.stickBase) this.stickBase.classList.add('hidden');
                    if (this.stickNub) this.stickNub.style.transform = 'translate(0,0)';
                } else if (this.touchLook && t.identifier === this.touchLook.id) {
                    this.touchLook = null;
                }
            }
        };
        window.addEventListener('touchend', endHandler);
        window.addEventListener('touchcancel', endHandler);
        this.canvas.addEventListener('touchstart', (e)=>{
            if (!this.touchLook) {
                const t = e.changedTouches[0];
                this.touchLook = {
                    id: t.identifier,
                    lastX: tx(t),
                    lastY: ty(t)
                };
            }
        }, {
            passive: true
        });
    }
    poll(yaw, pitch) {
        let mx = 0, mz = 0;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) mz += 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) mz -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
        if (this.touchMove) {
            const dx = this.touchMove.x - this.touchMove.baseX;
            const dy = this.touchMove.y - this.touchMove.baseY;
            const max = 56;
            mx = Math.max(-1, Math.min(1, dx / max));
            mz = Math.max(-1, Math.min(1, -dy / max));
        }
        const out = {
            moveX: mx,
            moveZ: mz,
            yaw: yaw + this.state.yawDelta,
            pitch: Math.max(-1.45, Math.min(1.45, pitch + this.state.pitchDelta)),
            fire: this.state.fire,
            use: this.state.use,
            switchGun: this.state.gunSwitch,
            wheel: this.state.wheel
        };
        this.state.yawDelta = 0;
        this.state.pitchDelta = 0;
        this.state.use = false;
        this.state.gunSwitch = null;
        this.state.wheel = 0;
        return out;
    }
    setFire(down) {
        this.state.fire = down;
    }
}
