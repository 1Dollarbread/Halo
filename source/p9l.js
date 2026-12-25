
/* ===================== the Heralds and the deep north =====================
   G.P.T.'s four Heralds are his generals, one in each stronghold. Each is a boss with its own way of fighting:
     Praise     a giant peacock: pecks, rakes with his feet, calls a chorus of Yesmen and, wounded, shrieks at everyone near.
     Ash        a sky dragon: dives to bite and burn, and rings the ground with fire where it slams down.
     Hunger     a starved giant bull: charges across the field, heals from every wound he gives, and calls wolves when hurt.
     Certainty  a marble god: raises a ward that turns aside all but heavy blows (a heavy blow shatters it) and throws spears.
   Bosses grow tougher for every Warden who comes to fight them, and rage at half health.
   A fallen Herald stays fallen for the whole party and weakens G.P.T. for the rest of the war:
     Praise: smaller squads with no drummers.  Ash: every village not yet burning burns 6 hours later.
     Hunger: the felling of the woods stops.   Certainty: counterattacks come weaker and cost less ground.
   Each also pushes its stronghold's land 50 toward the Wardens and leaves a weapon no one else carries.
   Deep in the north (past roughly half way to the spire) the Yesmen bring cyclopes and ogre knights, and gaunt hounds
   run where wolves did. */
Object.assign(WPN,{
  chorus:{n:'Chorus blade',dmg:1.45,reach:.3,arc:1.2,st:1.1,dur:160,unique:true},
  ashbrand:{n:'Ashbrand',dmg:1.25,reach:0,arc:1.1,st:1,dur:140,burn:.6,unique:true},
  hungerfang:{n:'Hungerfang',dmg:1.05,reach:-.3,arc:.95,st:.7,dur:150,bleed:.6,unique:true},
  certainty:{fx2:'His attacks come weaker, and people never quite give in to him again.',n:'Spear of Certainty',dmg:1.25,heavy:1.5,reach:1.3,arc:.7,st:1.1,dur:150,shieldBreak:true,unique:true}});
// meshes for the Heralds' weapons (wpnMesh asks here first)
function uniqueMesh(t,g){const L=[],gold='#c9a45c';
  if(t==='chorus'){L.push(part(cyl(.026,.03,.24,6),'#3a2a1c',{p:[0,-.02,0]}),part(box(.34,.05,.06),gold,{p:[0,.1,0]}),part(box(.08,1.05,.014),'#f4efe2',{p:[0,.66,0]}),part(cone(.04,.14,4),'#f4efe2',{p:[0,1.25,0],s:[1,1,.3]}))}
  else if(t==='ashbrand'){L.push(part(cyl(.024,.028,.22,6),'#1c1714',{p:[0,-.02,0]}),part(box(.24,.04,.05),'#5a2a1a',{p:[0,.09,0]}),part(box(.07,.86,.014),'#2a2421',{p:[0,.55,0]}),part(box(.02,.8,.018),HC(3.2,1.1,.3),{p:[0,.55,0]}))}
  else if(t==='hungerfang'){L.push(part(cyl(.02,.024,.16,6),'#3a2a22',{p:[0,-.01,0]}),part(box(.12,.03,.035),'#5a4a3a',{p:[0,.08,0]}),part(cone(.05,.5,4),'#e8e0cc',{p:[0,.36,0],s:[1,1,.35]}))}
  else if(t==='certainty'){L.push(part(cyl(.022,.026,2.2,6),'#e8e0cc',{p:[0,.7,0]}),part(cone(.06,.34,4),gold,{p:[0,1.95,0]}),part(box(.14,.05,.05),gold,{p:[0,1.75,0]}))}
  else return null;g.add(propMesh(L));return g}
const HERALD_KEYS=['praise','ash','hunger','certainty'];
const HERALD={praise:{n:'the Herald of Praise',wpn:'chorus',fx:'Squads come smaller now, and no drums beat for them.'},
  ash:{fx2:'He finds it harder to march on your towns, and comes less often.',n:'the Herald of Ash',wpn:'ashbrand',fx:'The fires slow: every village not yet burning has six more hours.'},
  hunger:{n:'the Herald of Hunger',wpn:'hungerfang',fx:'The felling stops. The woods that stand will keep standing.'},
  certainty:{n:'the Herald of Certainty',wpn:'certainty',fx:'His counterattacks come weaker, and cost less ground.'}};
// a ring of burst light on the ground (the slams)
function ringFx(x,z,r,c){for(let i=0;i<24;i++){const a=i/24*TAU;emit(x+Math.sin(a)*r*.5,H(x,z)+.3,z+Math.cos(a)*r*.5,{n:1,c,sp:r*1.4,up:.6,life:.55,size:.18,grav:2,spread:.1})}}
// summon helpers for bosses: their adds count toward a cap so a long fight stays fair
function bossAdds(f,type,n,cap){const alive=FOES.filter(q=>q.summoner===f&&!q.dead).length;if(alive>=cap)return;const sq=f.squad||{m:[]};
  for(let i=0;i<Math.min(n,cap-alive);i++){const a=Math.random()*TAU,r=4+Math.random()*3,q=new Foe(type,f.x+Math.sin(a)*r,f.z+Math.cos(a)*r,sq,f.lvl*.8);q.summoner=f;q.state='fight';sq.m.push(q);ringFx(q.x,q.z,2,[2.4,2,1.4])}}
