/**
 * G1517: NAUTILUS ALEMBIC
 * Unified Keyboard & Mouse Input Manager
 */

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  onKeyDown(e) {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);
  }

  onKeyUp(e) {
    this.keys.delete(e.code);
  }

  isDown(code) {
    return this.keys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  endFrame() {
    this.justPressed.clear();
  }

  get moveLeft() {
    return this.isDown('KeyA') || this.isDown('ArrowLeft');
  }

  get moveRight() {
    return this.isDown('KeyD') || this.isDown('ArrowRight');
  }

  get jumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('KeyW') || this.wasPressed('ArrowUp');
  }

  get jumpHeld() {
    return this.isDown('Space') || this.isDown('KeyW') || this.isDown('ArrowUp');
  }
}
