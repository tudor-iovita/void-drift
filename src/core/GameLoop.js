import { CONFIG } from './config.js';

export class GameLoop {
  constructor(updateFn, renderFn) {
    this.update = updateFn;
    this.render = renderFn;

    this.step = CONFIG.FIXED_DT;
    this.maxFrameTime = CONFIG.MAX_FRAME_TIME;
    this.accumulator = 0;
    this.lastTime = 0;
    this.running = false;
    this.rafId = null;

    this.tick = this.tick.bind(this);
    this.handleVisibilityChange = this.onVisibilityChange.bind(this);
  }

  start() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTime = performance.now();
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  onVisibilityChange() {
    if (!document.hidden && this.running) {
      this.lastTime = performance.now();
      this.accumulator = 0;
    }
  }

  tick(now) {
    if (!this.running) {
      return;
    }

    let frameTime = (now - this.lastTime) / 1000;
    this.lastTime = now;

    if (frameTime < 0) {
      frameTime = 0;
    } else if (frameTime > this.maxFrameTime) {
      frameTime = this.maxFrameTime;
    }

    this.accumulator += frameTime;

    while (this.accumulator >= this.step) {
      this.update(this.step);
      this.accumulator -= this.step;
    }

    const alpha = this.accumulator / this.step;
    this.render(alpha);

    this.rafId = requestAnimationFrame(this.tick);
  }
}
