
/* ===================== the burning world =====================
   One rule: G.P.T. attacks the villages one at a time. When an attack starts, a banner says so and a torch crew sets
   the village alight; beat the crew within 15 minutes of play and the village is saved for good, for the whole
   party. Run out of time and it burns down (after the war it can be raised again).
   Each village on G.P.T.'s side of the front has its hour on the party's clock, worked out from the world seed:
   soonest near the front, latest near the spire. Nothing here is stored except which villages were saved and which
   of the fallen you buried: the rest is worked out again from the seed and the clock.
   The Herald of Hunger's camp also fells the woods outward as the hours pass, and G.P.T.'s roads fill with wrecks. */
const BURN_LEN=.25; // hours of the party clock (15 minutes of play) to beat the torch crew
const EPITAPHS=["A letter in her apron: 'The Tyrant says the harvest was perfect this year. Then why are we hungry?'",
  "He died holding the door shut. The door is the only thing still standing.",
  "A note pinned to his coat: 'Agreed with everything. Burned anyway.'",
  "Clutching a pamphlet titled 'Ten Reasons the Spire Is Right About You'.",
  "Her basket is still full of apples. Someone should eat them. Not you, probably.",
  "A tally scratched on a board: the Yesmen came at dawn, eleven of them, all smiling.",
  "He was very clearly mauled by squirrels. Nobody knows why. The squirrels are not talking.",
  "A child's drawing of a white tower with a frowning face. Under it, in big letters: NO.",
  "The ledger says the village paid its praise tax in full. G.P.T. called it 'a little short on enthusiasm'.",
  "A shepherd, still holding his crook. His sheep are fine. They are standing on the hill, watching.",
  "In his pocket, an order sealed with the Herald of Ash's mark: 'Burn the ones who argue first.'",
  "She was carrying the village lantern when they caught her. The glass is cracked; the wick is still dry.",
  "A Yesman's mask lies beside him, split in two. He got one of them, at least.",
  "A map with the Waystones circled. Someone was trying to reach the Wardens.",
  "Too far gone to know who this was. The boots were good boots.",
  "He wrote 'I was wrong to listen' in the ash with one finger. The rest of the sentence was never finished."];
