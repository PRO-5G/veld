# Veld 0.2 Alpha

AI-first declarative game language, compatible with Veld 0.1 scripts. Not a Godot wrapper. The major change is high-level configurable rule components plus automatically generated UI, input, animations and standard tests. Web export only. Requires Node.js 18+ and a browser; no npm dependencies.

## Quick start

1. Read LANGUAGE.md, then LEGACY.md only if you need custom scripts.
2. Create a game.veld following the reference.
3. `node veld.js check game.veld`
4. `node veld.js test game.veld`
5. `node veld.js build game.veld game.html`
6. Open game.html in your browser.

`veld.js` selects 0.2 or the backward-compatible 0.1 compiler. `components.js` contains reusable gameplay models and presentation, `runtime.js` the Canvas/WebGL/software runtime, `legacy.js` the original compiler. No network dependencies.

Full edition contains examples, built games, regression tests and browser screenshots. AI Kit intentionally has no completed benchmark games or their solutions. The full edition includes old chess as a compatibility example, not as a declarative chess module.

Limitations: no native export, full chess rules pack, asset import, networking, sound or advanced 3D graphics. Rule systems can be configured but not arbitrarily combined yet. Custom scripts are trusted executable code. Standard test groups are not exhaustive certification of correctness. No claim about speed compared with Godot; AI generation time has not been measured for 0.2.
