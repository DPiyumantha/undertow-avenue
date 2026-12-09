// ---------- world state ----------
const REDUCE=calm?.15:1;let state='menu',dist=0,T=0,speed=0,bx=0,by=0,vx=0,vy=0,air=false,airT=0,hull=5,boost=.5,gap=62,inv=0,shake=0,yaw=0,roll=0,pitch=0,deadT=0,cause='',camK=1,seen={},bestMark=0;
let obs=[],items=[],blocks=[],signs=[],surges=[],whirls=[],crosses=[],nextRow=0,nextBlock=0,safe=0,nextSurge=0,nextKit=0,nextCan=0,flashT=6,path=[],trailD=0;
const key={l:0,r:0,u:0,d:0};let drag=null,dragV=0,tb=false,auto=false;
const PF={cab:car('#ffc400',true),red:car('#a3211a'),grey:car('#9fb0b4'),bus:bus('#e9eeee','#1763b5'),sbus:bus('#ffb300','#1a1a1a'),c1:box20('#c43a22'),c2:box20('#1d6f8f'),c3:box20('#2f8a4e'),r1:rubble(7,1.7),r2:rubble(9,1.3),gird:girders(),tank:tower2(),cart:cart(),crate:crate(),buoy:buoy(),kit:kit(),can:can()};
// half sizes for collision, height, damage, draught, how much it floats
const TY={cab:{g:['cab','cab','cab','grey','red'],hx:1.0,hz:2.35,top:1.3,dmg:1,y:-.75,fl:1},bus:{g:['bus','sbus'],hx:1.35,hz:5.8,top:2.5,dmg:2,y:-1.0,fl:.5},box:{g:['c1','c2','c3'],hx:1.25,hz:3.05,top:1.6,dmg:1,y:-.9,fl:1},rock:{g:['r1','r2'],hx:2.2,hz:2.1,top:2.1,dmg:2,y:-.2,fl:0},gird:{g:['gird'],hx:1.9,hz:3,top:1.6,dmg:1,y:-.5,fl:.3},tank:{g:['tank'],hx:2.4,hz:2.6,top:1.7,dmg:1,y:-.2,fl:1},cart:{g:['cart'],hx:.8,hz:1,top:1.6,dmg:0,y:-.3,fl:1},crate:{g:['crate'],hx:1.3,hz:1.1,top:.6,dmg:0,y:-.15,fl:1}};
const boat=mesh(boatGeo()),pilot=mesh(pilotGeo());pilot.position.set(0,.92,.35);const bg=new THREE.Group();bg.add(boat,pilot);scene.add(bg);
const ringM=new THREE.MeshBasicMaterial({color:new THREE.Color(3,.35,.1),transparent:true,opacity:.9,depthTest:false,fog:false}),ringG=new THREE.RingGeometry(2.2,2.7,32).rotateX(-Math.PI/2);

function height(x,rel){const s=dist+rel;let h=0;for(const w of WV)h+=w[3]*Math.sin(w[0]*x+w[1]*KS*s+w[2]*T);h*=U.uAmp.value;
 for(const g of surges){const d=s-g.s+Math.sin(x*.23+g.p)*1.1,w=d<0?4.6:10;h+=g.a*Math.exp(-d*d/(w*w))}
 for(const k of whirls){const a=x-k.x,b=s-k.s;h-=1.9*Math.exp(-(a*a+b*b)/(k.r*k.r*.3))}return h}
const diff=()=>1-Math.exp(-dist/2600),cruise=()=>23+27*(1-Math.exp(-dist/3600)),street=d=>34+Math.floor((d+6)/80);
let sayT=0;function say(t,d=1.4){$('say').textContent=t;$('say').classList.add('on');sayT=d}
const drop=(o,dis)=>{scene.remove(o.m);if(o.ring)scene.remove(o.ring);if(dis)o.m.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material&&c.material.map){c.material.map.dispose();c.material.dispose()}})};

// ---------- building the road ahead ----------
function addOb(t,x,s,o={}){const k=TY[t],m=new THREE.Mesh(PF[pick(k.g)],worldMat),ob={t,k,x,s,x0:x,m,r:o.r??(t=='bus'?rnd(-.35,.35):t=='rock'?rnd(TAU):rnd(-.9,.9)),ph:rnd(TAU),vx:0,vs:0,spin:0,dr:o.dr||0,y:0,...o};
 ob.rx=t=='bus'?rnd(-.16,.16):t=='rock'?0:rnd(-.16,.16);ob.rz=t=='rock'?0:rnd(-.2,.2);ob.m.rotation.order='YXZ';scene.add(m);obs.push(ob);return ob}
