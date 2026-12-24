/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
export function aimDirFromLook(yaw, pitch) {
    const cp = Math.cos(pitch);
    return {
        dirX: -Math.sin(yaw) * cp,
        dirY: -Math.sin(pitch),
        dirZ: -Math.cos(yaw) * cp
    };
}
export function threePitchFromLook(pitch) {
    return -pitch;
}
export function lookPitchFromThree(rotX) {
    return -rotX;
}
