
/* ===================== the Warden Camp: stores, upgrades and party news =====================
   Materials. Wood, flesh, grass, coins and iron come off fallen enemies (soldiers carry coins and iron, torch crews
   kindling and thatch, beasts flesh) and with every finished order, as a small bundle on the ground. Walk over it and
   it goes straight into the party's stores at the Warden Camp, shared by everyone in the party, whoever picked it up.
   The stores merge safely however the party plays (together, or one at a time through Firebase): each Warden's own
   tally only counts up (what they gathered, and what they spent at the kitchen and the trader), building levels only
   go up, and the stores are everything gathered, less every level built and everything spent.
   Upgrades are bought at the camp board by the fire: the forge (weapons wear slower, then hit harder), the healer's
   tent (more flasks, healing by the fire, stronger tonics), the stable (horses gallop longer and come back sooner),
   the lookout (the Watchtower's map shows wild herds near you, then enemies near every Warden), the kitchen (a stew for more
   health) and the trader's stall (potions, arrows and then a weapon, for coins). Each one appears at the camp.
   Party news: when anyone starts or finishes an order, everyone playing hears about it (the feed at the top left) and
   everyone playing gets the order's XP; the party's log keeps it for whoever is away. */
const RES=[['wood','Wood','#9a6a3c'],['flesh','Flesh','#c0605a'],['grass','Grass','#a8b84e'],['coins','Coins','#e3bb4c'],['iron','Iron','#a3a9b2']],RES_N=RES.length;
// per enemy type: [material, chance, least, most]
const RES_DROP={yes_blade:[[3,.55,1,3],[4,.12,1,1]],yes_spear:[[3,.55,1,3],[0,.25,1,1],[4,.1,1,1]],yes_shield:[[3,.5,1,3],[4,.35,1,2]],yes_archer:[[3,.5,1,2],[0,.3,1,2]],
  yes_torch:[[2,.7,1,3],[0,.55,1,2],[3,.3,1,2]],yes_drum:[[3,.6,2,4],[2,.2,1,2]],yes_captain:[[3,1,4,8],[4,.6,1,3]],yes_brute:[[1,.9,2,4],[4,.5,1,3]],
  pale_knight:[[4,.9,2,4],[3,.6,2,5]],bandit:[[3,.6,1,4],[0,.3,1,2],[2,.25,1,2]],sleeper:[[2,.65,1,3]],wolf:[[1,.85,1,2],[2,.15,1,1]],boar:[[1,1,2,4],[2,.3,1,2]],gaunt:[[1,.75,1,2]]};
const RES_HERALD=[[0,1,4,8],[1,1,3,6],[2,1,4,8],[3,1,8,15],[4,1,4,8]];
// what each building costs per level ([wood, flesh, grass, coins, iron]) and what each level does
const CAMP_UP={
  forge:{n:'Forge',lv:[[15,0,0,10,8],[30,0,0,25,20],[50,0,0,50,40]],d:['Weapons wear 20% slower','Weapons wear 35% slower and hit 5% harder','Weapons wear half as fast and hit 10% harder']},
  healer:{n:"Healer's tent",lv:[[10,0,15,10,0],[20,0,30,25,5],[35,0,50,50,10]],d:['One more tonic flask, and you heal by the camp fire','Two more flasks, and you heal faster at camp','Three more flasks, and tonics heal 20% more']},
  stable:{n:'Stable',lv:[[20,0,25,10,4],[40,0,50,30,10]],d:['Horses gallop 30% longer; a hurt horse is back in a minute','Horses gallop 60% longer; a hurt horse is back in 30 seconds']},
  tower:{n:'Lookout',lv:[[25,0,5,10,6],[45,0,10,30,15]],d:["The Watchtower's map shows wild herds near you","The map also shows enemies near every Warden"]},
  kitchen:{n:'Kitchen',lv:[[12,8,10,5,4],[25,20,20,20,8]],d:['Cook a stew (3 flesh, 2 grass): 15% more health for 20 minutes','Stews last 40 minutes and add 5% to your blows']},
  trader:{n:"Trader's stall",lv:[[15,0,10,20,0],[30,0,20,60,10]],d:['Sells potions and arrows for coins','Better prices, and a weapon for sale']}};
