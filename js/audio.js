/**
 * G1517: NAUTILUS ALEMBIC
 * Phase 18: Complete Procedural Web Audio System
 */

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.ambientNodes = null;
    this.unlocked = false;

    // Load session preferences
    this.soundEnabled = sessionStorage.getItem('na_sound') !== 'false';
    this.musicEnabled = sessionStorage.getItem('na_music') !== 'false';
    const savedVol = parseFloat(sessionStorage.getItem('na_volume'));
    this.volume = Number.isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol)) : 0.6;

    // Cooldowns to prevent overlapping sound effects
    this.cooldowns = {};
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.28 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.soundEnabled ? 0.8 : 0;
      this.sfxGain.connect(this.masterGain);

      this.unlocked = true;
      if (this.musicEnabled) this.startAmbient();
    } catch {
      // Graceful fallback if Web Audio is unavailable
    }
  }

  savePrefs() {
    try {
      sessionStorage.setItem('na_sound', String(this.soundEnabled));
      sessionStorage.setItem('na_music', String(this.musicEnabled));
      sessionStorage.setItem('na_volume', String(this.volume));
    } catch {
      // Ignore storage errors
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.soundEnabled ? 0.8 : 0, this.ctx.currentTime, 0.03);
    }
    this.savePrefs();
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.28 : 0, this.ctx.currentTime, 0.08);
      if (this.musicEnabled && !this.ambientNodes) this.startAmbient();
    }
    this.savePrefs();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
    this.savePrefs();
  }

  canPlay(key, minIntervalSec) {
    if (!this.unlocked || !this.soundEnabled || !this.ctx) return false;
    const now = this.ctx.currentTime;
    if (this.cooldowns[key] && now - this.cooldowns[key] < minIntervalSec) return false;
    this.cooldowns[key] = now;
    return true;
  }

  startAmbient() {
    if (!this.ctx || this.ambientNodes) return;
    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc1.frequency.value = 55; // Deep A1 drone
      osc2.type = 'triangle';
      osc2.frequency.value = 82.41; // E2 harmonic

      filter.type = 'lowpass';
      filter.frequency.value = 180;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(this.musicGain);

      osc1.start();
      osc2.start();
      this.ambientNodes = { osc1, osc2, filter };
    } catch {
      // Ignore
    }
  }

  playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.25) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    if (!this.canPlay('jump', 0.12)) return;
    this.playTone(190, 420, 0.14, 'sine', 0.22);
  }

  playStep() {
    if (!this.canPlay('step', 0.26)) return;
    this.playTone(95, 70, 0.06, 'triangle', 0.1);
  }

  playCondense() {
    if (!this.canPlay('condense', 0.2)) return;
    this.playTone(320, 640, 0.22, 'sine', 0.2);
  }

  playBallast() {
    if (!this.canPlay('ballast', 0.15)) return;
    this.playTone(140, 90, 0.12, 'square', 0.12);
  }

  playVent() {
    if (!this.canPlay('vent', 0.2)) return;
    this.playTone(500, 160, 0.25, 'sawtooth', 0.12);
  }

  playElixirCollect() {
    if (!this.canPlay('elixir', 0.15)) return;
    this.playTone(523.25, 523.25, 0.1, 'sine', 0.25);
    setTimeout(() => this.playTone(659.25, 659.25, 0.12, 'sine', 0.25), 70);
    setTimeout(() => this.playTone(783.99, 1046.5, 0.2, 'sine', 0.25), 140);
  }

  playOverheatWarning() {
    if (!this.canPlay('overheat', 1.2)) return;
    this.playTone(880, 660, 0.18, 'square', 0.14);
  }

  playPressureWarning() {
    if (!this.canPlay('pressure', 1.4)) return;
    this.playTone(180, 140, 0.24, 'sawtooth', 0.16);
  }

  playLevelComplete() {
    if (!this.canPlay('win', 0.5)) return;
    this.playTone(440, 440, 0.12, 'triangle', 0.25);
    setTimeout(() => this.playTone(554.37, 554.37, 0.12, 'triangle', 0.25), 110);
    setTimeout(() => this.playTone(659.25, 880, 0.3, 'triangle', 0.28), 220);
  }

  playGameOver() {
    if (!this.canPlay('lose', 0.5)) return;
    this.playTone(300, 110, 0.45, 'sawtooth', 0.22);
  }
}
