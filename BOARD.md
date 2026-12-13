# Veld 0.2 — AI quick reference

Veld is a declarative game language. The engine implements reusable rule systems, UI, controls, animation and automatic checks. Use only documented directives. No dependencies besides Node.js 18+ and a modern browser. This version exports standalone HTML only. It is not a native executable compiler. No network access is needed.

## 1. Start here

For board games and 3D, declarative files start with `veld 0.2` or `veld 0.3` and `game "Title"`. Each directive occupies one line. Quotes are JSON strings; use them for titles and other tokens containing spaces. `//` comments must occupy their own lines. Commands and enum names are case-sensitive. All numbers are decimal; 3D vectors use commas with no spaces. Unknown and incompatible directives are rejected. Unmarked files use the original Veld 0.1 grammar in LEGACY.md.

```sh
node veld.js check game.veld
node veld.js test game.veld
node veld.js build game.veld game.html
```

Check validates syntax and configuration, not all behavior. Test runs built-in assertions and any custom tests. Build emits one HTML file. Open it directly in a browser. Source with custom scripts is trusted executable JS, not a sandbox: review or isolate untrusted input.

## 2. Common commands

| Directive | Meaning |
|---|---|
| `veld 0.2` | Required first non-comment line for the new grammar. |
| `game "Title"` | Required name, 1–80 characters. |
| `screen WIDTH HEIGHT` | Optional logical pixels, 320–1920 each; default 640 700. For two grids use a wide screen. |
| `lang en` or `lang ru` | Default en. Built-in UI localization. |
| `theme dark` / `light` / `ocean` | Board games only, default dark. |
| `board WxH` | Grid 2–20 cells in each dimension, default 3x3. `x` is literal. |
| `ui ITEM ITEM ...` | Overrides default widgets. Rule-specific allowed items below. Omit to get standard controls. |
| `script` | Optional last declarative directive. Everything below uses Veld 0.1 state/fn/on/test grammar, without game/screen/mode headers. |

Select exactly one of the following rule systems or a 3D world. Rule systems are not named games: the same alignment rules can be combined with different sizes, player marks, gravity and difficulty; reveal and fleet rules are configurable. You cannot combine two rule systems on one board in 0.2. For wholly custom mechanics use legacy mode or write a script extension.

## 3. Alignment rule (two alternating players)

| Directive | Meaning |
|---|---|
| `rule connect N` | Win by N consecutive marks horizontally, vertically or diagonally; N from 2 to max(board dimensions). Full board without win = draw. |
| `players A B` | Two distinct marks, each at most 3 characters. Default X O. X and O have vector-rendered symbols, others are text. |
| `gravity on` / `off` | With gravity, click any cell in a column to drop a mark into lowest empty cell. Default off. |
| `modes local bot` | Select one or both modes, first is default. Two modes show switch buttons. Default local. Bot is always the second player. |
| `bot minimax` / `tactical` | Minimax is exact, limited to <=9 total cells; tactical tries a win, blocks an immediate threat, otherwise chooses randomly. Default tactical. |
| `animate MILLISECONDS` | Mark appearance duration 0–2000; default 250. |
| `highlight on` / `off` | Highlights winning cells, default on. |
| `ui status score restart` | All three are enabled by default. Score persists across rounds, not across page reloads. |

The runtime rejects occupied or invalid moves, alternates turns, checks win/draw, updates scores, blocks terminal moves, animates marks, offers mode selection and restarts. If `gravity on`, a column remains playable until full. Left click plays; R restarts when restart widget enabled.

## 4. Hidden-field reveal rule

| Directive | Meaning |
|---|---|
| `rule reveal N` | Randomly hide N hazards; win by opening every safe cell, lose by opening a hazard. |
| `safe cell` / `area` | First click is always safe. Area also excludes its adjacent cells. Default cell. |
| `neighbors 4` / `8` | Orthogonal or orthogonal+diagonal adjacency, default 8. Controls counts, area safety and expansion. |
| `expand on` / `off` | Automatically reveal zero-neighbor regions and numbered borders, default on. |
| `flag on` / `off` | Right-click flags, capped at number of hazards; flags block reveal. Default on. |
| `ui status timer counter restart` | These four widgets default on. Counter = hazards minus flags. Timer starts on first reveal. |

Choose a board large enough for hazards plus excluded first-click cells. The parser uses a conservative area-size check even for 4-neighbor mode. Left click reveals, right click toggles flag; R restarts.

## 5. Hidden fleet rule

| Directive | Meaning |
|---|---|
| `rule fleet L1 L2 ...` | Configure 1–30 straight ship lengths, from 1 to 20. Two matching fleets generated automatically. |
| `touching on` / `off` | Allow ships to touch (including diagonals); default off. |
| `extra_turn on` / `off` | A hit keeps the turn; default on. A miss passes to opponent. |
| `ui status restart` | Both default on. |

