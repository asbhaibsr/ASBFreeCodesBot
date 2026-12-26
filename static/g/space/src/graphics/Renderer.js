/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { Camera, Color, Scene, WebGLRenderer, ACESFilmicToneMapping, SRGBColorSpace, Vector2, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending, CanvasTexture } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { space } from './Detail.js';   /* ASB v84: asli jaisa antariksh */
export class Renderer {
    renderer;
    container;
    constructor(container){
        this.container = container;
        this.renderer = new WebGLRenderer({
            antialias: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(new Color('#020617'));
        this.renderer.toneMapping = ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.2; this.renderer.outputColorSpace = SRGBColorSpace;   /* ASB: HD roshni */
        this.container.appendChild(this.renderer.domElement);
    }
    render(scene, camera) {
        /* ASB: pehli baar — antariksh (nebula + taare) aur chamak (bloom) */
        if (this._scene !== scene) { this._scene = scene; this._decor(scene); this.composer = null; }
        if (!this.composer) { try { const c = new EffectComposer(this.renderer); c.addPass(new RenderPass(scene, camera)); const s = this.renderer.getSize(new Vector2());
            this.bloom = new UnrealBloomPass(new Vector2(s.x, s.y), .9, .55, .55); c.addPass(this.bloom); c.addPass(new OutputPass()); c.setSize(s.x, s.y); this.composer = c; this._cam = camera; } catch (e) { this.composer = false; } }
        if (this._tick) { try { this._tick(); } catch (e) {} }
        if (this.composer && this._cam === camera) this.composer.render(); else this.renderer.render(scene, camera);
    }
    _decor(scene) {
        const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, '#0b1b4d'); g.addColorStop(.5, '#1a0b3d'); g.addColorStop(1, '#020617'); x.fillStyle = g; x.fillRect(0, 0, 64, 512); const bg = new CanvasTexture(cv); bg.colorSpace = SRGBColorSpace; scene.background = bg;
        const n = 2200, p = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < n; i++) p.push((rnd() - .5) * 400, -20 - rnd() * 120, (rnd() - .5) * 400);
        const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3));
        const st = new Points(geo, new PointsMaterial({ color: 0xdbeafe, size: .9, sizeAttenuation: true, transparent: true, opacity: .9, depthWrite: false, blending: AdditiveBlending })); st.name = 'asb-stars'; scene.add(st);
        try { this._tick = space(scene, this.renderer); } catch (e) { this._tick = null; }
    }
    resize(width, height) {
        this.renderer.setSize(width, height, false);
        if (this.composer) this.composer.setSize(width, height);
    }
    getSize() {
        return {
            width: this.container.clientWidth,
            height: this.container.clientHeight
        };
    }
    dispose() {
        this.renderer.dispose();
        const canvas = this.renderer.domElement;
        if (canvas.parentElement === this.container) {
            this.container.removeChild(canvas);
        }
    }
}
