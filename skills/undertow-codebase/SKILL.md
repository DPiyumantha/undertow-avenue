---
name: undertow-codebase
description: How the Undertow Avenue game code is organised, built and tested. Read before changing anything in game/src, tuning performance, or adding settings, safe-area padding or native hooks to the game.
---

# Undertow Avenue codebase

## Layout

The game is one HTML page. `game/src/build.py` joins four JavaScript files, in this order, into the `<script>` inside `page.html`:

| File | What it holds |
|---|---|
| `page.html` | HTML shell, all CSS, HUD and menu markup. `/*JS*/` marks where the code goes. |
| `1_shaders.js` | Shared uniforms `U`, the generated noise texture, and GLSL for the sky, the world (buildings and props), the water and the tsunami wall. |
| `2_models.js` | The `Geo` builder (merged boxes, cylinders and tubes with per-vertex style data), every prop (cars, bus, containers, rubble, boat, pilot), the city-block generator, and billboard and street-sign canvas textures. |
| `3_render.js` | Renderer, render targets, water reflection camera, bloom and final composite pass, particles and rain, the light cycle (`SK`, `setSky`), and synthesised WebAudio sound. |
| `4_game.js` | Game state, spawning (`rowAt`, `lean`, `addBlock`, `ahead`), physics and collisions (`step`), camera, saving, screens, input, the main loop (`frame`), and the `window.UndertowGame` bridge. |

Everything runs inside one closure in strict mode. Load failures show a message in `#load`.

## Build

```
cd game && npm install        # three@0.160.0 and @fontsource/overpass
python3 src/build.py
```

It writes:
- `game/www/index.html`, plus `www/vendor/three.min.js` and `www/fonts/`. **This is the app build** and makes no network requests.
- `game/index.html`, the web build that loads three.js and the font from CDNs. The package keeps a copy as `game/web/index.html`.
- `game/test.html`, the web build plus a test hook `window.G` and local three.js. Used only by `game/tools/`.

Never edit build output by hand.

## Invariants: don't break these

1. **The wave height is defined twice.** `height(x, rel)` in `4_game.js` (physics) and `H(p)` in `GL_WAVE` in `1_shaders.js` (what players see) must give the same result. Both are built from the `WV` array, `KS`, the surges and the whirlpools. Change both together.
2. **World coordinates:** the boat stays near z = 0 and the world moves towards it. `dist` is metres travelled. An object at track position `s` is drawn at `z = -(s - dist)`. `U.uS` wraps `dist` at 400 m so the shader keeps its precision.
3. **Uniform array sizes are fixed in GLSL:** `uSurge[3]`, `uWhirl[2]`, `uOb[12]`, `uTrail[32]`. Spawning code must not need more at once.
4. **Save format:** localStorage key `undertow-avenue`, JSON `{best:number, runs:[{m, st}] (top 5), mute:boolean}`. Add new keys freely. Never rename or remove these.
5. **Per-vertex style attribute `st` = [kind, gloss or seed, emissive or damage threshold].** Kinds 1–4 are facades (brick, stone, glass, concrete), kind 5 is a billboard screen, kind 0 is plain material. The world shader branches on it.
6. **No external assets.** Models, textures and sounds are all generated. Keep it that way, or put new files under `www/` and load them relatively.

## Performance controls

- `pr`: device pixel ratio, capped at 1.75 (`3_render.js`).
- `q`: render scale, starting at 1. `frame()` drops it by 20% when the average frame takes over about 24.5 ms, down to 0.42. It never rises again.
- Water reflection renders at half resolution, and only every other frame once `q ≤ 0.6`.
- Bloom renders at 1/4 and 1/10 resolution. Particles: 2,400. Rain: 1,100 line segments.
- Simulation sub-steps up to 3 per frame when frames are slow.

To add a quality setting, gate: reflection resolution and rate (`rtR`, `draw()`), bloom (skip `bright` and `blur` and zero `b1`/`b2` in `comp`), the lens effects in `comp` (`rad`, `wet`, chromatic aberration), particle counts (`PN`, wake spawn rate in `step`), and the starting `q`.

## Native bridge (in `4_game.js`)

```js
window.UndertowGame = {
  pause(), resume(),
  state(),   // 'menu' | 'play' | 'paused' | 'dying' | 'over'
  best(),    // best metres
  back(),    // true if handled (pause/resume during play); false means let the OS handle it
  on(fn)     // fn(name, data): 'start' {best}, 'hit' {damage, hull}, 'gameover' {metres, best, newBest, street, cause}
}
```

Only one listener at a time. Use it for haptics, keep-awake and analytics if approved.

## Testing

See `game/tools/README.md`. `shot.py` drives `test.html` deterministically through `window.G` (`G.step`, `G.set({auto, dist, god, die})`, `G.s` state) and saves screenshots. `offline.py` serves `www/` with every outside request blocked and checks the bridge. Run both after every change.
