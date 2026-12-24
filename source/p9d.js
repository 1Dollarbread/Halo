
/* ===================== weapons =====================
   Every found weapon wears out with each hit on a living enemy and breaks at zero (the Warden's own blade never does). Training dummies cost nothing.
   The Warden carries up to five, swaps with 1-5 or X, and always has bare hands to fall back on.
   Shields ride on the off arm (hold C to block) and bows shoot arrows; both are in p9p, with potions, the bag,
   anvils and the weapon rack. A weapon's upgrade level (u, from an anvil) adds a tenth to its damage per level. */
const WPN={
  fists:{n:'Bare hands',dmg:.45,reach:-.7,arc:1,st:.7,dur:0},
  warden:{n:"Warden's blade",dmg:1,reach:0,arc:1,st:1,dur:90},
  blade:{n:'Yesman sword',dmg:1.05,reach:0,arc:1,st:1,dur:45},
  spear:{n:'Pike',dmg:.95,reach:1,arc:.65,st:1.05,dur:40},
  axe:{n:'Woodsman axe',dmg:1.3,reach:-.1,arc:1.2,st:1.25,dur:34},
  mace:{n:'Captain mace',dmg:1.15,heavy:1.4,reach:-.1,arc:1,st:1.2,dur:52,shieldBreak:true},
  dagger:{n:'Bandit knife',dmg:.72,reach:-.4,arc:.9,st:.65,dur:30,bleed:.35},
  torch:{n:'Torch',dmg:.7,reach:-.2,arc:1,st:.85,dur:22,burn:.55},
  cleaver:{n:'Bone cleaver',dmg:1.2,reach:-.2,arc:1.05,st:1.1,dur:28,bleed:.2},
  // bows: hold attack to draw (draw = seconds to a full draw), heavy attack for a slow, strong shot; one arrow a shot
  bow:{n:'Hunting bow',bow:true,dmg:.9,draw:.7,reach:0,arc:1,st:.45,dur:70},
  longbow:{n:'Yesman longbow',bow:true,dmg:1.2,draw:1,reach:0,arc:1,st:.55,dur:55},
  // shields: guard = the share of a hit from the front they stop; cost = stamina for each block
  kite:{n:'Kite shield',shield:true,guard:1,cost:24,dur:60},
  buckler:{n:'Bandit buckler',shield:true,guard:.75,cost:13,dur:40}};
const WPN_MAX=5,WEAR_WARN=.1;
// a weapon's name inside a sentence: lower case, except the names that are names (Yesman, Warden)
const wname=n=>/^(Yesman|Warden)/.test(n)?n:n[0].toLowerCase()+n.slice(1);
function wpnMesh(t){const g=new THREE.Group();g.rotation.x=Math.PI/2;g.position.y=-.03;{const u=uniqueMesh(t,g)||armsMesh(t,g);if(u)return u}
  if(t==='warden'){const b=makeBlade();b.rotation.x=0;b.position.y=0;g.add(b);return g}
  if(t==='fists')return g;
  if(WPN[t]&&(WPN[t].bow||WPN[t].shield))return gearMesh(t);
  const L=[];const wood='#6b4b33',iron='#8d9094',dark='#4a4a4c';
  if(t==='blade'){L.push(part(cyl(.022,.026,.2,6),'#2f2a28',{p:[0,-.02,0]}),part(box(.2,.035,.05),dark,{p:[0,.085,0]}),part(box(.06,.78,.012),'#c9cbc6',{p:[0,.5,0]}),part(cone(.03,.1,4),'#c9cbc6',{p:[0,.94,0],s:[1,1,.3]}))}
  else if(t==='spear'){L.push(part(cyl(.02,.024,1.9,6),wood,{p:[0,.55,0]}),part(cone(.045,.26,4),iron,{p:[0,1.62,0]}),part(box(.09,.04,.04),'#b08d48',{p:[0,1.47,0]}))}
  else if(t==='axe'){L.push(part(cyl(.02,.024,.85,6),wood,{p:[0,.3,0]}),part(box(.03,.22,.2),iron,{p:[0,.68,.1]}),part(box(.03,.06,.06),dark,{p:[0,.68,-.02]}))}
  else if(t==='mace'){L.push(part(cyl(.022,.026,.7,6),'#3e2f24',{p:[0,.24,0]}),part(ico(.1,0),dark,{p:[0,.66,0]}));for(let i=0;i<6;i++){const a=i/6*TAU;L.push(part(cone(.03,.1,4),iron,{p:[Math.sin(a)*.1,.66,Math.cos(a)*.1],r:[Math.cos(a)*1.57,0,-Math.sin(a)*1.57]}))}}
  else if(t==='dagger'){L.push(part(cyl(.018,.02,.14,6),'#2f2a28',{p:[0,-.01,0]}),part(box(.1,.025,.03),dark,{p:[0,.07,0]}),part(box(.04,.34,.01),'#c9cbc6',{p:[0,.26,0]}))}
  else if(t==='torch'){L.push(part(cyl(.025,.03,.75,6),wood,{p:[0,.3,0]}),part(cyl(.05,.04,.14,6),'#3a2a1c',{p:[0,.72,0]}));const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.08,1),M.flame);f.position.y=.86;g.add(f);g.userData.flame=f}
  else if(t==='cleaver'){L.push(part(cyl(.022,.026,.3,6),'#3e2f24',{p:[0,.06,0]}),part(box(.03,.42,.16),'#b9b3a6',{p:[0,.42,.05]}))}
  if(L.length)g.add(propMesh(L));return g}
