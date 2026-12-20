
/* =====================================================================
   PHASE TWO · THE NIGHT OF FALLING LIGHTS
   After the trial the sun goes down. The Warden sleeps at the Lantern's foot; the Tyrant's spire fires
   nine lights. One falls into the training yard and forms the Prodrome, a warning. The other eight are
   the Symptoms, seen afterwards in a vision. Sections: SKY (dusk and night) · STREAKS AND ORBS · CINE
   (cutscene engine) · NIGHT SHOW · STORY (stages, objectives, villagers) · then p8b BOSS · p8c SYMPTOMS
   · p8d VISION AND LEDGER.
   ===================================================================== */

/* ===================== sky: golden hour, dusk, night ===================== */
const SKYP=[
  {zen:[.15,.19,.31],hor:[1,.6,.33],sun:[1.8,1.05,.52],fog:[.66,.47,.32],fd:.0056,lc:[1,.76,.52],li:3.2,hs:[.58,.62,.76],hg:[.36,.26,.17],hi:.62,ex:1.02,far:[1,1,1],smk:[1,1,1],lan:22},
  {zen:[.045,.05,.12],hor:[.6,.26,.19],sun:[1.1,.36,.16],fog:[.25,.165,.165],fd:.0062,lc:[1,.52,.36],li:1.1,hs:[.3,.32,.52],hg:[.13,.09,.09],hi:.52,ex:1.1,far:[.48,.36,.4],smk:[.5,.42,.45],lan:26},
  {zen:[.007,.011,.032],hor:[.034,.046,.092],sun:[.36,.42,.55],fog:[.026,.034,.062],fd:.0068,lc:[.56,.7,1],li:.85,hs:[.15,.21,.4],hg:[.035,.035,.055],hi:.6,ex:1.18,far:[.085,.095,.15],smk:[.13,.14,.19],lan:30}];
const DAY_SUN=SUN.clone(),MOON=new THREE.Vector3(-.13,.44,-.89).normalize(),SET_SUN=new THREE.Vector3(DAY_SUN.x,-.07,DAY_SUN.z).normalize(),LDIR=SUN.clone();
const Sky={k:0,envK:0,tk:0,rate:0,
  // k: 0 golden hour, .5 dusk, 1 night. go() eases towards a target; set() jumps.
  go(k,secs){this.tk=k;this.rate=secs>0?Math.abs(k-this.k)/secs:1e9},
  set(k){this.tk=k;this.rate=0;this.apply(k)},
  tick(dt){if(this.k===this.tk)return;const s=this.rate>=1e8?1:this.rate*dt;this.apply(Math.abs(this.tk-this.k)<=s?this.tk:this.k+Math.sign(this.tk-this.k)*s)},
  apply(k){k=clamp(k,0,1);this.k=k;const two=k>=.5,a=SKYP[two?1:0],b=SKYP[two?2:1],u=two?(k-.5)*2:k*2;
    const L=(key,c)=>c.setRGB(lerp(a[key][0],b[key][0],u),lerp(a[key][1],b[key][1],u),lerp(a[key][2],b[key][2],u));
    L('zen',SKY.zen);L('hor',SKY.hor);L('fog',SKY.fog);scene.fog.color.copy(SKY.fog);scene.fog.density=lerp(a.fd,b.fd,u);
    // the sun sinks below the horizon by dusk; past it the moon rises in the north-west, over the spire
    if(!two){SUN.copy(DAY_SUN).lerp(SET_SUN,sstep(0,1,u)).normalize();L('sun',SKY.sun)}
    else if(u<.3){SUN.copy(SET_SUN);const f=1-u/.3;SKY.sun.setRGB(SKYP[1].sun[0]*f,SKYP[1].sun[1]*f,SKYP[1].sun[2]*f)}
    else{SUN.copy(MOON);const f=sstep(.3,1,u),m=SKYP[2].sun;SKY.sun.setRGB(m[0]*f,m[1]*f,m[2]*f)}
    LDIR.copy(two&&u>=.3?MOON:SUN);if(LDIR.y<.12){LDIR.y=.12;LDIR.normalize()}
    if(W.sun){L('lc',W.sun.color);W.sun.intensity=two&&u<.3?lerp(a.li,b.li,u)*(1-u/.3*.6):lerp(a.li,b.li,u);L('hs',W.hemi.color);L('hg',W.hemi.groundColor);W.hemi.intensity=lerp(a.hi,b.hi,u)}
    renderer.toneMappingExposure=lerp(a.ex,b.ex,u);
    if(W.farMesh)L('far',W.farMesh.material.color);if(W.spireBody)L('far',W.spireBody.material.color);if(SMK.mesh&&SMK.mesh.material.uniforms.uSC)L('smk',SMK.mesh.material.uniforms.uSC.value);
    if(W.lanternLight)W.lanternLight.userData.base=lerp(a.lan,b.lan,u);
    if(W.skyU&&W.skyU.uNight)W.skyU.uNight.value=sstep(.55,1,k);
    if(Math.abs(k-this.envK)>.18||(k!==this.envK&&(k===0||k===1)))this.env()},
  env(){if(!W.envScene)return;this.envK=this.k;try{const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromScene(W.envScene,.02,.1,200);pm.dispose();const old=W.envRT;W.envRT=rt;scene.environment=rt.texture;if(old)old.dispose()}catch(e){}}};

