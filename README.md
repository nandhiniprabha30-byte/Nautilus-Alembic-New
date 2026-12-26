# G1517 - Nautilus Alembic

## 1. Project Introduction
**G1517: Nautilus Alembic** is a 2D HTML5 Canvas platformer set inside an abyssal submarine alchemy laboratory. Players operate a two-node chamber-ballast alembic system to condense raw vapor fractions, isolate pure elixirs, and maintain safe thermal and pressure limits beneath the ocean floor.

## 2. Project Objectives
- Design and implement a complete, playable 2D browser platformer using vanilla web technologies without external game engines or frameworks.
- Simulate interactive chamber-ballast alembic mechanics, including vapor intake, condensation stages, thermal management, and central pressure regulation.
- Provide two distinct, progressively challenging levels with clear win/lose states, real-time HUD feedback, and responsive controls.

## 3. Game Overview
In **G1517: Nautilus Alembic**, you control a deep-sea alchemist diver navigating multi-tier laboratory catwalks. To complete each sector, you must process raw vapor through **Node 1 (Vaporizer)** and **Node 2 (Condenser)**, balance ballast valves, vent excess heat and pressure, and collect the isolated **Pure Elixirs** before any flask overheats (`100°C`), central pressure exceeds its critical redline (`100 PSI`), or crushing depth gradients overwhelm the suit.

## 4. Main Features
- **Chamber-Ballast Alembic System:** Two connected processing nodes with animated vapor packet transfer, condensation progress, and toggleable ballast valves.
- **Thermal & Pressure Simulation:** Real-time per-flask temperature tracking (`20°C–100°C`, warning at `75°C+`) and a central pressure gauge (`0–100 PSI`, warning at `70 PSI`, critical redline at `90 PSI`).
- **Two Playable Levels:** Introductory single-screen chamber (Level 1) and high-pressure abyssal trench with moving crushing depth gradients (Level 2).
- **Real-Time Gameplay HUD:** Displays suit/lab status, pressure bar, flask temperatures, elixir collection pips, live step-by-step objective hints, and pulsing warning banners.
- **Procedural Web Audio:** Synthesized underwater ambient music and gameplay sound effects with session-persisted mute and volume preferences.
- **Responsive UI & Touch Controls:** 16:9 DPR-scaled canvas with main menu, level select, instructions, credits, pause menu, and optional on-screen touch controls for mobile/tablet screens.

## 5. Technology Stack
- **Markup & Structure:** HTML5 (`index.html`)
- **Styling & Responsiveness:** CSS3 (`css/style.css`)
- **Game Logic & Rendering:** Vanilla JavaScript ES6 Modules (`js/*.js`) & HTML5 Canvas 2D API
- **Audio:** Web Audio API (`js/audio.js`)

