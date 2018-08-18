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

  updatePhysics(dt) {
    this.vel.mult(Math.pow(this.linearDamping, dt * 60));
    this.vel.limit(this.maxSpeed);
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.angularVel *= Math.pow(this.angularDamping, dt * 60);
    this.angle += this.angularVel * dt;
  }
}
