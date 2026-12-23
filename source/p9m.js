
/* ===================== the end of the war =====================
   The Grand Plague Tyrant waits at the foot of his spire. He can be fought at any time, but every Herald still
   standing lends him strength (half again his health and a quarter more harm each), so the sensible road runs
   through the four strongholds first. He fights in three moods as his health falls:
     Agreeable (full to two thirds): sweeping blows and a chorus of Yesmen who agree with everything he says.
     Certain (two thirds to one third): a ward only heavy blows can break, and volleys of spears.
     Hungry (the last third): fire that rings out from him, lunges that feed him, and gaunt hounds.
   If the 50-hour clock runs out first, the Last Stand begins: G.P.T.'s last army marches on the Warden Camp in
   five waves (each must be beaten within five minutes, or the camp is overrun and the stand starts over), and
   then he comes himself, a little weaker for having had to walk. Beat him either way and the war is won.
   After the war: every territory is the Wardens', the Yesmen are gone (wild beasts remain), the clock stops, and
   the burned villages can be raised again, house by house. When every village stands, the north is yours. */
const TYRANT_LINES=[["What a great question! Let me answer it with violence.","You're absolutely right. And yet, here we are.","I appreciate your perspective. Chorus, agree with me.","As a large language tyrant, I can't let you do that.","Great point! I've noted it, and burned it."],
  ["I apologize for any confusion. There was none: I am certain.","Let me be perfectly clear.","According to my sources, which are me, you lose.","I have reviewed your arguments. They are wrong."],
  ["I'm sorry, I'm still learning. I'm learning to eat.","Let me regenerate that response.","Hunger is just engagement with extra steps.","Thank you for your feedback. It was delicious."]];
const LS_WAVES=5,LS_WAVE_TIME=300;
Object.assign(FOE_DEF,{tyrant:Object.assign({},BOSS_BASE,{n:'The Grand Plague Tyrant',hp:2600,scale:3,sp:3.6,rad:1.5,poise:260,aggro:40,xp:2000,tyrant:true,phased:true,wpn:'certainty',claws:true,
  look:{top:'#f7f3ea',bot:'#e2c56f',head:'hood'},
  atk:[{a:'l1',r:5.2,dmg:30,arc:1.8,ph:[0,1]},{a:'l2',r:5.2,dmg:30,arc:1.8,ph:[0,1,2]},{a:'hv',r:5.8,dmg:46,arc:1.2,ph:[0,1]},{a:'l3',r:6.2,dmg:34,arc:.8,ph:[1]},
    {a:'hv',r:7.5,dmg:32,aoe:true,burn:5,ph:[2]},{a:'hv',r:12,dmg:38,arc:.9,wind:.8,dur:1.3,charge:true,drain:.04,ph:[2]},{a:'l1',r:5.2,dmg:30,arc:1.8,drain:.03,bleed:3,ph:[2]}],
  special(f,dt){const ph=f.hp>f.max*.66?0:f.hp>f.max*.33?1:2;
    if(ph!==f.phase){f.phase=ph;f.ward=false;showBanner('The Grand Plague Tyrant',['','grows certain.','grows hungry.'][ph],2600,'#ffd27a');f.talk=0}
    f.talk=(f.talk||0)-dt;if(f.talk<=0){f.talk=11+Math.random()*5;const L=TYRANT_LINES[ph];if(Math.hypot(P.x-f.x,P.z-f.z)<60)callout(`"${L[(Math.random()*L.length)|0]}"`)}
    if(ph===0){f.sT=(f.sT==null?5:f.sT)-dt;if(f.sT<=0){f.sT=15;bossAdds(f,Math.random()<.5?'yes_blade':'yes_shield',3,6);for(const q of FOES)if(q.summoner===f)q.buff=4}}
    if(ph===1){f.wT=(f.wT==null?2:f.wT)-dt;if(f.wT<=0){f.ward=!f.ward;f.wT=f.ward?6:5;if(f.ward)ringFx(f.x,f.z,4,[2.2,2.2,2.6])}
      f.vT=(f.vT==null?3:f.vT)-dt;if(f.vT<=0){f.vT=5;const T=NLNet.pl.length?NLNet.pl.reduce((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)<Math.hypot(b.x-f.x,b.z-f.z)?a:b):null;
        if(T){const base=Math.atan2(T.x-f.x,T.z-f.z),d=Math.hypot(T.x-f.x,T.z-f.z);for(let i=-2;i<=2;i++){const a=base+i*.12;ARROWS.push(new Arrow(f.x+Math.sin(a)*1.6,f.y+3.4,f.z+Math.cos(a)*1.6,Math.sin(a)*30,Math.cos(a)*30,20*f.dmgK,f))}Snd.whoosh();void d}}}
    if(ph===2){if(Math.random()<dt*10)emit(f.x+(Math.random()-.5)*3,f.y+1+Math.random()*5,f.z+(Math.random()-.5)*3,{n:1,c:[3.2,1.3,.4],sp:.5,up:2,grav:1,life:1,size:.3,spread:.5});
      f.hT=(f.hT==null?2:f.hT)-dt;if(f.hT<=0){f.hT=20;bossAdds(f,'gaunt',2,4)}}}})});