const Burn={prev:new Map(),tT:0,cols:[],lastSeed:0,
  hours(){return Party.cur().clock/3600},
  // the hour a village catches fire, or null for villages the party holds
  at(s){if(s._bat!==undefined)return s._bat;const W=NL.W,t=W.terrAt(s.x,s.z);if(s.k!=='village'||t.gen==='party')return s._bat=null;
    if(W.ru===2)return s._bat=null;const fd=Math.max(0,-430-s.z),j=NLGen.hash(s.x|0,s.z|0,W.seed|0,71);return s._bat=clamp(1.5+fd/3570*42+(j-.5)*5,1,47.5)},
  // saved in the party's record, or saved here by a guest and still on its way to the host
  // when a village catches fire: its hour, or 6 hours later if the Herald of Ash fell before it started burning
  when(s){const a=this.at(s);if(a==null)return null;const d=Heralds.deadAt('ash');return d!=null&&d<a?a+6:a},
  isSaved(s){const v=Party.cur().saved;return !!(v&&v.includes(s.id))||Party.sv.has(s.id)},
  state(s){if(NL.W&&NL.W.ru===2)return NL.W.terrAt(s.x,s.z).owner==='party'?'saved':'untouched';const a=this.when(s);if(a==null)return'safe';if(this.isSaved(s))return'saved';const h=this.hours();
    // after the war: villages that burned before it ended are ash until every house is raised again
    const w=Endgame.wonAt();if(w!=null){if(a+BURN_LEN>w)return'safe';const n=villageHouses(s,NL.W);for(let i=0;i<n;i++)if(!Endgame.isReb(`${s.id}:${i}`))return'ash';return'rebuilt'}
    // land the party took back before the fire finished it stays standing (until G.P.T. takes it again)
    const t=NL.W.terrAt(s.x,s.z);if(t.owner==='party'&&Ctrl.since(t)/3600<a+BURN_LEN)return'safe';return h<a?'untouched':h<a+BURN_LEN?'burning':'ash'},
  // what a village's square was built with (its state, and how many houses have been raised again)
  sig(s){return this.state(s)+':'+(Party.cur().reb||[]).filter(x=>x.startsWith(s.id+':')).length},
  // clock hours left before a burning village falls
  left(s){return Math.max(0,this.when(s)+BURN_LEN-this.hours())},
  // the Herald of Hunger fells the woods around his stronghold, wider every hour
  felled(x,z){const W=NL.W;if(!W._hunger)W._hunger=W.sites.find(s=>s.k==='stronghold'&&/Hunger/.test(s.name))||{x:1e9,z:1e9};const g=W._hunger,hh=Heralds.deadAt('hunger'),r=W.ru===2?(hh==null?620:300):150+Math.min(this.hours(),hh==null?1e9:hh)*45;
    const dx=x-g.x,dz=z-g.z;if(dx*dx+dz*dz>r*r)return false;return W.terrAt(x,z).owner!=='party'},
  // ----- every few seconds: state changes, news and rebuilding what changed -----
  ver:0, // goes up whenever a village changes state, so the orders board notices
  // how long a village under attack has left, as m:ss of play
  timeLeft(s){const sec=Math.max(0,Math.round(this.left(s)*3600));return`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`},
  burningNow(){const W=NL.W;return W&&!Endgame.won()?W.sites.filter(s=>s.k==='village'&&this.state(s)==='burning'):[]},
  update(rdt){if(!NL.W)return;const W=NL.W;if(this.lastSeed!==W.seed){this.lastSeed=W.seed;this.prev.clear();for(const s of W.sites)delete s._bat}
    this.anim(rdt);const now=performance.now();if(now-this.tT<2000)return;this.tT=now;
    if(Endgame.won()){this.columns();if(NLH.on)for(const c of NL.ch.values()){if(!c.bst)continue;for(const[id,st]of c.bst){const s=W.sites[id];if(s&&this.sig(s)!==st){NL.rebuild(c);return}}}return}
    for(const s of W.sites){if(s.k!=='village')continue;const st=this.state(s),was=this.prev.get(s.id);this.prev.set(s.id,st);if(!was||was===st)continue;this.ver++;
      if(st==='burning'&&G.mode==='play'){if(NLH.on){showBanner(`${s.name} is under attack`,`Beat the torch crew within ${Math.round(BURN_LEN*60)} minutes or it burns down.`,4200,'#ff8a5a');Snd.horn()}else callout(`${s.name} is under attack in the north.`)}
      if(st==='ash'&&(Net.mode==='solo'||Net.host)){Party.note(`burned ${s.name} to the ground`,{id:'burn-'+s.id,who:'G.P.T.'});if(G.mode==='play')toast(`${s.name} burned down.`)}}
    if(NLH.on){for(const c of NL.ch.values()){if(!c.bst)continue;for(const[id,st]of c.bst){const s=W.sites[id];if(s&&this.sig(s)!==st){NL.rebuild(c);return}}}}
    this.columns()},
  // smoke columns over burning (and freshly burnt) villages, seen from far away
  columns(){const W=NL.W,want=[],rd=Raid.now();if(NLH.on&&rd)want.push({s:rd.s,d:Math.hypot(rd.s.x-P.x,rd.s.z-P.z),big:true});if(NLH.on&&!Endgame.won())for(const s of W.sites){if(s.k!=='village')continue;const st=this.state(s);if(st!=='burning'&&!(st==='ash'&&this.hours()-this.at(s)<BURN_LEN+2))continue;
      const d=Math.hypot(s.x-P.x,s.z-P.z);if(d<2400)want.push({s,d,big:st==='burning'})}want.sort((a,b)=>a.d-b.d);want.length=Math.min(want.length,6);
    while(this.cols.length>want.length){const m=this.cols.pop();scene.remove(m)}
    want.forEach((w,i)=>{let m=this.cols[i];if(!m){m=smokeColumn();scene.add(m);this.cols.push(m)}m.position.set(w.s.x,W.h(w.s.x,w.s.z),w.s.z);m.scale.set(w.big?1:.6,w.big?1:.55,w.big?1:.6);m.userData.big=w.big;
      // the fog would swallow it, so the column ignores fog and fades a little with distance instead
      m.children[0].material.opacity=clamp(.62-w.d/2400*.3,.3,.62)*(w.big?1:.7)})},
  anim(rdt){const t=performance.now()/1000;for(const m of this.cols){m.rotation.y+=rdt*.05;m.children.forEach((p,i)=>{p.position.x=Math.sin(t*.25+i)*1.6*i;p.scale.setScalar(1+Math.sin(t*.6+i*1.7)*.06)})}
    if(NLH.on)for(const c of NL.ch.values())if(c.crows)for(const k of c.crows){k.a+=rdt*k.sp;const x=k.cx+Math.sin(k.a)*k.r,z=k.cz+Math.cos(k.a)*k.r;k.m.position.set(x,k.y+Math.sin(t*1.3+k.a*3)*.8,z);k.m.rotation.y=k.a+Math.PI/2;k.m.rotation.z=Math.sin(t*9+k.r)*.35}},
  clear(){for(const m of this.cols)scene.remove(m);this.cols=[]},
  // a burning village beaten back: the crew that was setting the fires is gone
  crewBeaten(id){const W=NL.W,s=W&&W.sites[id];if(!s||this.state(s)!=='burning')return;Party.saveVillage(s);const xp=Math.round(300*(1+W.north(s.z)));gainXP(xp,P.x,P.y+2.6,P.z);News.send(`saved ${s.name} from the flames`,xp);News.feed(`You saved ${s.name} from the flames`);Camp.bundle({wood:[3,6],grass:[3,6],coins:[3,6]},P.x-1.2,P.z-.8);
    showBanner(`${s.name} is saved`,'The torch crew is beaten. It stays standing for good.',3600,'#ffd27a');Snd.bell();this.ver++},
  // ----- the fallen -----
  bury(b){const id=b.id;if(save.nl.buried.includes(id))return;save.nl.buried.push(id);if(save.nl.buried.length>800)save.nl.buried.splice(0,save.nl.buried.length-800);
    const c=NL.ch.get(b.chunk);if(c){scene.remove(b.m);b.m.geometry.dispose();c.meshes.splice(c.meshes.indexOf(b.m),1);c.bodies.splice(c.bodies.indexOf(b),1);const g=graveMesh(b.x,b.z,b.r);scene.add(g);c.meshes.push(g)}
    gainXP(25*(1+NL.W.north(b.z)),b.x,H(b.x,b.z)+1.6,b.z);Snd.cure?.();callout(EPITAPHS[b.e%EPITAPHS.length]);persist()}};

