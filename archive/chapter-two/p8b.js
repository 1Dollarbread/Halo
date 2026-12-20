
/* ===================== assembly: a fallen light forms into place =====================
   Every mesh under a root remembers its rest transform. They start as fragments packed inside the
   light and fly home bottom-first along a rising spiral, each snapping in with a spark. Used for the
   Prodrome in the yard and for all eight Symptoms in the vision. */
const _fq=new THREE.Quaternion(),_fe=new THREE.Euler(),_fv=new THREE.Vector3();
function makeFormer(root,origin,o={}){root.updateMatrixWorld(true);const parts=[],R=mulberry(o.seed||9);let ymin=1e9,ymax=-1e9;
  root.traverse(m=>{if(m===root||m.userData.noForm||!(m.isMesh||m.isSprite||m.isPoints))return;const w=m.getWorldPosition(new THREE.Vector3());ymin=Math.min(ymin,w.y);ymax=Math.max(ymax,w.y);parts.push({m,w,hp:m.position.clone(),hq:m.quaternion.clone(),hs:m.scale.clone()})});
  for(const p of parts){const f=origin.clone().add(_fv.set((R()-.5)*1.2,(R()-.5)*1.2,(R()-.5)*1.2).multiplyScalar(o.pack||.8));p.fp=p.m.parent.worldToLocal(f);p.fq=new THREE.Quaternion().setFromEuler(_fe.set(R()*6,R()*6,R()*6));
    p.d=(o.delay||0)+((p.w.y-ymin)/Math.max(.01,ymax-ymin))*(o.spread??1.6)+R()*.25;p.spin=(R()>.5?1:-1)*(1+R());p.snap=false;p.m.position.copy(p.fp);p.m.scale.copy(p.hs).multiplyScalar(.15);p.m.visible=false}
  return{t:0,parts,dur:(o.delay||0)+(o.spread??1.6)+(o.each||.85)+.3,each:o.each||.85,done:false,snapCol:o.col||[.5,2.6,2.3],
    update(dt){this.t+=dt;let all=true;for(const p of this.parts){const k=clamp((this.t-p.d)/this.each,0,1);if(k<=0){all=false;p.m.visible=this.t>p.d-.05;continue}p.m.visible=true;
      const e=k<1?1-Math.pow(1-k,3)*(1+2.2*k*(1-k)):1,arc=Math.sin(Math.PI*k)*(1-k*.3),sp=(1-k)*p.spin*2.2;
      p.m.position.lerpVectors(p.fp,p.hp,e);p.m.position.y+=arc*.9;p.m.position.x+=Math.cos(sp*3)*arc*.5;p.m.position.z+=Math.sin(sp*3)*arc*.5;
      p.m.quaternion.slerpQuaternions(p.fq,p.hq,e);p.m.scale.lerpVectors(_fv.copy(p.hs).multiplyScalar(.15),p.hs,Math.min(1,e*1.08));
      if(k<1)all=false;else if(!p.snap){p.snap=true;p.m.position.copy(p.hp);p.m.quaternion.copy(p.hq);p.m.scale.copy(p.hs);if(!o.quiet){const w=p.m.getWorldPosition(_fv);emit(w.x,w.y,w.z,{n:5,c:this.snapCol,sp:2.4,up:.6,life:.45,size:.12,grav:-2})}if(o.tick&&Math.random()<.5)Snd.tick()}}
      if(all)this.done=true;return all},
    finish(){for(const p of this.parts){p.m.position.copy(p.hp);p.m.quaternion.copy(p.hq);p.m.scale.copy(p.hs);p.m.visible=true;p.snap=true}this.done=true}}}
function shardGeo(r,h,j=.08,seed=1){const g=new THREE.OctahedronGeometry(1,0);g.scale(r,h,r*.72);return jitter(g.toNonIndexed(),Math.min(r,h)*j,seed)}

/* ===================== the Prodrome =====================
   G.P.T.'s warning: obsidian shards around a teal core, a featureless porcelain mask and a broken halo
   of the Tyrant's sigil. It hovers on a skirt of falling glass. Attacks: a two-blade claw combo, a fan
   of glass shards, a leaping slam with a shockwave, and from half health a rain of sigil strikes. */
