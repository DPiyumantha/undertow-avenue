---
name: mobile-game-qa
description: Test plan, device matrix and performance targets for the Undertow Avenue Android app. Use before every release candidate, and when investigating frame rate, heat, memory or rendering bugs on phones.
---

# Mobile QA for Undertow Avenue

## Device matrix (minimum)

| Tier | Example class | GPU family | Target |
|---|---|---|---|
| Low | 2–3 GB RAM, Android 10–12, budget chip | Mali-G52 / G57 class | 30+ fps on Low quality, no crash |
| Mid | 4–6 GB RAM, Android 13–15 | Adreno 6xx or Mali-G68 class | 60 fps on Medium |
| High | Recent flagship, Android 16 | Adreno 7xx / Immortalis | 60 fps on High (120 Hz screens: smooth, no judder) |
| Tablet | Any 10" Android tablet | any | layout fills the screen, HUD readable |

Also test one emulator image at the minimum supported API, for install and launch only. Emulator GPUs say nothing about real performance.

Use Firebase Test Lab or the Play pre-launch report to widen coverage.

## Measuring

- Attach Chrome DevTools at `chrome://inspect`. Record a Performance trace over 30 seconds of play, ideally in the storm or night section (2,000–4,000 m), which is the heaviest.
- In the console, `UndertowGame.state()` and the internal render scale help. To show fps on screen, add a debug overlay behind a flag that release builds don't include.
- Watch for: main-thread time over 16 ms, GPU-bound frames (fragment-heavy passes: water, composite, bloom), garbage-collection spikes, and the render scale falling to its floor in the first minute.
- Heat: 15 minutes of continuous play. Note frame rate at minute 1 and minute 15. Thermal throttling shows as a steady decline.
- Memory: play 20 runs back to back. The JS heap and GPU memory must not keep growing. Obstacles, blocks and signs are disposed in `drop()`. Check nothing leaks.

## Functional checklist (each release candidate)

- [ ] Fresh install opens to the start screen in under 3 s on mid-range, in airplane mode.
- [ ] Drag steering, the Boost button, pause and mute all work with one and two thumbs.
- [ ] Pickups (life ring, fuel can) collect and the HUD updates; near misses and jumps give boost.
- [ ] Big waves, falling rubble, toppling buildings, whirlpools and cross-currents all appear by about 1,500 m.
- [ ] Death plays the tsunami ending, shows the result card, and "Go again" works.
- [ ] Best score survives a force stop, a reboot and an app update (install the new version over the old).
- [ ] Back button: pauses during play, resumes when paused, minimises or exits on menus. It never loses a run silently.
- [ ] Home, recents, lock screen, an incoming call and a notification shade pull all pause the game and stop the sound.
- [ ] Rotation mid-run (if allowed) keeps the state and relays out the HUD.
- [ ] Notch, punch-hole and gesture bar: no control or text underneath them.
- [ ] Sound obeys mute, the media volume and silent mode as the owner wants.
- [ ] Text is readable at the largest system font size. The game uses px sizes, so check nothing important is clipped.
- [ ] TalkBack doesn't trap focus on the menus. The buttons have labels.
- [ ] No network requests at all (check in DevTools' Network tab), unless the owner approved a networked feature.

## Automated checks in this package

`game/tools/shot.py` and `offline.py` run in desktop Chromium. They catch build breaks, shader compile errors and logic regressions, not phone performance. Run them before every device test session.
