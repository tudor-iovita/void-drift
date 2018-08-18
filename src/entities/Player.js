import { Vec2 } from "../math/Vec2.js";

export class Player {
  constructor(x = 0, y = 0) {
    this.pos = new Vec2(x, y);
    this.vel = new Vec2(0, 0);
    this.angle = -Math.PI / 2;
    this.angularVel = 0;
    this.radius = 14;
    this.thrustPower = 460;
    this.turnSpeed = 4.8;
    this.linearDamping = 0.992;
    this.angularDamping = 0.88;
    this.maxSpeed = 520;
    this.dashImpulse = 380;
    this.dashCooldown = 2.2;
    this.dashTimer = 0;
    this.isThrusting = false;
    this.maxHull = 100;
    this.hull = this.maxHull;
    this.maxShield = 60;
    this.shield = this.maxShield;
    this.shieldRegenRate = 10;
    this.shieldRegenDelay = 3.0;
    this.timeSinceDamage = this.shieldRegenDelay;
    this.heat = 0;
    this.maxHeat = 100;
    this.heatPerShot = 14;
    this.coolRate = 32;
    this.overheated = false;
    this.fireInterval = 0.14;
    this.fireTimer = 0;
    this._thrustVec = new Vec2();
  }

  applyControls(input, dt) {
    let turnDir = 0;
    if (input.isDown("KeyA") || input.isDown("ArrowLeft")) turnDir -= 1;
    if (input.isDown("KeyD") || input.isDown("ArrowRight")) turnDir += 1;
    this.angularVel += turnDir * this.turnSpeed * 8 * dt;

    this.isThrusting = input.isDown("KeyW") || input.isDown("ArrowUp");
    if (this.isThrusting) {
      this._thrustVec.setFromAngle(this.angle, this.thrustPower * dt);
      this.vel.add(this._thrustVec);
    }

    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if ((input.wasPressed("ShiftLeft") || input.wasPressed("KeyE")) && this.dashTimer === 0) {
      this._thrustVec.setFromAngle(this.angle, this.dashImpulse);
      this.vel.add(this._thrustVec);
      this.dashTimer = this.dashCooldown;
    }
  }

  canFire() {
    return !this.overheated && this.fireTimer <= 0;
  }

  registerShot() {
    this.fireTimer = this.fireInterval;
    this.heat += this.heatPerShot;
    if (this.heat >= this.maxHeat) {
      this.heat = this.maxHeat;
      this.overheated = true;
    }
  }

  takeDamage(amount) {
    this.timeSinceDamage = 0;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, amount);
      this.shield -= absorbed;
      amount -= absorbed;
    }
    if (amount > 0) this.hull = Math.max(0, this.hull - amount);
  }

  updateSystems(dt) {
    if (this.fireTimer > 0) this.fireTimer = Math.max(0, this.fireTimer - dt);
    if (this.heat > 0) {
      const rate = this.overheated ? this.coolRate * 0.75 : this.coolRate;
      this.heat = Math.max(0, this.heat - rate * dt);
      if (this.overheated && this.heat === 0) this.overheated = false;
    }
    this.timeSinceDamage += dt;
    if (this.timeSinceDamage >= this.shieldRegenDelay && this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + this.shieldRegenRate * dt);
    }
  }

  update(input, dt) {
    this.applyControls(input, dt);
    this.updatePhysics(dt);
    this.updateSystems(dt);
  }

  updatePhysics(dt) {
    this.vel.mult(Math.pow(this.linearDamping, dt * 60));
    this.vel.limit(this.maxSpeed);
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.angularVel *= Math.pow(this.angularDamping, dt * 60);
    this.angule += this.angularVel * dt;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.angle);
    if (this.isThrusting) {
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-20 - Math.random() * 6, 0);
      ctx.lineTo(-10, 5);
      ctx.strokeStyle = "#ff9f43";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.strokeStyle = "#7ef9ff";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (this.shield > 0) {
      const alpha = 0.12 + 0.18 * (this.shield / this.maxShield);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(116, 185, 255, " + alpha.toFixed(2) + ")";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }
}
