<div align="center">

# LEGENDS OF THE ARENA

**A retro 1990s 2D arcade fighting game engineered for desktop browsers, mobile browsers, and Android.**

<p>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Phaser%204.3-0F172A?style=for-the-badge&logo=html5&logoColor=38BDF8" alt="Phaser 4.3" />
  <img src="https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite%208-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS%20v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white" alt="Capacitor" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
  <img src="https://img.shields.io/badge/Web%20Audio%20API-F59E0B?style=for-the-badge&logo=audiomack&logoColor=white" alt="Web Audio API" />
  <img src="https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android" />
</p>

<p>
  <a href="#gameplay-video-walkthrough">Video Walkthrough</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#tools--tech-stack">Tools & Stack</a> ·
  <a href="#game-logic--coding-walkthrough">Game Logic & Code</a> ·
  <a href="#fighter-roster">Fighters</a> ·
  <a href="#controls">Controls</a> ·
  <a href="#android-build-instructions">Android Build</a>
</p>

</div>

---

## Gameplay Video Walkthrough

<div align="center">
  <img src="docs/media/gameplay_walkthrough.gif" alt="Legends of the Arena live gameplay walkthrough" width="760" />
  <br />
  <sub>
    <strong>Full HD-scaled MP4 Walkthrough:</strong>
    <a href="docs/media/gameplay_walkthrough.mp4">Watch / Download <code>docs/media/gameplay_walkthrough.mp4</code> (960×540 H.264)</a>
  </sub>
</div>

### Walkthrough Chapters

| Section | What You See | System Demonstrated |
| :--- | :--- | :--- |
| **1. Title & Mode Launch** | Full-viewport canyon backdrop, inline SVG logo lockup, `PLAY NOW` / mode buttons, audio toggle | Game Shell state machine (`src/App.tsx`, `MainMenuScreen.tsx`) |
| **2. Live Arcade Combat (Waterfall Forest)** | `ROUND 1 → FIGHT!` transition, Kairo vs. Bruno movement, jump arcs, dynamic ground shadows, animated waterfall spray | `BattleScene.ts`, `stateMachine.ts`, `stageDecorator.ts` |
| **3. Training Mode & Hitboxes (Ancient Temple)** | Real-time green hurtboxes, `SP READY` energy meter, floating embers, dummy behavior selector (`STAND` / `CROUCH` / `BLOCK` / `ATTACK`) | `hitbox.ts`, `combatResolver.ts`, `BattleHud.tsx` |
| **4. Settings & Pause** | Independent Music/SFX volume sliders, AI difficulty, Best-of-1/3/5 rounds, CRT scanlines, hitbox debug toggle, mobile touch controls | `SettingsScreen.tsx`, `saveSystem.ts`, `audioEngine.ts` |

> *Note on headless recording speed:* The captured GIF/MP4 walkthrough was recorded in headless Chromium under software WebGL (SwiftShader) and sped up slightly with `ffmpeg` to reflect normal 60 FPS arcade pacing.

---

## Screenshots

| Main Menu | Character Select (8 Fighters) |
| :---: | :---: |
| <img src="docs/media/01_main_menu.png" alt="Main Menu" width="100%" /> | <img src="docs/media/02_character_select.png" alt="Character Select Screen" width="100%" /> |
| **Stage Select (5 Arenas)** | **Live Battle — Waterfall Forest** |
| <img src="docs/media/03_stage_select.png" alt="Stage Select Screen" width="100%" /> | <img src="docs/media/04_battle_waterfall.png" alt="Live combat in Waterfall Forest" width="100%" /> |
| **Training Mode — Ancient Temple (Ryuzen)** | **In-Game Move List Panel** |
| <img src="docs/media/07_training_hitboxes.png" alt="Ryuzen training in Ancient Temple" width="100%" /> | <img src="docs/media/08_move_list.png" alt="In-game fighter move list panel" width="100%" /> |
| **Settings & Mobile Controls** | |
| <img src="docs/media/06_settings.png" alt="Settings screen" width="100%" /> | |

---

## Stage Gallery

Every arena pairs a hand-painted 16:9 fighting background with a live Phaser atmospheric animation layer (`src/game/stages/stageDecorator.ts`) and its own procedural synth soundtrack tempo and musical root.

