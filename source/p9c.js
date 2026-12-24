
/* ===================== enemies =====================
   One AI core drives every enemy. Yesmen fight in squads under a captain: they circle and flank, take turns to
   attack (at most two swing at the Warden at once, so a horde stays fightable), shout for help, and scatter when
   their captain falls. Wild threats (wolves, boars, sleepwalkers whose smoke makes you drowsy, bandits) roam on their own.
   Attacks are telegraphed by a glowing wind-up and can be rolled through like the quintain's arm. */
const FOE_DEF={
  yes_blade:{n:'Yesman',hp:62,sp:3.7,rad:.42,look:{top:'#e4dfd2',bot:'#6f6c76',head:'hood'},wpn:'blade',drop:.45,poise:20,aggro:15,
    atk:[{a:'l1',r:2.4,dmg:11,arc:1.4},{a:'l2',r:2.4,dmg:11,arc:1.4}],xp:12},
  yes_spear:{n:'Yesman pikeman',hp:58,sp:3.6,rad:.42,look:{top:'#e4dfd2',bot:'#5d6a6f',head:'hood'},wpn:'spear',drop:.5,poise:18,aggro:16,
    atk:[{a:'l3',r:3.3,dmg:13,arc:.8,bleed:2.5}],xp:12},
  yes_shield:{n:'Yesman shieldbearer',hp:84,sp:3.1,rad:.46,look:{top:'#dcd6c6',bot:'#5a5148',head:'hood'},wpn:'axe',drop:.3,poise:34,aggro:14,shield:.78,
    atk:[{a:'l1',r:2.3,dmg:10,arc:1.3}],xp:16},
  yes_archer:{n:'Yesman archer',hp:46,sp:3.9,rad:.4,look:{top:'#e6e1d6',bot:'#6e6a4f',head:'hood'},wpn:'dagger',drop:.3,poise:12,aggro:24,ranged:{min:9,max:17,cd:2.6,dmg:12,speed:24},
    atk:[{a:'l1',r:2.1,dmg:7,arc:1.3}],xp:12},
  yes_torch:{n:'Yesman torchbearer',hp:56,sp:3.8,rad:.42,look:{top:'#e8ddcc',bot:'#7a4b33',head:'hood'},wpn:'torch',drop:.6,poise:18,aggro:15,
    atk:[{a:'l1',r:2.3,dmg:8,arc:1.4,burn:3}],xp:13},
  yes_drum:{n:'Yesman drummer',hp:50,sp:3.4,rad:.42,look:{top:'#e6e1d6',bot:'#7d2c2a',head:'hood'},wpn:null,drop:0,poise:14,aggro:18,drum:true,
    atk:[{a:'l1',r:2.1,dmg:6,arc:1.3}],xp:14},
  yes_captain:{n:'Yesman captain',hp:150,sp:3.5,rad:.5,scale:1.18,look:{top:'#f2eee4',bot:'#3c3a46',head:'hood'},wpn:'mace',drop:.85,poise:60,aggro:18,captain:true,
    atk:[{a:'l1',r:2.6,dmg:13,arc:1.4},{a:'hv',r:3.1,dmg:24,arc:1.2}],xp:40},
  bandit:{n:'Bandit',hp:52,sp:4.2,rad:.42,look:{top:'#6b5a44',bot:'#3e3a33',head:'bandana'},wpn:'dagger',drop:.55,poise:14,aggro:13,
    atk:[{a:'l1',r:2.1,dmg:8,arc:1.4,bleed:2},{a:'l2',r:2.1,dmg:8,arc:1.4}],xp:10},
  sleeper:{n:'Sleepwalker',hp:38,sp:1.5,rad:.42,look:{top:'#b9b6c2',bot:'#8d8a96',head:'none'},wpn:null,drop:0,poise:8,aggro:9,sleeper:true,
    atk:[{a:'l1',r:1.9,dmg:4,arc:1.6,drowsy:34}],xp:6},
  wolf:{n:'Blighted wolf',hp:42,sp:6.4,rad:.5,beast:'wolf',drop:0,poise:10,aggro:17,flee:.22,
    atk:[{a:'bite',r:2,dmg:9,arc:1.3,bleed:2,wind:.32,dur:.75}],xp:8},
  boar:{n:'Tusked boar',hp:82,sp:5.2,rad:.65,beast:'boar',drop:0,poise:40,aggro:12,
    atk:[{a:'charge',r:7,dmg:16,arc:.8,wind:.7,dur:1.25,charge:true}],xp:14}};
