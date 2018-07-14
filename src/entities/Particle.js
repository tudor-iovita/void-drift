import { Vec2 } from '../math/Vec2.js';

export class Particle {
  constructor() {
    this.active = false;
    this.pos = new Vec2();
    this.vel = new Vec2();
    this.life = 0;
    this.maxLife = 0.5;
    this.size = 2;
    this.color = '#ffffff';
  }

  reset(x, y, vx, vy, maxLife = 0.5, size = 2, color = '#ffffff') {
    this.pos.set(x, y);
    this.vel.set(vx, vy);
    this.life = maxLife;
    this.maxLife = maxLife;
    this.size = size;
    this.color = color;
    return this;
  }
}
