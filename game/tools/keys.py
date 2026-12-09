from pathlib import Path
GAME=Path(__file__).resolve().parents[1]
OUT=GAME/'tools'/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':720,'height':500});errs=[];pg.on('pageerror',lambda e:errs.append(e.message))
    pg.goto((GAME/'test.html').as_uri(),wait_until='commit');pg.wait_for_function('window.G&&!document.getElementById("load")',timeout=90000)
    pg.screenshot(path=str(OUT/'k.png'));pg.evaluate("addEventListener('keydown',e=>(window.L=window.L||[]).push([e.code,e.ctrlKey,e.defaultPrevented]))")
    pg.click('#play');pg.wait_for_timeout(2500);g=lambda:{k:round(v,2) for k,v in pg.evaluate('G.s').items() if k in('speed','boost','bx')}
    print('start',g());pg.keyboard.down('Shift');pg.keyboard.down('d');pg.wait_for_timeout(2000);print('shift+D',g());pg.keyboard.up('d');pg.keyboard.down('a');pg.wait_for_timeout(300);pg.keyboard.up('a');pg.keyboard.up('Shift')
    pg.keyboard.down('Space');pg.wait_for_timeout(3000);print('space',g());pg.keyboard.up('Space');print(pg.evaluate('L'),errs);b.close()
