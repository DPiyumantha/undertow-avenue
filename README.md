# Undertow Avenue: Android handoff package

Everything needed to turn the Undertow Avenue browser game into an Android app on Google Play.

**Start with `MASTER_PROMPT.md`.** It is the brief for the developer, and the first message to give an AI coding agent if they use one.

## Contents

```
MASTER_PROMPT.md               The brief: goal, rules, approach, phases, acceptance criteria
skills/                        Instructions an AI agent (or a person) follows for each area
  undertow-codebase/           How the game code is organised, built, tested; invariants
  android-webview-game-wrapper/  Capacitor wrapper, back button, haptics, full screen, safe areas
  mobile-game-qa/              Device matrix, performance targets, test checklist
  play-store-release/          Signing, AAB, Play Console forms, closed testing, updates
docs/
  GAME_DESIGN.md               How the game plays, with the real numbers
  TECHNICAL_NOTES.md           Rendering pipeline, what's verified, what isn't, quality levels
  DECISIONS_FOR_OWNER.md       Questions the owner must answer first
  PLAY_STORE_CHECKLIST.md      Launch checklist
  STORE_LISTING_DRAFT.md       Listing text and a privacy policy draft
game/
  www/                         The offline build to put inside the app (ready to use)
  src/                         Source + build.py
  web/index.html               The published web version (loads from CDNs; not for the app)
  tools/                       Automated browser checks (Playwright)
  package.json                 three.js and font versions for rebuilding
  THIRD_PARTY_LICENSES.md
reference/screenshots/         How the game should look (desktop browser captures)
```

To use the skills with Claude Code, copy each folder in `skills/` into the project's `.claude/skills/` folder. Other agents can simply be told to read them.

## Skills the developer needs

- **Android:** Android Studio, Gradle, the manifest, `MainActivity` (Kotlin or Java), signing and App Bundles.
- **Capacitor or WebView apps:** wrapping a web build, native plugins, debugging the WebView with `chrome://inspect`.
- **Web and graphics:** reading plain JavaScript and basic GLSL shaders; profiling WebGL performance (fill rate, render targets, MSAA on mobile GPUs).
- **Google Play:** Play Console, testing tracks, Data safety, content rating, the closed-testing rule for new personal accounts.
- **Testing:** access to real low, mid and high-end Android phones.

A three.js or game-engine background helps but isn't required. The game logic is finished.

## Rough timeline

| Phase | Effort | Calendar |
|---|---|---|
| 0. Set up and owner decisions | 0.5 day | |
| 1. Wrap with Capacitor | 1 day | |
| 2. Native behaviour | 1–2 days | |
| 3. Performance on real phones | 2–4 days | |
| 4. Mobile polish | 1–2 days | |
| 5. Release | 1–2 days of work | about 2–3 weeks, mainly Google's 14-day closed test (personal accounts) and review |

That is about 6–11 developer days. It could be more if phone performance needs deeper work, because the game has only been tested in desktop browsers.

## Quick start

```
cd game
npm install                 # only needed to rebuild
python3 src/build.py        # rebuilds www/, web build and test build
cd www && python3 -m http.server 8000   # play at http://localhost:8000
```

Facts about Google Play (target SDK, testing rule, policies) were checked in December 2026. Re-check them before launch.