const ext=k=>Math.max(k.hx,k.hz*.62);
function rowAt(s){const D=1-Math.exp(-s/2600),sp=mix(44,35,D),v=23+27*(1-Math.exp(-s/3600)),reach=Math.min(9.5,.52*sp/v*(14+v*.1)),loc=((s%80)+80)%80;
 safe=clamp(safe+rnd(-reach,reach),-10.5,10.5);
 const hw=mix(3.9,2.9,D),r=Math.random();
 if(s>420&&r<.10+.04*D&&loc>16&&loc<62&&!obs.some(o=>o.lean&&s-o.s<200)){const sd=safe>0?-1:1;safe=-sd*clamp(Math.abs(safe),5,10);lean(sd,s);path.push({s:s-8,x:safe},{s:s+9,x:safe});nextRow=s+sp+14;return}
 path.push({s,x:safe});
 const clear=(x,e)=>Math.abs(x-safe)>hw+e;let n=1+(Math.random()<.45+.5*D)+(Math.random()<.5*D)+(Math.random()<.3*D);
 if(s>650&&r>.90&&whirls.every(w=>s-w.s>150)){const x=safe>0?rnd(-9,-5):rnd(5,9);if(Math.abs(x-safe)>7.5){whirls.push({x,s,r:5.2});n=0}}
 const used=[];for(let i=0,tr=0;i<n&&tr<30;tr++){const t=pick(s<260?['cab','cab','cab','crate','box']:['cab','cab','cab','box','box','bus','rock','rock','gird','tank','cart','crate']),e=ext(TY[t]),x=rnd(-W+1+e*.6,W-1-e*.6),z=s+rnd(-5,5);
  if(!clear(x,e)||used.some(u=>Math.abs(u[0]-x)<u[1]+e+.6))continue;used.push([x,e]);i++;
  if(t=='rock'&&s>500&&Math.random()<.55){addOb('rock',x,z,{fall:1,y:60,vy:0});continue}
  const room=Math.abs(x-safe)-hw-e;addOb(t,x,z,{dr:TY[t].fl==1?Math.min(room,2.4)*(Math.random()<.6?1:0):0})}
 nextRow=s+sp*rnd(.9,1.12)}
function lean(sd,s){const g=new Geo(),ty=pick([1,2,4]),L=50,dp=13;g.box(sd*6,L/2,0,12,L,dp,pick(ty==1?BRICK:ty==2?STONE:CONC),[ty,rnd(90),.6],WIN[ty]);g.box(sd*6,L+.4,0,12.8,.9,dp+.8,'#8d8578');tank(g,sd*6,L+.6,0,1.2);
 for(let i=0;i<26;i++){const z=rnd(-dp/2,dp/2),y=rnd(0,.6)*L;g.rod([sd*.1,y,z],[-sd*rnd(.4,1.6),y+rnd(-1,1),z+rnd(-.6,.6)],.06,'#5b301f',[0,.2,0],4)}
 const m=mesh(g);m.position.set(sd*(W-.3),-3,0);m.frustumCulled=false;scene.add(m);obs.push({t:'lean',lean:1,sd,s,m,hz:dp/2,th:Math.PI/2,x:sd*9,k:{dmg:2}})}
function addBlock(i){const st=34+i,m=mesh(cityBlock(st));m.s=i*80;scene.add(m);blocks.push({s:i*80,m});
 // gantry with street sign and signals at the cross street
 if(i<1)return;const g=new Geo(),y=9.6,sd=i%2?1:-1;g.rod([sd*(W-.4),-4,0],[sd*(W-.6),y+.8,0],.17,'#2b3431',[0,.5,0],8);g.rod([sd*(W-.5),y+.5,0],[-sd*3.5,y+1.4,0],.11,'#2b3431',[0,.5,0],7);
 for(const x of[-2,5.6]){const X=sd*x;g.box(X,y+.1,0,.55,1.55,.45,'#f0b400',[0,.4,0]);['#ff2a14','#3a2a00','#02261a'].forEach((c,k)=>g.cyl(X,y+.58-k*.48,.24,.16,.16,.08,c,[0,.4,k?0:5],12,Math.PI/2));g.rod([X,y+.8,0],[X,y+1.35,0],.05,'#222')}
 const gr=mesh(g),p=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:signTex('W '+(st)+' St'),color:new THREE.Color(.62,.62,.62)}));p.position.set(sd*2,y+.15,.12);gr.add(p);gr.rotation.z=rnd(-.03,.03);scene.add(gr);signs.push({s:i*80-6,m:gr});
 if(i*80>560&&Math.random()<.42)crosses.push({s:i*80,d:pick([-1,1])})}
