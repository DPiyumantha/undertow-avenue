// ---------- renderer, reflection, bloom, lens ----------
const canvas=$('c'),R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});R.autoClear=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.1,1500),mcam=new THREE.PerspectiveCamera();scene.fog=new THREE.FogExp2(0xffffff,.004);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
U.uN.value=noiseTex();{const t=new THREE.CanvasTexture(adCv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;U.uAds.value=t;drawAds()}
const skyM=new THREE.Mesh(new THREE.SphereGeometry(10,32,24),skyMat);skyM.frustumCulled=false;skyM.renderOrder=-10;scene.add(skyM);
const water=new THREE.Mesh(waterGeo(),waterMat);water.frustumCulled=false;water.renderOrder=5;scene.add(water);
const wall=new THREE.Mesh(waveWall(),wallMat);wall.frustumCulled=false;scene.add(wall);
const HF={type:THREE.HalfFloatType,depthBuffer:false};
const rtS=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),rtR=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),rtA=new THREE.WebGLRenderTarget(4,4,HF),rtB=rtA.clone(),rtC=rtA.clone(),rtD=rtA.clone();U.uRefl.value=rtR.texture;
const fs=new THREE.Scene(),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fq.frustumCulled=false;fs.add(fq);
const FV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(f,un)=>new THREE.ShaderMaterial({vertexShader:FV,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false});
const bright=pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(texture2D(t,u+px*vec2(i,j)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.9,l),1.);}',{t:{value:null},px:{value:new THREE.Vector2()},th:{value:.85}});
const blur=pass('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.094;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.012;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}});
function dropTex(){const N=512,d=new Uint8Array(N*N*4).fill(128);for(let i=0;i<N*N;i++)d[i*4+2]=0;for(let k=0;k<60;k++){const x=rnd(N),y=rnd(N),r=rnd(1)**3*26+5;for(let j=-r|0;j<=r*1.3;j++)for(let i=-r|0;i<=r;i++){const e=Math.hypot(i,j/1.2)/r;if(e<1){const q=((y+j+N|0)%N*N+(x+i+N|0)%N)*4;d[q]=128+i/r*120;d[q+1]=128+j/r/1.2*120;d[q+2]=255*Math.min(1,(1-e*e)*1.6);d[q+3]=128}}}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
const PU={t:{value:rtS.texture},b1:{value:rtA.texture},b2:{value:rtC.texture},dr:{value:dropTex()},n:U.uN,wet:{value:0},asp:{value:1},rad:{value:0},time:U.uTime,drown:{value:0},hurt:{value:0},deep:U.uScat};
const comp=pass(`uniform sampler2D t,b1,b2,dr,n;uniform float wet,asp,rad,time,drown,hurt;uniform vec3 deep;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 p=u,q=u-.5;vec2 k=vec2(u.x*asp,u.y)*1.15;vec4 d=texture2D(dr,k+vec2(0.,time*.015));float on=d.b*smoothstep(1.-wet,1.35-wet,texture2D(n,k*.5).r);p+=(d.rg-.502)*on*.055;
 if(drown>0.)p+=(texture2D(n,u*.6+time*.12).ba-.5)*drown*.14;
 float r2=dot(q,q);vec3 c=vec3(0.);vec2 s=(vec2(.5,.56)-p)*(rad*r2*.30);for(int i=0;i<6;i++)c+=texture2D(t,p+s*float(i)/5.).rgb;c/=6.;
 vec2 ca=q*r2*(.003+rad*.006);c.r=mix(c.r,texture2D(t,p+ca).r,.8);c.b=mix(c.b,texture2D(t,p-ca).b,.8);
 c+=texture2D(b1,p).rgb*.32+texture2D(b2,p).rgb*.42;
 c=mix(c,deep*.35*(.5+texture2D(n,u*.8-time*.1).g)+vec3(.25,.32,.3)*smoothstep(.55,.8,texture2D(n,u*1.7+vec2(0.,time*.5)).g),drown*.93);
 c=aces(c*1.02);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.18);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.93);c*=1.-r2*.62;c=mix(c,vec3(.85,.08,.02),hurt*smoothstep(.12,.6,r2)*.75);
 c+=(fract(sin(dot(u*(1.+fract(time)),vec2(129.98,782.33)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`,PU);
const run=(m,rt)=>{fq.material=m;R.setRenderTarget(rt);R.render(fs,fc)};
let pr=Math.min(devicePixelRatio||1,1.75),q=1,vw=1,vh=1;
function size(){vw=innerWidth||1;vh=innerHeight||1;R.setPixelRatio(pr*q);R.setSize(vw,vh,false);const w=Math.max(2,vw*pr*q|0),h=Math.max(2,vh*pr*q|0);rtS.setSize(w,h);rtR.setSize(Math.max(2,w*.5|0),Math.max(2,h*.5|0));
 for(const[t,k]of[[rtA,4],[rtB,4],[rtC,10],[rtD,10]])t.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));cam.aspect=vw/vh;PU.asp.value=vw/vh}
