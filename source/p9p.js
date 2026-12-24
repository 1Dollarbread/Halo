
/* ===================== gear: shields, bows, potions, the bag, anvils and the weapon rack =====================
   Shields ride on the off arm: hold C to raise one and hits from the front are stopped for stamina. With no stamina
   left a blow breaks your guard. A shield can't be used with a weapon that needs both hands, or with a bow, and it wears down as it blocks.
   Bows: hold attack to draw and let go to shoot (a fuller draw flies faster and hits harder); heavy attack is a slow,
   strong shot. The arrow flies at your lock-on target, or where the camera points. Each shot uses an arrow.
   Potions (swiftness, fury, ironbark, fortune) are rare drops from enemies, never from the Lantern. T drinks the one
   chosen in the bag; each lasts a minute. Arrows and potions are picked up by walking over them.
   The bag (I) shows everything you carry. An anvil at every waystone and at the Warden Camp combines two weapons:
   two of the same kind make one repaired weapon, two different kinds make the first a level stronger (up to +5).
   The weapon rack at the camp keeps up to 20 spares. */
const SHIELD_MAX=2,ARROW_MAX=40,POT_MAX=5,STASH_MAX=20,UPG_MAX=5,UPG_STEP=.1,POT_T=60,ARROW_G=6;
const POTS={
  swift:{n:'Swiftness draught',d:'You move a quarter faster',c:'#7fd6ff',k:[1.1,2.4,3.2]},
  fury:{n:'Fury tonic',d:'Your blows and arrows hit a quarter harder',c:'#ff7a52',k:[3.2,1.1,.5]},
  iron:{n:'Ironbark brew',d:'You take a third less damage',c:'#d8b25a',k:[2.6,1.9,.8]},
  luck:{n:"Fortune's draught",d:'Enemies drop loot twice as often',c:'#9ee37a',k:[1.3,3,1]}};
const POT_KEYS=Object.keys(POTS);
// what a defeated enemy might leave behind besides its own weapon
const LOOT={yes_shield:{gear:[['kite',.3]]},yes_archer:{arrows:[.7,2,5]},bandit:{arrows:[.25,1,3],gear:[['buckler',.14]]},
  yes_captain:{arrows:[.4,3,6],pot:.25},yes_blade:{arrows:[.08,1,2]},yes_spear:{arrows:[.08,1,2]}};
const POT_DROP=.035;

/* ----- models ----- */
function gearMesh(t){const g=new THREE.Group();
  const fam=wFam(t),TP=wTier(t)>1?ARM_PAL[wTier(t)]:null;t=fam;if(t==='kite'){// a Yesman kite shield: white face, a gilt rim and the sun
    const s=new THREE.Shape();s.moveTo(0,.34);s.quadraticCurveTo(.31,.33,.3,.08);s.quadraticCurveTo(.22,-.24,0,-.5);s.quadraticCurveTo(-.22,-.24,-.3,.08);s.quadraticCurveTo(-.31,.33,0,.34);
    const face=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelThickness:.012,bevelSize:.014,bevelSegments:1,curveSegments:6});face.translate(0,0,-.02);
    const rim=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.004,bevelSize:.03,bevelSegments:1,curveSegments:6});rim.translate(0,0,-.045);
    g.add(propMesh([part(face,TP?TP.m:'#e4dfd2',{v:.03}),part(rim,TP?TP.g:'#b08d48',{v:.03}),part(cyl(.075,.075,.025,10),'#c9a45c',{p:[0,.04,.035],r:[Math.PI/2,0,0]}),
      ...[0,1,2,3,4,5,6,7].map(i=>{const a=i/8*TAU;return part(box(.02,.06,.012),'#c9a45c',{p:[Math.sin(a)*.12,.04+Math.cos(a)*.12,.035],r:[0,0,-a]})})]))}
  else if(t==='buckler'){// a small round wooden shield with an iron boss
    g.add(propMesh([part(cyl(.25,.25,.035,14),TP?TP.h:'#7a5a3a',{r:[Math.PI/2,0,0],v:.08}),part(new THREE.TorusGeometry(.25,TP?.024:.016,4,16),TP?TP.m:'#5d5f63',{}),part(ico(.07,0),'#8d9094',{p:[0,0,.03],s:[1,1,.6]})]))}
  else if(t==='bow'||t==='longbow'){// limbs curve away from the string; the string meets at a nock that the draw pulls back
    const L=t==='longbow'?.78:.6,wood=TP?TP.e?'#3a3358':TP.g:t==='longbow'?'#3e2f24':'#7a5634',curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,-L,.03),new THREE.Vector3(0,0,.27),new THREE.Vector3(0,L,.03));
    const parts=[part(new THREE.TubeGeometry(curve,10,t==='longbow'?.017:.015,5,false),wood,{v:.05}),part(cyl(.026,.026,.16,6),t==='longbow'?'#e4dfd2':'#3a2a1c',{p:[0,0,.135]})];
    for(const y of[-L,L])parts.push(part(ico(.018,0),'#c9a45c',{p:[0,y,.03]}));g.add(propMesh(parts));
    const str=new THREE.MeshBasicMaterial({color:0xe8e0cc}),mk=()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1,3),str);g.add(m);return m};
    g.userData.bow={L,top:mk(),bot:mk(),nock:new THREE.Vector3(0,0,.03),arrow:null};gearString(g,0)}
  return g}
