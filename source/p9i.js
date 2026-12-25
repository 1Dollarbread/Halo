
/* ===================== the territory war =====================
   Control: every territory has a bar from 0 (G.P.T.'s) to 100 (the Wardens'). The world generator sets where it
   starts (100 behind the front, 50 contested, 0 beyond); after that the party's record holds any changes, each
   stamped with the clock time it happened so two Wardens' copies always agree on the latest. Full bar = the party's
   land, empty = G.P.T.'s, anything between is contested. Every system that asks who owns a place (spawns, burning,
   the map, banners) reads it live, so the front moves everywhere at once.
   Orders: hunts and spy ops come in over time on the party clock and stay until done, the same for
   the whole party (big battles still change with each 2-hour block of the clock).
   Counterattacks: G.P.T. marches on a piece of the party's front, more often as the clock runs. Beat the attack in
   time and the land holds; if nobody does, the bar drops by 40.
   Spy ops move the front one step: contested land becomes the party's, G.P.T.'s land becomes contested.
   Liberation: any village G.P.T. holds (contested or his own land) can be freed, no order needed. Walk into it and
   his horde comes in three waves (soldiers, then beasts and a sleepwalker, then a captain's squad with a cyclops; deeper
   in his land, tougher). Beat all three, then raise the Wardens' flag by the well: the village's land is the party's,
   and G.P.T.'s land around it becomes contested. The flag stays up while the land is ours; land lost to a
   counterattack can be liberated again. Whoever starts or finishes an order, the whole party hears about it. */
const CTRL_START={party:100,contested:50,gpt:0},ORDER_EPOCH=2,CA_WARN=.25,CA_LEN=.5,ORD_FIRST=6,ORD_CAP=15,LIB_WAVES=3,LIB_FLAG=4,LIB_R=34,SPY_PUSH=50,FLAG_LOW=.9,FLAG_HIGH=3.9,FLAG_T=2.5;
const Ctrl={
  // who holds a territory right now
  value(t){const e=(Party.cur().ctrl||{})[t.id];return e?e[0]:CTRL_START[t.gen]},
  owner(t){if(Party.cur().won!=null)return'party';const v=this.value(t);return v>=100?'party':v<=0?'gpt':'contested'},
  since(t){const e=(Party.cur().ctrl||{})[t.id];return e?e[1]:0},
  // make every territory's owner live: t.owner reads the control bar from now on, t.gen keeps the generator's start
  install(W){if(W._ctrl)return;W._ctrl=1;for(const t of W.terr){t.gen=t.owner;Object.defineProperty(t,'owner',{get(){return Ctrl.owner(this)},configurable:true})}
    // which territories touch, sampled on a grid (used for the front: spy targets and counterattacks)
    const N=140,id=new Int16Array(N*N),nb=W.terr.map(()=>new Set());for(let j=0;j<N;j++)for(let i=0;i<N;i++)id[j*N+i]=W.terrAt(W.X0+(i+.5)/N*(W.X1-W.X0),W.Z0+(j+.5)/N*(W.Z1-W.Z0)).id;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=id[j*N+i];if(i+1<N&&id[j*N+i+1]!==a){nb[a].add(id[j*N+i+1]);nb[id[j*N+i+1]].add(a)}if(j+1<N&&id[(j+1)*N+i]!==a){nb[a].add(id[(j+1)*N+i]);nb[id[(j+1)*N+i]].add(a)}}W.nb=nb},
  // territories on the front: not the party's, but touching the party's land (and the reverse)
  enemyFront(W){return W.terr.filter(t=>t.owner!=='party'&&[...W.nb[t.id]].some(n=>W.terr[n].owner==='party'))},
  ourFront(W){return W.terr.filter(t=>t.owner==='party'&&[...W.nb[t.id]].some(n=>W.terr[n].owner!=='party'))},
  // a change to the bar, for the party whose war this is (a guest's goes to the host)
  push(t,dv,why){Party.act({k:'ctrl',tid:t.id,dv,why})},
  sig(){const c=Party.cur().ctrl||{};let s=Party.cur().won!=null?'won;':'';for(const k in c)s+=k+':'+c[k][0]+',';return s}};

