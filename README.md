<div align="center">

<a href="https://legends-of-the-arena.ai.studio/" target="_blank" rel="noopener noreferrer">
  <img src="src/assets/images/game_logo_1797708196498.jpg" alt="Legends of the Arena Logo" width="760" />
</a>

# LEGENDS OF THE ARENA

**A retro 1990s 2D arcade fighting game engineered for desktop browsers, mobile browsers, and Android.**

<p>
  <a href="https://legends-of-the-arena.ai.studio/" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/PLAY%20NOW-LEGENDS%20OF%20THE%20ARENA-F59E0B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play Legends of the Arena Live" />
  </a>
</p>

<p>
  <strong>Live Game:</strong> <a href="https://legends-of-the-arena.ai.studio/" target="_blank" rel="noopener noreferrer">https://legends-of-the-arena.ai.studio/</a>
</p>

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
  <a href="https://legends-of-the-arena.ai.studio/" target="_blank" rel="noopener noreferrer">Play Live</a> ·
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
| **1. Main Menu, Character Select & Fighter Gallery** | Refreshed menu featuring **Gallery (`8/8`)**, **Replays (`2`)**, **Jukebox**, and **`N Super Dash`** hint; **4-angle turnaround sprite sheets** & live animated **Victory Pose** stage | `MainMenuScreen.tsx`, `GalleryScreen.tsx`, `gallerySpriteRenderer.ts` |
| **2. Match Replay Theater & Slow-Mo Scrubber** | **Kairo vs. Blaze** replay scrubbed to frame `63/108` at **`0.5×` speed**, showcasing pulsing **`RAGE`** aura, **`SUPER DASH CHASE!`** streak, and synced HP/SP/GRD bars | `ReplayTheaterScreen.tsx`, `replayRecorder.ts` |
| **3. Live Battle — Corner Props & Super Dash Chase** | **Kairo vs. Blaze** on Waterfall Forest with **destructible wooden corner barrels**, live **`CHASE!`** Super Dash homings, **`EX READY`** gauge, and updated Input History Ribbon | `BattleScene.ts`, `stageProps.ts`, `stateMachine.ts`, `fighterRenderer.ts` |
| **4. Updated Move List** | In-game Move List featuring **Super Dash (`N`)**, **Air Combat & Air Block**, **Rage Boost (`≤ 25% HP`)**, **Corner Hazards**, **EX Specials (`50 SP`)**, and **Super Finishers (`100 SP`)** | `MoveListPanel.tsx`, `combatResolver.ts` |

> *Note on headless recording speed:* The captured GIF/MP4 walkthrough was rendered in headless Chromium under software WebGL (SwiftShader) and assembled at crisp 10 FPS arcade pacing (`960×540` H.264 MP4 + `760×428` palette-optimized GIF).

---

## Screenshots

