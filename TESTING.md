# Testing & Quality Assurance Report — G1517: Nautilus Alembic

## Testing Summary
- **Static Verification:** All 10 ES6 JavaScript modules (`main.js`, `environment.js`, `ui.js`, `input.js`, `player.js`, `levels.js`, `alembic.js`, `hud.js`, `hazards.js`, `audio.js`) passed `node --check` with exit code `0`.
- **Automated Simulation:** Executed Node.js ES module simulations for player physics, platform AABB collisions, Level 1 (`3/3` elixirs), Level 2 (`4/4` elixirs + moving crushing depth gradients), and `DepthGradientSystem`.
- **Browser-Interactive Checks:** Visual rendering, mouse/touch UI clicks, and Web Audio playback require a live browser session and are recorded honestly as `NOT TESTED` in headless Node.js.

## Test Cases

| Test ID | Feature Tested | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | Game Launch & Module Loading | All 10 JS modules load without syntax errors | `node --check` exited with code 0 on all 10 files | PASS |
| TC-02 | Main Menu | Play, Level Select, Instructions, Credits buttons open/start | Implemented in `js/ui.js`; requires live browser DOM | NOT TESTED |
| TC-03 | Player Movement | Horizontal acceleration, deceleration, and bounds clamping | Verified in `Player.update()` simulation | PASS |
| TC-04 | Jump Mechanics | Jump impulse (`vy < 0`) and gravity arc | Verified `vy < 0` on jump and landing in Node simulation | PASS |
| TC-05 | Platform Collisions | Player lands on deck/catwalks without passing through | Verified `onGround: true` at `y = 578` on deck | PASS |
| TC-06 | Level 1 (*The Shallow Condenser*) | Single-screen, 2-node alembic, no depth gradients, 3 elixirs | Full playthrough simulation collected `3/3` elixirs | PASS |
| TC-07 | Level 2 (*The Abyssal Still*) | Moving depth gradients, ambient pressure, 4 elixirs | Full playthrough simulation collected `4/4` elixirs | PASS |
| TC-08 | Alembic Mechanics | Node 1 & Node 2 processing and ballast state toggling | Verified `triggerNodeProcess()` and state transitions | PASS |
| TC-09 | Vapor Condensation | Vapor packet transfers from Node 1 to Node 2 | Verified Node 2 vapor intake from Node 1 packet | PASS |
| TC-10 | Flask Temperature | Temperature rises on condensation, cools on idle/vent, fails at `100°C` | Verified in `js/alembic.js` logic & simulation | PASS |
| TC-11 | Pressure Gauge | Central pressure responds to condensation, ballast, and vent | Verified `centralPressure` updates in Level 1 & 2 | PASS |
| TC-12 | Elixir Collection | Collecting spawned Pure Elixirs increments `elixirsCollected` | Verified `elixirsCollected` reached target (`3` and `4`) | PASS |
| TC-13 | HUD | Real-time pressure, temperature, progress, and warnings render | Implemented in `js/hud.js`; requires live Canvas | NOT TESTED |
| TC-14 | Win Conditions | Reaching target elixirs transitions to `LEVEL_COMPLETE` | Verified `elixirsCollected >= targetElixirs` | PASS |
| TC-15 | Lose Conditions | Overheat (`100°C`), redline (`100 PSI`), or crush (`1.25s`) | Verified `DepthGradientSystem` & failure flags | PASS |
| TC-16 | Restart Functionality | `[R]` resets level state and player position | Implemented in `js/main.js`; requires live input | NOT TESTED |
| TC-17 | Audio Controls | `[M]`/`[N]` mute toggles and `sessionStorage` persistence | Implemented in `js/audio.js`; requires browser Web Audio | NOT TESTED |
| TC-18 | Browser Compatibility | Responsive 16:9 canvas and touch controls on desktop/mobile | Implemented in `css/style.css`; requires browser | NOT TESTED |