const FOES=[],ARROWS=[];
const FOE_ATK_MAX=2;
// pale masks: the Yesmen agree with everything, and their faces say so
function yesMask(r){const m=new THREE.Group(),L=[part(ico(.2,1),'#f3efe4',{p:[0,-.02,.255],s:[.95,1.15,.32]})];
  for(const s of[-1,1])L.push(part(box(.075,.018,.02),'#1b1a1d',{p:[s*.075,.05,.32],r:[0,0,s*-.18]}));
  L.push(part(new THREE.TorusGeometry(.07,.011,4,10,Math.PI),'#1b1a1d',{p:[0,-.07,.315],r:[0,0,Math.PI]}));m.add(propMesh(L));r.face.add(m);return m}
class Foe{
  constructor(type,x,z,squad,lvl,pl,kit){const D=FOE_DEF[type];this.type=type;this.D=D;this.x=x;this.z=z;this.home={x,z};this.squad=squad||null;this.lvl=lvl||0;
    this.pl=pl||foeLevel(x,z,this.lvl);this.hk=foeHp(this.pl);this.max=Math.round(D.hp*this.hk);this.hp=this.max;this.dmgK=foeDmg(this.pl);foeKit(this,kit);this.r=Math.random()*TAU;this.vx=0;this.vz=0;this.sp=0;
    this.state=D.sleeper?'wander':'idle';this.stT=Math.random()*3;this.act='idle';this.actT=0;this.atk=null;this.hitDone=false;this.token=false;this.poise=D.poise;this.flash=0;this.diag=0;this.burn=0;this.bleed=0;
    this.dead=false;this.deadT=0;this.flank=Math.random()*TAU;this.cd=1+Math.random()*2;this.rcd=1+Math.random()*2;this.seq=0;this.fleeT=0;this.y=H(x,z);this.id=++Foe.n;this.buff=0;
    if(D.beast){this.rig=monHas(type)?monRig(type):beastRig(D.beast)}
    else{if(HUM[type])this.rig=monHas(type)?monRig(type):humRig(type);else{const L=Object.assign({race:0,hair:'#cfc8bd',eyew:'none',beard:'none',extra:'none',scale:D.scale||1},D.look);this.rig=buildPill(L);if(!D.sleeper&&type!=='bandit')yesMask(this.rig)}
      foeArm(this);
      if(D.shield&&!this.rig.shield){const s=propMesh([part(cyl(.34,.34,.06,10),'#5e5248',{r:[Math.PI/2,0,0]}),part(cyl(.1,.1,.08,8),'#b9b3a6',{p:[0,0,.03],r:[Math.PI/2,0,0]}),part(box(.5,.04,.07),'#d9d2c2',{p:[0,0,.04]})]);s.position.set(.05,-.05,.12);this.rig.L.hand.add(s)}
      if(D.drum&&!this.rig.drum){const d=propMesh([part(cyl(.2,.2,.26,10),'#7d2c2a',{r:[0,0,Math.PI/2]}),part(cyl(.21,.21,.03,10),'#e8e0cc',{p:[.13,0,0],r:[0,0,Math.PI/2]})]);d.position.set(0,-.1,.15);this.rig.L.hand.add(d)}}
    if((D.beast||this.rig.hum||this.rig.mon)&&D.scale)this.rig.root.scale.setScalar(D.scale);
    this.rig.root.position.set(x,this.y,z);scene.add(this.rig.root);
    this.mats=[];const cl=new Map();this.rig.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){let c=cl.get(o.material);if(!c){c=o.material.clone();cl.set(o.material,c);this.mats.push(c)}o.material=c}});
    this.bar=foeBar();this.bar.lastChild.textContent=this.pl;FOES.push(this)}
  get rad(){return this.D.rad}
  // struck by the Warden (or a remote Warden's swing on this screen when local is false)
  hit(dmg,heavy,fx,fz,local,sb){if(this.dead)return;if(this.fake&&!this.remote){Lark.pop(this,local);return}this.cloak=false;if(this.remote){if(local)this.netHit(dmg,heavy,fx,fz);return}const D=this.D,w=Wpn.def(),dx=this.x-fx,dz=this.z-fz,d=Math.hypot(dx,dz)||1;let blocked=false;
    if(D.shield&&!(heavy&&(local?w.shieldBreak:sb))){const front=Math.abs(angD(this.r,Math.atan2(-dx,-dz)))<1.1;if(front&&this.act!=='hurt'){dmg*=1-D.shield*(Ear.known(this)?.5:1);blocked=true}}
    // the Herald of Certainty's ward: only a heavy blow gets through, and it shatters the ward
    if(this.ward){if(heavy){this.ward=false;this.wT=this.rage?4:6;this.poise=0;ringFx(this.x,this.z,3,[2.6,2.6,3]);Snd.clang(.9)}else{dmg*=.15;blocked=true}}
    if(this.diag>0)dmg*=1.35;if(this.state==='wander'||this.state==='idle'||this.state==='patrol')dmg*=1.25;
    this.hp-=dmg;if(this.gran)Gran.floor(this);this.flash=.12;this.alert(true);
    if(local){Wpn.wear(1);if(w.bleed&&Math.random()<w.bleed)this.bleed=Math.max(this.bleed,4);if(w.burn&&Math.random()<w.burn)this.burn=Math.max(this.burn,3.5);
      popNum(this.x,this.y+2.1*(D.scale||1),this.z,Math.round(dmg),blocked?'':this.diag>0?'teal big':heavy?'big':'')}
    if(blocked){Snd.clang(local?.7:.3);emit(this.x-dx/d*.5,this.y+1.1,this.z-dz/d*.5,{n:10,c:[3,2.2,1.2],sp:3,up:1,life:.4,size:.08,grav:6})}
    else{Snd.straw(heavy,local?.8:.3);emit(this.x-dx/d*.3,this.y+1.1,this.z-dz/d*.3,{n:heavy?14:8,c:D.beast?[1.2,.25,.2]:[1.6,1.5,1.4],sp:heavy?3.6:2.6,up:1.2,life:.6,size:.11,grav:8})}
    this.poise-=heavy?28:12;const k=(heavy?5:2.6)*(blocked?.4:1);this.vx+=dx/d*k;this.vz+=dz/d*k;
    if(this.poise<=0||this.D.sleeper){this.poise=this.D.poise;this.dropToken();this.act='hurt';this.actT=0;this.atk=null}
    if(this.hp<=0)this.die()}
  alert(loud){if(this.state==='wander'||this.state==='idle'||this.state==='patrol'||this.state==='return'){this.state='alert';this.stT=0;if(this.D.captain||loud)this.callSquad()}}
  callSquad(){if(!this.squad)return;for(const m of this.squad.m)if(m!==this&&!m.dead&&(m.state==='idle'||m.state==='patrol'||m.state==='return')){m.state='alert';m.stT=-Math.random()*.4}}
  dropToken(){if(this.token){Foe.tok[this.token]=Math.max(0,(Foe.tok[this.token]|0)-1);this.token=false}}
  // the nearest Warden in the Northlands, sticking with the current one unless another is clearly closer
  pick(){let b=null,bd=1e9;for(const T of NLNet.pl){let d=Math.hypot(T.x-this.x,T.z-this.z);if(T.id===this.tgt)d-=6;if(d<bd){bd=d;b=T}}this.tgt=b?b.id:null;return b}
  die(){if(this.fake){Lark.pop(this,false);return}if(this.real)Lark.clear(this.group);Battle.kill(this);Book.kill(this);if(this.D.herald)Heralds.slain(this);if(this.D.tyrant)Endgame.slain(this);this.dead=true;this.dropToken();this.state='dead';this.act='dead';this.actT=0;this.deadT=0;this.bar.style.display='none';Snd.thud?.();
    if(P.lock&&P.lock.o===this){P.lock=null;$('reticle').classList.add('hidden')}
    const near=Math.hypot(P.x-this.x,P.z-this.z)<45;NL.onKill(this,near);
    if(near&&this.wt&&Math.random()<this.D.drop*(Gear.on('luck')?1.5:1)){const t=this.wt,f=WPN[t].unique?1:.35+Math.random()*.6;NL.dropItem(t,WPN[t].dur*f,this.x,this.z)}if(near)Gear.loot(this);
    if(this.squad&&this.D.captain){for(const m of this.squad.m)if(!m.dead&&m!==this&&Math.random()<.7){m.state='flee';m.fleeT=4+Math.random()*3;m.dropToken()}if(near)callout('The captain falls. His squad breaks')}}
  // ----- a copy of another Warden's enemy: drawn here, run on their screen -----
  netDie(){Book.kill(this);this.dead=true;this.state='dead';this.act='dead';this.atk=null;this.actT=0;this.deadT=0;this.bar.style.display='none';Snd.thud?.();
    if(P.lock&&P.lock.o===this){P.lock=null;$('reticle').classList.add('hidden')}
    if(Math.hypot(P.x-this.x,P.z-this.z)<45){NL.onKill(this,true);if(this.wt&&Math.random()<this.D.drop*(Gear.on('luck')?1.5:1)){const t=this.wt,f=WPN[t].unique?1:.35+Math.random()*.6;NL.dropItem(t,WPN[t].dur*f,this.x,this.z)}Gear.loot(this);if(this.D.captain)callout('The captain falls. His squad breaks')}}
  netHit(dmg,heavy,fx,fz){if(this.dead)return;if(this.fake)Lark.sting(this);const D=this.D,w=Wpn.def(),dx=this.x-fx,dz=this.z-fz,d=Math.hypot(dx,dz)||1;
    const blocked=!!D.shield&&!(heavy&&w.shieldBreak)&&this.ai!==NL_ANIM_HURT&&Math.abs(angD(this.r,Math.atan2(-dx,-dz)))<1.1,shown=dmg*(blocked?1-D.shield:1)*(this.diag>0?1.35:1);
    Wpn.wear(1);const b=w.burn&&Math.random()<w.burn,l=w.bleed&&Math.random()<w.bleed;
    NLNet.send(this.owner,'hit',{f:this.fid,d:Math.round(dmg*10)/10,h:heavy?1:0,x:rnd1(fx),z:rnd1(fz),s:w.shieldBreak?1:0,g:this.diag>0?1:0,b:b?1:0,l:l?1:0});
    this.flash=.12;popNum(this.x,this.y+2.1*(D.scale||1),this.z,Math.round(shown),blocked?'':this.diag>0?'teal big':heavy?'big':'');
    if(blocked){Snd.clang(.7);emit(this.x-dx/d*.5,this.y+1.1,this.z-dz/d*.5,{n:10,c:[3,2.2,1.2],sp:3,up:1,life:.4,size:.08,grav:6})}
    else{Snd.straw(heavy,.8);emit(this.x-dx/d*.3,this.y+1.1,this.z-dz/d*.3,{n:heavy?14:8,c:D.beast?[1.2,.25,.2]:[1.6,1.5,1.4],sp:heavy?3.6:2.6,up:1.2,life:.6,size:.11,grav:8})}}
  netUpdate(dt,time){
    if(this.dead){this.deadT+=dt;this.pose(dt,time);if(this.deadT>5)this.rig.root.position.y-=dt*.6;return this.deadT<7.5}
    if(this.flash>0)this.flash-=dt;if(this.diag>0)this.diag-=dt;this.actT+=dt;const ox=this.x,oz=this.z;
    if(Math.hypot(this.tx-this.x,this.tz-this.z)>8){this.x=this.tx;this.z=this.tz}else{this.x=damp(this.x,this.tx,10,dt);this.z=damp(this.z,this.tz,10,dt)}this.r=dampAng(this.r,this.tr,12,dt);
    this.sp=Math.min(2,Math.hypot(this.x-ox,this.z-oz)/Math.max(dt,1e-3)/4.3);this.y=H(this.x,this.z);
    const ai=this.ai;this.atk=ai>=0&&ai<NL_ANIM_HURT?this.D.atk.concat(this.D.rage||[])[ai]||null:ai===NL_ANIM_SHOOT?NL_SHOT:null;this.act=ai===NL_ANIM_HURT?'hurt':this.atk?this.atk.a:'idle';this.state=this.flags&2?'alert':'fight';
    this.glow=this.flags&4&&this.atk?clamp(this.actT/foeTiming(this.atk).wind,0,1):0;
    if(NLH.on&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down'&&P.act!=='roll'){const px=P.x-this.x,pz=P.z-this.z,od=Math.hypot(px,pz),m=this.rad+.36;if(od<m&&od>1e-3){P.x=this.x+px/od*m;P.z=this.z+pz/od*m}}
    const far=Math.hypot(this.x-camera.position.x,this.z-camera.position.z)>85;this.rig.root.visible=!far;if(!far)this.pose(dt,time);else if(this.bar.style.display!=='none')this.bar.style.display='none';return true}
  update(dt,time){if(this.remote)return this.netUpdate(dt,time);
    if(this.dead){this.deadT+=dt;this.pose(dt,time);if(this.deadT>5){this.rig.root.position.y-=dt*.6}return this.deadT<7.5}
    const D=this.D,T=this.pick(),tX=T?T.x:this.x+999,tZ=T?T.z:this.z,dx=tX-this.x,dz=tZ-this.z,dist=Math.hypot(dx,dz),toP=Math.atan2(dx,dz),pOK=!!T,meOK=G.mode==='play'&&P.act!=='dead'&&P.act!=='down'&&NLH.on;
    this.stT+=dt;this.actT+=dt;if(this.cd>0)this.cd-=dt;if(this.rcd>0)this.rcd-=dt;if(this.flash>0)this.flash-=dt;if(this.diag>0)this.diag-=dt;this.poise=Math.min(D.poise,this.poise+dt*6);
    if(this.burn>0){this.burn-=dt;this.hp-=5*dt*this.hk/foeHp(1);if(Math.random()<dt*10)emit(this.x,this.y+.6+Math.random(),this.z,{n:1,c:[3.4,1.3,.35],sp:.3,up:1.5,grav:-1.5,life:.5,size:.15})}
    if(this.bleed>0){this.bleed-=dt;this.hp-=3*dt*this.hk/foeHp(1)}
    if(this.gran)Gran.floor(this);if(this.hp<=0){this.die();return true}
    const GM=this.gran&&this.act!=='hurt'&&!this.atk?Gran.mind(this,dt,T,dist):null;    let tx=0,tz=0,face=null,spd=D.sp*(1+this.buff*.2);this.buff=Math.max(0,this.buff-dt);
    // acting: wind-up, strike, recovery
    if(this.act==='hurt'){if(this.actT>.42){this.act='idle'}}
    else if(this.atk){const A=this.atk,{wind,dur}=foeTiming(A);
      if(this.actT<wind){face=toP;const g=this.actT/wind;this.glow=g}else this.glow=0;
      if(A.charge&&this.actT>=wind&&this.actT<dur-.25){tx=Math.sin(this.r)*11;tz=Math.cos(this.r)*11;if(!this.hitDone&&dist<1.6+D.rad)this.strike(A,dist,toP,T)}
      else if(!A.charge&&!this.hitDone&&this.actT>=wind)this.strike(A,dist,toP,T);
      if(this.actT>=dur){this.atk=null;this.act='idle';this.cd=((D.captain?1.1:1.6)+Math.random()*1.2)*(this.cdK||1);if(this.state!=='flee'&&Math.random()<.55)this.dropToken()}}
    // thinking
    else if(GM){tx=GM[0];tz=GM[1];face=GM[2]}
    else if(this.state==='wander'||this.state==='idle'||this.state==='patrol'||this.state==='return'){
      if(pOK&&dist<D.aggro*(T.sp>1.2?1.2:1))this.alert(false);
      else{const hx=this.home.x-this.x,hz=this.home.z-this.z,hd=Math.hypot(hx,hz);
        if(this.state==='return'){if(hd<3){this.state='idle';this.hp=Math.min(this.max,this.hp+this.max*.5)}else{tx=hx/hd*spd*.7;tz=hz/hd*spd*.7;face=Math.atan2(hx,hz)}}
        else if(D.sleeper||this.state==='patrol'||(this.stT>4&&Math.random()<dt*.3)){if(!this.wp||Math.hypot(this.wp.x-this.x,this.wp.z-this.z)<1.2||this.stT>9){const a=Math.random()*TAU,r=Math.random()*(D.sleeper?6:9);this.wp={x:this.home.x+Math.sin(a)*r,z:this.home.z+Math.cos(a)*r};this.stT=0}
          const wx=this.wp.x-this.x,wz=this.wp.z-this.z,wl=Math.hypot(wx,wz)||1;tx=wx/wl*spd*.35;tz=wz/wl*spd*.35;face=Math.atan2(wx,wz)}}}
    else if(this.state==='alert'){face=toP;if(this.stT>.55){this.state='fight';this.stT=0}}
    else if(this.state==='flee'){this.fleeT-=dt;const l=dist||1;tx=-dx/l*spd*1.1;tz=-dz/l*spd*1.1;face=Math.atan2(tx,tz);if(this.fleeT<=0)this.state=dist<30?'fight':'return'}
    else if(this.state==='fight'){
      if(!pOK||Math.hypot(this.x-this.home.x,this.z-this.home.z)>70||dist>45){this.state='return';this.dropToken()}
      else if(D.flee&&this.hp<this.max*D.flee){this.state='flee';this.fleeT=6;this.dropToken()}
      else{face=toP;
        // bosses: their own tricks, and fury at half health
        if(D.special&&!Hush.on(this))D.special(this,dt,T,dist);if(D.rage&&!this.rage&&this.hp<this.max*.5){this.rage=true;this.dmgK*=1.25;this.cdK=(this.cdK||1)*.7;callout(`${D.n} rages!`)}
        if(D.drum){if(!Hush.on(this)&&Math.random()<dt*.9){for(const f of FOES)if(!f.dead&&f!==this&&Math.hypot(f.x-this.x,f.z-this.z)<14)f.buff=3;emit(this.x,this.y+1.6,this.z,{n:6,c:[2.4,.8,.5],sp:2,up:1,life:.6,size:.12});Snd.thud?.()}
          const want=9;const l=dist||1;if(dist<want){tx=-dx/l*spd*.7;tz=-dz/l*spd*.7}}
        else if(D.ranged&&dist>D.ranged.min*.6){const R=D.ranged,l=dist||1;
          if(dist<R.min){tx=-dx/l*spd*.6;tz=-dz/l*spd*.6}else if(dist>R.max){tx=dx/l*spd*.8;tz=dz/l*spd*.8}
          else{const s=Math.sin(time*.6+this.id)>0?1:-1;tx=-dz/l*spd*.35*s;tz=dx/l*spd*.35*s}
          if(this.rcd<=0&&dist<R.max+6&&!Volley.ok(T))this.rcd=.25+Math.random()*.5;else if(this.rcd<=0&&dist<R.max+6){Volley.shot(T);this.rcd=R.cd+Math.random();this.atk={a:'l1',wind:.75,dur:1.05,shoot:R};this.act='diag';this.actT=0;this.hitDone=false}}
        else{const A0=D.atk[0];if(this.token&&this.token!==T.id)this.dropToken();if(!this.token&&(Foe.tok[T.id]|0)<FOE_ATK_MAX&&this.cd<=0){this.token=T.id;Foe.tok[T.id]=(Foe.tok[T.id]|0)+1}
          if(this.token){if(dist>A0.r*.85){const l=dist||1;const s=Math.min(spd*1.15,(dist-A0.r*.7)/dt);tx=dx/l*s;tz=dz/l*s}
            if(dist<=A0.r*(A0.charge?1:.95)&&this.cd<=0){let AL=this.rage&&D.rage?D.atk.concat(D.rage):D.atk;if(D.phased)AL=AL.filter(a=>!a.ph||a.ph.includes(this.phase|0));const A=AL[(Math.random()*AL.length)|0];if(dist<=A.r){this.atk=A;this.act=A.a;this.actT=0;this.hitDone=false;this.seq++}}}
          else{// wait in a ring around the Warden, each at its own flank angle
            const ring=5.2+(this.id%3)*.9,a=toP+Math.PI+this.flank*.9+Math.sin(time*.4+this.id)*.3,gx=tX+Math.sin(a)*ring,gz=tZ+Math.cos(a)*ring,ex=gx-this.x,ez=gz-this.z,el=Math.hypot(ex,ez);
            if(el>.6){const s=Math.min(spd*.75,el*2);tx=ex/el*s;tz=ez/el*s}}}}}
    // separation from other foes
    for(const f of FOES){if(f===this||f.dead)continue;const ox=this.x-f.x,oz=this.z-f.z,od=Math.hypot(ox,oz),m=this.rad+f.rad+.15;if(od<m&&od>1e-3){tx+=ox/od*3;tz+=oz/od*3}}
    const acc=this.act==='hurt'?5:this.atk&&this.atk.charge?8:9;this.vx=damp(this.vx,tx,acc,dt);this.vz=damp(this.vz,tz,acc,dt);
    if(face!=null&&!(this.atk&&this.atk.charge&&this.actT>=(this.atk.wind||.5)))this.r=dampAng(this.r,face,this.atk?14:8,dt);
    const gx0=this.x,gz0=this.z;this.x+=this.vx*dt;this.z+=this.vz*dt;NL.collide(this,this.rad);if(this.gran&&this.atk&&this.atk.charge&&this.actT>this.atk.wind+.2&&Math.hypot(this.x-gx0,this.z-gz0)<Math.hypot(this.vx,this.vz)*dt*.5)Gran.crash(this);this.y=H(this.x,this.z);this.sp=Math.hypot(this.vx,this.vz)/4.3;
    // keep the Warden out of the enemy's body
    if(meOK){const ox=P.x-this.x,oz=P.z-this.z,od=Math.hypot(ox,oz),m=this.rad+.36;if(od<m&&od>1e-3&&P.act!=='roll'){P.x=this.x+ox/od*m;P.z=this.z+oz/od*m}}
    const far=Math.hypot(this.x-camera.position.x,this.z-camera.position.z)>85;this.rig.root.visible=!far;if(!far)this.pose(dt,time);else if(this.bar.style.display!=='none')this.bar.style.display='none';return true}
  strike(A,dist,toP,T){this.hitDone=true;const D=this.D;if(!T)return;
    if(A.shoot){const R=A.shoot,y=this.y+1.3,a=Math.atan2(T.x-this.x,T.z-this.z),lead=.25;const tx=T.x+T.vx*lead,tz=T.z+T.vz*lead,dl=Math.hypot(tx-this.x,tz-this.z)||1;
      ARROWS.push(new Arrow(this.x+Math.sin(a)*.6,y,this.z+Math.cos(a)*.6,(tx-this.x)/dl*R.speed,(tz-this.z)/dl*R.speed,R.dmg*this.dmgK,this));Snd.whoosh();return}
    if(T.local&&(G.mode!=='play'||P.act==='dead'||P.act==='down'))return;
    // a slam: everyone close enough is hit, whichever way they stand
    if(A.aoe){ringFx(this.x,this.z,A.r,[2.8,1.7,.8]);Snd.thud?.();for(const T2 of NLNet.pl){if(Math.hypot(T2.x-this.x,T2.z-this.z)>A.r)continue;if(T2.local){if(G.mode!=='play'||P.act==='dead'||P.act==='down')continue;if(P.act==='roll'&&P.actT>PA.roll.inv[0]&&P.actT<PA.roll.inv[1]){G.stats.dodges++;continue}}
      NLNet.harm(T2,A.dmg*this.dmgK*(1+this.buff*.25),this,A)}return}
    if(dist>A.r+.3)return;if(!A.charge&&Math.abs(angD(this.r,toP))>A.arc/2+.25)return;
    if(T.local){const inv=P.act==='roll'&&P.actT>PA.roll.inv[0]&&P.actT<PA.roll.inv[1];
      if(inv){G.stats.dodges++;emit(P.x,P.y+.8,P.z,{n:12,c:[2.4,1.8,1],sp:2.5,up:1,life:.5,size:.12,grav:2});return}}
    NLNet.harm(T,A.dmg*this.dmgK*(1+this.buff*.25),this,A);if(this.gran&&!Gran.final()){this.full=6;this.rt=null}if(A.drain)this.hp=Math.min(this.max,this.hp+this.max*A.drain)}
  pose(dt,time){const g=this.rig;g.root.position.set(this.x,this.dead&&this.deadT>5?g.root.position.y:this.y,this.z);g.root.rotation.y=this.r;const fx=FOE_FX[this.type];if(fx)fx(this,dt,time);
    if(g.mon)monPose(this,dt,time);
    else if(g.beast){const run=Math.min(1.4,this.sp);g.phase+=dt*(4+run*9);const s=Math.sin(g.phase)*.7*Math.min(1,run*1.5);g.legs[0].rotation.x=s;g.legs[3].rotation.x=s;g.legs[1].rotation.x=-s;g.legs[2].rotation.x=-s;
      let lean=0,lunge=0;if(this.atk){const k=this.actT/(this.atk.wind||.4);lean=k<1?-.25*k:.3;lunge=k<1?0:.15}
      if(this.act==='hurt')lean=-.35*Math.sin(Math.PI*clamp(this.actT/.42,0,1));
      if(this.dead){g.body.rotation.set(0,0,1.5);g.body.position.y=-.25}else{g.body.rotation.set(lean,0,Math.sin(g.phase*.5)*.04);g.body.position.set(0,Math.abs(Math.sin(g.phase))*.06*run,lunge)}
      if(g.tail)g.tail.rotation.y=Math.sin(time*(this.state==='fight'?11:4)+this.id)*(this.dead?0:.35);if(g.head)g.head.rotation.x=this.dead?.4:(this.atk?(this.actT<(this.atk.wind||.4)?.25:-.35):Math.sin(g.phase*2)*.04)}
    else{const a=this.dead?'dead':this.atk?this.atk.a:this.act==='hurt'?'hurt':this.state==='alert'?'hop':this.D.sleeper?'sleepwalk':'idle';
      let t=this.actT;if(this.atk&&PA[this.atk.a]){const{wind}=foeTiming(this.atk),bw=PA[this.atk.a].win;t=this.actT<wind?this.actT/wind*bw:bw+(this.actT-wind)}
      const bw=this.atk&&(this.atk.shoot||this.atk===NL_SHOT)&&g.weapon&&g.weapon.userData.bow;if(bw){const u=this.actT/this.atk.wind;(g.hum?poseHum:posePlayer)(g,{a:u<1?'draw':'loose',t:u<1?u*.6:this.actT-this.atk.wind,sp:this.sp},dt,time);gearString(g.weapon,u<1?u:0,u<1)}else{if(g.weapon&&g.weapon.userData.bow&&g.weapon.userData.bow.arrow&&g.weapon.userData.bow.arrow.visible)gearString(g.weapon,0,false);(g.hum?poseHum:posePlayer)(g,{a:a==='sleepwalk'?'idle':a==='hop'?'idle':a,t,sp:this.sp},dt,time)}
      if(a==='sleepwalk'){g.neck.rotation.x=.5;sr(g.L.sh,-1.4,0,.2);sr(g.R.sh,-1.4,0,-.2);sr(g.L.el,-.1,0,0);sr(g.R.el,-.1,0,0)}
      if(this.state==='alert'&&!this.atk&&this.D.captain){sr(g.R.sh,-2.6,0,-.3)}}
    if(g.skel)monLife(this,dt,time);
    const f=Math.max(0,this.flash)*7,gl=this.glow||0;const gk=this.rig.glowM?.1:this.rig.hum||this.rig.beast||this.rig.mon?.85:1.6;for(const m of this.mats)m.emissive.setRGB(f+gl*gk,f*.75+gl*gk*.3,f*.45+gl*gk*.08);
    // a small health bar once hurt or locked
    const show=!this.dead&&(this.hp<this.max||(P.lock&&P.lock.o===this))&&Math.hypot(this.x-P.x,this.z-P.z)<30;
    if(show){_v.set(this.x,this.y+2.35*(this.D.scale||1),this.z).project(camera);if(_v.z<1){this.bar.style.display='block';this.bar.style.left=((_v.x*.5+.5)*innerWidth)+'px';this.bar.style.top=((-_v.y*.5+.5)*innerHeight)+'px';this.bar.firstChild.style.transform=`scaleX(${clamp(this.hp/this.max,0,1)})`}else this.bar.style.display='none'}
    else if(this.bar.style.display!=='none')this.bar.style.display='none'}
  dispose(){if(this.gone)return;this.gone=true;if(this.rig.skel)this.rig.skel.dispose();if(Array.isArray(this._fx))for(const q of this._fx)scene.remove(q.m);if(this.remote)NLNet.proxies.delete(this.owner+':'+this.fid);this.dropToken();if(this.D.beast){this.rig.root.traverse(o=>{if(o.isMesh&&!o.geometry.userData.shared)o.geometry.dispose()});scene.remove(this.rig.root)}else disposePill(this.rig);this.bar.remove();const i=FOES.indexOf(this);if(i>=0)FOES.splice(i,1)}}
