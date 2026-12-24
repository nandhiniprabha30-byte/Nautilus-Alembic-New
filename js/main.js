/**
 * G1517: NAUTILUS ALEMBIC
 * Phase 1: Project Scaffolding & Core Game Loop
 */

import { AbyssalEnvironment } from './environment.js';
import { MenuUI } from './ui.js';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

class NautilusAlembicGame {
  constructor(canvas, overlayEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.isRunning = false;
    this.state = 'MENU'; // 'MENU' | 'PLAYING'
    this.currentLevel = 1;

    this.environment = new AbyssalEnvironment(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.menuUI = new MenuUI(overlayEl, {
      onStartLevel: (level) => this.startLevel(level)
    });

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.menuUI.showMainMenu();
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  startLevel(level) {
    this.currentLevel = level;
    this.state = 'PLAYING';
    this.menuUI.hide();
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = LOGICAL_WIDTH * dpr;
    this.canvas.height = LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  loop(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    // Clamp delta time to prevent physics spikes on tab switch
    const dt = Math.min(rawDt, 0.05);

    this.elapsedTime += dt;
    this.frameCount++;
    this.fpsTimer += rawDt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.environment.update(dt);
  }

  render() {
    const ctx = this.ctx;

    this.environment.render(ctx);

    if (this.state === 'PLAYING') {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`LEVEL ${this.currentLevel} ACTIVE`, LOGICAL_WIDTH / 2, 68);
    }

    // FPS & Loop indicator
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`FPS: ${this.fps} | 1280x720`, 46, 56);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const overlay = document.getElementById('ui-overlay');
  if (!canvas || !overlay) {
    console.error('Game canvas or UI overlay not found!');
    return;
  }
  const game = new NautilusAlembicGame(canvas, overlay);
  game.init();
});
