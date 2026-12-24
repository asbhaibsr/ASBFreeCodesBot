/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { Game } from './app/game.js';
const canvas = document.getElementById('game-canvas');
const url = new URL(window.location.href);
const e2e = url.searchParams.has('e2e') || url.searchParams.has('test');
const game = new Game(canvas, e2e);
document.getElementById('intro')?.remove();
if (e2e) {
    window.__GAME__ = game.getDebugApi();
    console.log('[seventh-gun] e2e debug api enabled');
}
