
/* ===================== waystones and the compass =====================
   Walk up to a waystone and press E to light it (kept in your save, for each world you play in). At a lit waystone
   you can rest: health, focus, stamina and flasks come back, as at the Lantern. From the Watchtower map you can travel
   to any lit waystone or the Warden Camp from anywhere, as long as no enemy is fighting you. Fall in the north and
   you wake at the nearest lit waystone (or the Warden Camp, if that is nearer).
   The compass across the top of the screen shows which way you face, with the tracked order, the camp, lit
   waystones, the spire and the other Wardens on it. */
const WAY_NEAR=5.5,WAY_ARRIVE=9.5;
const Ways={glow:new Map(),
  world(){return NL.W||NL.world()},
  lit(){const n=save.nl;if(!n.lit||typeof n.lit!=='object'||Array.isArray(n.lit))n.lit={};const k=String(this.world().seed);if(!Array.isArray(n.lit[k]))n.lit[k]=[];return n.lit[k]},
  isLit(s){return s.k==='home'||(s.k==='waystone'&&this.lit().includes(s.id))||(s.k==='outpost'&&Posts.mine(s))||(s.k==='town'&&this.world().terrAt(s.x,s.z).owner==='party')},
  stones(){return this.world().sites.filter(s=>s.k==='waystone')},
  home(){return this.world().sites.find(s=>s.k==='home')},
  // the places you can travel to: the Warden Camp and every lit waystone
  points(){return[this.home(),...this.stones().filter(s=>this.isLit(s)),...Posts.all().filter(s=>Posts.mine(s)),...this.world().towns.filter(s=>this.isLit(s))].filter(Boolean)},
  name(s){return s.k==='home'?'the Warden Camp':s.name},
  // where you stand when you get there: south of the stone, outside its ring of standing stones, facing it (or by the camp fire)
  spot(s){const W=this.world();return s.k==='home'?{x:W.spawn.x+2,z:W.spawn.z+5}:{x:s.x,z:s.z+(s.k==='town'?6:s.k==='outpost'?4.5:WAY_ARRIVE)}},
  // an enemy fighting you (or about to) keeps you from resting or travelling
  fighting(){for(const f of FOES){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<40&&(f.state==='fight'||f.state==='alert'))return true;if(f.remote&&d<18)return true}return false},
  // why you can't travel right now (nothing = you can)
  why(){if(G.mode!=='play')return'Not now.';if(P.act==='dead'||P.act==='down')return"You can't travel while you're down.";
    if(NLH.on&&this.fighting())return"You can't travel while enemies are fighting you.";
    if(!NLH.on){if(!NL.canEnter())return'Finish the Trial of the Lantern first.';if(NLNet.coop()&&!NLNet.worldSeed())return"Waiting to hear the host's world. Try again in a moment."}
    if(NL.busy)return'Not now.';return''},
  go(s){const why=this.why();if(why){toast(why);return false}
    if(Tower.on)Tower.close();if(Net.mode==='solo'&&!anyPanel())G.paused=false;
    NL.busy=true;const f=$('fade');f.classList.remove('quick');f.classList.add('on');Snd.creak();
    setTimeout(()=>{try{if(!NLH.on)NL.doEnter();const p=this.spot(s);P.x=p.x;P.z=p.z;P.r=Math.PI;P.vx=P.vz=0;P.lock=null;P.act='idle';P.actT=0;$('reticle').classList.add('hidden');
        camS.yaw=P.r+Math.PI;camS.init=false;NL.stream(true);P.y=H(P.x,P.z);Comp.enter();this.sync(true);showArea(s.k==='home'?'Warden Camp':s.name,true)}catch(e){console.error(e)}
      f.classList.remove('on');NL.busy=false},850);return true},
  // the nearest place to wake after falling at (x,z)
  wake(x,z){let b=null,bd=1e9;for(const s of this.points()){const p=this.spot(s),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=s}}return b},
  near(){let b=null,bd=WAY_NEAR;for(const s of[...this.stones(),...Posts.all().filter(s=>Posts.mine(s))]){const d=Math.hypot(s.x-P.x,s.z-P.z);if(d<bd){bd=d;b=s}}return b},
  prompt(K){const s=this.near();if(!s)return null;
    return this.isLit(s)?{t:`<kbd>${K}</kbd>Rest ${s.k==='outpost'?'by the fire':'at the waystone'}`,fn:()=>this.rest(s)}:{t:`<kbd>${K}</kbd>Light the waystone`,fn:()=>this.light(s)}},
  light(s){if(this.isLit(s))return;this.lit().push(s.id);persist();this.burst(s,[1.2,3,2.8]);Snd.chime();
    callout(`${s.name} is lit. You can travel here from the map.`);this.sync(true)},
  rest(s){if(this.fighting()){toast("You can't rest while enemies are fighting you.");return}
    const S=stats();P.hp=S.hp;P.chip=P.hp;P.fp=S.fp;P.st=S.st;P.tonic=maxTonic();P.sw=false;clearStatus();this.burst(s,[1.6,3,2.6]);Snd.heal();
    toast('Rested. Health and flasks restored.')},
  burst(s,c){const y=H(s.x,s.z);emit(s.x,y+10.6,s.z,{n:36,c,sp:2.4,up:1.5,life:1.3,size:.3,grav:.6});emit(s.x,y+1,s.z,{n:24,c,sp:3,up:.6,life:1,size:.22,grav:.2})},
  // a glow over each lit waystone nearby, so you can see them from afar
  sync(force){const now=performance.now();if(!force&&now-(this.syncT||0)<1000)return;this.syncT=now;if(!NLH.on||!NL.W){this.clear();return}
    const want=new Set();for(const s of this.stones())if(this.isLit(s)&&Math.hypot(s.x-P.x,s.z-P.z)<900)want.add(s.id);
    for(const[id,g]of this.glow)if(!want.has(id)){scene.remove(g);this.glow.delete(id)}
    for(const s of this.stones())if(want.has(s.id)&&!this.glow.has(s.id)){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.1,2.6,2.3),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85}));
      g.position.set(s.x,H(s.x,s.z)+10.6,s.z);g.scale.setScalar(3.4);scene.add(g);this.glow.set(s.id,g)}},
  clear(){for(const g of this.glow.values())scene.remove(g);this.glow.clear()},
  update(time){this.sync(false);for(const g of this.glow.values()){const k=1+Math.sin(time*2.2+g.position.x)*.12;g.scale.setScalar(3.4*k)}this.compass()},
  /* ----- the compass ----- */
  cp:null,
  cpBuild(){const el=$('cpIn');if(!el)return null;const L=['N','NE','E','SE','S','SW','W','NW'],ticks=[];
    for(let i=0;i<24;i++){const d=document.createElement('i');const big=i%3===0;d.className=big?'cp-l'+(i===0?' cp-n':''):'cp-t';if(big)d.textContent=L[i/3];el.appendChild(d);ticks.push({el:d,a:i/24*TAU})}
    return this.cp={el,ticks,marks:new Map()}},
  // heading as the compass reads it: 0 is north, a quarter turn is east
  head(x,z){return Math.PI-Math.atan2(x-P.x,z-P.z)},
  compass(){const box=$('compass');if(!box)return;const on=NLH.on&&G.mode==='play';box.classList.toggle('hidden',!on);if(!on)return;
    const C=this.cp||this.cpBuild();if(!C)return;const w=C.el.clientWidth||1,half=Math.PI*.5,view=-camS.yaw,
      at=(e,a)=>{let r=(a-view)%TAU;if(r>Math.PI)r-=TAU;if(r<-Math.PI)r+=TAU;if(Math.abs(r)>half){e.style.display='none';return false}e.style.display='';e.style.left=((r/half*.5+.5)*w).toFixed(1)+'px';e.style.opacity=(1-Math.max(0,Math.abs(r)/half-.7)/.3).toFixed(2);return true};
    for(const t of C.ticks)at(t.el,t.a);
    // what to mark: the tracked order, the camp, lit waystones, the spire and the other Wardens in the north
    const want=[],T=Missions.target(),W=NL.W;
    if(T)want.push({k:'order',x:T.x,z:T.z,cls:'cp-order',dist:true});
    const hm=this.home();if(hm)want.push({k:'home',x:hm.x,z:hm.z,cls:'cp-home'});
    for(const s of this.stones())if(this.isLit(s))want.push({k:'w'+s.id,x:s.x,z:s.z,cls:'cp-way'});{const o=Posts.near(420);if(o)want.push({k:'op'+o.id,x:o.x,z:o.z,cls:Posts.mine(o)?'cp-way':'cp-foe',t:o.name})}
    if(W&&W.spire&&!Endgame.won())want.push({k:'spire',x:W.spire.x,z:W.spire.z,cls:'cp-spire'});
    for(const s of Raid.now()?[Raid.now().s]:Burn.burningNow())want.push({k:'f'+s.id,x:s.x,z:s.z,cls:'cp-fire',t:`${s.name} is under attack`});
    for(const[id,a]of remotes)if(NLNet.same(a))want.push({k:'p'+id,x:a.x,z:a.z,cls:'cp-ally',t:a.name||'Warden'});
    const seen=new Set();for(const m of want){seen.add(m.k);let e=C.marks.get(m.k);if(!e){e=document.createElement('b');C.el.appendChild(e);C.marks.set(m.k,e)}
      if(e.className!=='cp-m '+m.cls)e.className='cp-m '+m.cls;if(m.t&&e.title!==m.t)e.title=m.t;
      if(at(e,this.head(m.x,m.z))&&m.dist){const d=Math.round(Math.hypot(m.x-P.x,m.z-P.z)),s=d>999?(d/1000).toFixed(1)+' km':d+' m';if(e.textContent!==s)e.textContent=s}}
    for(const[k,e]of C.marks)if(!seen.has(k)){e.remove();C.marks.delete(k)}}};