// pull the string back by k (0 slack, 1 full draw), with an arrow on it while drawing
function gearString(g,k,arrow){const B=g.userData.bow;if(!B)return;const nz=.03-k*.34;
  const set=(m,y)=>{const a=new THREE.Vector3(0,y,.03),b=new THREE.Vector3(0,0,nz),mid=a.clone().add(b).multiplyScalar(.5);m.position.copy(mid);m.scale.set(1,a.distanceTo(b),1);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())};
  set(B.top,B.L);set(B.bot,-B.L);
  if(arrow&&!B.arrow){B.arrow=new THREE.Mesh(arrowGeo(),M.flat);g.add(B.arrow)}
  if(B.arrow){B.arrow.visible=!!arrow;B.arrow.position.set(-.02,0,nz+.35)}}
// a round flask of the potion's colour, a pale glass neck and a cork
function potMesh(k){const g=new THREE.Group();g.add(propMesh([part(ico(.12,1),POTS[k].c,{s:[1,1.08,1],v:.04}),part(cyl(.036,.042,.1,6),'#cfdde0',{p:[0,.15,0]}),part(cyl(.042,.04,.045,6),'#6b4b33',{p:[0,.215,0]}),part(ico(.035,0),'#ffffff',{p:[-.05,.05,.08]})]));return g}
function arrowBundle(){const L=[];for(let i=0;i<4;i++){const a=i/4*TAU;L.push(part(cyl(.008,.008,.62,4),'#7a5634',{p:[Math.sin(a)*.03,0,Math.cos(a)*.03]}),part(cone(.018,.06,4),'#8d9094',{p:[Math.sin(a)*.03,.33,Math.cos(a)*.03]}),part(box(.035,.08,.004),'#e4dfd2',{p:[Math.sin(a)*.03,-.27,Math.cos(a)*.03]}))}
  L.push(part(cyl(.05,.05,.05,8),'#6b4b33',{}));const g=new THREE.Group();g.add(propMesh(L));g.rotation.z=Math.PI/2;return g}

/* ----- arrows in flight (the player's) ----- */
const SHOTS=[];
class Shot{constructor(x,y,z,vx,vy,vz,dmg,heavy){Object.assign(this,{x,y,z,vx,vy,vz,dmg,heavy,t:0,stuck:0});this.m=new THREE.Mesh(arrowGeo(),M.flat);this.m.scale.setScalar(1.15);scene.add(this.m);SHOTS.push(this)}
  update(dt){if(this.stuck){this.stuck-=dt;return this.stuck>0}if(Ear.has||this.sk)Far3.bend(this,dt);
    const steps=Math.max(1,Math.ceil(Math.hypot(this.vx,this.vy,this.vz)*dt/.4)),h=dt/steps;
    for(let i=0;i<steps;i++){this.t+=h;this.vy-=ARROW_G*h;const px=this.x,pz=this.z;this.x+=this.vx*h;this.y+=this.vy*h;this.z+=this.vz*h;
      const gy=H(this.x,this.z);if(this.y<gy+.02){this.y=gy+.06;this.stuck=6;this.place();Snd.thud();emit(this.x,gy+.1,this.z,{n:6,c:[.8,.7,.55],sp:1.2,up:.6,life:.4,size:.12,grav:4});return true}
      const hit=this.strike(px,pz);if(hit){this.done();return false}}
    this.place();return this.t<3.5}
  place(){this.m.position.set(this.x,this.y,this.z);this.m.lookAt(this.x+this.vx,this.y+this.vy,this.z+this.vz)}
  // anything in the way: enemies (theirs too, in co-op) and the training dummies
  strike(px,pz){const L=[];if(NLH.on){for(const f of FOES)if(!f.dead&&!f.gone&&!monHits(f,L))L.push({o:f,x:f.x,z:f.z,rad:f.rad+.15,top:(f.D.beast?1.2:2)*(f.D.scale||1)+(f.D.herald||f.D.tyrant?1:0)})}
    else for(const d of DUM)if(d.root.visible)L.push({o:d,x:d.x,z:d.z,rad:d.rad+.1,top:2});
    for(const t of L){const gy=H(t.x,t.z);if(this.y<gy+(t.lo||0)||this.y>gy+t.top)continue;if(shotSeg(px,pz,this.x,this.z,t.x,t.z)>t.rad)continue;
      t.o.hit(this.dmg,this.heavy,px-this.vx*.05,pz-this.vz*.05,true);emit(this.x,this.y,this.z,{n:10,c:[2.4,1.6,1],sp:2.5,up:.6,life:.35,size:.1,grav:5});return true}
    return false}
  done(){scene.remove(this.m);const i=SHOTS.indexOf(this);if(i>=0)SHOTS.splice(i,1)}}
function shotSeg(ax,az,bx,bz,px,pz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let k=l?((px-ax)*dx+(pz-az)*dz)/l:0;k=clamp(k,0,1);return Math.hypot(ax+dx*k-px,az+dz*k-pz)}

