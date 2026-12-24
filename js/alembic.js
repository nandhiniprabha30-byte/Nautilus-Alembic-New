/**
 * G1517: NAUTILUS ALEMBIC
 * Core Chamber-Ballast Alembic System
 * Two connected processing nodes with vapor input, chamber/ballast controls,
 * vapor fraction movement, condensation stages, and output collection.
 */

export class AlembicSystem {
  constructor(nodesConfig, targetElixirs = 3) {
    this.targetElixirs = targetElixirs;
    this.elixirsCollected = 0;
    this.vaporPackets = []; // Animated vapor fractions moving between nodes
    this.elixirs = []; // Isolated pure elixirs ready for collection
    this.floatingTexts = []; // Collection feedback popups
    this.flaskFailed = false;
    this.pressureFailed = false;
    this.failureReason = '';
    this.centralPressure = 22; // 0 - 100 PSI (Redline at 90, Failure at 100)

    this.nodes = nodesConfig.map((cfg, idx) => ({
      id: idx + 1,
      name: cfg.name,
      x: cfg.x,
      y: cfg.y,
      w: 84,
      h: 110,
      vaporLevel: idx === 0 ? 45 : 0, // Node 1 starts with raw vapor input
      condenseProgress: 0,
      temperature: 28,
      ballastOpen: false,
      stage: idx === 0 ? 'VAPOR_INPUT' : 'IDLE', // 'IDLE' | 'VAPOR_INPUT' | 'CONDENSING' | 'READY'
      pulseTimer: 0
    }));
  }

  update(dt, player, input, canvasMouse, audio = null) {
    const n1 = this.nodes[0];
    const n2 = this.nodes[1];

    // Continuous raw vapor intake into Node 1
    if (n1.vaporLevel < 100) {
      n1.vaporLevel = Math.min(100, n1.vaporLevel + (n1.ballastOpen ? 18 : 10) * dt);
    }

    // Check player proximity & interaction for each node
    for (const node of this.nodes) {
      const dist = Math.hypot(
        player.x + player.w / 2 - (node.x + node.w / 2),
        player.y + player.h / 2 - (node.y + node.h / 2)
      );
      node.playerNear = dist < 95;
      node.pulseTimer = Math.max(0, node.pulseTimer - dt);

      const clickedNode =
        canvasMouse.clicked &&
        canvasMouse.x >= node.x &&
        canvasMouse.x <= node.x + node.w &&
        canvasMouse.y >= node.y &&
        canvasMouse.y <= node.y + node.h;

      const clickedBallast =
        canvasMouse.clicked &&
        canvasMouse.x >= node.x - 16 &&
        canvasMouse.x <= node.x + node.w + 16 &&
        canvasMouse.y >= node.y + node.h &&
        canvasMouse.y <= node.y + node.h + 26;

      if ((node.playerNear && input.wasPressed('KeyB')) || clickedBallast) {
        node.ballastOpen = !node.ballastOpen;
        node.pulseTimer = 0.25;
        if (audio) audio.playBallast();
      }

      if ((node.playerNear && input.wasPressed('KeyE')) || clickedNode) {
        if (this.triggerNodeProcess(node) && audio) audio.playCondense();
      }

      // Temperature dynamics
      if (node.stage === 'CONDENSING') {
        node.temperature += (node.ballastOpen ? 10 : 18) * dt;
      } else {
        node.temperature -= (node.ballastOpen ? 14 : 7) * dt;
      }

      // Manual vent with Q key when near node
      if (node.playerNear && input.wasPressed('KeyQ')) {
        node.temperature = Math.max(20, node.temperature - 28);
        this.centralPressure = Math.max(0, this.centralPressure - 12);
        node.pulseTimer = 0.25;
        if (audio) audio.playVent();
      }

      node.temperature = Math.max(20, Math.min(100, node.temperature));
      if (node.temperature >= 75 && audio) {
        audio.playOverheatWarning();
      }
      if (node.temperature >= 100) {
        this.flaskFailed = true;
        this.failureReason = `${node.name} OVERHEATED (100°C)!`;
      }
    }

    // Central Pressure simulation driven by node states
    let pressureDelta = 0;
    for (const node of this.nodes) {
      if (node.stage === 'CONDENSING') pressureDelta += 6.5;
      pressureDelta += node.ballastOpen ? -4.5 : 1.5;
    }
    this.centralPressure = Math.max(0, Math.min(100, this.centralPressure + pressureDelta * dt));
    if (this.centralPressure >= 70 && audio) {
      audio.playPressureWarning();
    }
    if (this.centralPressure >= 100) {
      this.pressureFailed = true;
      this.failureReason = 'CENTRAL PRESSURE EXCEEDED REDLINE (100 PSI)!';
    }

    // Auto-advance condensation stages when vapor is present
    if (n1.stage === 'CONDENSING') {
      const rate = n1.ballastOpen ? 45 : 28;
      n1.condenseProgress += rate * dt;
      if (n1.condenseProgress >= 100) {
        n1.condenseProgress = 0;
        n1.vaporLevel = Math.max(0, n1.vaporLevel - 35);
        n1.stage = 'VAPOR_INPUT';
        this.spawnVaporPacket(n1, n2);
      }
    }

    if (n2.stage === 'CONDENSING') {
      const rate = n2.ballastOpen ? 42 : 26;
      n2.condenseProgress += rate * dt;
      if (n2.condenseProgress >= 100) {
        n2.condenseProgress = 0;
        n2.vaporLevel = Math.max(0, n2.vaporLevel - 40);
        n2.stage = n2.vaporLevel >= 20 ? 'VAPOR_INPUT' : 'IDLE';
        this.spawnElixirOutput(n2);
      }
    }

    // Move vapor packets along conduit from Node 1 to Node 2
    for (let i = this.vaporPackets.length - 1; i >= 0; i--) {
      const pkt = this.vaporPackets[i];
      pkt.t += pkt.speed * dt;
      if (pkt.t >= 1) {
        n2.vaporLevel = Math.min(100, n2.vaporLevel + 40);
        if (n2.stage === 'IDLE') n2.stage = 'VAPOR_INPUT';
        this.vaporPackets.splice(i, 1);
      }
    }

    // Collectible pure elixirs
    for (let i = this.elixirs.length - 1; i >= 0; i--) {
      const el = this.elixirs[i];
      el.bob += dt * 4;
      const dist = Math.hypot(
        player.x + player.w / 2 - el.x,
        player.y + player.h / 2 - el.y
      );
      if (dist < 42) {
        this.elixirs.splice(i, 1);
        this.elixirsCollected++;
        if (audio) audio.playElixirCollect();
        this.floatingTexts.push({
          x: el.x,
          y: el.y - 16,
          text: `+1 PURE ELIXIR (${this.elixirsCollected}/${this.targetElixirs})`,
          life: 1.4
        });
      }
    }

    // Update floating feedback texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  triggerNodeProcess(node) {
    if (node.vaporLevel >= 20 && node.stage !== 'CONDENSING') {
      node.stage = 'CONDENSING';
      node.pulseTimer = 0.3;
      return true;
    }
    return false;
  }

