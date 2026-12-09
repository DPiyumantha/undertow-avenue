// Android glue for the Capacitor app. Loaded only by the offline build (www/).
// Does nothing in a normal browser.
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const { App, Haptics, KeepAwake } = P;
  const G = () => window.UndertowGame;
  const quiet = (p) => p && p.catch && p.catch(() => {});

  if (App) {
    // Back: the game pauses or resumes during a run; on the start and result screens, minimise.
    App.addListener('backButton', () => { const g = G(); if (!g || !g.back()) quiet(App.minimizeApp()); });
    App.addListener('appStateChange', ({ isActive }) => { if (!isActive && G()) G().pause(); });
    App.addListener('pause', () => { if (G()) G().pause(); });
  }

  // Keep the screen on only while a run is actually being played.
  let awake = false;
  const setAwake = (on) => {
    if (on === awake || !KeepAwake) return;
    awake = on;
    quiet(on ? KeepAwake.keepAwake() : KeepAwake.allowSleep());
  };

  const hook = () => {
    const g = G();
    if (!g) return false;
    g.on((name) => {
      if (!Haptics) return;
      if (name === 'hit') quiet(Haptics.impact({ style: 'MEDIUM' }));
      if (name === 'gameover') quiet(Haptics.vibrate({ duration: 220 }));
    });
    return true;
  };
  const wait = setInterval(() => { if (hook()) clearInterval(wait); }, 100);
  setInterval(() => { const g = G(); setAwake(!!g && g.state() === 'play'); }, 500);
})();
