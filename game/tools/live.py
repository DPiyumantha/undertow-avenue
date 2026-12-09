from pathlib import Path
GAME=Path(__file__).resolve().parents[1]
OUT=GAME/'tools'/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':720,'height':500});pg=c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(e.message));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
    pg.goto((GAME/'test.html').as_uri(),wait_until='commit');pg.wait_for_function('window.G&&!document.getElementById("load")',timeout=90000)
    pg.click('#play');pg.wait_for_timeout(3000);x0=pg.evaluate('G.s');pg.keyboard.down('ArrowRight');pg.keyboard.down('Shift');pg.wait_for_timeout(1500);x1=pg.evaluate('G.s');pg.keyboard.up('ArrowRight');pg.keyboard.up('Shift')
    print(x0['bx'],x1['bx'],x0['boost'],x1['boost'],x1['dist'],x1['q'])
    pg.keyboard.press('p');d=pg.evaluate('G.s.dist');pg.wait_for_timeout(600);print('paused',d==pg.evaluate('G.s.dist'),pg.is_visible('#pause'));pg.screenshot(path=str(OUT/'pause.png'));pg.click('#res');pg.wait_for_timeout(300)
    pg.evaluate('G.set({die:1})');pg.wait_for_selector('#over',state='visible',timeout=60000);print(pg.inner_text('#over'));print(pg.evaluate('localStorage["undertow-avenue"]'))
    pg.wait_for_timeout(800);pg.keyboard.press('Enter');pg.wait_for_timeout(500);print(pg.evaluate('G.s.state'))
    pg.reload(wait_until='commit');pg.wait_for_function('window.G&&!document.getElementById("load")',timeout=90000);print('after reload:',pg.inner_text('#sb'));pg.screenshot(path=str(OUT/'m720.png'));print('errors',errs);b.close()