const Gear={fx:{},brk:0,
  /* ----- what you carry (all kept in save.nl) ----- */
  sh(){const n=save.nl;if(!Array.isArray(n.sh))n.sh=[];return n.sh},
  arm(){const s=this.sh();return s[save.nl.shOn|0]||null},
  armT(){const a=this.arm();return a?a.t:null},
  addShield(t,d){const s=this.sh();if(s.length>=SHIELD_MAX)return false;s.push({t,d:Math.max(1,Math.round(d))});if(!this.arm()||s.length===1)save.nl.shOn=s.length-1;persist();Wpn.dress();Wpn.hud(true);return true},
  arrows(){return save.nl.arrows|0},
  addArrows(n){const a=this.arrows(),b=Math.min(ARROW_MAX,a+n);save.nl.arrows=b;persist();Wpn.hud(true);return b-a},
  pots(){const n=save.nl;if(!n.pot||typeof n.pot!=='object')n.pot={};for(const k of POT_KEYS)n.pot[k]=clamp(n.pot[k]|0,0,POT_MAX);return n.pot},
  sel(){const p=this.pots(),k=save.nl.potSel;return POTS[k]&&p[k]>0?k:POT_KEYS.find(q=>p[q]>0)||null},
  stash(){const n=save.nl;if(!Array.isArray(n.stash))n.stash=[];return n.stash},
  on(k){return(this.fx[k]||0)>0},
  // damage and speed from upgrades and potions
  mul(){const c=Wpn.cur();return wGrow(c?c.t:'')*(1+UPG_STEP*((c&&c.u)|0))*(this.on('fury')?1.25:1)},
  speed(){return(this.on('swift')?1.25:1)*(P.blk?.45:1)},
  /* ----- blocking ----- */
  canBlock(){const t=this.armT();if(!t)return false;const c=Wpn.cur();return!(c&&(WPN[c.t].twoH||WPN[c.t].bow))},
  // before movement each frame: is the shield up?
  tick(dt){this.brk=Math.max(0,this.brk-dt);const held=!!(input.keys.KeyC||input.blockHeld);
    P.blk=held&&this.canBlock()&&this.brk<=0&&(P.act==='idle'||(P.act==='hurt'&&P.actT>.3))&&!Dlg.on;
    if(P.blk&&P.act==='hurt')P.act='idle'},
  // a hit on the Warden from (fx,fz): potions, then the shield. Returns what gets through.
  onHit(d,fx,fz){if(this.on('iron'))d*=2/3;if(!P.blk||fx==null)return d;const a=this.arm();if(!a)return d;
    const ang=Math.abs(angD(P.r,Math.atan2(fx-P.x,fz-P.z)));if(ang>1.3)return d;
    const W=WPN[a.t],cost=W.cost*clamp(d/12,.6,2.4);
    if(P.st<cost){// guard broken: the blow staggers you and the shield drops for a moment
      P.st=0;P.stDelay=1.2;this.brk=1.1;P.blk=false;Snd.clang(.9);G.trauma=Math.min(1,G.trauma+.35);callout('Guard broken');this.wearShield(2);return d*.7}
    P.st-=cost;P.stDelay=.7;this.wearShield(d>18?2:1);Snd.clang(.55);G.trauma=Math.min(1,G.trauma+.12);
    const sx=P.x+Math.sin(P.r)*.5,sz=P.z+Math.cos(P.r)*.5;emit(sx,P.y+1.1,sz,{n:14,c:[2.6,2.1,1.4],sp:3.2,up:.8,life:.35,size:.09,grav:6});
    const dx=P.x-fx,dz=P.z-fz,dd=Math.hypot(dx,dz)||1;P.vx+=dx/dd*2.2;P.vz+=dz/dd*2.2;return d*(1-W.guard)},
  wearShield(n){const a=this.arm();if(!a)return;const W=WPN[a.t],f0=a.d/W.dur;a.d-=n;
    if(a.d<=0){const s=this.sh();s.splice(s.indexOf(a),1);save.nl.shOn=0;callout(`Your ${wname(W.n)} split apart`);Snd.shatter();P.blk=false;Wpn.dress()}
    else if(f0>=WEAR_WARN&&a.d/W.dur<WEAR_WARN){Snd.crack();callout(`Your ${wname(W.n)} is about to split`)}persist();Wpn.hud(true)},
  /* ----- bows ----- */
  draw(heavy){if(this.arrows()<=0){callout('No arrows. Archers and Yesman captains carry them.');return false}
    const c=Wpn.def();startAct(heavy?'drawH':'draw');P.st-=(heavy?18:8)*c.st;P.combo=0;return true},
  drawK(){const c=Wpn.def();if(P.act==='drawH')return clamp(P.actT/(c.draw*1.5),0,1);if(P.act==='draw')return clamp(P.actT/c.draw,0,1);return 0},
  // where the arrow will fly: the locked target, or the point the camera looks at
  aim(){const lk=P.lock&&validLock();if(lk){const t=P.lock,sky=lk.rig&&lk.rig.sky;if(sky)return{x:sky.x,y:sky.y,z:sky.z,lock:true};return{x:lk.x,y:H(lk.x,lk.z)+(t.y||1.2),z:lk.z,lock:true}}
    const d=new THREE.Vector3();camera.getWorldDirection(d);const p=camera.position;return{x:p.x+d.x*60,y:p.y+d.y*60,z:p.z+d.z*60,lock:false}},
  aimYaw(){const a=this.aim();return Math.atan2(a.x-P.x,a.z-P.z)},
  loose(){const c=Wpn.cur(),D=Wpn.def(),heavy=P.act==='drawH',k=this.drawK(),S=stats();if(!c||!D.bow)return;
    save.nl.arrows=Math.max(0,this.arrows()-1);
    const a=this.aim(),ox=P.x+Math.sin(P.r)*.35,oy=P.y+1.35,oz=P.z+Math.cos(P.r)*.35,dx=a.x-ox,dz=a.z-oz,dh=Math.hypot(dx,dz)||1;
    const sp=heavy?50:22+24*k,t=Math.max(.05,dh/sp),vy=(a.y-oy+.5*ARROW_G*t*t)/t;
    const dmg=(heavy?S.heavy*.95:S.light*(.45+.75*k))*D.dmg*this.mul();
    new Shot(ox,oy,oz,dx/dh*sp,clamp(vy,-25,25),dz/dh*sp,dmg,heavy);Snd.pluck(heavy?160:220,0,.45);Snd.whoosh();
    startAct('loose');Wpn.wear(1);persist();Wpn.hud(true)},
  /* ----- potions ----- */
  drink(k){k=k||this.sel();if(!k){callout('No potions. Enemies sometimes drop them.');return false}
    if(['down','dead','rest','sit','sleep'].includes(P.act))return false;if(P.act!=='idle'&&P.act!=='hurt')return false;
    this.qk=k;startAct('quaff');return true},
  quaffed(){const k=this.qk,p=this.pots();if(!k||!p[k])return;p[k]--;this.fx[k]=POT_T;persist();const c=POTS[k].k;Snd.glass(1.4);
    emit(P.x,P.y+1.4,P.z,{n:26,c,sp:1.4,up:2,life:1.1,size:.2,grav:1.5,spread:.6});callout(`${POTS[k].n}: ${POTS[k].d.toLowerCase()} for a minute`);this.hud(true);Wpn.hud(true)},
  /* ----- loot ----- */
  // a defeated enemy may leave arrows, a shield or bow, (rarely) a potion, and materials for the camp
  loot(f){const L=LOOT[f.type]||{},luck=this.on('luck')?2:1,x=f.x,z=f.z,r=()=>(Math.random()-.5)*1.4;
    if(L.arrows&&Math.random()<L.arrows[0]*luck)this.dropArrows(L.arrows[1]+Math.floor(Math.random()*(L.arrows[2]-L.arrows[1]+1)),x+r(),z+r());
    if(f.sh)NL.dropItem(f.sh,WPN[f.sh].dur*(.45+Math.random()*.5),x+r(),z+r());
    const pc=(f.D.herald?.6:L.pot||POT_DROP)*luck;if(Math.random()<pc)this.dropPot(POT_KEYS[Math.floor(Math.random()*POT_KEYS.length)],x+r(),z+r());
    Camp.drops(f,x,z)},
  dropArrows(n,x,z){const g=arrowBundle(),h=new THREE.Group();h.add(g);h.position.set(x,H(x,z)+.18,z);scene.add(h);NL.items.push({k:'arrows',n,x,z,g:h,born:performance.now()})},
  dropPot(p,x,z){const g=potMesh(p),h=new THREE.Group();h.add(g);h.position.set(x,H(x,z)+.25,z);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(...POTS[p].k),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6}));halo.scale.setScalar(1.1);h.add(halo);
    scene.add(h);NL.items.push({k:'pot',p,x,z,g:h,born:performance.now()})},
  // arrows and potions are picked up by walking over them
  pickups(){if(!NLH.on||P.act==='dead'||P.act==='down')return;for(const it of NL.items.slice()){if(!it.k||Math.hypot(it.x-P.x,it.z-P.z)>1.4)continue;
    if(it.k==='arrows'){const got=this.addArrows(it.n);if(!got)continue;it.n-=got;Snd.pop();callout(`${got} arrow${got>1?'s':''}`);if(it.n>0)continue}
    else if(it.k==='res')Camp.pick(it);
    else if(it.k==='pot'){const p=this.pots();if(p[it.p]>=POT_MAX)continue;p[it.p]++;if(!POTS[save.nl.potSel]||!p[save.nl.potSel])save.nl.potSel=it.p;persist();Snd.chime();callout(POTS[it.p].n);this.hud(true)}
    scene.remove(it.g);NL.items.splice(NL.items.indexOf(it),1)}},
  /* ----- each frame ----- */
  update(dt,time){for(const k of POT_KEYS)if(this.fx[k]>0){this.fx[k]-=dt;if(this.fx[k]<=0){this.fx[k]=0;callout(`The ${wname(POTS[k].n)} wears off`)}}
    for(const s of SHOTS.slice())if(!s.update(dt))s.done();
    if(G.mode==='play'&&dt>0){
      if(input.pot){input.pot=0;this.drink()}
      if(P.act==='quaff'&&!P.actDone&&P.actT>=PA.quaff.at){P.actDone=true;this.quaffed()}
      if(P.act==='draw'||P.act==='drawH'){const D=Wpn.def();if(!D.bow){P.act='idle'}else{const heavy=P.act==='drawH',full=heavy?D.draw*1.5:D.draw,held=heavy?!!(input.keys.KeyK||input.hvyHeld):!!(input.keys.KeyJ||input.atkHeld);
        // a light draw shoots on release (or by itself after holding a while); a heavy one when it is fully drawn
        if(heavy?P.actT>=full:((!held&&P.actT>=.24)||P.actT>=full+1.4))this.loose()}}
      this.pickups()}
    const B=pr&&pr.weapon&&pr.weapon.userData.bow;if(B)gearString(pr.weapon,this.drawK(),P.act==='draw'||P.act==='drawH');
    this.hud()},
  /* ----- looks: the shield on the arm, the lantern on the belt when the left hand is busy ----- */
  dress(r,t,sh){const key=t+':'+(sh||'');if(r.gearK===key)return;r.gearK=key;
    if(r.shield){r.shield.parent&&r.shield.parent.remove(r.shield);r.shield=null}
    const bow=WPN[t]&&WPN[t].bow;if(sh&&!bow){const m=gearMesh(sh);m.position.set(.06,-.17,.02);m.rotation.set(0,Math.PI/2,0);m.scale.setScalar(wFam(sh)==='kite'?.95:1);r.L.el.add(m);r.shield=m}
    if(r.lantern){const busy=bow||!!r.shield,want=busy?r.hips:r.L.hand;if(r.lantern.parent!==want){want.add(r.lantern);if(busy){r.lantern.position.set(.36,-.04,.08);r.lantern.scale.setScalar(.85)}else{r.lantern.position.set(0,-.07,0);r.lantern.scale.setScalar(1)}}}},
  // a co-op ally's held weapon, shield and lantern, from what they send
  dressRemote(a,g){if(!a.rig||!Array.isArray(g))return;const t=WPN[g[0]]?g[0]:'warden',sh=WPN[g[1]]&&WPN[g[1]].shield?g[1]:null;const key=t+':'+(sh||'');if(a.gearK===key)return;a.gearK=key;
    if(a.rig.weapon&&a.rig.weapon.parent)a.rig.weapon.parent.remove(a.rig.weapon);a.rig.weapon=t==='warden'?makeBlade():wpnMesh(t);(WPN[t].bow?a.rig.L:a.rig.R).hand.add(a.rig.weapon);armed(a.rig,t);a.wt=t;a.rig.gearK=null;this.dress(a.rig,t,sh)},
  out(s){if(!NLH.on)return;const c=Wpn.cur();s.g=[c?c.t:'fists',this.armT()||'',P.blk?1:0]},
  /* ----- HUD: the shield, potions running and the one T drinks ----- */
  hudKey(){const a=this.arm(),k=this.sel();return(a?a.t+a.d:'-')+':'+(k?k+this.pots()[k]:'-')+':'+this.arrows()},
  hud(force){const el=$('gearHud');if(!el)return;const a=this.arm(),k=this.sel(),run=POT_KEYS.filter(q=>this.on(q)).map(q=>q+Math.ceil(this.fx[q]/5)).join(',');
    const key=this.hudKey()+':'+run+':'+(P.blk?1:0);if(!force&&key===this._hk)return;this._hk=key;
    let h='';if(a){const W=WPN[a.t],f=a.d/W.dur;h+=`<span class="gs${P.blk?' up':''}" title="${esc(W.n)}"><svg viewBox="0 0 16 18"><path d="M8 1 15 3.5v5C15 13 11.6 16 8 17 4.4 16 1 13 1 8.5v-5z" fill="${f<.25?'#d0563a':'#c9a45c'}" stroke="#1b1611" stroke-width="1"/></svg>${Math.round(f*100)}%</span>`}
    if(k){const p=this.pots();h+=`<span class="gp" title="${esc(POTS[k].n)}"><kbd>T</kbd><i style="background:${POTS[k].c}"></i>×${p[k]}</span>`}
    for(const q of POT_KEYS)if(this.on(q))h+=`<span class="gfx" style="--c:${POTS[q].c}" title="${esc(POTS[q].n)}">${POTS[q].n.split(' ')[0].replace("'s",'')} ${Math.ceil(this.fx[q])}s</span>`;
    el.innerHTML=h;const tb=$('tBlock');if(tb)tb.classList.toggle('hidden',!this.canBlock());const tp=$('tPot');if(tp){tp.classList.toggle('hidden',!k);if(k)tp.style.setProperty('--c',POTS[k].c)}},
  /* ----- anvils and the rack ----- */
  // the anvil at each waystone and at the Warden Camp, and the rack at the camp
  anvils(){const W=NL.W;if(!W)return[];const L=[];for(const s of W.sites)if(s.k==='waystone')L.push({s,x:s.x+3.6,z:s.z+2.2,camp:false});else if(s.k==='home')L.push({s,x:s.x-3.8,z:s.z-2.6,camp:true});return L},
  rack(){const W=NL.W;const hm=W&&W.sites.find(s=>s.k==='home');return hm?{x:hm.x+3.8,z:hm.z-2.2}:null},
  prompt(K){if(!NLH.on)return null;for(const a of this.anvils())if(Math.hypot(a.x-P.x,a.z-P.z)<2.1){if(!a.camp&&!Ways.isLit(a.s))return null;return{t:`<kbd>${K}</kbd>Use the anvil`,fn:()=>Bag.open('anvil')}}
    const r=this.rack();if(r&&Math.hypot(r.x-P.x,r.z-P.z)<2.1)return{t:`<kbd>${K}</kbd>Open the weapon rack`,fn:()=>Bag.open('rack')};return null},
  // what combining keep (a) with give (b) would do, or why it can't
  combine(a,b){if(!a||!b||a===b)return{no:'Pick two different weapons.'};const A=WPN[a.t],B=WPN[b.t];
    if(b.t==='warden')return{no:"The Warden's blade can't be given up."};if(B.unique)return{no:`${B.n} is one of a kind; keep it.`};
    if(!!A.shield!==!!B.shield)return{no:'Shields only combine with shields.'};
    if(a.t===b.t){if(a.t==='warden')return{no:"The Warden's blade never needs mending."};if(a.d>=A.dur)return{no:`The ${A.n} is already whole.`};
      return{k:'repair',d:Math.min(A.dur,a.d+Math.max(b.d,Math.round(A.dur*.5))),say:`Mend the ${A.n}: ${a.d} → ${Math.min(A.dur,a.d+Math.max(b.d,Math.round(A.dur*.5)))} of ${A.dur}`}}
    if(A.shield)return{no:'Shields only mend with a shield of the same kind.'};
    if((a.u|0)>=UPG_MAX)return{no:`It can't get any stronger (+${UPG_MAX}).`};
    return{k:'up',u:(a.u|0)+1,say:`Strengthen the ${A.n} to +${(a.u|0)+1}: ${Math.round(UPG_STEP*100*((a.u|0)+1))}% more damage`}},
  doCombine(a,b){const r=this.combine(a,b);if(r.no)return r;const drop=L=>{const i=L.indexOf(b);if(i>=0){L.splice(i,1);return true}return false};
    if(!drop(Wpn.inv())&&!drop(this.sh()))return{no:'That weapon is gone.'};
    if(r.k==='repair')a.d=r.d;else a.u=r.u;const v=Wpn.inv(),ci=v.indexOf(a);if(ci>=0)save.nl.cur=ci;else save.nl.cur=Math.min(save.nl.cur|0,Math.max(0,v.length-1));
    if(this.sh().indexOf(a)>=0)save.nl.shOn=this.sh().indexOf(a);else save.nl.shOn=Math.min(save.nl.shOn|0,Math.max(0,this.sh().length-1));
    Snd.clang(1);Snd.chime();persist();Wpn.dress();Wpn.hud(true);return r}};

