# Master prompt: launch Undertow Avenue on Google Play

Give this whole file to the developer, and to any AI coding agent they use (Claude Code or similar) as its first message. Open the agent in the root of this package so it can read the `skills/`, `docs/` and `game/` folders.

---

## Your role and the goal

You are the Android developer taking an existing, finished browser game to a **published Android app on Google Play**. The game already works. Your job is to wrap it, make it feel native on phones, make it fast on real devices, and get it through Google Play review.

**Success means:** the game is live on Google Play's production track, installs and runs offline on Android 7.0+ phones with WebGL 2, plays at a steady 60 fps on mid-range phones (at least 30 fps on low-end ones), and keeps players' best scores between sessions and app updates.

## What already exists

**Undertow Avenue** is an endless 3D runner. A tsunami has flooded New York. The player steers a rescue boat up a flooded Seventh Avenue, dodging floating cars, buses, containers, rubble, toppling buildings, whirlpools and cross-currents while the tsunami chases them. The score is the number of metres survived. Best score and top five runs are saved on the device.

- Plain JavaScript and WebGL 2 with **three.js r160**. No framework, no bundler, no server and no network calls.
- Every model, texture and sound is generated in code. There are **no image or audio files**.
- The whole game is about 80 KB of code. With three.js and the fonts, the offline build is about 0.8 MB.
- It already supports touch (drag to steer, a Boost button), keyboard, pause, mute, automatic resolution scaling and window resizing.
- Read `docs/GAME_DESIGN.md` for how it plays, and `docs/TECHNICAL_NOTES.md` for how it is built.

**Important:** all testing so far ran in desktop Chromium with software rendering. **It has never run on a real phone GPU.** Expect to find and fix performance and rendering issues on real devices. That is a main part of this job.

## What is in this package

| Path | What it is |
|---|---|
| `game/www/` | **The offline web build. This is what goes inside the app.** three.js and fonts are bundled locally. |
| `game/src/` | The source, split into four JS files plus the HTML shell. `build.py` rebuilds everything. |
| `game/web/index.html` | The published web version, which loads three.js and fonts from CDNs. Don't ship this one in the app. |
| `game/tools/` | Automated browser tests and a screenshot harness (Playwright). |
| `skills/` | Four skill files for an AI agent: the codebase, the Android wrapper, mobile QA and Play Store release. |
| `docs/` | Game design, technical notes, the Play Store checklist, a store listing draft with a privacy policy draft, and the owner's decisions. |
| `reference/screenshots/` | Captures from the browser version, to show what correct rendering looks like. |

## Non-negotiable rules

1. **Keep the game as it is.** Don't change gameplay, balance, visuals or controls unless the owner asks, or unless a change is needed for performance on a phone. Then explain it and make it optional where you can.
2. **Fully offline.** The app must not load anything from the internet. Ship `game/www/` as the web assets.
3. **No new permissions.** The game needs none. Don't add INTERNET either, unless the owner approves ads, analytics or crash reporting.
4. **No data collection by default.** No analytics, ads or crash SDKs unless the owner approves them in writing. Each one changes the Data safety form and the privacy policy.
5. **Edit the source, not the build output.** Change files in `game/src/`, then run `python3 game/src/build.py`. Never hand-edit `game/www/index.html`.
6. **Keep saved scores.** The localStorage key is `undertow-avenue`. Never rename it, and never write a migration that can lose a best score.
7. **Meet Google Play's current target API level.** As of this writing, new apps must target Android 16 (API level 36). Check the current requirement before you submit.
8. **Ship an Android App Bundle (.aab), signed with an upload key, enrolled in Play App Signing.** Never commit a keystore or its passwords.
9. **Ask the owner** about every item in `docs/DECISIONS_FOR_OWNER.md` before you rely on it. Don't guess the app name, package name or monetization.

## Recommended approach

Wrap `game/www/` with **Capacitor (current major version, v8 at the time of writing)**. Capacitor's Android target SDK follows its major version, so use the version that matches Google's current requirement.

Why Capacitor:
- It ships the web files inside the APK/AAB, so the game works offline.
- It gives JavaScript access to native features (back button, haptics, keep-awake, app lifecycle) through maintained plugins.
- It is a normal Android Studio project for signing and release.

Alternatives, and why not:
- **Trusted Web Activity:** needs the game hosted on your own domain, and offline play needs a service worker. More moving parts for no gain here.
- **Hand-written WebView app:** possible, but you'd rebuild what Capacitor already does.
- **Porting to Unity, Godot or native:** a full rewrite. Not justified.

See `skills/android-webview-game-wrapper/SKILL.md` for the exact steps and config.

## Work plan

Do the phases in order. Each phase ends with acceptance criteria. Show the owner the result before moving on.

### Phase 0: Set up and understand (half a day)
- Read `README.md`, this file, the four skills and the `docs/` folder.
- Open `game/www/index.html` through a local web server (`python3 -m http.server` inside `game/www`) in desktop Chrome, and play it.
- Run the automated checks in `game/tools/` (see `game/tools/README.md`).
- Collect the owner's answers to `docs/DECISIONS_FOR_OWNER.md`.

**Accept when:** the game runs locally, the tests pass, and every owner decision is answered or has an agreed default.

