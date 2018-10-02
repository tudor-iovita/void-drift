import { Vec2 } from '../math/Vec2.js';

export class Camera {
  constructor(viewport) {
    this.viewport = viewport;
    this.pos = new Vec2(0, 0);
    this.target = new Vec2(0, 0);
    this.lerpSpeed = 6.5;
    this.zoom = 1;

    this.trauma = 0;
    this.traumaDecay = 1.9;
    this.maxShakeOffset = 22;
    this.maxShakeAngle = 0.035;
    this.shakeOffset = new Vec2(0, 0);
    this.shakeAngle = 0;

    this.hitStopTimer = 0;
  }

  snapTo(x, y) {
    this.pos.set(x, y);
    this.target.set(x, y);
  }

  addTrauma(amount) {
    this.trauma = Math.min(1, Math.max(0, this.trauma + amount));
  }

  triggerHitStop(duration = 0.055) {
    if (duration > this.hitStopTimer) {
      this.hitStopTimer = duration;
    }
  }

  isFrozen() {
    return this.hitStopTimer > 0;
  }

  update(targetPos, dt) {
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
    }

    if (targetPos) {
      this.target.copy(targetPos);
      const t = 1 - Math.exp(-this.lerpSpeed * dt);
      this.pos.x += (this.target.x - this.pos.x) * t;
      this.pos.y += (this.target.y - this.pos.y) * t;
    }

    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma;
      this.shakeOffset.set(
        (Math.random() * 2 - 1) * this.maxShakeOffset * shake,
        (Math.random() * 2 - 1) * this.maxShakeOffset * shake
      );
      this.shakeAngle = (Math.random() * 2 - 1) * this.maxShakeAngle * shake;
      this.trauma = Math.max(0, this.trauma - this.traumaDecay * dt);
    } else {
      this.shakeOffset.set(0, 0);
      this.shakeAngle = 0;
    }
  }

  getTopLeftX() {
    return this.pos.x - (this.viewport.width * 0.5) / this.zoom;
  }

  getTopLeftY() {
    return this.pos.y - (this.viewport.height * 0.5) / this.zoom;
  }

  applyTransform(ctx) {
    ctx.save();
    ctx.translate(
      this.viewport.width * 0.5 + this.shakeOffset.x,
      this.viewport.height * 0.5 + this.shakeOffset.y
    );
    if (this.shakeAngle !== 0) {
      ctx.rotate(this.shakeAngle);
    }
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.pos.x, -this.pos.y);
  }

  restoreTransform(ctx) {
    ctx.restore();
  }
}
