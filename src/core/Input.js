import { Vec2 } from '../math/Vec2.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysPressed = new Set();

    this.mouseScreen = new Vec2();
    this.mouseWorld = new Vec2();
    this.mouseDown = false;
    this.mouseClicked = false;

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleMouseMove = this.onMouseMove.bind(this);
    this.handleMouseDown = this.onMouseDown.bind(this);
    this.handleMouseUp = this.onMouseUp.bind(this);
    this.handleBlur = this.onBlur.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);

    canvas.addEventListener('mousemove', this.handleMouseMove);
    canvas.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
  }

  onKeyDown(e) {
    if (!this.keysDown.has(e.code)) {
      this.keysPressed.add(e.code);
    }
    this.keysDown.add(e.code);
  }

  onKeyUp(e) {
    this.keysDown.delete(e.code);
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseScreen.set(e.clientX - rect.left, e.clientY - rect.top);
  }

  onMouseDown(e) {
    if (e.button === 0) {
      this.onMouseMove(e);
      if (!this.mouseDown) {
        this.mouseClicked = true;
      }
      this.mouseDown = true;
    }
  }

  onMouseUp(e) {
    if (e.button === 0) {
      this.mouseDown = false;
    }
  }

  onBlur() {
    this.keysDown.clear();
    this.keysPressed.clear();
    this.mouseDown = false;
  }

  updateWorldPosition(cameraX = 0, cameraY = 0, zoom = 1) {
    this.mouseWorld.set(
      this.mouseScreen.x / zoom + cameraX,
      this.mouseScreen.y / zoom + cameraY
    );
    return this.mouseWorld;
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  wasPressed(code) {
    return this.keysPressed.has(code);
  }

  endFrame() {
    this.keysPressed.clear();
    this.mouseClicked = false;
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
  }
}
