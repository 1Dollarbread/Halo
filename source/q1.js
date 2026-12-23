
/* ===================== G.P.T. hits back =====================
   Worlds played by "land you claim": now and then, and only while somebody is playing, he marches on one place the party
   holds. Everyone hears about it once. There are 15 minutes of play to get there; if nobody comes he takes that patch of
   land back, and it can be freed again like the first time.
   Turning up starts the fight. His raiders come in from outside (through a gate, in a town), head for the Wardens' flag and
   pull it down while nobody stands by it. Beat every wave and the place is held; let the flag come down and it is lost.
   Leave, or fall, and the raiders you did not beat are waiting when you return.
   The party's record keeps each attack in "ca": attack number -> territory + 1000 x the minute of play it was announced.
   The rest is worked out from the seed, so everyone sees the same attack. Ash's fall makes them rarer, Certainty's weaker. */
const RAID_TIME=.25,RAID_GRACE=.25,RAID_HOLD=.4,RAID_PULL=95,
 RAID_THANKS=["You came back. I told them you'd come back.","I watched from the cellar window. You were magnificent. You also broke a barrel.","They were this close to the flag. This close. I nearly went out there with a ladle.","He'll be cross about that. Good.","Shop's open, Warden. Bandages are on the house. We've only the one house."];
