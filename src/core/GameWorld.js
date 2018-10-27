import { Vec2 } from '../math/Vec2.js';
import { ObjectPool } from './ObjectPool.js';
import { Player } from '../entities/Player.js';
import { Asteroid } from '../entities/Asteroid.js';
import { EnemyShip } from '../entities/EnemyShip.js';
import { Bullet } from '../entities/Bullet.js';
import { Particle } from '../entities/Particle.js';
import { FloatingText } from '../entities/FloatingText.js';
import { SpatialGrid } from '../systems/SpatialGrid.js';

export class GameWorld {
  constructor(viewport, input, camera, sfx) {
    this.viewport = viewport;
    this.input = input;
    this.camera = camera;
    this.sfx = sfx;

    this.grid = new SpatialGrid(128);
    this.candidates = [];

    this.bulletPool = new ObjectPool(() => new Bullet(), 160);
    this.particlePool = new ObjectPool(() => new Particle(), 240);
    this.textPool = new ObjectPool(() => new FloatingText(), 48);

    this.player = null;
    this.asteroids = [];
    this.enemies = [];
    this.crystals = [];
    this.stars = this._createStars(120);

    this.score = 0;
    this.bestScore = Number(localStorage.getItem('voiddrift_best') || 0);
    this.ore = 0;
    this.wave = 1;
    this.weaponDamage = 14;
    this._leadVel = new Vec2();
  }

  _createStars(count) {
    const list = new Array(count);
    for (let i = 0; i < count; i += 1) {
      list[i] = {
        x: (Math.random() - 0.5) * 4000,
        y: (Math.random() - 0.5) * 4000,
        depth: 0.2 + Math.random() * 0.6,
        size: Math.random() < 0.25 ? 2 : 1
      };
    }
    return list;
  }

  startNewRun() {
    this.bulletPool.releaseAll();
    this.particlePool.releaseAll();
    this.textPool.releaseAll();
    this.asteroids.length = 0;
    this.enemies.length = 0;
    this.crystals.length = 0;

    this.player = new Player(0, 0);
    this.camera.snapTo(0, 0);
    this.score = 0;
    this.ore = 0;
    this.wave = 1;
    this.weaponDamage = 14;
    this.spawnWave(this.wave);
  }

  spawnWave(waveNum) {
    const astCount = 4 + waveNum * 2;
    for (let i = 0; i < astCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const dist = 340 + Math.random() * 480;
      const tier = Math.random() < 0.7 ? 'large' : 'medium';
      this.asteroids.push(
        new Asteroid(this.player.pos.x + Math.cos(a) * dist, this.player.pos.y + Math.sin(a) * dist, tier)
      );
    }

    const enemyCount = Math.min(8, 1 + Math.floor(waveNum * 0.8));
    for (let i = 0; i < enemyCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const dist = 480 + Math.random() * 360;
      this.enemies.push(
        new EnemyShip(this.player.pos.x + Math.cos(a) * dist, this.player.pos.y + Math.sin(a) * dist)
      );
    }
  }

