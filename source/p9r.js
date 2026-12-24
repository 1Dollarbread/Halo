
/* ===================== horses =====================
   Wild horses graze in small herds on the orchards and the desert of the Northlands. Walk up to one (running or
   fighting nearby makes the herd bolt), then hold E and keep still until it settles: let go too soon and it bolts.
   A tamed horse is yours to name and ride: E gets on and off, Shift gallops on the horse's own stamina, and you can
   swing from the saddle, though a hard blow knocks you off. G whistles your horse over. You keep up to six; the
   hitching post at the Warden Camp is where you choose which one rides out, rename them or let one go. A horse that
   is hurt too badly bolts and comes back two minutes later. Friends see you riding. Horses belong to the world they
   were tamed in, like the rest of your gear. */
const HORSE_MAX=6,HORSE_HP=100,HORSE_ST=100,HORSE_SEAT=1.42,HORSE_AWAY=120,HORSE_WALK=6,HORSE_GALLOP=11.5;
// coats: name, body, mane and tail, lower legs
const COATS=[['bay','#7a4a2a','#24170f','#2b1d14'],['chestnut','#9a5428','#6e3a1a','#4a2c18'],['black','#2a2622','#141110','#1b1715'],['grey','#a9a7a2','#5f5c58','#6a6763'],
  ['dun','#b99a6a','#3f3022','#3a2c20'],['palomino','#d8b46a','#efe4c8','#8a6a40'],['white','#e4e0d6','#cfc9bd','#b8b2a6']];
const HORSE_NAMES=['Juniper','Bramble','Clover','Biscuit','Thistle','Maple','Pepper','Sorrel','Willow','Nettle','Ember','Hazel','Rowan','Barley','Tansy','Fennel','Moss','Sable','Comet','Wren'];
const horseCache={};
function horseRig(ci,saddle){const C=COATS[ci]||COATS[0],key=ci+':'+(saddle?1:0);let G=horseCache[key];
  if(!G){const P={body:[],head:[],tail:[],up:[],low:[]},c=(b,geo,col,o)=>P[b].push(fsp(geo,col,o||{}));const coat=C[1],mane=C[2],low=C[3],hoof='#231c17';
    // the barrel, chest and rump; the neck rising forward with its mane
    c('body',fcap(.36,.95,12),coat,{p:[0,1.08,0],r:[Math.PI/2,0,0]});c('body',fsph(.4,14,10),coat,{p:[0,1.1,.5],s:[.95,1.05,.9]});c('body',fsph(.42,14,10),coat,{p:[0,1.12,-.5],s:[1,1,.92]});
    c('body',fcap(.2,.6,10),coat,{p:[0,1.5,.78],r:[.75,0,0],s:[.85,1,1.15]});c('body',fbox(.07,.15,.74),mane,{p:[0,1.67,.7],r:[.75,0,0]});
    if(saddle){c('body',fbox(.7,.05,.62),'#7a2a24',{p:[0,1.43,-.04]});c('body',fcap(.22,.3,10),'#5c412d',{p:[0,1.5,-.04],r:[Math.PI/2,0,0],s:[1.25,.55,1]});
      c('body',fbox(.12,.16,.08),'#3d2b20',{p:[0,1.6,.2]});c('body',fbox(.12,.1,.06),'#3d2b20',{p:[0,1.58,-.3]});
      for(const s of[-1,1]){c('body',fbox(.02,.46,.05),'#3d2b20',{p:[s*.37,1.2,-.04]});c('body',farc(.06,.013,Math.PI*2,10),'#b2b6be',{p:[s*.38,.95,-.04],r:[0,Math.PI/2,0]})}}
    // the head hangs from the top of the neck: skull, muzzle, ears, eyes, forelock
    c('head',fcap(.14,.26,10),coat,{p:[0,0,.1],r:[Math.PI/2-.4,0,0]});c('head',fsph(.14,12,8),coat,{p:[0,-.14,.36],s:[.9,.85,1.15]});c('head',fsph(.12,10,8),'#2a201a',{p:[0,-.18,.46],s:[.85,.7,.65]});
    for(const s of[-1,1]){c('head',fcone(.05,.15,6),coat,{p:[s*.08,.17,-.03],r:[-.2,0,s*.22]});c('head',fsph(.03,8,6),'#16151a',{p:[s*.12,.03,.15]})}
    c('head',fbox(.05,.12,.24),mane,{p:[0,.13,.02],r:[.3,0,0]});
    if(saddle){for(const s of[-1,1])c('head',fbox(.015,.03,.42),'#3d2b20',{p:[s*.13,-.08,.26],r:[-.35,0,0]});c('head',fbox(.3,.03,.03),'#3d2b20',{p:[0,.03,.08]})}
    c('tail',fcap(.08,.46,8),mane,{p:[0,-.28,0],s:[1,1,.8]});c('tail',fsph(.1,10,8),mane,{p:[0,-.6,0],s:[1,1.5,.8]});
    c('up',fcap(.1,.34,10),coat,{p:[0,-.24,0]});c('low',fcyl(.055,.07,.42,8),low,{p:[0,-.21,0]});c('low',fcyl(.08,.07,.1,10),hoof,{p:[0,-.45,.01]});
    G={};for(const b in P){const g=mergeGeometries(P[b]);g.userData.shared=true;g.computeBoundingSphere();G[b]=g}horseCache[key]=G}
  const mat=foeMats().cloth,root=new THREE.Group(),body=new THREE.Group();root.add(body);const mk=(g,host)=>{const m=new THREE.Mesh(g,mat);m.castShadow=true;host.add(m);return m};mk(G.body,body);
  const head=new THREE.Group();head.position.set(0,1.88,1.06);body.add(head);mk(G.head,head);
  const tail=new THREE.Group();tail.position.set(0,1.3,-.9);tail.rotation.x=.45;body.add(tail);mk(G.tail,tail);
  const legs=[];for(const[sx,sz]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const hip=new THREE.Group();hip.position.set(sx*.2,.98,sz*.5);body.add(hip);mk(G.up,hip);const knee=new THREE.Group();knee.position.set(0,-.48,0);hip.add(knee);mk(G.low,knee);legs.push({hip,knee})}
  return{root,body,head,tail,legs,phase:Math.random()*6,amp:0,graze:0,seed:Math.random()*9}}
