import { Vec2 } from "../math/Vec2.js";
import { OreCrystal } from "./OreCrystal.js";

export const ASTEROID_TIERS = Object.freeze({
  large: { radius: 44, hp: 50, mass: 9, score: 25, next: "medium", oreCount: 2 },
  medium: { radius: 24, hp: 25, mass: 3, score: 50, next: "small", oreCount: 1 },
  small: { radius: 12, hp: 10, mass: 1, score: 100, next: null, oreCount: 1 }
});

export class Asteroid {
  constructor(x = 0, y = 0, tier = "large", vx = null, vy = null) {
    const spec = ASTEROID_TIERS[tier] || ASTEROID_TIERS.large;
    this.tier = tier;
    this.radius = spec.radius;
    this.hp = spec.hp;
    this.maxHp = spec.hp;
    this.mass = spec.mass;
    this.score = spec.score;
    this.pos = new Vec2(x, y);
    if (vx !== null && vy !== null) {
      this.vel = new Vec2(vx, vy);
    } else {
      this.vel = Vec2.fromAngle(Math.random() * Math.PI * 2, 35 + Math.random() * 55);
    }
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 1.6;
    this.vertices = this._buildPolygon(this.radius);
  }

  _buildPolygon(radius) {
    const count = 9 + Math.floor(Math.random() * 5);
    const pts = new Array(count);
    for (let i = 0; i < count; i += 1) {
      const theta = (i / count) * Math.PI * 2;
      const r = radius * (0.72 + Math.random() * 0.44);
      pts[i] = { x: Math.cos(theta) * r, y: Math.sin(theta) * r };
    }
    return pts;
  }

  takeDamage(amount) {
    this.hp -= amount;
    return this.hp <= 0;
  }

  fracture(impactVel = null) {
    const spec = ASTEROID_TIERS[this.tier];
    const children = [];
    const drops = [];
    if (!spec) return { children, drops };
    if (spec.next) {
      const childSpec = ASTEROID_TIERS[spec.next];
      const splitAngle = impactVel ? Math.atan2(impactVel.y, impactVel.x) + Math.PI / 2 : Math.random() * Math.PI * 2;
      const sepSpeed = 48 + Math.random() * 24;
      const perpX = Math.cos(splitAngle);
      const perpY = Math.sin(splitAngle);
      const offset = childSpec.radius * 0.65;
      const scale = Math.min(1.25, (this.mass / (childSpec.mass * 2)) * 0.85);
      const baseVx = this.vel.x * scale;
      const baseVy = this.vel.y * scale;
      children.push(
        new Asteroid(this.pos.x + perpX * offset, this.pos.y + perpY * offset, spec.next, baseVx + perpX * sepSpeed, baseVy + perpY * sepSpeed),
        new Asteroid(this.pos.x - perpX * offset, this.pos.y - perpY * offset, spec.next, baseVx - perpX * sepSpeed, baseVy - perpY * sepSpeed)
      );
    }
    for (let i = 0; i < spec.oreCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const kick = 30 + Math.random() * 45;
      drops.push(new OreCrystal(this.pos.x, this.pos.y, this.vel.x * 0.4 + Math.cos(a) * kick, this.vel.y * 0.4 + Math.sin(a) * kick, this.tier === "large" ? 20 : 10));
    }
    return { children, drops };
  }

  update(dt) {
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.angle += this.spin * dt;
  }

  render(ctx) {
    const pts = this.vertices;
    if (pts.length === 0) return;
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.angle);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.strokeStyle = "#b2bec3";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