Player versus computer only, random legal computer shots. Left board shows own fleet, right board is target grid. Repeated shots rejected. Win when all opponent ship cells hit; lose when own ship cells hit. No manual fleet placement or targeting AI beyond random shots yet. Dense or impossible fleet arrangements may fail bounded generation (120 attempts); use a bigger board or fewer ships.

## 6. Declarative 3D world

Use `world 3d` instead of any board rule. Coordinates X right, Y up, camera looks toward -Z. `pos` is center, `size` is full XYZ extent. Six-digit colors only. Floor top Y=0. Max 200 objects; no textures, imported meshes, shadows, advanced lighting, network or sound. Geometry box/sphere only. `scatter` creates boxes, not realistic trees; positions deterministic, may overlap. AABB collision approximation, including for spheres. Add actual walls and objects with directives. Keep scenes small.

| Directive | Meaning |
|---|---|
| `world 3d` | 3D mode. |
| `sky #RRGGBB` | Background color; default #819eb8. |
| `floor WIDTH DEPTH COLOR` | One solid floor centered at origin; dimensions 1–500. |
| `box ID X,Y,Z SX,SY,SZ COLOR solid` | Rectangular object. Last token solid or ghost. Unique ASCII ID. |
| `sphere ID X,Y,Z SX,SY,SZ COLOR ghost` | Sphere/ellipsoid, last token solid or ghost. |
| `scatter PREFIX COUNT SPAN SX,SY,SZ COLOR` | 1–100 solid boxes, spread on square SPAN (2–200), auto IDs PREFIX0 etc. |
| `player fps X,Y,Z SPEED` | First-person player, WASD, mouse look on click, space jump, Shift sprint. Speed 0.1–20, spawn center around Y=0.9 on floor. |
| `pickup ID X,Y,Z SX,SY,SZ COLOR` | Non-solid collectible sphere, removed on proximity to player. |
| `goal collect` | Win after collecting all pickups. Requires player and at least one pickup. |

`lang` and `screen` also work in 3D. Do not use `theme`, `board` or `ui` in a world. Optional script can add custom HUD, entities and logic. Escape releases pointer lock. No declarative restart for 3D; reload page. WebGL with software fallback. The browser environment determines renderer availability.

## 7. Custom logic: script extension

The `script` marker ends the declarative portion. Use `state`, `fn`, `on`, `test` from LEGACY.md. Standard events execute before your handlers, so `on draw` can add overlays. Use `api.model` to read the active model and call its methods. Do not mutate internal fields unless you deliberately manage invariants yourself. Existing legacy API is unchanged except two extra drawing functions and negative circle radii are clamped to zero.

- Alignment model: `board` flat row-major array (null/0/1), `w`, `h`, `turn` (0/1), `result` (null/0/1/"draw"), `score` [first,second,draw], `win` (indices), `mode`, `play(index)` returns boolean, `legal()` returns target indices, `reset()`, `bot()` plays second player if it's their turn. `find(boardArray)` returns winning indices or null.
- Reveal model: `hidden`, `open`, `flags` flat boolean arrays, `w`, `h`, `started`, `result` null/"win"/"loss", `time`, `reveal(index)`, `flag(index)`, `number(index)`, `reset()`. Actions return boolean.
- Fleet model: `own`, `enemy` flat ship ID arrays (0 water), `incoming`, `outgoing` shot booleans, `w`, `h`, `result` null/"win"/"loss", `fire(index)` returns boolean, `reset()`, `generate()` returns a new fleet.
- World model: `kind`, `collected`, `total`, `result`; use `entity('$player')` for player and legacy 3D functions. No `reset()` on world model.
- Index conversion: `i = y * w + x`; x = i % w; y = Math.floor(i / w).
- Additional 2D drawing primitives: `round(x,y,w,h,radius,color)` and `ring(x,y,radius,color,width=1)`.

For a custom game with no supported rule, omit the version line and use original grammar: `game`, `screen`, `mode`, `state`, `fn`, `on`, `test`. It is still supported by the same CLI. Full standard chess needs custom movement rules in this version; no built-in chess module. See LEGACY.md for primitives and scripting.

## 8. Testing and submission

The declarative system automatically tests essential rule invariants, independent of explicit `test` blocks. It does not certify everything about your game or visual design. You may add custom tests in the script section. Test browser interaction separately if possible. If no terminal is available, write the `.veld` source only and do not claim that it was run. Avoid rewriting the runtime, embedding raw HTML or inventing commands. Keep source short through reusable rule components, not by compressing many JS statements on one line.
