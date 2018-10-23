import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';
import { Input } from './core/Input.js';
import { SoundFX } from './audio/SoundFX.js';
import { Camera } from './core/Camera.js';
import { GameWorld } from './core/GameWorld.js';

const canvas = document.getElementById('game');

if (canvas instanceof HTMLCanvasElement) {
  const viewport = new Viewport(canvas);
  const input = new Input(canvas);
  const sfx = new SoundFX();
  const camera = new Camera(viewport);
  const world = new GameWorld(viewport, input, camera, sfx);

  let state = 'MENU';
  let accumulator = 0;
  let lastTime = performance.now();

  const unlockAudio = () => {
    sfx.unlock();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('keydown', unlockAudio);

  const drawOverlay = (ctx, title, lines) => {
    const cx = viewport.width * 0.5;
    const cy = viewport.height * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 9, 14, 0.72)';
    ctx.fillRect(0, 0, viewport.width, viewport.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7ef9ff';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(title, cx, cy - 85);
    ctx.font = '15px monospace';
    ctx.fillStyle = '#d1d8e0';
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], cx, cy - 25 + i * 28);
    }
    ctx.restore();
  };

  const step = (dt) => {
    input.updateWorldPosition(camera.getTopLeftX(), camera.getTopLeftY(), camera.zoom);

    if (state === 'MENU' || state === 'GAME_OVER') {
      if (input.wasPressed('Enter') || input.wasPressed('Space') || input.mouseClicked) {
        world.startNewRun();
        state = 'PLAYING';
      }
    } else if (state === 'PAUSED') {
      if (input.wasPressed('Escape') || input.wasPressed('KeyP')) state = 'PLAYING';
      else if (input.wasPressed('KeyQ')) state = 'MENU';
    } else if (state === 'SHOP') {
      if (input.wasPressed('Digit1')) world.applyUpgrade(1);
      if (input.wasPressed('Digit2')) world.applyUpgrade(2);
      if (input.wasPressed('Digit3')) world.applyUpgrade(3);
      if (input.wasPressed('Enter') || input.wasPressed('Space')) {
        world.wave += 1;
        world.spawnWave(world.wave);
        state = 'PLAYING';
      }
    } else if (state === 'PLAYING') {
      if (input.wasPressed('Escape') || input.wasPressed('KeyP')) {
        sfx.setThrusterActive(false);
        state = 'PAUSED';
      } else {
        state = world.update(dt);
      }
    }

    input.endFrame();
  };

  const frame = (now) => {
    const dt = Math.min(CONFIG.MAX_FRAME_TIME, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    accumulator += dt;

    while (accumulator >= CONFIG.FIXED_DT) {
      step(CONFIG.FIXED_DT);
      accumulator -= CONFIG.FIXED_DT;
    }

    viewport.clear(CONFIG.BG_COLOR);
    const ctx = viewport.ctx;

    if (state === 'MENU') {
      world.renderStarfield(ctx);
      drawOverlay(ctx, 'VOID DRIFT', [
        'WASD / ARROWS: Thrust & Rotate   |   E / SHIFT: Dash',
        'SPACE / CLICK: Fire Lasers       |   P / ESC: Pause',
        `BEST SCORE: ${world.bestScore}`,
        '',
        'PRESS ENTER OR CLICK TO LAUNCH'
      ]);
    } else {
      world.render(ctx);
      if (state === 'PAUSED') {
        drawOverlay(ctx, 'PAUSED', ['P / ESC: Resume', 'Q: Quit to Menu']);
      } else if (state === 'SHOP') {
        drawOverlay(ctx, `WAVE ${world.wave} CLEARED`, [
          `AVAILABLE ORE: ${world.ore}`,
          '[1] Laser Damage +5 & Cooling (30 ORE)',
          '[2] Max Shield +20 & Recharge (30 ORE)',
          '[3] Repair Hull +40           (30 ORE)',
          '',
          'PRESS ENTER FOR NEXT WAVE'
        ]);
      } else if (state === 'GAME_OVER') {
        drawOverlay(ctx, 'SHIP DESTROYED', [
          `FINAL SCORE: ${Math.floor(world.score)}   |   WAVE: ${world.wave}`,
          `BEST SCORE: ${world.bestScore}`,
          '',
          'PRESS ENTER OR CLICK TO PLAY AGAIN'
        ]);
      }
    }

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}