// walk and trot move diagonal pairs together; the gallop is a rolling four-beat with the body rocking
function horsePose(g,run,dt,time,graze){const gal=run>7.5,tgt=run<.25?0:run<3?.38:gal?.85:.6;g.amp=damp(g.amp,tgt,6,dt);
  g.phase+=dt*(run<.25?0:run<3?3+run*1.3:gal?6.5+run*.42:5+run*.55);const A=g.amp,off=gal?[0,.45,Math.PI,Math.PI+.45]:[0,Math.PI,Math.PI,0];
  g.legs.forEach((l,i)=>{const p=g.phase+off[i];l.hip.rotation.x=Math.sin(p)*A*.75;l.knee.rotation.x=Math.max(0,-Math.cos(p))*A*1.3});
  g.body.position.y=Math.abs(Math.sin(g.phase))*.05*A;g.body.rotation.x=gal?Math.sin(g.phase)*.06:0;
  g.graze=damp(g.graze,graze&&run<.2?1:0,2.5,dt);const nod=Math.sin(g.phase*2)*.08*A+Math.sin(time*.9+g.seed)*.03*(1-A);
  g.head.rotation.x=nod+g.graze*1.25;g.head.position.y=1.88-g.graze*.42;g.head.position.z=1.06+g.graze*.1;
  g.tail.rotation.z=Math.sin(time*1.4+g.seed)*.16;g.tail.rotation.x=.45+Math.min(.6,run*.05)}