const CAMP_KEYS=Object.keys(CAMP_UP),STEW=[0,3,2,0,0],MEAL_T=1200,TRADE_WPN=['spear','axe','mace','dagger','cleaver','bow','buckler','kite'];
// where things stand at the Warden Camp, from its centre (clear of the tents, the fire, the Watchtower and the hitching post)
const CAMP_AT={board:[4.2,-7.6],forge:[-13,-6],healer:[13,8],stable:[-12,11],tower:[16,-12],kitchen:[-6,-12.5],trader:[5,14]};
// the game's other systems ask these (safe before the camp is set up)
function campHpMul(){try{return Camp.hpMul()}catch{return 1}}
function campDmgMul(){try{return Camp.dmgMul()}catch{return 1}}
function campFlasks(){try{return Camp.level('healer')}catch{return 0}}
function campTonicMul(){try{return Camp.level('healer')>=3?1.2:1}catch{return 1}}
function campWear(n){let k=1;try{k=Camp.wearMul()}catch{ /* no camp yet */ }const v=n*k;return Math.floor(v)+(Math.random()<v%1?1:0)}

const Camp={chkT:0,builtSig:null,
  // the copy of the party's record to read: our own when it is the same party (it holds every copy merged), else the host's
  rec(){const c=Party.cur(),r=Party.rec;return r&&c&&r.code===c.code?r:c},
  level(k){const c=this.rec(),U=CAMP_UP[k];return U?clamp((((c&&c.camp)||{})[k])|0,0,U.lv.length):0},
  sig(){return CAMP_KEYS.map(k=>this.level(k)).join('')},
  stock(){const r=this.rec(),s=new Array(RES_N).fill(0);if(!r)return s;
    for(const p in r.res||{})(r.res[p]||[]).forEach((v,i)=>{if(i<RES_N)s[i]+=+v||0});for(const p in r.used||{})(r.used[p]||[]).forEach((v,i)=>{if(i<RES_N)s[i]-=+v||0});
    for(const k of CAMP_KEYS){const L=this.level(k);for(let i=0;i<L;i++)CAMP_UP[k].lv[i].forEach((v,j)=>s[j]-=v)}return s.map(v=>Math.max(0,v))},
  // how good the trader is where you stand: the camp's own stall, or a town's shop (always at least a good one)
  shop:null,tl(){return Math.max(this.level('trader'),this.shop?2:0)},
  mine(r,f){const a=(((r&&r[f])||{})[Party.pid()]||[]).slice(0,RES_N).map(v=>+v||0);while(a.length<RES_N)a.push(0);return a},
  can(cost){const s=this.stock();return cost.every((v,i)=>s[i]>=v)},
  // into the stores
  add(v){const r=this.rec();if(!r)return;const g=this.mine(r,'res');let any=false;v.forEach((n,i)=>{n=n|0;if(n>0&&i<RES_N){g[i]+=n;any=true}});if(any)Party.act({k:'res',pid:Party.pid(),g,u:this.mine(r,'used')})},
  // out of the stores (the kitchen and the trader)
  spend(cost){if(!this.can(cost))return false;const r=this.rec(),u=this.mine(r,'used');cost.forEach((v,i)=>u[i]+=v);Party.act({k:'res',pid:Party.pid(),g:this.mine(r,'res'),u});return true},
  build(k){const L=this.level(k),U=CAMP_UP[k];if(!U||L>=U.lv.length)return;if(!this.can(U.lv[L])){callout('Not enough in the stores yet.');return}
    Party.act({k:'camp',up:k,lv:L+1});Snd.chime?.();const txt=L?`upgraded the ${U.n.toLowerCase()} at the Warden Camp`:`built ${/^[aeiou]/i.test(U.n)?'an':'a'} ${U.n.toLowerCase()} at the Warden Camp`;
    Party.note(txt);News.send(txt,0);News.feed(`You ${txt}`);this.draw()},
  // ----- what the buildings do -----
  wearMul(){return[1,.8,.65,.5][this.level('forge')]},
  meal(){const m=save.nl&&save.nl.meal;return m&&m.t>0?m:null},
  hpMul(){return this.meal()?1.15:1},
  dmgMul(){const m=this.meal();return[1,1,1.05,1.1][this.level('forge')]*(m&&m.lv>=2?1.05:1)},
  horseWind(){return[1,1.3,1.6][this.level('stable')]},
  horseAway(){return[HORSE_AWAY,60,30][this.level('stable')]},
  // ----- materials from a fallen enemy, and bundles from finished orders -----
  drops(f,x,z){const L=f.D&&f.D.herald?RES_HERALD:RES_DROP[f.type];if(!L)return;const v=new Array(RES_N).fill(0);
    for(const[i,ch,a,b]of L)if(Math.random()<ch)v[i]+=a+Math.floor(Math.random()*(b-a+1));if(v.some(n=>n>0))this.drop(v,x+(Math.random()-.5)*1.4,z+(Math.random()-.5)*1.4)},
  bundle(o,x,z){const v=new Array(RES_N).fill(0);for(const k in o){const i=RES.findIndex(r=>r[0]===k);if(i>=0){const[a,b]=o[k];v[i]+=a+Math.floor(Math.random()*(b-a+1))}}if(v.some(n=>n>0))this.drop(v,x,z)},
  drop(v,x,z){if(!NLH.on)return;const h=new THREE.Group();h.add(resMesh(v));h.position.set(x,H(x,z)+.2,z);scene.add(h);NL.items.push({k:'res',v,x,z,g:h,born:performance.now()})},
  pick(it){this.add(it.v);Snd.pop?.();callout(it.v.map((n,i)=>n>0?`+${n} ${RES[i][1].toLowerCase()}`:'').filter(Boolean).join(', ')+' for the camp')},
  // ----- the kitchen and the trader -----
  cook(){if(this.level('kitchen')<1)return;if(!this.spend(STEW)){callout('A stew needs 3 flesh and 2 grass from the stores.');return}
    const lv=this.level('kitchen');save.nl.meal={t:MEAL_T*(lv>=2?2:1),lv};persist();Snd.heal?.();P.hp=Math.min(stats().hp,P.hp+stats().hp*.15);
    callout(`A hot stew: 15% more health${lv>=2?' and 5% harder blows':''} for ${lv>=2?40:20} minutes.`);this.draw()},
  price(k){const two=this.tl()>=2;return{pot:two?8:12,arrows:two?3:5,wpn:25}[k]},
  wpnToday(){const c=this.rec();return TRADE_WPN[Math.floor(NLGen.hash(Math.floor((c&&c.clock||0)/3600)+(this.shop?this.shop.id*97:0),31,(c&&c.seed)||1,7)*TRADE_WPN.length)%TRADE_WPN.length]},
  buy(k,p){if(this.tl()<1)return;const coin=n=>[0,0,0,n,0];
    if(k==='pot'){if(!POTS[p])return;const pots=Gear.pots();if(pots[p]>=POT_MAX){callout(`You carry all the ${POTS[p].n} you can.`);return}if(!this.spend(coin(this.price('pot')))){callout('Not enough coins in the stores.');return}
      pots[p]++;persist();Gear.hud(true);Snd.glass?.(1.2);callout(`Bought ${POTS[p].n}.`)}
    else if(k==='arrows'){if(Gear.arrows()>=ARROW_MAX){callout('Your quiver is full.');return}if(!this.spend(coin(this.price('arrows')))){callout('Not enough coins in the stores.');return}Gear.addArrows(10);Snd.pop?.();callout('Bought 10 arrows.')}
    else if(k==='wpn'&&this.tl()>=2){const t=this.wpnToday();if(!this.spend(coin(this.price('wpn')))){callout('Not enough coins in the stores.');return}NL.dropItem(t,WPN[t].dur,P.x+Math.sin(P.r)*1.1,P.z+Math.cos(P.r)*1.1);Snd.chime?.();callout(`Bought a ${WPN[t].n}. It lies at your feet.`)}
    this.draw()},
  // ----- the camp itself -----
  home(){const W=NL.W;if(!W)return null;if(this._hw!==W.seed){this._hw=W.seed;this._home=W.sites.find(s=>s.k==='home')||null}return this._home},
  near(k,r){const hm=this.home(),a=CAMP_AT[k];return!!hm&&Math.hypot(hm.x+a[0]-P.x,hm.z+a[1]-P.z)<r},
  prompt(K){if(!NLH.on||!this.home())return null;
    if(this.near('board',2.4))return{t:`<kbd>${K}</kbd>Camp board: stores and upgrades`,fn:()=>this.open()};
    if(this.level('kitchen')&&this.near('kitchen',2.8))return{t:`<kbd>${K}</kbd>Kitchen`,fn:()=>this.open('kitchen')};
    if(this.level('trader')&&this.near('trader',2.8))return{t:`<kbd>${K}</kbd>Trader's stall`,fn:()=>this.open('trader')};return null},
  // each frame: the stew wears off, the healer's fire heals; each second: new buildings go up, the HUD
  update(dt){if(!NLH.on||!NL.W){this.hud();return}
    const m=this.meal();if(m&&dt>0){m.t-=dt;if(m.t<=0){save.nl.meal=null;persist();callout('The stew has worn off.')}}
    const hl=this.level('healer'),hm=this.home();if(hl&&hm&&dt>0&&P.act!=='dead'&&P.act!=='down'&&Math.hypot(P.x-hm.x,P.z-hm.z)<14){const S=stats();if(P.hp<S.hp)P.hp=Math.min(S.hp,P.hp+S.hp*.012*hl*dt)}
    const now=performance.now();if(now-this.chkT<1000)return;this.chkT=now;
    if(hm&&this.builtSig!==null&&this.builtSig!==this.sig()){const c=[...NL.ch.values()].find(c=>hm.x>=c.x0&&hm.x<c.x0+NL.CH&&hm.z>=c.z0&&hm.z<c.z0+NL.CH);this.builtSig=null;if(c)NL.rebuild(c)}
    this.hud()},
  hud(){const el=$('mealHud');if(el){const m=NLH.on&&this.meal(),t=m?`Well fed \u00b7 ${Math.ceil(m.t/60)} min`:'';if(el.dataset.t!==t){el.dataset.t=t;el.textContent=t;el.classList.toggle('hidden',!t)}}
    const b=$('bagStores');if(b&&Bag.on){const s=this.stock().join(',');if(b.dataset.s!==s){b.dataset.s=s;b.innerHTML=`<span class="cp-lab">Camp stores</span>`+this.chips(this.stock())}}},
  chips(v,need){return v.map((n,i)=>`<span class="cp-chip${need&&need[i]>v[i]?' short':''}" title="${RES[i][1]}"><i style="background:${RES[i][2]}"></i>${n} ${RES[i][1].toLowerCase()}</span>`).join('')},
  cost(c,s){return c.map((n,i)=>n?`<span class="cp-chip${s[i]<n?' short':''}"><i style="background:${RES[i][2]}"></i>${n} ${RES[i][1].toLowerCase()}</span>`:'').join('')},
  // ----- the camp board: the stores, the buildings, the kitchen and the trader -----
  open(sec){show('campWrap',true);if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock();this.sec=sec||null;this.draw();
    if(sec){const el=$('cp-'+sec);if(el)el.scrollIntoView({block:'center'})}},
  close(){this.shop=null;show('campWrap',false);if(Net.mode==='solo'&&!anyPanel())G.paused=false},
  draw(){const el=$('cpList');if(!el||$('campWrap').classList.contains('hidden'))return;const s=this.stock();$('cpStock').innerHTML=this.chips(s);let h='';const sh=this.shop;$('cpH').textContent=sh?`The shop in ${sh.name}`:'The Warden Camp';$('cpNote').textContent=sh?"Paid from the camp's coins, like the stall at the Warden Camp.":"The party's stores. Everything anyone in the party picks up goes here, and anyone can build with it. Wood, flesh, grass, coins and iron drop from enemies and come with every finished order.";
    for(const k of sh?[]:CAMP_KEYS){const U=CAMP_UP[k],L=this.level(k),max=L>=U.lv.length,next=max?null:U.lv[L];
      h+=`<div class="cp-row${L?' on':''}"><div><b>${U.n} <span class="cp-lv">${U.lv.map((_,i)=>i<L?'\u25c6':'\u25c7').join('')}</span></b>`+
        `<small>${L?esc(U.d[L-1]):'Not built yet'}</small>${max?'':`<small class="cp-next">${L?'Next':'Build'}: ${esc(U.d[L])}</small><span class="cp-cost">${this.cost(next,s)}</span>`}</div>`+
        `<span class="ba">${max?'<span class="cp-done">Finished</span>':`<button class="btn sm${this.can(next)?' pri':''}" data-up="${k}">${L?'Upgrade':'Build'}</button>`}</span></div>`}
    if(!sh&&this.level('kitchen')){const m=this.meal();h+=`<div class="cp-row on" id="cp-kitchen"><div><b>Kitchen</b><small>${m?`Well fed: ${Math.ceil(m.t/60)} minutes left`:'A stew gives 15% more health while it lasts.'}</small><span class="cp-cost">${this.cost(STEW,s)}</span></div><span class="ba"><button class="btn sm${this.can(STEW)?' pri':''}" data-cook="1">Cook a stew</button></span></div>`}
    if(this.tl()){const pr=k=>`${this.price(k)} coins`;
      h+=`<div class="cp-row on" id="cp-trader"><div><b>${sh?'For sale':"Trader's stall"}</b><small>Paid from the camp's coins. Potions ${pr('pot')} each, 10 arrows for ${pr('arrows')}${this.tl()>=2?`, and today a ${esc(WPN[this.wpnToday()].n)} for ${pr('wpn')}`:''}.</small></div>`+
        `<span class="ba cp-buy">${POT_KEYS.map(p=>`<button class="btn sm" data-buy="pot" data-p="${p}">${esc(POTS[p].n)}</button>`).join('')}<button class="btn sm" data-buy="arrows">10 arrows</button>${this.tl()>=2?`<button class="btn sm" data-buy="wpn">${esc(WPN[this.wpnToday()].n)}</button>`:''}</span></div>`}
    el.innerHTML=h;
    el.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{Snd.tick?.();this.build(b.dataset.up)});
    el.querySelectorAll('[data-cook]').forEach(b=>b.onclick=()=>{Snd.tick?.();this.cook()});
    el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{Snd.tick?.();this.buy(b.dataset.buy,b.dataset.p)})},
  // ----- the Watchtower's map: wild herds (lookout 1) and enemies near any Warden (lookout 2) -----
  herds(W){if(this._hd===W.seed)return this._herds;this._hd=W.seed;const L=[],CH=NL.CH;
    for(let j=Math.floor(W.Z0/CH);j<=Math.floor(W.Z1/CH);j++)for(let i=Math.floor(W.X0/CH);i<=Math.floor(W.X1/CH);i++){const R=W.chunkRng(i,j,93),cx=i*CH+CH/2,cz=j*CH+CH/2,bio=W.biome(cx,cz);
      if(!(bio==='orchard'||bio==='desert')||R()>.13||Math.hypot(cx-W.spawn.x,cz-W.spawn.z)<60||W.siteAt(cx,cz,10))continue;L.push({x:cx,z:cz})}return this._herds=L},
  mapDraw(g,T,d,vis){const W=NL.W||NL.world(),lv=this.level('tower');const a=$('lgHerd'),b=$('lgFoe');if(a)a.classList.toggle('hidden',!lv);if(b)b.classList.toggle('hidden',lv<2);if(!W||!lv)return;
    const me=NLH.on?P:this.home()||{x:0,z:0};
    for(const h of this.herds(W)){if(Math.hypot(h.x-me.x,h.z-me.z)>700||!vis(h.x,h.z,20))continue;const[x,y]=T.toS(h.x,h.z);g.fillStyle='#8a5a32';g.strokeStyle='#3b2c1c';g.lineWidth=1.1*d;
      g.beginPath();g.ellipse(x,y,3.6*d,2.4*d,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(x+2.4*d,y-.8*d);g.lineTo(x+4.8*d,y-4*d);g.stroke()}
    if(lv>=2)for(const f of FOES){if(f.dead||!vis(f.x,f.z,4))continue;const[x,y]=T.toS(f.x,f.z);g.fillStyle='#b3261e';g.beginPath();g.arc(x,y,2.6*d,0,TAU);g.fill()}}};