| Preview | Stage | Ground Y | Tempo / Root | Live Atmospheric FX |
| :---: | :--- | :---: | :---: | :--- |
| <img src="src/assets/images/stage_waterfall_forest_1797699660603.jpg" width="180" alt="Waterfall Forest" /> | **Waterfall Forest** — *Wooden Bridge* | `618` | `126 BPM` · `D3` | Cascading water streaks & shimmering river mist |
| <img src="src/assets/images/stage_ancient_temple_1797699659767.jpg" width="180" alt="Ancient Temple" /> | **Ancient Temple** — *Courtyard of Embers* | `622` | `118 BPM` · `C3` | Flickering brazier glow & rising ember particles |
| <img src="src/assets/images/stage_city_rooftop_1797699659700.jpg" width="180" alt="City Rooftop" /> | **City Rooftop** — *Midnight Overlook* | `618` | `136 BPM` · `E3` | Drifting twinkling skyline light motes |
| <img src="src/assets/images/stage_mountain_dojo_1797699661075.jpg" width="180" alt="Mountain Dojo" /> | **Mountain Dojo** — *Blossom Veranda* | `622` | `112 BPM` · `G3` | Wind-blown swaying pink cherry blossom petals |
| <img src="src/assets/images/stage_underground_arena_1797699661649.jpg" width="180" alt="Underground Arena" /> | **Underground Arena** — *Iron Pit* | `620` | `140 BPM` · `A2` | Pulsing overhead spotlight shaft & floating dust |

---

## Tools & Tech Stack

| Icon | Tool / Language | Role in Legends of the Arena |
| :---: | :--- | :--- |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" width="28" height="28" alt="TypeScript" /> | **TypeScript** | Strictly typed fighter definitions, combat state machine, frame data, AI input contracts, HUD snapshots, and versioned save data. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" width="28" height="28" alt="Phaser and HTML5 Canvas" /> | **Phaser 4.3 (`phaser`)** | Owns the `1280×720` scaled game canvas, 60 FPS simulation loop, scene lifecycle (`BootScene` → `BattleScene`), procedural fighter graphics, particles, projectiles, and camera shake. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" width="28" height="28" alt="React 19" /> | **React 19** | Renders only the Game Shell UI overlays (menus, character/stage select, battle HUD, modals, settings, and multi-touch buttons) isolated from Phaser's canvas loop so React never causes frame drops. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg" width="28" height="28" alt="Vite 8" /> | **Vite 8** | Fast ESM bundling, TypeScript transpilation, asset copying (`src/assets` → `dist/src/assets`), and production builds. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" width="28" height="28" alt="Tailwind CSS" /> | **Tailwind CSS v4** | Responsive arcade HUD, retro typography tokens (`Barlow Condensed`, `Plus Jakarta Sans`, `JetBrains Mono`), CRT scanline effects, and touch-safe viewport locks. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg" width="28" height="28" alt="Capacitor Android" /> | **Capacitor Core** | Wraps the built `dist/` bundle for native Android packaging with landscape fullscreen helpers and hardware back-button integration (`src/platform/mobile/capacitor.ts`). |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitest/vitest-original.svg" width="28" height="28" alt="Vitest" /> | **Vitest** | Runs deterministic unit tests against combat state transitions, active-frame hitboxes, blocking chip damage, AI input output, and save-data recovery (`tests/unit/combat.test.ts`). |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/playwright/playwright-original.svg" width="28" height="28" alt="Playwright" /> | **Playwright + FFmpeg** | Used for headless Chromium visual verification, automated screenshot capture, and recording the gameplay walkthrough video. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="28" height="28" alt="Web Audio API" /> | **Web Audio API** | Synthesizes all retro music loops, punches, kicks, blocks, jumps, special attacks, K.O. booms, and victory fanfares directly in the browser with zero external audio downloads. |

---

## Architecture & Directory Map

