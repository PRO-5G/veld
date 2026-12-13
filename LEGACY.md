# Veld 0.1.0 — language specification

Veld is an experimental AI-first game language. It compiles a `.veld` file into a standalone HTML game. The implementation is normative: do not invent API calls. Core expressions and control flow are JavaScript (ES2022); Veld adds explicit game declarations, lifecycle events, state, tests and game primitives. It is not a Godot wrapper, and it does not contain game-specific rules for chess, minesweeper or other board games.

## 1. Running and validating

Requires Node.js 18+ and a modern desktop browser. No npm install, internet, CDN, or asset downloads are required. Extract the package and open a terminal in its directory.

```sh
node veld.js check mygame.veld
node veld.js test mygame.veld
node veld.js build mygame.veld mygame.html
```

Open `mygame.html` in a browser (or serve its directory with a local static server). `check` checks syntax, not semantics or runtime errors; `test` executes registered tests independently with deterministic random state. `build` writes one self-contained HTML file. Source is trusted executable code, not sandboxed. Do not test untrusted generated code without reviewing it or isolating it. No native executable export yet.

## 2. Source grammar

Exactly one `game` declaration is required; `screen` and `mode` are optional. Top-level declarations occupy their own lines. `fn`, `on`, and `test` open with `{` at end of the declaration line and close with a line containing only `}`. State expressions must fit one line. Use `//` for line comments; block comments are supported only inside code bodies. No top-level executable statements except state initializers. No template literals or regular expression literals (use `RegExp` if necessary). No imports, modules, external libraries or asynchronous lifecycle handlers. Use ASCII identifiers and Unicode in strings. Do not shadow built-in API names.

```text
game "Title"                  // write without the trailing comment
screen 640 480                // integer logical pixels 64..4096; default 640 640
mode 2d                       // 2d or 3d; default 2d
state name = expression       // mutable game-wide variable, initialized in source order
fn name(parameters) {
    // JavaScript statements
}
on start {
    // runs once after state initialization
}
on update(dt) {
    // each animation frame, before draw; dt in seconds, clamped to 0.05
}
on draw {
    // draw the current game state
}
on click(x,y,button) {
    // pointer down, logical pixels, button 0 left / 1 middle / 2 right
}
on keydown(k) {
    // normalized lowercase key string, once per press
}
on keyup(k) {
    // normalized key string
}
on pointermove(x,y) {
    // pointer position in logical pixels
}
test "Description" {
    // assertions run with a fresh game state and start event
}
```

The comments after `game`, `screen`, and `mode` in the grammar above are explanatory only; these three directives must not have trailing comments. `on` accepts zero or more ordinary JS parameters. Event parameter names are not reserved. Multiple handlers for an event run in declaration order. Event arguments are positional. No event automatically resets state: write a reset function. `on draw` is for rendering; use `on update` and input handlers for state changes. No fixed timestep. Use `let`, `const`, `if`, `else`, `for`, `while`, `return`, arrays, objects, maps, sets, arithmetic, `===`, `&&`, `||`, arrow functions, destructuring, standard `Math`, and standard JS collection methods in code bodies. `state board = matrix(3,3)` creates a game-wide variable; do not use `state` inside a function. Functions are hoisted, state values are not.

Minimal example (not a benchmark game):

```veld
game "Click counter"
screen 360 260
state clicks = 0
on click(x,y,button) {
    if(button===0)clicks++;
}
on draw {
    clear('#151b28');
    text(clicks,W/2,H/2,48,'#ffffff','center');
}
test "Click increments count" {
    emit('click',20,20,0);
    assert(clicks===1);
}
```

## 3. Universal API (complete public 0.1 surface)

### State, math, collections

| Name | Arguments and result |
|---|---|
| `W`, `H` | Logical screen width and height (numbers). |
| `seed(n)` | Set unsigned 32-bit pseudorandom seed. Browser starts with a random seed; headless tests start with seed 1. |
| `random()` | Number in [0,1). |
| `int(a,b)` | Random integer in inclusive bounds. |
| `shuffle(array)` | New shuffled array; original unchanged. |
| `matrix(w,h,value=null)` | `h` rows of `w` cells; access as `m[y][x]`. Value cloned per cell; callback `(x,y)` may generate a value. |
| `inside(x,y,w,h)` | True for integer coordinates within grid bounds. |
| `neighbors(x,y,w,h,diagonal=true)` | Array of `[x,y]` in bounds, excludes origin; diagonal=false means four neighbors. |
| `flood(x,y,w,h,can,visit,diagonal=false)` | Graph traversal. Calls `can(x,y)`; only visits and expands accepted cells, then calls `visit(x,y)`. Each cell considered once. To reveal a numbered border around an empty region, visit those border cells separately or use your own queue. |
| `runs(board,n,empty=null)` | First matching value in a horizontal, vertical or diagonal run of n identical cells; returns empty if none. Rectangular matrix. |
| `clamp(v,a,b)` | Numeric clamp. |
| `distance(a,b)` | Euclidean distance for equally sized arrays. |
| `now()` | Game-loop elapsed seconds, not wall clock. Headless tests do not advance time automatically. |

### Rendering (Canvas 2D, or 3D HUD overlay)

Coordinates start at top-left; +x right, +y down. Color strings: CSS colors for 2D; use six-digit `#RRGGBB` for portable 3D colors. Draw in order, no automatic 2D clearing. In 3D the HUD is cleared each frame before `draw`.

