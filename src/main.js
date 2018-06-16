import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';
import { GameLoop } from './core/GameLoop.js';

const canvas = document.getElementById('game');

if (canvas instanceof HTMLCanvasElement) {
  const viewport = new Viewport(canvas);

  const update = (_dt) => {
    // Fixed 60Hz simulation step
  };

  const render = (_alpha) => {
    viewport.clear(CONFIG.BG_COLOR);
  };

  const loop = new GameLoop(update, render);
  loop.start();
}
