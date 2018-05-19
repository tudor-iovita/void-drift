import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';

const canvas = document.getElementById('game');
const viewport = new Viewport(canvas);

viewport.clear(CONFIG.BG_COLOR);