| Main Menu (Gallery, Replays & Super Dash) | Character Select (Mirror Match ALT Palette) |
| :---: | :---: |
| <img src="docs/media/01_main_menu.png" alt="Main Menu with Gallery, Replays, Tournament, Combo Trials, and Super Dash control hint" width="100%" /> | <img src="docs/media/02_character_select.png" alt="Character Select Screen with fighter roster and palettes" width="100%" /> |
| **Match Replay Theater (Slow-Mo Scrubber & Rage Aura)** | **Super Dash Chase & Destructible Corner Props** |
| <img src="docs/media/17_replay_theater.png" alt="Match Replay Theater playing Kairo vs Blaze at 0.5x speed with Rage Boost and Super Dash Chase" width="100%" /> | <img src="docs/media/14_battle_super_dash.png" alt="Kairo launching a live Super Dash Chase toward Blaze on Waterfall Forest with corner barrels" width="100%" /> |
| **Fighter Gallery — Turnaround Sprite Sheet** | **Fighter Gallery — Animated Victory Pose** |
| <img src="docs/media/15_gallery_turnaround.png" alt="Fighter Gallery 4-angle orthographic turnaround sheet and combat keyframes for Kairo" width="100%" /> | <img src="docs/media/16_gallery_victory_pose.png" alt="Fighter Gallery live animated victory pose stage for Kairo" width="100%" /> |
| **Live Battle — Waterfall Forest (Corner Props)** | **Updated Move List (Super Dash, Air Combat, Rage)** |
| <img src="docs/media/04_battle_waterfall.png" alt="Kairo vs Blaze Round 1 in Waterfall Forest with destructible corner barrel props" width="100%" /> | <img src="docs/media/08_move_list.png" alt="In-game fighter move list panel with Super Dash, Air Combat, Rage Boost, Corner Hazards, EX Special, and Super Finisher" width="100%" /> |
| **8-Fighter Tournament Bracket** | **Guided Combo Trials (24 Trials)** |
| <img src="docs/media/10_tournament_bracket.png" alt="8-fighter single-elimination Tournament Bracket screen" width="100%" /> | <img src="docs/media/11_combo_trials.png" alt="Guided Combo Trials selector showing Kairo's trials" width="100%" /> |
| **Live Combo Trial & Step Checklist** | **Settings (Announcer Toggle & Custom P1 Keys)** |
| <img src="docs/media/12_combo_trial_battle.png" alt="Kairo vs Akira Combo Trial EX Dragon Surge with live checklist" width="100%" /> | <img src="docs/media/06_settings.png" alt="Settings screen with Arcade Announcer toggle and Custom P1 Key Bindings" width="100%" /> |
| **High Scores & Achievements Grid** | **Pre-Fight Versus Card & Rival Banter** |
| <img src="docs/media/13_achievements.png" alt="High Scores stats and unlockable Achievements trophy grid" width="100%" /> | <img src="docs/media/09_versus_card.png" alt="Blaze vs Akira pre-fight Versus Card with rival banter" width="100%" /> |
| **Stage Select (5 Arenas)** | **Super Finisher & Input History Ribbon (Training)** |
| <img src="docs/media/03_stage_select.png" alt="Stage Select Screen" width="100%" /> | <img src="docs/media/07_training_hitboxes.png" alt="Kairo performing Oceanic Dragon Burst Super with live Input History Ribbon" width="100%" /> |

---

## Stage Gallery

Every arena pairs a hand-painted 16:9 fighting background with a live Phaser atmospheric animation layer (`src/game/stages/stageDecorator.ts`) and its own procedural synth soundtrack tempo and musical root.