// a little bundle of what dropped: the most plentiful material shows
function resMesh(v){let k=0;v.forEach((n,i)=>{if(n>v[k])k=i});const L=[];
  if(k===0){for(const s of[-1,1])L.push(part(cyl(.07,.07,.5,7),'#8a5a32',{p:[s*.075,.07,0],r:[Math.PI/2,0,0],v:.05}),part(cyl(.06,.06,.012,7),'#d2ad74',{p:[s*.075,.07,.251],r:[Math.PI/2,0,0]}));L.push(part(box(.32,.03,.04),'#5c412d',{p:[0,.14,0]}))}
  else if(k===1){L.push(part(ico(.14,1),'#c0605a',{s:[1.25,.75,1],v:.05}),part(ico(.1,1),'#ead7c2',{p:[.07,.04,0],s:[1.1,.7,1]}),part(cyl(.025,.025,.3,5),'#efe6d6',{p:[-.12,0,0],r:[0,0,Math.PI/2]}))}
  else if(k===2){L.push(part(cyl(.11,.06,.42,8),'#b9c25a',{p:[0,.12,0],r:[Math.PI/2.4,0,0],v:.08}),part(cyl(.08,.08,.04,8),'#6b5a2a',{p:[0,.12,.02],r:[Math.PI/2.4,0,0]}))}
  else if(k===3){L.push(part(ico(.12,1),'#7a5a3a',{p:[0,.08,0],s:[1,.85,1],v:.05}),part(cyl(.05,.05,.07,6),'#5c412d',{p:[0,.2,0]}));for(let i=0;i<3;i++)L.push(part(cyl(.05,.05,.014,10),'#e3bb4c',{p:[.15+i*.02,.01+i*.016,.05-i*.02]}))}
  else{L.push(part(box(.28,.08,.13),'#9aa0aa',{p:[0,.04,0],v:.04}),part(box(.24,.07,.11),'#7f858f',{p:[.02,.115,0],r:[0,.4,0],v:.04}))}
  return propMesh(L)}