const PRO_MAX=880;
const BOSS_A={claw:{dur:2.05},volley:{dur:2.5},slam:{dur:2.75},glyph:{dur:3.3},stagger:{dur:2.8},roar:{dur:2.2},turn:{dur:.01}};
const BACT=['dormant','form','idle','claw','volley','slam','glyph','stagger','roar','dead'];
function buildProdrome(){
  const rig={},root=new THREE.Group();rig.root=root;
  const obs=new THREE.MeshStandardMaterial({color:0x0a0c11,metalness:.62,roughness:.16,flatShading:true,envMapIntensity:1.5,emissive:new THREE.Color(0,0,0)});
  const por=new THREE.MeshStandardMaterial({color:0xe6e0d2,roughness:.32,metalness:0,envMapIntensity:.9,emissive:new THREE.Color(0,0,0)});
  const seam=new THREE.MeshBasicMaterial({color:new THREE.Color(.25,2.2,1.9)}),coreM=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3.2,2.8)});
  const bladeL=seam.clone(),bladeR=seam.clone();rig.mats={obs,por,seam,coreM,bladeL,bladeR};
  const S=(g,m,p,r,s,par)=>{const me=new THREE.Mesh(g,m);if(p)me.position.set(p[0],p[1],p[2]);if(r)me.rotation.set(r[0],r[1],r[2]);if(s!=null)typeof s==='number'?me.scale.setScalar(s):me.scale.set(s[0],s[1],s[2]);me.castShadow=m!==seam&&m!==coreM;(par||root).add(me);return me};
  const body=new THREE.Group();root.add(body);rig.body=body;
  // the skirt: a ring of glass blades pointing down, turning slowly
  const skirt=new THREE.Group();skirt.position.y=.92;body.add(skirt);rig.skirt=skirt;
  for(let i=0;i<12;i++){const a=i/12*TAU,r=.5+(i%2)*.08;const g=new THREE.Group();g.rotation.y=a;skirt.add(g);S(shardGeo(.13,.72-(i%3)*.1,.1,i+1),obs,[0,-.12,r],[.34,0,0],null,g)}
  for(let i=0;i<5;i++){const a=i/5*TAU+.3;const g=new THREE.Group();g.rotation.y=a;skirt.add(g);S(shardGeo(.07,.42,.1,30+i),obs,[0,-.78,.26],[.2,0,0],null,g)}
  S(shardGeo(.32,.3,.06,40),obs,[0,1.05,0],[0,.4,0],[1,1,1],body);
  const torso=new THREE.Group();torso.position.y=1.18;body.add(torso);rig.torso=torso;
  for(let i=0;i<3;i++)S(shardGeo(.14-i*.012,.2,.06,50+i),obs,[0,.15+i*.29,-.06],[0,i*.5,0],null,torso);
  for(let i=0;i<4;i++)for(const s of[-1,1]){const y=.28+i*.17,g=new THREE.Group();g.position.set(0,y,-.02);g.rotation.y=s*(.25+i*.05);torso.add(g);S(shardGeo(.045,.34-i*.03,.08,60+i*2+(s>0)),obs,[s*.27,0,.12],[0,0,s*(1.28+i*.08)],null,g)}
  rig.core=S(new THREE.IcosahedronGeometry(.25,1),coreM,[0,.56,.1],null,null,torso);
  rig.coreGlow=glowSprite([.3,1.9,1.7],2.2,.9);rig.coreGlow.position.set(0,.56,.15);torso.add(rig.coreGlow);
  rig.light=new THREE.PointLight(new THREE.Color(.35,1,.9),9,12,2);rig.light.position.set(0,.56,.45);rig.light.userData.noForm=true;torso.add(rig.light);
  S(shardGeo(.06,.28,.06,70),obs,[0,1.0,.16],[-.25,0,0],null,torso);S(new THREE.BoxGeometry(.03,.42,.03),seam,[0,.58,.2],null,null,torso);
  rig.arms=[];
  for(const s of[-1,1]){S(new THREE.DodecahedronGeometry(.3,0),obs,[s*.62,1.06,-.02],[.3,.2*s,.2*s],[1.45,.72,1.05],torso);S(shardGeo(.08,.36,.06,80+(s>0)),obs,[s*.84,1.32,-.08],[0,0,-s*.55],null,torso);
    const sh=new THREE.Group();sh.position.set(s*.68,.98,0);torso.add(sh);S(shardGeo(.11,.42,.06,90+(s>0)),obs,[0,-.38,0],null,null,sh);
    const el=new THREE.Group();el.position.y=-.8;sh.add(el);S(new THREE.IcosahedronGeometry(.1,0),obs,[0,0,0],null,null,el);
    const bm=s<0?bladeL:bladeR;S(shardGeo(.14,.98,.05,100+(s>0)),obs,[0,-.92,.02],[0,s*.2,0],[1,1,.8],el);S(new THREE.BoxGeometry(.025,1.7,.025),bm,[0,-.95,.11],null,null,el);
    for(const c of[-1,0,1])S(shardGeo(.04,.28,.05,110+c),obs,[c*.08,-1.98,.06],[.25,0,c*.35],null,el);rig.arms.push({sh,el,s})}
  rig.armL=rig.arms[0];rig.armR=rig.arms[1];
  S(shardGeo(.07,.16,.05,120),obs,[0,1.22,0],null,null,torso);
  const head=new THREE.Group();head.position.y=1.46;torso.add(head);rig.head=head;
  S(new THREE.SphereGeometry(.28,18,14),por,[0,0,0],null,[.86,1.18,.8],head);S(new THREE.BoxGeometry(.028,.34,.03),seam,[0,-.02,.225],null,null,head);
  for(const[x,y,a,l]of[[.09,.12,.6,.14],[-.1,-.08,-.8,.12],[.12,-.15,1.9,.09]])S(new THREE.BoxGeometry(.008,l,.012),new THREE.MeshBasicMaterial({color:0x2a2622}),[x,y,.215],[0,0,a],null,head);
  for(let i=0;i<7;i++){const a=(i-3)/3*1.15;S(shardGeo(.05,.3-Math.abs(i-3)*.03,.06,130+i),obs,[Math.sin(a)*.42,.18+Math.cos(a)*.36,-.18],[0,0,-a],null,head)}
  rig.halo=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({map:TX.sigil,color:new THREE.Color(.25,1.8,1.6),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));rig.halo.position.set(0,.16,-.26);head.add(rig.halo);
  root.scale.setScalar(1.12);return rig}