addEventListener('resize',size);
const pl=new THREE.Plane(),cp=new THREE.Vector4(),qv=new THREE.Vector4(),t1=new V3(),t2=new V3();let hideR=[];
function mirror(){cam.updateMatrixWorld();t1.setFromMatrixPosition(cam.matrixWorld);mcam.position.set(t1.x,-t1.y,t1.z);t2.set(0,0,-1).transformDirection(cam.matrixWorld).add(t1);mcam.up.set(0,1,0).transformDirection(cam.matrixWorld);mcam.up.y*=-1;mcam.up.negate();
 mcam.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(new V3(0,1,0));mcam.lookAt(t2.x,-t2.y,t2.z);mcam.far=cam.far;mcam.updateMatrixWorld();mcam.projectionMatrix.copy(cam.projectionMatrix);
 U.uTM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
 pl.setFromNormalAndCoplanarPoint(new V3(0,1,0),new V3(0,-.35,0)).applyMatrix4(mcam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=mcam.projectionMatrix.elements;
 qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(qv));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w}
let fr=0;
function draw(){cam.updateProjectionMatrix();if(q>.6||fr++%2==0){mirror();water.visible=false;hideR.forEach(o=>o.visible=false);R.setRenderTarget(rtR);R.render(scene,mcam);water.visible=true;hideR.forEach(o=>o.visible=true)}
 R.setRenderTarget(rtS);R.render(scene,cam);
 bright.uniforms.t.value=rtS.texture;bright.uniforms.px.value.set(1/rtS.width,1/rtS.height);bright.uniforms.th.value=.85;run(bright,rtA);
 const bl=(a,b,k)=>{blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(k/a.width,0);run(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,k/a.height);run(blur,a)};bl(rtA,rtB,1);
 bright.uniforms.t.value=rtA.texture;bright.uniforms.px.value.set(1/rtA.width,1/rtA.height);bright.uniforms.th.value=-1;run(bright,rtC);bl(rtC,rtD,1);bl(rtC,rtD,2);run(comp,null)}

// ---------- particles and rain ----------
const PN=2400,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),PA=Array.from({length:PN},()=>({l:0}));let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('col',new THREE.BufferAttribute(pc,4).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('sz',new THREE.BufferAttribute(ps,1).setUsage(THREE.DynamicDrawUsage));
const PUN={...U,uH:{value:600}};
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:PUN,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:'attribute vec4 col;attribute float sz;uniform float uH;varying vec4 c;varying float r;void main(){c=col;r=fract(position.x*3.7+sz*9.);vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(sz*uH/max(-v.z,.5),uH*.45);if(-v.z<1.2)gl_PointSize=0.;}',
 fragmentShader:GL_COM+'varying vec4 c;varying float r;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float n=texture2D(uN,gl_PointCoord*.4+r).r;float a=smoothstep(.5,.0,d+(n-.5)*.75);a*=a;if(a<.01)discard;vec3 k=c.rgb;if(c.a>=0.){k*=uAmb*1.5+mix(uSunC,vec3(dot(uSunC,vec3(.33))),.6)*.5+uBack*.3+vec3(.7,.8,1.)*uFlash;a*=c.a;gl_FragColor=vec4(k*a,a);}else{a*=-c.a;gl_FragColor=vec4(k*a,a*.12);}}'}));