  spawnExplosion(x, y, color, count, speedScale = 1) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = (40 + Math.random() * 160) * speedScale;
      const p = this.particlePool.acquire();
      p.reset(x, y, Math.cos(a) * spd, Math.sin(a) * spd, 0.35 + Math.random() * 0.35, 2, color);
    }
  }

  spawnText(x, y, label, color) {
    const t = this.textPool.acquire();
    t.reset(x, y, label, color, 0.85);
  }


  firePlayerWeapon() {
    if (!this.player || !this.player.canFire()) return;
    this.player.registerShot();
    const speed = 680;
    const vx = Math.cos(this.player.angle) * speed + this.player.vel.x * 0.25;
    const vy = Math.sin(this.player.angle) * speed + this.player.vel.y * 0.25;
    const b = this.bulletPool.acquire();
    b.reset(this.player.pos.x + Math.cos(this.player.angle) * 18, this.player.pos.y + Math.sin(this.player.angle) * 18, vx, vy, 1.1, this.weaponDamage, "player");
    this.sfx.playLaser(false);
  }

  fireEnemyWeapon(enemy) {
    if (!this.player || !enemy.computeLeadShot(this.player, this._leadVel)) return;
    const b = this.bulletPool.acquire();
    b.reset(enemy.pos.x, enemy.pos.y, this._leadVel.x, this._leadVel.y, 1.35, 10, "enemy");
    this.sfx.playLaser(true);
  }

  hitTarget(target, damage, impactVel) {
    const destroyed = target.takeDamage(damage);
    this.spawnExplosion(target.pos.x, target.pos.y, "#ffeaa7", 5, 0.6);
    if (!destroyed) return;
    this.score += target.score || 25;
    this.spawnText(target.pos.x, target.pos.y, "+" + (target.score || 25), "#7ef9ff");
    if (typeof target.fracture === "function") {
      const res = target.fracture(impactVel);
      for (let i = 0; i < res.children.length; i += 1) this.asteroids.push(res.children[i]);
      for (let i = 0; i < res.drops.length; i += 1) this.crystals.push(res.drops[i]);
      const big = target.tier === "large";
      this.sfx.playExplosion(big ? 1.2 : 0.7);
      this.camera.addTrauma(big ? 0.42 : 0.22);
      if (big) this.camera.triggerHitStop(0.04);
      this.spawnExplosion(target.pos.x, target.pos.y, "#dfe6e9", big ? 18 : 10, 1);
    } else {
      this.sfx.playExplosion(0.95);
      this.camera.addTrauma(0.35);
      this.spawnExplosion(target.pos.x, target.pos.y, "#ff7675", 16, 1.1);
    }
  }

  damagePlayer(amount) {
    if (!this.player || this.player.hull <= 0) return;
    this.player.takeDamage(amount);
    this.camera.addTrauma(0.45);
    this.sfx.playExplosion(0.8);
    if (this.player.hull <= 0) {
      this.sfx.setThrusterActive(false);
      this.sfx.playExplosion(1.5);
      this.camera.triggerHitStop(0.08);
      this.spawnExplosion(this.player.pos.x, this.player.pos.y, "#7ef9ff", 28, 1.3);
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
        localStorage.setItem("voiddrift_best", String(this.bestScore));
      }
    }
  }

  applyUpgrade(choice) {
    if (!this.player || this.ore < 30) return;
    if (choice === 1) { this.ore -= 30; this.weaponDamage += 5; this.player.coolRate += 6; }
    else if (choice === 2) { this.ore -= 30; this.player.maxShield += 20; this.player.shield = this.player.maxShield; }
    else if (choice === 3) { this.ore -= 30; this.player.hull = Math.min(this.player.maxHull, this.player.hull + 40); }
  }

  _overlaps(a, b) {
    const r = a.radius + b.radius;
    return Vec2.distSq(a.pos, b.pos) <= r * r;
  }

  resolveCollisions() {
    this.grid.clear();
    for (let i = 0; i < this.asteroids.length; i += 1) {
      if (this.asteroids[i].hp > 0) this.grid.insert(this.asteroids[i]);
    }
    for (let i = 0; i < this.enemies.length; i += 1) {
      if (this.enemies[i].hp > 0) this.grid.insert(this.enemies[i]);
    }

    this.bulletPool.forEachActive((b) => {
      if (b.owner === 'enemy' && this.player && this.player.hull > 0 && this._overlaps(b, this.player)) {
        this.bulletPool.release(b);
        this.damagePlayer(b.damage);
        return;
      }

      this.grid.queryRadius(b.pos.x, b.pos.y, b.radius + 48, this.candidates);
      for (let i = 0; i < this.candidates.length; i += 1) {
        const target = this.candidates[i];
        if (target.hp <= 0 || (b.owner === 'enemy' && target.score === 150)) continue;
        if (this._overlaps(b, target)) {
          this.bulletPool.release(b);
          this.hitTarget(target, b.damage, b.vel);
          break;
        }
      }
    });

    if (!this.player || this.player.hull <= 0) return;

    for (let i = this.crystals.length - 1; i >= 0; i -= 1) {
      const c = this.crystals[i];
      if (this._overlaps(this.player, c)) {
        this.ore += c.value;
        this.score += c.value * 2;
        this.sfx.playPickup();
        this.spawnText(c.pos.x, c.pos.y, '+' + c.value + ' ORE', '#55efc4');
        this.crystals.splice(i, 1);
      }
    }

    this.grid.queryRadius(this.player.pos.x, this.player.pos.y, this.player.radius + 48, this.candidates);
    for (let i = 0; i < this.candidates.length; i += 1) {
      const hazard = this.candidates[i];
      if (hazard.hp > 0 && this._overlaps(this.player, hazard)) {
        const dx = this.player.pos.x - hazard.pos.x;
        const dy = this.player.pos.y - hazard.pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        this.player.vel.x += (dx / dist) * 180;
        this.player.vel.y += (dy / dist) * 180;
        this.damagePlayer(18);
        this.hitTarget(hazard, 25, this.player.vel);
        break;
      }
    }
  }

  update(dt) {
    if (this.camera.isFrozen()) {
      this.camera.update(this.player.pos, dt);
      return 'PLAYING';
    }

    this.player.update(this.input, dt);
    this.sfx.setThrusterActive(this.player.isThrusting);

    if (this.input.isDown('Space') || this.input.mouseDown) {
      this.firePlayerWeapon();
    }

    this.bulletPool.forEachActive((b) => {
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
      b.ttl -= dt;
      if (b.ttl <= 0) this.bulletPool.release(b);
    });

    for (let i = this.asteroids.length - 1; i >= 0; i -= 1) {
      this.asteroids[i].update(dt);
      if (this.asteroids[i].hp <= 0) this.asteroids.splice(i, 1);
    }

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }
      e.update(dt, this.player, this.enemies, this.asteroids, (s) => this.fireEnemyWeapon(s));
    }

    for (let i = this.crystals.length - 1; i >= 0; i -= 1) {
      this.crystals[i].update(dt, this.player.pos, 130);
      if (this.crystals[i].ttl <= 0) this.crystals.splice(i, 1);
    }

    this.particlePool.forEachActive((p) => {
      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;
      p.life -= dt;
      if (p.life <= 0) this.particlePool.release(p);
    });

    this.textPool.forEachActive((t) => {
      t.pos.x += t.vel.x * dt;
      t.pos.y += t.vel.y * dt;
      t.life -= dt;
      if (t.life <= 0) this.textPool.release(t);
    });

    this.resolveCollisions();
    this.camera.update(this.player.pos, dt);

    if (this.player.hull <= 0) return 'GAME_OVER';
    if (this.asteroids.length === 0 && this.enemies.length === 0) {
      this.sfx.setThrusterActive(false);
      return 'SHOP';
    }
    return 'PLAYING';
  }

  renderStarfield(ctx) {
    const camX = this.camera.pos.x;
    const camY = this.camera.pos.y;
    const w = this.viewport.width;
    const h = this.viewport.height;
    ctx.fillStyle = '#576574';
    for (let i = 0; i < this.stars.length; i += 1) {
      const s = this.stars[i];
      const sx = (((s.x - camX * s.depth) % w) + w) % w;
      const sy = (((s.y - camY * s.depth) % h) + h) % h;
      ctx.fillRect(sx, sy, s.size, s.size);
    }
  }

  _drawBar(ctx, x, y, w, h, ratio, color) {
    ctx.strokeStyle = '#4b6584';
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, ratio)), h - 4);
  }

  render(ctx) {
    this.renderStarfield(ctx);
    this.camera.applyTransform(ctx);

    for (let i = 0; i < this.crystals.length; i += 1) this.crystals[i].render(ctx);
    for (let i = 0; i < this.asteroids.length; i += 1) this.asteroids[i].render(ctx);
    for (let i = 0; i < this.enemies.length; i += 1) this.enemies[i].render(ctx);

    this.bulletPool.forEachActive((b) => {
      ctx.beginPath();
      ctx.arc(b.pos.x, b.pos.y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = b.owner === 'enemy' ? '#ff7675' : '#7ef9ff';
      ctx.fill();
    });

    this.particlePool.forEachActive((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.pos.x - p.size * 0.5, p.pos.y - p.size * 0.5, p.size, p.size);
    });
    ctx.globalAlpha = 1;

    if (this.player && this.player.hull > 0) this.player.render(ctx);

    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    this.textPool.forEachActive((t) => {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.pos.x, t.pos.y);
    });
    ctx.globalAlpha = 1;

    this.camera.restoreTransform(ctx);

    if (!this.player) return;
    ctx.font = '13px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a5b1c2';
    ctx.fillText('HULL', 20, 30);
    this._drawBar(ctx, 78, 19, 145, 12, this.player.hull / this.player.maxHull, '#20bf6b');
    ctx.fillText('SHIELD', 20, 48);
    this._drawBar(ctx, 78, 37, 145, 12, this.player.shield / this.player.maxShield, '#45aaf2');
    ctx.fillText('HEAT', 20, 66);
    this._drawBar(ctx, 78, 55, 145, 12, this.player.heat / 100, this.player.overheated ? '#eb3b5a' : '#fed330');

    ctx.textAlign = 'right';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText(`SCORE ${Math.floor(this.score)}   BEST ${Math.max(Math.floor(this.score), this.bestScore)}`, this.viewport.width - 20, 30);
    ctx.fillStyle = '#7ef9ff';
    ctx.fillText(`WAVE ${this.wave}   ORE ${this.ore}`, this.viewport.width - 20, 48);
  }
}
