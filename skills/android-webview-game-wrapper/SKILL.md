---
name: android-webview-game-wrapper
description: Wrap the offline Undertow Avenue web build (game/www) as an Android app with Capacitor, and wire up the back button, lifecycle, haptics, keep-awake, full screen and safe areas. Use when creating or changing the Android project.
---

# Wrapping the game as an Android app with Capacitor

Check the Capacitor docs for the current major version before starting. As of late 2026, Capacitor 8 is current, targets Android SDK 36, and needs a WebView based on Chrome 60 or later. Each Capacitor major version is tied to one target SDK, so upgrade Capacitor to meet Google Play's yearly target-SDK deadline.

## 1. Create the project

Use a separate repository for the app, next to the game source.

```
mkdir undertow-android && cd undertow-android
npm init -y
npm i @capacitor/core @capacitor/cli @capacitor/android
npm i @capacitor/app @capacitor/haptics @capacitor/splash-screen @capacitor/status-bar
npm i @capacitor-community/keep-awake        # community plugin; check it supports your Capacitor version
npx cap init "<App name>" "<app.id.from.owner>" --web-dir www
cp -r ../game/www ./www                       # or script this copy after every game build
npx cap add android
npx cap sync android
npx cap open android
```

`capacitor.config.json` essentials:

```json
{
  "appId": "<app.id.from.owner>",
  "appName": "<App name>",
  "webDir": "www",
  "android": { "webContentsDebuggingEnabled": false },
  "plugins": { "SplashScreen": { "launchShowDuration": 600, "backgroundColor": "#12302d", "showSpinner": false } }
}
```

Turn `webContentsDebuggingEnabled` on in debug builds only.

Never change `appId` after the first upload to Play. It becomes the permanent package name.

## 2. Glue script

The game is one inline script, so don't change its structure. Add a small `www/native.js` and load it from `index.html` after the game script. Do this through `game/src/page.html` and `build.py`, so it survives rebuilds, and have the wrapper copy step add the file. Sketch:

```js
(() => {
  const C = window.Capacitor; if (!C || !C.isNativePlatform()) return;
  const { App, Haptics, KeepAwake } = C.Plugins;   // or import the ES modules if you add a bundler
  const G = () => window.UndertowGame;

  App.addListener('backButton', () => { if (!G() || !G().back()) App.minimizeApp(); });
  App.addListener('appStateChange', ({ isActive }) => { if (!isActive && G()) G().pause(); });
  App.addListener('pause', () => G() && G().pause());

  const wait = setInterval(() => { if (!G()) return; clearInterval(wait);
    G().on((name) => {
      if (name === 'hit') Haptics.impact({ style: 'MEDIUM' }).catch(() => {});
      if (name === 'gameover') Haptics.vibrate({ duration: 220 }).catch(() => {});
      if (name === 'start') KeepAwake?.keepAwake().catch(() => {});
      if (name === 'gameover') KeepAwake?.allowSleep().catch(() => {});
    });
  }, 100);
})();
```

Without a bundler, plugin access through `Capacitor.Plugins` depends on how plugins register in your Capacitor version. If a plugin is missing there, add a tiny bundle step (esbuild) for `native.js`. Check this on a device.

Decide with the owner whether back on the start screen minimises the app (`App.minimizeApp()`, the usual for games) or exits it (`App.exitApp()`).

## 3. Full screen and safe areas

- Hide the system bars for immersive play. In `MainActivity`, use AndroidX `WindowCompat.getInsetsController(window, window.decorView)` with `hide(WindowInsetsCompat.Type.systemBars())` and `systemBarsBehavior = BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`. Reapply in `onWindowFocusChanged`.
- Apps targeting Android 15+ are drawn edge to edge. The game's HUD currently uses fixed offsets, so add `env(safe-area-inset-*)` padding in `game/src/page.html`: `.odo`, `.tr`, `.gauges`, `#boost`, `.screen`. Check that the WebView reports insets in your Capacitor version. If it doesn't, pass them in from native code as CSS variables.
- Set `android:screenOrientation` in the manifest to match the owner's decision: `fullSensor` for both, `sensorPortrait` or `sensorLandscape` to lock. The game resizes itself when the orientation changes.

## 4. WebView facts that matter for this game

- It needs **WebGL 2**. On Android 10+ the renderer is the Android System WebView, which updates through Play. Very old or never-updated WebViews may lack WebGL 2, and the game then shows its own message.
- WebAudio starts after the first tap ("Start the engine"). That already satisfies the gesture rule.
- localStorage persists in the app's data. It is lost if the user clears data or uninstalls. If the owner wants scores to survive a reinstall, back them up with Android Auto Backup (on by default for app data) or mirror them to `@capacitor/preferences`. Don't change the existing key.
- Keep hardware acceleration on (the default).

## 5. Build and run

- Debug: `npx cap run android`, or Run in Android Studio on a USB-connected phone. Debug the WebView at `chrome://inspect` on your computer.
- Release: see the `play-store-release` skill.
- After each game change: rebuild the game, copy `www`, run `npx cap sync android`, then build.
