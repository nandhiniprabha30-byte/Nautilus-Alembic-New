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
import { GameplayHUD } from './hud.js';
import { DepthGradientSystem } from './hazards.js';
import { AudioSystem } from './audio.js';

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
    this.transitionAlpha = 0;

    this.environment = new AbyssalEnvironment(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.input = new InputManager();
    this.levelData = getLevelData(1);
    this.player = new Player(this.levelData.spawn.x, this.levelData.spawn.y);
    this.alembic = new AlembicSystem([
      { name: 'NODE 1: VAPORIZER', x: 180, y: 420 },
      { name: 'NODE 2: CONDENSER', x: 990, y: 420 }
    ], this.levelData.targetElixirs);
    this.hazards = new DepthGradientSystem(this.levelData.hasDepthGradients);
    this.hud = new GameplayHUD();
    this.audio = new AudioSystem();
    this.menuUI = new MenuUI(overlayEl, {
      onStartLevel: (level) => this.startLevel(level)
    });
    this.touchControls = document.getElementById('touch-controls');

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.input.attach(this.canvas);
    window.addEventListener('pointerdown', () => this.audio.unlock(), { once: true });
    window.addEventListener('keydown', () => this.audio.unlock(), { once: true });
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
    ], this.levelData.targetElixirs);
    this.hazards = new DepthGradientSystem(this.levelData.hasDepthGradients);
    this.hud = new GameplayHUD();
    this.audio = new AudioSystem();
    this.state = 'PLAYING';
    this.player.reset();
    this.menuUI.hide();
    if (this.touchControls) this.touchControls.classList.remove('hidden');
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
    this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
    if (this.state === 'PLAYING') {
      if (this.input.wasPressed('KeyP')) {
        this.state = 'PAUSED';
        this.input.endFrame();
        return;
      }
      if (this.input.wasPressed('Escape')) {
        this.state = 'MENU';
        this.menuUI.showMainMenu();
        if (this.touchControls) this.touchControls.classList.add('hidden');
        this.input.endFrame();
        return;
      }
      if (this.input.wasPressed('KeyM')) {
        this.audio.toggleSound();
      }
      if (this.input.wasPressed('KeyN')) {
        this.audio.toggleMusic();
      }
      if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.currentLevel);
        this.input.endFrame();
        return;
      }
      this.player.update(dt, this.input, this.levelData.platforms, this.levelData.bounds, this.audio);
      this.alembic.update(dt, this.player, this.input, this.input.mouse, this.audio);
      this.hazards.update(dt, this.player, this.alembic);
      if (this.hazards.crushed) {
        this.alembic.failureReason = 'CRUSHED BY ABYSSAL DEPTH GRADIENT!';
        this.state = 'GAME_OVER';
        this.audio.playGameOver();
      } else if (this.alembic.flaskFailed || this.alembic.pressureFailed) {
        this.state = 'GAME_OVER';
        this.audio.playGameOver();
      } else if (this.alembic.elixirsCollected >= this.alembic.targetElixirs) {
        this.state = 'LEVEL_COMPLETE';
        this.audio.playLevelComplete();
      }
    } else if (this.state === 'PAUSED') {
      if (this.input.wasPressed('KeyP') || this.input.wasPressed('Escape')) {
        this.state = 'PLAYING';
      } else if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.currentLevel);
      }
    } else if (this.state === 'LEVEL_COMPLETE') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) {
        if (this.currentLevel === 1) {
          this.startLevel(2);
        } else {
          this.state = 'MENU';
          this.menuUI.showMainMenu();
        }
      } else if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.currentLevel);
      }
    } else if (this.state === 'GAME_OVER') {
      if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.currentLevel);
      }
    }
    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;

    this.environment.render(ctx, this.levelData.platforms);

    if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'GAME_OVER' || this.state === 'LEVEL_COMPLETE') {
      this.hazards.render(ctx);
      this.alembic.render(ctx);
      this.player.render(ctx);
      this.hud.render(ctx, {
        levelData: this.levelData,
        alembic: this.alembic,
        player: this.player,
        elapsedTime: this.elapsedTime
      });
    }

    if (this.state === 'PAUSED') {
      ctx.fillStyle = 'rgba(2, 6, 14, 0.72)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '16px monospace';
      ctx.fillText('Press [P] to Resume  |  [R] Restart', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 28);
    }

    if (this.state === 'LEVEL_COMPLETE') {
      ctx.fillStyle = 'rgba(2, 6, 14, 0.78)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.currentLevel === 1 ? 'SECTOR 1 COMPLETE!' : 'VICTORY: ALL ELIXIRS ISOLATED!',
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT / 2 - 20
      );
      ctx.fillStyle = '#f8fafc';
      ctx.font = '20px monospace';
      ctx.fillText(
        `Pure Elixirs Collected: ${this.alembic.elixirsCollected}/${this.alembic.targetElixirs}`,
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT / 2 + 22
      );
      ctx.fillStyle = '#38bdf8';
      ctx.font = '16px monospace';
      ctx.fillText(
        this.currentLevel === 1 ? 'Press [Enter] for Level 2  |  [R] Replay' : 'Press [Enter] for Main Menu  |  [R] Replay',
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT / 2 + 64
      );
    }

    if (this.state === 'GAME_OVER') {
      ctx.fillStyle = 'rgba(2, 6, 14, 0.78)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SYSTEM FAILURE', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '20px monospace';
      ctx.fillText(this.alembic.failureReason, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 22);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '16px monospace';
      ctx.fillText('Press [R] to Instant Restart', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 64);
    }

    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(3, 7, 14, ${this.transitionAlpha})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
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
