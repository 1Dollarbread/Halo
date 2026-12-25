
/* ===================== the Northlands together =====================
   Everyone walks the same world: the session uses the host's seed (kept if the host changes).
   Each Warden runs the enemies nearest to them: a square's enemies are spawned by whichever Warden in the Northlands
   stands closest to it, and that Warden keeps running them until they are left far behind by everyone. Each Warden
   sends copies of their own enemies (about ten times a second) to the others, who draw them and send their hits back.
   Damage is sent to the Warden it lands on, whose own screen has the last word on dodges. Loot and XP are rolled
   on each Warden's own screen, so everyone near a kill is paid. */
const NL_ANIM_HURT=8,NL_ANIM_SHOOT=9,FOE_TYPES=Object.keys(FOE_DEF),NL_NEAR=120;
const NLNet={seq:0,evs:[],last:new Map(),seed:0,proxies:new Map(),arrows:[],taken:new Map(),pl:[],flip:0,auth:'',
  coop(){return Net.mode!=='solo'},
  // the world for this session: a guest uses the host's seed, a solo Warden or the host their own
  worldSeed(){if(this.coop()&&!Net.host&&this.seed)return this.seed;return Party.rec.seed},
  // the rules that world was made under (1: the front and the clock, 2: land you claim)
  worldRules(){return(this.coop()&&!Net.host&&this.seed?this.ru:Party.rec.ru)===2?2:1},
  // Wardens in the same area as this one (both north, or both in Kindlewick)
  same(a){return (a.w===1)===NLH.on},
  north(){const L=[];if(this.coop())for(const[id,a]of remotes)if(a.w===1)L.push([id,a]);return L},
  // every Warden in the Northlands that enemies may target, this one first; refreshed once a frame
  players(){const L=[];if(NLH.on&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down')L.push({id:'me',local:true,x:P.x,z:P.z,vx:P.vx,vz:P.vz,sp:P.sp,act:P.act,t:P.actT});
    for(const[id,a]of this.north())if(a.act!=='dead'&&a.act!=='down'&&a.hp>0)L.push({id,local:false,x:a.x,z:a.z,vx:a.vx||0,vz:a.vz||0,sp:a.sp||0,act:a.act,t:a.t});if(NLH.on)Comp.targets(L);return this.pl=L},
  // distance from a point to the nearest Warden in the Northlands, fallen or not (used to keep or drop enemies)
  nearest(x,z){let d=NLH.on?Math.hypot(P.x-x,P.z-z):1e9;for(const[,a]of this.north())d=Math.min(d,Math.hypot(a.x-x,a.z-z));return d},
  // may this Warden spawn a square's enemies? Only the closest Warden does, and never one someone else already has
  maySpawn(c){if(Battle.blocks(c))return false;if(!this.coop())return true;const cx=c.x0+NL.CH/2,cz=c.z0+NL.CH/2,d0=Math.hypot(P.x-cx,P.z-cz);
    for(const[id,a]of this.north()){const d=Math.hypot(a.x-cx,a.z-cz);if(d<d0-2||(Math.abs(d-d0)<=2&&id<Net.me))return false}
    for(const ks of this.taken.values())if(ks.has(c.k))return false;return true},
  // spawned by another Warden already (a square key, an order group or a Herald)
  takenBy(k){for(const ks of this.taken.values())if(ks.has(k))return true;return false},
  send(to,k,data){this.evs.push(Object.assign({q:++this.seq,to,k,at:performance.now()},data))},
  // damage to a Warden: applied here if it is ours, sent to its owner otherwise
  harm(T,d,f,A){if(T.comp){T.comp.hurt(d);return}if(T.local){takeDamage(d,f.x,f.z);if(A){if(A.burn)applyStatus('burn',A.burn);if(A.bleed)applyStatus('bleed',A.bleed);if(A.drowsy)applyStatus('drowsy',A.drowsy)}return}
    this.send(T.id,'dmg',{d:Math.round(d*10)/10,x:rnd1(f.x),z:rnd1(f.z),r:A&&A.r?rnd1(A.r+1.8):0,b:A&&A.burn||0,l:A&&A.bleed||0,w:A&&A.drowsy||0})},
  // what this Warden adds to their network state
  out(s){s.w=NLH.on?1:0;s.lv=save.level;Comp.out(s);Battle.out(s);if(Net.host&&this.coop()){if(this.worldRules()===2)s.ns2=this.worldSeed();else s.ns=this.worldSeed()}
    const now=performance.now();this.evs=this.evs.filter(e=>now-e.at<1600);if(this.evs.length)s.ev=this.evs.slice(-40).map(({at,...e})=>e);
    if(!NLH.on||!this.coop())return;const others=this.north();if(!others.length)return;
    // squares, orders and Heralds this Warden has spawned, so nobody else spawns them too
    s.sc=[...NL.ch.values()].filter(c=>c.spawned&&c.mine).map(c=>c.k).concat([...Missions.spawned.keys()],[...Heralds.spawned.keys()],[...Endgame.spawned.keys()]);
    if((this.flip=(this.flip+1)%2))return; // enemies go out every other send, about ten times a second
    const near=f=>others.some(([,a])=>Math.hypot(a.x-f.x,a.z-f.z)<NL_NEAR);
    s.nf=FOES.filter(f=>!f.remote&&near(f)).slice(0,48).map(f=>[f.id,FOE_TYPES.indexOf(f.type),rnd1(f.x),rnd1(f.z),rnd1(f.r,2),Math.max(0,Math.round(f.hp/f.max*100)),
      f.atk?(f.atk.shoot?NL_ANIM_SHOOT:f.D.atk.concat(f.D.rage||[]).indexOf(f.atk)):f.act==='hurt'?NL_ANIM_HURT:-1,rnd1(f.actT,2),(f.dead?1:0)|(f.state==='alert'?2:0)|(f.glow>.05?4:0)|(f.ward?8:0)|(f.rage?16:0)|(f.cloak?32:0)|(f.fake?64:0),Math.round(f.lvl*100),f.pl|0,KITK.indexOf(f.wt)+1,KITK.indexOf(f.sh)+1]);
    s.na=ARROWS.filter(a=>near(a)).concat(SHOTS.filter(a=>!a.stuck&&near(a))).slice(0,24).map(a=>[rnd1(a.x),rnd1(a.y),rnd1(a.z),rnd1(a.vx),rnd1(a.vy),rnd1(a.vz)])},
  // read everyone else's state
  in(peers){if(!this.coop())return;const live=new Set();
    for(const p of peers){const s=p.s;if(!s)continue;live.add(p.id);const a=remotes.get(p.id);if(a){a.w=s.w|0;a.lv=clamp(s.lv|0,0,60)}
      if(s.h===1&&!Net.host){if(s.ns2){this.seed=s.ns2;this.ru=2}else if(s.ns){this.seed=s.ns;this.ru=1}}
      if(Array.isArray(s.ev)){const last=this.last.get(p.id)||0;let mx=last;for(const e of s.ev){if(!e||e.q<=last)continue;if(e.q>mx)mx=e.q;if(e.to===Net.me||e.to==='*')this.handle(e,p.id)}this.last.set(p.id,mx)}
      const north=s.w===1&&NLH.on;Comp.in(p.id,north?s.nc:null);
      this.taken.set(p.id,new Set(north&&Array.isArray(s.sc)?s.sc:[]));
      if(north&&Array.isArray(s.nf))this.snapshot(p.id,s.nf);
      if(north&&Array.isArray(s.na))this.arrowSnap(p.id,s.na);else if(!north)this.arrowSnap(p.id,[])}
    for(const id of[...this.taken.keys()])if(!live.has(id)){this.taken.delete(id);this.arrowSnap(id,[])}Comp.drop(live);
    if(NLH.on){// two Wardens spawned the same square at once: the one with the lower id keeps it
      for(const c of NL.ch.values())if(c.spawned&&c.mine)for(const[id,ks]of this.taken)if(id<Net.me&&ks.has(c.k)){for(const f of FOES.slice())if(!f.remote&&f.chunk===c.k&&!f.dead)f.dispose();c.spawned=false;c.mine=false}
      // the same for orders and Heralds: the lower id keeps theirs, the other quietly removes its own
      for(const M of[Missions.spawned,Heralds.spawned,Endgame.spawned])for(const[k,g]of M)for(const[id,ks]of this.taken)if(id<Net.me&&ks.has(k)){for(const f of g.m)if(!f.dead)f.dispose();M.delete(k);break}}
    // copies whose owner left or stopped sending fade out
    Battle.in(peers);
    const now=performance.now();for(const[k,f]of this.proxies)if(!live.has(f.owner)||now-f.seenAt>1500){f.dispose();this.proxies.delete(k)}},
  handle(e,from){
    if(e.k==='dmg'){if(!NLH.on||P.act==='dead'||P.act==='down'||G.mode!=='play')return;
      // this screen has the last word: a roll in time, or having already stepped out of reach, is a dodge
      const rolled=P.act==='roll'&&P.actT>PA.roll.inv[0]-.12&&P.actT<PA.roll.inv[1]+.12,away=e.r&&Math.hypot(P.x-e.x,P.z-e.z)>e.r;
      if(rolled||away){G.stats.dodges++;emit(P.x,P.y+.8,P.z,{n:12,c:[2.4,1.8,1],sp:2.5,up:1,life:.5,size:.12,grav:2});return}
      takeDamage(+e.d||0,+e.x||P.x,+e.z||P.z);if(e.b)applyStatus('burn',e.b);if(e.l)applyStatus('bleed',e.l);if(e.w)applyStatus('drowsy',e.w)}
    else if(e.k==='vote'&&Net.host)Battle.takeVote(e,from);
    else if(e.k==='ham'){const f=FOES.find(f=>f.id===e.f&&!f.remote);if(f&&!f.dead&&f.D.shield){f.D=Object.assign({},f.D,{shield:0});dropShield(f.rig)}}
    else if(e.k==='gran')Gran.heard(e);
    else if(e.k==='ear')Ear.hear(+e.x||0,+e.z||0);
    else if(e.k==='blow')Wood.heard(e);
    else if(e.k==='hush')Hush.hear(+e.x||0,+e.z||0,from);
    else if(e.k==='marsh')Marsh.heard(e,from);
    else if(e.k==='works')Works.heard(e,from);
    else if(Places.heard(e,from)){}
    else if(e.k==='news')News.take(e,from);
    else if(e.k==='pact'&&Net.host&&e.a&&typeof e.a==='object'&&['ctrl','done','prog','ca','ord','herald','won','reb','res','camp'].includes(e.a.k)){const a=e.a;if(a.k==='ctrl')a.dv=clamp(+a.dv||0,-40,100);Party.act(a)}
    else if(e.k==='hit'){const f=FOES.find(f=>f.id===e.f&&!f.remote);if(f&&!f.dead){if(e.g)f.diag=Math.max(f.diag,.5);
      f.hit(clamp(+e.d||0,0,400),!!e.h,+e.x||f.x,+e.z||f.z,false,!!e.s);if(e.b)f.burn=Math.max(f.burn,3.5);if(e.l)f.bleed=Math.max(f.bleed,4)}}},
  // copies of another Warden's enemies
  snapshot(owner,list){const now=performance.now();
    for(const v of list){if(!Array.isArray(v))continue;const[fid,ti,x,z,r,hp,ai,at,fl,lv,pl,kw,ks]=v,type=FOE_TYPES[ti];if(!type||!isFinite(x)||!isFinite(z))continue;const key=owner+':'+fid;let f=this.proxies.get(key);
      if(!f){if(fl&1)continue;f=new Foe(type,x,z,null,clamp((lv|0)/100,0,3),clamp(pl|0,0,60),[kw|0,ks|0]);f.remote=true;f.owner=owner;f.fid=fid;f.r=r||0;this.proxies.set(key,f)}
      f.tx=x;f.tz=z;f.tr=r||0;f.hp=hp/100*f.max;f.seenAt=now;f.flags=fl|0;f.ward=!!(fl&8);f.cloak=!!(fl&32);f.fake=!!(fl&64);f.rage=!!(fl&16);if(f.D.herald&&!f.crown)heraldCrown(f);if(f.D.tyrant&&!f.crown)tyrantCrown(f);
      if(ai!==f.ai||Math.abs((f.actT||0)-at)>.3){f.actT=+at||0}f.ai=ai;
      if(fl&1&&!f.dead)f.netDie()}},
  arrowSnap(owner,list){let A=this.arrows.filter(a=>a.owner===owner);
    while(A.length>list.length){const a=A.pop();scene.remove(a.m);this.arrows.splice(this.arrows.indexOf(a),1)}
    list.forEach((v,i)=>{let a=A[i];if(!a){a={owner,m:new THREE.Mesh(arrowGeo(),M.flat)};scene.add(a.m);this.arrows.push(a);A.push(a)}[a.x,a.y,a.z,a.vx,a.vy,a.vz]=v})},
  update(dt){for(const a of this.arrows){a.vy-=6*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.m.position.set(a.x,a.y,a.z);a.m.lookAt(a.x+a.vx,a.y+a.vy,a.z+a.vz)}},
  // is any other Warden here to revive this one?
  ally(){for(const a of remotes.values())if(this.same(a))return true;return false},
  reset(){for(const f of this.proxies.values())f.dispose();this.proxies.clear();for(const a of this.arrows)scene.remove(a.m);this.arrows=[];this.taken.clear()}};
