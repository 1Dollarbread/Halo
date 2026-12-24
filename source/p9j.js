
/* ===================== companions =====================
   Villagers who fight beside you in the Northlands: a hunter with a bow, a smith with a hammer, a nurse who patches
   you up. Brann the hunter waits at the Warden Camp from the start; every village saved from the flames offers one
   more. Up to three follow you. They take on whatever is nearest you, the enemies treat them as Wardens, and when one
   falls they are carried back to the camp and return a minute later. They grow a little with every kill.
   In co-op each Warden's companions are run on their own screen and drawn on everyone else's. */
const COMP_KIND={hunter:{n:'hunter',hp:90,wpn:'bow',dmg:10,reach:13,cd:1.8,top:'#5d6b3f',bot:'#4b3a2a'},
  smith:{n:'smith',hp:170,wpn:'mace',dmg:15,reach:2.4,cd:1.5,top:'#7a3b34',bot:'#3b2c20'},
  nurse:{n:'nurse',hp:85,wpn:'dagger',dmg:7,reach:2.1,cd:1.3,heal:true,top:'#e8e0cc',bot:'#3f5a6b'}};
const COMP_KINDS=Object.keys(COMP_KIND),COMP_NAMES=['Edda','Tobin','Maud','Osric','Hild','Wren','Garth','Ysolde','Pell','Corin','Agnes','Rook'],COMP_MAX=3;
function compLook(k,seed){const K=COMP_KIND[k],hair=['#3a2a1e','#8a5a32','#cfc8bd','#1c1a1c','#b0632e'][seed%5];return{race:0,hair,eyew:'none',beard:k==='smith'&&seed%2?'full':'none',extra:'none',scale:k==='smith'?1.08:.97,top:K.top,bot:K.bot}}
function bowMesh(){return propMesh([part(box(.04,.5,.04),'#6b4b33',{p:[0,.24,.08],r:[.35,0,0]}),part(box(.04,.5,.04),'#6b4b33',{p:[0,-.24,.08],r:[-.35,0,0]}),part(box(.01,.94,.01),'#e8e0cc',{p:[0,0,-.02]})])}
class Mate{
  constructor(rec,x,z,remote){this.rec=rec;this.K=COMP_KIND[rec.kind];this.x=x;this.z=z;this.r=0;this.y=H(x,z);this.vx=this.vz=0;this.sp=0;this.act='idle';this.actT=0;this.cd=0;this.healCd=4;this.down=0;this.flash=0;this.remote=!!remote;
    const lvl=rec.lvl|0;this.max=Math.round(this.K.hp*(1+lvl*.08)*foeDmg(save.level)/foeDmg(1));this.hp=this.max;
    this.rig=buildPill(compLook(rec.kind,rec.seed|0));const w=this.K.wpn==='bow'?bowMesh():wpnMesh(this.K.wpn);this.rig.R.hand.add(w);this.rig.weapon=w;this.rig.root.position.set(x,this.y,z);scene.add(this.rig.root)}
  get id(){return'c'+this.rec.id}
  dispose(){if(this.gone)return;this.gone=true;disposePill(this.rig)}
  hurt(d){if(this.down||this.remote)return;this.hp-=d;this.flash=.15;emit(this.x,this.y+1,this.z,{n:6,c:[1.6,1.5,1.4],sp:2,up:1,life:.4,size:.1,grav:6});
    if(this.hp<=0){this.down=60;this.rig.root.visible=false;callout(`${this.rec.name} is carried back to the camp. Back in a minute.`)}}
  // the enemy nearest to you (or to this companion) that is worth fighting
  foe(){let b=null,bd=1e9;for(const f of FOES){if(f.dead||f.gone)continue;const dp=Math.hypot(f.x-P.x,f.z-P.z),dm=Math.hypot(f.x-this.x,f.z-this.z);if(dp>16&&dm>9)continue;const d=dm+dp*.5;if(d<bd){bd=d;b=f}}return b}
  strike(f){const k=1+(this.rec.lvl|0)*.08,dmg=this.K.dmg*k*foeHp(save.level)/foeHp(1)*(.9+Math.random()*.2);
    if(f.remote)NLNet.send(f.owner,'hit',{f:f.fid,d:Math.round(dmg*10)/10,h:0,x:rnd1(this.x),z:rnd1(this.z),s:0,g:0,b:0,l:0});else f.hit(dmg,false,this.x,this.z,false);
    popNum(f.x,f.y+1.9*(f.D.scale||1),f.z,Math.round(dmg),'');if(f.dead&&!f.remote)this.kill()}
  kill(){const r=this.rec;r.kills=(r.kills|0)+1;if(r.kills%5===0&&(r.lvl|0)<10){r.lvl=(r.lvl|0)+1;this.max=Math.round(this.K.hp*(1+r.lvl*.08)*foeDmg(save.level)/foeDmg(1));this.hp=this.max;toast(`${r.name} grows stronger (level ${r.lvl+1}).`)}persist()}
  update(dt,time,i){if(this.down>0){this.down-=dt;if(this.down<=0){this.hp=this.max;const a=P.r+Math.PI+(i-1)*.6;this.x=P.x+Math.sin(a)*3;this.z=P.z+Math.cos(a)*3;this.rig.root.visible=true;toast(`${this.rec.name} is back.`)}return}
    this.actT+=dt;if(this.cd>0)this.cd-=dt;if(this.flash>0)this.flash-=dt;if(this.healCd>0)this.healCd-=dt;let tx=0,tz=0,face=null;const spd=4.4;
    // the nurse keeps you on your feet
    if(this.K.heal&&this.healCd<=0&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down'&&P.hp<stats().hp*.55&&Math.hypot(P.x-this.x,P.z-this.z)<10){const add=Math.round(stats().hp*.35);P.hp=Math.min(stats().hp,P.hp+add);this.healCd=14;
      emit(P.x,P.y+1,P.z,{n:24,c:[.6,2.4,1.4],sp:1.6,up:1.6,life:.9,size:.14,grav:.5});popNum(P.x,P.y+2.2,P.z,'+'+add,'teal');Snd.cure();this.act='diag';this.actT=0}
    if(this.act==='diag'&&this.actT>.9)this.act='idle';
    if(this.atk){const D=PA[this.atk];if(!this.hit&&this.actT>=(D?D.win:.3)){this.hit=true;const f=this.tgt;if(f&&!f.dead&&!f.gone&&Math.hypot(f.x-this.x,f.z-this.z)<this.K.reach+1.5){if(this.K.wpn==='bow')shoot(this,f);else this.strike(f)}}if(this.actT>=(D?D.dur:.7)){this.atk=null;this.act='idle'}}
    // big battles are for real Wardens: companions wait at the rally point
    const field=Battle.onField(),rp=field&&Battle.rally(),f=field?null:this.foe();
    if(f){const dx=f.x-this.x,dz=f.z-this.z,d=Math.hypot(dx,dz)||1;face=Math.atan2(dx,dz);
      if(d>this.K.reach*.9){tx=dx/d*spd;tz=dz/d*spd}else if(this.K.wpn==='bow'&&d<5){tx=-dx/d*spd*.6;tz=-dz/d*spd*.6}
      if(!this.atk&&this.cd<=0&&d<=this.K.reach){this.atk='l1';this.act='l1';this.actT=0;this.hit=false;this.tgt=f;this.cd=this.K.cd*(.85+Math.random()*.3)}}
    else{// follow a little behind you, each at their own place
      const a=P.r+Math.PI+(i-1)*.55,gx=rp?rp.x+(i-1)*2:P.x+Math.sin(a)*2.8,gz=rp?rp.z+3:P.z+Math.cos(a)*2.8,ex=gx-this.x,ez=gz-this.z,el=Math.hypot(ex,ez);
      if(el>45&&!rp){this.x=gx;this.z=gz}else if(el>.8){const s=Math.min(spd*(el>8?1.3:1),el*2.5);tx=ex/el*s;tz=ez/el*s;face=Math.atan2(ex,ez)}else face=P.r}
    for(const m of Comp.live)if(m!==this&&!m.down){const ox=this.x-m.x,oz=this.z-m.z,od=Math.hypot(ox,oz);if(od<1&&od>1e-3){tx+=ox/od*2;tz+=oz/od*2}}
    this.vx=damp(this.vx,tx,9,dt);this.vz=damp(this.vz,tz,9,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;NL.collide(this,.4);this.y=H(this.x,this.z);this.sp=Math.hypot(this.vx,this.vz)/4.3;
    if(face!=null)this.r=dampAng(this.r,face,10,dt);this.pose(dt,time)}
  pose(dt,time){const g=this.rig;g.root.position.set(this.x,this.y,this.z);g.root.rotation.y=this.r;posePlayer(g,{a:this.act,t:this.actT,sp:this.sp},dt,time)}}
// an arrow from a hunter: flies for a moment, then lands
function shoot(m,f){const a=new THREE.Mesh(arrowGeo(),M.flat),y0=m.y+1.3,t0=performance.now(),x0=m.x,z0=m.z,dur=Math.min(.45,Math.hypot(f.x-x0,f.z-z0)/30);scene.add(a);Snd.whoosh();
  Comp.shots.push({a,f,m,x0,z0,y0,t0,dur})}
const Comp={live:[],offers:new Map(),shots:[],proxies:new Map(),
  roster(){if(!Array.isArray(save.nl.comps))save.nl.comps=[];if(!Array.isArray(save.nl.recruited))save.nl.recruited=[];return save.nl.comps},
  enter(){this.exit();this.roster().forEach((r,i)=>{const a=P.r+Math.PI+(i-1)*.6;this.live.push(new Mate(r,P.x+Math.sin(a)*3,P.z+Math.cos(a)*3))})},
  exit(){for(const m of this.live)m.dispose();this.live=[];for(const o of this.offers.values())o.mate.dispose();this.offers.clear();for(const s of this.shots)scene.remove(s.a);this.shots=[];for(const p of this.proxies.values())p.dispose();this.proxies.clear()},
  // villagers offering to join: Brann at the camp, and one in every saved village
  wanted(){const W=NL.W,L=[],rec=this.roster(),got=save.nl.recruited;if(!W)return L;const hm=W.sites.find(s=>s.k==='home');
    if(hm&&!got.includes('camp'))L.push({key:'camp',kind:'hunter',name:'Brann',seed:3,x:hm.x-9,z:hm.z+7});
    for(const s of W.sites)if(s.k==='village'&&Burn.state(s)==='saved'&&!got.includes('v'+s.id)){const h=Math.floor(NLGen.hash(s.id,1,W.seed,33)*1e6);L.push({key:'v'+s.id,kind:COMP_KINDS[h%3],name:COMP_NAMES[h%COMP_NAMES.length],seed:h%97,x:s.x+2.5,z:s.z-3})}
    return L.filter(o=>Math.hypot(o.x-P.x,o.z-P.z)<90&&!rec.some(r=>r.from===o.key))},
  prompt(K){for(const o of this.offers.values())if(Math.hypot(o.x-P.x,o.z-P.z)<2.4)return{t:`<kbd>${K}</kbd>Recruit ${esc(o.name)}, a ${COMP_KIND[o.kind].n}`,fn:()=>this.recruit(o)};return null},
  recruit(o){const R=this.roster();if(R.length>=COMP_MAX){callout(`Your band is full (${COMP_MAX}).`);return}const rec={id:Date.now().toString(36)+R.length,kind:o.kind,name:o.name,seed:o.seed,lvl:0,kills:0,from:o.key};R.push(rec);save.nl.recruited.push(o.key);persist();
    o.mate.dispose();this.offers.delete(o.key);const m=new Mate(rec,o.x,o.z);this.live.push(m);Party.note(`recruited ${o.name} the ${COMP_KIND[o.kind].n}`);callout(`${o.name} the ${COMP_KIND[o.kind].n} joins you.`);Snd.bell()},
  // targets for enemies: companions count as Wardens
  targets(L){for(const m of this.live)if(!m.down)L.push({id:m.id,comp:m,local:false,x:m.x,z:m.z,vx:m.vx,vz:m.vz,sp:m.sp,act:m.act,t:m.actT})},
  update(dt,time){if(!NLH.on)return;this.live.forEach((m,i)=>m.update(dt,time,i));
    for(let i=this.shots.length-1;i>=0;i--){const s=this.shots[i],k=(performance.now()-s.t0)/1000/s.dur,f=s.f;if(k>=1||f.gone){scene.remove(s.a);this.shots.splice(i,1);if(!f.dead&&!f.gone)s.m.strike(f);continue}
      const x=lerp(s.x0,f.x,k),z=lerp(s.z0,f.z,k),y=lerp(s.y0,f.y+1.1,k)+Math.sin(k*Math.PI)*.8;s.a.position.set(x,y,z);s.a.lookAt(f.x,f.y+1.1,f.z)}
    // offers appear when you come near and go when you leave
    const want=this.wanted(),keys=new Set(want.map(o=>o.key));for(const[k,o]of this.offers)if(!keys.has(k)){o.mate.dispose();this.offers.delete(k)}
    for(const o of want)if(!this.offers.has(o.key)){o.mate=new Mate({kind:o.kind,seed:o.seed,name:o.name},o.x,o.z);o.mate.r=face(o.x,o.z,P.x,P.z);this.offers.set(o.key,o)}
    for(const o of this.offers.values()){o.mate.r=dampAng(o.mate.r,Math.atan2(P.x-o.x,P.z-o.z),3,dt);o.mate.act='idle';o.mate.pose(dt,time)}
    for(const p of this.proxies.values()){p.x=damp(p.x,p.tx,10,dt);p.z=damp(p.z,p.tz,10,dt);p.r=dampAng(p.r,p.tr,12,dt);p.y=H(p.x,p.z);p.actT+=dt;p.pose(dt,time)}},
  // co-op: our companions go out with our state, friends' come in and are drawn here
  out(s){if(NLH.on&&this.live.length)s.nc=this.live.filter(m=>!m.down).map(m=>[m.rec.id,COMP_KINDS.indexOf(m.rec.kind),rnd1(m.x),rnd1(m.z),rnd1(m.r,2),m.act==='l1'?1:0,rnd1(m.actT,2),(m.rec.seed|0)])},
  in(owner,list){const seen=new Set();if(NLH.on&&Array.isArray(list))for(const v of list){if(!Array.isArray(v))continue;const[id,ki,x,z,r,a,t,sd]=v,kind=COMP_KINDS[ki];if(!kind||!isFinite(x)||!isFinite(z))continue;const k=owner+':'+id;seen.add(k);let p=this.proxies.get(k);
      if(!p){p=new Mate({kind,seed:sd|0,name:''},x,z,true);this.proxies.set(k,p)}p.tx=x;p.tz=z;p.tr=r||0;const act=a?'l1':'idle';if(act!==p.act){p.act=act;p.actT=+t||0}}
    for(const[k,p]of this.proxies)if(k.startsWith(owner+':')&&!seen.has(k)){p.dispose();this.proxies.delete(k)}},
  drop(live){for(const[k,p]of this.proxies)if(!live.has(k.split(':')[0])){p.dispose();this.proxies.delete(k)}}};