```text
src/
├── App.tsx                        # Game Shell state machine & screen router
├── index.css                      # Tailwind v4 theme fonts, touch locks, CRT CSS
├── data/
│   ├── characters/roster.ts       # 8-fighter stats, palettes, visual specs, arcade ladder
│   └── stages/stages.ts           # 5-stage artwork paths, groundY, audio tempo/pitch
├── game/
│   ├── types.ts                   # Shared TypeScript interfaces & unions
│   ├── config/constants.ts        # Logical resolution (1280×720), gravity, frame data
│   ├── combat/
│   │   ├── stateMachine.ts        # Movement, jumps, cancels, hitstun, knockdown, buffering
│   │   ├── hitbox.ts              # Dynamic hurtbox/hitbox geometry & AABB overlap test
│   │   └── combatResolver.ts      # Damage scaling, blocking/chip damage, combos, pushboxes
│   ├── ai/aiController.ts         # Easy / Normal / Hard AI outputting identical InputFrame
│   ├── input/inputManager.ts      # P1/P2 keyboard, multi-touch virtual store, edge merging
│   ├── characters/
│   │   ├── fighterRenderer.ts     # Articulated cel-shaded fighter rig renderer
│   │   └── projectileSystem.ts    # Object-pooled special attack projectiles
│   ├── effects/effectsManager.ts  # Pooled hit sparks, dust puffs, screen flash, callouts
│   ├── stages/stageDecorator.ts   # Per-stage live atmospheric particle/lighting layer
│   ├── audio/audioEngine.ts       # Procedural Web Audio music sequencer & SFX synth
│   ├── scenes/
│   │   ├── BootScene.ts           # Preloads all 5 stage textures into Phaser cache
│   │   └── BattleScene.ts         # Main 60 FPS fight loop, rounds, timer, Training/Survival
│   └── systems/gameController.ts  # Clean React <-> Phaser bridge (isolated canvas host)
├── platform/mobile/capacitor.ts   # Native detection, landscape fullscreen, back button
├── storage/saveSystem.ts          # Versioned localStorage save & corruption recovery
└── ui/
    ├── components/                # ArcadeLogo, FighterPortrait, BattleHud, VirtualControls, CrtOverlay
    └── screens/                   # Loading, MainMenu, CharacterSelect, StageSelect, Pause, Result, Settings, HighScores
docs/media/                        # Captured screenshots, gameplay GIF & MP4 walkthrough
tests/unit/combat.test.ts          # Vitest unit test suite
```

### Data Flow Diagram

```text
  [ KeyboardInputManager ] ──┐
  [ VirtualTouchInputStore ] ┼──► mergeInputs() ──► InputFrame
  [ FightingAIController ] ──┘                           │
                                                         ▼
                                            stepFighterState(dt)   ◄── delta clamped (≤ 0.05s)
                                                         │
                                ┌────────────────────────┴────────────────────────┐
                                ▼                                                 ▼
                  resolvePushboxSeparation()                       resolveMeleeExchange()
                                │                                  + ProjectileSystem.update()
                                │                                                 │
                                ▼                                                 ▼
                        FighterRenderer.render()                      applyHitToDefender()
                        + StageDecorator.update()                      ├─ Hitstop (36–140 ms)
                        + EffectsManager.update()                      ├─ Screen shake & flash
                                │                                      ├─ Web Audio SFX
                                ▼                                      └─ Combo & energy update
                  Throttled HudSnapshot (25 Hz) ──► React <BattleHud /> Overlay
```

---

## Game Logic & Coding Walkthrough

### 1. Frame Data & Active Hitbox Window
Every attack in `src/game/config/constants.ts` defines explicit **startup**, **active**, and **recovery** durations so strikes feel crisp, readable, and fair — never instant or permanently active:

```ts
punch: {
  label: 'Punch',
  startup: 0.075,     // Wind-up before hitbox turns on
  active: 0.095,      // Window where collision can score
  recovery: 0.15,     // Follow-through before returning to neutral
  damage: 7,
  chipDamage: 1,
  hitstop: 0.036,     // 36ms freeze frame on connect
  energyGainAttacker: 9,
  hitHeight: 'high',
}
```

In `src/game/combat/hitbox.ts`, `getFighterHitbox()` returns `null` outside the active window:

```ts
const isActive =
  f.stateTimer >= data.startup && f.stateTimer < data.startup + data.active;
if (!isActive) return null;
```

### 2. Combat State Machine, Input Buffering & Combo Cancels
In `src/game/combat/stateMachine.ts`, fighters transition strictly between compatible states (`idle`, `walk_forward`, `walk_back`, `run`, `jump`, `crouch`, `block`, `punch`, `light_kick`, `heavy_kick`, `special`, `hitstun`, `knockdown`, `victory`, `defeat`).