const Horse={riding:false,mine:null,herds:new Map(),chkT:0,post:null,nameFor:null,pendingRec:null,
  // ----- your horses (kept with the world's progress) -----
  list(){const n=save.nl;if(!Array.isArray(n.horses))n.horses=[];return n.horses},
  rec(){const L=this.list(),i=save.nl.horseOn|0;return L[i]||null},
  isAway(r){return r&&r.away&&Date.now()<r.away},
  coatName(r){return(COATS[r.coat]||COATS[0])[0]},
  // ----- the horse in the world -----
  make(rec,x,z,wild){const g=horseRig(rec.coat,!wild);g.root.position.set(x,H(x,z),z);scene.add(g.root);return{g,rec,x,z,r:Math.random()*TAU,vx:0,vz:0,sp:0,st:HORSE_ST,state:'graze',t:Math.random()*4,wild:!!wild,calm:0,started:false}},
  drop(h){if(!h)return;scene.remove(h.g.root);if(h===this.mine)this.mine=null},
  spawnMine(near){const r=this.rec();if(!r||this.isAway(r)||!NLH.on||!NL.W)return null;if(this.mine&&this.mine.rec===r)return this.mine;this.drop(this.mine);
    let x,z;const at=save.nl.horseAt;if(!near&&at&&at.seed===NL.W.seed&&Math.hypot(at.x-P.x,at.z-P.z)<300){x=at.x;z=at.z}else{const q=dryNear(P.x,P.z,near?30:5,P.r+Math.PI+(Math.random()-.5));x=q.x;z=q.z}
    this.mine=this.make(r,x,z,false);return this.mine},
  // ----- riding -----
  mount(){const h=this.mine;if(!h||P.act!=='idle')return;this.riding=true;P.x=h.x;P.z=h.z;P.r=h.r;P.vx=h.vx;P.vz=h.vz;h.state='ridden';Snd.pluck?.(330,0,.05);
    if(!save.nl.rodeOnce){save.nl.rodeOnce=1;persist();callout('Shift gallops; E gets off. You can fight from the saddle, but a hard hit knocks you off.')}},
  dismount(knock,fx,fz){if(!this.riding)return;this.riding=false;const h=this.mine;if(h){h.state='graze';h.vx=P.vx*.3;h.vz=P.vz*.3}
    let a=P.r-Math.PI/2;if(knock&&fx!=null)a=Math.atan2(P.x-fx,P.z-fz);P.x+=Math.sin(a)*1.3;P.z+=Math.cos(a)*1.3;P.vx=P.vz=0;
    if(knock){P.act='hurt';P.actT=0;callout(`You were knocked off ${h?h.rec.name:'your horse'}!`)}this.keepAt()},
  keepAt(){const h=this.mine;if(h&&NL.W){save.nl.horseAt={x:Math.round(h.x),z:Math.round(h.z),seed:NL.W.seed};persist()}},
  // the horse moving under you: walk, or gallop with Shift while it has the wind for it
  drive(dt,mv){const h=this.mine;if(!h)return{tx:0,tz:0,face:null};const want=input.sprint&&h.st>(h.blown?30:0)&&mv.l>.3;if(h.st<=0)h.blown=true;if(h.st>30)h.blown=false;
    const spd=(want?HORSE_GALLOP:HORSE_WALK)*Gear.speed()*(1-ST.drowsy/250);if(want)h.st=Math.max(0,h.st-14*dt/Camp.horseWind());
    return{tx:mv.x*spd,tz:mv.z*spd,face:mv.l>.1?Math.atan2(mv.x,mv.z):null,gallop:want}},
  // a blow while riding: the horse takes some of it; a hard one throws you; a horse hurt too badly bolts
  hit(d,fx,fz){const h=this.mine;if(!h)return d;const share=d*.35;h.rec.hp=Math.max(0,(h.rec.hp??HORSE_HP)-share);h.hurtT=6;
    if(h.rec.hp<=0){this.dismount(true,fx,fz);this.bolt(h);return d-share}
    if(d>=22)this.dismount(true,fx,fz);return d-share},
  bolt(h){const aw=Camp.horseAway();h.rec.away=Date.now()+aw*1000;h.rec.hp=HORSE_HP;persist();h.state='flee';h.fleeT=4;h.fx=P.x;h.fz=P.z;h.leaving=true;
    callout(`${h.rec.name} is badly hurt and bolts. ${h.rec.name} will be back in ${aw>=120?'two minutes':aw>=60?'a minute':aw+' seconds'}.`)},
  // G: whistle. Your horse comes running (from out of sight if it is far away)
  call(){if(!NLH.on){callout('Your horses stay in the Northlands.');return}const r=this.rec();
    if(!r){callout('You have no horse yet. Find a wild herd, walk up slowly and hold E to calm one.');return}
    if(this.isAway(r)){const s=Math.ceil((r.away-Date.now())/1000);callout(`${r.name} is still recovering: back in ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}.`);return}
    if(this.riding)return;whistleSnd();let h=this.mine;if(h&&Math.hypot(h.x-P.x,h.z-P.z)>140){this.drop(h);h=null}if(!h)h=this.spawnMine(true);if(!h)return;h.state='come';h.t=0;callout(`${r.name} is coming.`)},
  // ----- taming -----
  wildNear(){let b=null,bd=2.7;for(const L of this.herds.values())for(const h of L){if(h.state==='flee')continue;const d=Math.hypot(h.x-P.x,h.z-P.z);if(d<bd){bd=d;b=h}}return b},
  spook(L,fromX,fromZ){for(const h of L){if(h.state==='flee')continue;h.state='flee';h.fleeT=5+Math.random()*3;h.fx=fromX;h.fz=fromZ;h.calm=0;h.started=false}},
  tame(h,key){const L=this.herds.get(key);if(L)L.splice(L.indexOf(h),1);this.drop(h);if(!Array.isArray(save.nl.tamed))save.nl.tamed=[];save.nl.tamed.push(h.wid);
    const used=new Set(this.list().map(r=>r.name)),pool=HORSE_NAMES.filter(n=>!used.has(n)),name=pool[Math.floor(Math.random()*pool.length)]||'Horse';
    const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,coat:h.rec.coat,hp:HORSE_HP};this.list().push(rec);save.nl.horseOn=this.list().length-1;
    this.drop(this.mine);this.mine=this.make(rec,h.x,h.z,false);this.mine.r=h.r;this.keepAt();persist();Snd.chime?.();
    emit(h.x,H(h.x,h.z)+1.6,h.z,{n:22,c:[2.6,2.2,1.2],sp:1.2,up:1.6,life:1,size:.2,grav:1,spread:.8});this.askName(rec,true)},
  // ----- naming (just tamed, or from the hitching post) -----
  askName(rec,fresh){this.nameFor=rec;$('hnTitle').textContent=fresh?`You tamed a ${this.coatName(rec)} horse!`:`Rename ${rec.name}`;$('hnInput').value=rec.name;show('horseNameWrap',true);
    if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock();setTimeout(()=>{try{$('hnInput').focus();$('hnInput').select()}catch{ /* not focusable yet */ }},50)},
  nameDone(){const rec=this.nameFor;if(!rec)return;const v=String($('hnInput').value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,16);if(v)rec.name=v;this.nameFor=null;persist();show('horseNameWrap',false);
    if(Net.mode==='solo'&&!anyPanel())G.paused=false;if($('stableWrap')&&!$('stableWrap').classList.contains('hidden'))this.stableDraw();else callout(`${rec.name} is yours. Press E to ride, G to whistle.`)},
  // ----- the hitching post at the Warden Camp -----
  postAt(){const W=NL.W,hm=W&&W.sites.find(s=>s.k==='home');return hm?{x:hm.x-3,z:hm.z+7}:null},
  stableOpen(){show('stableWrap',true);if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock();this.stableDraw()},
  stableClose(){show('stableWrap',false);if(Net.mode==='solo'&&!anyPanel())G.paused=false},
  stableDraw(){const L=this.list(),on=save.nl.horseOn|0;$('stCount').textContent=`${L.length} / ${HORSE_MAX}`;
    $('stList').innerHTML=L.length?L.map((r,i)=>{const C=COATS[r.coat]||COATS[0],aw=this.isAway(r);return`<div class="st-row${i===on?' on':''}"><i style="background:${C[1]};border-color:${C[2]}"></i><div><b>${esc(r.name)}</b><small>${C[0]}${i===on?' \u00b7 rides out with you':''}${aw?' \u00b7 recovering':''}</small></div><span class="ba">${i===on?'':`<button class="btn sm pri" data-ride="${i}">Ride this one</button>`}<button class="btn sm" data-ren="${i}">Rename</button><button class="btn sm" data-let="${i}">${this.letArm===i?'Sure?':'Let go'}</button></span></div>`}).join(''):'<p class="note">No horses yet. Wild herds graze in the orchards and the desert: walk up slowly and hold E to calm one.</p>';
    $('stList').querySelectorAll('[data-ride]').forEach(b=>b.onclick=()=>{Snd.tick();if(this.riding)this.dismount();save.nl.horseOn=+b.dataset.ride;this.drop(this.mine);persist();this.spawnMine(false);this.letArm=null;this.stableDraw()});
    $('stList').querySelectorAll('[data-ren]').forEach(b=>b.onclick=()=>{Snd.tick();this.askName(L[+b.dataset.ren],false)});
    $('stList').querySelectorAll('[data-let]').forEach(b=>b.onclick=()=>{Snd.tick();const i=+b.dataset.let;if(this.letArm!==i){this.letArm=i;this.stableDraw();return}this.letArm=null;
      const r=L[i];if(i===on){if(this.riding)this.dismount();this.drop(this.mine)}L.splice(i,1);save.nl.horseOn=Math.max(0,Math.min(on>i?on-1:on,L.length-1));persist();callout(`${r.name} gallops off into the north.`);this.spawnMine(false);this.stableDraw()})},
  // ----- prompts (E) -----
  prompt(K){if(!NLH.on||this.riding)return null;const pa=this.postAt();if(pa&&Math.hypot(pa.x-P.x,pa.z-P.z)<2.2)return{t:`<kbd>${K}</kbd>Your horses`,fn:()=>this.stableOpen()};
    const h=this.mine;if(h&&h.state!=='flee'&&Math.hypot(h.x-P.x,h.z-P.z)<2.5)return{t:`<kbd>${K}</kbd>Ride ${esc(h.rec.name)}`,fn:()=>this.mount()};
    const w=this.wildNear();if(w){if(this.list().length>=HORSE_MAX)return{t:`Your horses are at their limit (${HORSE_MAX}). Let one go at the camp's hitching post first.`,fn:()=>{}};
      const k=Math.round(w.calm*100);return{t:w.calm>0?`<kbd>${K}</kbd>Keep holding\u2026 <span class="hcalm"><i style="width:${k}%"></i></span>`:`<kbd>${K}</kbd>Hold to calm the horse (keep still)`,fn:()=>{}}}
    return null},
  // ----- each frame -----
  update(dt,time){
    if(!NLH.on||!NL.W){if(this.riding)this.riding=false;if(this.mine)this.drop(this.mine);for(const L of this.herds.values())for(const h of L)this.drop(h);this.herds.clear();if(this.post){scene.remove(this.post);this.post=null}this.hud();return}
    const W=NL.W;if(!this.post){const pa=this.postAt();if(pa){this.post=hitchPost();this.post.position.set(pa.x,H(pa.x,pa.z),pa.z);scene.add(this.post)}}
    // herds stream in and out with the land around you
    const now=performance.now();if(now-this.chkT>1000){this.chkT=now;this.stream(W)}
    // your horse
    const r=this.rec();if(r&&!this.isAway(r)&&!this.mine)this.spawnMine(false);if(this.mine&&(!r||this.mine.rec!==r)){if(this.riding)this.riding=false;this.drop(this.mine)}
    const h=this.mine;
    if(h){if(this.riding){if(P.act==='down'||P.act==='dead'){this.dismount();}else{h.x=P.x;h.z=P.z;h.r=P.r;h.vx=P.vx;h.vz=P.vz}}
      if(!this.riding)this.think(h,dt,W);
      h.sp=Math.hypot(h.vx,h.vz);if(!(this.riding&&input.sprint&&h.sp>7))h.st=Math.min(HORSE_ST,h.st+20*dt);
      if(h.hurtT>0)h.hurtT-=dt;else if(h.rec.hp<HORSE_HP)h.rec.hp=Math.min(HORSE_HP,h.rec.hp+1.2*dt);
      h.g.root.position.set(h.x,H(h.x,h.z),h.z);h.g.root.rotation.y=h.r;horsePose(h.g,h.sp,dt,time,h.state==='graze');
      if(this.riding&&h.sp>2){h.stepT=(h.stepT||0)-dt*h.sp;if(h.stepT<=0){h.stepT=h.sp>7?1.7:2.4;hoofSnd(h.sp>7)}}
      if(h.leaving&&Math.hypot(h.x-P.x,h.z-P.z)>45)this.drop(h);
      this.saveT=(this.saveT||0)+dt;if(this.saveT>5){this.saveT=0;if(!this.riding)this.keepAt()}}
    // wild herds: graze, wander, bolt; and the calming
    const w=this.wildNear();let calming=null;
    for(const[key,L]of this.herds){for(const x of L){if(Math.hypot(x.x-P.x,x.z-P.z)>130)continue;
        // running, fighting or galloping nearby sends the whole herd off
        const hs=Hush.hides(P),d=Math.hypot(x.x-P.x,x.z-P.z),loud=!hs&&(input.sprint&&P.sp>1.2)||(this.riding&&P.sp>2.2),fight=!hs&&['l1','l2','l3','hv','draw','drawH','loose'].includes(P.act);
        if(x.state!=='flee'&&((loud&&d<16)||(fight&&d<12))){this.spook(L,P.x,P.z);break}
        if(x===w&&!this.riding&&this.list().length<HORSE_MAX)calming={x,key};else if(x.calm>0){x.calm=Math.max(0,x.calm-dt/1.4);if(x.calm===0&&x.started){x.started=false;this.spook(L,P.x,P.z);callout('It bolted. Walk up slowly, then hold E and keep still.')}}
        this.think(x,dt,W);x.sp=Math.hypot(x.vx,x.vz);x.g.root.position.set(x.x,H(x.x,x.z),x.z);x.g.root.rotation.y=x.r;horsePose(x.g,x.sp,dt,time,x.state==='graze')}}
    if(calming){const x=calming.x,still=moveVec().l<.25&&P.act==='idle';
      if(input.useHeld&&still){x.state='calm';x.started=true;x.calm=Math.min(1,x.calm+dt/(Hush.hides(P)?1.2:3.2));x.r=dampAng(x.r,Math.atan2(P.x-x.x,P.z-x.z),3,dt);if(Math.random()<dt*1.4)x.g.head.rotation.x-=.25;
        if(x.calm>=1)this.tame(x,calming.key)}
      else if(x.calm>0){x.calm=Math.max(0,x.calm-dt/1.4);if(x.calm===0&&x.started){x.started=false;this.spook(this.herds.get(calming.key),P.x,P.z);callout('It bolted. Walk up slowly, then hold E and keep still.')}}}
    this.hud()},
  // one horse's mind when nobody is riding it
  think(h,dt,W){h.t-=dt;let tx=0,tz=0,spd=0;
    if(h.state==='flee'){h.fleeT-=dt;const a=Math.atan2(h.x-h.fx,h.z-h.fz);tx=Math.sin(a);tz=Math.cos(a);spd=10.5;if(h.fleeT<=0&&!h.leaving){h.state='graze';h.t=3+Math.random()*4}}
    else if(h.state==='come'){const dx=P.x-h.x,dz=P.z-h.z,d=Math.hypot(dx,dz);h.comeT=(h.comeT||0)+dt;if(d<3.2){h.state='graze';h.t=6;h.comeT=0}else if(h.comeT>15&&d>8){const q=dryNear(P.x,P.z,8,Math.atan2(-dx,-dz));h.x=q.x;h.z=q.z;h.vx=h.vz=0;h.comeT=0}else{tx=dx/d;tz=dz/d;spd=d>20?10.5:5.5}}
    else if(h.state==='calm'){if(!h.started||Math.hypot(h.x-P.x,h.z-P.z)>3.5)h.state='graze'}
    else if(h.state==='walk'){const dx=h.wx-h.x,dz=h.wz-h.z,d=Math.hypot(dx,dz);if(d<1||h.t<=0){h.state='graze';h.t=4+Math.random()*7}else{tx=dx/d;tz=dz/d;spd=1.5}}
    else if(h.t<=0){const a=Math.random()*TAU,R=3+Math.random()*9,cx=h.hx??h.x,cz=h.hz??h.z;h.wx=cx+Math.sin(a)*R;h.wz=cz+Math.cos(a)*R;h.state='walk';h.t=8}
    // water turns a horse back
    if(spd>0&&W.h(h.x+tx*2,h.z+tz*2)<W.WATER+.25){const a0=Math.atan2(tx,tz);let ok=false;for(const da of[.6,-.6,1.2,-1.2,1.8,-1.8,2.6,-2.6]){const a=a0+da;if(W.h(h.x+Math.sin(a)*2,h.z+Math.cos(a)*2)>=W.WATER+.25){tx=Math.sin(a);tz=Math.cos(a);ok=true;break}}if(!ok)spd=0;if(h.state==='walk')h.state='graze'}
    h.vx=damp(h.vx,tx*spd,h.state==='flee'?3:4,dt);h.vz=damp(h.vz,tz*spd,h.state==='flee'?3:4,dt);h.x+=h.vx*dt;h.z+=h.vz*dt;
    if(Math.hypot(h.vx,h.vz)>.3)h.r=dampAng(h.r,Math.atan2(h.vx,h.vz),4,dt);collide(h,.55)},
  // herds live in the orchards and the desert, a few squares apart; tamed ones never come back
  stream(W){const CH=NL.CH,ci=Math.floor(P.x/CH),cj=Math.floor(P.z/CH),tamed=new Set(save.nl.tamed||[]);
    for(const[key,L]of this.herds){const[i,j]=key.split(',').map(Number);if(Math.max(Math.abs(i-ci),Math.abs(j-cj))>3){for(const h of L)this.drop(h);this.herds.delete(key)}}
    for(let j=cj-2;j<=cj+2;j++)for(let i=ci-2;i<=ci+2;i++){const key=i+','+j;if(this.herds.has(key))continue;const L=[];this.herds.set(key,L);
      const R=W.chunkRng(i,j,93),cx=i*CH+CH/2,cz=j*CH+CH/2,bio=W.biome(cx,cz);if(!(bio==='orchard'||bio==='desert')||R()>.13||Math.hypot(cx-W.spawn.x,cz-W.spawn.z)<60||W.siteAt(cx,cz,10))continue;
      const n=2+Math.floor(R()*3),coat=Math.floor(R()*COATS.length);for(let k=0;k<n;k++){const wid=`${key}#${k}`,x=cx+(R()-.5)*24,z=cz+(R()-.5)*24,c2=R()<.7?coat:Math.floor(R()*COATS.length);
        if(tamed.has(wid)||W.h(x,z)<W.WATER+.4)continue;const h=this.make({coat:c2,name:'wild horse'},x,z,true);h.wid=wid;h.hx=cx;h.hz=cz;L.push(h)}}},
  // what friends need to draw you on horseback
  out(s){if(this.riding&&this.mine)s.hr=[this.mine.rec.coat|0,1]},
  // a friend riding: their horse under them
  remote(a,hr,dt,time){if(!Array.isArray(hr)){if(a.horse){scene.remove(a.horse.root);a.horse=null}return 0}
    const ci=hr[0]|0;if(!a.horse||a.horseC!==ci){if(a.horse)scene.remove(a.horse.root);a.horse=horseRig(ci,true);a.horseC=ci;scene.add(a.horse.root)}
    a.horse.root.visible=a.rig.root.visible;a.horse.root.position.set(a.x,H(a.x,a.z),a.z);a.horse.root.rotation.y=a.r;horsePose(a.horse,(a.sp||0)*4.3,dt,time,false);return HORSE_SEAT},
  // the rider's bars: the horse's health and wind
  hud(){const el=$('horseHud');if(!el)return;const h=this.mine;if(!this.riding||!h){if(!el.classList.contains('hidden'))el.classList.add('hidden');return}el.classList.remove('hidden');
    const k=`${h.rec.name}|${Math.round(h.rec.hp)}|${Math.round(h.st)}`;if(el.dataset.k===k)return;el.dataset.k=k;
    el.innerHTML=`<b>${esc(h.rec.name)}</b><span class="hb"><i style="width:${Math.round(h.rec.hp)}%;background:#c0453a"></i></span><span class="hb"><i style="width:${Math.round(h.st)}%;background:#d8c06a"></i></span>`},
  exit(){if(this.riding)this.dismount();this.keepAt()}};