const Boss={built:false,active:false,x:ARENA.x,z:ARENA.z,y:0,ry:Math.PI,act:'dormant',t:0,hp:PRO_MAX,max:PRO_MAX,phase:1,poise:0,diag:0,seq:0,hover:.35,flash:0,
  evs:[],evId:0,seen:new Set(),proj:[],marks:[],rings:[],tgt:null,cool:1.2,remote:false,swingHit:-1,former:null,aim:null,rdmg:new Map(),dmgOut:0,lift:0,shatter:null,
  get rad(){return 1.15},
  build(){if(this.built)return;this.rig=buildProdrome();scene.add(this.rig.root);this.rig.root.visible=false;this.built=true;
    this.ringMat=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,2.4,2.1),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    this.markTex=TX.sigil;this.shardGeo=shardGeo(.09,.42,.05,7);this.projMat=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,2.8,2.5)})},
  reset(full){this.build();this.x=ARENA.x;this.z=ARENA.z;this.ry=Math.PI;this.hp=this.max=PRO_MAX*(1+.55*Math.max(0,(remotes.size||0)));this.phase=1;this.poise=0;this.diag=0;this.cool=1.4;this.flash=0;this.lift=0;
    this.clearFx();if(full){this.act='dormant';this.rig.root.visible=false}else{this.act='idle';this.t=0;this.rig.root.visible=true}this.rdmg.clear()},
  clearFx(){for(const p of this.proj){scene.remove(p.m);p.tr.dispose()}this.proj=[];for(const m of this.marks){scene.remove(m.m,m.b);m.m.material.dispose()}this.marks=[];for(const r of this.rings)scene.remove(r.m);this.rings=[]},
  // host side: start an action, and publish anything clients need to reproduce it
  start(a){this.act=a;this.t=0;this.seq++;this.swingHit=-1;if(a==='claw')Snd.screech();if(a==='slam'){const T=this.tgtPos();this.aim={x0:this.x,z0:this.z,x1:T.x,z1:T.z};this.clampAim();this.ev('slam0',[this.aim.x0,this.aim.z0,this.aim.x1,this.aim.z1])}
    if(a==='volley')Snd.chargeUp();if(a==='glyph'){Snd.chargeUp();this.gN=0}if(a==='roar')Snd.roar();if(a==='stagger'){Snd.crack();callout('The Prodrome staggers')}},
  clampAim(){const A=this.aim;A.x1=clamp(A.x1,ARENA.x-ARENA.hw+1,ARENA.x+ARENA.hw-1);A.z1=clamp(A.z1,ARENA.z-ARENA.hd+1,ARENA.z+ARENA.hd-1)},
  ev(type,data){const e=[++this.evId,type,...data];this.evs.push(e);if(this.evs.length>8)this.evs.shift();this.runEv(e)},
  runEv(e){if(this.seen.has(e[0]))return;this.seen.add(e[0]);if(this.seen.size>200)this.seen=new Set([...this.seen].slice(-60));const T=e[1];
    if(T==='vol'){const p=V3(e[2],e[3],e[4]),d=V3(e[5],e[6],e[7]);this.spawnProj(p,d)}
    else if(T==='slam0'){this.aim={x0:e[2],z0:e[3],x1:e[4],z1:e[5]}}
    else if(T==='slam'){this.slamFx(e[2],e[3])}
    else if(T==='gly'){this.spawnMark(e[2],e[3],e[4])}
    else if(T==='awake'){if(this.remote)Story.awakenLocal()}
    else if(T==='dead'){if(this.remote)this.die(true)}},
  tgtPos(){const t=this.tgt;return t?{x:t.x,z:t.z}:{x:P.x,z:P.z}},
  // everyone a host can see inside the yard: the local Warden and remote ones
  fighters(){const L=[];const inA=(x,z)=>x>YARD.x0-.2&&x<YARD.x1+.2&&z>YARD.z0+.2&&z<YARD.z1+.2;
    if(G.mode==='play'&&P.act!=='dead'&&P.act!=='down'&&inA(P.x,P.z))L.push({id:'me',x:P.x,z:P.z,vx:P.vx,vz:P.vz});
    for(const[id,a]of remotes)if(a.act!=='down'&&a.act!=='dead'&&inA(a.x,a.z))L.push({id,x:a.x,z:a.z,vx:0,vz:0});return L},
  think(dt){const F=this.fighters();if(!F.length){this.tgt=null;return}
    if(!this.tgt||!F.find(f=>f.id===this.tgt.id)||Math.random()<dt*.15){let b=null,bd=1e9;for(const f of F){const d=Math.hypot(f.x-this.x,f.z-this.z)+(f.id===(this.tgt&&this.tgt.id)?-2:0);if(d<bd){bd=d;b=f}}this.tgt=b}else this.tgt=F.find(f=>f.id===this.tgt.id);
    const T=this.tgt,dx=T.x-this.x,dz=T.z-this.z,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz),p2=this.phase===2;
    this.ry=dampAng(this.ry,want,p2?5:3.6,dt);this.cool-=dt;
    if(this.cool<=0&&Math.abs(angD(this.ry,want))<.7){const opt=d<4.3?[['claw',5],['slam',1.6],['glyph',p2?1.8:0],['volley',.6]]:d<9?[['volley',3],['slam',3],['claw',.8],['glyph',p2?3:0]]:[['volley',3],['slam',4],['glyph',p2?3:0]];
      if(this.last)for(const o of opt)if(o[0]===this.last)o[1]*=.4;let s=opt.reduce((a,o)=>a+o[1],0),r=Math.random()*s,pick='claw';for(const o of opt){r-=o[1];if(r<=0){pick=o[0];break}}
      this.last=pick;this.start(pick);this.cool=p2?.55+Math.random()*.5:1+Math.random()*.7;return}
    const sp=(p2?2.7:2.1)*(d>3.4?1:d<2.2?-.6:0);this.x+=Math.sin(this.ry)*sp*dt;this.z+=Math.cos(this.ry)*sp*dt;this.moving=Math.abs(sp)},
  keepIn(){this.x=clamp(this.x,ARENA.x-ARENA.hw,ARENA.x+ARENA.hw);this.z=clamp(this.z,ARENA.z-ARENA.hd,ARENA.z+ARENA.hd)},
  update(dt,time){if(!this.built)return;const R=this.rig;
    if(this.act==='dormant'){R.root.visible=false;this.updateFx(dt);return}
    if(this.act==='form'){R.root.visible=true;if(this.former)this.former.update(dt);this.pose(dt,time);return}
    this.t+=dt;const A=BOSS_A[this.act];
    if(!this.remote&&this.act!=='dead'){
      if(this.act==='idle')this.think(dt);
      else if(A&&this.t>=A.dur){this.act='idle';this.t=0}
      this.actHost(dt)}
    if(this.diag>0)this.diag-=dt;this.poise=Math.max(0,this.poise-dt*14);this.flash=Math.max(0,this.flash-dt*5);
    this.keepIn();this.localHits(dt);this.pose(dt,time);this.updateFx(dt);
    if(this.act==='dead')this.updateDeath(dt)},
  // host: per-action movement and events
  actHost(dt){const a=this.act,t=this.t,T=this.tgt;
    if(a==='claw'){const lunge=(t>.6&&t<.84)||(t>1.12&&t<1.36);if(lunge){this.x+=Math.sin(this.ry)*3.2*dt;this.z+=Math.cos(this.ry)*3.2*dt}else if(t<.55&&T)this.ry=dampAng(this.ry,Math.atan2(T.x-this.x,T.z-this.z),6,dt);
      if(t>.85&&t<1.1&&T)this.ry=dampAng(this.ry,Math.atan2(T.x-this.x,T.z-this.z),5,dt)}
    else if(a==='volley'){if(T&&t<1.5)this.ry=dampAng(this.ry,Math.atan2(T.x-this.x,T.z-this.z),5,dt);const k=Math.floor((t-.9)/.13);if(t>=.9&&k<5&&k>=(this.vN||0)){this.vN=k+1;this.fireShard(k)}if(t<.9)this.vN=0}
    else if(a==='slam'){const A2=this.aim;if(A2&&t>.45&&t<1.2){const k=easeIO((t-.45)/.75);this.x=lerp(A2.x0,A2.x1,k);this.z=lerp(A2.z0,A2.z1,k)}if(t>=1.2&&!this.slammed){this.slammed=true;if(A2){this.x=A2.x1;this.z=A2.z1}this.ev('slam',[this.x,this.z])}if(t<1.2)this.slammed=false}
    else if(a==='glyph'){const times=[.55,1.1,1.65];if(this.gN<3&&t>=times[this.gN]){this.gN++;const F=this.fighters();for(const f of F){const lead=this.gN===3?.5:.25;this.ev('gly',[f.x+(f.vx||0)*lead,f.z+(f.vz||0)*lead,1.05])}if(!F.length)this.ev('gly',[this.x+Math.sin(this.ry)*4,this.z+Math.cos(this.ry)*4,1.05])}}},
  fireShard(k){const T=this.tgt;if(!T)return;const fan=(k-2)*.16,y=H(this.x,this.z)+3.4,ox=this.x+Math.sin(this.ry+Math.PI)*.4,oz=this.z+Math.cos(this.ry+Math.PI)*.4,tx=T.x+(T.vx||0)*.35,tz=T.z+(T.vz||0)*.35;
    const ty=H(tx,tz)+1,dx=tx-ox,dy=ty-y,dz=tz-oz,l=Math.hypot(dx,dy,dz)||1,a=Math.atan2(dx,dz)+fan,hl=Math.hypot(dx,dz);
    const v=V3(Math.sin(a)*hl/l,dy/l,Math.cos(a)*hl/l).multiplyScalar(17);this.ev('vol',[ox,y,oz,v.x,v.y,v.z])},
  spawnProj(p,v){const m=new THREE.Mesh(this.shardGeo,this.projMat);m.position.copy(p);scene.add(m);const tr=new Streak(14,.12,[.4,2.2,1.9]);this.proj.push({p:p.clone(),v,m,tr,life:0,hit:false});Snd.shardFly()},
  slamFx(x,z){const y=H(x,z);G.trauma=Math.min(1,G.trauma+.7);Snd.slam();emit(x,y+.3,z,{n:60,c:[.5,2.4,2.1],sp:8,up:4,grav:-10,life:1,size:.22,spread:1.4});for(let i=0;i<10;i++){const a=i/10*TAU;puff(x+Math.sin(a)*1.6,y+.3,z+Math.cos(a)*1.6,{n:2,c:[.12,.12,.13],sp:4,vx:Math.sin(a)*4,vz:Math.cos(a)*4,up:.6,size:1.6,life:1.6,a:.6})}
    const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,64),this.ringMat.clone());m.rotation.x=-Math.PI/2;m.position.set(x,y+.15,z);scene.add(m);this.rings.push({x,z,t:0,m,hit:false,core:false})},
  spawnMark(x,z,delay){x=clamp(x,YARD.x0+.5,YARD.x1-.5);z=clamp(z,YARD.z0+.5,YARD.z1-.5);const y=H(x,z),m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),new THREE.MeshBasicMaterial({map:this.markTex,color:new THREE.Color(.3,2,1.75),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(x,y+.09,z);scene.add(m);const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.4,14,20,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3,2.6),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));b.position.set(x,y+7,z);scene.add(b);
    this.marks.push({x,z,t:0,d:delay,m,b,hit:false,struck:false});Snd.glyphArm()},
  updateFx(dt){const cp=camera.position;
    for(let i=this.proj.length-1;i>=0;i--){const p=this.proj[i];p.life+=dt;p.p.addScaledVector(p.v,dt);p.m.position.copy(p.p);p.m.lookAt(_t4.copy(p.p).add(p.v));p.m.rotateX(Math.PI/2);p.tr.push(p.p);p.tr.update(cp);
      let gone=p.life>3||p.p.y<H(p.p.x,p.p.z)+.1;
      if(!gone&&!p.hit&&G.mode==='play'&&Math.hypot(p.p.x-P.x,p.p.z-P.z)<.62&&Math.abs(p.p.y-(P.y+.8))<1){p.hit=true;gone=true;if(!pInv())takeDamage(13,p.p.x-p.v.x,p.p.z-p.v.z);else dodged()}
      if(gone){emit(p.p.x,p.p.y,p.p.z,{n:12,c:[.5,2.4,2.1],sp:3,up:1,life:.5,size:.12,grav:-6});scene.remove(p.m);p.tr.dispose();this.proj.splice(i,1)}}
    for(let i=this.rings.length-1;i>=0;i--){const r=this.rings[i];r.t+=dt;const rad=.6+r.t*10.5;r.m.scale.setScalar(rad);r.m.material.opacity=Math.max(0,1-r.t/1.05)*1.2;
      if(G.mode==='play'&&!r.hit){const d=Math.hypot(P.x-r.x,P.z-r.z);if(!r.core){r.core=true;if(d<2.5){r.hit=true;if(!pInv())takeDamage(28,r.x,r.z);else dodged()}}if(!r.hit&&Math.abs(d-rad)<.55&&r.t<1){r.hit=true;if(!pInv())takeDamage(17,r.x,r.z);else dodged()}}
      if(r.t>0&&Math.random()<.6){const a=Math.random()*TAU;emit(r.x+Math.sin(a)*rad,H(r.x,r.z)+.2,r.z+Math.cos(a)*rad,{n:1,c:[.5,2.4,2.1],sp:.5,up:1,life:.4,size:.14,grav:-2})}
      if(r.t>1.1){scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();this.rings.splice(i,1)}}
    for(let i=this.marks.length-1;i>=0;i--){const m=this.marks[i];m.t+=dt;const k=clamp(m.t/m.d,0,1);m.m.material.opacity=k<1?.25+.75*k*(.7+.3*Math.sin(m.t*30)):Math.max(0,1-(m.t-m.d)/.5);m.m.rotation.z+=dt*(1+k*4);
      if(k>=1&&!m.struck){m.struck=true;Snd.zap();emit(m.x,H(m.x,m.z)+.4,m.z,{n:40,c:[.6,2.8,2.5],sp:5,up:5,life:.8,size:.2,grav:-4,spread:.8});G.trauma=Math.min(1,G.trauma+.18);
        if(G.mode==='play'&&!m.hit&&Math.hypot(P.x-m.x,P.z-m.z)<1.75){m.hit=true;if(!pInv())takeDamage(24,m.x,m.z);else dodged()}}
      m.b.material.opacity=m.struck?Math.max(0,1-(m.t-m.d)/.45)*.9:0;m.b.scale.set(m.struck?1-(m.t-m.d):1,1,m.struck?1-(m.t-m.d):1);
      if(m.t>m.d+.55){scene.remove(m.m,m.b);m.m.material.dispose();m.b.material.dispose();m.b.geometry.dispose();m.m.geometry.dispose();this.marks.splice(i,1)}}},
  // every screen checks the boss's blows against its own Warden only
  localHits(dt){if(G.mode!=='play'||this.act!=='claw'||P.act==='dead'||P.act==='down')return;const t=this.t,w=t>.66&&t<.8?1:t>1.18&&t<1.32?2:0;if(!w||this.swingHit===this.seq*10+w)return;
    const dx=P.x-this.x,dz=P.z-this.z,d=Math.hypot(dx,dz);if(d>4.4)return;if(Math.abs(angD(this.ry,Math.atan2(dx,dz)))>1.35&&d>1.6)return;this.swingHit=this.seq*10+w;if(pInv()){dodged();return}takeDamage(21,this.x,this.z)},
  // the body language: every action is a set of keyed angles over the rig
  pose(dt,time){const R=this.rig,a=this.act,t=this.t,k=(f)=>key(t,f);let hover=.38+Math.sin(time*1.7)*.08,lean=0,tw=0,hx=0,hy=0,ls=[-.15,0,.2],le=[-.35,0,0],rs=[-.15,0,-.2],re=[-.35,0,0],lift=0,glow=.5,haloS=.4,gL=0,gR=0,core=1;
    if(a==='idle'){const mv=this.moving||0;lean=.12*Math.min(1,mv);ls=[-.2-mv*.3,0,.25];rs=[-.2-mv*.3,0,-.25];hx=Math.sin(time*.7)*.05}
    else if(a==='form'){const f=this.former?clamp(this.former.t/this.former.dur,0,1):1;core=f;glow=f}
    else if(a==='roar'){const e=Math.sin(Math.PI*clamp(t/2,0,1));hx=-.5*e;lean=-.25*e;ls=[-.6*e,0,.3+1.1*e];rs=[-.6*e,0,-.3-1.1*e];le=[-.2,0,0];re=[-.2,0,0];haloS=.4+3*e;glow=1+e;lift=.4*e}
    else if(a==='claw'){tw=k([[0,[0]],[.6,[.55]],[.8,[-.6],'o'],[1.12,[-.4]],[1.34,[.6],'o'],[2.05,[0]]])[0];lean=k([[0,[0]],[.6,[-.08]],[.8,[.3],'o'],[1.34,[.32],'o'],[2.05,[0]]])[0];
      rs=k([[0,[-.2,0,-.2]],[.6,[-2.5,.2,-.9]],[.8,[-1.1,-.3,.55],'o'],[1.12,[-.9,0,.2]],[2.05,[-.2,0,-.2]]]);re=k([[0,[-.35,0,0]],[.6,[-1.1,0,0]],[.8,[-.15,0,0],'o'],[2.05,[-.35,0,0]]]);
      ls=k([[0,[-.2,0,.2]],[.82,[-.6,0,.3]],[1.12,[-2.5,-.2,.9]],[1.34,[-1.1,.3,-.55],'o'],[2.05,[-.2,0,.2]]]);le=k([[0,[-.35,0,0]],[1.12,[-1.1,0,0]],[1.34,[-.15,0,0],'o'],[2.05,[-.35,0,0]]]);
      gR=t<.85?clamp(t/.6,0,1):Math.max(0,1-(t-.85)*4);gL=t>.8&&t<1.4?clamp((t-.8)/.32,0,1):t>=1.4?Math.max(0,1-(t-1.4)*4):0}
    else if(a==='volley'){const e=k([[0,[0]],[.8,[1],'o'],[1.6,[1]],[2.5,[0]]])[0];lift=1.1*e;ls=[-.5*e,0,.3+1.2*e];rs=[-.5*e,0,-.3-1.2*e];hx=-.2*e;haloS=.4+1.4*e;glow=.6+e}
    else if(a==='slam'){const air=t>.45&&t<1.2?Math.sin(Math.PI*(t-.45)/.75):0;lift=air*4.6;const cr=k([[0,[0]],[.4,[1]],[.5,[0]],[1.2,[0]],[1.3,[1.3]],[2.3,[1]],[2.75,[0]]])[0];hover=lerp(hover,.05,clamp(cr,0,1));lean=.38*cr-.15*air;
      const up=k([[0,[0]],[.4,[.3]],[.6,[1]],[1.15,[1]],[1.25,[0],'o']])[0];ls=[-.3-2.5*up+.9*cr,0,.25+.4*up];rs=[-.3-2.5*up+.9*cr,0,-.25-.4*up];le=[-.3-.6*up,0,0];re=[-.3-.6*up,0,0];gL=gR=up;glow=t>1.2&&t<2.4?1.8:.7}
    else if(a==='glyph'){const e=k([[0,[0]],[.4,[1],'o'],[2.5,[1]],[3.3,[0]]])[0];ls=[-2.8*e,0,.25+.3*e];rs=[-2.8*e,0,-.25-.3*e];le=[-.2,0,0];re=[-.2,0,0];hx=-.35*e;lift=.6*e;haloS=.4+5*e;glow=.7+e}
    else if(a==='stagger'){const e=k([[0,[0]],[.3,[1],'o'],[2.3,[1]],[2.8,[0]]])[0];hover=lerp(hover,.02,e);lean=.75*e;hx=.5*e;ls=[.4*e,0,.5];rs=[.4*e,0,-.5];le=[-.4,0,0];re=[-.4,0,0];glow=1+e*1.5+Math.sin(time*25)*.4*e;core=1+e}
    else if(a==='dead'){const e=clamp(t/1.2,0,1);hover=lerp(hover,0,e);lean=.6*e;hx=.6*e;ls=[.3,0,.6];rs=[.3,0,-.6];glow=Math.max(0,1.5-t*.4)*(Math.random()>.2?1:.3);core=Math.max(0,1-t*.25)}
    this.lift=damp(this.lift,lift,a==='slam'?30:6,dt);this.y=H(this.x,this.z);R.root.position.set(this.x,this.y+this.lift,this.z);R.root.rotation.y=this.ry;
    R.body.position.y=hover;R.body.rotation.x=lean*.4;R.torso.rotation.set(lean*.6,tw,0);R.head.rotation.set(hx,hy,0);R.skirt.rotation.y+=dt*(.5+glow*.6);
    const sa=(g,v)=>g.rotation.set(v[0],v[1],v[2]);sa(R.armL.sh,ls);sa(R.armL.el,le);sa(R.armR.sh,rs);sa(R.armR.el,re);
    R.halo.rotation.z+=dt*haloS;const dg=this.diag>0?1:0,ph=this.phase===2?1.3:1,p=(.85+Math.sin(time*6)*.15)*core*ph;
    R.mats.coreM.color.setRGB(.6*p+dg*.8,3.2*p,2.8*p);R.coreGlow.material.opacity=Math.min(1,.5+glow*.3);R.coreGlow.scale.setScalar(2.2*(1+dg*.6)*(.8+glow*.25));R.light.intensity=7+glow*6;
    R.mats.bladeL.color.setRGB(.25+gL*1.6,2.2+gL*3,1.9+gL*2.6);R.mats.bladeR.color.setRGB(.25+gR*1.6,2.2+gR*3,1.9+gR*2.6);
    const f=this.flash*2.2;R.mats.obs.emissive.setRGB(f*.6+dg*.03,f*1.4+dg*.25,f*1.2+dg*.22);R.mats.por.emissive.setRGB(f*.5,f*.6,f*.6);
    if(this.act!=='dormant'&&this.act!=='form'&&Math.random()<dt*14){const s=R.skirt.getWorldPosition(_t4);emit(s.x+(Math.random()-.5)*.9,s.y-.6,s.z+(Math.random()-.5)*.9,{n:1,c:[.3,1.8,1.6],sp:.3,up:-.2,life:.9,size:.1,grav:-1.2})}
    if(a==='volley'&&t>.2&&t<1.5&&Math.random()<dt*30){const h=R.head.getWorldPosition(_t4);emit(h.x,h.y+.3,h.z,{n:1,c:[.5,2.6,2.3],sp:1.4,up:.5,life:.5,size:.14,grav:0,spread:1.2})}},
  hit(dmg,heavy,fx,fz,local){if(!this.active||this.act==='dead'||this.act==='dormant'||this.act==='form')return;const m=raceMod();
    if(this.diag>0)dmg*=1.35*(m.weak||1);if(this.act==='stagger')dmg*=1.5;dmg=Math.round(dmg);this.flash=.12;
    const c=this.rig.core.getWorldPosition(_t4);emit(lerp(c.x,fx,.25),c.y-.2,lerp(c.z,fz,.25),{n:heavy?24:14,c:this.diag>0?[.6,2.8,2.5]:[.6,1.8,1.7],sp:heavy?5:3.5,up:1.4,life:.7,size:.14,grav:-7,spread:.5});Snd.glass(heavy);
    if(local)popNum(this.x,this.y+3.9,this.z,dmg,this.diag>0?'teal big':heavy?'big':'');
    if(this.remote){if(local)Boss.dmgOut+=dmg;return}
    this.damage(dmg,heavy)},
  damage(dmg,heavy){if(this.act==='dead')return;this.hp-=dmg;this.poise+=dmg*(heavy?1.7:1);
    if(this.hp<=0){this.hp=0;this.die(false);return}
    if(this.phase===1&&this.hp<this.max*.5){this.phase=2;this.start('roar');this.cool=.4;callout('The Prodrome grows certain');return}
    if(this.poise>(this.phase===2?210:170)&&this.act!=='slam'&&this.act!=='stagger'&&this.act!=='roar'){this.poise=0;this.start('stagger')}},
  die(fromHost){if(this.act==='dead')return;this.act='dead';this.t=0;this.hp=0;this.clearFx();if(!this.remote)this.ev('dead',[]);Snd.crack();G.hitstop=.35;G.trauma=.8;$('bossBar').classList.add('felled');Story.prodromeDown()},
  updateDeath(dt){const t=this.t;if(t>1.2&&t<3.2&&Math.random()<dt*20){const c=this.rig.core.getWorldPosition(_t4);emit(c.x,c.y,c.z,{n:3,c:[.5,2.6,2.3],sp:2,up:1,life:.6,size:.12,grav:-3,spread:.4})}},
  // the final break: shards fall away and fade, leaving the core shard floating in the crater
  shatterNow(){const R=this.rig;R.root.updateMatrixWorld(true);const list=[];R.root.traverse(m=>{if(m.isMesh)list.push(m)});
    for(const m of list){const w=m.getWorldPosition(new THREE.Vector3()),q=m.getWorldQuaternion(new THREE.Quaternion()),s=m.getWorldScale(new THREE.Vector3());scene.attach(m);m.position.copy(w);m.quaternion.copy(q);m.scale.copy(s);
      m.userData.v=V3((Math.random()-.5)*5,2+Math.random()*4,(Math.random()-.5)*5);m.userData.av=V3(Math.random()*6,Math.random()*6,Math.random()*6)}
    this.shatter={list,t:0};R.root.visible=false;const c=V3(this.x,this.y+2.5,this.z);emit(c.x,c.y,c.z,{n:140,c:[.6,2.8,2.5],sp:9,up:3,grav:-4,life:1.6,size:.24,spread:.8});G.trauma=1;Snd.shatter();
    const fl=glowSprite([1.2,3.2,3],18);fl.position.copy(c);scene.add(fl);this.shatter.fl=fl},
  updateShatter(dt){const S=this.shatter;if(!S)return;S.t+=dt;if(S.fl){S.fl.material.opacity=Math.max(0,1-S.t/.6);if(S.t>.6){scene.remove(S.fl);S.fl=null}}
    for(const m of S.list){const v=m.userData.v;v.y-=9.8*dt;m.position.addScaledVector(v,dt);const gy=H(m.position.x,m.position.z)+.05;if(m.position.y<gy){m.position.y=gy;v.multiplyScalar(.3);v.y=Math.abs(v.y)*.4}m.rotation.x+=m.userData.av.x*dt*(v.lengthSq()>.1?1:0);m.rotation.z+=m.userData.av.z*dt*(v.lengthSq()>.1?1:0);
      if(S.t>2.4){const k=clamp((S.t-2.4)/1.6,0,1);m.scale.multiplyScalar(1-k*.08);if(Math.random()<dt*2)emit(m.position.x,m.position.y,m.position.z,{n:1,c:[.3,1.6,1.4],sp:.3,up:.8,life:.8,size:.1,grav:.5})}}
    if(S.t>4.2){for(const m of S.list){scene.remove(m)}this.shatter=null}},
  // network: the host packs its state; a client eases towards it and replays new events
  pack(){return[rnd1(this.x,2),rnd1(this.z,2),rnd1(this.ry,2),BACT.indexOf(this.act),rnd1(this.t,2),rnd1(this.hp/this.max,3),this.phase,rnd1(this.lift,2),this.evs.slice(-6)]},
  unpack(s){if(!Array.isArray(s))return;this.build();const a=BACT[s[3]]||'idle';if(this.act==='dormant'&&a!=='dormant'&&a!=='form'){this.rig.root.visible=true;if(this.former){this.former.finish();this.former=null}}
    if(a!==this.act&&this.act!=='form'&&this.act!=='dead'){if(a==='dead')this.die(true);else{this.act=a;this.t=+s[4]||0;this.seq++}}else if(Math.abs(this.t-(+s[4]||0))>.3)this.t=+s[4]||0;
    this.tx=+s[0];this.tz=+s[1];this.try=+s[2];this.hpF=clamp(+s[5],0,1);this.phase=s[6]|0||1;this.tlift=+s[7]||0;
    if(Array.isArray(s[8]))for(const e of s[8])if(Array.isArray(e))this.runEv(e)},
  follow(dt){if(!this.remote||this.tx==null)return;this.x=damp(this.x,this.tx,10,dt);this.z=damp(this.z,this.tz,10,dt);this.ry=dampAng(this.ry,this.try,12,dt);this.hp=this.hpF*this.max}};
const pInv=()=>P.act==='roll'&&P.actT>PA.roll.inv[0]&&P.actT<PA.roll.inv[1];
function dodged(){G.stats.dodges++;save.ch1.dodges=(save.ch1.dodges|0)+1;callout('Clean roll');emit(P.x,P.y+.8,P.z,{n:12,c:[2.4,1.8,1],sp:2.5,up:1,life:.5,size:.12,grav:-2})}