| Preview | Stage | Ground Y | Tempo / Key / Style | Live Atmospheric FX |
| :---: | :--- | :---: | :---: | :--- |
| <img src="src/assets/images/stage_waterfall_forest_1797699660603.jpg" width="180" alt="Waterfall Forest" /> | **Waterfall Forest** — *Wooden Bridge* | `618` | `126 BPM` · `D3` Pentatonic | Cascading water streaks & shimmering river mist |
| <img src="src/assets/images/stage_ancient_temple_1797699659767.jpg" width="180" alt="Ancient Temple" /> | **Ancient Temple** — *Courtyard of Embers* | `622` | `118 BPM` · `C3` Phrygian Taiko | Flickering brazier glow & rising ember particles |
| <img src="src/assets/images/stage_city_rooftop_1797699659700.jpg" width="180" alt="City Rooftop" /> | **City Rooftop** — *Midnight Overlook* | `618` | `136 BPM` · `E3` Synth-Rock | Drifting twinkling skyline light motes |
| <img src="src/assets/images/stage_mountain_dojo_1797699661075.jpg" width="180" alt="Mountain Dojo" /> | **Mountain Dojo** — *Blossom Veranda* | `622` | `112 BPM` · `G3` Shamisen Riff | Wind-blown swaying pink cherry blossom petals |
| <img src="src/assets/images/stage_underground_arena_1797699661649.jpg" width="180" alt="Underground Arena" /> | **Underground Arena** — *Iron Pit* | `620` | `140 BPM` · `A2` Industrial | Pulsing overhead spotlight shaft & floating dust |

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
│   ├── achievements.ts            # 10 unlockable combat & progression achievements
│   ├── comboTrials.ts             # 24 guided Combo Trials (3 per fighter: Easy / Medium / Hard)
│   ├── characters/
│   │   ├── roster.ts              # 8-fighter stats, Default/Alt/Master palettes, super names, arcade ladder
│   │   ├── lore.ts                # Expanded fighter biographies, styles, measurements & victory pose notes
│   │   ├── quotes.ts              # Victory quotes, rival banter & pre-fight intro lines
│   │   └── endings.ts             # Arcade Champion epilogue endings for all 8 fighters
│   └── stages/stages.ts           # 5-stage artwork paths, groundY, audio tempo/pitch
├── game/
│   ├── types.ts                   # Shared TypeScript interfaces & unions
│   ├── config/constants.ts        # Logical resolution (1280×720), gravity, EX/parry/guard/counter/wall constants, frame data
│   ├── combat/
│   │   ├── stateMachine.ts        # Movement, dashes, Super Dash chase, air combat/block, Rage Boost, parry, guard regen, wall bounce, cancels
│   │   ├── hitbox.ts              # Dynamic hurtbox/hitbox geometry (full airborne juggle hurtbox) & AABB test
│   │   ├── frameData.ts           # 60 FPS Training frame advantage calculator & custom palette/Gallery unlock evaluators
│   │   ├── replayRecorder.ts      # Compact 15 Hz match replay recorder, builder & storage sanitizer (up to 6 saved replays)
│   │   └── combatResolver.ts      # Parry, Guard Crush, Rage 1.2× dmg, counter-hit 1.25×, air juggles, damage scaling, chip dmg, pushboxes
│   ├── tournament/bracket.ts      # 8-fighter single-elimination Tournament Bracket engine & CPU simulation
│   ├── ai/aiController.ts         # Easy / Normal / Hard AI outputting identical InputFrame
│   ├── input/
│   │   ├── inputManager.ts        # Customizable P1/P2 keyboard bindings (incl. Super Dash), multi-touch virtual store, edge merging
│   │   └── gamepadManager.ts      # Web Gamepad API adapter (Xbox / PlayStation / Fightsticks)
│   ├── characters/
│   │   ├── fighterRenderer.ts     # Articulated cel-shaded rig (Rage aura, Super Dash speed cone, jump-in tuck, gold EX afterimages)
│   │   ├── gallerySpriteRenderer.ts # 4-angle turnaround sprite sheet & animated victory pose Canvas 2D renderer
│   │   └── projectileSystem.ts    # Object-pooled special, EX & super finisher projectiles
│   ├── effects/effectsManager.ts  # Pooled hit sparks, dust puffs, screen flash, callouts
│   ├── stages/
│   │   ├── stageDecorator.ts      # Per-stage live atmospheric particle/lighting layer
│   │   └── stageProps.ts          # Destructible corner props (barrels, braziers, crates, vases, drums) & corner hazard debris
│   ├── audio/
│   │   ├── audioEngine.ts         # Procedural stage music, Jukebox track metadata, ambiance beds, Super Dash/Rage/Prop SFX
│   │   └── announcer.ts           # Web Speech arcade announcer (Round, Fight, K.O., Parry, EX, Super, Trial Clear)
│   ├── scenes/
│   │   ├── BootScene.ts           # Preloads all 5 stage textures into Phaser cache
│   │   └── BattleScene.ts         # 60 FPS loop, corner hazards, replay sampling, Versus intro, Combo Trials, dummy recorder, slow-mo K.O.
│   └── systems/gameController.ts  # Clean React <-> Phaser bridge (isolated canvas host)
├── platform/mobile/capacitor.ts   # Native detection, landscape fullscreen, back button
├── storage/saveSystem.ts          # Versioned localStorage save, replays, achievements, custom palettes, Gallery dossiers, Jukebox & custom keys
└── ui/
    ├── components/                # ArcadeLogo, FighterPortrait, BattleHud (HP/SP/GRD/RAGE/Frame Data/Trial checklist), VersusCardOverlay, MoveListPanel, VirtualControls, CrtOverlay
    └── screens/                   # Loading, MainMenu, CharacterSelect, StageSelect, TournamentBracket, ComboTrials, Gallery, ReplayTheater, MusicJukebox, ArcadeEndingModal, Pause, Result, Settings, HighScores
