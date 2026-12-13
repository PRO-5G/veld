# Veld 0.5 development build 2 — perspective scene

Use `world 3d scene` for the new ground-based third-person simulation. All other 0.1–0.4 modes are preserved (see LANGUAGE.md, ARENA.md, BOARD.md and LEGACY.md). This is an experimental scene system, not a complete open-world game engine. It uses a batched WebGL renderer with procedural window/material shading, distance fog, approximate shadows and a Canvas perspective fallback. No dependencies, export to standalone HTML. Canvas is tested in Chromium; hardware WebGL was unavailable in the test environment.

## Directives
One directive per line. First `veld 0.5`, `game "Title"`, `world 3d scene`.

| Directive | Meaning |
|---|---|
| `screen 1280 720` | 480–1920 × 320–1080, default 1100×650 |
| `size 144` | world square side, 72–240 (default 120) |
| `seed 9` | integer 0–4294967295 (default 7) |
| `city on` | deterministic city grid with buildings, roads, sidewalks, markings, decorative props; `off` flat world |
| `cars 12` | 0–24 vehicles, default 8; first is parked near start |
| `people 20` | 0–40 pedestrians, default 14 |
| `checkpoints 5` | 0–8 automatic road checkpoints, default 0; compiler rejects if it cannot place all |
| `goal collect` | win after all checkpoints; `free` default |
| `duration 120` | optional timer, 0–3600 seconds, 0 unlimited |
| `script` | optional last directive, followed by strict JavaScript, with `world` model argument |

Controls: Enter/click start; WASD/arrows move, Shift run, E enter/exit nearby vehicle, Q/C or drag orbit camera, R restart. A/D steer when driving. No touch controls. Fixed 120 Hz model step; rendering uses browser animation frames. Vehicles are arcade controls, autonomous traffic moves on straight lanes, pedestrians follow simple straight routes. Collisions with buildings/bounds; moving actors do not have full mutual collision response. Decorative objects are non-solid. Camera collision approximation. The renderer uses spatial batches and distance detail reduction, not world streaming. Ground-projected shadows are approximations; no full shadow mapping. OBJ geometry import and articulated procedural limbs are supported; no skinned mesh animation, UV/MTL import, interiors or rigid-body dynamics. Browser Web Audio synthesizes event sounds and an engine tone; no audio mixer or imported audio. Pedestrians use grid route search.

## Extend the scene
Script runs once at registration. Use `world.on('reset', callback)` to initialize each round, `world.on('step', (dt,input)=>...)` for gameplay (only play mode), `world.on('pickup', item=>...)`, `collect` (checkpoint), `enter`, `exit`, `finish`, `key`, `draw` (canvas HUD: `{ctx,width,height}`). `world.phase` is menu/play/win/done; terminal state stops simulation. `world.inventory` is a plain object reset per match. `world.score`, `world.time`, `world.player`, `world.activeCar`, `world.objects` (Map), `world.traffic`, `world.people`, `world.checkpoints` are available. `world.add({id,kind:'pickup',item:'gem',amount:1,x:0,z:8,r:.3,color:'#e9ba50'})` safely adds a collectible: overlap with player triggers one credit and removal. Kind `prop` renders a custom box with optional y,w,h,d,heading,color,material. `world.free(x,z,r)`, `world.move(object,dx,dz)`, `world.remove(id)` check/operate on model; `add` rejects overlap, invalid positions and duplicate IDs. Do not mutate internal arrays or override methods. Direct field changes bypass some safety. `world.on('draw', ({ctx,width,height})=>{...})` for custom overlays. Compiler checks syntax and generated spawn capacity, and tests road checkpoint reachability with actual movement for the supplied scene; this does not prove arbitrary script objectives achievable. Scripts execute as code, not sandboxed. `world 3d arena` still has old restrictions; use scene or legacy mode for scripts.

`node veld.js check game.veld`, `node veld.js test game.veld`, `node veld.js build game.veld game.html`.

## Development build 2 additions
- `world.importOBJ(id, text)` imports OBJ vertex/face geometry; polygons triangulated, malformed indices rejected. `world.registerMesh(id, vertices, faces)` accepts arrays of 3D vertices and zero-based polygon indices. Use `mesh:id` on `world.add` props or pickups, with `w,h,d` controlling scale; mesh coordinates should be centered around the origin. Collision remains radius-based. Open `mesh-editor.html` for a simple geometry editor/validator.
- `world.validateProgression([{requires:0,available:8},{requires:8,available:6}])` checks cumulative theoretical item availability. It does not prove spatial accessibility, timing or arbitrary script logic.
- `world.defineMission(id, [{id,label,enter(world),done(world,elapsed),exit(world)}, ...])`, `world.startMission(id)`, `world.currentMission()`. `enter`/`exit` optional, `done` required. `mission` and `missionComplete` events. Reset clears the active mission; register a reset handler to start it again.
- `world.tween(object, numericProperty, target, durationSeconds)` uses eased interpolation; `world.effect(x,y,z,color,count)` emits bounded short-lived particles. Simulation only advances in play.
- `world.route(from,to,radius)` returns collision-checked waypoints or null; uses a grid and checks straight segments. Navigation is approximate; some reachable routes may not be found.
- `world.test(name, world=>{...})` registers a custom test; `world.assert(condition,message)` asserts. CLI test executes script tests against reset world.
- `world.renderStats` exposes total/visible chunks, static triangles submitted and sampled FPS. Not a hardware benchmark.

## Development build 3 additions
- The Canvas renderer uses original seeded 128×128 raster materials for building facades, pavement, roof and asphalt. Affine mapping on projected faces is approximate, and clipped asphalt uses a screen-space fallback. GPU path samples an uploaded noise texture and retains procedural facade shading; hardware path is not tested. Shadows remain projected ground silhouettes, not general shadow maps. Trees use polygonal canopy meshes.
- Static geometry buffers are created when a 24-unit render chunk enters the view, and evicted after 3.5 seconds outside it. `world.renderStats` adds `resident`, `loads`, `evictions`. World metadata and collision simulation remain resident; this is **render geometry streaming**, not full world streaming.
- Static collision uses an 8-unit spatial index. Static geometry is immutable during a round. Driven cars use smoothed steering, a simplified bicycle yaw equation, drag and braking, plus swept circle separation against other cars. This is still arcade physics, not suspension, wheel contact or full rigid-body response.
- `world.registerRig(id, vertices, faces, bones, weights)` registers a mesh with hierarchical bones. Each bone is `{parent:-1,joint:[x,y,z]}` for a root, or has a parent index smaller than its own index. Joints are in rest mesh coordinates. Each vertex has 1–4 `[boneIndex, weight]` pairs; nonnegative weights are normalized. `world.poseRig(id, rotations, output=id)` deforms vertices by hierarchical Euler rotations in radians and updates the named output mesh. `output` can be an independent pose mesh ID. Use a prop with `mesh:output`; collision is still radius-based. CPU skinning recomputes face normals. No glTF/FBX rig import, animation clips or animation graph. Example `examples/rig.veld` exercises this with a weighted ribbon, not the default character models.