- **Input Buffering (`0.14s`)**: Pressing an attack slightly before recovery ends queues `bufferedAttack`, making chains feel responsive.
- **Normal-to-Normal Cancels**: Once a `punch` connects (`attackHasHit === true`), it can cancel cleanly into `light_kick` or `heavy_kick`; `light_kick` cancels into `heavy_kick`.
- **Normal-to-Special Cancels**: Any landed normal can cancel straight into a fighter's signature **Special Attack** when energy ≥ `specialCost`.
- **Delta Clamping**: `BattleScene.update()` clamps `dt = Math.min(rawDeltaMs / 1000, 0.05)` so switching browser tabs never teleports fighters through the floor or arena walls.

### 3. Damage Scaling, Chip Damage & Guarding
In `src/game/combat/combatResolver.ts`:

```ts
const powerMult = 0.8 + attacker.config.stats.power * 0.04;
const defenseMult = 1.15 - defender.config.stats.defense * 0.03;
// Progressive combo scaling rewards chains without allowing unfair 100% locks
const scaling = Math.max(0.55, 1 - Math.max(0, comboCount - 1) * 0.08);
return Math.max(2, Math.round(baseDamage * powerMult * defenseMult * scaling));
```

- Holding **Back** or pressing the explicit **Block** button activates guard against attacks.
- **Low kicks** bypass standing back-block unless crouching or holding the dedicated Block button.
- Blocked attacks deal minimal **chip damage** (never killing the defender — HP clamps at `1`), push the defender back, grant energy to both fighters, and trigger a blue shield spark.

### 4. AI Opponent Architecture
`FightingAIController` (`src/game/ai/aiController.ts`) never cheats — it receives fighter coordinates, distance, and state flags and emits the **exact same `InputFrame`** a human player sends:

| Difficulty | Reaction Window | Block Chance | Attack Chance | Combo Follow-Up | Special Usage |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Easy** | `0.45 – 0.85s` | `16%` | `34%` | `12%` | `12%` |
| **Normal** | `0.24 – 0.50s` | `44%` | `62%` | `46%` | `28%` |
| **Hard** | `0.12 – 0.28s` | `74%` | `82%` | `76%` | `46%` |

In **Training Mode**, the dummy bypasses decision logic to obey the selected practice behavior (`stand`, `crouch`, `block`, or `attack`).

### 5. Object Pooling for 60 FPS Performance
Both **special attack projectiles** (`ProjectileSystem`, pool size 14) and **combat particles** (`EffectsManager`, pool size 150) pre-allocate fixed arrays of slots and toggle `active = true/false` instead of allocating/garbage-collecting objects every punch or explosion.

### 6. Procedural Cel-Shaded Fighter Renderer
Instead of relying on mismatched placeholder sprites, `FighterRenderer` (`src/game/characters/fighterRenderer.ts`) draws articulated 2D martial-arts skeletons using dark ink outlines, cel-shaded torsos, animated sashes/headbands/scarves, distinct hairstyles (spiky, buzz, ponytail, mohawk, topknot, flame sweep, hood), weapons (katana, gauntlets, kunai), squash-and-stretch impact physics, hit flashes, strike smear arcs, and jump-scaled ground contact shadows.

Every portrait in `FighterPortrait.tsx` pulls directly from the exact same `FighterConfig.palette` and `visual` spec so roster portraits match in-game fighters 1:1.

### 7. Web Audio Retro Synthesizer
`ArcadeAudioEngine` (`src/game/audio/audioEngine.ts`) uses pure Web Audio API oscillators (`sawtooth`, `square`, `triangle`, `sine`) and low-pass filtered white noise buffers to produce:
- Stage-specific bassline + lead arpeggio music loops synced to each stage's `musicTempoBpm` and `musicRootHz`.
- Punch/kick impact thumps, metallic block clangs, jump sweeps, special charge roars, K.O. bass drops, and victory/defeat fanfares.
- Separate `musicGain` and `sfxGain` nodes with automatic unlock on first user gesture for mobile browser audio policies.

### 8. Versioned Save System
`src/storage/saveSystem.ts` persists settings, selected fighters/stage, Arcade clears, win/loss totals, best Survival streak, and the top 12 High Scores under `legends_of_the_arena_save_v1`. `sanitizeSaveData()` validates and clamps every field so corrupted or outdated `localStorage` data never crashes the app.

---

## Fighter Roster

