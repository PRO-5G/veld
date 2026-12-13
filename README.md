# Veld 0.5 — development build 3 (not a release)

Experimental AI-first game language. Start with SCENE.md. Previous board, 2D, arena and legacy systems are preserved. Node.js 18+ and modern browser; no external dependencies.

    node veld.js test examples/city.veld
    node veld.js build examples/city.veld build/city.html
    node veld.js build examples/rig.veld build/rig.html
    node tests/dev3.js

New in dev3: seeded raster surface textures, improved projected shadows, polygonal vegetation, lazy render geometry buffers and eviction, indexed collision, smoother arcade steering and car separation, generic CPU weighted hierarchical skinning. Includes playable city, mission and rig samples. See tests/results-dev3.txt and tests/browser-rig-results.txt for executed checks. Browser testing exercised Canvas; WebGL context creation was unavailable. No imported third-party art.

This build is **not** GTA III parity. 60 FPS, hardware GPU verification, complete world streaming, advanced traffic, full vehicle physics, shadow maps, authored high-detail models and complete animation pipeline remain unverified or absent. Texturing and shadows in the Canvas path are approximations. Compiler executes scripts; isolate untrusted code.
