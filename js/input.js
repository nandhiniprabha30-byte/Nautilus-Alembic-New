/**
 * G1517: NAUTILUS ALEMBIC
 * Unified Keyboard & Mouse Input Manager
 */

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
  }

  attach(canvas) {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    if (canvas) {
      canvas.addEventListener('mousedown', this.onMouseDown);
      canvas.addEventListener('mousemove', this.onMouseMove);
    }
    document.querySelectorAll('.touch-btn').forEach((btn) => {
      const code = btn.dataset.key;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (!this.keys.has(code)) this.justPressed.add(code);
        this.keys.add(code);
      }, { passive: false });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.keys.delete(code);
      }, { passive: false });
    });
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    if (this.canvas) {
      this.canvas.removeEventListener('mousedown', this.onMouseDown);
      this.canvas.removeEventListener('mousemove', this.onMouseMove);
    }
  }

  updateMousePos(e) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
    this.mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
  }

  onMouseMove(e) {
    this.updateMousePos(e);
  }

  onMouseDown(e) {
    this.updateMousePos(e);
    this.mouse.clicked = true;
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
    this.mouse.clicked = false;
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
