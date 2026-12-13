# Veld 0.4 Alpha

AI-first experimental game language. New declarative orthographic 3D arena supports seeded cities, procedural props, safe placement, player/bot agents, collection, growth, competition, camera, timed rounds and UI. Old 2D, board and legacy 3D modes remain compatible. Node.js 18+ and modern browser; no npm packages. Web output only.

Read ARENA.md for the new mode, LANGUAGE.md for 2D, BOARD.md for board and legacy 3D, LEGACY.md for scripting. The arena uses software-projected 3D geometry, not a full physics or WebGL engine. See documented limits.

    node veld.js check game.veld
    node veld.js test game.veld
    node veld.js build game.veld game.html

Full edition contains examples and test files. AI kit contains only the engine and references, not benchmark solutions. Compiler is not a sandbox; review or isolate third-party scripts.
