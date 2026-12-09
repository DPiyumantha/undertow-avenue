# Automated checks

Desktop Chromium checks via Playwright. They catch build breaks, shader errors and logic bugs. They don't measure phone performance.

Setup (once):
```
cd game && npm install && python3 src/build.py
pip install playwright && python3 -m playwright install chromium
```

Run from anywhere. Screenshots go to `game/tools/out/`.

| Script | What it checks |
|---|---|
| `offline.py` | Serves `www/` with every outside request blocked, in phone emulation. Checks the font loads, a run starts, the `UndertowGame.back()` pause and resume, events, and no errors or outside requests. |
| `keys.py` | Keyboard: Shift boosts, Space brakes, steering. |
| `live.py` | Real input timing: pause, death, result screen, saved score, restart, reload. |
| `shot.py WxH name:js ...` | Drives `test.html` through the `window.G` hook and screenshots each step. Names starting with `_` aren't captured. |

Examples:
```
python3 game/tools/shot.py 1280x720 'menu:run(1)' 'play:(G.begin(),G.set({auto:true}),run(6))' 'night:(G.set({dist:3500,god:1}),run(3))'
python3 game/tools/shot.py 1280x720 '_fair:(()=>{const o=[];for(let k=0;k<4;k++){G.begin();G.set({auto:true});let t=0;while(G.s.state=="play"&&t<120){run(.1,0);t+=.1}o.push([G.s.dist|0,G.s.cause])}return o})()'
```
`run(seconds, draw)` steps the simulation at 60 Hz; `G.set({auto:true})` turns on the autopilot that follows the guaranteed safe line; `G.set({dist:N})` jumps ahead; `{god:1}` refills the hull; `{die:1}` ends the run.

Rendering uses SwiftShader (software WebGL), so it is slow, and the visuals differ slightly from a real GPU.
