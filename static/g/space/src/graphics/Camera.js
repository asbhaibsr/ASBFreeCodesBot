/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { PerspectiveCamera, Vector3 } from 'three';
const DEFAULT_FOV = 65;
const DEFAULT_NEAR = 0.1;
const DEFAULT_FAR = 200;
const CAMERA_HEIGHT = 20;
const CAMERA_DISTANCE = 15;
export class GameCamera {
    camera;
    target = new Vector3();
    constructor(initialAspect = 1){
        this.camera = new PerspectiveCamera(DEFAULT_FOV, initialAspect, DEFAULT_NEAR, DEFAULT_FAR);
        this.setDefaultPose();
    }
    get instance() {
        return this.camera;
    }
    setAspect(aspect) {
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
    }
    lookAt(point) {
        this.target.copy(point);
        this.camera.lookAt(this.target);
    }
    moveTowards(position, lerpAlpha) {
        this.camera.position.lerp(position, lerpAlpha);
    }
    setDefaultPose() {
        this.camera.position.set(0, CAMERA_HEIGHT, CAMERA_DISTANCE);
        this.target.set(0, 0, 0);
        this.camera.lookAt(this.target);
    }
}
