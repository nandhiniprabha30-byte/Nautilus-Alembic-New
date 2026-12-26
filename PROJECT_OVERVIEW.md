# Project Overview — G1517: Nautilus Alembic

## 1. Problem Statement
Browser-based 2D platformers often rely on heavy third-party engines or simple jump-and-collect loops with minimal systems interaction. **G1517: Nautilus Alembic** addresses this by demonstrating how a lightweight, zero-dependency HTML5 Canvas and Vanilla JavaScript architecture can combine responsive 2D platforming with real-time resource, thermal, and pressure-management mechanics.

## 2. Project Objectives
- Build a complete, playable 2D platformer using only HTML5 Canvas, CSS3, Vanilla JavaScript (ES6 Modules), and the Web Audio API.
- Implement an interactive two-node chamber-ballast alembic system where players condense vapor fractions and isolate pure elixirs.
- Integrate real-time flask temperature (`20°C–100°C`) and central pressure (`0–100 PSI`, redline at `90 PSI`) management with clear HUD feedback.
- Deliver two distinct levels: an introductory single-screen chamber (Level 1) and a high-pressure abyssal trench with moving crushing depth gradients (Level 2).

## 3. Game Concept
Set inside an abyssal submarine alchemy laboratory, the player controls a deep-sea alchemist diver. To stabilize and complete each sector, the player must navigate riveted catwalks, operate **Node 1 (Vaporizer)** and **Node 2 (Condenser)**, balance ballast valves, vent excess heat and pressure, and collect isolated **Pure Elixirs** before system failure occurs.

## 4. Main Game Mechanics
- **2D Platforming & AABB Collision:** Smooth horizontal acceleration/friction, gravity, coyote time (`0.1s`), jump buffering (`0.12s`), and axis-aligned bounding box collision against platforms and boundaries.
- **Chamber-Ballast Alembic System:**
  - **Node 1 (Vaporizer):** Intakes raw vapor and condenses it into glowing vapor packets that travel along an overhead brass conduit.
  - **Node 2 (Condenser):** Receives vapor packets and condenses them into collectible **Pure Elixirs**.
  - **Ballast Control (`B`):** Toggles ballast valves open/shut to accelerate condensation and relieve central pressure.
- **Thermal & Pressure Management (`Q`):** Venting near a node drops flask temperature by `28°C` and central pressure by `12 PSI`, preventing `100°C` overheat or `100 PSI` redline failure.
- **Moving Crushing Depth Gradients (Level 2):** Oscillating crimson hazard zones that spike central pressure and trigger suit failure after `1.25s` of continuous exposure.

## 5. Technologies Used
- **HTML5 & Canvas 2D API:** Logical `1280×720` rendering with device-pixel-ratio (`DPR`) scaling.
- **CSS3:** Responsive 16:9 viewport framing, glassmorphic menus, and mobile/tablet touch controls.
- **Vanilla JavaScript (ES6 Modules):** Modular architecture (`js/*.js`) with zero external dependencies.
- **Web Audio API:** Procedural underwater ambient drone and synthesized gameplay sound effects with `sessionStorage` persistence.

## 6. Project Architecture
- `index.html` — Canvas, UI overlay, and touch control container.
- `css/style.css` — Responsive layout and menu/modal styling.
- `js/main.js` — `NautilusAlembicGame` loop, state machine (`MENU`, `PLAYING`, `PAUSED`, `LEVEL_COMPLETE`, `GAME_OVER`), and render pipeline.
- `js/environment.js` — Abyssal trench background, submarine bulkheads, and ambient particles.
- `js/levels.js` — Level 1 & Level 2 platform geometry and spawn data.
- `js/player.js` — Player physics, AABB collision, and procedural diver sprite.
- `js/input.js` — Keyboard, scaled mouse click, and touch input handling.
- `js/alembic.js` — Two-node alembic logic, vapor packets, temperature, and central pressure.
- `js/hazards.js` — Level 2 moving crushing depth gradients.
- `js/hud.js` — Real-time HUD (status, pressure redline, flask temps, elixir pips, warnings).
- `js/ui.js` — Main menu, level select, instructions, and credits overlays.
- `js/audio.js` — Procedural Web Audio synthesizer.

## 7. Learning Outcomes
- Designing modular, maintainable ES6 JavaScript game architectures without external frameworks.
- Implementing deterministic 2D platformer physics (coyote time, jump buffering, AABB collision resolution).
- Building coupled simulation systems (vapor flow, thermal buildup, pressure redlines) with real-time HUD synchronization.
- Synthesizing procedural audio with the Web Audio API and managing responsive Canvas scaling across devices.

## 8. Future Enhancements
- Additional abyssal sectors with 3-node alembic chains and timed pressure surges.
- Persistent completion-time leaderboards using `localStorage`.
- Custom sprite sheets and expanded underwater soundscapes.

## 9. Repository & Local Launch
- **GitHub Repository:** https://github.com/nandhiniprabha30-byte/Nautilus-Alembic-New
- **Documentation:** See [README.md](README.md) and [TESTING.md](TESTING.md).
- **Local Launch:** Serve the root directory with any static HTTP server (`python -m http.server 8000` or `npx serve .`) and open `http://localhost:8000`.
