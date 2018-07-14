import { Vec2 } from '../math/Vec2.js';

export class FloatingText {
  constructor() {
    this.active = false;
    this.pos = new Vec2();
    this.vel = new Vec2();
    this.text = '';
    this.life = 0;
    this.maxLife = 0.8;
    this.color = '#7ef9ff';
  }

  reset(x, y, text, color = '#7ef9ff', maxLife = 0.8) {
    this.pos.set(x, y);
    this.vel.set(0, -28);
    this.text = text;
    this.life = maxLife;
    this.maxLife = maxLife;
    this.color = color;
    return this;
  }
}
