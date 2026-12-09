// ---------- shared uniforms, textures and shaders ----------
const V3=THREE.Vector3,C=h=>new THREE.Color(h),TAU=Math.PI*2,$=i=>document.getElementById(i);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const W=15; // half width of the avenue, metres
const arr4=n=>Array.from({length:n},()=>new THREE.Vector4(0,9999,0,0));
const U={uTime:{value:0},uS:{value:0},uAmp:{value:1},uSun:{value:new V3(0,.118,-1).normalize()},uL:{value:new V3(-.5,.42,-.75).normalize()},
 uSunC:{value:C('#fff')},uTop:{value:C('#fff')},uHor:{value:C('#fff')},uBack:{value:C('#fff')},uAmb:{value:C('#fff')},uDeep:{value:C('#fff')},uScat:{value:C('#fff')},
 uFlash:{value:0},uBolt:{value:0},uFog:{value:.0042},uLit:{value:.1},uSpot:{value:0},uBoat:{value:new V3()},uN:{value:null},uAds:{value:null},
 uSurge:{value:arr4(3)},uWhirl:{value:arr4(2)},uCross:{value:new THREE.Vector4(0,9999,0,0)},uOb:{value:arr4(12)},uTrail:{value:Array.from({length:32},()=>new THREE.Vector2())},
 uTrailOff:{value:0},uRefl:{value:null},uTM:{value:new THREE.Matrix4()}};

// tileable noise: R soft fbm, G foam cells, B/A ripple slopes
function noiseTex(){
 const N=256,lat=n=>{const a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=Math.random();return a};
 const fbm=(f0,oct)=>{const o=new Float32Array(N*N);let amp=.5,f=f0,tot=0;for(let k=0;k<oct;k++){const L=lat(f);for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N*f,v=y/N*f,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const i1=(i+1)%f,j1=(j+1)%f;
  o[y*N+x]+=amp*mix(mix(L[j*f+i],L[j*f+i1],a),mix(L[j1*f+i],L[j1*f+i1],a),b)}tot+=amp;amp*=.52;f*=2}return o.map(v=>v/tot)};
 const a=fbm(4,6),h=fbm(8,5),G=14,pts=[];for(let i=0;i<G*G;i++)pts.push([Math.random(),Math.random()]);
 const d=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,wx=(x/N*G+(a[k]-.5)*2.2+G)%G,wy=(y/N*G+(h[k]-.5)*2.2+G)%G,ci=wx|0,cj=wy|0;let m=9,m2=9;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pts[((cj+j+G)%G)*G+(ci+i+G)%G],dx=ci+i+p[0]-wx,dy=cj+j+p[1]-wy,q=Math.hypot(dx,dy);if(q<m){m2=m;m=q}else if(q<m2)m2=q}
  const foam=clamp(1-(m2-m)*2.1,0,1)*.75+h[k]*.35,sx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],sy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];
  d[k*4]=clamp((a[k]-.2)*1.67,0,1)*255;d[k*4+1]=clamp(foam,0,1)*255;d[k*4+2]=clamp(.5+sx*5,0,1)*255;d[k*4+3]=clamp(.5+sy*5,0,1)*255}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

