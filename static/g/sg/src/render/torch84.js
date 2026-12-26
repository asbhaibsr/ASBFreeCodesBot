/* Copyright by - @asbhaibsr · Seventh Gun v84: deewar/farsh par haath ki mashaal ki asli roshni + ubhar (bump) — sirf dikhawat, khel wahi. */
import * as THREE from 'three';
export const U84 = { uTorch: { value: new THREE.Vector3() }, uK: { value: 1.0 }, uBase: { value: .84 }, uBump: { value: 2.2 } };
export const LITE84 = (() => { try { if (/[?&]lite=1/.test(location.search) || localStorage.getItem('asb_lite') === '1') return true; const dm = navigator.deviceMemory || 4, hc = navigator.hardwareConcurrency || 4; return dm <= 2 || (hc <= 4 && /Android [5-9]\b/.test(navigator.userAgent)); } catch (e) { return false; } })();
export function torchLit(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, r) => {
        if (prev) prev.call(mat, shader, r);
        Object.assign(shader.uniforms, U84);
        shader.vertexShader = 'varying vec3 vWP84;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvWP84 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = 'varying vec3 vWP84;\nuniform vec3 uTorch; uniform float uK; uniform float uBase; uniform float uBump;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
	{ vec3 dpx = dFdx(vWP84), dpy = dFdy(vWP84); vec3 N = normalize(cross(dpx, dpy));
	  float l = dot(diffuseColor.rgb, vec3(.299, .587, .114)); float dlx = dFdx(l), dly = dFdy(l);
	  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
	  vec3 Nb = normalize(abs(det) * N - sign(det) * (dlx * r1 + dly * r2) * uBump);
	  vec3 L = uTorch - vWP84; float d = length(L); L /= max(d, 1e-3);
	  float ndl = max(dot(Nb, L), 0.), ndl0 = max(dot(N, L), 0.);
	  float att = 1. / (1. + d * d * .045);
	  float edge = clamp(1. + (ndl - ndl0) * 1.6, .55, 1.45);
	  diffuseColor.rgb *= (uBase + uK * 1.05 * ndl * att) * mix(1., edge, .7); }`);
    };
    const prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.customProgramCacheKey = () => prevKey() + '|torch84';
    mat.needsUpdate = true;
    return mat;
}
/* hawa me tairti dhool — mashaal ki roshni me chamakti */
export function dust(scene) {
    if (LITE84) return null;
    const n = 260, p = new Float32Array(n * 3), v = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 16; p[i * 3 + 1] = Math.random() * 3.2; p[i * 3 + 2] = (Math.random() - .5) * 16; v[i] = .04 + Math.random() * .12; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({ size: .045, map: new THREE.CanvasTexture(c), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2b0 });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.name = 'asb-dust84'; scene.add(pts);
    let last = performance.now();
    return function (cam) { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
        for (let i = 0; i < n; i++) { let px = p[i * 3], py = p[i * 3 + 1] + v[i] * dt * .4, pz = p[i * 3 + 2];
            px += Math.sin(t * .7 + i) * .002; if (py > 3.2) py = 0;
            if (px - cam.x > 8) px -= 16; else if (px - cam.x < -8) px += 16; if (pz - cam.z > 8) pz -= 16; else if (pz - cam.z < -8) pz += 16;
            p[i * 3] = px; p[i * 3 + 1] = py; p[i * 3 + 2] = pz; }
        g.attributes.position.needsUpdate = true; };
}
