# Graph Report - French_Fried  (2026-12-23)

## Corpus Check
- 59 files · ~319,706 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .ico 1, .csv 1)

## Summary
- 755 nodes · 2338 edges · 20 communities
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b0af230b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- f
- fryerScreen.js
- steam-screenshots.mjs
- main.js
- Music & Sound
- Build & Steam Art Scripts
- Web Deploy Workflow
- steps
- Desktop Build Workflow
- Desktop Packaging Config
- Dev Dependencies
- npm Scripts
- Package Info & Steam
- Electron Desktop Shell
- Lint Setup
- Prettier Settings
- battleView.js
- fries.js
- game.test.mjs
- labScreen.js

## God Nodes (most connected - your core abstractions)
1. `$$` - 57 edges
2. `f()` - 51 edges
3. `icon()` - 39 edges
4. `shade()` - 39 edges
5. `cel()` - 38 edges
6. `makeRng()` - 36 edges
7. `esc()` - 34 edges
8. `sfx()` - 33 edges
9. `renderLab()` - 33 edges
10. `../src/data/recipes.js?again` - 32 edges

## Surprising Connections (you probably didn't know these)
- `showcaseSave()` --calls--> `newFry()`  [EXTRACTED]
  scripts/steam-screenshots.mjs → src/game/lab/breeding.js
- `showcaseSave()` --calls--> `makeRng()`  [EXTRACTED]
  scripts/steam-screenshots.mjs → src/game/rng.js
- `showcaseSave()` --calls--> `defaultState()`  [EXTRACTED]
  scripts/steam-screenshots.mjs → src/game/state.js
- `found()` --calls--> `discoveredCount()`  [EXTRACTED]
  src/game/achievements.js → src/game/state.js
- `art()` --calls--> `renderFryGuy()`  [EXTRACTED]
  src/art/achievementIcons.js → src/art/fryguy.js

## Import Cycles
- 2-file cycle: `src/ui/cosmos.js -> src/ui/labScreen.js -> src/ui/cosmos.js`
- 3-file cycle: `src/ui/cosmos.js -> src/ui/worldsScreen.js -> src/ui/labScreen.js -> src/ui/cosmos.js`
- 3-file cycle: `src/ui/cosmos.js -> src/ui/worldsScreen.js -> src/ui/fryerScreen.js -> src/ui/cosmos.js`
- 4-file cycle: `src/ui/cosmos.js -> src/ui/worldsScreen.js -> src/ui/fryerScreen.js -> src/ui/labScreen.js -> src/ui/cosmos.js`

## Communities (20 total, 0 thin omitted)

### Community 0 - "f"
Cohesion: 0.05
Nodes (121): arena(), arenaScene(), awningSvg(), boards(), crowd(), drawn, lin(), pool() (+113 more)

### Community 1 - "fryerScreen.js"
Cohesion: 0.10
Nodes (39): WORLD_ARENAS, LAB_TRAITS, TRAITS, acceptLetter(), ALL_LEAGUES, canEnter(), champPrize(), currentMatch() (+31 more)

### Community 2 - "steam-screenshots.mjs"
Cohesion: 0.06
Nodes (37): chef, { chromium }, clear, fight, out, root, save, tap() (+29 more)

### Community 3 - "main.js"
Cohesion: 0.06
Nodes (120): showcaseSave(), backdrop(), boatSilhouette(), icon(), planet(), configureAudio(), SFX, sfx() (+112 more)

### Community 4 - "Music & Sound"
Cohesion: 0.10
Nodes (47): ensure(), noise(), PIECES, setMusicScene(), settings, tone(), unlockAudio(), unmuteIOS() (+39 more)

### Community 5 - "Build & Steam Art Scripts"
Cohesion: 0.05
Nodes (23): esbuild@0.24.2, esbuild, fontCss(), fonts, fragment, r(), root, script (+15 more)

### Community 6 - "Web Deploy Workflow"
Cohesion: 0.05
Nodes (39): env, outputs, runs-on, steps, concurrency, cancel-in-progress, group, environment (+31 more)

### Community 7 - "steps"
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, GRAPHIFY_BACKEND, GRAPHIFY_FORCE, runs-on, steps, jobs (+15 more)

### Community 8 - "Desktop Build Workflow"
Cohesion: 0.08
Nodes (23): CSC_IDENTITY_AUTO_DISCOVERY, jobs, package, os, name, on, push, workflow_dispatch (+15 more)

### Community 9 - "Desktop Packaging Config"
Cohesion: 0.11
Nodes (18): build, appId, asarUnpack, directories, files, linux, mac, productName (+10 more)

### Community 10 - "Dev Dependencies"
Cohesion: 0.13
Nodes (15): devDependencies, electron-builder@25.1.8, eslint@9.14.0, @fontsource/barlow@5.3.1, @fontsource/barlow-condensed@5.3.1, @fontsource/shrikhand@5.3.1, http-server@14.1.1, prettier@3.4.2 (+7 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dist, dist:linux, dist:mac, dist:win, electron (+7 more)

### Community 12 - "Package Info & Steam"
Cohesion: 0.17
Nodes (12): author, description, license, main, name, optionalDependencies, steamworks.js@0.4.0, private (+4 more)

### Community 13 - "Electron Desktop Shell"
Cohesion: 0.17
Nodes (6): { app, BrowserWindow, ipcMain, Menu }, fs, path, { contextBridge, ipcRenderer }, electron@33.4.11, electron

### Community 14 - "Lint Setup"
Cohesion: 0.40
Nodes (4): @eslint/js@9.14.0, globals@15.12.0, @eslint/js, globals

### Community 15 - "Prettier Settings"
Cohesion: 0.50
Nodes (3): printWidth, singleQuote, trailingComma

### Community 16 - "battleView.js"
Cohesion: 0.24
Nodes (15): traitBadges(), worldScene(), computeStats(), power(), animateBattle(), floater(), hpBar(), jolt() (+7 more)

### Community 17 - "fries.js"
Cohesion: 0.08
Nodes (34): out, root, achievementIcon(), art(), CATEGORY, place(), SYMBOLS, thing() (+26 more)

### Community 18 - "game.test.mjs"
Cohesion: 0.13
Nodes (33): SPECIES_LABEL, SPECIES_STRENGTH, SPECIES_TRAINING, SPECIES_TRAITS, TRAINING_COST_MULT, breed(), BREED_COST, busy() (+25 more)

### Community 19 - "labScreen.js"
Cohesion: 0.13
Nodes (31): CREATURE_MAP, EXPLORE_COST, GROW_DNA_COST, GROW_DNA_SAMPLES, MAX_DNA_SPLICES, RARITY, SPLICE_COST, TRAVEL_WORLDS (+23 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esbuild` connect `Build & Steam Art Scripts` to `Package Info & Steam`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Should `f` be split into smaller, more focused modules?**
  _Cohesion score 0.054823039555863984 - nodes in this community are weakly interconnected._
- **Why does `makeRng()` connect `f` to `fryerScreen.js`, `steam-screenshots.mjs`, `main.js`, `fries.js`, `game.test.mjs`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `fryerScreen.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1048780487804878 - nodes in this community are weakly interconnected._
- **Why does `build` connect `Desktop Packaging Config` to `Package Info & Steam`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `steam-screenshots.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05649350649350649 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05717054263565891 - nodes in this community are weakly interconnected._