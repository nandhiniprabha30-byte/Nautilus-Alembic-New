/**
 * G1517: NAUTILUS ALEMBIC
 * Phase 2: Atmospheric Underwater Abyssal Trench Environment
 */

export class AbyssalEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Decorative underwater particles (bubbles & bioluminescent motes)
    this.particles = [];
    for (let i = 0; i < 65; i++) {
      this.particles.push(this.createParticle(true));
    }

    // Distant trench silhouettes
    this.trenchRidges = [
      { points: [[0, 720], [0, 520], [180, 440], [340, 510], [520, 400], [740, 490], [960, 420], [1140, 480], [1280, 430], [1280, 720]], color: '#040d1a' },
      { points: [[0, 720], [0, 590], [220, 540], [430, 600], [680, 530], [890, 590], [1100, 550], [1280, 580], [1280, 720]], color: '#061426' }
    ];

    // Readable platforms & pathways for the laboratory layout
    this.platforms = [
      // Main deck floor
      { x: 60, y: 630, w: 1160, h: 32, type: 'deck' },
      // Left elevated catwalk
      { x: 110, y: 470, w: 320, h: 22, type: 'catwalk' },
      // Center bridge pathway
      { x: 480, y: 370, w: 320, h: 22, type: 'catwalk' },
      // Right elevated catwalk
      { x: 850, y: 470, w: 320, h: 22, type: 'catwalk' },
      // Upper left observation/flask platform
      { x: 160, y: 240, w: 240, h: 20, type: 'catwalk' },
      // Upper right condenser platform
      { x: 880, y: 240, w: 240, h: 20, type: 'catwalk' }
    ];

    // Decorative & structural alembic stations
    this.vaporChambers = [
      { x: 250, y: 350, w: 72, h: 120, label: 'CHAMBER A' },
      { x: 958, y: 350, w: 72, h: 120, label: 'CHAMBER B' }
    ];

    this.flaskStations = [
      { x: 220, y: 558, color: '#38bdf8' },
      { x: 640, y: 298, color: '#34d399' },
      { x: 1060, y: 558, color: '#f59e0b' }
    ];
  }

  createParticle(randomY = false) {
    const isBubble = Math.random() > 0.45;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      radius: isBubble ? 1.5 + Math.random() * 3.5 : 1 + Math.random() * 2,
      speedY: isBubble ? 18 + Math.random() * 28 : 6 + Math.random() * 12,
      drift: (Math.random() - 0.5) * 14,
      phase: Math.random() * Math.PI * 2,
      isBubble,
      alpha: isBubble ? 0.25 + Math.random() * 0.35 : 0.3 + Math.random() * 0.5
    };
  }

  update(dt) {
    this.time += dt;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.y -= p.speedY * dt;
      p.x += Math.sin(this.time * 1.5 + p.phase) * p.drift * dt;
      if (p.y < -12) {
        this.particles[i] = this.createParticle(false);
      }
    }
  }

  render(ctx, platforms = this.platforms) {
    this.drawOceanBackground(ctx);
    this.drawLightRays(ctx);
    this.drawTrenchSilhouettes(ctx);
    this.drawSubmarineStructure(ctx);
    this.drawAlembicMachinery(ctx);
    this.drawVaporChambers(ctx);
    this.drawFlaskStations(ctx);
    this.drawPlatforms(ctx, platforms);
    this.drawParticles(ctx);
  }

  drawOceanBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, '#091e36');
    grad.addColorStop(0.55, '#051122');
    grad.addColorStop(1, '#02070f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawLightRays(ctx) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const baseX = 180 + i * 290 + Math.sin(this.time * 0.3 + i) * 25;
      const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 120, this.height * 0.75);
      rayGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(baseX - 40, 0);
      ctx.lineTo(baseX + 70, 0);
      ctx.lineTo(baseX + 220, this.height * 0.78);
      ctx.lineTo(baseX + 20, this.height * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawTrenchSilhouettes(ctx) {
    for (const ridge of this.trenchRidges) {
      ctx.fillStyle = ridge.color;
      ctx.beginPath();
      ctx.moveTo(ridge.points[0][0], ridge.points[0][1]);
      for (let i = 1; i < ridge.points.length; i++) {
        ctx.lineTo(ridge.points[i][0], ridge.points[i][1]);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  drawSubmarineStructure(ctx) {
    ctx.save();
    // Outer hull ribs & bulkheads
    ctx.strokeStyle = '#162b44';
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 28, this.width - 56, this.height - 56);

    // Brass accent trim
    ctx.strokeStyle = '#8a682c';
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, this.width - 68, this.height - 68);

    // Vertical support pillars
    const pillarXs = [70, 440, 840, 1210];
    for (const px of pillarXs) {
      ctx.fillStyle = '#0f2036';
      ctx.fillRect(px - 8, 36, 16, this.height - 72);
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 8, 36, 16, this.height - 72);

      // Rivets
      ctx.fillStyle = '#64748b';
      for (let ry = 56; ry < this.height - 50; ry += 48) {
        ctx.beginPath();
        ctx.arc(px, ry, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Background portholes
    const portholes = [
      { x: 640, y: 150, r: 46 },
      { x: 310, y: 140, r: 30 },
      { x: 970, y: 140, r: 30 }
    ];
    for (const ph of portholes) {
      ctx.fillStyle = '#061529';
      ctx.beginPath();
      ctx.arc(ph.x, ph.y, ph.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#b0893e';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Inner glass reflection
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ph.x, ph.y, ph.r - 8, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAlembicMachinery(ctx) {
    ctx.save();
    // Overhead copper/brass piping connecting chambers
    ctx.strokeStyle = '#9a7132';
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(286, 350);
    ctx.lineTo(286, 200);
    ctx.lineTo(640, 200);
    ctx.lineTo(640, 260);
    ctx.moveTo(640, 200);
    ctx.lineTo(994, 200);
    ctx.lineTo(994, 350);
    ctx.stroke();

    // Pipe highlight
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Central pressure manifold gauge
    const gx = 640;
    const gy = 200;
    ctx.fillStyle = '#0b192c';
    ctx.beginPath();
    ctx.arc(gx, gy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c59b48';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Gauge needle
    const angle = -Math.PI * 0.7 + Math.sin(this.time * 1.4) * 0.35;
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(angle) * 16, gy + Math.sin(angle) * 16);
    ctx.stroke();
    ctx.restore();
  }

  drawVaporChambers(ctx) {
    ctx.save();
    for (const ch of this.vaporChambers) {
      // Glass cylinder
      const glassGrad = ctx.createLinearGradient(ch.x, ch.y, ch.x + ch.w, ch.y);
      glassGrad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
      glassGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.22)');
      glassGrad.addColorStop(1, 'rgba(56, 189, 248, 0.10)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(ch.x, ch.y, ch.w, ch.h);

      // Brass caps
      ctx.fillStyle = '#8a682c';
      ctx.fillRect(ch.x - 4, ch.y - 8, ch.w + 8, 12);
      ctx.fillRect(ch.x - 4, ch.y + ch.h - 4, ch.w + 8, 12);

      // Animated internal vapor swirl
      ctx.fillStyle = 'rgba(125, 211, 252, 0.3)';
      for (let i = 0; i < 4; i++) {
        const vy = ch.y + ch.h - ((this.time * 28 + i * 28) % (ch.h - 16)) - 8;
        const vx = ch.x + ch.w / 2 + Math.sin(this.time * 2 + i) * 14;
        ctx.beginPath();
        ctx.arc(vx, vy, 5 + (i % 2) * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Label
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ch.label, ch.x + ch.w / 2, ch.y - 14);
    }
    ctx.restore();
  }

  drawFlaskStations(ctx) {
    ctx.save();
    for (const fs of this.flaskStations) {
      // Brass pedestal
      ctx.fillStyle = '#785923';
      ctx.fillRect(fs.x - 22, fs.y + 56, 44, 16);

      // Flask body
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fs.x, fs.y + 36, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flask neck
      ctx.fillRect(fs.x - 6, fs.y + 6, 12, 16);
      ctx.strokeRect(fs.x - 6, fs.y + 6, 12, 16);

      // Glowing elixir liquid inside
      ctx.fillStyle = fs.color;
      ctx.globalAlpha = 0.75 + Math.sin(this.time * 3) * 0.15;
      ctx.beginPath();
      ctx.arc(fs.x, fs.y + 39, 15, 0, Math.PI);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawPlatforms(ctx, platforms = this.platforms) {
    ctx.save();
    for (const p of platforms) {
      // Main platform body
      const platGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      platGrad.addColorStop(0, '#334155');
      platGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = platGrad;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // High-contrast walkable top edge
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(p.x, p.y, p.w, 3);

      // Brass/steel border
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Grating pattern
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.5)';
      ctx.lineWidth = 2;
      for (let gx = p.x + 16; gx < p.x + p.w; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, p.y + 4);
        ctx.lineTo(gx, p.y + p.h - 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      if (p.isBubble) {
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
