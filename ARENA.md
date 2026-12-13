# Veld 0.4 — 3D arena quick reference

The new arena is a reusable orthographic 3D world with flat-plane agents, timed rounds, collecting, growth and competition. It uses a lightweight software projection of 3D geometry onto Canvas 2D; not the legacy WebGL renderer. No external dependencies. Coordinates are in world units; X right, Z down-screen, Y up. Props sit on Y=0. Agents move on the ground plane and can travel under props, intentionally (they are not rigid bodies).

Start with `veld 0.4`, `game "Title"`, `world 3d arena`. One directive per line, `//` comment on its own line. Commands below only apply to arena. Arguments are positional. Each command can occur once, except `prop`. Defaults shown in parentheses.

| Command | Behavior |
|---|---|
| `screen 1000 650` | Logical width 480..1600, height 360..1000 |
| `area 64` | Square ground, size 24..160 |
| `city 8` | Generate 8×8 blocks; 2..12, each at least 5 units wide. Each block has building, tree, car and small cylinder. Roads between blocks. Omit for empty arena. |
| `seed 1` | Deterministic 32-bit unsigned seed |
| `player 8 1.35` | Speed 1..25, initial radius .5..4 |
| `bots 5 7` | Number 0..15, speed 1..25; nearest eligible prop seeking |
| `collect fit` | Object footprint bounding radius must fit completely within agent circle. `touch` instead collects on contact. |
| `growth 0.35` | Area growth coefficient 0..2; radius increases smoothly. 0 disables growth. |
| `rivals on` | Larger agents can absorb smaller agents (off by default). Player elimination ends match early. |
| `round 120` | Simulated seconds 5..600 (default 120) |
| `camera follow 26` | Horizontal visible width 12..90; zoom expands as player grows |
| `style city` | city, desert, night |
| `lang ru` | en or ru |
| `prop crate box 2 -3 1 1 1 #b5a486` | ID, shape, X, Z, width, height, depth, color. Shapes box/cylinder/cone/tree/car. X,Z centered on world, dimensions .15..20 (height .15..30). IDs unique, autoNN reserved. Up to 500 manual props. Overlaps or objects outside bounds rejected. |

Default menu, score, timer, leaderboard, results and restart included. WASD/arrows, Enter to start, R restart, Escape menu. Pointer clicks for menu, no touch movement. No script section in arena mode yet: use legacy world for completely custom scripts. No custom shader, actual terrain holes, imported models, audio, network or rigid-body solver. Vehicles are stationary props. Software renderer uses simple painter ordering; overlapping tall geometry may show sorting artifacts. Bot movement is direct on the unobstructed agent plane; if no eligible prop or rival exists, bot waits. No navmesh for solid obstacles. Fit is a conservative footprint approximation, not 3D mesh collision. Round clock is simulation time, not wall clock when browser is paused or throttled.

`node veld.js check game.veld` validates config and safe spawn. `node veld.js test game.veld` checks determinism, placement, fit, one-time collection, animation/growth, round freeze, competition and bots. `node veld.js build game.veld game.html` emits standalone HTML. Tests do not certify every possible custom configuration. For other genres, LANGUAGE.md, BOARD.md and LEGACY.md retain Veld 0.3/0.2/0.1 syntax; 0.4 headers work in old declarative modes too.