pts.frustumCulled=false;pts.renderOrder=9;scene.add(pts);
// a>0 lit by the sky, a<0 glows by itself
function puff(x,y,z,vx,vy,vz,life,s0,s1,r,g,b,a,gr=-14){const p=PA[pi=(pi+1)%PN];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.l=p.L=life;p.s0=s0;p.s1=s1;p.a=a;p.g=gr;const i=pi*4;pc[i]=r;pc[i+1]=g;pc[i+2]=b}
function stepP(dt,mv){for(let i=0;i<PN;i++){const p=PA[i];if(p.l<=0){ps[i]=0;continue}p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt+mv;const k=1-p.l/p.L;pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;ps[i]=mix(p.s0,p.s1,k);pc[i*4+3]=p.a*(1-k)*Math.min(1,k*9);if(p.z>30&&mv)p.l=0}for(const k of['position','col','sz'])pg.attributes[k].needsUpdate=true}
const splash=(x,y,z,n,v)=>{for(let i=0;i<n;i++){const a=rnd(TAU),r=rnd(v*.55);puff(x+Math.cos(a)*rnd(1.5),y,z+Math.sin(a)*rnd(1.5),Math.cos(a)*r,rnd(v*.4,v*1.1),Math.sin(a)*r,rnd(.6,1.2),.8,rnd(2,3.8),1,1.05,1.02,rnd(.25,.45));for(let j=0;j<3;j++)puff(x+rnd(-1.5,1.5),y,z+rnd(-1.5,1.5),Math.cos(a+j)*r*1.2,rnd(v*.5,v*1.5),Math.sin(a+j)*r*1.2,rnd(.6,1.3),rnd(.2,.5),rnd(.2,.6),1.1,1.15,1.12,1)}};
const RN=1100,rg=new THREE.BufferGeometry(),ra=new Float32Array(RN*6),re=new Float32Array(RN*2);for(let i=0;i<RN;i++){const a=rnd(),b=rnd(),c=rnd();ra.set([a,b,c,a,b,c],i*6);re[i*2+1]=1}rg.setAttribute('position',new THREE.BufferAttribute(ra,3));rg.setAttribute('e',new THREE.BufferAttribute(re,1));
const rain=new THREE.LineSegments(rg,new THREE.ShaderMaterial({uniforms:{...U,uRain:{value:.5},uV:{value:30},uRS:{value:0}},transparent:true,depthWrite:false,vertexShader:'attribute float e;uniform float uTime,uV,uRain,uRS;varying float a;void main(){vec3 p=position;vec3 q=vec3(p.x*44.-22.,fract(p.y-uTime*1.5)*24.-2.,fract(p.z+uRS/60.)*60.-52.);q.y+=e*.85;q.x+=e*.1;q.z-=e*uV*.022;q.xz+=vec2(cameraPosition.x,0.);a=step(fract(p.x*37.+p.z*11.),uRain)*(1.-e*.7);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
 fragmentShader:'uniform vec3 uAmb,uHor;varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4((uAmb+uHor*.5)*.8+.05,a*.30);}'}));rain.frustumCulled=false;rain.renderOrder=10;scene.add(rain);hideR=[pts,rain];