Foe.n=0;Foe.tok={};
const NL_SHOT={a:'l1',wind:.75,dur:1.05};
function arrowGeo(){return Arrow.geo||(Arrow.geo=mergeGeometries([part(cyl(.012,.012,.7,4),'#6b4b33',{r:[Math.PI/2,0,0]}),part(cone(.03,.1,4),'#8d9094',{p:[0,0,.38],r:[Math.PI/2,0,0]})]))}
// enemy swings wind up about twice as long as the Warden's, so every one can be seen and rolled through
function foeTiming(A){const b=PA[A.a];if(!b)return{wind:A.wind??.4,dur:A.dur??.8};const wind=A.wind??(b.win*2.2+.15);return{wind,dur:A.dur??(b.dur+wind-b.win)}}
function foeBar(){const el=document.createElement('div');el.className='fbar';el.innerHTML='<i></i><b></b>';el.style.display='none';$('nums').appendChild(el);return el}
class Arrow{constructor(x,y,z,vx,vz,dmg,from){this.x=x;this.y=y;this.z=z;this.vx=vx;this.vz=vz;this.vy=1.2;this.dmg=dmg;this.t=0;
  this.m=new THREE.Mesh(arrowGeo(),M.flat);scene.add(this.m)}
  update(dt){this.t+=dt;this.vy-=6*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;this.m.position.set(this.x,this.y,this.z);this.m.lookAt(this.x+this.vx,this.y+this.vy,this.z+this.vz);
    if(this.t>2.5||this.y<H(this.x,this.z))return false;
    const dx=P.x-this.x,dz=P.z-this.z,dy=this.y-(P.y+.8);if(dx*dx+dz*dz<.5*.5&&Math.abs(dy)<.9&&P.act!=='dead'&&P.act!=='down'){
      const inv=P.act==='roll'&&P.actT>PA.roll.inv[0]&&P.actT<PA.roll.inv[1];if(!inv){takeDamage(this.dmg,this.x-this.vx,this.z-this.vz)}return false}
    for(const T of NLNet.pl){if(T.local)continue;const ex=T.x-this.x,ez=T.z-this.z;if(ex*ex+ez*ez<.55*.55&&this.y<H(T.x,T.z)+1.9){NLNet.harm(T,this.dmg,{x:this.x-this.vx,z:this.z-this.vz},null);return false}}return true}
  dispose(){scene.remove(this.m)}}