const BOSS_BASE={sp:3.3,rad:.8,scale:1.75,drop:1,poise:170,aggro:28,boss:true};
Object.assign(FOE_DEF,{
  herald_praise:Object.assign({},BOSS_BASE,{n:'The Herald of Praise',hp:1100,herald:'praise',look:{top:'#f6f1e2',bot:'#c9a45c',head:'hood'},wpn:'chorus',claws:true,scale:2.5,rad:1.45,xp:600,
    atk:[{a:'l1',r:5.4,dmg:22,arc:1.2},{a:'l2',r:5.2,dmg:22,arc:1.6},{a:'hv',r:6,dmg:36,arc:1.8}],
    rage:[{a:'hv',r:6.6,dmg:28,aoe:true}],
    special(f,dt){f.sT=(f.sT||6)-dt;if(f.sT<=0){f.sT=f.rage?10:14;bossAdds(f,Math.random()<.5?'yes_blade':'yes_spear',3,5);callout('"Praise him!" The chorus answers.');for(const q of FOES)if(q.summoner===f)q.buff=4}}}),
  herald_ash:Object.assign({},BOSS_BASE,{n:'The Herald of Ash',hp:1000,herald:'ash',look:{top:'#3a302a',bot:'#7a2a1a',head:'hood'},wpn:'ashbrand',claws:true,rad:1.4,scale:2.4,xp:600,
    atk:[{a:'l1',r:5.4,dmg:18,arc:1.5,burn:4},{a:'l2',r:5.4,dmg:18,arc:1.5,burn:4},{a:'hv',r:6.5,dmg:22,aoe:true,burn:5}],
    rage:[{a:'hv',r:7,dmg:24,aoe:true,burn:6}],
    special(f,dt){if(Math.random()<dt*8)emit(f.x+(Math.random()-.5)*1.4,f.y+1+Math.random()*2.2,f.z+(Math.random()-.5)*1.4,{n:1,c:[3.2,1.3,.4],sp:.4,up:1.8,grav:1,life:.9,size:.22,spread:.4})}}),
  herald_hunger:Object.assign({},BOSS_BASE,{n:'The Herald of Hunger',hp:1200,herald:'hunger',look:{top:'#5a4a3a',bot:'#3a2a22',head:'hood'},wpn:'hungerfang',claws:true,scale:2.5,rad:1.95,xp:600,sp:3.9,
    atk:[{a:'l1',r:5.9,dmg:20,arc:1.5,bleed:3,drain:.03},{a:'l2',r:5.9,dmg:20,arc:1.5,bleed:3,drain:.03},{a:'hv',r:9.5,dmg:30,arc:.8,wind:.8,dur:1.3,charge:true,drain:.05}],
    rage:[{a:'hv',r:10,dmg:34,arc:.9,wind:.65,dur:1.2,charge:true,drain:.06}],
    special(f,dt){if(f.hp<f.max*.7){f.sT=(f.sT||4)-dt;if(f.sT<=0){f.sT=18;bossAdds(f,NL.W&&NL.W.north(f.z)>.6?'gaunt':'wolf',2,4);callout('He calls, and the hungry come.')}}}}),
  herald_certainty:Object.assign({},BOSS_BASE,{n:'The Herald of Certainty',hp:1000,herald:'certainty',look:{top:'#dcd6c6',bot:'#3c3a46',head:'hood'},wpn:'certainty',scale:2.7,rad:1.2,xp:600,
    ranged:{min:8,max:18,cd:3.4,dmg:20,speed:30},atk:[{a:'l3',r:6,dmg:26,arc:.8},{a:'l1',r:4.6,dmg:20,arc:1.4}],rage:[{a:'hv',r:6.4,dmg:30,aoe:true}],
    // the ward: up for 7 seconds, down for 6; only a heavy blow gets through it (and breaks it)
    special(f,dt){f.wT=(f.wT==null?3:f.wT)-dt;if(f.wT<=0){f.ward=!f.ward;f.wT=f.ward?7:(f.rage?4:6);if(f.ward){ringFx(f.x,f.z,3,[2.2,2.2,2.6]);if(Math.hypot(P.x-f.x,P.z-f.z)<30)callout('His ward rises. Only a heavy blow will break it.')}}}}),
  yes_brute:{n:'Cyclops',hp:260,sp:2.9,rad:.7,scale:1.5,look:{top:'#d9d2c2',bot:'#4a4448',head:'hood'},wpn:'mace',drop:.5,poise:120,aggro:16,
    atk:[{a:'hv',r:3.5,dmg:30,arc:1.3},{a:'hv',r:4.2,dmg:24,aoe:true}],xp:55},
  pale_knight:{n:'Ogre knight',hp:190,sp:3.4,rad:.5,scale:1.2,look:{top:'#efeae0',bot:'#8d9094',head:'hood'},wpn:'spear',drop:.5,poise:70,aggro:18,shield:.85,
    atk:[{a:'l3',r:3.8,dmg:22,arc:.8,bleed:3},{a:'l1',r:2.6,dmg:16,arc:1.3}],xp:45},
  gaunt:{n:'Gaunt hound',hp:120,sp:7,rad:.75,scale:1.45,beast:'gaunt',drop:0,poise:40,aggro:22,
    atk:[{a:'bite',r:2.7,dmg:18,arc:1.3,bleed:3,wind:.4,dur:.85}],xp:30}});
