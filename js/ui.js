/**
 * G1517: NAUTILUS ALEMBIC
 * Main Menu & UI Overlay Manager
 */

export class MenuUI {
  constructor(overlayEl, { onStartLevel }) {
    this.overlay = overlayEl;
    this.onStartLevel = onStartLevel;
    this.activeModal = null; // null | 'levels' | 'instructions' | 'credits'
  }

  showMainMenu() {
    this.activeModal = null;
    this.render();
  }

  hide() {
    this.overlay.innerHTML = '';
    this.overlay.classList.add('hidden');
  }

  render() {
    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="menu-panel">
        <div class="menu-header">
          <div class="menu-badge">SUBMERSIBLE LAB UNIT G1517</div>
          <h1 class="menu-title">NAUTILUS ALEMBIC</h1>
          <p class="menu-subtitle">Abyssal Chamber-Ballast Alchemy Platformer</p>
        </div>

        <div class="menu-actions">
          <button class="btn btn-primary" id="btn-play">PLAY</button>
          <button class="btn" id="btn-levels">LEVEL SELECT</button>
          <button class="btn" id="btn-instructions">INSTRUCTIONS</button>
          <button class="btn" id="btn-credits">CREDITS</button>
        </div>
      </div>
      ${this.renderModal()}
    `;

    this.bindEvents();
  }

  renderModal() {
    if (!this.activeModal) return '';

    if (this.activeModal === 'levels') {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <h2>SELECT DEPTH SECTOR</h2>
            <div class="level-list">
              <button class="level-card" data-level="1">
                <span class="level-num">LEVEL 1</span>
                <span class="level-name">The Shallow Condenser</span>
                <span class="level-desc">Single-screen introductory sector • 2-Node Alembic • Stable depth</span>
              </button>
              <button class="level-card" data-level="2">
                <span class="level-num">LEVEL 2</span>
                <span class="level-name">The Abyssal Still</span>
                <span class="level-desc">Moving crushing depth gradients • Multi-node pressure management</span>
              </button>
            </div>
            <button class="btn btn-close" id="btn-close-modal">BACK</button>
          </div>
        </div>
      `;
    }

    if (this.activeModal === 'instructions') {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <h2>LABORATORY MANUAL</h2>
            <div class="manual-grid">
              <div><strong>Move / Jump:</strong> A/D or Arrow Keys, W / Space / Up</div>
              <div><strong>Interact / Condense:</strong> E or Click Alembic Node</div>
              <div><strong>Vent Heat / Pressure:</strong> Q or Vent Button</div>
              <div><strong>Restart:</strong> R (Instant)</div>
            </div>
            <p class="manual-note">
              Condense vapor fractions through each alembic unit to isolate pure elixirs.
              Prevent flasks from overheating and keep central pressure below the critical redline!
            </p>
            <button class="btn btn-close" id="btn-close-modal">BACK</button>
          </div>
        </div>
      `;
    }

    if (this.activeModal === 'credits') {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <h2>CREDITS</h2>
            <p class="manual-note">
              <strong>G1517: NAUTILUS ALEMBIC</strong><br/>
              Built with HTML5 Canvas, CSS3 &amp; Vanilla JavaScript.<br/>
              Repository: <code>Nautilus-Alembic-New</code>
            </p>
            <button class="btn btn-close" id="btn-close-modal">BACK</button>
          </div>
        </div>
      `;
    }

    return '';
  }

  bindEvents() {
    const playBtn = document.getElementById('btn-play');
    const levelsBtn = document.getElementById('btn-levels');
    const instBtn = document.getElementById('btn-instructions');
    const credBtn = document.getElementById('btn-credits');
    const closeBtn = document.getElementById('btn-close-modal');
    const backdrop = document.getElementById('modal-backdrop');

    if (playBtn) playBtn.addEventListener('click', () => this.onStartLevel(1));
    if (levelsBtn) levelsBtn.addEventListener('click', () => { this.activeModal = 'levels'; this.render(); });
    if (instBtn) instBtn.addEventListener('click', () => { this.activeModal = 'instructions'; this.render(); });
    if (credBtn) credBtn.addEventListener('click', () => { this.activeModal = 'credits'; this.render(); });
    if (closeBtn) closeBtn.addEventListener('click', () => { this.activeModal = null; this.render(); });
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          this.activeModal = null;
          this.render();
        }
      });
    }

    const levelCards = this.overlay.querySelectorAll('.level-card');
    levelCards.forEach((card) => {
      card.addEventListener('click', () => {
        const lvl = Number(card.dataset.level) || 1;
        this.onStartLevel(lvl);
      });
    });
  }
}
