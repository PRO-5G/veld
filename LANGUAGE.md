# Veld 0.4 — language reference

For new 3D arena games, read **ARENA.md**. For 2D simulation see below; for legacy 3D/board see BOARD.md; for custom events see LEGACY.md. All old headers still supported. The new arena currently has its own strict declarative grammar without scripts.

# Veld 0.3 — quick reference

AI-first declarative game language. Node.js 18+; no npm packages. Standalone HTML output. Do not read engine internals unless debugging the engine itself. Use only documented commands. Default to high-level declarations; use `script` only for unique behavior.

## Start and build

First non-comment line: `veld 0.3`. Second: `game "Title"`. Each directive occupies one line. `//` comments on their own lines. Strings in double quotes use JSON escaping. Coordinates and sizes are logical pixels, x right, y down. `node veld.js check game.veld` validates syntax and spawn placement. `node veld.js test game.veld` runs automated checks. `node veld.js build game.veld game.html` emits HTML. No native export yet.

Choose `world 2d platformer` or `world 2d topdown` for the new simulation. The same entities, collision, scoring and goals work in both views. For board games and 3D use BOARD.md (0.2 grammar; 0.3 header also accepted). For unmarked legacy source and script blocks see LEGACY.md. There is no built-in named Mario or other complete game template.

## 2D world directives

Only game and world are required. All other settings have defaults. Each directive can occur once except solid, actor, hazard (repeat with unique IDs). Numbers are decimal; brackets in the table describe parameters, not literal syntax.

| Syntax | Meaning / defaults |
|---|---|
| `game "Title"` | 1–80 characters |
| `world 2d platformer` | Side view, jump and gravity |
| `world 2d topdown` | Four-direction movement, no gravity |
| `screen WIDTH HEIGHT` | Default 960 540; width 480..1600, height 360..900 |
| `terrain LENGTH GAPS` | Horizontal world length 480..12000 (>= screen width), default 3600; gap count 0..16, default 0. Side-view gaps 72 px wide; topdown must have zero gaps. |
| `platforms COUNT` | 0..50, default 0. Generates raised brick platforms in side view or stone obstacles in topdown. Keep spacing >=120 px. |
| `seed INTEGER` | Reproducible level generation; default 1, range 0..4294967295 |
| `player SPEED JUMP LIVES` | Default 270 680 3; speed 100..600 px/s, jump impulse 350..1000 px/s (ignored in topdown), lives 1..20 |
| `gravity ACCEL` | Side view only. Default 1700, range 300..3000 px/s² |
| `enemies COUNT SPEED RANGE` | Default 0 60 75; count 0..50, speed 0..200 px/s, patrol distance 0..300 px |
| `collectibles COUNT` | 0..100, default 0, automatically placed coins |
| `goal reach` | Reach the end flag (default) |
| `goal collect` | Collect every coin (requires coins) |
| `goal both` | Collect every coin and reach the flag |
| `stomp on` / `stomp off` | Default on; side-view downward collision defeats enemy, side contact damages player. Topdown has contact damage only. |
| `style meadow` / `night` / `desert` | Built-in palettes and pixel sprites; default meadow |
| `lang en` / `lang ru` | Default en |
| `solid ID X Y W H STYLE` | Explicit solid rectangle, styles grass, brick, pipe, stone; sizes >=8; inside world |
| `actor ID enemy X auto` | Enemy auto-spawn on support (side view) or free center lane (topdown) |
| `actor ID coin X auto` | Coin auto-spawn using same placement system |
| `actor ID enemy X Y` | Explicit top-left coordinates; must not overlap solids, and must be supported in side view |
| `actor ID coin X Y` | Explicit coin position; must be outside solids and within world |
| `hazard ID X Y W H` | Damage region, inside world, cannot overlap player spawn |
| `script` | Optional last directive; subsequent lines are legacy code |

IDs start with a letter, followed by letters, digits, underscores or hyphens. Do not use generated names (`ground0`, `groundEnd`, `platform0`, `wall0`, `enemy0`, `coin0`, `north`, `south`, `east`, `west`, etc.). Ground surface is at screen height minus 72. The player starts at x=48; flag near right end. Enemy/coin placement attempts safe alternatives, or rejects configuration rather than silently placing inside a wall. Generated gaps must have adequate spacing and an estimated jump range of at least 120 px. These guards are not a proof that arbitrary levels are beatable. Custom solids may make a level impossible. Test the actual level.

### Controls and built-in behavior

A/D or arrows, Space/W/Up to jump, Shift sprint. Topdown: WASD/arrows; Shift sprint. Enter or click Start, R reset, Escape return to menu. Keyboard only for movement. Fixed 120 Hz simulation, swept axis-aligned solid collisions, grounded checks, edge-aware enemy patrol, stomp bounce, contact damage, 1.25 s invulnerability after respawn, collection, score, camera, pixel animation, menu, HUD, restart and win/loss screens. Falling outside side-view world costs a life even during invulnerability. Defeated enemies and collected items stay removed across a lost life; reset clears them. Coins +100, stomp +200. Camera scrolls horizontally.

### Extend with custom scripts

A `script` section can register additional legacy events. See LEGACY.md for syntax. In a 2D world `api.model` exposes `player`, `solids`, `coins`, `enemies`, `hazards`, `goal`, `score`, `lives`, `mode`, `cam`, `time`, `reset()`, `hurt()`, `step(dt,input)`, `update(dt,input)`. Input flags are left,right,up,down,jump,run. Mode menu/play/win/lose. Objects use x,y,w,h; coin.taken, enemy.alive. Model updates before user update handlers; custom drawing runs after built-in drawing. Use caution: direct coordinate writes and arbitrary custom scripts bypass physical/spawn safety. Do not override core functions. Tests can assert model state. Built-in test groups check spawn, patrol, reset, deterministic generation; regression suite separately exercises actual movement, jump, stomp, life loss, completion and compatibility.

## Limits

Axis-aligned 2D colliders; no rotated collider, slope, rigid-body dynamics, sprite imports, audio, multiplayer, mobile movement, vertical camera or native executable export. 3D and board systems carried over from 0.2, not rewritten. Built-in assets are simple procedural pixel graphics, not a full art library. No guarantees for arbitrary scripts or world settings. Source files with script sections are executable JS-like code; review or isolate untrusted files. Compiler is not a sandbox. AI generation time has not been benchmarked yet.
