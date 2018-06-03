import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';

const canvas = document.getElementById('game');

if (canvas instanceof HTMLCanvasElement) {
  const viewport = new Viewport(canvas);
  viewport.clear(CONFIG.BG_COLOR);
}