const GL_COM=`
uniform float uTime,uS,uAmp,uFlash,uBolt,uFog,uLit,uSpot;uniform vec3 uSun,uL,uSunC,uTop,uHor,uBack,uAmb,uDeep,uScat,uBoat;uniform sampler2D uN;
float h11(float n){return fract(sin(n*91.345)*4375.853);}
float h21(vec2 p){return fract(sin(dot(p,vec2(27.17,61.71)))*4358.5453);}
vec3 sky(vec3 d){vec2 q=normalize(d.xz+vec2(1e-4));float t=smoothstep(-.35,1.,dot(q,normalize(uSun.xz)));float y=clamp(d.y,0.,1.);
 vec3 c=mix(mix(uBack,uHor,t*t),uTop,pow(clamp(y*1.5,0.,1.),.5));float s=max(dot(d,uSun),0.);
 return c+uSunC*(pow(s,9.)*.13+pow(s,120.)*.30)+vec3(.55,.65,.8)*uFlash*.35;}
vec3 fogged(vec3 c,vec3 w){vec3 r=w-cameraPosition;float d=length(r);r/=d;float f=1.-exp(-pow(d*uFog,1.35)*mix(1.,.42,clamp(w.y/90.,0.,1.)));return mix(c,sky(normalize(vec3(r.x,max(r.y,.0)*.5+.015,r.z))),f);}
float spot(vec3 w){vec3 r=w-uBoat-vec3(0.,2.2,0.);float d=length(r);float a=dot(r/d,normalize(vec3(0.,-.035,-1.)));return uSpot*smoothstep(.90,.985,a)*14./(8.+d*.35)*exp(-d*.008);}
`;
// wave height: the same formula exists in JS (height) so the boat rides exactly what you see
const WV=[[.05,6,.9,.55],[-.12,14,1.5,.38],[.24,20,2.3,.34],[-.5,31,3.,.17],[.9,20,3.1,.08]],KS=TAU/400;
const GL_WAVE=`uniform vec4 uSurge[3];uniform vec4 uWhirl[2];
float H(vec2 p){float s=uS-p.y,h=0.;${WV.map(w=>`h+=${w[3].toFixed(3)}*sin(${w[0].toFixed(3)}*p.x+${(w[1]*KS).toFixed(6)}*s+${w[2].toFixed(2)}*uTime);`).join('')}h*=uAmp;
 for(int i=0;i<3;i++){float d=-p.y-uSurge[i].y+sin(p.x*.23+uSurge[i].w)*1.1;float w=d<0.?4.6:10.;h+=uSurge[i].z*exp(-d*d/(w*w));}
 for(int i=0;i<2;i++){vec2 q=p-vec2(uWhirl[i].x,-uWhirl[i].y);h-=uWhirl[i].w*exp(-dot(q,q)/(uWhirl[i].z*uWhirl[i].z*.3));}
 return h;}`;

const skyMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p;}`,
 fragmentShader:GL_COM+`varying vec3 d;void main(){vec3 r=normalize(d);vec3 c=sky(r);float s=max(dot(r,uSun),0.);
 vec2 p=r.xz/(abs(r.y)+.14);float n=texture2D(uN,p*.055+uTime*.0022).r*.62+texture2D(uN,p*.17-uTime*.004).r*.38;
 float cl=smoothstep(.30,.62,n)*smoothstep(.0,.16,r.y);vec3 under=mix(uTop*.42,uHor*.85,pow(s,5.)*.8+.12*smoothstep(.5,.0,r.y));
 under+=uSunC*pow(s,14.)*.35*(1.-smoothstep(.45,.8,n));under+=vec3(.6,.7,.9)*uFlash*smoothstep(.75,.45,n)*.9;under*=.45+1.5*smoothstep(.75,.35,n);c=mix(c,under,cl*.92);
 c+=uSunC*smoothstep(.99870,.99895,s)*9.*min(dot(uSunC,vec3(.33)),1.)*(1.-cl*.6);
 if(uFlash>.02&&r.z<0.){float a=r.x/-r.z,b=uBolt+(texture2D(uN,vec2(uBolt*7.,r.y*.9)).r-.5)*.5+(texture2D(uN,vec2(r.y*4.,uBolt)).r-.5)*.07;c+=vec3(.8,.9,1.)*uFlash*uFlash*min(.0045/abs(a-b),6.)*smoothstep(.0,.05,r.y);}
 gl_FragColor=vec4(c,1.);}`});

// one material for the whole solid world; facades are computed per pixel
const worldMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 color;attribute vec3 st;flat varying vec3 vS;varying vec3 vC,vW,vN;varying vec2 vU;
 void main(){vC=color;vS=st;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:GL_COM+`uniform sampler2D uAds;flat varying vec3 vS;varying vec3 vC,vW,vN;varying vec2 vU;
 float bx(vec2 f,vec2 c,vec2 r,vec2 w){vec2 d=abs(f-c)-r;vec2 a=1.-smoothstep(-w,w,d);return a.x*a.y;}
 void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);vec3 col=vC;vec3 em=vec3(0.);float gl=.06;float k=floor(vS.x+.5);float seed=vS.y;
 if(k>.5&&k<4.5){
  vec2 g=vU,id=floor(g),f=fract(g),w=fwidth(g)*.75+.004;float r=h21(id+seed*17.),r2=h21(id*1.7+seed*5.);
  vec2 wc=vec2(.5),wr=vec2(.23,.31);float far=clamp(max(w.x,w.y)*1.8,0.,1.);
  float dirt=texture2D(uN,vec2(vU.x*.06+seed,vW.y*.011)).r;col*=.62+.66*dirt;
  if(k<1.5){float b=step(.5,fract(g.y*12.));float ln=max(step(.86,fract(g.y*12.)),step(.93,fract(g.x*7.+b*.5)));col*=1.-.28*ln*(1.-clamp(w.y*9.,0.,1.));
   col=mix(col,vec3(.50,.44,.36),bx(f,vec2(.5,.155),vec2(.28,.028),w)+bx(f,vec2(.5,.855),vec2(.28,.04),w));}
  else if(k<2.5){wr=vec2(.27,.33);float pier=mix(smoothstep(.30,.36,abs(f.x-.5)),.35,clamp(w.x*2.5,0.,1.));col*=mix(.55,1.12,pier);}
  else if(k<3.5){wr=vec2(.465,.43);col*=.8;}
  else{wr=vec2(.492,.25);col*=.95+.1*step(.5,f.y);}
  float win=bx(f,wc,wr,w);vec3 gN=normalize(N+vec3((r-.5)*.05,(r2-.5)*.05,(r-.5)*.05));vec3 R=reflect(-V,gN);R.y=abs(R.y);
  float fr=.16+.84*pow(1.-max(dot(V,N),0.),4.);vec3 glass=mix(vec3(.012,.022,.024),sky(R)*(k>2.5&&k<3.5?.95:.65),k>2.5&&k<3.5?max(fr,.42):fr);
  float mull=k<2.5?bx(f,vec2(.5,.5),vec2(.5,.012),w)+bx(f,vec2(.5),vec2(.012,.5),w)*step(1.5,k):0.;glass=mix(glass,vec3(.06),clamp(mull,0.,1.)*(1.-far));
  float lit=step(1.-uLit*(.5+h11(seed)*1.1),r);vec3 lc=mix(vec3(1.,.50,.18),vec3(.62,.85,.95),step(.86,r2))*(.35+r2*.9);
  lc*=(.55+.6*f.y)*mix(1.,.38,step(1.-fract(r2*7.3)*.55,(f.y-.19)/.62))*(.8+.3*texture2D(uN,g*.23+r).r);float brk=step(.80,r2)*step(vW.y,40.);glass=mix(glass,vec3(.006),brk*step(.28,texture2D(uN,g*.31+seed).r));
  em+=lit*win*lc*1.15*(1.-brk*.6);
  // torn-open floors
  float dm=texture2D(uN,vec2(vU.x*.019+seed*3.1,vU.y*.027+seed)).r+(texture2D(uN,vU*.16).r-.5)*.16+(texture2D(uN,vU*.71).r-.5)*.07;float th=vS.z;float hole=smoothstep(th,th+.02,dm),rim=smoothstep(th-.035,th,dm)-hole;
  vec3 inn=mix(vec3(.012,.014,.013),vec3(.21,.19,.165),smoothstep(.1,.06,abs(f.y-.06)));inn=mix(inn,vec3(.12,.1,.085),bx(vec2(fract(g.x*.34),f.y),vec2(.5),vec2(.05,.5),w)*.8);
  float fire=step(.86,h11(seed*3.3+floor(g.y*.5)))*hole;em=em*(1.-hole)+fire*vec3(1.6,.48,.08)*(.45+.55*texture2D(uN,vec2(g.x*.15,g.y*.12-uTime*.35)).r)*smoothstep(.95,.0,f.y);
  col=mix(mix(col,glass,win),vec3(.34,.3,.26),rim*.8);col=mix(col,inn,hole);gl=win*(1.-hole)*.6;
  if(win*(1.-hole)>.5){em+=uSunC*pow(max(dot(R,normalize(uL)),0.),180.)*1.2;}
 }else if(k>4.5&&k<5.5){vec2 u=vU;float gx=step(.992,h11(floor(uTime*7.)+seed+floor(u.y*9.)));u.x+=gx*.06;vec2 cell=vec2(mod(seed,2.),floor(seed/2.));
  vec3 a=texture2D(uAds,(clamp(u,.004,.996)+cell)/vec2(2.,4.)).rgb;float on=step(.07,h11(floor(uTime*11.)*step(.9,h11(floor(uTime*.7)+seed))+seed*3.));
  vec2 led=abs(fract(vU*vec2(150.,90.))-.5);float lw=clamp(fwidth(vU.x)*150.,0.,1.);em+=a*a*(1.35)*on*mix(1.-.55*smoothstep(.28,.5,max(led.x,led.y)),.8,lw);col=vec3(.02);}
 else{em+=vC*vS.z;gl=vS.y;col*=.86+.28*texture2D(uN,vW.xy*.13+vec2(vW.z+uS,0.)*.07).r*(1.-vS.y);}
 float wet=smoothstep(3.2,.2,vW.y+texture2D(uN,vec2((vW.x-vW.z+uS)*.05,.3)).r*2.)*step(.5,k);col*=1.-.55*wet;gl+=wet*.25;
 float nl=dot(N,uL);vec3 lgt=uAmb*(.55+.45*N.y)+uSunC*max(nl*.85+.15,0.)*.62+mix(uBack,uHor,.5-.5*N.z)*.34+vec3(.7,.8,1.)*uFlash*(.35+.4*max(N.y,0.));
 lgt+=vec3(1.,.93,.8)*spot(vW)*max(dot(N,normalize(uBoat+vec3(0.,2.,0.)-vW)),0.)*1.6;
 vec3 R=reflect(-V,N);R.y=abs(R.y);float fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 c=col*lgt*(gl>.5&&k>.5?.8:1.)+em+(k<.5||wet>.01?sky(R)*gl*(.12+fr*.8):vec3(0.))+uSunC*gl*pow(max(dot(R,uL),0.),40.)*.8;
 c+=uSunC*fr*.10*(1.-step(.5,k));
 gl_FragColor=vec4(fogged(c,vW),1.);}`});

const waterMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:GL_COM+GL_WAVE+`varying vec3 vW;void main(){vec3 p=position;p.y=H(p.xz);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:GL_COM+GL_WAVE+`uniform sampler2D uRefl;uniform mat4 uTM;uniform vec4 uCross;uniform vec4 uOb[12];uniform vec2 uTrail[32];uniform float uTrailOff;varying vec3 vW;
 void main(){vec2 p=vW.xz;float s=uS-p.y;float D=length(cameraPosition-vW);float e=.3+D*.004;float h=H(p);vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;
 vec2 q=vec2(p.x,s);vec2 fl=vec2(0.,uTime*3.);
 vec2 d1=texture2D(uN,(q+fl)*vec2(.05,.04)).ba-.5,d2=texture2D(uN,(q*1.+fl*1.7+vec2(uTime*.9,0.))*vec2(.13,.11)).ba-.5,d3=texture2D(uN,(q+fl*2.2-vec2(uTime,0.))*.37).ba-.5;
 float dn=1./(1.+D*.011);vec2 det=(d1*1.25+d2*.95+d3*.6*dn)*(.42+.2*uAmp)*mix(.5,1.,dn);
 vec3 N=normalize(vec3(-g.x-det.x,1.,-g.y+det.y));vec3 V=normalize(cameraPosition-vW);
 float F=.025+.975*pow(1.-clamp(dot(N,V),0.,1.),5.);F=min(F,.82);
 vec4 rp=uTM*vec4(vW.x,vW.y*.35,vW.z,1.);vec2 ru=rp.xy/rp.w+vec2(N.x,-N.z*.8)*vec2(.085,.11);vec3 refl=texture2D(uRefl,clamp(ru,.002,.998)).rgb;refl=min(refl,vec3(3.));
 float back=pow(max(dot(-V,uSun),0.),3.);float up=smoothstep(.1,3.4,h);
 vec3 body=uDeep*(.75+.35*h/(1.+abs(h)))+uScat*(up*(.34+1.25*back)+.10*max(N.z,0.)+.05);
 vec3 c=mix(body,refl,F);
 vec3 hv=normalize(V+normalize(uSun+vec3(0.,.04,0.)));c+=uSunC*pow(max(dot(N,hv),0.),260.)*2.4*smoothstep(13.,6.,abs(p.x-vW.z*0.))*1.;
 // foam
 float ft=texture2D(uN,(q+fl*1.15)*vec2(.085,.05)+d1*.05).g,ff=texture2D(uN,(q+fl*1.3)*vec2(.31,.19)).g;float tx=ft*.62+ff*.38;
 float am=smoothstep(.55,1.75,min(h/max(uAmp,.4),1.3))*.42+smoothstep(.35,.8,length(g))*.12;
 float big=texture2D(uN,(q+fl)*vec2(.013,.0075)).r;am+=smoothstep(.5,.85,big)*.30;
 float bl=step(abs(mod(s+uS*0.,80.)-40.),31.);am+=smoothstep(${W.toFixed(1)}-2.6,${W.toFixed(1)},abs(p.x)+sin(s*.4+uTime*2.)*.3)*step(abs(p.x),${W.toFixed(1)}+.3)*bl*.75;
 for(int i=0;i<3;i++){float d=-p.y-uSurge[i].y+sin(p.x*.23+uSurge[i].w)*1.1;float A=smoothstep(.3,2.,uSurge[i].z);am+=A*(smoothstep(2.6,.6,d)*smoothstep(-3.2,-.3,d+(ff-.5)*2.5)*.72+smoothstep(-10.,-7.5,d)*smoothstep(-4.8,-7.,d)*.5+smoothstep(-5.,-2.,d)*smoothstep(1.,-2.,d)*(.16+.3*texture2D(uN,vec2(p.x*.16,s*.02)).g)+smoothstep(0.,2.,d)*smoothstep(16.,2.,d)*.22);}
 for(int i=0;i<12;i++){vec2 o=abs(p-vec2(uOb[i].x,-uOb[i].y))-uOb[i].zw;float d=length(max(o,0.))+min(max(o.x,o.y),0.);am+=smoothstep(2.3,.0,d)*.6;
  float tl=p.y+uOb[i].y;am+=smoothstep(uOb[i].z*1.1+.4,0.,abs(p.x-uOb[i].x))*smoothstep(uOb[i].w,uOb[i].w+1.,tl)*smoothstep(uOb[i].w+11.,uOb[i].w,tl)*.38;}
 float sw=0.;for(int i=0;i<2;i++){vec2 o=p-vec2(uWhirl[i].x,-uWhirl[i].y);float r=length(o)/uWhirl[i].z;if(r<1.6){float an=atan(o.y,o.x);float sp=sin(an*3.+9.*log(r+.12)+uTime*5.)*.5+.5;am+=smoothstep(1.4,.4,r)*(sp*.75+.1);sw=max(sw,smoothstep(.45,.0,r));}}
 float cd=abs(-p.y-uCross.y);float cr=uCross.z*smoothstep(10.5,6.,cd);if(cr>.01){float cs=texture2D(uN,vec2(p.x*.02-uCross.x*uTime*.42,s*.09)).g;am+=cr*(.28+.75*smoothstep(.4,.75,cs));}
 float bz=p.y-uBoat.z-1.8;if(bz>0.&&bz<46.){float k=(bz+uTrailOff)/1.5;int i0=int(k);vec2 a=uTrail[min(i0,31)],b=uTrail[min(i0+1,31)];vec2 t=mix(a,b,fract(k));float dx=abs(p.x-t.x);float fd=smoothstep(46.,4.,bz)*t.y;
  am+=fd*(smoothstep(1.15+bz*.035,.1,dx)*.85+smoothstep(.75,.0,abs(dx-.9-bz*.17))*.6);}
 am=clamp(am,0.,1.15);float fo=smoothstep(1.02-am,1.34-am,tx)*smoothstep(.02,.14,am);
 vec3 fl2=uAmb*1.05+uSunC*(.26+.30*max(dot(N,uL),0.)+.22*back)+mix(uBack,uHor,.6)*.3+vec3(.7,.8,1.)*uFlash*.7;
 c=mix(c,vec3(.80,.87,.84)*fl2*(.72+.4*ff),fo*.93);c*=1.-sw*.85;
 c+=vec3(1.,.93,.8)*spot(vW)*(fo*.6+.05+.12*max(N.z,0.));
 gl_FragColor=vec4(fogged(c,vW),1.);}`});

const wallMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:GL_COM+`varying vec3 vW,vP,vN;varying vec2 vU;
 void main(){vec3 p=position;vU=uv;float n=texture2D(uN,vec2(p.x*.011+uTime*.03,uv.y*.35-uTime*.07)).r-.5,m=texture2D(uN,vec2(p.x*.045-uTime*.02,uv.y*.9-uTime*.12)).r-.5;
 float o=texture2D(uN,vec2(p.x*.11+uTime*.05,uv.y*1.4-uTime*.2)).r-.5;p.z+=(n*15.+m*8.+o*4.)*(.25+uv.y);p.y+=(n*13.+m*9.+o*5.)*uv.y*uv.y;vP=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:GL_COM+`varying vec3 vW,vP,vN;varying vec2 vU;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));vec3 V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 vec2 t=vec2(vP.x*.032,vU.y*1.15-uTime*.16);vec2 d=texture2D(uN,t*2.1).ba-.5,d2=texture2D(uN,t*5.3).ba-.5;N=normalize(N+vec3(d.x+d2.x*.6,d.y+d2.y*.6,0.)*1.25);
 float st=texture2D(uN,vec2(vP.x*.07,vU.y*.5-uTime*.22)).g,s2=texture2D(uN,vec2(vP.x*.19,vU.y*1.3-uTime*.4)).g;
 vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.03+.6*pow(1.-max(dot(N,V),0.),4.);
 float thin=smoothstep(.35,.95,vU.y);vec3 c=mix(uDeep*1.3,uScat*.5+vec3(.05,.06,.05),thin*.8+.10+.35*(st-.5))*(uAmb*1.2+uSunC*(.35+.55*max(dot(N,uL),0.)))*1.25;c=mix(c,sky(R),F);
 float lip=smoothstep(.70,.93,vU.y),bas=smoothstep(.30,.05,vU.y);
float iso=texture2D(uN,vec2(vP.x,vP.y+vP.z*.6-uTime*5.)*.035).g*.55+texture2D(uN,vec2(vP.x,vP.y-vP.z*.5-uTime*7.)*.11).g*.45;float am=.10+.55*texture2D(uN,vec2(vP.x*.014,vU.y*.55-uTime*.06)).r+lip*.62+bas*.8;float fo=smoothstep(1.05-am,1.32-am,mix(st*.6+s2*.4,iso,clamp(lip*.7+bas*.85,0.,1.)));
 c=mix(c,vec3(.80,.86,.83)*(.35+.95*mix(s2,iso,clamp(lip+bas,0.,1.)))*(uAmb*1.15+uSunC*(.30+.5*max(dot(N,uL),0.))+vec3(.6,.7,.9)*uFlash),fo*.95);
 gl_FragColor=vec4(mix(c,fogged(c,vW),.8),1.);}`});
