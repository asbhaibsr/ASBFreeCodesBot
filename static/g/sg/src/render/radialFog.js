/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
const FOG_INCLUDE = '#include <fog_vertex>';
const DEPTH_ASSIGN = /(vFogDepth|fogDepth)\s*=\s*-\s*mvPosition\.z\s*;/g;
export function fogDepthIdent(src) {
    if (/\bfogDepth\b/.test(src) && !/\bvFogDepth\b/.test(src)) return 'fogDepth';
    return 'vFogDepth';
}
export function rewriteFogVertexShader(src) {
    const ident = fogDepthIdent(src);
    const radial = `${ident} = length( mvPosition.xyz );`;
    let out = src.replace(DEPTH_ASSIGN, radial);
    if (out.includes(FOG_INCLUDE) && !out.includes(radial)) {
        out = out.replaceAll(FOG_INCLUDE, `${FOG_INCLUDE}\n#ifdef USE_FOG\n	${radial}\n#endif`);
    }
    return out;
}
let installed = false;
export function installRadialFog() {
    if (installed) return;
    installed = true;
    THREE.ShaderChunk.fog_vertex = rewriteFogVertexShader(THREE.ShaderChunk.fog_vertex);
}
installRadialFog();
const patched = new WeakSet();
export function applyRadialFog(mat) {
    installRadialFog();
    if (patched.has(mat)) return;
    const foggy = mat.fog;
    if (foggy === false) return;
    patched.add(mat);
    mat.userData.radialFog = true;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer)=>{
        prev.call(mat, shader, renderer);
        shader.vertexShader = rewriteFogVertexShader(shader.vertexShader);
    };
    const prevKey = mat.customProgramCacheKey.bind(mat);
    mat.customProgramCacheKey = ()=>prevKey() + '|radialFog';
    mat.needsUpdate = true;
}
export function applyRadialFogDeep(root) {
    installRadialFog();
    root.traverse((obj)=>{
        const drawable = obj;
        const ok = drawable.isMesh || drawable.isSprite || drawable.isLine || drawable.isPoints;
        if (!ok) return;
        const mats = Array.isArray(drawable.material) ? drawable.material : [
            drawable.material
        ];
        for (const m of mats){
            if (m) applyRadialFog(m);
        }
    });
}