/* ===================== the bag (I) =====================
   A grid of pictures: weapons, shields, then supplies (arrows, potions, flasks). Click one and the side panel shows
   its picture, its stats and what you can do with it (Equip, Drop, Drink...); double-click does the first of those.
   The anvil and the weapon rack use the same grid. */
const Bag={on:false,mode:'bag',sel:null,pick:null,
  open(mode){this.mode=mode||'bag';this.sel=null;this.pick=null;this.on=true;show('bagWrap',true);if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock();this.draw()},
  close(){if(!this.on)return;this.on=false;show('bagWrap',false);if(Net.mode==='solo'&&!anyPanel())G.paused=false},
  toggle(){if(this.on)this.close();else if(G.mode==='play'&&!anyPanel())this.open('bag')},
  dmg(w){return Math.round(wPow(w)*100)},
  // what a weapon or shield does, as label and value rows (damage is compared with what is in hand)
  facts(w){const W=WPN[w.t],R=[];if(wTier(w.t))R.push(['Grade',`<span style="color:${wCol(w.t)}">${TIER_N[wTier(w.t)]}</span>`]);
    if(W.shield){R.push(['Blocks',`${Math.round(W.guard*100)}% of a blow`],['Stamina',`${W.cost} a block`]);const a=Gear.arm();if(a&&a!==w){const g=Math.round((W.guard-WPN[a.t].guard)*100);if(g)R[0][1]+=` <em class="${g>0?'up':'dn'}">${g>0?'+':''}${g}</em>`}}
    else{const c=Wpn.cur(),d=this.dmg(w),cd=c&&c!==w?this.dmg(c):null;
      R.push(['Damage',`${d}${cd!=null&&cd!==d?` <em class="${d>cd?'up':'dn'}">${d>cd?'+':''}${d-cd}</em>`:''}`]);
      if(W.bow)R.push(['Draw',`${W.draw} s to full`],['Uses','arrows']);
      else R.push(['Reach',W.reach>0?`+${W.reach} m`:W.reach<0?`${W.reach} m`:'normal'],['Stamina',W.st<.8?'light':W.st>1.15?'heavy':'normal']);
      const sp=[W.bleed&&'bleeds',W.burn&&'burns',W.shieldBreak&&'breaks shields',W.heavy&&!W.shieldBreak&&'strong heavy blows',W.unique&&'one of a kind, grows with you',w.t==='warden'&&'grows with you',W.twoH&&'needs both hands'].filter(Boolean);if(sp.length)R.push(['Special',sp.join(', ')])}
    return R},
  wearBar(w){const W=WPN[w.t];if(w.t==='warden')return'<p class="bf-w">Never breaks</p>';const f=w.d/W.dur;return`<p class="bf-w"><span class="bw"><i style="width:${Math.round(f*100)}%;background:${this.wc(f)}"></i></span>${w.d} / ${W.dur} wear left</p>`},
  wc(f){return f<.25?'#d0563a':f<.5?'#d8a43a':'#c9a45c'},
  draw(){const el=$('bagBody');if(!el)return;const m=this.mode,v=Wpn.inv(),S=Gear.sh(),st=Gear.stash(),cur=Wpn.cur(),arm=Gear.arm(),p=Gear.pots(),act=[],items=[];
    const A=(fn,txt,cls='')=>{act.push(fn);return`<button class="btn sm ${cls}" data-b="${act.length-1}">${txt}</button>`};
    // one picture; it: {ref, kind, L, name, img, on, u, n, wear, tag, dim}
    const T=it=>{items.push(it);const i=items.length-1,s=this.sel===it.ref;return`<button style="${it.ref&&WPN[it.ref.t]&&(wTier(it.ref.t)>1||WPN[it.ref.t].unique)?`border-color:${wCol(it.ref.t)}`:''}" class="bt${it.on?' on':''}${s?' sel':''}${it.dim?' dim':''}" data-s="${i}" title="${esc(it.name)}" aria-label="${esc(it.name)}" aria-pressed="${s}"><img alt="" src="${it.img}" draggable="false">${it.u?`<em>+${it.u}</em>`:''}${it.n!=null?`<small>${it.n}</small>`:''}${it.wear!=null?`<i style="width:${Math.round(it.wear*100)}%;background:${this.wc(it.wear)}"></i>`:''}${it.tag?`<b class="tg">${it.tag}</b>`:''}</button>`};
    const E=n=>'<span class="bt empty" aria-hidden="true"></span>'.repeat(Math.max(0,n));
    const G2=(w,L,kind)=>{const W=WPN[w.t];return T({ref:w,kind,L,name:(W.n+(w.u?' +'+w.u:'')),img:Pics.item(w.t),on:w===cur||w===arm,u:w.u,wear:w.t==='warden'?null:w.d/W.dur,
      tag:m==='anvil'?(w===this.pick?'Keep':this.pick&&w===this.sel?'Give up':''):''})};
    const sec=(t,n)=>`<div class="bg-sec"><span>${t}</span>${n?`<small>${n}</small>`:''}</div>`;
    $('bagH').textContent=m==='anvil'?'The anvil':m==='rack'?'The weapon rack':'Your bag';
    let h='';
    if(m==='anvil'){h+=sec('Weapons and shields')+`<div class="bg-grid">${v.map(w=>G2(w,v,'w')).join('')}${S.map(w=>G2(w,S,'s')).join('')}</div>`}
    else{h+=sec('Weapons',`${v.length} / ${WPN_MAX}`)+`<div class="bg-grid">${v.map(w=>G2(w,v,'w')).join('')}${E(WPN_MAX-v.length)}</div>`;
      h+=sec('Shields',`${S.length} / ${SHIELD_MAX}`)+`<div class="bg-grid">${S.map(w=>G2(w,S,'s')).join('')}${E(SHIELD_MAX-S.length)}</div>`;
      if(m==='rack')h+=sec('On the rack',`${st.length} / ${STASH_MAX}`)+`<div class="bg-grid">${st.map(w=>G2(w,st,'r')).join('')}${st.length?'':E(5)}</div>`;
      else{const sup=[T({ref:'flask',kind:'flask',name:'Tonic flasks',img:Pics.item('flask'),n:`${P.tonic}`})];
        if(Gear.arrows())sup.push(T({ref:'arrows',kind:'arrows',name:'Arrows',img:Pics.item('arrows'),n:Gear.arrows()}));
        for(const k of POT_KEYS)if(p[k])sup.push(T({ref:'pot:'+k,kind:'pot',k,name:POTS[k].n,img:Pics.item('pot:'+k),n:p[k],on:k===Gear.sel()}));
        h+=sec('Supplies')+`<div class="bg-grid">${sup.join('')}</div>`}}
    // the side panel: whatever was clicked
    const it=items.find(q=>q.ref===this.sel);let sd='';
    if(!it){if(this.sel)this.sel=null;sd=m==='anvil'?(this.pick?`<p class="bg-hint">Keeping the <b>${esc(WPN[this.pick.t].n)}</b>. Now click the one to give up.</p>`:'<p class="bg-hint">Click the weapon to keep, then the one to give up.</p><p class="bg-hint">Two of a kind make one mended weapon. Two different kinds make the kept one stronger.</p>'):'<p class="bg-hint">Click something to see it here.</p>'}
    else if(it.kind==='w'||it.kind==='s'||it.kind==='r'){const w=it.ref,W=WPN[w.t],sh=!!W.shield,inHand=w===cur,onArm=w===arm;
      sd=`<img class="bg-big" alt="" src="${it.img}"><div class="bn">${esc(W.n)}${w.u?` <em>+${w.u}</em>`:''}</div><div class="bsub">${it.kind==='r'?'On the rack':inHand?'In your hand':onArm?'On your arm':sh?'Shield':W.bow?'Bow':'Weapon'}</div>
        <div class="bf">${this.facts(w).map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('')}</div>${this.wearBar(w)}`;let acts='';
      if(m==='anvil'){if(!this.pick)acts=A(()=>{this.pick=w;this.sel=null;this.draw()},'Keep this one','pri');
        else if(this.pick===w)acts='<span class="bk">Keeping this one</span>'+A(()=>{this.pick=null;this.draw()},'Change');
        else{const r=Gear.combine(this.pick,w);sd+=`<p class="bg-cmb${r.no?' no':''}">${esc(r.no||r.say)}</p>`;acts=(r.no?'':A(()=>{const res=Gear.doCombine(this.pick,w);callout(res.no||(res.k==='up'?`Strengthened to +${res.u}`:'Mended'));this.sel=res.no?w:this.pick;this.pick=null;this.draw()},'Combine','pri'))+A(()=>{this.pick=null;this.sel=null;this.draw()},'Start over')}}
      else if(it.kind==='r')acts=A(()=>{const ok=sh?Gear.sh().length<SHIELD_MAX:v.length<WPN_MAX;if(!ok){callout(sh?'Your shield arm is full':'Your bag is full');return}st.splice(st.indexOf(w),1);(sh?Gear.sh():v).push(w);persist();Wpn.dress();Wpn.hud(true);this.draw()},'Take','pri');
      else{if(sh)acts=onArm?A(()=>{save.nl.shOn=-1;persist();Wpn.dress();Wpn.hud(true);this.draw()},'Unequip'):A(()=>{save.nl.shOn=S.indexOf(w);persist();Wpn.dress();Wpn.hud(true);this.draw()},'Equip','pri');
        else acts=inHand?'<span class="bk">Equipped</span>':A(()=>{Wpn.equip(v.indexOf(w));this.draw()},'Equip','pri');
        if(w.t!=='warden'){if(m==='rack')acts+=A(()=>{if(st.length>=STASH_MAX){callout('The rack is full');return}st.push(w);it.L.splice(it.L.indexOf(w),1);if(sh)save.nl.shOn=0;else save.nl.cur=Math.min(save.nl.cur|0,Math.max(0,v.length-1));this.sel=w;persist();Wpn.dress();Wpn.hud(true);this.draw()},'Put on the rack');
          else if(NLH.on)acts+=A(()=>{this.sel=null;this.drop(w,it.L)},'Drop')}}
      sd+=`<div class="ba">${acts}</div>`}
    else if(it.kind==='pot'){const k=it.k,P2=POTS[k];sd=`<img class="bg-big" alt="" src="${it.img}"><div class="bn">${esc(P2.n)} <small>×${p[k]}</small></div><div class="bsub">Potion</div><p class="bg-d">${esc(P2.d)}, for a minute.</p>
        <div class="ba">${A(()=>{this.close();Gear.drink(k)},'Drink','pri')}${k===Gear.sel()?'<span class="bk">On T</span>':A(()=>{save.nl.potSel=k;persist();Gear.hud(true);this.draw()},'Put on T')}</div>`}
    else if(it.kind==='arrows')sd=`<img class="bg-big" alt="" src="${it.img}"><div class="bn">Arrows <small>${Gear.arrows()} / ${ARROW_MAX}</small></div><p class="bg-d">Each shot from a bow uses one. Archers and captains carry them.</p>`;
    else sd=`<img class="bg-big" alt="" src="${it.img}"><div class="bn">Tonic flasks <small>${P.tonic} / ${maxTonic()}</small></div><p class="bg-d">R drinks one to heal. They refill at the Lantern and at lit waystones.</p>`;
    el.innerHTML=`<div class="bag2"><div class="bg-main">${h}</div><aside class="bg-side" id="bagSide">${sd}</aside></div>`;
    el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{Snd.tick();act[+b.dataset.b]()});
    el.querySelectorAll('[data-s]').forEach(b=>{const q=items[+b.dataset.s];b.onclick=()=>{Snd.tick();const now=performance.now(),dbl=m!=='anvil'&&this.lastRef===q.ref&&now-this.lastT<450;this.lastRef=dbl?null:q.ref;this.lastT=now;
      this.sel=q.ref;this.draw();
      // a double-click does the main thing the side panel offers (equip, take, drink)
      if(dbl){const f=$('bagSide')&&$('bagSide').querySelector('[data-b].pri');if(f){f.click();return}}
      const f=$('bagBody').querySelector(`[data-s="${items.indexOf(q)}"]`);f&&f.focus({preventScroll:true});
      if(innerWidth<=640){const sd2=$('bagSide');sd2&&sd2.scrollIntoView({block:'nearest',behavior:'smooth'})}}})},
  drop(w,L){if(!NLH.on)return;L.splice(L.indexOf(w),1);NL.dropItem(w.t,w.d,P.x+Math.sin(P.r)*.8,P.z+Math.cos(P.r)*.8,w.u|0);if(L===Wpn.inv())save.nl.cur=Math.min(save.nl.cur|0,Math.max(0,L.length-1));else save.nl.shOn=0;persist();Wpn.dress();Wpn.hud(true);this.draw()}};
