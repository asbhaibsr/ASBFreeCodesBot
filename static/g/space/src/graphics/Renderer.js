/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { Camera, Color, Scene, WebGLRenderer } from 'three';
export class Renderer {
    renderer;
    container;
    constructor(container){
        this.container = container;
        this.renderer = new WebGLRenderer({
            antialias: true
        });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setClearColor(new Color('#020617'));
        this.container.appendChild(this.renderer.domElement);
    }
    render(scene, camera) {
        this.renderer.render(scene, camera);
    }
    resize(width, height) {
        this.renderer.setSize(width, height, false);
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
