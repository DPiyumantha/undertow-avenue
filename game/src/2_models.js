// ---------- geometry builder: everything solid is merged boxes, tubes and cylinders ----------
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const BOX=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.s=[];this.u=[];this.i=[]}
 // st=[style,gloss|seed,emissive|damage threshold]; win=[windows per m, floors per m] for facades
 box(x,y,z,a,b,c,col,st=[0,.05,0],win,m){const k=C(col),q=new V3(),r=new V3(),nm=m&&new THREE.Matrix3().setFromMatrix4(m);
  BOX.forEach(([n,u,v],f)=>{const o=this.p.length/3,side=f<4,len=f<2?a:c,plain=win&&!side;
   const nx=win?Math.max(1,Math.round(len*win[0])):1;
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){q.set(x+(n[0]+u[0]*i+v[0]*j)*a/2,y+(n[1]+u[1]*i+v[1]*j)*b/2,z+(n[2]+u[2]*i+v[2]*j)*c/2);const wy=q.y;if(m)q.applyMatrix4(m);r.fromArray(n);if(nm)r.applyMatrix3(nm).normalize();
    this.p.push(q.x,q.y,q.z);this.n.push(r.x,r.y,r.z);this.c.push(k.r,k.g,k.b);plain?this.s.push(0,.05,0):this.s.push(...st);
    win?this.u.push((i+1)/2*nx,(wy+6)*win[1]):this.u.push((i+1)/2,(j+1)/2)}
   this.i.push(o,o+1,o+2,o,o+2,o+3)});return this}
 add(g,m,col,st=[0,.05,0]){if(m)g.applyMatrix4(m);const k=C(col),o=this.p.length/3,n=g.attributes.position.count;this.p.push(...g.attributes.position.array);this.n.push(...g.attributes.normal.array);
  for(let i=0;i<n;i++){this.c.push(k.r,k.g,k.b);this.s.push(...st);this.u.push(0,0)}
  if(g.index)for(const i of g.index.array)this.i.push(i+o);else for(let i=0;i<n;i++)this.i.push(i+o);g.dispose();return this}
 cyl(x,y,z,r0,r1,h,col,st,seg=10,rx=0,rz=0){return this.add(new THREE.CylinderGeometry(r1,r0,h,seg),M4(x,y,z,rx,0,rz),col,st)}
 rod(a,b,r,col,st,seg=5){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize());
  return this.add(new THREE.CylinderGeometry(r,r,d.length(),seg),new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new V3(1,1,1)),col,st)}
 done(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('st',this.s,3);f('uv',this.u,2);g.setIndex(this.i);return g}}
const mesh=g=>new THREE.Mesh(g.done?g.done():g,worldMat);

// ---------- props ----------
const prof=(pts,w,bev=.07)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:2,steps:1});g.translate(0,0,-(w-bev*2)/2);g.rotateY(Math.PI/2);return g};
function car(col,taxi){const g=new Geo(),P=[0,.45,0];
 g.add(prof([[-2.3,.35],[-2.35,.85],[-2.15,1.05],[-1.2,1.12],[1.25,1.12],[2.25,.95],[2.35,.55],[2.25,.3]],1.85),null,col,P);
 g.add(prof([[-1.75,1.08],[-1.15,1.68],[.55,1.7],[1.3,1.08]],1.6),null,'#0c1517',[0,.9,0]);g.add(prof([[-1.2,1.62],[-1.1,1.74],[.5,1.76],[.62,1.64]],1.55,.04),null,col,P);
 for(const s of[-1,1]){for(const z of[-.35,.62])g.box(s*.80,1.4,z,.06,.62,.09,col,P);for(const z of[-1.42,1.42]){g.cyl(s*.86,.38,z,.36,.36,.24,'#0b0b0b',[0,.1,0],14,0,Math.PI/2);g.cyl(s*.96,.38,z,.19,.19,.1,'#9aa',[0,.6,0],10,0,Math.PI/2)}
  g.box(s*.68,.78,2.33,.4,.16,.08,'#ff2a18',[0,.5,.9]);g.box(s*.68,.75,-2.36,.38,.18,.08,'#fff2d0',[0,.7,.9]);if(taxi)for(let i=0;i<12;i++)g.box(s*.935,.9+(i%2)*.09,-1.1+i*.19,.02,.09,.19,'#111',[0,.2,0])}
 if(taxi)g.box(0,1.92,-.3,.95,.26,.28,'#ffe9b0',[0,.3,1.6]);return g.done()}