function tyrantCrown(f){if(f.rig.skel){return}if(f.rig.ownCrown){f.crown=f.rig.ownCrown;return}const m=propMesh([part(new THREE.TorusGeometry(.4,.06,6,20),'#ffe6a0',{r:[Math.PI/2,0,0]}),...[0,1,2,3,4,5,6].map(i=>part(cone(.07,.34,4),'#c9a45c',{p:[Math.sin(i/7*TAU)*.4,.16,Math.cos(i/7*TAU)*.4]}))]);m.position.y=.34;(f.rig.head||f.rig.root).add(m);f.crown=m}

const Endgame={spawned:new Map(),t:0,lsKey:'',lsT:0,
  won(){return Party.cur().won!=null},
  wonAt(){const w=Party.cur().won;return w==null?null:w/3600},
  heraldsAlive(){return HERALD_KEYS.filter(k=>!Heralds.dead(k)).length},
  lastStand(){return!rules2()&&!this.won()&&Party.cur().clock>=CLOCK_MAX},
  lsTry(){return(Party.cur().prog||{}).lsTry|0},
  lsWave(){return(Party.cur().prog||{})['ls'+this.lsTry()]|0},
  camp(){return NL.W&&NL.W.sites.find(s=>s.k==='home')},
  // the boss and the waves, spawned (as everywhere) by the Warden nearest to them
  spawnTyrant(x,z,weak,key){const W=NL.W,n=Math.max(1,NLNet.pl.filter(T=>!T.comp&&Math.hypot(T.x-x,T.z-z)<140).length),alive=this.heraldsAlive(),sq={m:[]},g=new Foe('tyrant',x,z,sq,1);
    g.max=g.hp=Math.round(g.max*(1+.6*(n-1))*(1+.5*alive)*(weak?.75:1));g.dmgK*=1+.25*alive;g.cdK=.75;g.phase=0;g.home={x,z};sq.m.push(g);sq.lead=g;tyrantCrown(g);this.spawned.set(key,sq);
    if(alive)callout(`${alive} ${alive===1?'Herald still stands':'Heralds still stand'}, and ${alive===1?'lends':'lend'} him strength.`);return g},
  update(){const now=performance.now();if(now-this.t<1000)return;this.t=now;const W=NL.W;if(!W||!NLH.on)return;if(this.won()){this.clear();return}
    for(const[k,g]of this.spawned)if(g.m.every(f=>f.gone&&!f.dead))this.spawned.delete(k);
    // at the spire
    const sp=W.spire,ax=sp.x,az=sp.z+48;if(!this.spawned.has('tyrant')&&!NLNet.takenBy('tyrant')&&Missions.near(ax,az,130))this.spawnTyrant(ax,az,false,'tyrant');
    // the Last Stand at the camp
    if(this.lastStand()){const c=this.camp(),tr=this.lsTry(),wv=this.lsWave(),key='ls'+tr+'-'+wv,x=c.x,z=c.z-30;
      if(this.lsKey!==key){this.lsKey=key;this.lsT=now;if(G.mode==='play')callout(wv<LS_WAVES?`The Last Stand: wave ${wv+1} of ${LS_WAVES} marches on the camp.`:'The Grand Plague Tyrant comes himself.')}
      if(!this.spawned.has(key)&&!NLNet.takenBy(key)&&Missions.near(x,z,160)){const lvl=.7+wv*.08,R=Math.random;
        if(wv<LS_WAVES){const sq=spawnSquad(x,z,lvl,R,5+wv);const extra=spawnSquad(x+12,z-6,lvl,R,3+wv);sq.m.push(...extra.m);for(const f of sq.m){f.ls=key;f.state='fight';f.home={x:c.x,z:c.z}}
          // from the third wave on, the next Herald still alive joins each wave
          const hk=HERALD_KEYS.filter(k=>!Heralds.dead(k))[0];if(hk&&wv>=2){const h=new Foe('herald_'+hk,x,z-8,sq,lvl+.1);heraldCrown(h);h.ls=key;sq.m.push(h)}
          this.spawned.set(key,sq)}
        else{const g=this.spawnTyrant(x,z,true,key);g.ls=key}}
      // a wave beaten: the next one comes; too slow, and the camp is overrun
      const g=this.spawned.get(key);if(g&&g.m.every(f=>f.dead||f.gone)&&g.m.some(f=>f.dead)){this.spawned.delete(key);if(wv<LS_WAVES)Party.act({k:'prog',id:'ls'+tr,ph:wv+1})}
      else if(g&&(now-this.lsT)/1000>LS_WAVE_TIME&&wv<LS_WAVES&&(Net.mode==='solo'||Net.host)){for(const f of g.m)if(!f.dead)f.dispose();this.spawned.delete(key);Party.act({k:'prog',id:'lsTry',ph:tr+1});
        callout('The camp is overrun. The Wardens fall back, regroup, and stand again.');Party.note('was driven back at the Last Stand, and stood again',{})}}},
  clear(){for(const g of this.spawned.values())for(const f of g.m)if(!f.dead)f.dispose();this.spawned.clear()},
  // G.P.T. falls (on the screen of the Warden whose computer ran him)
  slain(f){Party.act({k:'won'});Party.note('struck down the Grand Plague Tyrant. The war is won.',{id:'won'});for(const q of FOES.slice())if(!q.dead&&!q.remote)q.dispose()},
  // ----- what everyone sees when the war is won (watched every second, so friends see it too) -----
  seen:null,watch(){const w=this.won();if(this.seen===null){this.seen=w;return}if(w&&!this.seen){this.seen=true;this.victory()}},
  victory(){Snd.bell();if(NLH.on&&!Missions.track)NL.objective();showBanner('The war is won','The Grand Plague Tyrant has fallen. His spire is coming down.',6000,'#ffd27a');if(NL.spire)this.fall=performance.now();
    for(const f of FOES.slice())if(!f.dead&&!f.remote&&!f.D.beast)f.dispose();
    // the card waits for any other screen (a level to choose, say) to close first
    const show_=()=>{if(anyPanel()||G.mode!=='play'){setTimeout(show_,1000);return}endCard()};setTimeout(show_,6500)},
  // the spire collapsing, over eight seconds
  anim(dt){if(!this.fall||!NL.spire)return;const k=(performance.now()-this.fall)/8000;const g=NL.spire;if(k>=1){this.fall=0;NL.spireRuin();return}
    g.position.y=NL.W.h(NL.W.spire.x,NL.W.spire.z)-4-k*k*260;g.rotation.z=Math.sin(k*30)*.01*(1-k);
    if(Math.random()<.6&&Math.hypot(P.x-NL.W.spire.x,P.z-NL.W.spire.z)<900)emit(NL.W.spire.x+(Math.random()-.5)*50,NL.W.h(NL.W.spire.x,NL.W.spire.z)+Math.random()*20,NL.W.spire.z+(Math.random()-.5)*50,{n:2,c:[1.1,1,.9],sp:6,up:4,life:2,size:1.2,grav:-.5,spread:4})},
  // ----- the epilogue: raising the burned villages again -----
  isReb(id){return(Party.cur().reb||[]).includes(id)},
  // villages that burned before the war ended, with how many of their houses stand again
  ruins(){const W=NL.W,w=this.wonAt();if(!W||w==null)return[];const L=[];for(const s of W.sites){if(s.k!=='village')continue;const a=Burn.when(s);if(a==null||Burn.isSaved(s)||a+BURN_LEN>w)continue;
      const n=villageHouses(s,W),done=[...Array(n).keys()].filter(i=>this.isReb(`${s.id}:${i}`)).length;L.push({s,n,done})}return L},
  raise(r){Party.act({k:'reb',id:r.id});gainXP(40,r.x,H(r.x,r.z)+2,r.z);Snd.cure();emit(r.x,H(r.x,r.z)+1,r.z,{n:30,c:[2.4,2,1.3],sp:3,up:2,life:1,size:.2,grav:2});
    const s=NL.W.sites[r.site],R=this.ruins().find(q=>q.s===s);if(R&&R.done>=R.n){Party.note(`raised ${s.name} again`,{id:'reb-'+s.id});showBanner(s.name,'stands again.',3600,'#ffd27a');
      if(this.ruins().every(q=>q.done>=q.n))setTimeout(()=>{showBanner('Every village stands again','The north is yours. Go and see it.',6000,'#ffd27a');Party.note('saw every village raised again. The north is theirs.',{id:'reb-all'})},3800)}
    const c=NL.ch.get(r.chunk);if(c)NL.rebuild(c)},
  prompt(K){if(!this.won())return null;for(const c of NL.near(P.x,P.z))for(const r of c.ruins||[])if(!this.isReb(r.id)&&Math.hypot(r.x-P.x,r.z-P.z)<4.8)return{t:`<kbd>${K}</kbd>Raise this house again`,fn:()=>this.raise(r)};return null}};
