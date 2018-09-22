import { Vec2 } from '../math/Vec2.js';

export class EnemyShip {
  constructor(x, y) {
    this.pos = new Vec2(x || 0, y || 0);
    this.vel = new Vec2(0, 0);
    this.acc = new Vec2(0, 0);
    this.angle = 0;
    this.radius = 13;
    this.hp = 30;
    this.maxSpeed = 240;
    this.maxForce = 320;
    this.preferredDist = 190;
    this.score = 150;

    this._desired = new Vec2();
    this._steer = new Vec2();
    this._diff = new Vec2();
  }

  seek(targetPos) {
    Vec2.sub(targetPos, this.pos, this._desired);
    const dist = this._desired.mag();
    if (dist <= 0.001) return this._steer.set(0, 0);

    this._desired.mult(1 / dist);
    if (dist < this.preferredDist) {
      const factor = (dist - this.preferredDist * 0.5) / this.preferredDist;
      this._desired.mult(this.maxSpeed * factor);
    } else {
      this._desired.mult(this.maxSpeed);
    }

    Vec2.sub(this._desired, this.vel, this._steer);
    return this._steer.limit(this.maxForce);
  }
}
