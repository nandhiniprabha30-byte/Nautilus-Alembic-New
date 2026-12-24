/**
 * G1517: NAUTILUS ALEMBIC
 * Level 2: Moving Crushing Depth Gradients & Abyssal Pressure Hazards
 */

export class DepthGradientSystem {
  constructor(enabled = false) {
    this.enabled = enabled;
    this.time = 0;
    this.crushed = false;
    this.crushExposure = 0;

    // Moving crushing depth gradient bands
    this.gradients = [
      {
        baseX: 340,
        y: 380,
        w: 150,
        h: 250,
        ampX: 180,
        speed: 0.9,
        phase: 0,
        x: 340
      },
      {
        baseY: 220,
        x: 680,
        w: 220,
        h: 110,
        ampY: 160,
        speed: 1.15,
        phase: Math.PI * 0.6,
        y: 220
      }
    ];
  }

  update(dt, player, alembic) {
    if (!this.enabled) return;
    this.time += dt;

    // High-pressure abyssal atmosphere adds ambient pressure
    alembic.centralPressure = Math.min(100, alembic.centralPressure + 1.2 * dt);

    let playerInHazard = false;
    for (const g of this.gradients) {
      if (g.ampX) {
        g.x = g.baseX + Math.sin(this.time * g.speed + g.phase) * g.ampX;
      }
      if (g.ampY) {
        g.y = g.baseY + Math.sin(this.time * g.speed + g.phase) * g.ampY;
      }

      if (
        player.x < g.x + g.w &&
        player.x + player.w > g.x &&
        player.y < g.y + g.h &&
        player.y + player.h > g.y
      ) {
        playerInHazard = true;
      }
    }

    if (playerInHazard) {
      this.crushExposure += dt;
      alembic.centralPressure = Math.min(100, alembic.centralPressure + 24 * dt);
      if (this.crushExposure >= 1.25) {
        this.crushed = true;
      }
    } else {
      this.crushExposure = Math.max(0, this.crushExposure - dt * 1.5);
    }
  }

  render(ctx) {
    if (!this.enabled) return;
    ctx.save();
    for (const g of this.gradients) {
      const grad = ctx.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h);
      grad.addColorStop(0, 'rgba(220, 38, 38, 0.18)');
      grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.34)');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0.18)');
      ctx.fillStyle = grad;
      ctx.fillRect(g.x, g.y, g.w, g.h);

      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(g.x, g.y, g.w, g.h);
      ctx.setLineDash([]);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CRUSHING DEPTH', g.x + g.w / 2, g.y + 18);
    }

    // Clear feedback when player is inside a dangerous zone
    if (this.crushExposure > 0) {
      const intensity = Math.min(1, this.crushExposure / 1.25);
      ctx.fillStyle = `rgba(220, 38, 38, ${0.15 + intensity * 0.25})`;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `DANGER: CRUSHING DEPTH! (${Math.round(intensity * 100)}%)`,
        640,
        175
      );
    }
    ctx.restore();
  }
}
