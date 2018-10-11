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
    this._aimVec = new Vec2();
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
}