  spawnVaporPacket(fromNode, toNode) {
    this.vaporPackets.push({
      x1: fromNode.x + fromNode.w / 2,
      y1: fromNode.y + 12,
      x2: toNode.x + toNode.w / 2,
      y2: toNode.y + 12,
      t: 0,
      speed: 0.75
    });
  }

  spawnElixirOutput(node) {
    this.elixirs.push({
      x: node.x + node.w / 2,
      y: node.y + node.h - 14,
      bob: 0
    });
  }

  render(ctx) {
    const n1 = this.nodes[0];
    const n2 = this.nodes[1];

    // Draw connecting brass vapor conduit between Node 1 and Node 2
    ctx.save();
    const x1 = n1.x + n1.w / 2;
    const y1 = n1.y + 12;
    const x2 = n2.x + n2.w / 2;
    const y2 = n2.y + 12;
    const midY = Math.min(y1, y2) - 48;

    ctx.strokeStyle = '#9a7132';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1, midY);
    ctx.lineTo(x2, midY);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Render moving vapor packets along the conduit
    for (const pkt of this.vaporPackets) {
      const pos = this.getConduitPoint(x1, y1, x2, y2, midY, pkt.t);
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Render each Alembic Node
    for (const node of this.nodes) {
      this.renderNode(ctx, node);
    }

    // Render collectible Pure Elixirs
    for (const el of this.elixirs) {
      const ey = el.y + Math.sin(el.bob) * 4;
      ctx.save();
      ctx.fillStyle = '#34d399';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(el.x, ey, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PURE ELIXIR', el.x, ey - 16);
      ctx.restore();
    }

    // Render floating collection feedback
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  getConduitPoint(x1, y1, x2, y2, midY, t) {
    if (t < 0.25) {
      const k = t / 0.25;
      return { x: x1, y: y1 + (midY - y1) * k };
    } else if (t < 0.75) {
      const k = (t - 0.25) / 0.5;
      return { x: x1 + (x2 - x1) * k, y: midY };
    } else {
      const k = (t - 0.75) / 0.25;
      return { x: x2, y: midY + (y2 - midY) * k };
    }
  }

  getObjectiveHint() {
    if (this.elixirsCollected >= this.targetElixirs) {
      return 'OBJECTIVE COMPLETE: All Pure Elixirs Isolated!';
    }
    if (this.elixirs.length > 0) {
      return `STEP 3: Collect the glowing Pure Elixir at Node 2 (${this.elixirsCollected}/${this.targetElixirs})`;
    }
    if (this.nodes[1].vaporLevel >= 20 || this.nodes[1].stage === 'CONDENSING') {
      return `STEP 2: Condense vapor fraction at Node 2 [E] (${this.elixirsCollected}/${this.targetElixirs})`;
    }
    return `STEP 1: Condense raw vapor at Node 1 [E] (${this.elixirsCollected}/${this.targetElixirs})`;
  }

  renderNode(ctx, node) {
    ctx.save();

    // Chamber frame
    ctx.fillStyle = 'rgba(10, 25, 47, 0.82)';
    ctx.fillRect(node.x, node.y, node.w, node.h);

    // Vapor fill inside chamber
    const fillH = ((node.h - 16) * node.vaporLevel) / 100;
    ctx.fillStyle = node.stage === 'CONDENSING' ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(node.x + 6, node.y + node.h - 8 - fillH, node.w - 12, fillH);

    // Rising condensation bubbles when active
    if (node.stage === 'CONDENSING') {
      ctx.fillStyle = 'rgba(167, 243, 208, 0.65)';
      const t = performance.now() * 0.004;
      for (let b = 0; b < 4; b++) {
        const bx = node.x + 18 + ((b * 17) % (node.w - 36));
        const by = node.y + node.h - 14 - (((t * 24 + b * 22) % Math.max(16, fillH)));
        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Brass border (glows red if overheating, cyan when player is near)
    const isOverheating = node.temperature >= 75;
    ctx.strokeStyle = isOverheating ? '#ef4444' : node.playerNear ? '#38bdf8' : '#c59b48';
    ctx.lineWidth = isOverheating || node.playerNear ? 3 : 2;
    ctx.strokeRect(node.x, node.y, node.w, node.h);

    // Temperature bar on right side of flask
    const tempRatio = (node.temperature - 20) / 80;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(node.x + node.w - 10, node.y + 8, 6, node.h - 16);
    ctx.fillStyle = isOverheating ? '#ef4444' : node.temperature >= 55 ? '#f59e0b' : '#38bdf8';
    const tempH = (node.h - 16) * Math.max(0, Math.min(1, tempRatio));
    ctx.fillRect(node.x + node.w - 10, node.y + node.h - 8 - tempH, 6, tempH);

    if (isOverheating) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OVERHEAT! [Q] VENT', node.x + node.w / 2, node.y + node.h / 2);
    }

    // Condensation progress bar
    if (node.stage === 'CONDENSING') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(node.x + 8, node.y + 10, node.w - 16, 8);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(node.x + 8, node.y + 10, ((node.w - 16) * node.condenseProgress) / 100, 8);
    }

    // Ballast Valve bar at bottom
    ctx.fillStyle = node.ballastOpen ? '#0284c7' : '#334155';
    ctx.fillRect(node.x + 8, node.y + node.h + 4, node.w - 16, 16);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(node.x + 8, node.y + node.h + 4, node.w - 16, 16);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(node.ballastOpen ? 'BALLAST: OPEN' : 'BALLAST: SHUT', node.x + node.w / 2, node.y + node.h + 15);

    // Node label & state badge
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(node.name, node.x + node.w / 2, node.y - 22);

    const stateLabels = {
      IDLE: { text: 'AWAITING VAPOR', color: '#94a3b8' },
      VAPOR_INPUT: { text: 'RAW VAPOR', color: '#38bdf8' },
      CONDENSING: { text: 'CONDENSING...', color: '#34d399' },
      READY: { text: 'ELIXIR READY', color: '#fbbf24' }
    };
    const st = stateLabels[node.stage] || stateLabels.IDLE;
    ctx.fillStyle = st.color;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(st.text, node.x + node.w / 2, node.y - 8);

    // Interaction prompt
    if (node.playerNear) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('[E] Condense  [B] Ballast', node.x + node.w / 2, node.y - 36);
    }

    ctx.restore();
  }
}