const Raid={pull:0,pid:null,seen:new Set(),told5:new Set(),was:null,thanks:new Set(),t:0,
  key(){let k=-1;for(const i in Party.cur().ca||{})if(+i>k)k=+i;return k},
  // the newest attack in the record, finished or not
  last(){const i=this.key();if(i<0)return null;const v=Party.cur().ca[i],W=NL.W,t=W&&W.terr[v%1000];return t?{i,id:'raid-'+i,t,s:W.sites[t.site],at:Math.floor(v/1000)/60}:null},
  // the attack under way now, if any
  now(){if(!NL.W||NL.W.ru!==2||!rules2()||Endgame.won())return null;const e=this.last();return e&&!Missions.done(e.id)&&e.t.owner==='party'?e:null},
  on(s){const e=this.now();return!!e&&e.s===s},
  left(e){return Math.max(0,Math.round((e.at+RAID_TIME-Burn.hours())*3600))},
  clock(e){const n=this.left(e);return`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`},
  waves(e){return e.s.k==='town'?3:2},
  order(){const e=this.now();if(!e)return null;const s=e.s,big=s.k==='town';return{id:e.id,k:'raid',site:s.id,t:e.t.id,x:s.x,z:s.z,big,waves:this.waves(e),r:big?112:80,lvl:NL.W.north(s.z)+.08,title:`Defend ${s.name}`,who:'Anyone'}},
  // hours of play between attacks: about 40 to 75 minutes, a little quicker the more you hold, rarer once Ash has fallen
  gap(i){const W=NL.W,own=W.terr.filter(t=>t.owner==='party').length/W.terr.length;return(.68+NLGen.hash(i,5,W.seed,61)*.58)*(1-.25*own)*(Heralds.dead('ash')?1.6:1)},
  // is anyone we know of within r of a place?
  anyone(s,r){if(NLH.on&&Math.hypot(P.x-s.x,P.z-s.z)<r)return true;for(const[,a]of NLNet.north())if(Math.hypot(a.x-s.x,a.z-s.z)<r)return true;return false},
  // places he could march on: held for a while, not hit last time, and (when there are any) on the edge of our land
  picks(){const W=NL.W,h=Burn.hours(),e=this.last(),L=W.terr.filter(t=>{const k=W.sites[t.site].k;return(k==='village'||k==='town')&&t.owner==='party'&&h-Ctrl.since(t)/3600>=RAID_HOLD&&!(e&&e.t===t&&W.terr.filter(q=>q.owner==='party').length>3)}),edge=L.filter(t=>[...W.nb[t.id]].some(n=>W.terr[n].owner!=='party'));return edge.length?edge:L},
  // the keeper of the party's clock starts attacks, and marks the ones nobody answered
  keep(){const W=NL.W,h=Burn.hours(),e=this.now();if(e){if(h<e.at+RAID_TIME)return;const ph=Missions.phase(e.id);if(ph>0&&(this.anyone(e.s,230)||h<e.at+RAID_TIME+RAID_GRACE))return;this.lose(e);return}
    if(!NLH.on&&![...NLNet.north()].length)return;const l=this.last(),i=l?l.i+1:0;if(l&&h<l.at+this.gap(i))return;
    // not in the middle of something: freeing a place, a siege, a story, or a morning in Oda's mill
    if(Tale.on||Cut.on||Mill.in||[...NLNet.north()].some(([,a])=>a.x<-4500)||Battle.st||Missions.list().some(m=>m.k==='lib'&&Missions.phase(m.id)>0&&this.anyone(m,260)))return;
    const L=this.picks();if(!L.length)return;const towns=L.filter(t=>W.sites[t.site].k==='town'),vil=L.filter(t=>W.sites[t.site].k!=='town'),q=NLGen.hash(i,7,W.seed,62),C=towns.length&&(!vil.length||q<.34)?towns:vil;this.start(C[Math.floor(NLGen.hash(i,9,W.seed,63)*C.length)],i)},
  start(t,i){if(i==null)i=this.key()+1;Party.act({k:'ca',i,tid:t.id+1000*Math.floor(Burn.hours()*60)});Missions.cacheKey=''},
  lose(e){const v=Ctrl.value(e.t),to=Heralds.dead('certainty')?50:0;Ctrl.push(e.t,to-v);Party.act({k:'done',id:e.id});Party.note(`took ${e.s.name} back`,{id:'raid-lost-'+e.i,who:'G.P.T.'});Missions.cacheKey=''},
  // where a wave comes in: just outside a gate, or for a village the clearest way in from his side
  way(m,n){const W=NL.W,s=W.sites[m.site];if(!this._w||this._w.id!==m.id)this._w={id:m.id,a:[]};const A=this._w.a;if(A[n]!=null)return A[n];const nb=[...W.nb[m.t]].map(i=>W.terr[i]).filter(t=>t.owner!=='party').sort((a,b)=>a.id-b.id),q=nb.length?nb[(n-1)%nb.length]:{x:W.spire.x,z:W.spire.z},want=Math.atan2(q.x-s.x,q.z-s.z),by=a=>Math.abs(angD(a,want));
    if(m.big){const G=townPlan(s,W).gates.slice().sort((a,b)=>by(a)-by(b));return A[n]=G[(n-1)%G.length]}
    let best=want,bs=1e9;for(let i=0;i<20;i++){const a=want+(i%2?1:-1)*Math.ceil(i/2)*TAU/20;let c=by(a)*3;for(let r=6;r<=50;r+=1.5){const x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,y=W.h(x,z);if(y<W.WATER+.3)c+=4;else if(NL.inside(x,y+1,z,.6))c+=2}if(c<bs){bs=c;best=a}}return A[n]=best},
  from(m,n){const s=NL.W.sites[m.site],a=this.way(m,n),r=m.big?79:50;return{x:s.x+Math.sin(a)*r,z:s.z+Math.cos(a)*r,a}},
  side(m,n){const a=this.way(m,n),N=['south','south-east','east','north-east','north','north-west','west','south-west'];return N[((Math.round(a/(TAU/8))%8)+8)%8]},
  spawn(m,n,p,R){const lv=m.lvl,x=p.x,z=p.z,weak=Heralds.dead('certainty')?1:0,L=[],one=(t,l,dx,dz)=>{const sq={m:[]};sq.m.push(new Foe(t,x+dx,z+dz,sq,l));L.push(sq)};
    if(n<m.waves){L.push(spawnSquad(x,z,lv,R,(m.big?5:4)-weak));one('yes_torch',lv,3,1);if(m.big&&n===2){one('yes_archer',lv,-3,2);if(!weak)one('yes_archer',lv,4,-2)}}
    else{const sq=spawnSquad(x,z,lv+.1,R,(m.big?5:4)-weak);if(sq.lead.type!=='yes_captain'){const c=new Foe('yes_captain',x,z,sq,lv+.1);sq.m.unshift(c);sq.lead=c}L.push(sq);if(!weak||m.big)one('yes_brute',lv+.05,4,0);if(m.big&&!weak)one('yes_shield',lv,-4,0);if(m.big&&lv>.4)one('pale_knight',lv,0,4)}
    const g={m:L.flatMap(q=>q.m),lead:L[0].lead||null},s=NL.W.sites[m.site],gate={x:s.x+Math.sin(p.a)*(m.big?60:30),z:s.z+Math.cos(p.a)*(m.big?60:30)};for(const f of g.m)this.march(f,gate);return g},
  // battle: the engine leaves them alone however far off the nearest Warden is (Raid.update takes them away itself)
  march(f,gate){f.battle=true;f.raid=gate;f.home={x:gate.x,z:gate.z};f.state='return'},
  need(m,W,grp){const ph=Missions.phase(m.id);if(ph===0){if(NLH.on&&P.act!=='dead'&&Math.hypot(P.x-m.x,P.z-m.z)<m.r){Party.act({k:'prog',id:m.id,ph:1});Missions.cacheKey='';News.send(`is defending ${W.sites[m.site].name}. Come and help!`,0,true)}return}
    if(ph>m.waves||!Missions.near(m.x,m.z,190))return;const p=this.from(m,ph),R=W.chunkRng((m.x|0)+ph*17,m.z|0,91+ph);grp('wave'+ph,()=>this.spawn(m,ph,p,R),p.x,p.z);
    // survivors of a fight someone left come back as plain groups: set them marching again
    const g=Missions.spawned.get(m.id+':wave'+ph);if(g)for(const f of g.m)if(!f.raid){const s=W.sites[m.site],r=m.big?60:30;this.march(f,{x:s.x+Math.sin(p.a)*r,z:s.z+Math.cos(p.a)*r})}},
  group(m){return Missions.spawned.get(m.id+':wave'+Missions.phase(m.id))},
  cleared(m,g){const n=+g.role.slice(4);if(n<m.waves){Party.act({k:'prog',id:m.id,ph:n+1});Missions.cacheKey='';return}
    const s=NL.W.sites[m.site],lv=1+NL.W.north(m.z);Camp.bundle(m.big?{iron:[5,9],coins:[14,22],wood:[4,8],flesh:[2,4]}:{iron:[3,5],coins:[7,11],wood:[3,5]},P.x-1.2,P.z-.8);Gear.dropArrows(5+Math.floor(Math.random()*5),P.x+1,P.z+1);if(m.big||Math.random()<.5)Gear.dropPot(POT_KEYS[Math.floor(Math.random()*POT_KEYS.length)],P.x,P.z-1.2);Missions.finish(m,(m.big?650:320)*lv,`held ${s.name} against G.P.T.`)},
  // a few words for the top right of the screen
  line(m){const ph=Missions.phase(m.id);if(!ph)return`Get there and defend it \u00b7 ${this.clock(this.now())} left`;if(this.pull>.02&&this.pulling)return`They are pulling the flag down! ${Math.round(this.pull*100)}%`;const g=this.group(m),n=g?g.m.filter(f=>!f.dead).length:0;return`Wave ${Math.min(ph,m.waves)} of ${m.waves} from the ${this.side(m,Math.min(ph,m.waves))}`+(n?` \u00b7 ${n} left`:'')},
  // the arrow leads to the place, then to the nearest raider
  target(m){const g=Missions.phase(m.id)&&this.group(m);let b=null,bd=1e9;if(g)for(const f of g.m)if(!f.dead){const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<bd){bd=d;b=f}}return b?{x:b.x,z:b.z,y:2.4}:{x:m.x,z:m.z,y:2.4}},
  // every frame: the flag. Raiders beside it with no Warden near bring it down; it climbs back once they are driven off
  tick(dt){const e=this.now();if(!e||!NLH.on||!Missions.phase(e.id)){this.pull=0;this.pulling=false;return}if(this.pid!==e.id){this.pid=e.id;this.pull=0}
    const s=e.s,f=Flags.at(s);if(Math.hypot(P.x-s.x,P.z-s.z)>230){this.pulling=false;return}let foe=0;for(const q of FOES)if(!q.dead&&(q.remote||q.raid)&&Math.hypot(q.x-f.x,q.z-f.z)<7)foe++;
    const up=a=>a.act!=='dead'&&a.act!=='down'&&Math.hypot(a.x-f.x,a.z-f.z)<11,us=up(P)||[...NLNet.north()].some(([,a])=>up(a));this.pulling=foe>0&&!us;this.pull=clamp(this.pull+(this.pulling?dt/RAID_PULL:foe?0:-dt/30),0,1);
    const o=Flags.props.get(s.id);if(o)o.cloth.position.y=lerp(FLAG_HIGH,FLAG_LOW,this.pull);
    if(this.pulling&&!this.warned){this.warned=true;callout('They have reached the flag! Get to it.')}else if(!foe)this.warned=false;
    const g=Missions.spawned.get(e.id+':wave'+Missions.phase(e.id));if(this.pull>=1&&g&&g.m.some(q=>!q.dead&&!q.remote)){this.lose(e);this.pull=0}},
  update(){if(!NL.W||NL.W.ru!==2||!rules2())return;
    // attacks are numbered per world: a different world starts with nothing heard yet
    {const k=Party.cur().code+'/'+NL.W.seed;if(this.wk!==k){this.wk=k;this.seen.clear();this.told5.clear();this.thanks.clear();this.was=null;this.pull=0;this.pid=null}}
    if((Net.mode==='solo'||Net.host)&&Party.on)this.keep();const e=this.now(),play=G.mode==='play';
    // everyone hears of it once, and once more if it is still unanswered with five minutes to go
    if(e&&play&&!this.seen.has(e.id)){this.seen.add(e.id);if(NLH.on){showBanner(`G.P.T. marches on ${e.s.name}`,`Get there within ${Math.max(1,Math.ceil(this.left(e)/60))} minutes to defend it. If nobody comes he takes it back.`,5200,'#ff8a5a');Snd.horn()}else callout(`G.P.T. is marching on ${e.s.name} in the north.`)}
    if(e&&play&&NLH.on&&!Missions.phase(e.id)&&this.left(e)<300&&!this.told5.has(e.id)){this.told5.add(e.id);callout(`${e.s.name} has five minutes left.`)}
    // the waves, for everyone close by
    const w=this.was,ph=e?Missions.phase(e.id):0,close=s=>NLH.on&&play&&Math.hypot(P.x-s.x,P.z-s.z)<260;
    if(e&&(!w||w.id!==e.id||w.ph!==ph)){if(ph&&close(e.s)){const m=this.order(),d=this.side(m,Math.min(ph,m.waves));if(ph===1){showBanner(`Defend ${e.s.name}`,`Raiders are coming from the ${d}. Don't let them pull down the flag by the well.`,4600,'#ff8a5a');Snd.horn()}else callout(ph===m.waves?`The last wave is coming from the ${d}, with a captain.`:`Beaten back. More are coming from the ${d}.`)}}
    // how it ended
    if(w&&(!e||e.id!==w.id)&&Missions.done(w.id)&&play){const s=w.s,held=w.t.owner==='party';if(held){this.thanks.add(s.id);if(close(s)){showBanner(`${s.name} is held`,'He pulls back. The flag still flies.',4200,'#ffd27a');Snd.bell()}else toast(`${s.name} was held against G.P.T.`)}
      else{for(const g of[...Missions.spawned.values()])if(g.mission===w.id)for(const f of g.m)if(!f.dead)f.battle=false;this.fallen(s);if(NLH.on)showBanner(`${s.name} has fallen`,'Everyone got to the cellars in time. You can free it again whenever you like.',4600,'#ff8a5a');else callout(`G.P.T. took ${s.name} back.`)}}
    if(e||!w||Missions.done(w.id))this.was=e?{id:e.id,ph,s:e.s,t:e.t}:null;
    // nobody left near the fight: take the raiders away (Missions keeps the ones still standing for next time)
    for(const g of Missions.spawned.values())if(/^raid-/.test(g.mission||'')){const s=e&&g.mission===e.id?e.s:null;if(!s||!this.anyone(s,230))for(const f of g.m)if(!f.dead&&!f.gone&&(s||Math.hypot(f.x-P.x,f.z-P.z)>70))f.dispose();if(s)for(const f of g.m)if(!f.dead&&f.raid&&f.state!=='fight'&&f.state!=='flee'&&f.state!=='alert'){const F=Flags.at(s);if(f.home.x!==F.x&&(Math.hypot(f.x-f.raid.x,f.z-f.raid.z)<6||Math.hypot(f.x-F.x,f.z-F.z)<Math.hypot(f.raid.x-F.x,f.raid.z-F.z)))f.home=F;if(Math.hypot(f.x-f.home.x,f.z-f.home.z)>4)f.state='return'}}},
  // his guards come back to a place he has taken again
  fallen(s){const W=NL.W,r=s.k==='town'?80:40,C=NL.CH;for(const k of[...NL.cleared]){const p=String(k).split(':')[0].split(','),x=(+p[0]+.5)*C,z=(+p[1]+.5)*C;if(Math.abs(x-s.x)<r+C/2&&Math.abs(z-s.z)<r+C/2)NL.cleared.delete(k)}},
  clear(){this.pull=0;this.pulling=false;this.was=null}};
