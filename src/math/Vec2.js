export class Vec2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  set(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(v) {
    this.x = v.x;
    this.y = v.y;
    return this;
  }

  clone() {
    return new Vec2(this.x, this.y);
  }

  add(v) {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  sub(v) {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  mult(scalar) {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  magSq() {
    return this.x * this.x + this.y * this.y;
  }

  mag() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize() {
    const m = this.mag();
    if (m > 0) {
      this.x /= m;
      this.y /= m;
    }
    return this;
  }

  limit(max) {
    const mSq = this.magSq();
    if (mSq > max * max) {
      const m = Math.sqrt(mSq);
      this.x = (this.x / m) * max;
      this.y = (this.y / m) * max;
    }
    return this;
  }

  dot(v) {
    return this.x * v.x + this.y * v.y;
  }

  setFromAngle(rad, len = 1) {
    this.x = Math.cos(rad) * len;
    this.y = Math.sin(rad) * len;
    return this;
  }

  angle() {
    return Math.atan2(this.y, this.x);
  }

  static fromAngle(rad, len = 1) {
    return new Vec2(Math.cos(rad) * len, Math.sin(rad) * len);
  }

  static add(a, b, out = new Vec2()) {
    return out.set(a.x + b.x, a.y + b.y);
  }

  static sub(a, b, out = new Vec2()) {
    return out.set(a.x - b.x, a.y - b.y);
  }

  static distSq(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }
}
