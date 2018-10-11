import { CONFIG } from './core/config.js';
import { Viewport } from './core/viewport.js';
import { GameLoop } from './core/GameLoop.js';
import { StateMachine, GAME_STATES } from './core/StateMachine.js';
import { Input } from './core/Input.js';
import { SoundFX } from './audio/SoundFX.js';
import { Camera } from './core/Camera.js';
import { HighScores } from './core/HighScores.js';
import { GameWorld } from './core/GameWorld.js';

const canvas = document.getElementById('game');

if (canvas instanceof HTMLCanvasElement) {
  const viewport = new Viewport(canvas);
  const input = new Input(canvas);
  const sfx = new SoundFX();
  const camera = new Camera(viewport);
  const highScores = new HighScores();
  const stateMachine = new StateMachine(GAME_STATES.MENU);
  const world = new GameWorld(viewport, input, camera, sfx, stateMachine, highScores);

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
    ctx.fillText(title, cx, cy - 90);
    ctx.font = '15px monospace';
    ctx.fillStyle = '#d1d8e0';
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], cx, cy - 30 + i * 28);
    }
    ctx.restore();
  };

  stateMachine
    .register(GAME_STATES.MENU, {
      update() {
        if (input.wasPressed('Enter') || input.wasPressed('Space') || input.mouseClicked) {
          world.startNewRun();
          stateMachine.transition(GAME_STATES.PLAYING);
        }
      },
      render(ctx) {
        world.renderStarfield(ctx);
        drawOverlay(ctx, 'VOID DRIFT', [
          'WASD / ARROWS: Thrust & Rotate   |   E / SHIFT: Dash',
          'SPACE / CLICK: Fire Lasers       |   P / ESC: Pause',
          `BEST SCORE: ${highScores.getBest()}`,
          '',
          'PRESS ENTER OR CLICK TO LAUNCH'
        ]);
      }
    })
    .register(GAME_STATES.PLAYING, {
      update(dt) {
        world.updatePlaying(dt);
      },
      render(ctx) {
        world.renderWorld(ctx);
      }
    })
    .register(GAME_STATES.PAUSED, {
      update() {
        if (input.wasPressed('Escape') || input.wasPressed('KeyP')) {
          stateMachine.transition(GAME_STATES.PLAYING);
        } else if (input.wasPressed('KeyQ')) {
          stateMachine.transition(GAME_STATES.MENU);
        }
      },
      render(ctx) {
        world.renderWorld(ctx);
        drawOverlay(ctx, 'PAUSED', [
          'P / ESC: Resume',
          'Q: Quit to Menu'
        ]);
      }
    })
    .register(GAME_STATES.UPGRADE_SHOP, {
      update() {
        if (input.wasPressed('Digit1')) world.applyUpgrade(1);
        if (input.wasPressed('Digit2')) world.applyUpgrade(2);
        if (input.wasPressed('Digit3')) world.applyUpgrade(3);
        if (input.wasPressed('Enter') || input.wasPressed('Space')) {
          world.wave += 1;
          world.spawnWave(world.wave);
          stateMachine.transition(GAME_STATES.PLAYING);
        }
      },
      render(ctx) {
        world.renderWorld(ctx);
        drawOverlay(ctx, `WAVE ${world.wave} CLEARED`, [
          `AVAILABLE ORE: ${world.ore}`,
          '[1] Laser Damage +5 & Cooling (30 ORE)',
          '[2] Max Shield +20 & Recharge (30 ORE)',
          '[3] Repair Hull +40           (30 ORE)',
          '',
          'PRESS ENTER FOR NEXT WAVE'
        ]);
      }
    })
    .register(GAME_STATES.GAME_OVER, {
      update() {
        if (input.wasPressed('Enter') || input.wasPressed('Space') || input.mouseClicked) {
          world.startNewRun();
          stateMachine.transition(GAME_STATES.PLAYING);
        }
      },
      render(ctx) {
        world.renderWorld(ctx);
        const lines = [
          `FINAL SCORE: ${Math.floor(world.score)}   |   WAVE REACHED: ${world.wave}`,
          `BEST SCORE: ${highScores.getBest()}`
        ];
        if (world.isNewBest) lines.push('NEW HIGH SCORE!');
        lines.push('', 'PRESS ENTER OR CLICK TO PLAY AGAIN');
        drawOverlay(ctx, 'SHIP DESTROYED', lines);
      }
    });

  const update = (dt) => {
    input.updateWorldPosition(camera.getTopLeftX(), camera.getTopLeftY(), camera.zoom);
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
