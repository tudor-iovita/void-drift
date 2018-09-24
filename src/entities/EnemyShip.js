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
    this.separationRadius = 68;
    this.avoidMargin = 52;
    this.score = 150;

    this.fireInterval = 1.35;
    this.fireTimer = 0.6 + Math.random() * 0.7;
    this.bulletSpeed = 410;
    this.fireRange = 460;

    this._desired = new Vec2();
    this._steer = new Vec2();
    this._diff = new Vec2();
    this._aimPos = new Vec2();
  }

  takeDamage(amount) {
    this.hp -= amount;
    return this.hp <= 0;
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

  separate(enemies) {
    this._steer.set(0, 0);
    let count = 0;
    const rSq = this.separationRadius * this.separationRadius;

    for (let i = 0; i < enemies.length; i += 1) {
      const other = enemies[i];
      if (other === this || other.hp <= 0) continue;
      const dSq = Vec2.distSq(this.pos, other.pos);
      if (dSq > 0 && dSq < rSq) {
        Vec2.sub(this.pos, other.pos, this._diff);
        this._diff.normalize().mult(1 / Math.sqrt(dSq));
        this._steer.add(this._diff);
        count += 1;
      }
    }

    if (count > 0) {
      this._steer.mult(1 / count).normalize().mult(this.maxSpeed).sub(this.vel).limit(this.maxForce);
    }
    return this._steer;
  }

  avoidAsteroids(asteroids) {
    this._steer.set(0, 0);
    for (let i = 0; i < asteroids.length; i += 1) {
      const ast = asteroids[i];
      if (ast.hp <= 0) continue;
      const safeDist = this.radius + ast.radius + this.avoidMargin;
      const dSq = Vec2.distSq(this.pos, ast.pos);
      if (dSq > 0.001 && dSq < safeDist * safeDist) {
        const dist = Math.sqrt(dSq);
        Vec2.sub(this.pos, ast.pos, this._diff);
        const strength = (safeDist - dist) / safeDist;
        this._diff.mult((strength * this.maxForce * 2) / dist);
        this._steer.add(this._diff);
      }
    }
    return this._steer.limit(this.maxForce * 1.6);
  }

  computeLeadShot(target, outVel) {
    const dx = target.pos.x - this.pos.x;
    const dy = target.pos.y - this.pos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > this.fireRange || dist <= 0.001) return false;

    const tti = dist / this.bulletSpeed;
    this._aimPos.set(target.pos.x + target.vel.x * tti, target.pos.y + target.vel.y * tti);
    Vec2.sub(this._aimPos, this.pos, outVel);
    outVel.normalize().mult(this.bulletSpeed);
    return true;
  }

  update(dt, player, enemies, asteroids, onFire) {
    if (player) this.acc.add(this.seek(player.pos));
    if (enemies) this.acc.add(this.separate(enemies).mult(1.5));
    if (asteroids) this.acc.add(this.avoidAsteroids(asteroids).mult(2.0));

    this.vel.add(this.acc.mult(dt)).limit(this.maxSpeed);
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.acc.set(0, 0);

    if (player) {
      this.angle = Math.atan2(player.pos.y - this.pos.y, player.pos.x - this.pos.x);
      this.fireTimer -= dt;
      if (this.fireTimer <= 0 && onFire) {
        this.fireTimer = this.fireInterval;
        onFire(this);
      }
    } else if (this.vel.magSq() > 1) {
      this.angle = this.vel.angle();
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.angle);

    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-4, -11);
    ctx.lineTo(-12, -4);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-12, 4);
    ctx.lineTo(-4, 11);
    ctx.closePath();

    ctx.strokeStyle = '#ff7675';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
