# Veld 0.3 Alpha

New shared 2D simulation for side-view and topdown games, safe spawn and patrol, physical collision, input, camera, HUD and pixel presentation. Keeps Veld 0.2 and 0.1 compatibility. No package install; Node.js 18+ and modern browser required. Web-only export.

Read LANGUAGE.md first. BOARD.md describes board/3D declarations; LEGACY.md is optional for scripts. AI kit includes no benchmark game solutions. Full edition includes nine examples and test scripts.

    node veld.js check game.veld
    node veld.js test game.veld
    node veld.js build game.veld game.html

Open the HTML file. Full-edition regression: `node tests/physics.js`, `node tests/regression.js`; run `node veld.js test examples/NAME.veld` for each example. Browser tests use Python Playwright and system Chromium, optional for end users. The compiler never downloads anything.

Important: generated examples were tested, arbitrary custom levels are not automatically proven beatable. Old source using legacy 0.1 physics is not automatically fixed by updating the compiler. See LANGUAGE.md for limits. Runtime and compiler are not a security sandbox. No claims of speedup in AI response times until new trials.