/* ---------- orders ---------- */
const Missions={track:null,spawned:new Map(),props:new Map(),cache:null,cacheKey:'',chkT:0,caSeen:new Set(),
  epoch(){return Math.floor(Burn.hours()/ORDER_EPOCH)},
  done(id){return(Party.cur().done||[]).includes(id)},
  phase(id){return((Party.cur().prog||{})[id])|0},
  // a free spot near (x,z): on dry land and clear of buildings
  spot(W,x,z,R,r){[x,z]=W.clear(x,z);for(let k=0;k<30;k++){const a=R()*TAU,d=r*(.3+R()*.7),px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;if(W.h(px,pz)>W.WATER+.4&&!W.siteAt(px,pz,6)&&W.giantD(px,pz)>(W.giant?W.giant.R*.85:0)&&px>W.X0+80&&px<W.X1-80&&pz<-60&&pz>W.Z0+80)return{x:Math.round(px),z:Math.round(pz)}}return{x:Math.round(x),z:Math.round(z)}},
  // the orders on the board right now. A village under attack is always at the top, with its countdown.
  // Hunts and spy ops arrive one at a time on the party clock and
  // stay until they are done; each one's kind and place is fixed in the party's record when it arrives (ord), and the
  // rest is worked out from the seed, so every Warden in the party sees the same board. The special orders (the
  // spire or the Last Stand, big battles, counterattacks and, after the war, rebuilding) come on top.
  list(){const W=NL.W;if(!W)return[];const c=Party.cur(),E=this.epoch(),key=W.ru+':'+W.seed+':'+E+':'+Ctrl.sig()+':'+(c.done||[]).length+':'+Math.floor(Burn.hours()*20)+':'+(c.reb||[]).length+':'+(c.won!=null)+':'+JSON.stringify(c.prog||{})+JSON.stringify(c.ca||{})+':'+HERALD_KEYS.filter(k=>Heralds.dead(k)).length+':'+Object.keys(c.ord||{}).length+':'+Burn.ver;if(this.cacheKey===key)return this.cache;
    const out=[],won=Endgame.won();
    if(won){// after the war: the villages to raise again (and any hunts still open)
      for(const r of Endgame.ruins())if(r.done<r.n)out.push({id:'reb-'+r.s.id,k:'rebuild',x:r.s.x,z:r.s.z,title:`Raise ${r.s.name} again (${r.done} of ${r.n} houses)`,who:'Anyone'})}
    else{const sp=W.spire;out.push(Endgame.lastStand()?{id:'laststand-'+Endgame.lsTry(),k:'stand',x:Endgame.camp().x,z:Endgame.camp().z-30,title:`The Last Stand (wave ${Math.min(LS_WAVES,Endgame.lsWave())+1})`,who:'Every Warden'}
      :{id:'tyrant',k:'tyrant',x:sp.x,z:sp.z+48,title:'Strike at the spire',who:Endgame.heraldsAlive()?`${Endgame.heraldsAlive()} Heralds still lend him strength`:'He stands alone'});
      const bo=Battle.order(W,E,NLGen.rng(Math.floor(NLGen.hash(E,7,W.seed,404)*4294967296)));if(bo)out.push(bo);
      if(W.ru===2)out.unshift(...Story.orders());const ca=W.ru===2?Raid.order():this.attack();if(ca)out.unshift(ca);
      for(const s of Burn.burningNow())out.unshift({id:'fire-'+s.id,k:'fire',site:s.id,x:s.x,z:s.z,title:`Save ${s.name}`,who:'Anyone nearby'});
      // every village G.P.T. holds can be liberated (again, if a counterattack took it back: each time is a new order)
      const freed={};for(const d of c.done||[])if(d.startsWith('lib-')){const sid=d.split('-')[1];freed[sid]=(freed[sid]|0)+1}
      for(const s of W.sites){if((s.k!=='village'&&s.k!=='town')||Burn.state(s)==='burning')continue;const t=W.terrAt(s.x,s.z),o=t.owner;if(o==='party')continue;const big=s.k==='town',waves=big?(o==='gpt'?5:4):LIB_WAVES;
        out.push({id:`lib-${s.id}-${freed[s.id]|0}`,k:'lib',site:s.id,t:t.id,x:s.x,z:s.z,big,waves,r:big?68:LIB_R,lvl:W.north(s.z)+(o==='gpt'?.25:.15),title:`Liberate ${s.name}`,who:big?`Anyone (a town: ${waves} waves, then the flag)`:'Anyone (three waves, then the flag)'})}}
    for(const m of this.recorded(W))if(!this.done(m.id)&&this.valid(W,m)&&(!won||m.k==='hunt'))out.push(m);
    this.cacheKey=key;return this.cache=out.filter(m=>!this.done(m.id))},
  // every order that has arrived, newest first (built once each: where it stands comes from the seed)
  recorded(W){const c=Party.cur(),o=c.ord||{};if(this._bw!==W){this._bw=W;this.built=new Map()}
    const L=[];for(const k of Object.keys(o).map(Number).sort((a,b)=>b-a)){const src=String(o[k]);let m=this.built.get(k);if(!m||m._src!==src){m=this.build(W,k,o[k]);if(!m)continue;m._src=src;this.built.set(k,m)}L.push(m)}return L},
  build(W,i,e){const[kc,tid]=e,R=NLGen.rng(Math.floor(NLGen.hash(i,11,W.seed,505)*4294967296)),lvl=z=>W.north(z),id='o-'+i;
    if(kc===0){const t=W.terr[tid];if(!t)return null;const s=this.spot(W,t.x,t.z,R,this.reach(W,t,90)),beast=R()<.6?'wolf':R()<.6?'boar':'bandit';
      return{id,ord:i,k:'hunt',t:t.id,beast,n:beast==='boar'?1:3+Math.floor(R()*2),x:s.x,z:s.z,lvl:lvl(s.z)+(beast==='boar'?.4:.1),
        title:beast==='wolf'?`Wolves at ${t.name}`:beast==='boar'?`A great boar near ${t.name}`:`Bandits on the road at ${t.name}`,who:'1 Warden'}}
    if(kc===1){const s=W.sites.find(q=>q.id===tid&&q.k==='village');if(!s)return null;const p=this.spot(W,s.x+18,s.z+18,R,14);
      return{id,ord:i,k:'aid',site:s.id,x:p.x,z:p.z,lvl:lvl(s.z)+.1,title:`Distress call from ${s.name}`,who:'1 or 2 Wardens'}}
    if(kc===2){const t=W.terr[tid];if(!t)return null;const camp=W.sites.find(s=>W.terrAt(s.x,s.z)===t&&['camp','watchpost','depot','ruin'].includes(s.k)),a=camp?{x:camp.x+1.6,z:camp.z+.4}:this.spot(W,t.x,t.z,R,this.reach(W,t,70)),b=this.spot(W,t.x,t.z,R,this.reach(W,t,110));
      return{id,ord:i,k:'spy',t:t.id,x:a.x,z:a.z,sx:b.x,sz:b.z,lvl:lvl(t.z)+.2,title:`Spy op: ${t.name}`,who:'2 to 4 (companions fill seats)'}}
    return null},
  // how far from the middle of a piece of land to look for a spot (a town fills a lot of it)
  reach(W,t,d){const s=W.sites[t.site];return s&&s.k==='town'?190:W.ru===2?d+40:d},
  // can this order still be done? (a hunt on land G.P.T. took, a village already burning, a spy op on land we hold: no)
  valid(W,m){if(W.ru===2)return m.k==='hunt'||(m.k==='spy'&&W.terr[m.t].owner==='gpt');if(m.k==='hunt')return W.terr[m.t].owner!=='gpt';if(m.k==='spy')return W.terr[m.t].owner!=='party';
    if(m.k==='aid')return false;// distress calls became the village attacks themselves
    return true},
  // the keeper of the clock brings in new orders: the first few at once, then one every few minutes of play while
  // the board has room; when it is full, the next one comes a little while after a place opens up
  arrive(W){const c=Party.cur();if(!c.ord)c.ord={};
    for(const m of this.recorded(W))if(!this.done(m.id)&&!this.valid(W,m))Party.act({k:'done',id:m.id});
    for(let guard=0;guard<8;guard++){const now=c.clock,keys=Object.keys(c.ord).map(Number),n=keys.length?Math.max(...keys)+1:0;
      if(this.list().filter(m=>m.k!=='lib').length>=ORD_CAP){this._wait=true;return}
      if(this._wait){this._wait=false;this._after=now+120+180*NLGen.hash(n,19,W.seed,3)}
      let due=n<ORD_FIRST?0:(c.ord[n-1]?c.ord[n-1][2]:now)+300+600*NLGen.hash(n,17,W.seed,3);if(this._after!=null)due=Math.max(due,this._after);
      if(now<due)return;const o=this.choose(W,n);if(!o)return;this._after=null;Party.act({k:'ord',i:n,o:[o[0],o[1],Math.floor(now)]})}},
  // what the new order is: the first few are two of each kind, after that a weighted draw (only hunts after the war)
  choose(W,n){const open=this.recorded(W).filter(m=>!this.done(m.id)),has=(k,f)=>open.some(m=>m.k===k&&f(m)),h=NLGen.hash(n,13,W.seed,6),won=Endgame.won();
    if(W.ru===2){// hunts: on your land and the land beside it. Spy ops: wherever he still has a firm hold beside your land
      const by=t=>t.z<-140&&(t.owner==='party'||[...W.nb[t.id]].some(i=>W.terr[i].owner==='party')),H=W.terr.filter(t=>by(t)&&W.sites[t.site].k!=='spire'&&!has('hunt',m=>m.t===t.id)).map(t=>t.id),
        S=won?[]:W.terr.filter(t=>by(t)&&t.owner==='gpt'&&['village','town'].includes(W.sites[t.site].k)&&!has('spy',m=>m.t===t.id)).map(t=>t.id),C2=[H,[],S],f=n<ORD_FIRST?[0,2,0,2,0,0][n]:NLGen.hash(n,23,W.seed,6)<.6?0:2;
      for(const k of[f,0,2])if(C2[k].length)return[k,C2[k][Math.floor(h*C2[k].length)]];return null}
    const C=[W.terr.filter(t=>t.owner!=='gpt'&&t.z<-140&&!has('hunt',m=>m.t===t.id)).map(t=>t.id),
      [],
      won?[]:Ctrl.enemyFront(W).filter(t=>!has('spy',m=>m.t===t.id)).map(t=>t.id)];
    const first=n<ORD_FIRST?[0,2,0,2,0,0][n]:NLGen.hash(n,23,W.seed,6)<.6?0:2;
    for(const k of[first,0,1,2])if(C[k].length)return[k,C[k][Math.floor(h*C[k].length)]];return null},
  // ----- counterattacks: start hours from the clock, quicker as it runs -----
  starts(){if(this._st)return this._st;const L=[];for(let t=3;t<50;t+=Math.max(1.2,4-t*.06))L.push(+t.toFixed(3));return this._st=L},
  // the counterattack happening now (or about to), with its target fixed in the party's record the first time it is seen
  attack(){if(rules2()||Endgame.won()||Endgame.lastStand())return null;const W=NL.W,h=Burn.hours(),i=this.starts().findIndex(s=>h>=s-CA_WARN&&h<s+CA_LEN);if(i<0)return null;const id='ca-'+i,c=Party.cur();
    let tid=(c.ca||{})[i];if(tid==null){const fr=Ctrl.ourFront(W).sort((a,b)=>a.z-b.z);if(!fr.length)return null;const t=fr[Math.floor(NLGen.hash(i,3,W.seed,9)*Math.min(3,fr.length))];tid=t.id;Party.act({k:'ca',i,tid})}
    const t=W.terr[tid],s0=this.starts()[i],site=W.sites[t.site],p=site?{x:site.x+8,z:site.z+8}  :(([x,z])=>({x,z}))(W.clear(t.x,t.z));
    return{id,k:'defend',i,t:tid,x:p.x,z:p.z,lvl:W.north(t.z)+.25,start:s0,title:`Defend ${t.name}`,who:'Anyone',warn:h<s0}},
  // ----- each second: spawn what an order needs near this Warden, resolve counterattacks, keep the HUD current -----
  update(){const now=performance.now();if(now-this.chkT<1000)return;this.chkT=now;const W=NL.W||(Party.on&&(Net.mode==='solo'||Net.host)?NL.world():null);if(!W)return;const L=this.list();
    const ca=L.find(m=>m.k==='defend');if(ca&&!this.caSeen.has(ca.id)&&G.mode==='play'){this.caSeen.add(ca.id);callout(ca.warn?`G.P.T. marches on ${W.terr[ca.t].name}. The attack lands in ${Math.ceil((ca.start-Burn.hours())*60)} minutes.`:`G.P.T. is attacking ${W.terr[ca.t].name}!`)}
    // an attack nobody beat in time: the keeper of the clock marks the loss once (its id makes it count once anywhere)
    const h=Burn.hours();Raid.update();if(!rules2()&&(Net.mode==='solo'||Net.host))this.starts().forEach((s,i)=>{const id='ca-'+i,c=Party.cur();if(h>=s+CA_LEN&&h<s+CA_LEN+3&&!this.done(id)&&(c.ca||{})[i]!=null){const t=W.terr[c.ca[i]];
      Party.act({k:'done',id});if(t.owner==='party'||Ctrl.value(t)>0){Ctrl.push(t,Heralds.dead('certainty')?-25:-40);Party.note(`took back ground at ${t.name}`,{id:'lost-'+i,who:'G.P.T.'});if(G.mode==='play')toast(`G.P.T. took back ground at ${t.name}.`)}}});
    if((Net.mode==='solo'||Net.host)&&Party.on&&!Endgame.won())this.arrive(W);
    this.news(W);this.libWatch(W,this.list());
    if(NLH.on)this.near3=new Set(this.list().filter(q=>q.k==='lib').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,3).map(q=>q.id));
    if(NLH.on){Posts.need(W);for(const m of this.list())this.need(m,W)}
    // an order's enemies that wandered off or were left behind are taken away; when you come back the survivors
    // return (the ones you killed stay dead), so a half-finished fight can always be finished
    for(const[k,g]of this.spawned)if(g.m.every(f=>f.dead||f.gone)&&g.m.some(f=>!f.dead)){const alive=g.m.filter(f=>!f.dead);if(alive.length<g.m.length)this.left.set(k,alive.map(f=>({t:f.type,lv:f.lvl,mx:f.max,o:!!f.officer,l:g.lead===f})));this.spawned.delete(k)}
    for(const[k,o]of this.props)if(this.done(o.mid)||this.phase(o.mid)>0||Math.hypot(o.x-P.x,o.z-P.z)>220){scene.remove(o.m);this.props.delete(k)}
    this.hud()},
  // spawn an order's enemies when this Warden is the nearest one to them (as with the land's own enemies)
  near(x,z,r){if(!NLH.on||Math.hypot(P.x-x,P.z-z)>r)return false;const d0=Math.hypot(P.x-x,P.z-z);for(const[id,a]of NLNet.north())if(Math.hypot(a.x-x,a.z-z)<d0-2||(Math.abs(Math.hypot(a.x-x,a.z-z)-d0)<=2&&id<Net.me))return false;return true},
  need(m,W){const R=W.chunkRng(m.x|0,m.z|0,55),grp=(role,fn,x,z)=>{const k=m.id+':'+role;if(this.spawned.has(k)||NLNet.takenBy(k))return;const sv=this.left.get(k),g=sv?this.survivors(sv,x,z,R):fn();this.left.delete(k);g.mission=m.id;g.role=role;g.id=k;for(const f of g.m)f.group=g;this.spawned.set(k,g)};
    if(m.k==='hunt'&&this.near(m.x,m.z,140))grp('prey',()=>{if(!this.told.has(m.id)){this.told.add(m.id);News.send(`is on the hunt: ${m.title}`,0,true)}return spawnPack(m.beast,m.x,m.z,m.lvl,m.n,R)},m.x,m.z);
    if(m.k==='aid'&&this.near(m.x,m.z,140))grp('raid',()=>spawnSquad(m.x,m.z,m.lvl,R,4),m.x,m.z);
    if(m.k==='defend'&&!m.warn&&this.near(m.x,m.z,150)){const weak=Heralds.dead('certainty')?1:0;grp('wave1',()=>spawnSquad(m.x,m.z,m.lvl,R,5-weak),m.x,m.z);if(this.cleared(m.id+':wave1'))grp('wave2',()=>{const q=spawnSquad(m.x+10,m.z-8,m.lvl+.15,R,6-weak);return q},m.x+10,m.z-8)}
    if(m.k==='raid')Raid.need(m,W,grp);
    if(m.k==='lib'){const ph=this.phase(m.id);
      // walking into the village starts it
      // (already standing in it when it becomes contested, e.g. just after beating a torch crew: a 15-second warning first)
      if(ph===0&&NLH.on&&!this.libGo.has(m.id)){const inside=Math.hypot(P.x-m.x,P.z-m.z)<m.r,now=performance.now();let st=this.libIn.get(m.id);if(!st||now-st.seen>2500)this.libIn.set(m.id,st={out:!inside,t:0});st.seen=now;
        const go=()=>{this.libGo.add(m.id);Party.act({k:'prog',id:m.id,ph:1});this.cacheKey='';News.send(`is liberating ${W.sites.find(q=>q.id===m.site).name}. Come and help!`,0,true)};
        if(!inside){st.out=true;st.t=0}else if(st.out)go();else if(!st.t){st.t=now;callout(W.ru===2?`Stay in ${W.sites[m.site].name} and the fight to free it starts in 15 seconds.`:`G.P.T. is sending a horde to take ${W.sites.find(q=>q.id===m.site).name}. It comes in 15 seconds.`)}else if(now-st.t>15000)go()}
      else if(townFight(m)){if(ph&&ph<=m.waves)townFight(m).need(m,W,grp,ph)}
      else if(m.big&&ph<=m.waves&&this.near(m.x,m.z,190)){const p=townWave(W,m,ph),Rw=W.chunkRng((m.x|0)+ph*13,m.z|0,57+ph);grp('wave'+ph,()=>this.siege(m,ph,p,Rw),p.x,p.z)}
      else if(!m.big&&ph<=LIB_WAVES&&this.near(m.x,m.z,170)){const a=ph===2?(R()<.5?1:-1)*Math.PI/2:Math.PI,p=this.spot(W,m.x+Math.sin(a)*26,m.z+Math.cos(a)*26,R,8);
        const Rw=W.chunkRng((m.x|0)+ph*13,m.z|0,57+ph);grp('wave'+ph,()=>this.horde(m,ph,p.x,p.z,Rw),p.x,p.z)}}
    if(m.k==='spy'){const ph=this.phase(m.id);
      if(ph===0){if(this.near(m.x,m.z,140))grp('guard',()=>spawnSquad(m.x+3,m.z-3,m.lvl,R,3),m.x+3,m.z-3);if(!this.props.has(m.id)&&Math.hypot(m.x-P.x,m.z-P.z)<200){const s=satchel(m.x,m.z);scene.add(s);this.props.set(m.id,{m:s,x:m.x,z:m.z,mid:m.id})}}
      else if(this.near(m.sx,m.sz,160))grp('officer',()=>{const sq={m:[]},o=new Foe('yes_captain',m.sx,m.sz,sq,m.lvl+.35);o.max=o.hp=Math.round(o.max*1.6);o.officer=true;sq.m.push(o);sq.lead=o;for(let i=0;i<4;i++){const a=i/4*TAU;sq.m.push(new Foe(i%2?'yes_shield':'yes_spear',m.sx+Math.sin(a)*3,m.sz+Math.cos(a)*3,sq,m.lvl))}return sq},m.sx,m.sz)}},
  left:new Map(),libGo:new Set(),libIn:new Map(),libPh:new Map(),told:new Set(),near3:new Set(),
  // a town's defenders, by where they stand: the gate, then the streets, then the square with a captain and his cyclopes
  siege(m,n,p,R){const solo=crewN(m.x,m.z)<2;const lv=m.lvl,x=p.x,z=p.z,join=(...L)=>({m:L.flatMap(q=>q.m),lead:L[0].lead||null}),one=(t,l,dx=0,dz=0)=>{const sq={m:[]};sq.m.push(new Foe(t,x+dx,z+dz,sq,l));return sq};
    if(n===1)return join(spawnSquad(x,z,lv,R,5),one('yes_shield',lv,2,2),...solo?[]:[one('yes_shield',lv,-2,2)]);
    if(n<m.waves-1)return n%2?join(spawnSquad(x,z,lv,R,4),spawnPack('wolf',x+3,z+3,lv,2,R)):join(spawnSquad(x,z,lv,R,4),...solo?[one('sleeper',lv,0,4)]:[one('yes_archer',lv,4,0),one('sleeper',lv,0,4)]);
    if(n===m.waves-1)return join(spawnSquad(x,z,lv+.05,R,5),one('yes_brute',lv,4,2),one('yes_drum',lv,-3,-3));
    const sq=spawnSquad(x,z,lv+.15,R,6);if(sq.lead.type!=='yes_captain'){const c=new Foe('yes_captain',x,z,sq,lv+.15);sq.m.unshift(c);sq.lead=c}sq.lead.max=sq.lead.hp=Math.round(sq.lead.max*2);
    const L=[sq,one('yes_brute',lv+.1,5,0)];if(!solo)L.push(one('yes_brute',lv+.1,-5,0));if(lv>.3&&!solo)L.push(one('pale_knight',lv,0,5));return join(...L)},
  // G.P.T.'s horde at a village: soldiers first, then beasts with a sleepwalker, then a captain's squad with a cyclops
  horde(m,n,x,z,R){const solo=crewN(m.x,m.z)<2;const lv=m.lvl,join=(...L)=>({m:L.flatMap(q=>q.m),lead:L[0].lead||null}),one=(t,l)=>{const sq={m:[]},a=R()*TAU,r=2+R()*4;sq.m.push(new Foe(t,x+Math.sin(a)*r,z+Math.cos(a)*r,sq,l));return sq};
    if(n===1)return spawnSquad(x,z,lv,R,5);
    if(n===2)return join(spawnPack('wolf',x,z,lv,solo?2:3,R),one('sleeper',lv),spawnSquad(x+4,z+3,lv,R,2));
    const sq=spawnSquad(x,z,lv+.15,R,5);if(sq.lead.type!=='yes_captain'){const c=new Foe('yes_captain',x,z,sq,lv+.15);sq.m.unshift(c);sq.lead=c}
    const b=one('yes_brute',lv+.1);b.m[0].max=b.m[0].hp=Math.round(b.m[0].max*1.25);const L=[sq,b];if(lv>.45&&!solo)L.push(one('pale_knight',lv));return join(...L)},
  // banners for everyone near a village being liberated, as its waves go by
  libWatch(W,L){const seen=new Set();for(const m of L){if(m.k!=='lib')continue;seen.add(m.id);const ph=this.phase(m.id),was=this.libPh.get(m.id);this.libPh.set(m.id,{ph,site:m.site,x:m.x,z:m.z,big:m.big});
      if(was==null||ph<=was.ph||!NLH.on||G.mode!=='play'||Math.hypot(P.x-m.x,P.z-m.z)>240)continue;const name=W.sites.find(q=>q.id===m.site).name;
      if(ph===1){showBanner(`Liberate ${name}`,Places.fightText(m)?Places.fightText(m):Horns.is(m)?'Three horns stand in the town, and every one calls more soldiers. Break all three.':Lark.is(m)?'Three kettles are pouring out the fog, and there are archers standing in it. Break all three.':Quince.is(m)?'The gates are barred, and three chains hold the square shut. Break all three.':m.big?`Fight your way in: the gate, the streets, then the square. ${m.waves} waves.`:"G.P.T.'s horde is coming. Beat three waves to free the village.",4200,'#ffd27a');Snd.horn()}
      else if(ph>m.waves){showBanner(name,`${m.big?'Their captain has fallen and the rest are running':'The horde is beaten'}. Raise the flag by the well to free the ${m.big?'town':'village'}.`,4600,'#ffd27a');Snd.horn()}
      else if(townFight(m)){}
      else if(m.big)callout(`${['','The gate is ours','The street is ours','The streets are ours','The market is ours'][ph-1]||`Wave ${ph-1} beaten`}. ${ph===m.waves?'Their captain is waiting in the square.':'On to the next.'}`);
      else callout(ph===LIB_WAVES?`Wave ${ph-1} beaten. The last wave is coming, led by a captain and a cyclops.`:`Wave ${ph-1} beaten. The next wave is coming.`)}
    for(const[id,v]of this.libPh)if(!seen.has(id)){this.libPh.delete(id);const s=W.sites.find(q=>q.id===v.site);
      if(s&&W.terrAt(s.x,s.z).owner==='party'&&v.ph>0&&NLH.on&&G.mode==='play'&&Math.hypot(P.x-v.x,P.z-v.z)<300){showBanner(`${s.name} is free`,W.ru===2?Towns.freed(s):'The land is ours again. The front moves north.',4200,'#ffd27a');Snd.bell()}}},
  // the survivors of a fight left half-finished, back where the group stood
  survivors(sv,x,z,R){const sq={m:[]};sv.forEach((e,i)=>{const a=i/sv.length*TAU+R()*.5,r=i?2.5+R()*2.5:0,f=new Foe(e.t,x+Math.sin(a)*r,z+Math.cos(a)*r,sq,e.lv);f.max=f.hp=e.mx;if(e.o)f.officer=true;sq.m.push(f);if(e.l)sq.lead=f});return sq},
  // a short note when new orders reach the board (not for the ones already there when you arrive)
  news(W){const L=this.list().filter(m=>m.ord!=null);if(this._nw!==W.seed||!this.seen){this._nw=W.seed;this.seen=new Set(L.map(m=>m.id));return}
    const nw=L.filter(m=>!this.seen.has(m.id));for(const m of nw)this.seen.add(m.id);if(nw.length&&NLH.on&&G.mode==='play')toast(nw.length===1?`New order: ${nw[0].title}`:`${nw.length} new orders on the Watchtower board`)},
  clearedSet:new Set(),cleared(k){return this.clearedSet.has(k)},
  // a group belonging to an order was wiped out (on the screen of the Warden who ran it)
  groupCleared(g){this.clearedSet.add(g.id);if(g.post!=null){Posts.taken(g);return}const m=this.list().find(q=>q.id===g.mission);if(!m)return;const W=NL.W,lv=1+W.north(m.z);
    if(m.k==='hunt'){this.finish(m,120*lv,`finished the hunt: ${m.title}`);Camp.bundle({flesh:[3,6],grass:[1,3],coins:[2,4]},P.x-1.2,P.z-.8);if(Math.random()<.8){const t=wpnFind();NL.dropItem(t,WPN[t].dur*(.7+Math.random()*.3),P.x+1,P.z+1)}if(Math.random()<.6)Gear.dropArrows(4+Math.floor(Math.random()*5),P.x-1,P.z+1)}
    else if(m.k==='aid'){this.finish(m,200*lv,`answered the ${m.title.toLowerCase()}`);Camp.bundle({wood:[3,5],grass:[2,4],coins:[3,6]},P.x-1.2,P.z-.8)}
    else if(m.k==='spy'&&g.role==='officer'){const t=W.terr[m.t],ours=W.ru!==2&&Ctrl.value(t)+SPY_PUSH>=100;Ctrl.push(t,W.ru===2?Math.max(0,SPY_PUSH-Ctrl.value(t)):SPY_PUSH);Camp.bundle({coins:[8,12],iron:[3,5]},P.x-1.2,P.z-.8);this.finish(m,400*lv,ours?`ran a spy op and took ${t.name}`:`ran a spy op and broke G.P.T.'s hold on ${t.name}`);
      showBanner(t.name,ours?'The officer is down. The land is ours: the front moves north.':W.ru===2?`The officer is down. Whoever goes to free ${t.name} will find fewer of them, and weaker.`:`The officer is down. G.P.T.'s hold is broken: the land is contested now.${t.site>=0&&W.sites[t.site]&&W.sites[t.site].k==='village'?' Liberate the village to take it.':''}`,4200,'#ffd27a')}
    // a wave beaten: the next one comes, or after the last the flag waits by the well
    else if(m.k==='lib'&&/^qd\d$/.test(g.role))Quince.cleared(g);
    else if(m.k==='lib'&&/^wave\d$/.test(g.role)){const n=+g.role.slice(4);Party.act({k:'prog',id:m.id,ph:Math.min(m.waves+1,n+1)});this.cacheKey=''}
    else if(m.k==='raid'&&/^wave\d$/.test(g.role))Raid.cleared(m,g);
    else if(m.k==='defend'&&g.role==='wave2'){const t=W.terr[m.t];Camp.bundle({iron:[3,6],coins:[5,8],wood:[2,4]},P.x-1.2,P.z-.8);this.finish(m,300*lv,`held ${t.name} against G.P.T.`);showBanner(t.name,'Held. G.P.T. falls back.',3600,'#ffd27a')}},
  finish(m,xp,txt){Party.act({k:'done',id:m.id});Party.note(txt);gainXP(xp,P.x,P.y+2.6,P.z);Snd.bell();if(this.track===m.id)this.track=null;this.cacheKey='';News.send(txt,xp);News.feed(`You ${txt}`)},
  // the flag is raised: the village is free, its land the party's, and G.P.T.'s land around it contested
  libFree(m){if(this.done(m.id))return;const W=NL.W,t=W.terrAt(m.x,m.z),s=W.sites.find(q=>q.id===m.site),lv=1+W.north(m.z);
    Ctrl.push(t,100-Ctrl.value(t));for(const n of W.ru===2?[]:W.nb[t.id]||[]){const u=W.terr[n],v=Ctrl.value(u);if(v<50)Ctrl.push(u,50-v)}
    this.finish(m,(m.big?1300:450)*lv,`liberated ${s.name}`);if(m.big){Camp.bundle({wood:[8,14],grass:[6,10],coins:[20,30],iron:[6,10],flesh:[2,4]},P.x+2.4,P.z-.4);const q=wpnFind(true);NL.dropItem(q,WPN[q].dur,P.x+1.8,P.z+1.4)}
    const wt=wpnFind(true);NL.dropItem(wt,WPN[wt].dur*(.75+Math.random()*.25),P.x+1,P.z+1);
    Gear.dropArrows(5+Math.floor(Math.random()*6),P.x-1,P.z+1);if(Math.random()<.6)Gear.dropPot(POT_KEYS[Math.floor(Math.random()*POT_KEYS.length)],P.x,P.z-1.2);
    Camp.bundle({wood:[6,10],grass:[6,10],coins:[6,12],iron:[2,4],flesh:[1,3]},P.x+1.2,P.z-1)},
  // which liberations show on the board and the map: any under way, the contested ones, and the three nearest others
  libShow(m){return this.phase(m.id)>0||(NL.W&&NL.W.terr[m.t]&&NL.W.terr[m.t].owner==='contested')||this.near3.has(m.id)},
  // taking the dispatches in a spy op
  prompt(K){if(NL.W)for(const m of this.list())if(m.k==='lib'&&this.phase(m.id)>m.waves){const s=NL.W.sites.find(q=>q.id===m.site),f=s&&Flags.at(s);
      if(f&&Math.hypot(f.x-P.x,f.z-P.z)<2.4)return Flags.raising?{t:'Raising the flag\u2026',fn:()=>{}}:{t:`<kbd>${K}</kbd>Raise the flag`,fn:()=>Flags.start(m)}}
    for(const o of this.props.values())if(Math.hypot(o.x-P.x,o.z-P.z)<2.2)return{t:`<kbd>${K}</kbd>Take the dispatches`,fn:()=>{Party.act({k:'prog',id:o.mid,ph:1});scene.remove(o.m);this.props.delete(o.mid);
      const m=this.list().find(q=>q.id===o.mid);callout(m?`Orders taken. Their officer rides through ${NL.W.terr[m.t].name}: strike him there.`:'Orders taken.');if(m)News.send(`took the dispatches: ${m.title}`,0,true);gainXP(60,P.x,P.y+2.4,P.z);this.cacheKey=''}};return null},
  // where the tracked order wants you to go next
  target(){const m=this.track&&this.list().find(q=>q.id===this.track);if(!m)return null;if(m.k==='battle'){const v=Battle.view||Battle.st;return v&&v.ph==='on'?Object.assign(Battle.at(m,v.f,0),{y:2.4}):{x:m.x,z:m.z,y:2.4}}if(m.k==='raid')return Raid.target(m);if(m.oda)return Oda.target();if(m.gran)return Gran.ph()>=4?{x:GRAN0.x,z:GRAN0.z,y:3}:null;if(m.works)return Works.aim();if(m.place)return Places.by(m.place).target();if(m.tam)return Tam.target();if(m.nan)return Nan.target();if(townFight(m)&&this.phase(m.id)<m.waves)return townFight(m).target(m);if(m.k==='spy'&&this.phase(m.id)>0)return{x:m.sx,z:m.sz,y:2.4};if(m.k==='lib'&&this.phase(m.id)>m.waves&&NL.W){const s=NL.W.sites.find(q=>q.id===m.site);if(s){const f=Flags.at(s);return{x:f.x,z:f.z,y:2.4}}}return{x:m.x,z:m.z,y:2.4}},
  // where a liberation stands, in a few words
  libKey(m){const ph=this.phase(m.id);{const T=townFight(m);if(T&&(ph<m.waves&&(ph||T===Quince)||(T===Lark||T===Horns||T.last)&&ph===m.waves))return T.key(m)}if(!ph)return m.big?`Go in through a gate to start${townFight(m)?'':` (${m.waves} waves)`}`:'Walk into the village to start (three waves)';if(ph>m.waves)return'Raise the flag by the well';const g=this.spawned.get(m.id+':wave'+ph),n=g?g.m.filter(f=>!f.dead).length:0;
    return(m.big?`${ph===1?'The gate':ph===m.waves?'The square':ph===m.waves-1?'The market':'The streets'} \u00b7 `:'')+`Wave ${Math.min(ph,m.waves)} of ${m.waves}`+(n?` \u00b7 ${n} left`:' \u00b7 beat the horde')},
  // with nothing chosen (or the chosen order gone), track the nearest sensible order automatically
  auto(){if(!NLH.on)return;if(Gran.in){this.track=Gran.won()?null:'gran';return}if(Works.in){this.track=Works.won()?null:'works';return}{const o=Places.now();if(o){this.track=o.won&&o.won()?null:o.track||o.key;return}}if(Wood.in){this.track='tam';return}if(Marsh.in){this.track='nan';return}if(Mill.in){this.track=Oda.won()?null:'oda';return}const L=this.list(),fires=L.filter(q=>q.k==='fire'||q.k==='raid'),cur=this.track&&L.find(q=>q.id===this.track);
    // a village under attack takes over from anything picked for you (never from an order you picked yourself)
    if(fires.length&&!this.manual&&!this.off&&!(cur&&(cur.k==='fire'||cur.k==='raid'))){let b=fires[0],bd=1e9;for(const m of fires){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<bd){bd=d;b=m}}this.track=b.id;return}
    const lib=!fires.length&&L.find(q=>q.k==='lib'&&this.phase(q.id)>0&&Math.hypot(q.x-P.x,q.z-P.z)<200);if(lib&&!this.manual&&!this.off&&(!cur||cur.id!==lib.id)){this.track=lib.id;return}
    if(cur)return;if(this.off&&!this.track)return;this.manual=false;{const q=L.find(m=>m.k==='story')||L.find(m=>m.k==='five');if(q){this.track=q.id;return}}let b=null,bd=1e9;
    for(const m of L){if(m.k==='lib'&&!this.libShow(m))continue;if(m.k==='battle'&&Battle.session()<BATTLE_MIN)continue;if(m.k==='tyrant'&&Endgame.heraldsAlive()>0)continue;const urgent=m.k==='defend'||m.k==='stand'||m.k==='fire'?.3:1,d=Math.hypot(m.x-P.x,m.z-P.z)*urgent;if(d<bd){bd=d;b=m}}this.track=b?b.id:null},
  hud(){if(!NLH.on)return;this.auto();const m=this.track&&this.list().find(q=>q.id===this.track);if(!m){if(this._shown){this._shown=false;NL.objective()}return}this._shown=true;
    $('objHead').textContent=m.k==='rebuild'?'After the war':m.k==='stand'?'The Last Stand':m.k==='tyrant'?'The spire':m.k==='battle'?'Big battle':m.k==='spy'?'Spy op':m.k==='defend'?'Counterattack':m.k==='fire'?'Village under attack':m.k==='raid'?'Under attack':m.k==='story'||m.k==='five'||m.k==='four'?'The story':m.k==='lib'?(m.big?'Free the town':'Liberate the village'):m.k==='aid'?'Distress call':'Hunt';$('objText').textContent=m.title;
    $('objKey').textContent=m.k==='rebuild'?'Raise the burned houses':m.k==='stand'?'Hold the Warden Camp':m.k==='tyrant'?'Bring down the Grand Plague Tyrant':m.k==='battle'?((Battle.view||Battle.st||{}).ph==='on'?'Push the front north':'Muster at the gold banner'):m.k==='spy'?(this.phase(m.id)?'Strike the officer':'Take their dispatches'):m.k==='defend'?(m.warn?'The attack is coming':'Beat both waves'):m.k==='fire'?`Beat the torch crew \u00b7 ${Burn.timeLeft(NL.W.sites.find(q=>q.id===m.site))} left`:m.k==='raid'?Raid.line(m):m.key?(isTouch?m.key.replace('E to','Use to'):m.key):m.k==='lib'?this.libKey(m):m.k==='aid'?'Drive off the raiders':'Bring it down';
    const T=this.target(),dd=T?Math.round(Math.hypot(T.x-P.x,T.z-P.z)):0;$('objProg').textContent=m.oda&&Oda.dots()?Oda.dots():m.tam&&Tam.dots()?Tam.dots():m.nan&&Nan.dots()?Nan.dots():m.place&&Places.by(m.place).dots&&Places.by(m.place).dots()?Places.by(m.place).dots():T?(dd>999?(dd/1000).toFixed(1)+' km':dd+' m')+(this.manual?'':' \u00b7 nearest order'):''}};
