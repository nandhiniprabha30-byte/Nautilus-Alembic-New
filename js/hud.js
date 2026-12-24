/**
 * G1517: NAUTILUS ALEMBIC
 * Complete Real-Time Gameplay HUD
 */

export class GameplayHUD {
  render(ctx, { levelData, alembic, player, elapsedTime }) {
    ctx.save();

    // Top-left status panel: Level, Player Status, Temperatures, Pressure
    ctx.fillStyle = 'rgba(6, 18, 36, 0.88)';
    ctx.fillRect(36, 38, 600, 74);
    ctx.strokeStyle = '#c59b48';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 38, 600, 74);

    // Level & Player Status
    const maxTemp = Math.max(...alembic.nodes.map((n) => n.temperature));
    const pVal = alembic.centralPressure;
    const isCrit = pVal >= 90 || maxTemp >= 85;
    const isWarn = pVal >= 70 || maxTemp >= 75;
    const statusText = isCrit ? 'CRITICAL' : isWarn ? 'WARNING' : 'NOMINAL';
    const statusColor = isCrit ? '#ef4444' : isWarn ? '#f59e0b' : '#34d399';

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`LVL ${levelData.number}: ${levelData.name.toUpperCase()}`, 48, 58);

    ctx.fillStyle = statusColor;
    ctx.fillText(`SUIT/LAB: ${statusText}`, 360, 58);

    // Flask Temperatures
    alembic.nodes.forEach((n, idx) => {
      const tx = 48 + idx * 150;
      const hot = n.temperature >= 75;
      ctx.fillStyle = hot ? '#f87171' : '#cbd5e1';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`N${n.id} TEMP: ${Math.round(n.temperature)}°C`, tx, 82);

      // Mini bar
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, 88, 124, 8);
      ctx.fillStyle = hot ? '#ef4444' : n.temperature >= 55 ? '#f59e0b' : '#38bdf8';
      ctx.fillRect(tx, 88, 124 * Math.max(0, Math.min(1, (n.temperature - 20) / 80)), 8);
    });

    // Central Pressure Gauge with 90% Redline
    const pCrit = pVal >= 90;
    const pWarn = pVal >= 70;
    ctx.fillStyle = pCrit ? '#ef4444' : pWarn ? '#f59e0b' : '#38bdf8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`PRESSURE: ${Math.round(pVal)} PSI (REDLINE 90)`, 360, 82);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(360, 88, 256, 10);
    ctx.fillStyle = pCrit ? '#ef4444' : pWarn ? '#f59e0b' : '#38bdf8';
    ctx.fillRect(360, 88, (256 * pVal) / 100, 10);
    // Redline marker
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(360 + 256 * 0.9, 85, 2, 16);

    // Top-right Elixir Progress & Objective Panel
    ctx.fillStyle = 'rgba(6, 18, 36, 0.88)';
    ctx.fillRect(656, 38, 588, 74);
    ctx.strokeStyle = '#c59b48';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(656, 38, 588, 74);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(
      `PURE ELIXIRS ISOLATED: ${alembic.elixirsCollected} / ${alembic.targetElixirs}`,
      670,
      58
    );

    // Elixir pips
    for (let i = 0; i < alembic.targetElixirs; i++) {
      const filled = i < alembic.elixirsCollected;
      ctx.fillStyle = filled ? '#34d399' : '#1e293b';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(930 + i * 24, 54, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Objective text
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(alembic.getObjectiveHint(), 670, 92);

    // Pulsing Warning Notification Banner
    if (isWarn) {
      const pulse = 0.65 + Math.sin(elapsedTime * 8) * 0.35;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = isCrit ? '#dc2626' : '#d97706';
      ctx.fillRect(420, 122, 440, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      const warnMsg =
        pVal >= 70 && maxTemp >= 75
          ? 'ALERT: HIGH PRESSURE & FLASK OVERHEAT! [Q] VENT'
          : pVal >= 70
          ? 'WARNING: CENTRAL PRESSURE RISING! OPEN BALLAST [B] OR VENT [Q]'
          : 'WARNING: FLASK OVERHEATING! PRESS [Q] NEAR NODE TO VENT';
      ctx.fillText(warnMsg, 640, 139);
      ctx.globalAlpha = 1;
    }

    // Bottom Control Instructions Bar
    ctx.fillStyle = 'rgba(6, 18, 36, 0.82)';
    ctx.fillRect(36, 686, 1208, 24);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      '[A/D] Move   [W/Space] Jump   [E] Condense   [B] Ballast   [Q] Vent Heat/PSI   [R] Restart   [Esc] Menu',
      640,
      702
    );

    void player;
    ctx.restore();
  }
}
