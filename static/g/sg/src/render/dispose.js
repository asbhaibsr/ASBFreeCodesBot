/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import * as THREE from 'three';
export function disposeOwnedObject(root) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    root.traverse((node)=>{
        const renderable = node;
        if (renderable.geometry && !node.isSprite) geometries.add(renderable.geometry);
        const material = renderable.material;
        if (Array.isArray(material)) material.forEach((m)=>materials.add(m));
        else if (material) materials.add(material);
        const owned = node.userData.ownedTextures;
        if (Array.isArray(owned)) {
            for (const texture of owned)if (texture instanceof THREE.Texture) textures.add(texture);
        }
    });
    root.removeFromParent();
    geometries.forEach((geometry)=>geometry.dispose());
    materials.forEach((material)=>material.dispose());
    textures.forEach((texture)=>texture.dispose());
}
