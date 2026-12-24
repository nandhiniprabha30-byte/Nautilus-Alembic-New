# G1517: NAUTILUS ALEMBIC

A 2D HTML5 Canvas platformer set inside an abyssal submarine alchemy laboratory. Condense vapor fractions through connected chamber-ballast alembic units, isolate pure elixirs, prevent flask overheating, and keep central pressure below its critical redline.

## Features
- **Two Playable Levels:**
  - **Level 1 — The Shallow Condenser:** Single-screen introductory chamber with a two-node alembic system and no active crushing depth gradients (`3` Pure Elixirs).
  - **Level 2 — The Abyssal Still:** Multi-tier abyssal trench with moving crushing depth gradients and high-pressure atmosphere (`4` Pure Elixirs).
- **Chamber-Ballast Alembic Mechanics:** Vapor input, condensation stages, ballast valve control, and pure elixir isolation.
- **Thermal & Pressure Management:** Per-flask temperature monitoring (`20°C–100°C`), overheating warnings (`75°C+`), and central pressure gauge with a `90 PSI` redline.
- **Procedural Web Audio:** Underwater ambient drone and synthesized SFX with session-persisted mute/volume controls.
- **Responsive UI & Touch Controls:** Scales cleanly across desktop, tablet, and mobile viewports.

## Controls
- **Move:** `A / D` or `ArrowLeft / ArrowRight`
- **Jump:** `W / Space / ArrowUp`
- **Condense Vapor:** `E` (or click an Alembic Node)
- **Toggle Ballast Valve:** `B` (or click the Ballast bar)
- **Vent Heat & Pressure:** `Q` (near a node)
- **Pause / Resume:** `P`
- **Instant Restart:** `R`
- **Sound / Music Toggle:** `M` / `N`
- **Main Menu:** `Esc`

## Local Development
1. Clone the repository:
   ```bash
   git clone https://github.com/nandhiniprabha30-byte/Nautilus-Alembic-New.git
   ```
2. Serve the project directory with any static HTTP server (e.g., `npx serve` or `python -m http.server`) and open `index.html` in a modern browser.

## Technologies Used
- HTML5 Canvas
- CSS3 (Responsive Flexbox & Media Queries)
- Vanilla JavaScript (ES6 Modules)
- Web Audio API
