import { Vec2 } from '../math/Vec2.js';

export class Bullet {
  constructor() {
    this.active = false;
    this.pos = new Vec2();
    this.vel = new Vec2();
    this.radius = 3;
    this.damage = 10;
    this.ttl = 0;
    this.owner = 'player';
  }

  reset(x, y, vx, vy, ttl = 1.2, damage = 10, owner = 'player') {
    this.pos.set(x, y);
    this.vel.set(vx, vy);
    this.ttl = ttl;
    this.damage = damage;
    this.owner = owner;
    return this;
  }
}