function addItem(t,s,x=safe){const m=new THREE.Mesh(PF[t],worldMat);scene.add(m);items.push({t,s,x:clamp(x+rnd(-1.5,1.5),-11,11),m})}
function reset(){[...obs].forEach(o=>drop(o,o.lean));items.forEach(o=>drop(o));blocks.forEach(o=>drop(o,1));signs.forEach(o=>drop(o,1));obs=[];items=[];blocks=[];signs=[];surges=[];whirls=[];crosses=[];path=[{s:0,x:0}];
 dist=0;speed=0;bx=by=vx=vy=0;air=false;hull=5;boost=.5;gap=62;inv=0;yaw=roll=0;safe=0;nextRow=120;nextBlock=-2;nextSurge=230;nextKit=480;nextCan=200;deadT=0;PU.drown.value=0;bg.visible=true;trail.forEach(v=>v.set(0,0));
 bestMark=save.best;if(bestMark>60)for(let x=-13;x<14;x+=3.2){const m=new THREE.Mesh(PF.buoy,worldMat);scene.add(m);items.push({t:'buoy',s:bestMark,x,m})}ahead()}
function ahead(){while(nextBlock*80<dist+640)addBlock(nextBlock++);while(nextRow<dist+430)rowAt(nextRow);
 if(nextKit<dist+300){addItem('kit',nextKit,at(nextKit));nextKit+=rnd(520,760)}if(nextCan<dist+300){addItem('can',nextCan,at(nextCan));nextCan+=rnd(210,330)}
 if(dist>nextSurge-230&&state=='play'){const n=dist>1500&&Math.random()<.35?2:1;for(let i=0;i<n;i++)surges.push({s:dist+300+i*34,a:0,A:mix(2.7,4.3,diff())*rnd(.85,1.1),p:rnd(TAU)});nextSurge=dist+230+mix(330,250,diff())*rnd(.8,1.3)}}
function at(s){for(let i=path.length-1;i>0;i--){const a=path[i-1],b=path[i];if(s>=a.s&&s<=b.s)return mix(a.x,b.x,(s-a.s)/(b.s-a.s||1))}return path.length?path[path.length-1].x:0}