function updateFoes(dt,time){NLNet.players();for(let i=FOES.length-1;i>=0;i--){const f=FOES[i];if(!f.update(dt,time))f.dispose();else if(f.cloak)Ear.veil(f)}
  for(let i=ARROWS.length-1;i>=0;i--){const a=ARROWS[i];if(!a.update(dt)){a.dispose();ARROWS.splice(i,1)}}}
function clearFoes(){while(FOES.length)FOES[0].dispose();while(ARROWS.length)ARROWS.pop().dispose();Foe.tok={};NLNet.reset()}
// a Yesman squad: a captain or veteran leading 3 to 7, roles mixed by how deep into G.P.T.'s land it stands
function spawnSquad(x,z,lvl,R,size){const sq={m:[]},praise=Heralds.dead('praise'),n=Math.max(2,(size||(3+Math.floor(R()*4)+(lvl>.5?1:0)))-(praise?1:0)),solo=crewN(x,z)<2,cap={yes_archer:n>5?2:1,yes_torch:1},roles=['yes_blade','yes_spear','yes_shield','yes_archer','yes_torch'];
  const lead=new Foe(R()<.55+lvl*.4?'yes_captain':'yes_blade',x,z,sq,lvl);sq.m.push(lead);sq.lead=lead;
  const N=solo?Math.max(2,n-(n>4?2:1)):n;for(let i=0;i<N;i++){const a=i/N*TAU+R()*.5,r=2.5+R()*3;let t=roles[Math.floor(R()*roles.length)];if(cap[t]!=null&&--cap[t]<0)t=roles[Math.floor(R()*3)];if(lvl>.55){const q=R();if(q<.22)t='yes_brute';else if(q<.4)t='pale_knight'}if(i===N-1&&N>=5&&R()<.6&&!praise)t='yes_drum';sq.m.push(new Foe(t,x+Math.sin(a)*r,z+Math.cos(a)*r,sq,lvl))}
  return sq}
function spawnPack(type,x,z,lvl,n,R){if(type==='wolf'&&lvl>.6)type='gaunt';const sq={m:[]};for(let i=0;i<n;i++){const a=R()*TAU,r=1+R()*4;sq.m.push(new Foe(type,x+Math.sin(a)*r,z+Math.cos(a)*r,sq,lvl))}return sq}