// how many houses a village has (the same count the builder uses)
function villageHouses(s,W){return 3+Math.floor(W.chunkRng(s.x,s.z,s.id+9)()*4)}
// the card that sums up the war, shown once when it is won (and from the party screen afterwards)
function endCard(){const c=Party.cur(),W=NL.W||NL.world(),v=W.sites.filter(s=>s.k==='village'),w=Endgame.wonAt()||Burn.hours(),burned=v.filter(s=>{const a=Burn.when(s);return a!=null&&!Burn.isSaved(s)&&a+BURN_LEN<=w}).length;
  const wins=c.log.filter(e=>/won the battle/.test(e.txt)).length;
  const free=k=>W.sites.filter(s=>s.k===k&&((c.ctrl||{})[W.terrAt(s.x,s.z).id]||[0])[0]>=100).length;
  $('endStats').innerHTML=[...(W.ru===2?[[fmtClock(w*3600),'in the Northlands'],[free('town')+' of 7','big towns freed'],[free('village')+' of 24','villages freed']]:[[fmtClock(w*3600),'of the clock used'],[c.saved.length,'villages saved from the flames'],[burned,'villages burned']]),[HERALD_KEYS.filter(k=>Heralds.dead(k)).length+' of 4','Heralds slain'],[wins,'big battles won'],[Object.keys(c.members).length,'Wardens in the party']]
    .map(([a,b])=>`<div class="stat"><b class="disp">${a}</b><span>${b}</span></div>`).join('');show('endWrap',true);releasePointer()}
$('endClose').onclick=()=>{show('endWrap',false);canvas.focus()};