function satchel(x,z){const m=propMesh([part(box(.5,.32,.18),'#6b4a30',{p:[0,.2,0]}),part(box(.52,.12,.2),'#8a6240',{p:[0,.38,0]}),part(box(.1,.1,.02),'#c9a45c',{p:[0,.3,.1]}),part(cyl(.03,.03,1.6,5),PAL.timber,{p:[.5,.8,0]}),part(box(.5,.4,.03),'#d9d2c2',{p:[.78,1.35,0]})]);m.position.set(x,H(x,z),z);return m}

// the Wardens' flag in a freed village: by the well, waiting once the horde is beaten, then raised (it stays up while
// the land is ours). Raising it takes a few seconds beside the pole.
const Flags={props:new Map(),raising:null,chkT:0,
  at(s){return{x:s.x-3.2,z:s.z-2.6}},
  start(m){if(this.raising)return;this.raising={m,t:0,x:P.x,z:P.z};Snd.pluck?.(260,0,.05)},
  update(dt,time){if(!NLH.on||!NL.W){if(this.props.size||this.raising)this.clear();return}
    const r=this.raising;if(r){r.t+=dt;const o=this.props.get(r.m.site);if(o)o.cloth.position.y=FLAG_LOW+(FLAG_HIGH-FLAG_LOW)*Math.min(1,r.t/FLAG_T);
      if(Math.hypot(P.x-r.x,P.z-r.z)>2.5||P.act==='dead'||P.act==='down'){this.raising=null;if(o)o.cloth.position.y=FLAG_LOW;callout('Stay beside the flag to raise it.')}
      else if(r.t>=FLAG_T){this.raising=null;Missions.libFree(r.m);this.chkT=0}}
    for(const o of this.props.values())o.cloth.rotation.y=Math.sin(time*1.6+o.seed)*.14;Raid.tick(dt);
    const now=performance.now();if(now-this.chkT<700)return;this.chkT=now;this.sync()},
  // the villages near here that show a flag: waiting (horde beaten) or raised (freed and still ours)
  sync(){const W=NL.W,want=new Map();
    for(const m of Missions.list())if(m.k==='lib'&&Missions.phase(m.id)>m.waves){const s=W.sites.find(q=>q.id===m.site);if(s&&Math.hypot(s.x-P.x,s.z-P.z)<260)want.set(s.id,{s,up:false})}
    const freed=new Set();for(const d of Party.cur().done||[])if(d.startsWith('lib-'))freed.add(+d.split('-')[1]);
    if(W.ru===2)for(const s of W.sites)if(s.k==='village'||s.k==='town')freed.add(s.id);// (won in a siege, too)
    for(const id of freed){if(want.has(id))continue;const s=W.sites.find(q=>q.id===id);if(s&&W.terrAt(s.x,s.z).owner==='party'&&Math.hypot(s.x-P.x,s.z-P.z)<260)want.set(id,{s,up:true})}
    for(const[id,o]of this.props){const w=want.get(id);if(!w||w.up!==o.up){if(this.raising&&this.raising.m.site===id)continue;scene.remove(o.g);this.props.delete(id)}}
    for(const[id,w]of want)if(!this.props.has(id)){const o=flagProp(w.up),f=this.at(w.s);o.g.position.set(f.x,H(f.x,f.z),f.z);scene.add(o.g);o.up=w.up;o.seed=id;this.props.set(id,o)}},
  clear(){for(const o of this.props.values())scene.remove(o.g);this.props.clear();this.raising=null}};