// ---------- light through the run: sunset, storm, night, cold dawn ----------
const SK=[{d:0,sun:'#ff9a52',si:1.9,top:'#3f6f80',hor:'#ff9d62',back:'#35565a',amb:'#8fb4b4',ai:.62,deep:'#06312f',sc:'#1fb090',lit:.09,rain:.12,storm:0,spot:0},
{d:950,sun:'#ff8d6a',si:1.35,top:'#3a4a78',hor:'#d98492',back:'#2f3f58',amb:'#8d9ac0',ai:.55,deep:'#062a33',sc:'#1c9a93',lit:.2,rain:.4,storm:.3,spot:0},
{d:1900,sun:'#b7c9c4',si:.45,top:'#26383f',hor:'#7d9a94',back:'#22322f',amb:'#8eaaa8',ai:.62,deep:'#072a27',sc:'#2b9078',lit:.2,rain:1,storm:1,spot:.4},
{d:3000,sun:'#8fa8ff',si:.28,top:'#0b1430',hor:'#31436f',back:'#10182e',amb:'#7088c8',ai:.36,deep:'#03131f',sc:'#1a6a8a',lit:.28,rain:.75,storm:.7,spot:1},
{d:4300,sun:'#ffb3a0',si:.9,top:'#4d7f92',hor:'#f2b8a4',back:'#49686f',amb:'#a5c4c8',ai:.62,deep:'#08363a',sc:'#2fb5a0',lit:.16,rain:.1,storm:0,spot:.1}];
const SL=5400,ca=new THREE.Color(),cb=new THREE.Color();let storm=0;
function setSky(d){d%=SL;let i=SK.length-1;while(SK[i].d>d)i--;const a=SK[i],b=SK[(i+1)%SK.length],e=b.d||SL;let t=(d-a.d)/(e-a.d);t=clamp((t-.3)/.6,0,1);t=t*t*(3-2*t);const c=(u,k,m=1,n=1)=>u.value.copy(ca.set(a[k]).multiplyScalar(m)).lerp(cb.set(b[k]).multiplyScalar(n),t),n=k=>mix(a[k],b[k],t);
 c(U.uSunC,'sun',a.si,b.si);c(U.uTop,'top');c(U.uHor,'hor');c(U.uBack,'back');c(U.uAmb,'amb',a.ai,b.ai);c(U.uDeep,'deep');c(U.uScat,'sc');U.uLit.value=n('lit');U.uSpot.value=n('spot');rain.material.uniforms.uRain.value=n('rain');storm=n('storm');scene.fog.color.copy(U.uHor.value)}

// ---------- sound, all synthesised ----------
let AC,mg,eng,engF,engG,seaG,seaF,muted=false,nb;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();mg=AC.createGain();mg.gain.value=muted?0:.55;const cmp=AC.createDynamicsCompressor();mg.connect(cmp);cmp.connect(AC.destination);
 nb=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.96+(Math.random()*2-1)*.22;d[i]=b*1.2}
 const src=AC.createBufferSource();src.buffer=nb;src.loop=true;seaF=AC.createBiquadFilter();seaF.type='lowpass';seaF.frequency.value=600;seaG=AC.createGain();seaG.gain.value=.3;src.connect(seaF);seaF.connect(seaG);seaG.connect(mg);src.start();
 eng=[AC.createOscillator(),AC.createOscillator()];eng[0].type='sawtooth';eng[1].type='square';engF=AC.createBiquadFilter();engF.type='lowpass';engF.frequency.value=380;engG=AC.createGain();engG.gain.value=0;eng.forEach(o=>{o.connect(engF);o.start()});engF.connect(engG);engG.connect(mg)}catch(e){AC=null}}
function noise(f0,f1,len,g,type='lowpass'){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();s.buffer=nb;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.02,len*.2));a.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(a);a.connect(mg);s.start(t,rnd(1.5));s.stop(t+len)}
function tone(fs,g=.16,d=.1,type='triangle'){if(!AC)return;fs.forEach((f,i)=>{const t=AC.currentTime+i*d*.7,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d*2.2);o.connect(a);a.connect(mg);o.start(t);o.stop(t+d*2.3)})}
