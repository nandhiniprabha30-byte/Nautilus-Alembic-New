/**
 * G1517: NAUTILUS ALEMBIC
 * Phase 1: Project Scaffolding & Core Game Loop
 */

import { AbyssalEnvironment } from './environment.js';
import { MenuUI } from './ui.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { getLevelData } from './levels.js';
import { AlembicSystem } from './alembic.js';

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
    this.input = new InputManager();
    this.levelData = getLevelData(1);
    this.player = new Player(this.levelData.spawn.x, this.levelData.spawn.y);
    this.alembic = new AlembicSystem([
      { name: 'NODE 1: VAPORIZER', x: 180, y: 420 },
      { name: 'NODE 2: CONDENSER', x: 990, y: 420 }
    ]);
    this.menuUI = new MenuUI(overlayEl, {
      onStartLevel: (level) => this.startLevel(level)
    });

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.input.attach(this.canvas);
    this.menuUI.showMainMenu();
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  startLevel(level) {
    this.currentLevel = level;
    this.levelData = getLevelData(level);
    this.player.spawnX = this.levelData.spawn.x;
    this.player.spawnY = this.levelData.spawn.y;
    this.alembic = new AlembicSystem([
      { name: 'NODE 1: VAPORIZER', x: 180, y: 420 },
      { name: 'NODE 2: CONDENSER', x: 990, y: 420 }
    ]);
    this.state = 'PLAYING';
    this.player.reset();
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
    if (this.state === 'PLAYING') {
      if (this.input.wasPressed('KeyR')) {
        this.player.reset();
      }
      this.player.update(dt, this.input, this.levelData.platforms, this.levelData.bounds);
      this.alembic.update(dt, this.player, this.input, this.input.mouse);
    }
    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;

    this.environment.render(ctx, this.levelData.platforms);

    if (this.state === 'PLAYING') {
      this.alembic.render(ctx);
      this.player.render(ctx);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `LEVEL ${this.currentLevel} • Elixirs Isolated: ${this.alembic.elixirsCollected}/${this.alembic.targetElixirs} • [E] Condense  [B] Ballast  [R] Reset`,
        LOGICAL_WIDTH / 2,
        62
      );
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