// the buildings at the Warden Camp, put up as the party builds them (part of the camp's square, so they block like any wall)
function campBuildings(x,z){Camp.builtSig=Camp.sig();const at=k=>[x+CAMP_AT[k][0],z+CAMP_AT[k][1]],lv=k=>Camp.level(k),T=PAL.timber;
  {// the camp board: two posts, a roof and the notices
    const[bx,bz]=at('board'),K=kit(BW,bx,bz,Math.PI*.15);for(const s of[-1,1])K.add(cyl(.06,.07,2.1,6),T,{p:[s*.75,1.05,0]});K.add(box(1.7,1.1,.08),'#6b4a30',{p:[0,1.3,0]});
    K.add(box(1.9,.08,.5),'#4a3424',{p:[0,2.12,0],r:[.25,0,0]});for(let i=0;i<5;i++)K.add(box(.34,.42,.01),i%2?'#e8dfc6':'#d9cca8',{p:[-.55+i*.27,1.3+(i%2?.12:-.1),.05],r:[0,0,(i-2)*.06]});K.circ(0,0,.85)}
  if(lv('forge')){const[fx,fz]=at('forge'),K=kit(BW,fx,fz,.5),L=lv('forge');
    K.add(box(1.8,.9,1.3),PAL.stone,{p:[0,.45,0],j:.04});K.add(box(1.2,.12,.8),'#ff8a3a',{p:[0,.92,0]});K.add(box(.6,2.6,.6),PAL.stone,{p:[-.55,1.3,-.35],j:.04});
    for(const[px,pz]of[[-1.3,-1.1],[1.3,-1.1],[-1.3,1.1],[1.3,1.1]])K.add(cyl(.07,.08,2.6,6),T,{p:[px,1.3,pz]});K.add(box(3,.1,2.6),'#5a4030',{p:[0,2.65,0],r:[.12,0,0]});
    K.add(cyl(.22,.28,.55,8),'#4a3424',{p:[1.8,.28,.6]});K.add(box(.5,.18,.22),'#55585f',{p:[1.8,.62,.6]});if(L>=2)K.add(box(.7,.35,.45),'#6b4a30',{p:[-1.6,.5,.7],r:[0,.3,0]});
    if(L>=3){K.add(cyl(.3,.3,.6,10),'#4a3424',{p:[1.7,.3,-.9]});K.add(cyl(.27,.27,.02,10),'#2d3a40',{p:[1.7,.6,-.9]})}K.box(0,0,2.8,2.4,2.6)}
  if(lv('healer')){const[hx,hz]=at('healer'),K=kit(BW,hx,hz,-.6),L=lv('healer');
    K.add(cone(2,2.8,4),'#e6ddc8',{p:[0,1.4,0],r:[0,Math.PI/4,0],j:.04,v:.05});K.add(box(.7,1.3,.05),'#5a7a4a',{p:[0,.65,1.42]});K.add(cyl(.04,.04,2.4,5),T,{p:[1.6,1.2,1.2]});K.add(box(.6,.4,.02),'#5a7a4a',{p:[1.92,2.1,1.2]});
    for(let i=0;i<L;i++){K.add(box(.9,.05,.05),T,{p:[-1.9,.9+i*.35,1],r:[0,.5,0]});K.add(box(.5,.22,.12),'#7f9a5a',{p:[-1.9,.8+i*.35,1.05],r:[0,.5,0]})}K.circ(0,0,1.75)}
  if(lv('stable')){const[sx,sz]=at('stable'),K=kit(BW,sx,sz,.4),L=lv('stable'),w=L>=2?5.2:3.4;
    for(const px of[-w/2,0,w/2])for(const pz of[-1.2,1.2])K.add(cyl(.08,.09,2.4,6),T,{p:[px,1.2,pz]});K.add(box(w+.6,.1,3),'#6b4a30',{p:[0,2.45,0],r:[.18,0,0]});
    K.add(box(w,1,.08),'#5c412d',{p:[0,.6,-1.25]});K.add(box(1,.5,.35),'#7a5a3a',{p:[-w/2+.8,.25,.9]});K.add(box(.9,.55,.6),'#c9a45c',{p:[w/2-.7,.28,-.6]});if(L>=2)K.add(box(.9,.55,.6),'#c9a45c',{p:[w/2-.8,.83,-.6]});K.box(0,-1.2,w+.2,.3,2.4)}
  if(lv('tower')){const[tx,tz]=at('tower'),K=kit(BW,tx,tz,0),h=lv('tower')>=2?6.4:4.6;
    for(const[px,pz]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])K.add(cyl(.09,.11,h,6),T,{p:[px,h/2,pz]});K.add(box(2.3,.14,2.3),'#6b4a30',{p:[0,h-.6,0]});
    for(const s of[-1,1]){K.add(box(2.3,.5,.06),'#5c412d',{p:[0,h-.25,s*1.12]});K.add(box(.06,.5,2.3),'#5c412d',{p:[s*1.12,h-.25,0]})}K.add(cone(1.8,1.2,4),'#4a3424',{p:[0,h+.75,0],r:[0,Math.PI/4,0]});
    if(lv('tower')>=2){K.add(cyl(.25,.18,.3,8),'#3a3632',{p:[0,h-.38,0]});K.add(box(.25,.2,.25),'#ff8a3a',{p:[0,h-.15,0]})}K.circ(0,0,1.3)}
  if(lv('kitchen')){const[kx,kz]=at('kitchen'),K=kit(BW,kx,kz,0),L=lv('kitchen');
    for(let i=0;i<3;i++){const a=i/3*TAU;K.add(cyl(.04,.04,1.6,5),T,{p:[Math.sin(a)*.5,.75,Math.cos(a)*.5],r:[Math.cos(a)*-.32,0,Math.sin(a)*.32]})}
    K.add(cyl(.36,.28,.42,10),'#2f2b28',{p:[0,.55,0]});K.add(cyl(.33,.33,.02,10),'#8a5a32',{p:[0,.76,0]});K.add(cyl(.55,.6,.12,10),PAL.stone,{p:[0,.06,0]});
    K.add(box(1.5,.08,.7),'#6b4a30',{p:[1.7,.8,0]});for(const s of[-1,1])K.add(box(.08,.8,.6),'#5c412d',{p:[1.7+s*.6,.4,0]});
    if(L>=2){for(const s of[-1,1])K.add(cyl(.05,.05,1.9,5),T,{p:[-1.6,.95,s*.7]});K.add(cyl(.03,.03,1.5,5),T,{p:[-1.6,1.8,0],r:[Math.PI/2,0,0]});for(let i=0;i<3;i++)K.add(box(.18,.32,.1),'#a0483e',{p:[-1.6,1.55,-.45+i*.45]})}K.circ(0,0,.8);K.circ(1.7,0,.7)}
  if(lv('trader')){const[ux,uz]=at('trader'),K=kit(BW,ux,uz,Math.PI),L=lv('trader');
    K.add(box(2.4,.95,.8),'#6b4a30',{p:[0,.48,0]});for(const px of[-1.15,1.15])for(const pz of[-.35,1])K.add(cyl(.05,.05,2.3,5),T,{p:[px,1.15,pz]});
    for(let i=0;i<5;i++)K.add(box(.5,.06,1.6),i%2?'#c9a45c':'#8a2f28',{p:[-1+i*.5,2.25,.32],r:[-.2,0,0]});K.add(box(.4,.3,.3),'#c9a45c',{p:[-.6,1.1,0]});K.add(ico(.12,1),'#a8322a',{p:[.3,1.07,.05]});
    if(L>=2){K.add(box(.08,.9,.08),'#b6bac2',{p:[.8,1.4,-.1],r:[0,0,.2]});K.add(box(.5,.4,.4),'#5c412d',{p:[1.7,.2,.3]})}K.box(0,0,2.4,.8,1)}}

// ----- party news: everyone playing hears what the others are doing, and shares the XP for finished orders -----
const News={
  send(txt,xp,start){if(Net.mode==='solo')return;NLNet.send('*','news',{t:String(txt).slice(0,140),x:Math.max(0,Math.round(xp||0)),s:start?1:0})},
  take(e,from){if(G.mode!=='play')return;const a=remotes.get(from),who=(a&&a.name)||'A friend',xp=clamp(Math.round(+e.x||0),0,20000);
    this.feed(`${who} ${String(e.t||'').slice(0,140)}`+(xp?` \u00b7 +${xp} XP for you too`:''));if(xp&&e.s!==1)gainXP(xp,P.x,P.y+2.6,P.z)},
  feed(t){const el=$('newsFeed');if(!el)return;const d=document.createElement('div');d.textContent=t;el.appendChild(d);while(el.children.length>4)el.firstChild.remove();
    setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),700)},7000)}};