// a flagpole on a stone foot; the Wardens' banner (deep teal, gold trim, a gold lantern) hangs from a ring that slides up
function flagProp(up){const g=new THREE.Group();g.add(propMesh([part(cyl(.05,.065,4.7,6),PAL.timber,{p:[0,2.35,0]}),part(ico(.08,1),'#c9a45c',{p:[0,4.76,0]}),part(cyl(.32,.38,.22,8),PAL.stone,{p:[0,.11,0]})]));
  const cloth=new THREE.Group();cloth.add(propMesh([part(box(1.25,.8,.03),'#2d6a7a',{p:[.66,0,0],v:.03}),part(box(1.27,.07,.04),'#c9a45c',{p:[.66,.38,0]}),part(box(1.27,.07,.04),'#c9a45c',{p:[.66,-.38,0]}),
    part(box(.16,.22,.05),'#f0cf72',{p:[.66,-.02,0]}),part(box(.22,.04,.05),'#c9a45c',{p:[.66,.11,0]}),part(cyl(.05,.05,.06,6),'#f0cf72',{p:[.66,.15,0]}),part(cyl(.07,.07,.05,8),'#c9a45c',{p:[0,0,0],r:[0,0,Math.PI/2]})]));
  cloth.position.y=up?FLAG_HIGH:FLAG_LOW;g.add(cloth);return{g,cloth}}