| Function | Behavior |
|---|---|
| `clear(color='#111827')` | Fill background; in 3D sets sky color and clears HUD. |
| `rect(x,y,w,h,color)` | Filled rectangle. |
| `circle(x,y,r,color)` | Filled circle. |
| `line(x1,y1,x2,y2,color='#fff',width=1)` | Line. |
| `text(value,x,y,size=20,color='#fff',align='left')` | Text centered vertically at y; horizontal alignment left/center/right. |
| `grid(x,y,cols,rows,size,gap=0)` | Grid descriptor, not a drawn object. |
| `hit(g,x,y)` | `[column,row]` or null for outside/gaps. |
| `tile(g,x,y,color,value='',ink='#fff')` | Draw one cell plus centered text. |

The engine has no built-in chess rules, ships, mines, inventory or buttons. Make a button by drawing a rectangle and text, then check the click coordinates. For board games use `matrix`, `grid`, `hit`, and `tile`.

### 3D scene and physics

Use `mode 3d`. Right-handed coordinates: X right, Y up, camera yaw=0 faces -Z. Angles in radians except `fov` in degrees. Units arbitrary, convention meters. Default camera `[0,2,5]`. A model uses its center position, full size (not half extent) and Euler rotation `[pitch,yaw,roll]`. AABB collisions and ray tests ignore rotation and exact sphere geometry. 3D renderer has fixed directional diffuse lighting and ambient light. WebGL path has a depth buffer; software fallback uses sorted polygons and can show occlusion artifacts.

| Function | Behavior |
|---|---|
| `spawn(id,options={})` | Create entity, unique string id, return mutable object. Defaults: `shape:'box'`, `pos:[0,0,0]`, `size:[1,1,1]`, `color:'#ffffff'`, `rotation:[0,0,0]`, `solid:false`. Supported shapes `box`,`sphere`; `visible:false` hides it. Positive sizes only. |
| `entity(id)` | Get live entity object or throw. Change fields directly, e.g. `entity('cube').rotation[1]+=dt`. |
| `entities()` | New array containing live entity references. |
| `remove(id)` | Delete entity; boolean result. |
| `camera(options={})` | Update camera, returns live camera object. Fields `pos`, `yaw`, `pitch`, `fov`. `camera({})` gets current camera. |
| `move(id,delta,collide=true)` | Move by XYZ delta in axis-separated steps; blocks overlap with other solid entities. Returns current position. `false` ignores collisions. No pushing or rigidbody interactions. |
| `grounded(id)` | Approximate downward ground probe (0.11 units). |
| `body(id,dt,gravity=9.81)` | Integrate entity `velocity:[vx,vy,vz]` and gravity; collision stops blocked velocity components. Call once per update, not twice. |
| `jump(id,speed=5)` | Set upward velocity if grounded; returns boolean. |
| `fps(id,dt,speed=4,sensitivity=.002)` | WASD horizontal movement, mouse look using locked pointer, camera follows entity at eye height. Does not apply gravity; call `body` independently. |
| `forward()` | Normalized vector in the camera's viewing direction. |
| `raycast(origin,dir,max=100,ignore=[])` | Nearest visible entity AABB intersected by ray, or null; returns `{id,distance,point}`. Ignore is array of entity IDs. |

Input:
- `key(k)` returns true if held; use `'w'`, `'arrowup'`, `' '` for space.
- `mouse()` returns `{x,y,dx,dy}`; deltas are accumulated from pointer lock until update completes.
- `pointer()` requests pointer lock; call directly from a user click. Escape releases lock in browser.
- `stop()` stops the animation loop. Use a result state instead when restart is required.

Minimal 3D code:

```veld
game "3D movement"
mode 3d
screen 800 500
on start {
    clear('#9db9d0');
    spawn('ground',{pos:[0,-.5,0],size:[20,1,20],color:'#779966',solid:true});
    spawn('player',{pos:[0,.9,4],size:[.6,1.8,.6],visible:false});
    spawn('cube',{pos:[0,.5,-2],color:'#e0a030',solid:true});
}
on click(x,y,button) {
    if(button===0)pointer();
}
on update(dt) {
    if(key(' '))jump('player');
    body('player',dt);
    fps('player',dt);
}
on draw {
    text('WASD / Space / click to look',W/2,20,16,'#fff','center');
}
```

### Testing

`assert(condition,message='Assertion failed')` throws if false. `emit(event,...args)` calls registered event handlers synchronously. `on(name,callback)` and `test(name,callback)` are the low-level registration functions used by the compiler; prefer top-level declarations. Tests have no canvas, no DOM, no actual keyboard or pointer state and no automatic update/draw loop. Simulate clicks with `emit('click',x,y,0)`, update with `emit('update',.016)`. Calling `emit('keydown',...)` does not alter the held-key set; test movement with direct calls to `move`. Test assertions should cover game invariants, boundary conditions, illegal actions, terminal states and restart. Each registered test gets a fresh instance and `start` event. Test code is included in built HTML but not automatically executed there.

## 4. Error handling and compatibility

- The compiler reports malformed top-level declarations, unbalanced braces, duplicate headers, and JavaScript syntax errors. Undefined functions and bad arguments generally fail at runtime; not a static type checker.
- Keep each top-level closing brace on a separate line. No single-line top-level `fn`, `on`, or `test` blocks. Inner blocks may be one-line.
- Use ordinary JS strings (no backticks), use `+` for concatenation. No multiline state declarations. Declare state dependencies in order. Avoid reserved built-in names.
- `screen` is logical resolution, displayed scaled to fit the viewport. Inputs are mapped back to logical coordinates.
- Current limitations: browser-only output, no audio API, asset import, skeletal animation, multiplayer, persistent saves, pathfinding, custom shaders, shadows, material textures or full rigidbody physics. 3D scenes should stay small. No claim of outperforming Godot or Unity. This is a working alpha and a foundation for further language/runtime work.
