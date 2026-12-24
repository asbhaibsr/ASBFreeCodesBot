/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { Game } from './core/Game.js';
const root = document.querySelector('#app');
if (!root) {
    throw new Error('Failed to find #app container');
}
const canvasHost = document.createElement('div');
canvasHost.className = 'game-surface';
root.appendChild(canvasHost);
const game = new Game({
    container: canvasHost
});
game.start();
if (import.meta.hot) {
    import.meta.hot.accept();
    import.meta.hot.dispose(()=>{
        game.dispose();
        canvasHost.remove();
    });
}
