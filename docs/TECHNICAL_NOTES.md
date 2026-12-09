# Technical notes

For the file-by-file map, the build, the invariants and the bridge API, see `skills/undertow-codebase/SKILL.md`. This file covers how rendering works, what is known, and what is still untested.

## Stack

- three.js **r160** (0.160.0), loaded as the classic global build `three.min.js` (it prints a deprecation warning in the console; this is harmless). Moving to ES modules is optional and not needed for the app.
- WebGL 2 is required (the code uses multisampled render targets, half-float targets and `flat` varyings). Custom `ShaderMaterial` for almost everything, rather than three's lighting.
- Font: Overpass 600, 800 and 900, bundled in `www/fonts/` from the `@fontsource/overpass` npm package (SIL Open Font License).
- No other dependencies. See `game/THIRD_PARTY_LICENSES.md`.

## Frame pipeline (`3_render.js`, `draw()`)

1. **Water reflection:** mirror the camera below the water plane, render the scene without water, particles and rain into `rtR` at half resolution with an oblique clip plane. Once `q ≤ 0.6`, this only happens every other frame.
2. **Main scene:** render into `rtS` (half-float, 4× MSAA): sky dome, merged city blocks (one draw call per block), props, boat, the water grid (a dense band near the camera, sparser far away; vertices moved by the GLSL wave function), the tsunami wall, particles and rain.
3. **Bloom:** bright-pass to 1/4 resolution, blur, then a second chain at 1/10 resolution.
4. **Composite to screen:** lens raindrops, radial speed blur, chromatic aberration, bloom add, an underwater effect while dying, ACES tone mapping, gamma, slight contrast and saturation, vignette, red hit flash and film grain.

Fog, sky colour and lighting are computed in the shaders from shared uniforms that `setSky()` updates each frame from the light cycle.

## Simulation (`4_game.js`, `step()`)

- Fixed-feel update, with up to 3 sub-steps per frame when frames are slow. `dt` is capped at 0.06 s.
- The boat samples `height()` at three points to get its height and pitch, and two more to get its roll. It goes airborne when the surface under it rises faster than `5 + 0.24·speed` and then falls away.
- Collisions: three points along the boat tested against each nearby obstacle's turned box (signed distance). Toppling buildings use the leaning slab's edge. Pickups use a simple distance test.
- Spawning runs 430 m ahead. Everything is removed once it is 25–60 m behind the boat, and its GPU geometry disposed where it was unique.

## Performance: known and unknown

Known:
- Desktop GPUs should be fine. The game has an automatic resolution drop (`q`), and caps device pixel ratio at 1.75.
- All draw work is batched: about 8 blocks × 1 mesh, plus props, plus a handful of full-screen passes.

**Unknown, because it was never tested on phones:**
- Fragment cost of the water shader (many texture taps and a 12-obstacle foam loop) at phone resolutions.
- Cost of the 4× MSAA half-float main target on tile-based Mali and Adreno GPUs. This is a likely first thing to make switchable.
- Whether the reflection pass can stay every frame on mid-range phones.
- Heat over long sessions.
- Startup: noise-texture generation and block building take roughly 0.5–1.5 s on desktop. Possibly several seconds on low-end phones, during which a loading line is shown.

Suggested quality levels:

| | High | Medium | Low |
|---|---|---|---|
| Max pixel ratio | 1.75 | 1.25 | 1.0 |
| MSAA | 4× | 2× | off |
| Reflection | every frame, half res | every 2nd frame, half res | every 2nd frame, quarter res (or a sky-only fallback) |
| Bloom | both chains | 1/4 chain only | off |
| Lens effects | all | no chromatic aberration | drops and vignette only |
| Particles | 2,400 | 1,600 | 900 |
| Rain lines | 1,100 | 700 | 400 |

## Bridge for native code

`window.UndertowGame` exposes `pause`, `resume`, `state`, `best`, `back` and `on(listener)`. The events are `start`, `hit` and `gameover`. Details are in the codebase skill. It was tested in Chromium: `back()` pauses during play and resumes when paused, and events fire.

## Already verified (desktop Chromium, software WebGL)

- Boots and runs with no console errors. Shaders compile.
- The offline `www/` build loads with every outside request blocked, and the font loads.
- Keyboard: steering, Shift boost, Space brake, pause, mute, restart with Space or Enter.
- Touch layout at 390×780 and 412×915 (phone emulation). Layout at 720×500 and 1280×720.
- Saves, the top-five list and the best-score message survive a reload.
- An automatic driver ran 4 minutes and over 9 km in 6 of 8 seeds. Doing nothing dies within 400–1,600 m.

## Known small issues

- The HUD doesn't use safe-area insets yet (needed for notches and edge-to-edge).
- On Windows desktop, tapping Shift five times can open Sticky Keys. Not relevant on Android.
- Steering sensitivity (58 px) was set on desktop and needs tuning by feel on phones.
- The render scale never goes back up after dropping. Consider letting it rise again after a minute of fast frames.