const Wpn={
  inv(){const n=save.nl;if(!Array.isArray(n.inv))n.inv=[];if(!n.given){n.given=1;n.inv.push({t:'warden',d:WPN.warden.dur})}return n.inv},
  cur(){const v=this.inv(),i=save.nl.cur|0;return v[i]||null},
  def(){const c=this.cur();return WPN[c?c.t:'fists']},
  equip(i){const v=this.inv();if(i>=v.length)return;save.nl.cur=i;persist();this.dress();this.hud(true)},
  cycle(){const v=this.inv();if(!v.length){callout('Bare hands');return}this.equip(((save.nl.cur|0)+1)%v.length);callout(this.def().n)},
  add(t,d,u){if(WPN[t].shield)return Gear.addShield(t,d,u);const v=this.inv();if(v.length>=WPN_MAX)return false;v.push({t,d:Math.max(1,Math.round(d)),u:u|0});save.nl.cur=v.length-1;persist();this.dress();this.hud(true);return true},
  // called once per enemy struck: wear the weapon down and break it at zero
  wear(n){const c=this.cur();if(!c||c.t==='warden')return;n=campWear(n);if(!n)return;const f0=c.d/WPN[c.t].dur;c.d-=n;if(c.d>0&&f0>=WEAR_WARN&&c.d/WPN[c.t].dur<WEAR_WARN){Snd.crack();callout(`Your ${wname(WPN[c.t].n)} is about to break`)}if(c.d<=0){const name=WPN[c.t].n,v=this.inv();v.splice(v.indexOf(c),1);let b=0;for(let i=1;i<v.length;i++)if(v[i].d>v[b].d)b=i;save.nl.cur=v.length?b:0;
      callout(`Your ${wname(name)} shattered`);Snd.clang(.9);const w=pr.weapon;if(w){w.updateWorldMatrix(true,false);_v.set(0,.6,0).applyMatrix4(w.matrixWorld);emit(_v.x,_v.y,_v.z,{n:26,c:[2.6,2.2,1.8],sp:4,up:1.5,life:.6,size:.08,grav:9})}
      this.dress();G.trauma=Math.min(1,G.trauma+.25)}persist();this.hud(true)},
  dress(){if(!pr)return;const c=this.cur(),t=c?c.t:'fists';if(pr.wpnT!==t){pr.wpnT=t;if(pr.weapon&&pr.weapon.parent)pr.weapon.parent.remove(pr.weapon);pr.weapon=wpnMesh(t);(WPN[t].bow?pr.L:pr.R).hand.add(pr.weapon)}if(pr.wstT!==t+(pr.uid||'')){pr.wstT=t;armed(pr,t)}Gear.dress(pr,t,Gear.armT())},
  hud(force){const el=$('wpn');if(!el)return;const c=this.cur(),d=this.def(),k=(c?`${c.t}:${c.d}:${c.u|0}:${save.nl.cur}:${this.inv().length}`:'fists')+':'+Gear.hudKey();if(!force&&k===this._k)return;this._k=k;
    $('wpnN').textContent=d.n+(c&&c.u?` +${c.u}`:'');$('wpnN').style.color=c&&wTier(c.t)>1?wCol(c.t):'';const f=c?c.d/WPN[c.t].dur:1;$('wpnFill').style.transform=`scaleX(${clamp(f,0,1)})`;$('wpnFill').style.background=f<.25?'#d0563a':f<.5?'#d8a43a':'';const own=c&&c.t==='warden';if(own){$('wpnFill').style.transform='scaleX(1)';$('wpnFill').style.background=''}$('wpnD').textContent=own?'never breaks':d.bow?`${Gear.arrows()} arrows`:c?(f<.25?'about to break':''):'';
    $('wpnSlots').innerHTML=this.inv().map((w,i)=>`<i class="${i===(save.nl.cur|0)?'on':''}" title="${esc(WPN[w.t].n)}">${i+1}</i>`).join('');Gear.hud()},
  update(){const f=pr&&pr.weapon&&pr.weapon.userData.flame;if(f){const s=1+Math.sin(performance.now()*.03)*.12;f.scale.setScalar(s);if(Math.random()<.3){f.getWorldPosition(_v);emit(_v.x,_v.y+.05,_v.z,{n:1,c:[3.2,1.3,.4],sp:.2,up:1,grav:-1,life:.5,size:.09,spread:.05})}}
    if(input.swap){input.swap=0;this.cycle()}for(let i=1;i<=5;i++)if(input['slot'+i]){input['slot'+i]=0;if(i<=this.inv().length){this.equip(i-1);callout(this.def().n)}}
    this.hud(false)}};