docs/media/                        # Captured screenshots, gameplay GIF & MP4 walkthrough
tests/unit/combat.test.ts          # 35 Vitest unit tests (air combat, super dash, rage, props, replays, gallery, frame data, palettes, jukebox, combat, save)
```

### Data Flow Diagram

```text
  [ KeyboardInputManager ] ──┐
  [ VirtualTouchInputStore ] ┼──► mergeInputs() ──► InputFrame
  [ GamepadInputManager ]  ──┤                          │
  [ FightingAIController ] ──┘                          ▼
                                            stepFighterState(dt)   ◄── delta clamped (≤ 0.05s)
                                                        │
                                ┌───────────────────────┴────────────────────────┐
                                ▼                                                ▼
                  resolvePushboxSeparation()                       resolveMeleeExchange()
                  + Wall Bounce / Juggles                          + ProjectileSystem.update()
                                │                                                │
                                ▼                                                ▼
                        FighterRenderer.render()                     applyHitToDefender()
                        + StageDecorator.update()                    ├─ Parry / Counter-Hit / Juggle
                        + EffectsManager.update()                    ├─ Hitstop & Slow-Mo K.O. zoom
                                │                                    ├─ Web Audio weapon/super SFX
                                ▼                                    └─ Combo, SP & input history
                  Throttled HudSnapshot (25 Hz) ──► React <BattleHud /> / <VersusCardOverlay />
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

### 2. Combat State Machine, Parries, Counter-Hits, Wall Bounces & Super Finishers
In `src/game/combat/stateMachine.ts` and `src/game/combat/combatResolver.ts`, fighters transition strictly between compatible states (`idle`, `walk_forward`, `walk_back`, `run`, `dash_forward`, `dash_back`, `jump`, `crouch`, `block`, `punch`, `light_kick`, `heavy_kick`, `uppercut`, `sweep`, `throw`, `special`, `super`, `hitstun`, `knockdown`, `victory`, `defeat`).

