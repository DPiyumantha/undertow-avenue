import sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))  # run from anywhere
js=''.join(open(f,encoding='utf-8').read() for f in ['1_shaders.js','2_models.js','3_render.js','4_game.js'])
wrap="if(!window.THREE)document.getElementById('load').textContent='The 3D library could not load. Check your connection and reload.';\nelse try{(()=>{'use strict';\n%s%s})()}catch(e){console.error(e);document.getElementById('load').textContent='This game needs WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari.'}"
p=open('page.html',encoding='utf-8').read()
open('../index.html','w',encoding='utf-8',newline='\n').write(p.replace('/*JS*/',wrap%(js,'')))
t="window.G={step,camera,draw,begin,hud,sn:()=>Math.min(...surges.map(g=>g.s-dist),999),obs:()=>obs.map(o=>[o.t,o.s-dist,o.x]),get s(){return{state,dist,speed,bx,by,air,hull,gap,boost,cause,q}},set(o){if('auto'in o)auto=o.auto;if('dist'in o){dist=o.dist;nextBlock=Math.floor(dist/80)-1;nextRow=dist+60;path=[{s:dist,x:0}];nextSurge=dist+230;nextKit=dist+90;nextCan=dist+60}if('key'in o)Object.assign(key,o.key);if('god'in o)hull=5;if('die'in o)die('Hit a drowned bus')},R};requestAnimationFrame=window.NORAF?()=>0:requestAnimationFrame;\n"
open('../test.html','w',encoding='utf-8',newline='\n').write(p.replace('/*JS*/',wrap%(js,t)).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','node_modules/three/build/three.min.js'))

# offline build for app wrappers: no network needed
import os,shutil
os.makedirs('../www/vendor',exist_ok=True);os.makedirs('../www/fonts',exist_ok=True)
shutil.copy('../node_modules/three/build/three.min.js','../www/vendor/three.min.js')
fc=''
for w in (600,800,900):
    shutil.copy(f'../node_modules/@fontsource/overpass/files/overpass-latin-{w}-normal.woff2',f'../www/fonts/overpass-latin-{w}-normal.woff2')
    fc+="@font-face{font-family:Overpass;font-style:normal;font-display:swap;font-weight:%d;src:url(overpass-latin-%d-normal.woff2) format('woff2')}\n"%(w,w)
open('../www/fonts/overpass.css','w',encoding='utf-8',newline='\n').write(fc)
o=p.replace('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@600;800;900&display=swap">','<link rel="stylesheet" href="fonts/overpass.css">')
o=o.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','vendor/three.min.js')
assert 'googleapis' not in o and 'jsdelivr' not in o
shutil.copy('native.js','../www/native.js')  # Android glue; inert in a browser
assert o.count('</script></body></html>')==1
o=o.replace('</script></body></html>','</script>\n<script src="native.js"></script></body></html>')
open('../www/index.html','w',encoding='utf-8',newline='\n').write(o.replace('/*JS*/',wrap%(js,'')))