/* ===================== streaks and falling lights ===================== */
const _t1=new THREE.Vector3(),_t2=new THREE.Vector3(),_t3=new THREE.Vector3(),_t4=new THREE.Vector3();
const STREAK_VS=`attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const STREAK_FS=`uniform vec3 uC;uniform float uO;varying float vA;void main(){gl_FragColor=vec4(uC*vA*uO,1.);}`;
// a camera-facing ribbon that follows a moving point: comet tails, sweeping beams, lightning
class Streak{
  constructor(n,w,col,parent){this.n=n;this.w=w;this.h=[];this.parent=parent||scene;const g=new THREE.BufferGeometry();this.pos=new Float32Array(n*6);this.al=new Float32Array(n*2);const idx=[];
    for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('aA',new THREE.BufferAttribute(this.al,1));
    this.mat=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(col[0],col[1],col[2])},uO:{value:1}},vertexShader:STREAK_VS,fragmentShader:STREAK_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;this.mesh.visible=false;this.parent.add(this.mesh)}
  push(p){if(this.h.length>=this.n){const v=this.h.pop();v.copy(p);this.h.unshift(v)}else this.h.unshift(p.clone())}
  clear(){this.h.length=0;this.mesh.visible=false}
  update(cam,taper=1){const h=this.h,n=this.n,m=h.length;if(m<2){this.mesh.visible=false;return}this.mesh.visible=true;
    for(let i=0;i<n;i++){const j=Math.min(i,m-1),a=h[j],nx=h[Math.min(j+1,m-1)],pv=h[Math.max(j-1,0)];_t1.subVectors(pv,nx);if(_t1.lengthSq()<1e-10)_t1.set(0,1,0);_t2.subVectors(cam,a);_t3.crossVectors(_t1,_t2);const l=_t3.length()||1;
      const f=this.flat?1:1-j/(n-1),w=this.w*lerp(1,f,taper)*(i<m?1:0);_t3.multiplyScalar(w/l);const o=i*6;this.pos[o]=a.x+_t3.x;this.pos[o+1]=a.y+_t3.y;this.pos[o+2]=a.z+_t3.z;this.pos[o+3]=a.x-_t3.x;this.pos[o+4]=a.y-_t3.y;this.pos[o+5]=a.z-_t3.z;
      const al=i<m?Math.pow(f,1.4):0;this.al[i*2]=al;this.al[i*2+1]=al}
    const A=this.mesh.geometry.attributes;A.position.needsUpdate=A.aA.needsUpdate=true}
  dispose(){this.parent.remove(this.mesh);this.mesh.geometry.dispose();this.mat.dispose()}}
function glowSprite(col,s,o=1){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(col[0],col[1],col[2]),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));m.scale.setScalar(s);return m}
// a falling light: a hot core, a halo and a long tail, flown along a cubic curve between two times
class Orb{
  constructor(col,size,parent){this.col=col;this.parent=parent||scene;this.g=new THREE.Group();this.parent.add(this.g);this.size=size;
    this.core=new THREE.Mesh(new THREE.IcosahedronGeometry(size*.5,1),new THREE.MeshBasicMaterial({color:new THREE.Color(col[0]*2.2+1,col[1]*2.2+1,col[2]*2.2+1),fog:false}));this.g.add(this.core);
    this.glow=glowSprite(col,size*4);this.halo=glowSprite([col[0]*.16,col[1]*.16,col[2]*.16],size*8);this.g.add(this.glow,this.halo);
    this.trail=new Streak(56,size*1.1,[col[0]*1.4,col[1]*1.4,col[2]*1.4],this.parent);this.g.visible=false;this.curve=null;this.t0=0;this.t1=1;this.done=false;this.p=new THREE.Vector3()}
  fly(pts,t0,t1){this.curve=new THREE.CubicBezierCurve3(...pts);this.t0=t0;this.t1=t1;this.done=false;this.trail.clear()}
  update(t,cam){if(!this.curve)return;const u=(t-this.t0)/(this.t1-this.t0);
    if(u<0){this.g.visible=false;this.trail.mesh.visible=false;return}
    if(u>1){this.g.visible=false;if(!this.done){this.done=true}this.trail.push(this.p);this.trail.update(cam);if(this.trail.h.length)this.trail.h.pop();return}
    this.curve.getPoint(u,this.p);this.g.position.copy(this.p);this.g.visible=true;this.trail.push(this.p);this.trail.update(cam);
    // telephoto shots would magnify the glow into a white-out, so it holds its on-screen size instead
    const fl=1+Math.sin(t*31+this.size)*.08,zk=Math.min(1,Math.max(.32,camera.fov/52));this.glow.scale.setScalar(this.size*5*fl*zk);this.halo.scale.setScalar(this.size*8*zk);this.core.scale.setScalar(.4+.6*zk);this.trail.w=this.size*1.1*(.3+.7*zk)}
  dispose(){this.parent.remove(this.g);this.trail.dispose()}}

/* ===================== soft particles: dust, smoke, fog =====================
   The FX points add light; these darken or tint the air, so smoke reads against a bright sky. */
const PUFF={n:600};
function buildPuffs(){const n=PUFF.n,g=new THREE.BufferGeometry();PUFF.pos=new Float32Array(n*3);PUFF.col=new Float32Array(n*4);PUFF.size=new Float32Array(n);PUFF.vel=new Float32Array(n*3);PUFF.life=new Float32Array(n);PUFF.max=new Float32Array(n);PUFF.s0=new Float32Array(n);PUFF.s1=new Float32Array(n);PUFF.a0=new Float32Array(n);PUFF.i=0;
  g.setAttribute('position',new THREE.BufferAttribute(PUFF.pos,3));g.setAttribute('aC',new THREE.BufferAttribute(PUFF.col,4));g.setAttribute('aS',new THREE.BufferAttribute(PUFF.size,1));
  PUFF.mesh=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPR:FX.u.uPR},transparent:true,depthWrite:false,
    vertexShader:`attribute float aS;attribute vec4 aC;uniform float uPR;varying vec4 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(420.,aS*uPR*(300./max(.5,-mv.z)));vC=aC;}`,
    fragmentShader:`varying vec4 vC;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.05,d);a*=.75+.25*sin(atan(c.y,c.x)*3.+vC.a*20.);gl_FragColor=vec4(vC.rgb,a*clamp(vC.a,0.,1.));}`}));
  PUFF.mesh.frustumCulled=false;PUFF.mesh.renderOrder=2;scene.add(PUFF.mesh)}
function puff(x,y,z,o={}){const n=o.n||4;for(let k=0;k<n;k++){const i=PUFF.i=(PUFF.i+1)%PUFF.n,sp=o.sp??1,a=Math.random()*TAU;
  PUFF.pos[i*3]=x+(Math.random()-.5)*(o.spread||.5);PUFF.pos[i*3+1]=y+(Math.random()-.5)*(o.spread||.5)*.4;PUFF.pos[i*3+2]=z+(Math.random()-.5)*(o.spread||.5);
  PUFF.vel[i*3]=Math.cos(a)*sp*Math.random()+(o.vx||0);PUFF.vel[i*3+1]=(o.up??.6)*(.5+Math.random()*.5);PUFF.vel[i*3+2]=Math.sin(a)*sp*Math.random()+(o.vz||0);
  const c=o.c||[.3,.28,.26];PUFF.col[i*4]=c[0];PUFF.col[i*4+1]=c[1];PUFF.col[i*4+2]=c[2];PUFF.a0[i]=o.a??.55;PUFF.s0[i]=(o.size||1.2)*(.7+Math.random()*.6);PUFF.s1[i]=PUFF.s0[i]*(o.grow??2.2);PUFF.life[i]=PUFF.max[i]=(o.life||2)*(.7+Math.random()*.6)}}
function updatePuffs(dt){if(!PUFF.mesh)return;const dr=Math.exp(-1.2*dt);for(let i=0;i<PUFF.n;i++){if(PUFF.life[i]<=0){PUFF.col[i*4+3]=0;continue}PUFF.life[i]-=dt;const t=1-PUFF.life[i]/PUFF.max[i];
  PUFF.vel[i*3]*=dr;PUFF.vel[i*3+2]*=dr;PUFF.vel[i*3+1]*=Math.exp(-.5*dt);PUFF.pos[i*3]+=PUFF.vel[i*3]*dt;PUFF.pos[i*3+1]+=PUFF.vel[i*3+1]*dt;PUFF.pos[i*3+2]+=PUFF.vel[i*3+2]*dt;
  PUFF.size[i]=lerp(PUFF.s0[i],PUFF.s1[i],1-(1-t)*(1-t));PUFF.col[i*4+3]=PUFF.a0[i]*Math.min(1,t*6)*(1-t)}
  const A=PUFF.mesh.geometry.attributes;A.position.needsUpdate=A.aC.needsUpdate=A.aS.needsUpdate=true}
// the particle layers move to whichever scene is being drawn (the village, or a vision)
function fxTo(sc){for(const m of[FX.mesh,PUFF.mesh])if(m&&m.parent!==sc)sc.add(m)}

/* ===================== cutscene engine =====================
   A list of shots, each with a duration, a camera function (u in 0..1, absolute time) and timed events.
   Letterbox and caption cards reuse the prologue's elements. Skipping runs every remaining event's skip
   handler so the world ends up where the scene would have left it. */
const Cine={on:false,t:0,shots:null,T:0,cb:null,fired:null,card:-1,skippable:true,fov:55,
  play(shots,o={}){this.shots=shots;this.t=0;this.ex0=null;this.T=shots.reduce((s,x)=>s+x.d,0);this.cb=o.end||null;this.fired=new Set();this.card=-1;this.skippable=o.skip!==false;this.prev=G.mode;this.on=true;
    G.mode='cine';setPrompt('');Dlg.reset();releasePointer();show('hud',false);show('touch',false);P.lock=null;
    const el=$('intro');el.classList.remove('hidden');requestAnimationFrame(()=>el.classList.remove('off'));$('introCard').classList.remove('on');$('introSkip').textContent=o.skipLabel||'Skip';show('introSkip',this.skippable);
    if(o.fadeIn!==false){$('fade').classList.add('on');setTimeout(()=>$('fade').classList.remove('on'),80)}},
  update(dt){if(!this.on)return;this.t+=dt;let acc=0,i=0;const S=this.shots;while(i<S.length-1&&this.t>=acc+S[i].d){acc+=S[i].d;i++}
    const s=S[i],u=clamp((this.t-acc)/s.d,0,1);
    // timed events carry absolute times from the start of the scene, listed on the shot they belong to
    for(let j=0;j<S.length;j++){const sh=S[j];if(sh.ev)for(let k=0;k<sh.ev.length;k++){const id=j*100+k,e=sh.ev[k];if(!this.fired.has(id)&&this.t>=e[0]){this.fired.add(id);try{e[1]()}catch(err){console.error(err)}}}}
    if(s.cam){const c=s.cam(u,this.t-acc,s.d);if(c){camera.position.copy(c.p);camera.lookAt(c.l);const f=c.f||55;if(Math.abs(camera.fov-f)>.01){camera.fov=f;camera.updateProjectionMatrix()}if(c.roll)camera.rotation.z+=c.roll}}
    if(s.ex!=null){if(this.ex0==null)this.ex0=renderer.toneMappingExposure;renderer.toneMappingExposure=this.ex0*(typeof s.ex==='function'?s.ex(u):s.ex)}else if(this.ex0!=null){renderer.toneMappingExposure=this.ex0;this.ex0=null}
    // a shot may also hold the bloom back, for close looks at many bright lights at once
    if(typeof bloom!=='undefined'&&bloom)bloom.strength=.62*(s.bl!=null?(typeof s.bl==='function'?s.bl(u):s.bl):1);
    if(G.trauma>0&&save.settings.shake){const sh=G.trauma*G.trauma;camera.rotation.x+=(Math.random()-.5)*.05*sh;camera.rotation.y+=(Math.random()-.5)*.05*sh;G.trauma=Math.max(0,G.trauma-dt*1.4)}
    const card=s.card,on=card&&(this.t-acc)>(card.at||.6)&&(this.t-acc)<s.d-(card.out??.6);if(card&&this.card!==i){this.card=i;$('introKick').textContent=card.k||'';$('introText').textContent=card.t||''}
    $('introCard').classList.toggle('on',!!on);
    if(this.t>=this.T)this.end()},
  skip(){if(!this.on||!this.skippable)return;const S=this.shots;for(let j=0;j<S.length;j++){const sh=S[j];if(sh.ev)for(let k=0;k<sh.ev.length;k++){const id=j*100+k,e=sh.ev[k];if(!this.fired.has(id)){this.fired.add(id);if(e[2]===false)continue;try{(e[2]||e[1])()}catch(err){console.error(err)}}}}
    $('fade').classList.add('on');setTimeout(()=>{this.end();$('fade').classList.remove('on')},420)},
  end(){if(!this.on)return;this.on=false;if(this.ex0!=null){renderer.toneMappingExposure=this.ex0;this.ex0=null}if(typeof bloom!=='undefined'&&bloom)bloom.strength=.62;camera.fov=55;camera.updateProjectionMatrix();$('introCard').classList.remove('on');const el=$('intro');el.classList.add('off');setTimeout(()=>{if(!this.on)el.classList.add('hidden')},700);$('introSkip').textContent='Skip prologue';show('introSkip',true);
    const cb=this.cb;this.cb=null;if(cb)cb();else this.resume()},
  resume(){G.mode='play';show('hud',true);show('touch',isTouch);camS.init=false;canvas.focus()}};
// camera helpers for shots: ease along two points, or along a curve
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function camLine(p0,p1,l0,l1,f0=55,f1=f0,ease=easeIO){const p=new THREE.Vector3(),l=new THREE.Vector3();return u=>{const e=ease(u);return{p:p.lerpVectors(p0,p1,e),l:l.lerpVectors(l0,l1,e),f:lerp(f0,f1,e)}}}

/* ===================== the night show: nine lights leave the spire =====================
   Colours hint at what each light becomes; the vision later shows the same colours landing. */
const SPIRE_TIP=()=>V3(SPIRE.x,286,SPIRE.z);
const ARENA={x:18,z:20.5,hw:8.2,hd:5.7};
const NIGHT={orbs:[],t:0,on:false,impact:null};
// compass bearings (radians, 0 = south, +x east) for Confabula W, Echolalia E hills, Pyrexia NE, Rigor N, Miasma SW, Ictus E sea, Lacuna S, Exsanguis W
const SYM_BEAR=[-1.85,1.2,2.4,3.1,-.8,1.85,.15,-1.3];
const LIGHT_COLS=[[1.6,1.5,1.9],[2,1.5,.5],[2.4,.9,.3],[1,1.7,2.4],[.9,2,.6],[1.5,.8,2.4],[1.9,1.6,.9],[2.4,.35,.45]];
function launchOrbs(t0){NIGHT.orbs.forEach(o=>o.dispose());NIGHT.orbs=[];const S=SPIRE_TIP();
  // destinations for the eight, in Symptom order: each light flies to the bearing the vision later names, high over the land and down past the horizon
  const bear=SYM_BEAR,R=mulberry(77);
  for(let i=0;i<8;i++){const a=bear[i],dst=V3(Math.sin(a)*1700,-240,Math.cos(a)*1700),lt=t0+i*.36,
      c1=S.clone().add(V3(0,380+R()*90,0)),c2=V3(lerp(S.x,dst.x,.45),720+R()*200,lerp(S.z,dst.z,.45));
    const o=new Orb(LIGHT_COLS[i],9,scene);o.fly([S.clone(),c1,c2,dst],lt,lt+11+R()*2.4);NIGHT.orbs.push(o)}
  // the ninth: teal, the Tyrant's own colour, comes down on Kindlewick
  const o=new Orb([.35,2.2,1.95],8,scene),lt=t0+8*.36+.3;o.fly([S.clone(),S.clone().add(V3(0,360,0)),V3(80,760,-180),V3(ARENA.x,1.2,ARENA.z)],lt,26.35);o.home=true;NIGHT.orbs.push(o);NIGHT.on=true}
function updateNight(t){if(!NIGHT.on)return;for(const o of NIGHT.orbs)o.update(t,camera.position)}
function endNightOrbs(){NIGHT.orbs.forEach(o=>o.dispose());NIGHT.orbs=[];NIGHT.on=false}
function spireSurge(k){if(!W.spire)return;const sp=W.spire;sp.userData.surge=k}

/* ===================== the crater, the sealed yard, the bedroll ===================== */
function craterTex(){return canvasTex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(128,128,8,128,128,128);gr.addColorStop(0,'rgba(8,8,10,1)');gr.addColorStop(.45,'rgba(20,16,14,.95)');gr.addColorStop(.75,'rgba(40,30,22,.55)');gr.addColorStop(1,'rgba(40,30,22,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)})}
function crackTex(){return canvasTex(512,512,(g,w,h)=>{g.translate(256,256);const R=mulberry(13);g.strokeStyle='#fff';g.lineCap='round';
  const br=(x,y,a,len,wd,d)=>{if(d>5||len<6)return;g.lineWidth=wd;g.beginPath();g.moveTo(x,y);let cx=x,cy=y;const n=4;for(let i=0;i<n;i++){a+=(R()-.5)*.7;cx+=Math.cos(a)*len/n;cy+=Math.sin(a)*len/n;g.lineTo(cx,cy)}g.stroke();br(cx,cy,a+(R()-.5)*.9,len*.62,wd*.62,d+1);if(R()<.6)br(cx,cy,a+(R()>.5?1:-1)*(.5+R()*.6),len*.45,wd*.5,d+1)};
  for(let i=0;i<11;i++){const a=i/11*TAU+R()*.3;br(Math.cos(a)*26,Math.sin(a)*26,a,90+R()*70,7,0)}
  const gr=g.createRadialGradient(0,0,0,0,0,70);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,70,0,TAU);g.fill()})}
const YARDX={gate:{x0:10.4,x1:13.6,z:14}};
function buildCrater(){if(W.crater)return W.crater;const c=new THREE.Group(),x=ARENA.x,z=ARENA.z,y=H(x,z);c.position.set(x,y,z);
  const sc=new THREE.Mesh(new THREE.CircleGeometry(4.6,40),new THREE.MeshBasicMaterial({map:craterTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));sc.rotation.x=-Math.PI/2;sc.position.y=.05;c.add(sc);
  const ck=new THREE.Mesh(new THREE.CircleGeometry(5.2,40),new THREE.MeshBasicMaterial({map:crackTex(),color:new THREE.Color(.3,2,1.7),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-5}));ck.rotation.x=-Math.PI/2;ck.position.y=.07;c.add(ck);c.userData.cracks=ck;
  const RB=new Batch(),R=mulberry(5);for(let i=0;i<16;i++){const a=i/16*TAU+R()*.3,r=2.2+R()*.9;RB.add(part(dod(.25+R()*.3),i%3?'#3a332c':'#25211f',{p:[Math.sin(a)*r,.05,Math.cos(a)*r],r:[R()*3,R()*3,R()*3],s:[1.2,.6,1],j:.06,seed:i}))}
  const rm=RB.build(M.flat,true,true);scene.remove(rm);c.add(rm);
  // the fallen light itself, half sunk: black glass with a burning seam
  const om=new THREE.MeshStandardMaterial({color:0x07080b,metalness:.7,roughness:.12,flatShading:true,envMapIntensity:1.6,emissive:new THREE.Color(.05,.4,.35),emissiveMap:crackTex()});
  const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.95,1),om);orb.position.y=.45;orb.rotation.set(.4,.2,.1);c.add(orb);c.userData.orb=orb;
  const gl=glowSprite([.3,1.8,1.6],5,.65);gl.position.y=.9;c.add(gl);c.userData.glow=gl;
  const pl=new THREE.PointLight(new THREE.Color(.35,1,.9),18,16,2);pl.position.y=1.4;c.add(pl);c.userData.light=pl;
  scene.add(c);W.crater=c;return c}
function sigilWall(){if(W.yardGate)return W.yardGate;const gx=(YARDX.gate.x0+YARDX.gate.x1)/2,z=YARDX.gate.z,w=YARDX.gate.x1-YARDX.gate.x0+.6,y=H(gx,z);
  const t=canvasTex(256,256,(g,W2,H2)=>{const gr=g.createLinearGradient(0,0,0,H2);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,'rgba(255,255,255,.32)');gr.addColorStop(1,'rgba(255,255,255,.62)');g.fillStyle=gr;g.fillRect(0,0,W2,H2);
    g.globalCompositeOperation='destination-out';g.font='bold 20px monospace';const R=mulberry(3),ch='01<>{}#%&/\\=+*';for(let i=0;i<220;i++){g.fillStyle=`rgba(0,0,0,${.3+R()*.6})`;g.fillText(ch[Math.floor(R()*ch.length)],R()*W2,R()*H2)}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const m=new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(.22,1.35,1.2),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,4.2),m);p.position.set(gx,y+2.1,z);scene.add(p);W.yardGate={mesh:p,mat:m,box:null,on:false,k:0};return W.yardGate}
function sealYard(on){const g=sigilWall();if(g.on===on)return;g.on=on;const gx=(YARDX.gate.x0+YARDX.gate.x1)/2;
  if(on){g.box={x:gx,z:YARDX.gate.z,hw:(YARDX.gate.x1-YARDX.gate.x0)/2+.3,hd:.3,c:1,s:0,top:5};BOX.push(g.box);Snd.seal()}else if(g.box){const i=BOX.indexOf(g.box);if(i>=0)BOX.splice(i,1);g.box=null}}
function buildBedroll(){if(W.bed)return W.bed;const w=SPOTS.wake,x=LANTERN.x+Math.sin(w.ry)*2.45,z=LANTERN.z+Math.cos(w.ry)*2.45,B=new Batch();
  B.add(part(new THREE.BoxGeometry(.95,.07,1.95,2,1,4),'#6e2a24',{p:[0,.04,0],j:.012,v:.05,seed:3}));B.add(part(box(.97,.075,.5),'#c9b48a',{p:[0,.05,-.62],v:.04,seed:4}));
  B.add(part(new THREE.BoxGeometry(.6,.16,.36,2,1,1),'#e4d8bf',{p:[0,.12,-.72],j:.02,v:.04,seed:5}));B.add(part(cyl(.13,.13,.95,8),'#5a221d',{p:[0,.13,.95],r:[0,0,Math.PI/2],v:.05,seed:6}));
  const m=B.build(M.flat,false,true);m.position.set(x,H(x,z),z);m.rotation.y=w.ry;W.bed={mesh:m,x,z,ry:w.ry};m.visible=false;return W.bed}
function scatterDummies(on){for(const d of DUM){d.root.visible=!on;if(on&&!d._obs){d._obs=OBS.filter(o=>Math.abs(o.x-d.x)<.01&&Math.abs(o.z-d.z)<.01);for(const o of d._obs)OBS.splice(OBS.indexOf(o),1)}else if(!on&&d._obs){OBS.push(...d._obs);d._obs=null}}}

/* ===================== the impact ===================== */
function impactAt(x,z,big=true){const y=H(x,z);buildCrater().visible=true;scatterDummies(true);
  const fl=glowSprite([1.6,3.4,3.1],big?40:14);fl.position.set(x,y+1.5,z);scene.add(fl);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,72),new THREE.MeshBasicMaterial({color:new THREE.Color(.6,2.6,2.3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,y+.25,z);scene.add(ring);
  const pl=new THREE.PointLight(new THREE.Color(.5,1.6,1.4),160,60,2);pl.position.set(x,y+3,z);scene.add(pl);
  NIGHT.impact={t:0,fl,ring,pl,x,z,y};G.trauma=1;Snd.boom();
  emit(x,y+.6,z,{n:big?120:50,c:[.5,2.6,2.3],sp:11,up:6,grav:-12,life:1.4,size:.28,spread:1.2});
  emit(x,y+.4,z,{n:60,c:[2.2,1.4,.6],sp:7,up:5,grav:-9,life:1.6,size:.2,spread:1});
  for(let i=0;i<5;i++)puff(x,y+.6,z,{n:8,c:[.16,.15,.15],sp:7,up:2.4,size:2.4,grow:3,life:3.4,a:.7,spread:2});
  for(const d of DUM)emit(d.x,d.y+1.2,d.z,{n:24,c:[1.5,1.15,.55],sp:5,up:4,grav:-9,life:1.3,size:.16,spread:.6})}
function updateImpact(dt){const I=NIGHT.impact;if(!I)return;I.t+=dt;const k=I.t;
  I.fl.material.opacity=Math.max(0,1-k/.55);I.fl.scale.setScalar(40*(1+k*.8));const r=1+k*26*(1-k*.4);I.ring.scale.setScalar(Math.max(.01,r));I.ring.material.opacity=Math.max(0,1-k/1.1);I.pl.intensity=160*Math.exp(-k*4.5);
  if(k>1.3){scene.remove(I.fl,I.ring,I.pl);I.fl.material.dispose();I.ring.geometry.dispose();I.ring.material.dispose();NIGHT.impact=null}}