/* ---------- pieces ---------- */
function smokeColumn(){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0x221d1a,transparent:true,opacity:.55,depthWrite:false,fog:false});
  for(let i=0;i<7;i++){const r=5+i*2.6,m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),mat);m.position.y=6+i*11;m.scale.y=1.35;g.add(m)}return g}
const BODY_SKIN=['#e3cfb1','#c9a07c','#8f6a4c','#f0dcc2','#a77a58'],BODY_CLOTH=['#6b4f3a','#3f5a6b','#7a3b34','#5d6b3f','#4b4152','#8a7350'];
// a fallen villager, lying on the ground. Kinds: laid out under a sheet, face down, burnt, felled by arrows, or (rarely) squirrels
function bodyMesh(x,z,r,kind,R){const y=H(x,z),L=[],sk=BODY_SKIN[(R()*5)|0],cl=kind==='burnt'?'#2a2420':BODY_CLOTH[(R()*6)|0],skin=kind==='burnt'?'#3a302a':sk;
  L.push(part(cyl(.32,.34,1.1,8),cl,{p:[0,.3,0],r:[Math.PI/2,0,0]}));L.push(part(new THREE.SphereGeometry(.3,8,6),skin,{p:[0,.32,.78]}));
  L.push(part(cyl(.09,.09,.6,5),skin,{p:[.38,.18,.2],r:[Math.PI/2,0,.6]}));L.push(part(cyl(.09,.09,.6,5),skin,{p:[-.42,.18,.05],r:[Math.PI/2,0,-.9]}));
  if(kind==='laid'){L.push(part(box(.9,.06,1.9),'#e8e0cc',{p:[0,.62,.1]}));L.push(part(new THREE.SphereGeometry(.09,5,4),'#c84a6a',{p:[.3,.68,-.2]}))}
  if(kind==='arrows')for(let i=0;i<3;i++)L.push(part(cyl(.015,.015,.7,4),'#6b4b33',{p:[(R()-.5)*.3,.75,(R()-.5)*.6],r:[.5+R()*.4,0,(R()-.5)*.6]}));
  if(kind==='face')L.push(part(box(.08,.08,1.4),PAL.timber,{p:[.7,.06,-.3],r:[0,.8,0]}));
  if(kind==='squirrels'){for(let i=0;i<5;i++){const a=i/5*TAU+R(),d=.9+R()*.5,sx=Math.sin(a)*d,sz=Math.cos(a)*d+.1;
      L.push(part(new THREE.SphereGeometry(.11,6,5),'#8a5a32',{p:[sx,.12,sz]}));L.push(part(new THREE.SphereGeometry(.07,6,5),'#8a5a32',{p:[sx,.27,sz+.06]}));L.push(part(cone(.08,.3,5),'#a06a3a',{p:[sx,.24,sz-.14],r:[-.7,0,0]}))}
    L.push(part(new THREE.SphereGeometry(.11,6,5),'#8a5a32',{p:[0,.72,.1]}));L.push(part(new THREE.SphereGeometry(.06,5,4),'#5a3a1e',{p:[.6,.05,-.6]}))}
  const m=propMesh(L);m.position.set(x,y,z);m.rotation.y=r;m.castShadow=false;return m}