function bus(a,b){const g=new Geo();g.box(0,1.75,0,2.55,2.7,11.6,a,[0,.4,0]);g.box(0,3.12,0,2.35,.12,11.3,a,[0,.3,0]);g.box(0,3.3,2.5,1.7,.35,2.6,'#c9ccc8',[0,.3,0]);g.box(0,.75,0,2.6,.35,11.65,b,[0,.4,0]);
 for(const s of[-1,1]){for(let i=0;i<7;i++)g.box(s*1.275,2.2,-4.75+i*1.55,.04,.95,1.35,'#0d181a',[0,.95,0]);for(const z of[-3.8,3.6])g.cyl(s*1.2,.45,z,.5,.5,.3,'#0a0a0a',[0,.1,0],14,0,Math.PI/2);g.box(s*.95,.95,5.85,.3,.2,.06,'#ff2a18',[0,.4,1.4])}
 g.box(0,2.2,5.82,2.1,1,.05,'#0d181a',[0,.95,0]);g.box(0,2.1,-5.82,2.2,1.3,.05,'#0d181a',[0,.95,0]);g.box(0,2.92,5.83,1.5,.26,.05,'#ff9a2a',[0,.2,1.8]);return g.done()}
function box20(col){const g=new Geo(),k=C(col).multiplyScalar(.72).getStyle();g.box(0,1.2,0,2.35,2.45,6,col,[0,.2,0]);for(let i=0;i<14;i++){const z=-2.75+i*.42;for(const s of[-1,1])g.box(s*1.2,1.2,z,.1,2.2,.2,k,[0,.2,0]);g.box(0,2.45,z,2.1,.07,.2,k,[0,.2,0])}
 for(const s of[-1,1])for(const t of[-1,1])g.box(s*1.15,1.2,t*2.95,.18,2.6,.18,k,[0,.25,0]);for(let i=0;i<4;i++)g.box(-.75+i*.5,1.2,3.05,.07,2.2,.07,'#999',[0,.5,0]);return g.done()}
function rubble(n,sc){const g=new Geo();for(let i=0;i<n;i++){const a=i/n*TAU,r=i?rnd(.5,1.5)*sc:0,b=new THREE.DodecahedronGeometry(sc*(i?rnd(.45,.9):1.25),0),P=b.attributes.position;b.computeVertexNormals();
  g.add(b,M4(Math.cos(a)*r,i?rnd(-.3,.4)*sc:.25*sc,Math.sin(a)*r,rnd(6),rnd(6),rnd(6),1,rnd(.5,.9),1.2),pick(['#8d8578','#a1978a','#766f66','#96604a']))}
 g.box(.2*sc,.95*sc,0,2.5*sc,.28*sc,1.8*sc,'#a39a8d',undefined,undefined,M4(0,0,0,.35,.5,-.42));
 for(let i=0;i<9;i++){const x=rnd(-1.1,1.1)*sc,z=rnd(-.8,.8)*sc;g.rod([x,.4*sc,z],[x+rnd(-.5,.5)*sc,rnd(1.4,2.3)*sc,z+rnd(-.4,.4)*sc],.035,'#6b3a22',[0,.3,0],4)}return g.done()}