### Phase 1: Wrap it (1 day)
- Create the Capacitor project. Set `webDir` to the copied `www` folder, and set the agreed `appId` and `appName`.
- Add the Android platform, then build and run on a real phone and on an emulator.
- Check WebGL 2 works in the Android System WebView.

**Accept when:** a debug build installs, opens straight into the start screen, plays a full run with touch controls, and works in airplane mode.

### Phase 2: Native behaviour (1–2 days)
Use the bridge the game exposes as `window.UndertowGame` (see `docs/TECHNICAL_NOTES.md`):
- **Back button:** call `UndertowGame.back()`. If it returns `true`, the game handled it (it pauses during play, or resumes from pause). If it returns `false`, the player is on the start or end screen, so minimise or exit the app.
- **App goes to background:** call `UndertowGame.pause()`. The game also pauses itself on `visibilitychange`. Check that sound stops.
- **Haptics:** subscribe with `UndertowGame.on((name, data) => ...)`. Vibrate lightly on `hit` and strongly on `gameover`. Let players turn this off if you add a settings screen.
- **Keep the screen awake** while `UndertowGame.state()` is `play`, and release it otherwise.
- **Full screen:** immersive mode, status and navigation bars hidden, edge-to-edge.
- **Safe areas:** the HUD is positioned with fixed offsets and doesn't use `env(safe-area-inset-*)` yet. Add insets in `game/src/page.html` so nothing sits under a notch, camera hole or gesture bar.
- **Orientation:** follow the owner's decision. The game lays out for both portrait and landscape.
- **Splash screen and icon:** a simple splash in the game's colours (dark teal `#12302d`, street-sign green `#00633f`, rescue orange `#ff5a1f`). The owner supplies or approves the final icon.
- **WebView too old or no WebGL 2:** the game already shows a message. Check that it reads well, and consider linking to the Android System WebView listing on Play.

**Accept when:** back, home, recents, screen lock, rotation and incoming calls all behave correctly; nothing is hidden behind the notch or gesture bar; haptics and keep-awake work.

### Phase 3: Performance on real phones (2–4 days)
- Test the device matrix in `skills/mobile-game-qa/SKILL.md`: at least one low-end Mali GPU, one mid-range Adreno and one recent flagship.
- Profile through `chrome://inspect`. The game already lowers its resolution when frames run slow (`q` in `3_render.js`). Tune its limits for phones and add a lower floor if needed.
- Likely costs on phones: the planar water reflection (rendered at half resolution, every frame on fast devices), the bloom passes, the full-screen composite with lens effects, and 2,400 particles. Add a **quality setting** (High, Medium, Low) that turns these down. Medium should be the default on mid-range phones.
- Check heat and battery over a 15-minute session, and check memory doesn't grow across 20 restarts.

**Accept when:** 60 fps on mid-range, at least 30 fps on low-end on Low quality, no crashes in 30 minutes of play, and memory stays flat across restarts.

### Phase 4: Mobile polish (1–2 days)
- A small settings panel: sound, haptics, quality. Store these in the same localStorage object as the scores, under new keys.
- A privacy policy link inside the app, for example on the start screen. Google Play requires one.
- Tune touch steering sensitivity on real phones. It is currently 58 px of drag for full lock.
- Confirm Android back never exits mid-run without pausing first.
- Optional, if the owner wants it: Google Play Games Services leaderboards. This needs network access and changes Data safety, so get approval first.

**Accept when:** the owner has played a release build on their own phone and signed off.

### Phase 5: Release (about 2–3 weeks, mostly waiting)
Follow `skills/play-store-release/SKILL.md` and `docs/PLAY_STORE_CHECKLIST.md`:
- Signing, versionCode and versionName, and a release AAB.
- Store listing (draft in `docs/STORE_LISTING_DRAFT.md`), screenshots captured from real phones, a 512×512 icon and a 1024×500 feature graphic.
- Data safety, content rating questionnaire, target audience, privacy policy URL, ads declaration.
- **If the owner has a personal developer account created after 13 November 2023,** Google requires a closed test with at least 12 testers who stay opted in for 14 days in a row before you can apply for production. Recruit testers early.
- Read the pre-launch report and fix what it finds. Then roll out to production in stages.

**Accept when:** the app is live in production, and the owner has the signing details stored safely and a written release guide for future updates.

## Deliverables

1. The Android project in a git repository the owner controls, with a README on how to build and release.
2. Changes to `game/src/` as clear commits, with the build rebuilt.
3. A signed release AAB, and the Play listing set up in the owner's Play Console.
4. A short test report: devices, fps, issues found and fixed.
5. Handover: where the upload key and passwords are kept (owner-controlled storage), and how to ship an update.

## Rules for an AI coding agent working on this

- Read the relevant `skills/*/SKILL.md` before each phase.
- Make the smallest change that solves the problem. This is a finished game, not a rewrite.
- After every change to `game/src/`, run `python3 game/src/build.py` and the checks in `game/tools/`.
- The JavaScript wave function `height()` in `4_game.js` must stay identical to the shader function `H()` in `1_shaders.js`. The boat rides `height()` while players see `H()`. Change both or neither.
- Never put secrets, keystores or passwords in the repository or in chat logs.
- Stop and ask the owner before anything irreversible: publishing to production, changing the package name after upload, enabling ads or analytics, or changing the save format.
- Report what you verified on a real device and what you only checked in an emulator.