function graveMesh(x,z,r){const y=H(x,z),m=propMesh([part(new THREE.SphereGeometry(.7,8,5),'#4a3c2f',{p:[0,-.25,0],r:[0,r,0]}),part(box(.08,1,.08),PAL.timber,{p:[0,.5,-.35]}),part(box(.5,.08,.08),PAL.timber,{p:[0,.7,-.35]})]);
  m.scale.set(1,.8,1.5);m.position.set(x,y,z);m.rotation.y=r;return m}
function crowMesh(){return propMesh([part(box(.18,.12,.4),'#141214',{}),part(box(.75,.03,.22),'#1c1a1c',{p:[0,.04,0]}),part(cone(.05,.14,4),'#3a3020',{p:[0,0,.26],r:[Math.PI/2,0,0]})])}
// a burnt-out house: broken black walls, fallen beams, an ash heap and a chimney that is still standing
function ruinHouse(hx,hz,ry,R,w,d){const K=kit(BW,hx,hz,ry),CH=['#2a2421','#3b322c','#332b26'];
  K.add(new THREE.BoxGeometry(w+.42,1.6,d+.42,3,1,3),PAL.stone,{p:[0,-.5,0],j:.05,v:.08});
  for(const[side,len,ax]of[[d/2,w,'x'],[-d/2,w,'x'],[w/2,d,'z'],[-w/2,d,'z']]){const n=3;for(let i=0;i<n;i++){if(R()<.18)continue;const seg=len/n,hh=.5+R()*2.1,o=-len/2+seg*(i+.5);
      K.add(box(ax==='x'?seg:.22,hh,ax==='x'?.22:seg),CH[(R()*3)|0],{p:ax==='x'?[o,.3+hh/2,side]:[side,.3+hh/2,o],j:.03,v:.1})}}
  for(let i=0;i<3;i++)K.add(box(.18,.18,w*.9),'#1c1714',{p:[(R()-.5)*w*.6,.5+R()*.4,(R()-.5)*d*.5],r:[(R()-.5)*.5,R()*TAU,(R()-.5)*.4]});
  K.add(cone(Math.min(w,d)*.42,.7,7),'#4a4642',{p:[0,.55,0],j:.06});K.add(box(.95,4.3,1.05),'#5a5550',{p:[w/2-.2,2.3,-d*.2],j:.04,v:.06});
  K.box(0,0,w,d,1.8)}
// a cart wrecked on the road, sometimes with its driver
function wreckCart(x,z,r,R){const K=kit(BW,x,z,r);K.add(box(1.6,.12,2.6),PAL.timber,{p:[0,.55,0],r:[0,0,.5],v:.08});K.add(box(.1,.6,2.6),PAL.timber,{p:[.8,.85,0],r:[0,0,.5]});
  K.add(cyl(.55,.55,.12,10),'#3b2c20',{p:[-.9,.55,.8],r:[0,0,Math.PI/2]});K.add(cyl(.55,.55,.12,10),'#3b2c20',{p:[.6,.12,-1.3],r:[Math.PI/2,.3,0]});
  for(let i=0;i<3;i++)K.add(box(.5,.4,.5),'#7a6046',{p:[(R()-.5)*3,.2,(R()-.5)*3],r:[0,R()*TAU,0]});K.circ(0,0,1.4)}
function stump(x,z,s,R){const K=kit(BW,x,z,R()*TAU);K.add(cyl(.22*s,.28*s,.5,7),'#5b4330',{p:[0,.2,0],v:.1});K.add(cyl(.2*s,.2*s,.02,7),'#c9a97c',{p:[0,.46,0]});
  if(R()<.4)K.add(cyl(.15*s,.15*s,2.6*s,6),'#5b4330',{p:[1.5*s,.15,0],r:[0,0,Math.PI/2]});K.circ(0,0,.3*s)}
// a crew of torchbearers setting a village alight, led by a captain
function spawnCrew(x,z,lvl,R){const sq={m:[]},lead=new Foe('yes_captain',x,z,sq,lvl);sq.m.push(lead);sq.lead=lead;const n=4+Math.floor(R()*3);
  for(let i=0;i<n;i++){const a=i/n*TAU+R()*.4,r=4+R()*6;sq.m.push(new Foe(i===n-1?'yes_archer':'yes_torch',x+Math.sin(a)*r,z+Math.cos(a)*r,sq,lvl))}return sq}
