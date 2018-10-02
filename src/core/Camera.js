import { Vec2 } from '../math/Vec2.js';

export class Camera {
  constructor(viewport) {
    this.viewport = viewport;
    this.pos = new Vec2(0, 0);
    this.target = new Vec2(0, 0);
    this.lerpSpeed = 6.5;
    this.zoom = 1;
  }

  snapTo(x, y) {
    this.pos.set(x, y);
    this.target.set(x, y);
  }

  follow(targetPos, dt) {
    this.target.copy(targetPos);
    const t = 1 - Math.exp(-this.lerpSpeed * dt);
    this.pos.x += (this.target.x - this.pos.x) * t;
    this.pos.y += (this.target.y - this.pos.y) * t;
  }

  getTopLeftX() {
    return this.pos.x - (this.viewport.width * 0.5) / this.zoom;
  }

  getTopLeftY() {
    return this.pos.y - (this.viewport.height * 0.5) / this.zoom;
  }

  applyTransform(ctx) {
    ctx.save();
    ctx.translate(this.viewport.width * 0.5, this.viewport.height * 0.5);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.pos.x, -this.pos.y);
  }

  restoreTransform(ctx) {
    ctx.restore();
  }
}