function girders(){const g=new Geo();for(let i=0;i<5;i++){const m=M4(rnd(-.6,.6),.5+i*.35,rnd(-1,1),rnd(-.2,.2),rnd(-.8,.8),rnd(-.3,.3));const c=pick(['#7c2f1a','#8c3a20','#5c2c1e']);g.box(0,.22,0,.5,.07,7,c,[0,.25,0],null,m);g.box(0,-.22,0,.5,.07,7,c,[0,.25,0],null,m);g.box(0,0,0,.08,.4,7,c,[0,.25,0],null,m)}return g.done()}
function tank(g,x,y,z,k=1){for(const a of[-1,1])for(const b of[-1,1])g.box(x+a*1.1*k,y+1.1*k,z+b*1.1*k,.16*k,2.4*k,.16*k,'#2a2622');g.box(x,y+2.3*k,z,3*k,.16*k,3*k,'#2f2a25');g.cyl(x,y+4*k,z,1.65*k,1.5*k,3.3*k,'#7a5335',[0,.08,0],14);for(const h of[2.9,3.7,4.5,5.2])g.cyl(x,y+h*k,z,1.66*k,1.64*k,.07*k,'#2a1d14',[0,.2,0],14);g.cyl(x,y+6.2*k,z,1.8*k,.06,1.2*k,'#4b4238',[0,.1,0],14)}
function tower2(){const g=new Geo();tank(g,0,-4,0,1.1);const b=g.done();b.rotateX(Math.PI/2*.93);b.rotateY(.5);b.translate(0,.4,0);b.computeBoundingSphere();return b}
function cart(){const g=new Geo();g.box(0,.75,0,1.2,.9,1.9,'#c8d0d0',[0,.9,0]);g.box(0,1.22,0,1.3,.06,2,'#e8eeee',[0,.9,0]);g.box(0,.8,.97,1,.4,.04,'#d2281e',[0,.3,.15]);g.rod([0,1.2,0],[0,2.9,0],.04,'#ddd');for(let i=0;i<8;i++)g.add(new THREE.ConeGeometry(1.5,.6,2,1,true,i*TAU/8,TAU/8),M4(0,3,0),i%2?'#ffd23c':'#d2281e',[0,.1,.12]);for(const s of[-1,1])g.cyl(s*.65,.35,.4,.34,.34,.1,'#111',[0,.1,0],12,0,Math.PI/2);return g.done()}
function crate(){const g=new Geo();for(const [x,y,z,r] of[[0,.4,0,.2],[1.2,.3,.6,.9],[-.9,.3,-.7,1.6]]){const m=M4(x,y,z,0,r,.1);g.box(0,0,0,1,.8,1,'#9c7748',undefined,null,m);for(const s of[-1,1])g.box(0,s*.32,0,1.06,.12,1.06,'#6e5230',undefined,null,m)}return g.done()}
function buoy(){const g=new Geo();g.cyl(0,.35,0,.55,.55,.7,'#ff4a12',[0,.4,.25],12);g.cyl(0,1.2,0,.4,.1,1.1,'#ff4a12',[0,.4,.25],10);g.cyl(0,1.9,0,.14,.14,.3,'#fff0c0',[0,.2,4],8);return g.done()}
function kit(){const g=new Geo();for(let i=0;i<8;i++)g.add(new THREE.TorusGeometry(.95,.3,10,6,TAU/8),M4(0,0,0,0,0,i*TAU/8),i%2?'#fff':'#ff4714',[0,.3,.55]);g.box(0,0,0,.95,.28,.2,'#fff',[0,.2,1.2]);g.box(0,0,0,.28,.95,.2,'#fff',[0,.2,1.2]);return g.done()}
function can(){const g=new Geo();g.box(0,0,0,1.1,1.45,.5,'#e01f12',[0,.4,.55]);g.box(0,.9,0,.7,.1,.16,'#e01f12',[0,.4,.5]);for(const s of[-1,1])g.box(s*.32,.8,0,.1,.22,.16,'#e01f12',[0,.4,.5]);g.cyl(.48,.85,0,.1,.1,.35,'#ffd24a',[0,.3,.9],8,0,-.5);for(const s of[-1,1])for(const r of[.75,-.75])g.box(0,0,s*.26,1.15,.1,.03,'#ffd24a',[0,.2,.8],null,M4(0,0,0,0,0,r));return g.done()}
function boatGeo(){const g=new Geo(),T='#ff4a0c',P=[0,.45,.06],D='#171c1c';
 // inflatable collar
 const L=[[-1.02,.62,2.7],[-1.08,.6,1],[-1.04,.66,-1],[-.72,.86,-2.5],[0,1.08,-3.35],[.72,.86,-2.5],[1.04,.66,-1],[1.08,.6,1],[1.02,.62,2.7]].map(p=>new V3(...p));
 g.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),56,.35,12),null,T,P);for(const s of[-1,1]){g.add(new THREE.SphereGeometry(.35,12,8),M4(s*1.02,.62,2.7),D,P);g.box(s*1.39,.62,.2,.05,.14,3.8,'#f4f4ee',[0,.3,.1]);for(const z of[-1.2,.2,1.6])g.add(new THREE.TorusGeometry(.365,.035,6,14),M4(s*1.07,.62,z),D,P)}
 // hull
 const h=new THREE.BufferGeometry(),q=[-.95,.5,2.8,.95,.5,2.8,0,-.35,2.8,-.9,.5,-1.2,.9,.5,-1.2,0,-.3,-1.2,0,.85,-3.3];const ix=[0,2,1,0,3,5,0,5,2,1,2,5,1,5,4,3,6,5,4,5,6,0,1,4,0,4,3,3,4,6];h.setAttribute('position',new THREE.Float32BufferAttribute(ix.flatMap(i=>q.slice(i*3,i*3+3)),3));h.computeVertexNormals();g.add(h,null,'#e9ece8',[0,.5,0]);
 g.box(0,.56,.4,1.5,.08,4.4,'#3a4444');
 // console, screen, seat, arch, engines
 g.box(0,1,-.55,.9,.85,.7,'#eef0ec',[0,.4,0]);g.box(0,1.62,-.72,.95,.5,.05,'#12282c',[0,1,0],null,M4(0,0,0,0,0,0));g.box(0,1.46,-.28,.7,.05,.3,'#1b2424',[0,.4,0]);g.box(0,.92,.95,.62,.62,1,D,[0,.3,0]);
 for(const s of[-1,1]){g.rod([s*.85,.7,2.15],[s*.75,2.35,1.95],.055,'#d9dedd',[0,.8,0],8);g.box(s*.42,1.02,3.02,.5,.85,.62,D,[0,.6,0]);g.box(s*.42,1.18,3.02,.53,.14,.65,T,P);g.box(s*.42,.3,3.1,.2,.9,.3,'#2b3232',[0,.5,0]);g.box(s*.6,2.43,1.95,.2,.14,.14,s<0?'#ff2413':'#2f7bff',[0,.2,5])}
 g.rod([-.75,2.35,1.95],[.75,2.35,1.95],.055,'#d9dedd',[0,.8,0],8);g.cyl(0,2.5,1.85,.16,.2,.26,'#fff4d6',[0,.4,1.1],12,Math.PI/2);g.add(new THREE.TorusGeometry(.3,.085,8,18),M4(0,1.75,2.14),'#fff',[0,.3,.15]);
 return g.done()}