// a Herald's crown: a pale halo that glows while the ward (or the rage) is up
function heraldCrown(f){if(f.rig.skel){return}if(f.rig.ownCrown){f.crown=f.rig.ownCrown;return}const m=propMesh([part(new THREE.TorusGeometry(.32,.04,6,18),'#f3e6c8',{r:[Math.PI/2,0,0]}),...[0,1,2,3,4].map(i=>part(cone(.05,.2,4),'#c9a45c',{p:[Math.sin(i/5*TAU)*.32,.1,Math.cos(i/5*TAU)*.32]}))]);m.position.y=.34;(f.rig.head||f.rig.root).add(m);f.crown=m}

const Heralds={spawned:new Map(),known:null,t:0,
  key(s){const m=/Praise|Ash|Hunger|Certainty/.exec(s.name);return m?m[0].toLowerCase():null},
  site(k){return NL.W&&NL.W.sites.find(s=>s.k==='stronghold'&&this.key(s)===k)},
  deadAt(k){const v=(Party.cur().heralds||{})[k];return v==null?null:v/3600},
  dead(k){return this.deadAt(k)!=null},
  // each second: spawn a Herald for the nearest Warden, cheer the fallen, keep the boss bar
  update(){const now=performance.now();if(now-this.t<1000)return;this.t=now;const W=NL.W;if(!W)return;
    const dead=new Set(HERALD_KEYS.filter(k=>this.dead(k)));if(!this.known)this.known=dead;
    for(const k of dead)if(!this.known.has(k)){this.known.add(k);if(G.mode==='play'){showBanner(HERALD[k].n.replace(/^the /,'The '),'has fallen. '+(rules2()&&HERALD[k].fx2||HERALD[k].fx),5200,'#ffd27a');Snd.bell()}
      if(this.known.size===4&&G.mode==='play')setTimeout(()=>callout('All four Heralds have fallen. The spire stands alone.'),5600)}
    if(!NLH.on||Endgame.won())return;
    for(const k of HERALD_KEYS){if(dead.has(k))continue;const s=this.site(k);if(!s)continue;const key='herald-'+k;
      if(k==='hunger'&&W.ru===2){Gran.bull(key);continue}if(k==='ash'&&W.ru===2){Works.drake(key);continue}if(W.ru===2&&Places.herald(k)&&Places.herald(k).boss){Places.herald(k).boss(key);continue}const g=this.spawned.get(key);if(g&&g.m.every(f=>f.gone&&!f.dead))this.spawned.delete(key);
      if(this.spawned.has(key)||NLNet.takenBy(key)||!Missions.near(s.x,s.z,120))continue;
      const n=Math.max(1,NLNet.pl.filter(T=>!T.comp&&Math.hypot(T.x-s.x,T.z-s.z)<130).length),sq={m:[]},lvl=W.north(s.z)+.2,h=new Foe('herald_'+k,s.x,s.z-4,sq,lvl);
      h.max=h.hp=Math.round(h.max*(1+.6*(n-1)));h.cdK=.7;h.home={x:s.x,z:s.z-4};sq.m.push(h);sq.lead=h;heraldCrown(h);
      for(let i=0;i<2;i++)sq.m.push(new Foe('yes_captain',s.x+(i?5:-5),s.z,sq,lvl-.1));for(const f of sq.m)f.group=null;this.spawned.set(key,sq)}},
  // a Herald falls on the screen of the Warden whose computer ran it
  slain(f){const k=f.D.herald,s=this.site(k);Party.act({k:'herald',key:k});Party.note(`slew ${HERALD[k].n}`);News.send(`slew ${HERALD[k].n}`,0);if(s){const t=NL.W.terrAt(s.x,s.z);Ctrl.push(t,NL.W.ru===2?100-Ctrl.value(t):50)}},
  // the big health bar for the nearest Herald (yours or a copy of a friend's)
  bar(){let b=null,bd=48;if(NLH.on)for(const f of FOES){if(!f.D.boss||f.dead||f.gone||Gran.hidden(f))continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<bd){bd=d;b=f}}
    if(!b){if(this.barOn){this.barOn=false;show('boss',false)}return}if(!this.barOn){this.barOn=true;show('boss',true)}
    const n=b.D.n+(b.ward?' \u00b7 warded':b.rage?' \u00b7 enraged':'');if($('bossN').textContent!==n)$('bossN').textContent=n;$('bossFill').style.transform=`scaleX(${clamp(b.hp/b.max,0,1)})`;
    if(b.crown)b.crown.visible=true;$('boss').classList.toggle('warded',!!b.ward)}};