| Fighter | Archetype | Origin | PWR | SPD | DEF | RNG | Special Attack | Special Type |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **Kairo** | All-Rounder | Emerald Valley | 7 | 7 | 7 | 7 | **Tidebreaker Palm** | Glowing ki energy wave |
| **Bruno** | Powerhouse | Iron Foundry | 10 | 4 | 9 | 6 | **Seismic Slam** | Ground-traveling quake wave |
| **Akira** | Speedster | Mist Ridge | 6 | 10 | 5 | 7 | **Gale Kunai Rush** | Fast spinning shuriken dash |
| **Viktor** | Grappler | Northern Ring | 9 | 5 | 9 | 6 | **Cyclone Lariat** | Heavy lunging rush strike |
| **Maya** | Striker | Harbor Heights | 7 | 9 | 6 | 8 | **Crescent Tempest** | Rising arc kick + wave |
| **Ryuzen** | Swordsman | Cloudpeak Shrine | 8 | 6 | 8 | 10 | **Sakura Vacuum Arc** | Long-range katana slash wave |
| **Blaze** | Rushdown | Metro Docks | 8 | 8 | 6 | 7 | **Solar Flare Wave** | Blazing fire projectile |
| **Shadow** | Final Boss | Eclipse Vault | 9 | 9 | 7 | 9 | **Phantom Blink** | Teleports behind opponent to strike |

---

## Controls

### Player 1 (Solo Modes & Local Versus)
| Action | Solo Mode Keys | Versus 2P Keys | Mobile Touch |
| :--- | :--- | :--- | :--- |
| Move / Jump / Crouch | `W A S D` or `Arrow Keys` | `W A S D` | Left Virtual Joystick |
| Run | Hold `Q` + Forward | Hold `Q` + Forward | — |
| Punch | `J` / `F` / `Z` | `F` / `G` | `P` Button |
| Light Kick | `K` / `G` / `X` | `H` | `K` Button |
| Heavy Kick | `L` / `H` / `C` | `T` | `HK` Button |
| Anti-Air Uppercut | `S + J` *(Down + Punch)* | `S + F` | `↓ + P` |
| Crouching Sweep | `S + L` *(Down + Heavy Kick)* | `S + T` | `↓ + HK` |
| Block | `Shift` / `I` / `Space` | `Shift` / `R` | `BLK` Button |
| Special Attack | `U` / `E` / `Enter` | `E` / `Y` | `SP` Button (glows when ready) |
| Pause | `Esc` | `Esc` | Top-right Pause icon |

### Player 2 (Local Versus Only)
| Action | Keys |
| :--- | :--- |
| Move / Jump / Crouch | `Arrow Keys` |
| Punch / Light Kick / Heavy Kick | `J` / `K` / `L` (or `Numpad 1 / 2 / 3`) |
| Block | `Right Shift` / `M` / `Numpad 0` |
| Special Attack | `U` / `Numpad 4` / `/` |

---

## Replacing Artwork or Fighter Sprites

- **Stage Backgrounds**: Replace any 16:9 image in `src/assets/images/` referenced by `src/data/stages/stages.ts`. Keep a flat horizontal fighting surface near `groundY` (`618–622` in the `1280×720` logical world).
- **Custom Sprite Sheets**: Fighters are rendered in `src/game/characters/fighterRenderer.ts`. To swap in custom sprite sheets, preload your atlases in `src/game/scenes/BootScene.ts` and bind your animation keys to each `FighterPoseState` (`idle`, `walk_forward`, `walk_back`, `run`, `jump`, `crouch`, `punch`, `light_kick`, `heavy_kick`, `block`, `hitstun`, `knockdown`, `special`, `victory`, `defeat`).

---

## Development, Testing & Build

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run Vitest unit tests (combat, hitboxes, blocking, AI, save system)
npm test

# Type-check with TypeScript
npm run lint

# Build production bundle into dist/
npm run build
```

---

## Android Build Instructions

```bash
# Install Capacitor CLI & Android platform
npm install @capacitor/cli @capacitor/android

# Build web assets & sync to native Android project
npm run build
npx cap add android
npx cap sync android
```

- **Debug APK**:
  ```bash
  cd android && ./gradlew assembleDebug
  ```
  Output: `android/app/build/outputs/apk/debug/app-debug.apk`

- **Release Build**:
  1. Run `npx cap open android` to launch Android Studio.
  2. Set `android:screenOrientation="sensorLandscape"` on `MainActivity` inside `AndroidManifest.xml`.
  3. Generate your signed bundle/APK via **Build → Generate Signed Bundle / APK**.

The packaged app runs 100% offline with zero local server required.

---

## License

Apache-2.0