// a hitching post for the camp: two posts and a rail, with a hay bale
function dryNear(x,z,R,a){const W=NL.W;for(let k=0;k<12;k++)for(const r of[R,R*.6,R*.3,R*2,R*3]){const b=a+(k%2?1:-1)*Math.ceil(k/2)*TAU/12,px=x+Math.sin(b)*r,pz=z+Math.cos(b)*r;if(!W||W.h(px,pz)>=W.WATER+.4)return{x:px,z:pz}}return{x,z}}
function hitchPost(){const L=[part(cyl(.07,.08,1.2,6),'#5c412d',{p:[-.9,.6,0]}),part(cyl(.07,.08,1.2,6),'#5c412d',{p:[.9,.6,0]}),part(cyl(.05,.05,2,6),'#6b4a30',{p:[0,1.05,0],r:[0,0,Math.PI/2]}),
  part(box(.7,.45,.45),'#c9a45c',{p:[0,.23,.7]}),part(box(.72,.05,.47),'#a5843f',{p:[0,.47,.7]})];return propMesh(L)}
function whistleSnd(){Snd.tone?.('sine',1700,2500,.16,.05,.02);setTimeout(()=>Snd.tone?.('sine',2300,1800,.22,.05,.02),180)}
function hoofSnd(fast){Snd.tone?.('triangle',fast?160:130,90,.06,.05,.4)}