## 6. Gameplay Instructions
1. **Condense at Node 1:** Move to **Node 1 (Vaporizer)** and press `E` (or click the node) to condense raw vapor into a vapor fraction.
2. **Transfer & Condense at Node 2:** Wait for the glowing vapor packet to travel through the overhead brass conduit to **Node 2 (Condenser)**, then press `E` (or click Node 2) to condense it into a **Pure Elixir**.
3. **Collect Pure Elixirs:** Walk into the glowing green **Pure Elixir** orb at Node 2 to isolate it (`3` required in Level 1, `4` required in Level 2).
4. **Manage Heat & Pressure:**
   - Press `B` (or click a node's ballast bar) to toggle **Ballast Open/Shut**—open ballasts speed up condensation and relieve central pressure.
   - Press `Q` near any node to **Vent** `-28°C` flask heat and `-12 PSI` central pressure.

## 7. Keyboard and Mouse Controls
| Action | Keyboard | Mouse / Touch |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | On-screen `◀` / `▶` (touch) |
| Jump | `W` / `Space` / `↑` | On-screen `▲` (touch) |
| Condense Vapor | `E` | Click Alembic Node / `E` button |
| Toggle Ballast Valve | `B` | Click Ballast Bar / `B` button |
| Vent Heat & Pressure | `Q` | On-screen `Q` button |
| Pause / Resume | `P` | — |
| Instant Restart | `R` | — |
| Toggle Sound / Music | `M` / `N` | — |
| Return to Main Menu | `Esc` | — |

## 8. Level Descriptions
- **Level 1 — The Shallow Condenser:** An introductory single-screen laboratory sector with no active crushing depth gradients. Players learn the two-node condensation loop, ballast control, and thermal/pressure management while isolating **3 Pure Elixirs**.
- **Level 2 — The Abyssal Still:** A high-pressure trench sector featuring **moving crushing depth gradients** (oscillating hazard zones that spike central pressure and cause suit failure after `1.25s` exposure) and continuous ambient abyssal pressure (`+1.2 PSI/s`), requiring **4 Pure Elixirs** to win.

## 9. Installation Instructions
1. Clone the repository:
   ```bash
   git clone https://github.com/nandhiniprabha30-byte/Nautilus-Alembic-New.git
   ```
2. Navigate into the project folder:
   ```bash
   cd Nautilus-Alembic-New
   ```
*(No `npm install` or build step is required; the project uses native ES6 modules.)*

## 10. How to Run the Game Locally
Because the project uses ES6 JavaScript modules (`type="module"`), serve the root directory with any local static HTTP server:
- **Using Python:**
  ```bash
  python -m http.server 8000
  ```
- **Using Node.js:**
  ```bash
  npx serve .
  ```
Then open `http://localhost:8000` (or the port shown) in a modern web browser.

## 11. GitHub Repository Link
- **Repository:** https://github.com/nandhiniprabha30-byte/Nautilus-Alembic-New
- **Live Demo (GitHub Pages):** https://nandhiniprabha30-byte.github.io/Nautilus-Alembic-New/

## 12. Project Structure & Architecture

```text
Nautilus-Alembic-New/
├── index.html          # Entry point: 1280x720 canvas, UI overlay, and touch controls
├── css/
│   └── style.css       # Responsive 16:9 layout, menu/modal styling, and mobile touch UI
├── js/
│   ├── main.js         # Core game loop, state machine, initialization, and render pipeline
│   ├── environment.js  # Abyssal trench background, submarine lab decor, and ambient particles
│   ├── levels.js       # Level 1 & Level 2 platform geometry, bounds, and spawn configurations
│   ├── player.js       # Player physics, coyote time, jump buffering, AABB collision, and sprite
│   ├── input.js        # Unified keyboard, scaled mouse click, and touch input manager
│   ├── alembic.js      # Two-node chamber-ballast alembic, vapor flow, temperature, and pressure
│   ├── hazards.js      # Level 2 moving crushing depth gradients and exposure detection
│   ├── hud.js          # Real-time HUD (status, pressure redline, flask temps, elixir pips)
│   ├── ui.js           # Main menu, level select, instructions, and credits overlays
│   └── audio.js        # Procedural Web Audio API synthesizer and session-persisted controls
└── README.md           # Project documentation
```

- **Initialization & Game Loop (`js/main.js`):** On `DOMContentLoaded`, `NautilusAlembicGame.init()` configures DPR-aware canvas scaling (`1280×720` logical), attaches `InputManager`, unlocks `AudioSystem` on first user interaction, displays `MenuUI`, and starts the clamped-`dt` `requestAnimationFrame` loop.
- **State Management (`js/main.js`):** `this.state` transitions cleanly between `MENU`, `PLAYING`, `PAUSED` (`[P]`), `LEVEL_COMPLETE` (when `elixirsCollected >= targetElixirs`), and `GAME_OVER` (flask overheat, pressure redline, or crushing depth exposure).
- **Rendering Pipeline (`js/main.js`):** Renders back-to-front: `AbyssalEnvironment` → `DepthGradientSystem` → `AlembicSystem` → `Player` → `GameplayHUD` → state overlays (`PAUSED`, `LEVEL_COMPLETE`, `GAME_OVER`) → `transitionAlpha` fade.
- **Player & Collision (`js/player.js`):** Resolves horizontal and vertical movement separately against `levelData.platforms` and `levelData.bounds` using AABB overlap checks, with coyote time (`0.1s`) and jump buffering (`0.12s`).
- **Alembic & Pressure (`js/alembic.js`):** Manages `NODE 1: VAPORIZER` and `NODE 2: CONDENSER`, conduit vapor packet interpolation, per-flask temperature (`20°C–100°C`), and `centralPressure` (`0–100 PSI`, redline at `90 PSI`).

## 13. Future Scope
- Additional deep-sea sectors with multi-stage 3-node alembic chains and timed pressure surges.
- Persistent high-score/completion-time leaderboard using `localStorage`.
- Custom sprite sheets and expanded underwater ambient soundscapes.