- **Input Buffering (`0.14s`)**: Pressing an attack slightly before recovery ends queues `bufferedAttack`, making chains feel responsive.
- **Double-Tap Forward Dash & Backdash**: Tapping left/right twice within `0.24s` launches a high-speed dash that spawns tinted **afterimage silhouettes**. Backdashes grant `0.13s` of invulnerability to dodge sweeps, throws, and projectiles; dashes cancel into attacks or jumps after `0.05s`.
- **Throws & Grabs (`O` / `V` or `P + K`)**: Close-range unblockable toss (`16 dmg`, high knockback) that breaks both standing and explicit guard. Throws whiff cleanly against airborne foes and trigger a symmetric `CLASH!` break when both fighters grab simultaneously.
- **Just-Frame Parry (`0.14s` window)**: Tapping **Block** or **Back** right before a non-throw hit connects triggers a `PARRY! +18 SP` deflection — zero chip damage, instant defender recovery, golden flash/chime, and `0.24s` stun on the attacker for a huge punish window.
- **Counter-Hit Bonus**: Catching an opponent during attack startup or active frames triggers a red `COUNTER!` callout with **`1.25×` damage**, extra hitstop (`+32ms`), extra hitstun (`+0.12s`), and a `+200` score bonus.
- **Wall Bounce & Air Juggle Combos**: Heavy strikes launching an airborne opponent fast into an arena corner (`|vx| ≥ 260`) trigger a dramatic **`WALL!`** bounce (capped once per combo to prevent corner infinites) with screen shake and a deep impact thud. Airborne hit/knockdown fighters keep a full hurtbox so follow-up strikes cleanly pop them upward for **air juggles**!
- **EX Specials (`→ + U` / `50 SP`)**: Pressing **Forward + Special** with at least `50 SP` triggers an enhanced **EX Special** — faster `0.11s` startup, `29` base dmg (`7` chip), `36` guard damage, `0.14s` invulnerability, brighter **golden projectiles** (`1.28×` speed & radius), boosted lunge momentum, and golden afterimage trails. The SP meter switches to **`EX READY`** at `≥ 50 SP`.
- **Max-Meter Super Finishers (`100 SP`)**: Pressing `B` (or `S + U`, touch `MAX`, gamepad `LT / RT`) at full meter freezes the arena behind a dark cinematic backdrop, grants `0.28s` startup invulnerability, and unleashes each fighter's signature **Super Finisher** (`38` base dmg, oversized gold projectile/rush).
- **Slow-Motion K.O. & Camera Punch-In**: Round-ending K.O.s trigger `1.05s` of time-dilation (`0.24×` simulation speed) paired with a smooth viewport-clamped `1.24×` camera zoom and bass-drop audio.
- **Jump-In Air Attacks & Air Blocking**: Airborne strikes tuck the fighter's leg visually and act as **overhead jump-ins** that beat crouching-only back-block. Defenders mid-air can hold **Back** or **Block** to **Air Block** non-low attacks safely.
- **Super Dash Homing Chase (`N` / `Run + HK` / `15 SP`)**: Launches a high-speed cyan/gold homing chase toward airborne or retreating opponents under reduced gravity (`0.18×`). Cancel straight out of Super Dash into air normals or **Air Specials** (which briefly hover-stall for juicy aerial extensions).
- **Destructible Arena Props & Corner Hazards (`src/game/stages/stageProps.ts`)**: Every arena spawns two destructible corner props (*barrels, braziers, crates, vases, or drums*, `2 HP` each). Shattering a prop awards bonus SP and erupts flying debris; **wall-bouncing an opponent into an intact corner prop** triggers a **`HAZARD!`** bonus (`+8 dmg`, `+12 SP`, `+300` score).
- **Comeback Rage Boost (`≤ 25% HP`)**: Dropping to 25% HP or lower ignites a pulsing crimson **Rage** aura and HUD badge, boosting attack damage by **`1.2×`** and passive SP regeneration by **`1.8×`** for dramatic turnarounds.
- **Normal-to-Normal, Special, EX & Super Cancels**: `punch` cancels into `light_kick`, `heavy_kick`, `uppercut`, or `sweep`; `light_kick` cancels into `heavy_kick`, `uppercut`, or `sweep`. Any landed normal cancels straight into a **Special Attack**, **EX Special**, or **Super Finisher** when meter allows.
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

- Holding **Back** or pressing the explicit **Block** button activates guard against attacks (tapping right before impact triggers a **Just-Frame Parry**).
- **Low kicks & Crouching Sweeps** bypass standing back-block unless crouching or holding the dedicated Block button.
- **Throws** break all guards (standing, crouching, explicit Block, and Parry) — counter them by jumping, backdashing, or clashing.
- Blocked attacks deal minimal **chip damage** (never killing the defender — HP clamps at `1`), drain the defender's **Guard Meter (`GRD`)**, push the defender back, grant energy to both fighters, and trigger a blue shield spark.
- **Guard Meter & Guard Crush (`100 GRD`)**: Shown directly beneath both fighters' SP gauges (`BattleHud.tsx`). Blocking drains guard based on attack weight while neutral movement/idle steadily regenerates it; landing a **Just-Frame Parry** restores **`+20 GRD`**. When `GRD` hits `0`, the defender suffers a **`GUARD CRUSH!`** (`1.35s` wide-open stun, shattering audio/flash FX, `+350` bonus points, and full guard reset afterward).

### 4. AI Opponent Architecture, Live Frame Advantage Bar & Dummy Record / Playback
`FightingAIController` (`src/game/ai/aiController.ts`) never cheats — it receives fighter coordinates, distance, and state flags and emits the **exact same `InputFrame`** a human player sends, including occasional **throw attempts** against blocking opponents on Normal and Hard:

| Difficulty | Reaction Window | Block Chance | Attack Chance | Combo Follow-Up | Special Usage |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Easy** | `0.45 – 0.85s` | `16%` | `34%` | `12%` | `12%` |
| **Normal** | `0.24 – 0.50s` | `44%` | `62%` | `46%` | `28%` |
| **Hard** | `0.12 – 0.28s` | `74%` | `82%` | `76%` | `46%` |