function pilotGeo(){const g=new Geo(),S='#22333a',J='#ffd21f';g.add(new THREE.CapsuleGeometry(.24,.42,4,10),M4(0,.5,0,-.12),J,[0,.2,.12]);g.box(0,.5,.2,.4,.12,.12,'#f5f7f2',[0,.3,.5]);g.box(0,.72,.02,.56,.1,.4,'#f5f7f2',[0,.3,.3]);
 g.add(new THREE.SphereGeometry(.2,14,10),M4(0,1.06,-.04),'#f3f4ef',[0,.8,.05]);g.box(0,1.04,-.18,.3,.13,.1,'#14252a',[0,1,0]);g.box(0,1.15,.02,.07,.2,.4,'#ff4a0c',[0,.4,.1]);
 for(const s of[-1,1]){g.rod([s*.28,.72,0],[s*.36,.48,-.34],.085,J,[0,.2,.1],7);g.rod([s*.36,.48,-.34],[s*.2,.52,-.68],.07,S,[0,.2,0],7);g.rod([s*.14,.15,0],[s*.2,-.3,.02],.12,S,[0,.2,0],7)}return g.done()}
function waveWall(){const c=new THREE.CatmullRomCurve3([[-30,-1.5],[-15,.5],[-5,7],[0,18],[0,29],[-4,38],[-11,42],[-17,39.5],[-20,33]].map(p=>new V3(0,p[1],p[0]))),nx=90,ny=46,p=[],u=[],ix=[];
 for(let j=0;j<=ny;j++){const q=c.getPoint(j/ny);for(let i=0;i<=nx;i++){p.push(-75+150*i/nx,q.y,q.z);u.push(i/nx,j/ny)}}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
function waterGeo(){const zs=[],xs=[];let z=0,d=.45;while(z<700){zs.push(-z);z+=d;d*=1.0245}z=.45;d=.45;while(z<150){zs.unshift(z);z+=d;d*=1.03}for(let x=-16.2;x<16.3;x+=.6)xs.push(x);let e=1;for(let x=17.2;x<110;x+=e){xs.push(x);xs.unshift(-x);e*=1.3}
 const p=[],ix=[],n=xs.length;for(const b of zs)for(const a of xs)p.push(a,0,b);for(let j=0;j<zs.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new V3(),1e4);return g}

// ---------- city blocks (80 m: buildings 9..71, then the cross street) ----------
const BRICK=['#8a5140','#6f4a3f','#94664f','#6a5145','#a3816a','#7a4a40'],STONE=['#b7a98c','#a39781','#c4b79c','#8f8878','#9aa092'],GLASS=['#39545a','#2c4046','#4b5a5c','#5b6a64'],CONC=['#8b8c85','#a09c92','#777d7c'];
const WIN={1:[.36,.3],2:[.42,.29],3:[.5,.27],4:[.25,.29]};
const zone=st=>{const k=st<34?0:st<42?0:st<48?1:st<59?2:st<66?3:[4,0,2,1,4,2,3][((st-66)/7|0)%7];return k};
function bld(g,sd,a,b,H,ty,o={}){const w=b-a,mid=-(a+b)/2,dp=o.dp||rnd(24,36),x0=W+(o.back||0),sx=sd*(x0+dp/2),col=o.col||pick(ty==1?BRICK:ty==2?STONE:ty==3?GLASS:CONC),seed=rnd(1,90),th=o.th||pick([2,2,.80,.74,.68]),S=[ty,seed,th],w2=WIN[ty];
 const ruin=o.ruin??Math.random()<.22;let y=-6,top=H;
 const tiers=H>48&&ty!=3&&!ruin?3:H>60&&ty==3&&Math.random()<.5?2:1;
 for(let t=0;t<tiers;t++){const k=1-t*.2,h1=tiers==1?H:mix(0,H,[.55,.82,1][t+(3-tiers)]);g.box(sx+sd*t*1.6,(y+h1)/2,mid,dp*k,h1-y,w*k,col,S,w2);g.box(sx+sd*t*1.6,h1+.35,mid,dp*k+(ty<3?.9:.2),.8,w*k+(ty<3?.5:.1),ty==3?'#222':C(col).multiplyScalar(1.18).getStyle());y=h1;top=h1}
 if(ruin){const n=Math.max(2,Math.round(w/4.5));for(let i=0;i<n;i++)for(let j=0;j<3;j++){const hh=rnd(0,1)**1.7*15*(j+1.2)/2.6;if(hh>1)g.box(sd*(x0+dp*(j+.5)/3),top+hh/2,-(a+w*(i+.5)/n),dp/3-.1,hh,w/n-.05,col,[ty,seed+i,.60],w2);
   if(j==0)for(let r=0;r<3;r++){const z=-(a+w*(i+Math.random())/n),xx=sd*(x0+rnd(.3,2));g.rod([xx,top+hh-.3,z],[xx-sd*rnd(-.3,1.3),top+hh+rnd(1.5,4),z+rnd(-.8,.8)],.06,'#4d2a1c',[0,.2,0],4)}}}
 else{if(H<46&&Math.random()<.65)tank(g,sd*(x0+rnd(4,7)),top+.6,mid+rnd(-w*.2,w*.2),rnd(.9,1.25));g.box(sd*(x0+rnd(9,14)),top+2,mid,5,3.4,w*.4,'#5b5850')}
 if(ty==1&&!o.back&&w>9&&H<40){const z=mid+rnd(-1.5,1.5),k='#191c1b';for(let f=0,yy=2.3;yy<H-3&&f<9;f++,yy+=3.33){const X=sd*(x0-.6);g.box(X,yy,z,1.2,.08,4.2,k);g.box(sd*(x0-1.18),yy+.9,z,.05,.05,4.2,k);g.box(sd*(x0-1.18),yy+.5,z,.04,.04,4.2,k);for(const e of[-2.1,-1,0,1,2.1])g.box(sd*(x0-1.18),yy+.45,z+e,.05,.9,.05,k);if(yy+3.33<H-3)g.rod([X,yy,z-1.5],[X,yy+3.33,z+1.3],.07,k,[0,.1,0],4)}}
 if(o.deco){g.box(sx,top+9,mid,dp*.34,18,w*.34,col,[2,seed,2],w2);g.cyl(sx,top+23,mid,2.6,1.4,10,'#aeb4ae',[0,.8,.05],12);g.cyl(sx,top+40,mid,.5,.1,26,'#aeb4ae',[0,.8,.05],6);g.add(new THREE.SphereGeometry(.7,8,6),M4(sx,top+53,mid),'#ff2413',[0,.2,6])}
 return {top,x0,mid,w}}
function billboard(g,sd,s,y,w,h,ad,lean=0){const X=sd*(W-.55);const m=M4(X,y,-s,0,sd>0?-Math.PI/2+.32:Math.PI/2-.32,lean);g.box(0,0,-.2,w+.5,h+.5,.35,'#15191a',undefined,null,m);const p=new THREE.PlaneGeometry(w,h).applyMatrix4(m),uv=p.attributes.uv.array,o=g.u.length;g.add(p,null,'#fff',[5,ad,0]);for(let i=0;i<uv.length;i++)g.u[o+i]=uv[i];g.rod([X,y-h/2,-s],[X+sd*3,y-h/2-1,-s],.12,'#222')}
function tree(g,x,z,k){const c=pick(['#6f7f2c','#a8812a','#b5602a','#52682c','#8f8a35']);g.rod([x,-4,z],[x+rnd(-.5,.5),5*k,z+rnd(-.5,.5)],.35*k,'#3a2a1f',[0,.05,0],7);for(let i=0;i<9;i++){const a=rnd(TAU),r=rnd(.4,3)*k,y=(3.6+rnd(5.4))*k,b=new THREE.IcosahedronGeometry(rnd(1.2,2.3)*k,1),P=b.attributes.position;for(let j=0;j<P.count;j++){const n=1+.22*Math.sin(P.getX(j)*5.1+P.getY(j)*7.3+P.getZ(j)*6.1);P.setXYZ(j,P.getX(j)*n,P.getY(j)*n*.8,P.getZ(j)*n)}b.computeVertexNormals();g.add(b,M4(x+Math.cos(a)*r,y,z+Math.sin(a)*r),C(c).offsetHSL(rnd(-.02,.02),0,rnd(-.06,.05)).getStyle())}}
function cityBlock(st){const g=new Geo(),z=zone(st);
 for(const sd of[-1,1]){
  if(z==3){for(let i=0;i<11;i++)tree(g,sd*(W+rnd(1.5,30)),-rnd(6,78),rnd(.8,1.35));for(let i=0;i<5;i++)tree(g,sd*(W+rnd(.4,2)),-(12+i*13+rnd(4)),rnd(.6,.8));g.box(sd*(W+.6),-.6,-40,.8,2.6,62,'#6c675c')}
  else{let s=9;while(s<71){let w=Math.min(rnd(...[[13,22],[14,22],[19,32],0,[8,13]][z]),71-s);if(71-s-w<8)w=71-s;
    const ty=[()=>pick([1,1,2,4]),()=>pick([2,3,4]),()=>pick([3,3,2,4]),0,()=>pick([1,1,1,2])][z](),H=[()=>rnd(20,52),()=>rnd(26,62),()=>rnd(45,120),0,()=>rnd(11,24)][z]();const B=bld(g,sd,s,s+w,H,ty);
    if(z==1&&w>9){let y=rnd(6,8);while(y<Math.min(B.top-4,32)){const h=rnd(5,8.5);if(Math.random()<.85)billboard(g,sd,s+w/2,y+h/2,Math.min(w*.72,h*1.9),h,Math.random()*8|0,Math.random()<.2?rnd(-.22,.22):0);y+=h+1.4}}
    s+=w}}
  // taller second row for the skyline
  for(let i=0;i<2;i++)if(Math.random()<.85){const a=10+i*31;bld(g,sd,a,a+rnd(17,27),rnd(50,z==2?170:115),pick([2,3,4]),{back:z==3?48:rnd(38,46),ruin:Math.random()<.18,th:pick([2,.78]),deco:Math.random()<.10})}
  // street furniture still above water
  for(let s=16;s<71;s+=27){const x=sd*(W-1.1),t=rnd(-.22,.22),u=rnd(-.15,.15);if(Math.random()<.6){const m=M4(x,-3,-s,u,0,t);g.add(new THREE.CylinderGeometry(.07,.12,10,7),M4(0,5,0).premultiply(m),'#39453f',[0,.4,0]);g.add(new THREE.CylinderGeometry(.05,.05,2.4,6),M4(-sd*1.1,10,0,0,0,Math.PI/2).premultiply(m),'#39453f',[0,.4,0]);g.box(-sd*2.2,9.92,0,.9,.16,.34,'#ffdca0',[0,.3,Math.random()<.4?3:.1],null,m)}}
 }
 return g}

// ---------- canvas lettering ----------
const F='Overpass,"Arial Narrow",Arial,sans-serif';
const adCv=document.createElement('canvas');adCv.width=1024;adCv.height=1024;
function drawAds(){const x=adCv.getContext('2d'),T=(t,s,X,Y,c,w=900,al='center')=>{x.font=`${w} ${s}px ${F}`;x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(t,X,Y,480)};
 const A=[()=>{x.fillStyle='#d3150c';x.fillRect(0,0,512,256);T('EVACUATE',96,256,90,'#fff');T('Go up. Go north.',52,256,180,'#ffe36b')},
 ()=>{x.fillStyle='#0aa36f';x.fillRect(0,0,512,256);x.fillStyle='#ffe9b3';for(let i=0;i<5;i++){x.beginPath();x.arc(60+i*98,190,62,0,7);x.arc(60+i*98,190,20,0,7,true);x.fill()}T("Molloy's Bagels",62,256,64,'#fff')},
 ()=>{const g=x.createLinearGradient(0,0,512,256);g.addColorStop(0,'#ff3d81');g.addColorStop(1,'#ff9a3c');x.fillStyle=g;x.fillRect(0,0,512,256);x.fillStyle='#fff';x.beginPath();x.ellipse(400,130,70,96,.2,0,7);x.fill();x.fillStyle='#ff3d81';x.beginPath();x.ellipse(400,130,44,70,.2,0,7);x.fill();T('Fizzwell',84,180,110,'#fff');T('colder than the Hudson',32,180,178,'#fff',800)},
 ()=>{x.fillStyle='#141013';x.fillRect(0,0,512,256);x.fillStyle='#ffc93c';for(let i=0;i<22;i++){x.beginPath();x.arc(14+i*23,14,6,0,7);x.arc(14+i*23,242,6,0,7);x.fill()}T('High Tide',98,256,108,'#ffc93c');T('The musical. Held over!',40,256,186,'#fff',800)},
 ()=>{x.fillStyle='#1567e0';x.fillRect(0,0,512,256);x.strokeStyle='#fff';x.lineWidth=12;for(let j=0;j<3;j++){x.beginPath();for(let i=0;i<=512;i+=8)x.lineTo(i,185+j*28+Math.sin(i/28+j)*9);x.stroke()}T('Harbor Savings',66,256,70,'#fff');T('Liquid assets',44,256,132,'#bfe0ff',800)},
 ()=>{x.fillStyle='#f4efe2';x.fillRect(0,0,512,256);x.fillStyle='#e3271b';x.beginPath();x.arc(110,128,84,0,7);x.fill();T('5¢',78,110,134,'#fff');T('Delancey',72,346,94,'#16120f');T('Pickle Co.',72,346,168,'#16120f')},
 ()=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#17c3d6');g.addColorStop(1,'#0b4fa8');x.fillStyle=g;x.fillRect(0,0,512,256);x.fillStyle='#ffd23c';x.beginPath();x.arc(256,256,120,Math.PI,0);x.fill();T('Fly somewhere dry',58,256,72,'#fff')},
 ()=>{x.fillStyle='#ffd60a';x.fillRect(0,0,512,256);T('FLOOD ALERT',80,256,84,'#111');T('Streets closed below 110 St',36,256,168,'#111',800);x.fillStyle='#111';for(let i=-1;i<12;i++){x.beginPath();x.moveTo(i*50,256);x.lineTo(i*50+25,256);x.lineTo(i*50+55,220);x.lineTo(i*50+30,220);x.fill()}}];
 A.forEach((f,i)=>{x.save();x.translate(i%2*512,768-(i/2|0)*256);x.beginPath();x.rect(0,0,512,256);x.clip();f();x.restore()});if(U.uAds.value)U.uAds.value.needsUpdate=true}
function signTex(t,sub){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,128);x.fillStyle=sub||'#00633f';x.fillRect(6,6,500,116);x.fillStyle='#fff';x.font=`900 92px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,72,480);const k=new THREE.CanvasTexture(c);k.colorSpace=THREE.SRGBColorSpace;k.anisotropy=4;return k}
