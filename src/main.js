import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';
import { GameLoop } from './core/GameLoop.js';
import { StateMachine, GAME_STATES } from './core/StateMachine.js';
import { Input } from './core/Input.js';

const canvas = document.getElementById('game');

if (canvas instanceof HTMLCanvasElement) {
  const viewport = new Viewport(canvas);
  const input = new Input(canvas);
  const stateMachine = new StateMachine(GAME_STATES.MENU);

  stateMachine
    .register(GAME_STATES.MENU, {})
    .register(GAME_STATES.PLAYING, {})
    .register(GAME_STATES.PAUSED, {})
    .register(GAME_STATES.UPGRADE_SHOP, {})
    .register(GAME_STATES.GAME_OVER, {});

  const update = (dt) => {
    input.updateWorldPosition(0, 0, 1);
    stateMachine.update(dt);
    input.endFrame();
  };

  const render = (alpha) => {
    viewport.clear(CONFIG.BG_COLOR);
    stateMachine.render(viewport.ctx, alpha);
  };

  const loop = new GameLoop(update, render);
  loop.start();
}
