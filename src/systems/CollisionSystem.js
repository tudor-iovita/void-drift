import { Vec2 } from '../math/Vec2.js';

export class CollisionSystem {
  constructor(grid) {
    this.grid = grid;
    this.candidates = [];
  }

  _overlaps(a, b) {
    const r = a.radius + b.radius;
    return Vec2.distSq(a.pos, b.pos) <= r * r;
  }

  resolve(world) {
    const { player, asteroids, enemies, crystals, bulletPool } = world;
    this.grid.clear();

    for (let i = 0; i < asteroids.length; i += 1) {
      if (asteroids[i].hp > 0) this.grid.insert(asteroids[i]);
    }
    for (let i = 0; i < enemies.length; i += 1) {
      if (enemies[i].hp > 0) this.grid.insert(enemies[i]);
    }

    bulletPool.forEachActive((bullet) => {
      if (bullet.owner === 'enemy' && player && player.hull > 0) {
        if (this._overlaps(bullet, player)) {
          bulletPool.release(bullet);
          world.damagePlayer(bullet.damage);
          return;
        }
      }

      this.grid.queryRadius(bullet.pos.x, bullet.pos.y, bullet.radius + 48, this.candidates);
      for (let i = 0; i < this.candidates.length; i += 1) {
        const target = this.candidates[i];
        if (target.hp <= 0) continue;
        if (bullet.owner === 'enemy' && target.score === 150) continue;

        if (this._overlaps(bullet, target)) {
          bulletPool.release(bullet);
          world.hitTarget(target, bullet.damage, bullet.vel);
          break;
        }
      }
    });

    if (player && player.hull > 0) {
      for (let i = crystals.length - 1; i >= 0; i -= 1) {
        const crystal = crystals[i];
        if (this._overlaps(player, crystal)) {
          world.collectCrystal(crystal);
          crystals.splice(i, 1);
        }
      }

      this.grid.queryRadius(player.pos.x, player.pos.y, player.radius + 48, this.candidates);
      for (let i = 0; i < this.candidates.length; i += 1) {
        const hazard = this.candidates[i];
        if (hazard.hp <= 0) continue;
        if (this._overlaps(player, hazard)) {
          const dx = player.pos.x - hazard.pos.x;
          const dy = player.pos.y - hazard.pos.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          player.vel.x += (dx / dist) * 180;
          player.vel.y += (dy / dist) * 180;
          world.damagePlayer(18);
          world.hitTarget(hazard, 25, player.vel);
          break;
        }
      }
    }
  }
}