/* ===================== status effects =====================
   Burn: fire damage for a few seconds; a roll puts it out sooner. Bleed: damage over time that stacks.
   Drowsy: a meter that fills from blight attacks (the sleepwalkers' smoke); the fuller it is, the slower the Warden moves (at full, 40% slower). */
const ST={burn:0,bleed:0,drowsy:0,sleepT:0};
function applyStatus(k,v){if(P.act==='dead'||P.act==='down')return;
  if(k==='burn'){if(ST.burn<=0)callout('Burning: roll to put it out');ST.burn=Math.max(ST.burn,v)}
  else if(k==='bleed'){ST.bleed=Math.min(9,ST.bleed+v)}
  else if(k==='drowsy'){ST.drowsy=Math.min(100,ST.drowsy+v);if(ST.drowsy>=100&&!ST.slowSaid){ST.slowSaid=true;callout('The Hush drags at your feet. Keep moving.')}if(ST.drowsy<50)ST.slowSaid=false}
  statusHud()}
function updateStatus(dt){if(G.mode!=='play')return;let d=0;
  if(ST.burn>0){ST.burn-=dt*(P.act==='roll'?4:1);d+=5*dt;if(Math.random()<dt*14)emit(P.x+(Math.random()-.5)*.5,P.y+.4+Math.random()*1.2,P.z+(Math.random()-.5)*.5,{n:1,c:[3.4,1.3,.35],sp:.3,up:1.6,grav:-1.5,life:.55,size:.16,spread:.1})}
  if(ST.bleed>0){ST.bleed-=dt;d+=3*dt;if(Math.random()<dt*5)emit(P.x,P.y+.9,P.z,{n:2,c:[1.4,.15,.12],sp:1.2,up:.4,grav:9,life:.5,size:.07})}
  if(ST.sleepT>0){ST.sleepT-=dt;if(ST.sleepT<=0&&P.act==='sleep'){startAct('rise');callout('You shake off the Hush')}}
  else if(ST.drowsy>0)ST.drowsy=Math.max(0,ST.drowsy-dt*7);
  if(d>0&&P.act!=='dead'&&P.act!=='down'){P.hp-=d;if(P.hp<=0){P.hp=0;ST.burn=ST.bleed=0;if(Net.mode!=='solo'&&NLNet.ally()){P.act='down';P.actT=0;P.bleed=25}else die()}}
  statusHud()}
function clearStatus(){ST.burn=ST.bleed=ST.drowsy=ST.sleepT=0;statusHud()}
function statusHud(){const el=$('sts');if(!el)return;const k=`${ST.burn>0?1:0}${ST.bleed>0?1:0}${Math.round(ST.drowsy/10)}`;if(k===statusHud._k)return;statusHud._k=k;
  el.innerHTML=(ST.burn>0?'<span class="s burn">Burning</span>':'')+(ST.bleed>0?'<span class="s bleed">Bleeding</span>':'')+(ST.drowsy>0?`<span class="s drowsy">Drowsy<b style="width:${Math.round(ST.drowsy)}%"></b></span>`:'')}
