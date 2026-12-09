from pathlib import Path
GAME=Path(__file__).resolve().parents[1]
OUT=GAME/'tools'/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import http.server,threading,functools
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(GAME/'www')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':412,'height':915},has_touch=True,is_mobile=True,device_scale_factor=2);ext=[]
    c.route('**/*',lambda r:(ext.append(r.request.url),r.abort()) if not r.request.url.startswith('http://127.0.0.1') else r.continue_())
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.message));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:8765/index.html');pg.wait_for_function('!document.getElementById("load")',timeout=90000)
    print('font loaded:',pg.evaluate("document.fonts.check('900 40px Overpass')"))
    pg.evaluate("window.EV=[];UndertowGame.on((n,d)=>EV.push(n))")
    pg.tap('#play');pg.wait_for_timeout(2500);print('state',pg.evaluate('UndertowGame.state()'))
    print('back->',pg.evaluate('UndertowGame.back()'),pg.evaluate('UndertowGame.state()'),pg.is_visible('#pause'))
    print('back->',pg.evaluate('UndertowGame.back()'),pg.evaluate('UndertowGame.state()'))
    pg.wait_for_timeout(1500);pg.screenshot(path=str(OUT/'offline.png'))
    print('events',pg.evaluate('EV'),'external requests',ext,'errors',errs);b.close()
srv.shutdown()
