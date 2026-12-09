from pathlib import Path
GAME=Path(__file__).resolve().parents[1]
OUT=GAME/'tools'/'out';OUT.mkdir(exist_ok=True)
import sys,json,time
from playwright.sync_api import sync_playwright
# usage: shot.py WxH name:js name:js ...
w,h=map(int,sys.argv[1].split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':w,'height':h},has_touch=w<500,is_mobile=w<500)
    pg.on('console',lambda m:print('LOG',m.type,m.text[:900]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    pg.on('pageerror',lambda e:print('ERR',e.stack[:900]))
    pg.add_init_script('window.NORAF=1')
    pg.goto((GAME/'test.html').as_uri(),wait_until='commit')
    try: pg.wait_for_function('window.G&&!document.getElementById("load")',timeout=90000)
    except Exception as e: print('boot fail',e); pg.screenshot(path=str(OUT/'fail.png')); sys.exit()
    pg.evaluate("window.run=(t,d)=>{const n=Math.round(t*60);for(let i=0;i<n;i++){G.step(1/60);G.camera(1/60)}G.hud();if(d!==0)G.draw();return G.s}")
    for a in sys.argv[2:]:
        n,j=a.split(':',1); t=time.time(); r=pg.evaluate(j); print(n,json.dumps(r),round(time.time()-t,1))
        if not n.startswith('_'): pg.screenshot(path=str(OUT/f'{n}.png'),timeout=90000)
    b.close()