In **Training Mode**, you get a full fighting-game lab:
- **Live Frame Data & Advantage Bar (`src/game/combat/frameData.ts`)**: Displays 60 FPS **Startup / Active / Recovery** frame counts, a proportional segmented timeline bar, Counter-Hit (`CH`) and Guard (`BLK`) badges, and color-coded frame advantage (`+F` safe/plus in emerald, `-F` punishable in rose, `KD` for knockdowns).
- **Dummy Record & Playback (`F2` / `F3`)**: Click **Rec (`F2`)** to temporarily pilot the training dummy (up to 10 seconds / 600 frames) to record blockstrings, sweeps, or specials, then toggle **Play (`F3`)** to loop your recording while practicing parries and punishes.
- **Input History Ribbon & Practice Modes**: Choose `stand`, `crouch`, `block`, or `attack` behaviors with rapid SP regen and a live **Input History Ribbon** (`→`, `↓ P`, `GRB`, `SP`, `MAX`).

### 5. Pre-Fight Versus Card & Victory Banter
`src/data/characters/quotes.ts` powers both the skippable pre-fight **Versus Card** (`VersusCardOverlay.tsx`) before Arcade/Versus/Survival matches and character-specific **Victory Quotes** on the Result screen — including unique rival banter pairs and mirror-match lines for all 8 fighters.

### 6. Object Pooling for 60 FPS Performance
Both **special/super projectiles** (`ProjectileSystem`, pool size 14) and **combat particles** (`EffectsManager`, pool size 150) pre-allocate fixed arrays of slots and toggle `active = true/false` instead of allocating/garbage-collecting objects every punch or explosion.

### 7. Procedural Cel-Shaded Fighter Renderer & Unlockable Custom Palettes
Instead of relying on mismatched placeholder sprites, `FighterRenderer` (`src/game/characters/fighterRenderer.ts`) draws articulated 2D martial-arts rigs using sculpted tapered limbs, cel shadows, specular rim highlights, dark ink outlines, animated dual-segment sashes/headbands/scarves, distinct hairstyles, armor pauldrons, weapons (katana, gauntlets, kunai), squash-and-stretch impact physics, hit flashes, dash/special/super afterimages, strike smear arcs, and jump-scaled contact shadows.

Every fighter supports **three distinct colorways** selectable directly on `CharacterSelectScreen`:
- **Classic Default** (`fighter.palette`) and **Rival Alt** (`FIGHTER_ALT_PALETTES`, also auto-assigned in mirror matches).
- **Unlockable Master Custom Palette** (`FIGHTER_CUSTOM_PALETTES` — e.g., *Golden Dragon Champion*, *Neon Phantom Shinobi*, *Celestial Eclipse*), unlocked permanently for each fighter when you win a match with them or clear all 3 of their Combo Trials.

### 8. Web Audio Retro Synthesizer, Arcade Jukebox & Web Speech Announcer
`ArcadeAudioEngine` (`src/game/audio/audioEngine.ts`) uses pure Web Audio API oscillators (`sawtooth`, `square`, `triangle`, `sine`) and filtered white/brown noise buffers to produce:
- **5 unique stage compositions** (`STAGE_TRACKS`) plus **subtle per-stage filtered ambient sound beds** (waterfall rush, temple rumble, rooftop breeze, dojo wind, underground pit hum).
- **Arcade Music Jukebox (`MusicJukeboxScreen.tsx`)**: Access from the Main Menu to audition all 5 soundtracks with a live **16-step synthesizer visualizer**, adjust music volume, and optionally **Pin for Battles** (`jukeboxTrackOverride`) to override stage BGM globally.
- **Weapon-specific swing SFX** (`katana` steel slice, `kunai` zip, `gauntlets` heavy thud) plus dedicated SFX for **parries**, **counter-hits**, **wall bounces**, dashes, throws/slams, **EX Specials**, **Super Finishers**, **Slow-Mo K.O. bass drops**, and victory/defeat fanfares.
- Separate `musicGain`, `ambientGain`, and `sfxGain` nodes with automatic unlock on first user gesture for mobile browser audio policies.

