import { Vec2 } from '../math/Vec2.js';
import { ObjectPool } from './ObjectPool.js';
import { GAME_STATES } from './StateMachine.js';
import { Player } from '../entities/Player.js';
import { Asteroid } from '../entities/Asteroid.js';
import { EnemyShip } from '../entities/EnemyShip.js';
import { Bullet } from '../entities/Bullet.js';
import { Particle } from '../entities/Particle.js';
import { FloatingText } from '../entities/FloatingText.js';
import { SpatialGrid } from '../systems/SpatialGrid.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { HUD } from '../systems/HUD.js';

export class GameWorld {
  constructor(viewport, input, camera, sfx, stateMachine, highScores) {
    this.viewport = viewport;
    this.input = input;
    this.camera = camera;
    this.sfx = sfx;
    this.stateMachine = stateMachine;
    this.highScores = highScores;

    this.grid = new SpatialGrid(128);
    this.collisions = new CollisionSystem(this.grid);
    this.hud = new HUD();

    this.bulletPool = new ObjectPool(() => new Bullet(), 160);
    this.particlePool = new ObjectPool(() => new Particle(), 240);
    this.textPool = new ObjectPool(() => new FloatingText(), 48);

    this.player = null;
    this.asteroids = [];
    this.enemies = [];
    this.crystals = [];
    this.stars = this._createStars(140);

    this.score = 0;
    this.ore = 0;
    this.wave = 1;
    this.isNewBest = false;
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
    this.isNewBest = false;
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
    b.reset(
      this.player.pos.x + Math.cos(this.player.angle) * 18,
      this.player.pos.y + Math.sin(this.player.angle) * 18,
      vx,
      vy,
      1.1,
      this.weaponDamage,
      'player'
    );
    this.sfx.playLaser(false);
  }

  fireEnemyWeapon(enemy) {
    if (!this.player) return;
    if (!enemy.computeLeadShot(this.player, this._leadVel)) return;
    const b = this.bulletPool.acquire();
    b.reset(enemy.pos.x, enemy.pos.y, this._leadVel.x, this._leadVel.y, 1.35, 10, 'enemy');
    this.sfx.playLaser(true);
  }

  hitTarget(target, damage, impactVel) {
    const destroyed = target.takeDamage(damage);
    this.spawnExplosion(target.pos.x, target.pos.y, '#ffeaa7', 5, 0.6);
    if (!destroyed) return;

    this.score += target.score || 25;
    this.spawnText(target.pos.x, target.pos.y, '+' + (target.score || 25), '#7ef9ff');

    if (typeof target.fracture === 'function') {
      const res = target.fracture(impactVel);
      for (let i = 0; i < res.children.length; i += 1) this.asteroids.push(res.children[i]);
      for (let i = 0; i < res.drops.length; i += 1) this.crystals.push(res.drops[i]);
      const big = target.tier === 'large';
      this.sfx.playExplosion(big ? 1.2 : 0.7);
      this.camera.addTrauma(big ? 0.42 : 0.22);
      if (big) this.camera.triggerHitStop(0.04);
      this.spawnExplosion(target.pos.x, target.pos.y, '#dfe6e9', big ? 18 : 10, 1);
    } else {
      this.sfx.playExplosion(0.95);
      this.camera.addTrauma(0.35);
      this.spawnExplosion(target.pos.x, target.pos.y, '#ff7675', 16, 1.1);
    }
  }

  collectCrystal(crystal) {
    this.ore += crystal.value;
    this.score += crystal.value * 2;
    this.sfx.playPickup();
    this.spawnText(crystal.pos.x, crystal.pos.y, '+' + crystal.value + ' ORE', '#55efc4');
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
      this.spawnExplosion(this.player.pos.x, this.player.pos.y, '#7ef9ff', 28, 1.3);
      this.isNewBest = this.highScores.record(this.score, this.wave);
      this.stateMachine.transition(GAME_STATES.GAME_OVER);
    }
  }

  applyUpgrade(choice) {
    if (!this.player || this.ore < 30) return;
    if (choice === 1) {
      this.ore -= 30;
      this.weaponDamage += 5;
      this.player.coolRate += 6;
    } else if (choice === 2) {
      this.ore -= 30;
      this.player.maxShield += 20;
      this.player.shield = this.player.maxShield;
    } else if (choice === 3) {
      this.ore -= 30;
      this.player.hull = Math.min(this.player.maxHull, this.player.hull + 40);
    }
  }

  updatePlaying(dt) {
    if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
      this.sfx.setThrusterActive(false);
      this.stateMachine.transition(GAME_STATES.PAUSED);
      return;
    }

    if (this.camera.isFrozen()) {
      this.camera.update(this.player.pos, dt);
      return;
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

    this.collisions.resolve(this);
    this.camera.update(this.player.pos, dt);

    if (this.asteroids.length === 0 && this.enemies.length === 0) {
      this.sfx.setThrusterActive(false);
      this.stateMachine.transition(GAME_STATES.UPGRADE_SHOP);
    }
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

  renderWorld(ctx) {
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
    this.hud.render(ctx, this.viewport, {
      player: this.player,
      score: this.score,
      bestScore: this.highScores.getBest(),
      wave: this.wave,
      ore: this.ore,
      asteroids: this.asteroids,
      enemies: this.enemies,
      crystals: this.crystals
    });
  }
}
