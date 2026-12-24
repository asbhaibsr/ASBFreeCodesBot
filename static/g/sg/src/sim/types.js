/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
export const CELL = 2;
export const GRID_W = 88;
export const GRID_H = 88;
export const WALL_H = 6;
export const CEIL_H = 4.2;
export const GEN_VERSION = 4;
export const MAP_CODEC_VERSION = 1;
export const PLAYER_RADIUS = 0.55;
export const PLAYER_EYE = 1.7;
export const PLAYER_HEIGHT = 1.9;
export const ECONOMY_FLOOR = 2.2;
export const NOISE_TTL = 1.6;
export const SECRET_PLATE_TIME = 0.7;
export function cellToWorld(c) {
    return (c + 0.5) * CELL;
}