`arcadeAnnouncer` (`src/game/audio/announcer.ts`) wraps the browser **Web Speech API** (`speechSynthesis`) with priority queuing, cooldown rate-limiting, and safe headless fallback to shout **`Round 1/2/Final`**, **`Fight!`**, **`K.O.`**, **`Perfect!`**, **`Time Over`**, winner callouts, and combat exclamations (**`Parry!`**, **`Counter!`**, **`Guard Crush!`**, **`EX!`**, **`Super!`**, **`Trial Clear!`**). Toggle it anytime under **Settings → Arcade Announcer (Voice)**.

### 9. Guided Combo Trials, Tournament Bracket, Arcade Endings, Achievements & Versioned Save System
- **Guided Combo Trials (`src/data/comboTrials.ts`, `ComboTrialsScreen.tsx`)**: **24 curated trials** (3 escalating challenges — *Easy*, *Medium*, *Hard* — for every fighter) covering links, uppercut/sweep cancels, **EX Specials**, and **Super Finishers**. A live step checklist tracks clean unblocked hits in real time, resets automatically on combo drop, refills HP/SP infinitely, and provides quick `Prev`, `Next Trial`, `Trials`, `Reset`, and `Moves` controls.
- **8-Fighter Single-Elimination Tournament (`src/game/tournament/bracket.ts`, `TournamentBracketScreen.tsx`)**: Play through Quarterfinals, Semifinals, and Grand Final while CPU-vs-CPU bouts automatically resolve around the bracket (and simulate a CPU champion if you're eliminated).
- **Arcade Ending Epilogues (`src/data/characters/endings.ts`, `ArcadeEndingModal.tsx`)**: Clearing the full Arcade ladder unlocks a unique story ending modal for each of the 8 fighters.
- **Unlockable Achievements (`src/data/achievements.ts`, `HighScoresScreen.tsx`)**: 10 Bronze/Silver/Gold trophies (*First Blood*, *Combo Artist*, *Parry Master*, *Guard Shatter*, *Wall Breaker*, *Superstar*, *Untouchable*, *Iron Will*, *Arcade Champion*, and *Arena Sovereign*) with live unlock toast notifications and a trophy grid in the High Scores screen.
- **Unlockable Fighter Gallery (`src/data/characters/lore.ts`, `gallerySpriteRenderer.ts`, `GalleryScreen.tsx`)**: Accessible directly from the Main Menu (`Gallery (X/8)`). Kairo starts unlocked, and each remaining fighter's dossier unlocks automatically when you win a match with them, defeat them in combat, or clear one of their Combo Trials. Each unlocked exhibit offers:
  - **Turnaround Sprite Sheets**: 4 orthographic angles (`Front`, `3/4 Right`, `Back`, `3/4 Left`) + 6 keyframe combat poses (`Idle`, `Strike`, `Kick`, `Anti-Air`, `Special`, `Victory`) with blueprint grid toggle, palette switcher, and PNG export.
  - **Live Animated Victory Poses**: 60 FPS interactive pose stage with fighter-specific victory animations, `0.5×` slow-motion toggle, mirror flip, frame inspection, and victory fanfare audio preview.
  - **Lore & Bio Dossiers**: Full character biographies, fighting styles, measurements, rival quotes, and Arcade Champion epilogues.
- **Match Replay Saver & Theater (`src/game/combat/replayRecorder.ts`, `ReplayTheaterScreen.tsx`)**: Non-practice matches are sampled compactly at `~15 Hz` (up to `900` frames). Click **`SAVE REPLAY`** on the Result screen to keep up to **6** matches locally under `savedReplays`. Open **Replays (`X/6`)** from the Main Menu to review matches over the full stage backdrop with **Play/Pause (`Space`)**, **`-1`/`+1` frame stepping (`←`/`→`)**, **`0.25×` / `0.5×` / `1×` / `2×` speed pills**, a live timeline scrubber, synced HP/SP/GRD/RAGE bars, Super Dash streaks, and Rage auras.
- **Versioned Save System (`src/storage/saveSystem.ts`)**: Persists settings (including `announcerEnabled` & `jukeboxTrackOverride`), **custom P1 keyboard bindings**, **unlocked & selected fighter palettes**, **unlocked Gallery dossiers**, **saved match replays (up to 6)**, **completed Combo Trial IDs**, selected fighters/stage, Arcade & Tournament victories, unlocked achievements, win/loss totals, best Survival streak, and the top 12 High Scores under `legends_of_the_arena_save_v1`. `sanitizeSaveData()` validates and clamps every field so corrupted or outdated `localStorage` data never crashes the app.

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
> *Tip: You can remap Player 1's keyboard bindings anytime under **Settings → Custom P1 Key Bindings** (click any slot and press a key; `Esc` cancels, **Reset Defaults** restores arcade presets).*

| Action | Solo Mode Keys | Versus 2P Keys | Mobile Touch |
| :--- | :--- | :--- | :--- |
| Move / Jump / Crouch | `W A S D` or `Arrow Keys` | `W A S D` | Left Virtual Joystick |
| Forward Dash / Backdash | Double-tap `A A` / `D D` | Double-tap `A A` / `D D` | Double-tap Joystick |
| Run | Hold `Q` + Forward | Hold `Q` + Forward | — |
| Punch | `J` / `F` / `Z` | `F` / `G` | `P` Button |
| Light Kick | `K` / `G` / `X` | `H` | `K` Button |
| Heavy Kick | `L` / `H` / `C` | `T` | `HK` Button |
| Anti-Air Uppercut | `S + J` *(Down + Punch)* | `S + F` | `↓ + P` |
| Crouching Sweep | `S + L` *(Down + Heavy Kick)* | `S + T` | `↓ + HK` |
| Throw / Grab *(breaks guard)* | `O` / `V` *(or `P + K`)* | `V` *(or `F + H`)* | `GRB` Button |
| Block / Just-Frame Parry | `Shift` / `I` / `Space` *(tap right before hit)* | `Shift` / `R` | `BLK` Button |
| Special Attack | `U` / `E` / `Enter` | `E` / `Y` | `SP` Button (glows when ready) |
| EX Special *(50 SP)* | `→ + U` *(Forward + Special)* | `→ + E` | `→ + SP` (`EX READY` at 50 SP) |
| Super Finisher *(100 SP)* | `B` *(or `S + U`)* | `B` *(or `S + E`)* | `MAX` Button (gold at 100 SP) |
| Super Dash Chase *(15 SP)* | `N` *(or Run + HK)* | `N` *(or Run + HK)* | — |
| Pause | `Esc` | `Esc` | Top-right Pause icon |

### Player 2 (Local Versus Only)
| Action | Keys |
| :--- | :--- |
| Move / Jump / Crouch | `Arrow Keys` |
| Forward Dash / Backdash | Double-tap `← ←` / `→ →` |
| Punch / Light Kick / Heavy Kick | `J` / `K` / `L` (or `Numpad 1 / 2 / 3`) |
| Throw / Grab *(breaks guard)* | `P` / `Numpad 5` *(or `J + K`)* |
| Block / Just-Frame Parry | `Right Shift` / `M` / `Numpad 0` |
| Special Attack | `U` / `Numpad 4` / `/` |
| Super Finisher *(100 SP)* | `Numpad 6` / `]` |
| Super Dash Chase *(15 SP)* | `[` / `Numpad 7` |

### Gamepad / Fightstick (Web Gamepad API)
| Action | Standard Controller Mapping |
| :--- | :--- |
| Move / Jump / Crouch | `D-Pad` or `Left Analog Stick` |
| Punch / Light Kick / Heavy Kick | `X` / `A` / `B` |
| Special Attack | `Y` |
| Block / Just-Frame Parry | `LB` *(tap right before impact to parry)* |
| Throw / Grab | `RB` |
| Super Finisher *(100 SP)* | `LT` or `RT` |
| Pause | `Start / Options` |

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

# Run Vitest unit tests (35 tests: air combat, super dash, rage boost, props, replays, gallery, lore, frame data, custom palettes, jukebox, EX specials, combo trials, announcer, combat, save system)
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
