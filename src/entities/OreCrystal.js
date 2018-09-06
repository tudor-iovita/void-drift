import { Vec2 } from "../math/Vec2.js";

export class OreCrystal {
  constructor(x = 0, y = 0, vx = 0, vy = 0, value = 10) {
    this.pos = new Vec2(x, y);
    this.vel = new Vec2(vx, vy);
    this.value = value;
    this.radius = 6;
    this.ttl = 18;
    this.pulse = Math.random() * Math.PI * 2;
  }

  update(dt, playerPos = null, magnetRadius = 110) {
    this.ttl -= dt;
    this.pulse += dt * 5;
    if (playerPos) {
      const dx = playerPos.x - this.pos.x;
      const dy = playerPos.y - this.pos.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 1 && distSq < magnetRadius * magnetRadius) {
        const dist = Math.sqrt(distSq);
        const pull = 240 * dt;
        this.vel.x += (dx / dist) * pull;
        this.vel.y += (dy / dist) * pull;
      }
    }
    this.vel.mult(Math.pow(0.96, dt * 60));
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
  }

  render(ctx) {
    const scale = 1 + Math.sin(this.pulse) * 0.15;
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 6);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.strokeStyle = "#55efc4";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}