// ---------- play ----------
const trail=U.uTrail.value;
let hook=null;const emit=(n,d)=>{try{hook&&hook(n,d)}catch(e){}};
function hurt(n,slow,why,x){if(inv>0)return false;if(n&&state=='play'){hull-=n;emit('hit',{damage:n,hull:Math.max(0,hull)});inv=1.25;PU.hurt.value=1;shake=.9;noise(1600,90,.5,1.1);noise(240,50,.6,1.2);for(let i=0;i<22;i++)puff(bx,by+1,-2,rnd(-9,9),rnd(3,12),rnd(-12,4)-speed*.4,rnd(.5,1),rnd(.12,.25),.1,i%3?1:2.6,i%3?.35:1.1,.1,i%3?.95:-1);if(hull<=0){hull=0;die(why)}}else{shake=Math.max(shake,.35);noise(900,200,.2,.6)}speed*=slow;return true}
function die(why){if(state!='play')return;state='dying';cause=why;deadT=0;gap=Math.min(gap,55);noise(300,40,3,1.4);$('hud').hidden=true}
function step(dt){T+=dt;U.uTime.value=T;const play=state=='play';let st=0;
 if(play){const c=cruise();st=auto?clamp((at(dist+speed*.42)-bx)*.45,-1,1):drag?dragV:key.r-key.l;const bo=(key.u||tb)&&boost>0;if(bo)boost=Math.max(0,boost-dt*.38);const tg=c*(key.d?.62:1)+(bo?15:0);speed+=(tg-speed)*Math.min(1,dt*(bo?1.6:.95));U.rad=mix(U.rad||0,bo?1:clamp((speed-30)/40,0,.35),Math.min(1,dt*4));
  gap=Math.min(mix(95,62,diff()),gap+(speed-c*.93)*dt);if(gap<6)die('The wave caught you')}
 else{speed*=Math.exp(-dt*(state=='dying'?1.3:3));U.rad=0}
 const mv=speed*dt;dist+=mv;U.uS.value=dist%400;U.uAmp.value=mix(.95,1.5,diff());
 // steering and outside forces
 vx+=(st*(14+speed*.1)-vx)*Math.min(1,dt*(air?1.1:4.6));
 if(!air){vx-=clamp((height(bx+1,0)-height(bx-1,0))/2,-.7,.7)*9*dt;for(const c of crosses){const d=Math.abs(c.s-dist);if(d<9&&play)vx+=c.d*34*dt*(1-d/12)}}
 for(const k of whirls){const a=k.x-bx,b=k.s-dist,r=Math.hypot(a,b);if(r<13&&!air&&play){vx+=a/(r+1)*(13-r)*2.5*dt;if(r<2.6&&hurt(2,.5,'Pulled into the subway'))say('Whirlpool!')}}
 bx+=vx*dt;const lim=W-1.75;if(Math.abs(bx)>lim){const s=Math.sign(bx),hit=Math.abs(vx)>9.5;bx=s*lim;if(vx*s>0){const inter=((dist%80)+80)%80;if(inter>9&&inter<71&&play){if(hit)hurt(1,.8,'Broke up against the buildings');else speed*=1-dt*.9;for(let i=0;i<3;i++)puff(bx+s*1.3,by+.8,rnd(-2,2),-s*rnd(2,7),rnd(2,7),rnd(4,10),rnd(.2,.5),.16,.05,3,1.4,.4,-1)}vx=-s*Math.abs(vx)*.45}}
 // ride the surface
 const h0=height(bx,0),hb=height(bx,2.6),hs=height(bx,-2.6),surf=(h0*2+hb+hs)/4;
 if(air){vy-=21*dt;by+=vy*dt;airT+=dt;if(by<=surf&&vy<3){const v=-vy;air=false;by=surf;vy=0;if(airT>.35){splash(bx,surf,0,28,clamp(v*.8,4,11));shake=Math.max(shake,clamp(v*.05,.1,.6));PU.wet.value=Math.max(PU.wet.value,.55);noise(900,160,.55,.9)}}}
 else{const nv=clamp((surf-(step.ps??surf))/dt,-30,30);if(play&&step.pv>5+speed*.24&&nv<step.pv*.72){air=true;airT=0;vy=Math.min(step.pv,10.5);by+=vy*dt}else by+=(surf-by)*Math.min(1,dt*16);step.pv=Math.max(nv,(step.pv||0)*Math.exp(-dt*9))}step.ps=surf;if(air)step.pv=0;
 // rolling waves
 for(const g of surges){g.a=mix(g.a,g.A,Math.min(1,dt*1.2));g.s-=(13+diff()*6)*dt;const d=g.s-dist;if(d<120&&!g.w){g.w=1;noise(110,420,2.6,1);if(!seen.w){seen.w=1;say('Big wave. Hit it head-on',2.4)}}
  if(d<5&&!g.h&&play){g.h=1;PU.wet.value=1;splash(bx,by+.5,-3,36,9);noise(1400,200,.9,1);shake=Math.max(shake,.45);if(Math.abs(yaw)>.34&&!air){vx+=Math.sign(vx)*9;if(hurt(1,.72,'Rolled by a wave'))say('Too sideways!')}}}
 surges=surges.filter(g=>g.s>dist-60);whirls=whirls.filter(k=>k.s>dist-30);crosses=crosses.filter(k=>k.s>dist-30);while(path.length>2&&path[1].s<dist-20)path.shift();
 const nc=crosses.find(c=>c.s-dist<230);U.uCross.value.set(nc?nc.d:0,nc?nc.s-dist:9999,nc?1:0,0);if(nc&&play&&nc.s-dist<75&&!nc.w){nc.w=1;say(nc.d>0?'Cross current  →':'←  Cross current',1.2)}
 for(let i=0;i<3;i++){const g=surges[i];g?U.uSurge.value[i].set(0,g.s-dist,g.a,g.p):U.uSurge.value[i].set(0,9999,0,0)}for(let i=0;i<2;i++){const k=whirls[i];k?U.uWhirl.value[i].set(k.x,k.s-dist,k.r,1.9):U.uWhirl.value[i].set(0,9999,1,0)}
 // attitude
 const ty=Math.atan2(vx,Math.max(speed,14));yaw+=(ty-yaw)*Math.min(1,dt*9);pitch+=((air?clamp(vy*.035,-.28,.3):Math.atan2(hb-hs,5.2)+.05)-pitch)*Math.min(1,dt*(air?3:12));roll+=(clamp(vx*.026,-.5,.5)-(air?0:Math.atan2(height(bx+1.2,0)-height(bx-1.2,0),2.4)*.7)-roll)*Math.min(1,dt*8);
 if(state=='dying'&&hull<=0){by-=deadT*.5;roll+=dt*.5}
 bg.position.set(bx,by-.12,0);bg.rotation.set(pitch,-yaw,-roll,'YXZ');pilot.rotation.z=-vx*.018;pilot.rotation.x=-.12-boost*0;pilot.position.y=.92+(air?.12:0);bg.visible=!(inv>0&&play&&Math.sin(T*42)>.55);inv-=dt;U.uBoat.value.set(bx,by,0);
 // wake
 trailD+=mv;while(trailD>1.5){trailD-=1.5;for(let i=31;i>0;i--)trail[i].copy(trail[i-1]);trail[0].set(bx,air?0:clamp(speed/22,0,1))}U.uTrailOff.value=1.5-trailD;
 if(!air&&speed>5&&Math.random()<dt*75){const k=speed/30;for(const s of[-1,1]){for(let i=0;i<3;i++)puff(bx+s*.9,by+.35,rnd(-2.2,0),s*rnd(2,7)*k+vx*.4,rnd(2,6)*k,rnd(-5,2),rnd(.3,.65),rnd(.1,.3),rnd(.15,.42),1.1,1.15,1.12,1);puff(bx+s*1.1,by+.2,-1.2,s*rnd(2,5)*k,rnd(1,3)*k,rnd(-2,3),rnd(.4,.7),.5,rnd(1.6,2.6),1,1.05,1.02,.3)}for(let i=0;i<3;i++)puff(bx+rnd(-.6,.6),by+.2,3.5,rnd(-1.6,1.6),rnd(2,7)*k,rnd(0,5),rnd(.3,.75),rnd(.15,.35),rnd(.2,.5),1.1,1.15,1.12,1);puff(bx+rnd(-.5,.5),by+.2,3.6,rnd(-1,1),rnd(1.5,4)*k,rnd(0,4),.6,.6,rnd(1.8,3),1,1.05,1.02,.32)}
 // obstacles
 for(const o of obs){const rel=o.s-dist;if(o.lean){const t=clamp((250-rel)/165,0,1),e=t*t*t;o.th=mix(Math.PI/2,.47,e);o.m.rotation.z=o.sd*(Math.PI/2-o.th);o.m.position.z=-rel;
   if(t>.02&&t<1&&!o.n){o.n=1;if(play){noise(70,200,4,1.5);say(o.sd>0?'←  Building coming down':'Building coming down  →',2)}}if(t>0&&t<1&&Math.random()<dt*26)puff(o.sd*rnd(6,15),rnd(0,20),-rel+rnd(-7,7),rnd(-4,4),rnd(-2,3),0,2.2,3,10,.62,.56,.5,.5,-1);
   if(t>=1&&!o.b){o.b=1;if(play){shake=Math.max(shake,1);noise(400,35,2,1.6)}for(let i=0;i<5;i++)splash(o.sd*rnd(2,12),0,-rel+rnd(-6,6),14,13);for(let i=0;i<26;i++)puff(-o.sd*W+rnd(-2,2),rnd(8,18),-rel+rnd(-7,7),rnd(-6,6),rnd(-3,5),rnd(-4,4),rnd(1.5,3),3,9,.65,.6,.54,.6,-3)}
   if(play&&Math.abs(rel)<o.hz+2&&!o.hit){const edge=o.sd*(W-.3-(by+2.6+3)/Math.tan(o.th));if((bx-edge)*o.sd>-.8){if(hurt(2,.4,'Hit a fallen building'))o.hit=1;vx=-o.sd*13}}continue}
  if(o.fall){if(rel<130&&!o.go){o.go=1;o.ring=new THREE.Mesh(ringG,ringM);o.ring.renderOrder=8;scene.add(o.ring);if(play)noise(700,120,1,.35)}if(o.go){o.vy-=34*dt;o.y+=o.vy*dt;o.r+=dt*2;o.m.rotation.x+=dt*3;const h=height(o.x,rel);o.ring.position.set(o.x,h+.3,-rel);o.ring.scale.setScalar(1+clamp(o.y,0,60)*.02);
    if(Math.random()<dt*30)puff(o.x,o.y,-rel,rnd(-1,1),2,0,.9,1,3,.6,.55,.5,.4,0);if(o.y<=h){o.fall=0;o.y=0;scene.remove(o.ring);o.ring=null;splash(o.x,h,-rel,46,15);if(play){noise(500,60,.9,1);shake=Math.max(shake,clamp(1-rel/110,0,.5))}}}o.m.visible=!!o.go;o.m.position.set(o.x,o.y,-rel);continue}
  if(o.hit){o.x+=o.vx*dt;o.s+=o.vs*dt;o.vx*=1-dt;o.vs*=1-dt*.8;o.r+=o.spin*dt;o.y+=(o.vy=(o.vy||0)-16*dt)*dt;if(o.y<0){o.y=0;o.vy=0}}else if(o.dr)o.x=o.x0+Math.sin(T*.8+o.ph)*o.dr;
  const f=o.k.fl,h=height(o.x,rel),e=1.2;o.m.position.set(o.x,o.k.y+h*(f?mix(.45,1,f):.06)+o.y+Math.sin(T*1.3+o.ph)*.1*f,-rel);
  if(rel<170)o.m.rotation.set(o.rx+(f?Math.atan2(height(o.x,rel+e)-h,e)*.8*f:0),-o.r,o.rz+(f?Math.atan2(height(o.x+e,rel)-h,e)*.8*f:0)+Math.sin(T+o.ph)*.06*f);
  // collision: three points along the boat against a turned box
  if(play&&!o.hit&&Math.abs(rel)<10){const c=Math.cos(o.r),s=Math.sin(o.r);let near=9;for(const z of[-2.1,0,2.3]){const px=bx+Math.sin(yaw)*z-o.x,ps=z-rel,lx=Math.abs(px*c-ps*s)-o.k.hx,lz=Math.abs(px*s+ps*c)-o.k.hz;near=Math.min(near,Math.hypot(Math.max(lx,0),Math.max(lz,0))+Math.min(Math.max(lx,lz),0))}
   if(near<.95){if(by>h+o.k.top-.25&&air){o.over=1}else if(inv<=0){hurt(o.k.dmg,[.88,.55,.42][o.k.dmg],{cab:'Wrecked on a floating car',bus:'Hit a drowned bus',box:'Hit a loose container',rock:'Ran onto the rubble',gird:'Ripped open on steel',tank:'Hit a rooftop tank'}[o.t]||'');o.hit=1;const sd=Math.sign(bx-o.x)||1;vx+=sd*(o.k.dmg?9:2);if(o.k.fl){o.vx=-sd*rnd(3,7);o.vs=speed*(o.k.dmg?.5:1.1);o.spin=rnd(-2,2);o.vy=o.k.dmg?3:8}splash(o.x,h,-rel,16,7)}}
   else if(near<2.1&&rel<1&&!o.close)o.close=1}
  if(play&&rel<-5&&!o.sc&&!o.hit){o.sc=1;if(o.over){boost=Math.min(1,boost+.25);say('Cleared it!',.9);tone([523,784],.13)}else if(o.close){boost=Math.min(1,boost+.12);if(sayT<=0)say('Close call',.7);tone([660],.09)}}}
 obs=obs.filter(o=>o.s>dist-(o.lean?60:45)||(drop(o,o.lean),0));
 // nearest obstacles get foam
 let n=0;for(const o of obs){if(n>11)break;const rel=o.s-dist;if(rel<-25||rel>190||o.fall)continue;if(o.lean){if(!o.b)continue;U.uOb.value[n++].set(o.sd*11.5,rel,4.3,o.hz);continue}const c=Math.abs(Math.cos(o.r)),s=Math.abs(Math.sin(o.r));U.uOb.value[n++].set(o.x,rel,o.k.hx*c+o.k.hz*s-.3,o.k.hz*c+o.k.hx*s-.3)}for(;n<12;n++)U.uOb.value[n].set(0,9999,0,0);
 for(const i of items){const rel=i.s-dist,h=height(i.x,rel);i.m.position.set(i.x,h+(i.t=='buoy'?-.2:1.5+Math.sin(T*3)*.2),-rel);if(i.t!='buoy'){i.m.rotation.y=T*2;i.m.scale.setScalar(1.25);if(play&&Math.abs(rel)<3.4&&Math.abs(bx-i.x)<2.6&&by-h<3.2){i.s=-1e5;if(i.t=='kit'){hull=Math.min(5,hull+2);say('Hull patched',1);tone([392,523,784],.16)}else{boost=Math.min(1,boost+.5);say('Fuel',.8);tone([330,494],.16)}}}
  else{i.m.rotation.z=Math.sin(T*2+i.x)*.2;if(play&&rel<0&&!seen.b){seen.b=1;say('New best!',1.8);tone([523,659,784,1047],.18)}}}
 items=items.filter(i=>i.s>dist-25||(drop(i),0));
 for(const l of[blocks,signs])for(const b of l)b.m.position.z=dist-b.s;const gone=a=>a.filter(b=>b.s>dist-(play?175:260)||(drop(b,1),0));blocks=gone(blocks);signs=gone(signs);
 ahead();stepP(dt,mv);setSky(dist);
 // storm
 flashT-=dt;U.uFlash.value*=Math.exp(-dt*5);if(flashT<0&&storm>.25){flashT=rnd(2.5,9)/storm;U.uFlash.value=calm?.15:1;U.uBolt.value=rnd(-.42,.42);setTimeout(()=>noise(220,40,2.6,.9),rnd(250,1100))}else if(U.uFlash.value>.25&&U.uFlash.value<.4&&Math.random()<.2&&!calm)U.uFlash.value=.8;
 PU.wet.value=Math.max(rain.material.uniforms.uRain.value*.28,PU.wet.value-dt*.42);PU.hurt.value*=Math.exp(-dt*4);PU.rad.value=(U.rad||0)*REDUCE;shake*=Math.exp(-dt*4.5);rain.material.uniforms.uV.value=speed;rain.material.uniforms.uRS.value=dist;
 if(state=='dying'){deadT+=dt;gap-=(14+deadT*22)*dt}
 wall.position.z=(state=='over'?-400:gap+12);if((state=='menu'||state=='dying'||camK>.02)&&Math.random()<dt*50)puff(rnd(-14,14),rnd(26,34),wall.position.z-14,rnd(-3,3),rnd(-2,5),-rnd(4,12),rnd(1,2),2,7,.9,.95,.93,.5,-9);
 if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on')}

// ---------- camera: front view for the menu and the end, chase view in play ----------
const ez=t=>t*t*(3-2*t),cA=new V3(),cB=new V3(),lA=new V3(),lB=new V3();
function camera(dt){const want=state=='play'?0:1;camK=clamp(camK+(want?1:-1)*dt*(want?1.3:.75),0,1);const k=ez(camK),tall=clamp((1-vw/vh)*1.4,0,1),near=state=='play'?clamp(1-gap/34,0,1):0;
 cA.set(bx*.80,5.3+by*.42+tall*1.6,10.8+tall*3);lA.set(bx*.62+vx*.10,2.1+by*.28,-16);
 const mt=T*.12;cB.set(bx-4.2+Math.sin(mt)*1.2-tall*-2.6,2.7+Math.max(0,height(bx-4,12)),-11.5-tall*3);lB.set(bx+(1-tall)*(2.7+clamp((1.8-vw/vh)*9,0,4)),6.4-tall*5.5,8);if(state=='over'){cB.y=4;}
 // swing round the side instead of cutting through the boat
 cam.position.lerpVectors(cA,cB,k);cam.position.x+=Math.sin(k*Math.PI)*-8;cam.position.y+=Math.sin(k*Math.PI)*1.5;cam.position.x=clamp(cam.position.x,-13.5,13.5);const sk=(shake+near*.25)*REDUCE;cam.position.x+=Math.sin(T*47)*sk*.32;cam.position.y+=Math.sin(T*59+1)*sk*.28;
 const wy=height(cam.position.x,-cam.position.z)+1.1;if(cam.position.y<wy)cam.position.y=wy;
 const yA=Math.atan2(lA.x-cA.x,-(lA.z-cA.z)),pA=Math.atan2(lA.y-cA.y,Math.abs(lA.z-cA.z)),yB=Math.atan2(lB.x-cB.x,-(lB.z-cB.z)),pB=Math.atan2(lB.y-cB.y,Math.abs(lB.z-cB.z));let dy=yB-yA;while(dy<0)dy+=TAU;
 const y=yA+dy*k,p=mix(pA,pB,k);cam.up.set(0,1,0);cam.lookAt(cam.position.x+Math.sin(y)*Math.cos(p),cam.position.y+Math.sin(p),cam.position.z-Math.cos(y)*Math.cos(p));cam.rotateZ((1-k)*-vx*.0042*REDUCE);
 cam.fov=mix(60+tall*12+(U.rad||0)*15*REDUCE,54+tall*14,k);PUN.uH.value=rtS.height/Math.tan(cam.fov*Math.PI/360)/2;
 const past=state=='dying'?clamp((cam.position.z-wall.position.z+26)/14,0,1):state=='over'?1:0;PU.drown.value=state=='menu'||state=='play'?Math.max(0,PU.drown.value-dt*2):Math.max(past,PU.drown.value);if(state=='dying'&&PU.drown.value>=1)finish()}

// ---------- score, screens, input ----------
const KEY='undertow-avenue';let save={best:0,runs:[],mute:false};try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s.best=='number')save={...save,...s,runs:Array.isArray(s.runs)?s.runs:[]}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}},fmt=n=>Math.floor(n).toLocaleString('en-US');muted=save.mute;
function finish(){state='over';const m=Math.floor(dist),nb=m>save.best,run={m,st:street(dist)};save.best=Math.max(save.best,m);save.runs=[...save.runs,run].sort((a,b)=>b.m-a.m).slice(0,5);store();
 $('oh').textContent=nb?'New best':cause;$('om').textContent=fmt(m);$('op').textContent=(nb?cause+' at ':'You made it to ')+'7 Av and W '+run.st+' St.';$('ol').replaceChildren(...save.runs.map(r=>{const l=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');a.textContent='W '+r.st+' St';b.textContent=fmt(r.m)+' m';l.append(a,b);if(r===run)l.className='me';return l}));$('over').hidden=false;overAt=performance.now();emit('gameover',{metres:m,best:save.best,newBest:nb,street:run.st,cause})}let overAt=0;
function begin(){audio();seen={w:seen.w};reset();state='play';speed=14;$('start').hidden=$('over').hidden=$('pause').hidden=true;$('hud').hidden=false;$('hb').textContent=save.best?'Best '+fmt(save.best)+' m':'';key.l=key.r=key.u=key.d=0;tb=false;canvas.focus({preventScroll:true});say('Go!',1);noise(80,500,1.6,1);emit('start',{best:save.best})}
let paused=false;function pause(p){if(state!='play'||p==paused)return;paused=p;$('pause').hidden=!p;if(AC)p?AC.suspend():AC.resume();if(p)$('res').focus({preventScroll:true});else{canvas.focus({preventScroll:true});last=0}}
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ShiftLeft:'u',ShiftRight:'u',Space:'d',ArrowDown:'d',KeyS:'d'};
addEventListener('keydown',e=>{if(e.code=='Escape'||e.code=='KeyP'){e.preventDefault();pause(!paused);return}if(e.code=='KeyM'&&!e.repeat){mute();return}if((e.code=='Space'||e.code=='Enter')&&!paused&&(state=='menu'||state=='over')){e.preventDefault();if(!e.repeat&&performance.now()-overAt>600)begin();return}const k=KM[e.code];if(!k||paused||state!='play')return;key[k]=1;drag=null;e.preventDefault()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)key[k]=0});addEventListener('blur',()=>{key.l=key.r=key.u=key.d=0;tb=false;drag=null;pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
canvas.addEventListener('pointerdown',e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX};dragV=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(drag&&drag.id==e.pointerId){const d=e.clientX-drag.x,m=58;dragV=clamp(d/m,-1,1);if(Math.abs(d)>m)drag.x=e.clientX-Math.sign(d)*m}});
for(const t of['pointerup','pointercancel'])canvas.addEventListener(t,e=>{if(drag&&drag.id==e.pointerId)drag=null});
$('boost').addEventListener('pointerdown',e=>{tb=true;e.preventDefault()});for(const t of['pointerup','pointercancel','pointerleave'])$('boost').addEventListener(t,()=>tb=false);addEventListener('contextmenu',e=>e.preventDefault());
function mute(){muted=!muted;save.mute=muted;store();if(mg)mg.gain.value=muted?0:.55;icon()}const icon=()=>$('snd').setAttribute('d',muted?'M16 9.500l5 5M21 9.500l-5 5':'M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11');icon();
$('play').onclick=$('again').onclick=begin;$('res').onclick=()=>pause(false);$('pz').onclick=()=>pause(true);$('mute').onclick=()=>{mute();canvas.focus()};
const pips=[...$('pips').children];let hs='';
function hud(){const s=Math.floor(dist)+'|'+hull+'|'+(boost*60|0)+'|'+(gap|0);if(s==hs)return;hs=s;$('m').textContent=fmt(Math.max(0,dist));$('st').textContent='W '+street(dist)+' St';pips.forEach((p,i)=>p.className=i<hull?'':'off');$('bbar').firstChild.style.transform=`scaleX(${boost.toFixed(3)})`;$('wbar').firstChild.style.transform=`scaleX(${clamp(gap/95,0,1).toFixed(3)})`;$('wbar').className='bar'+(gap<28?' near':'')}
let last=0,slow=0,cnt=0;
function frame(t){requestAnimationFrame(frame);if(paused){last=0;return}const raw=last?(t-last)/1000:.016;last=t;let dt=Math.min(raw,.06);
 // drop resolution if the machine is struggling
 if(raw<.3){slow=mix(slow||.016,raw,.04);if(++cnt>70&&slow>.0245&&q>.42){q*=.8;cnt=0;slow=.016;size()}}
 const n=dt>.022?dt>.042?3:2:1;for(let i=0;i<n;i++)step(dt/n);camera(dt);if(state=='play')hud();
 if(AC&&eng){const g=state=='play'?1:0,c=AC.currentTime,f=38+speed*1.75+(air?28:0);eng[0].frequency.setTargetAtTime(f,c,.06);eng[1].frequency.setTargetAtTime(f*.502,c,.06);engG.gain.setTargetAtTime(g*.12,c,.1);engF.frequency.setTargetAtTime(260+speed*11+(U.rad||0)*500,c,.1);seaG.gain.setTargetAtTime(.28+clamp(1-gap/60,0,1)*.6,c,.2);seaF.frequency.setTargetAtTime(420+speed*16,c,.2)}
 draw()}
// for a native wrapper (Android back button, haptics, app pause); see docs/TECHNICAL_NOTES.md
window.UndertowGame={pause:()=>pause(true),resume:()=>pause(false),state:()=>paused?'paused':state,best:()=>save.best,
 back(){if(state=='play'){pause(!paused);return true}return false},on(f){hook=typeof f=='function'?f:null}};
function boot(){size();reset();$('start').hidden=false;$('sb').textContent=save.best?'Your best: '+fmt(save.best)+' m':'';step(.016);camera(0);draw();$('load').style.opacity=0;setTimeout(()=>$('load').remove(),700);requestAnimationFrame(frame)}
const ready=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('900 40px Overpass'),new Promise(r=>setTimeout(r,1800))]):Promise.resolve();
ready.catch(()=>{}).then(()=>{drawAds();boot()});
