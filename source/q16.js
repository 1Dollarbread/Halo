
/* ===================== how each weapon is swung =====================
   Every kind of weapon has its own way of moving, for Wardens and enemies alike. A move is two poses, the wind-up and the
   blow, and armPose fills in what lies between, on the same clock as the old swings (PA): c chest, s and e the weapon arm's
   shoulder and elbow, l and k the other arm's, b the body [lean, lift, squash, twist], p where the weapon points (0 is
   straight ahead, 1.57 straight up; left out, it stays across the hand), spin a whole turn on the spot.
   ASPD is how quick each kind is: light things land more often, heavy things land harder. */
const MV_R={c:[0,0,0],s:[-.35,0,-.2],e:[-.55,0,0],l:[-.2,0,.24],k:[-.4,0,0],b:[0,0,0,0]};
const mv=(c,s,e,b,o)=>Object.assign({c,s,e,b},o||{});
const STYLES={
  // long and pointed: straight thrusts, then a lunge
  thrust:{l1:mv([[0,-.75,0],[.1,.55,0]],[[.55,0,-.4],[-1.45,0,.1]],[[-1.7,0,0],[-.05,0,0]],[[-.06,0,.02,-.35],[.22,0,.05,.32]],{p:[.05,0],l:[[-1.1,0,-.35],[-.5,0,.3]],k:[[-.5,0,0],[-1.2,0,0]]}),
    l2:mv([[-.1,-.7,0],[.12,.6,0]],[[-.5,0,-.7],[-1.7,0,.12]],[[-2,0,0],[-.05,0,0]],[[-.1,.04,0,-.35],[.24,0,.05,.35]],{p:[-.3,-.2],l:[[-1.3,0,-.35],[-.5,0,.3]]}),
    l3:mv([[.1,-.95,0],[.2,.7,0]],[[.8,0,-.35],[-1.5,0,.1]],[[-1.8,0,0],[0,0,0]],[[-.14,0,.1,-.5],[.38,.12,-.06,.4]],{p:[.1,.02],l:[[-1.2,0,-.4],[.3,0,.5]]}),
    hv:mv([[-.2,-1,0],[.2,1,0]],[[-1.3,.2,-1.5],[-1.3,-.3,.85]],[[-.5,0,0],[-.1,0,0]],[[-.1,.1,-.05,-.6],[.2,0,.1,.6]],{l:[[-1.2,0,-.9],[-1.2,0,.6]],spin:1})},
  // the halberd: a thrust, a chop and a sweep
  pole:{l1:mv([[0,-.75,0],[.1,.55,0]],[[.55,0,-.4],[-1.45,0,.1]],[[-1.7,0,0],[-.05,0,0]],[[-.06,0,.02,-.35],[.22,0,.05,.32]],{p:[.05,0],l:[[-1.1,0,-.35],[-.5,0,.3]]}),
    l2:mv([[-.25,-.4,0],[.3,.4,0]],[[-2.8,0,-.45],[-.75,0,.3]],[[-.7,0,0],[-.1,0,0]],[[-.18,.08,-.06,-.2],[.3,0,.12,.2]],{l:[[-2.4,0,-.5],[-.7,0,-.2]]}),
    l3:mv([[.05,-1.1,0],[.1,.95,0]],[[-1.2,.3,-1.5],[-1.25,-.3,.85]],[[-.3,0,0],[-.05,0,0]],[[-.05,0,.05,-.6],[.16,0,.06,.6]],{l:[[-1.2,0,-1],[-1.1,0,.8]]}),
    hv:mv([[-.4,0,0],[.35,0,0]],[[-3.05,0,-.2],[-.5,0,.05]],[[-.8,0,0],[-.05,0,0]],[[-.26,.5,-.12,0],[.32,0,.26,0]],{l:[[-2.8,0,-.3],[-.5,0,-.2]],k:[[-.6,0,0],[-.4,0,0]]})},
  // two hands and the whole back: wide cuts either way, then a full turn
  great:{l1:mv([[-.05,-1.15,0],[.1,1,0]],[[-1.1,.3,-1.55],[-1.3,-.3,.9]],[[-.35,0,0],[-.05,0,0]],[[-.12,0,-.02,-.65],[.22,0,.1,.65]],{l:[[-1.2,0,-1],[-1.2,0,.9]],k:[[-.5,0,0],[-.6,0,0]]}),
    l2:mv([[-.05,1.1,0],[.1,-1,0]],[[-1.3,-.3,1],[-1.2,.3,-1.45]],[[-.5,0,0],[-.05,0,0]],[[-.12,0,-.02,.65],[.22,0,.1,-.65]],{l:[[-1.2,0,.9],[-1.1,0,-.9]],k:[[-.6,0,0],[-.5,0,0]]}),
    l3:mv([[0,-1,0],[.05,.5,0]],[[-1.2,.2,-1.5],[-1.35,0,-.9]],[[-.2,0,0],[0,0,0]],[[-.1,-.0,.12,-.5],[.12,.1,-.04,.2]],{l:[[-1.1,0,-.9],[-1.3,0,.9]],spin:1}),
    hv:mv([[-.4,-.1,0],[.35,0,0]],[[-3.1,0,-.1],[-.45,0,.05]],[[-1.1,0,0],[-.05,0,0]],[[-.28,.55,-.14,0],[.34,0,.3,0]],{l:[[-3,0,-.25],[-.45,0,-.2]],k:[[-1,0,0],[-.3,0,0]]})},
  // blunt and heavy: up from the ground, round from the side, down from the sky
  hammer:{l1:mv([[.2,-.8,0],[-.15,.5,0]],[[.75,.1,-.75],[-1.95,-.1,.4]],[[-.25,0,0],[-.3,0,0]],[[.1,0,.14,-.4],[-.1,.16,-.1,.4]],{l:[[-.3,0,.7],[-.9,0,.7]]}),
    l2:mv([[0,.95,0],[.12,-.75,0]],[[-1.3,-.3,.9],[-1.15,.3,-1.4]],[[-1.1,0,0],[-.1,0,0]],[[-.1,0,.02,.5],[.22,0,.1,-.5]],{l:[[-1.1,0,.5],[-.3,0,.8]]}),
    l3:mv([[-.35,-.2,0],[.35,.1,0]],[[-3,0,-.3],[-.5,0,0]],[[-1,0,0],[-.1,0,0]],[[-.24,.26,-.1,0],[.32,0,.24,0]],{l:[[-2.4,0,-.2],[-.4,0,-.1]]}),
    hv:mv([[-.45,0,0],[.4,0,0]],[[-3.2,0,-.1],[-.4,0,0]],[[-1.3,0,0],[-.05,0,0]],[[-.3,.85,-.16,0],[.36,0,.36,0]],{l:[[-3.1,0,-.2],[-.4,0,-.15]],k:[[-1.2,0,0],[-.3,0,0]]})},
  // chops: down from the right shoulder, down from the left, then both feet off the ground
  chop:{l1:mv([[-.2,-.55,-.1],[.25,.5,.1]],[[-2.7,0,-1],[-.75,-.1,.6]],[[-1,0,0],[-.1,0,0]],[[-.16,.04,-.04,-.25],[.28,0,.1,.3]]),
    l2:mv([[-.15,.6,.1],[.25,-.5,-.1]],[[-2.4,-.3,.85],[-.65,.2,-.95]],[[-1.2,0,0],[-.1,0,0]],[[-.14,.04,-.04,.3],[.28,0,.1,-.3]]),
    l3:mv([[-.35,0,0],[.35,0,0]],[[-3,0,-.2],[-.55,0,0]],[[-1.1,0,0],[-.05,0,0]],[[-.22,.34,-.1,0],[.34,0,.2,0]],{l:[[-2.8,0,-.3],[-.5,0,-.15]]}),
    hv:mv([[-.1,-1.2,0],[.15,1.05,0]],[[-1.5,.3,-1.6],[-1.2,-.3,.9]],[[-.6,0,0],[0,0,0]],[[-.16,.1,-.06,-.8],[.3,0,.14,.7]],{l:[[-.9,0,.9],[-.2,0,1.1]]})},
  // quick and close: a stab, a backhand cut, and one from over the shoulder
  knife:{l1:mv([[0,-.5,0],[.08,.5,0]],[[.25,0,-.3],[-1.5,0,.15]],[[-1.9,0,0],[-.02,0,0]],[[-.02,0,.08,-.25],[.3,0,-.04,.3]],{p:[0,0]}),
    l2:mv([[0,.7,0],[.05,-.6,0]],[[-1.35,-.2,1],[-1.25,.2,-1.1]],[[-1.5,0,0],[-.2,0,0]],[[-.02,0,.06,.3],[.22,0,0,-.35]]),
    l3:mv([[-.2,-.3,0],[.3,.2,0]],[[-2.7,0,-.3],[-1.05,0,.1]],[[-1.4,0,0],[-.5,0,0]],[[-.16,.22,-.08,0],[.36,0,.1,0]],{p:[-.5,-1.1]}),
    hv:mv([[.15,-.9,0],[.2,.6,0]],[[.9,0,-.4],[-1.5,0,.1]],[[-1.7,0,0],[0,0,0]],[[.12,0,.24,-.4],[.42,.2,-.14,.35]],{p:[.15,-.1],l:[[-.9,0,-.3],[.8,0,.5]]})},
  // low and wide, as you'd cut corn
  reap:{l1:mv([[.2,-1.2,0],[.28,1.05,0]],[[-.75,.35,-1.6],[-.95,-.35,.95]],[[-.3,0,0],[-.1,0,0]],[[.04,0,.1,-.7],[.24,0,.08,.7]],{l:[[-.9,0,-1],[-.8,0,.8]]}),
    l2:mv([[.2,1.1,0],[.28,-1.05,0]],[[-1,-.35,1],[-.8,.35,-1.5]],[[-.5,0,0],[-.1,0,0]],[[.04,0,.1,.7],[.24,0,.08,-.7]],{l:[[-.8,0,.8],[-.8,0,-.9]]}),
    l3:mv([[.2,-1,0],[.25,.5,0]],[[-.8,.2,-1.55],[-.95,0,-1.1]],[[-.2,0,0],[0,0,0]],[[.05,0,.2,-.5],[.2,0,.1,.2]],{l:[[-.8,0,-.9],[-.9,0,1]],spin:1}),
    hv:mv([[-.4,-.3,0],[.4,.2,0]],[[-3,0,-.5],[-.3,0,.2]],[[-.8,0,0],[-.6,0,0]],[[-.24,.4,-.12,0],[.4,0,.26,0]],{l:[[-2.8,0,-.3],[-.3,0,-.1]]})},
  // light and curved: rising, falling, and round
  sabre:{l1:mv([[.1,-.7,.1],[-.05,.6,-.1]],[[-.1,.2,-1],[-2.05,-.2,.6]],[[-.5,0,0],[-.1,0,0]],[[.04,0,.08,-.35],[.08,.08,-.08,.4]],{l:[[-.4,0,.8],[.3,0,1]]}),
    l2:mv([[-.05,.6,-.1],[.15,-.6,.1]],[[-2.2,-.2,.75],[-.5,.2,-1.2]],[[-.6,0,0],[-.1,0,0]],[[-.06,.06,-.05,.35],[.22,0,.06,-.4]],{l:[[.3,0,1],[-.4,0,.8]]}),
    l3:mv([[0,-.8,0],[.05,.4,0]],[[-1.3,.2,-1.3],[-1.45,0,-.6]],[[-.7,0,0],[0,0,0]],[[-.04,0,.08,-.4],[.14,.14,-.06,.1]],{l:[[-.9,0,.9],[-.3,0,1.2]],spin:-1}),
    hv:mv([[-.1,-1,0],[.2,.9,0]],[[-1.5,.3,-1.5],[-1.2,-.3,.95]],[[-1.2,0,0],[0,0,0]],[[-.18,.1,0,-.6],[.4,.1,-.06,.6]],{l:[[-1.2,0,.3],[.7,0,.8]]})},
  // no weapon at all
  fists:{l1:mv([[0,-.55,0],[.05,.6,0]],[[.4,0,-.3],[-1.5,0,.2]],[[-2,0,0],[0,0,0]],[[-.04,0,.04,-.3],[.2,0,0,.35]],{l:[[-1,0,-.2],[-.6,0,.1]],k:[[-1.6,0,0],[-1.7,0,0]]}),
    l2:mv([[0,.55,0],[.05,-.6,0]],[[-.9,0,.1],[-.5,0,-.1]],[[-1.7,0,0],[-1.8,0,0]],[[-.04,0,.04,.3],[.2,0,0,-.35]],{l:[[.4,0,.3],[-1.5,0,-.2]],k:[[-2,0,0],[0,0,0]]}),
    l3:mv([[.2,-.5,0],[-.2,.4,0]],[[.5,0,-.3],[-2.4,0,.25]],[[-1.6,0,0],[-.9,0,0]],[[.12,0,.2,-.2],[-.16,.3,-.12,.3]],{l:[[-.9,0,-.1],[-.4,0,.4]]}),
    hv:mv([[-.35,0,0],[.35,0,0]],[[-3,0,.1],[-.7,0,.2]],[[-.8,0,0],[-.3,0,0]],[[-.24,.4,-.12,0],[.32,0,.26,0]],{l:[[-3,0,-.1],[-.7,0,-.2]],k:[[-.8,0,0],[-.3,0,0]]})}};
const STYLE_OF={spear:'thrust',certainty:'thrust',halberd:'pole',great:'great',chorus:'great',hammer:'hammer',mace:'hammer',axe:'chop',cleaver:'chop',torch:'chop',dagger:'knife',hungerfang:'knife',scythe:'reap',sabre:'sabre',fists:'fists'};
const styleOf=t=>STYLES[STYLE_OF[wFam(t)]]||null;
const ASPD={knife:1.32,sabre:1.16,fists:1.2,thrust:1.02,pole:.9,chop:.95,reap:.9,great:.84,hammer:.88},SWINGS={l1:1,l2:1,l3:1,hv:1},aspd=(t,a)=>SWINGS[a]?ASPD[STYLE_OF[wFam(t)]]||1:1;
// a blow that goes all the way round strikes all the way round
const spins=(t,a)=>{const S=styleOf(t);return!!(S&&S[a]&&S[a].spin)};
function armPose(r,a,T,m){const w=PA[a].win,d=PA[a].dur,h=w+.12,q=Math.min(h+.12,d-.05),K=(n,R)=>key(T,[[0,R],[w,m[n][0]],[h,m[n][1],'o'],[q,m[n][1]],[d,R]]);
  const c=K('c',MV_R.c),s=K('s',MV_R.s),e=K('e',MV_R.e),b=K('b',MV_R.b);if(m.l){const l=K('l',MV_R.l);sr(r.L.sh,l[0],l[1],l[2])}if(m.k){const k=K('k',MV_R.k);sr(r.L.el,k[0],k[1],k[2])}else if(m.l)sr(r.L.el,-.5,0,0);
  r._rx=b[0]+r._rx*.3;r._lift=b[1];r._sq=b[2];r._ry=b[3];r._rz*=.3;if(m.spin)r._spin=m.spin*TAU*easeIO(clamp((T-w+.06)/.32,0,1));
  sr(r.chest,c[0],c[1],c[2]);sr(r.R.sh,s[0],s[1],s[2]);sr(r.R.el,e[0],e[1],e[2]);r.spine.rotation.x+=c[0]*.5;
  // the weapon turned in the hand, so a thrust goes in point first
  if(m.p&&r.weapon&&r.weapon.userData.rx0!=null)r._aim=[key(T,[[0,[m.p[0]]],[w,[m.p[0]]],[h,[m.p[1]],'o']])[0],easeIO(clamp(T/(w*.6),0,1)*(1-clamp((T-q)/Math.max(.05,d-q),0,1)))]}
// once the whole body is posed: point the weapon straight ahead of its owner, whatever the arm and the back are doing
const _aq=new THREE.Quaternion(),_bq=new THREE.Quaternion(),_ae=new THREE.Euler();
function aimWeapon(r){if(!r._aim||!r.weapon)return;_aq.identity();for(let o=r.weapon.parent;o&&o!==r.root;o=o.parent)_aq.premultiply(o.quaternion);_bq.setFromEuler(_ae.set(Math.PI/2-r._aim[0],0,0));_aq.invert().multiply(_bq);r.weapon.rotation.set(r.weapon.userData.rx0,0,0);r.weapon.quaternion.slerp(_aq,r._aim[1])}
// remember how a weapon sits in the hand, and which way this body swings it
function armed(r,t){r.wst=styleOf(t);const w=r.weapon;if(w&&!w.userData.bow&&w.userData.rx0==null)w.userData.rx0=w.rotation.x}

/* ===================== what each enemy carries =====================
   Decided when he appears, so what he holds is what he drops: wt his weapon, sh a shield worth taking (KITK is the list both
   are sent as numbers from, for the other Wardens' screens). */
const KITK=Object.keys(WPN);
function foeKit(f,kit){const D=f.D,L=LOOT[f.type];if(kit){f.wt=KITK[kit[0]-1]||null;f.sh=KITK[kit[1]-1]||null;return}
  f.wt=D.ranged?wpnRoll(Math.random()<.35?'longbow':'bow',f.pl):D.wpn?foeWpn(f):null;f.sh=null;for(const[t,ch]of L&&L.gear||[])if(!f.sh&&Math.random()<ch)f.sh=wpnRoll(t,f.pl)}
function foeArm(f){const r=f.rig,D=f.D;if(f.wt&&!(r.skel&&D.claws)){const w=wpnMesh(f.wt),bow=WPN[f.wt].bow;(bow?r.L:r.R).hand.add(w);r.weapon=w;armed(r,f.wt)}else if(!f.wt)r.wst=r.mon?null:STYLES.fists;
  if(f.sh&&r.L&&r.L.el){dropShield(r);const m=gearMesh(f.sh);m.position.set(.06,-.17,.02);m.rotation.set(0,Math.PI/2,0);r.L.el.add(m);f.shm=m;if(!r.shield||r.shield===true)r.shield=m}}
// arrows come one at a time: a bowman waits until nobody else has just shot at the same Warden
const Volley={t:new Map(),ok(T){return performance.now()>(this.t.get(T.id)||0)},shot(T){this.t.set(T.id,performance.now()+1500)}};
// how many Wardens are here: fights are smaller for one
const crewN=(x,z)=>NLNet.pl.filter(T=>!T.comp&&Math.hypot(T.x-x,T.z-z)<170).length;
// after a blow lands there is a moment's grace: anything else that hits in that half second does a third as much
const Grace={t:0,f:0,take(d){const n=performance.now();if(n<this.t)return d*.34;if(d>2)this.t=n+550;return d},flinch(){const n=performance.now();if(n<this.f)return false;this.f=n+1150;return true}};

/* ===================== G.P.T.'s camps =====================
   Fourteen small camps by the roads (site kind "outpost", put into a world last of all, with eight more waystones). Five of
   his soldiers hold each one. Beat them and the camp is the party's for good: rest there, and travel there from the map.
   "prog" op-<site id> is 1 once it is taken. */
const Posts={fl:new Map(),
  all(){const W=NL.W||NL.world();return W._op||(W._op=W.sites.filter(s=>s.k==='outpost'))},
  mine(s){return!!Missions.phase('op-'+s.id)||Endgame.won()},
  key:s=>'op-'+s.id+':guard',
  near(r){let b=null,bd=r;if(NLH.on&&NL.W&&!Ins())for(const s of this.all()){const d=Math.hypot(s.x-P.x,s.z-P.z);if(d<bd){bd=d;b=s}}return b},
  need(W){for(const s of this.all()){if(this.mine(s))continue;const k=this.key(s);if(Missions.spawned.has(k)||NLNet.takenBy(k)||!Missions.near(s.x,s.z,125))continue;
    const sv=Missions.left.get(k),lv=W.north(s.z);Missions.left.delete(k);let g;if(sv)g=Missions.survivors(sv,s.x+2,s.z+3,Math.random);
    else{g={m:[]};const pl=foeLevel(s.x,s.z,lv);[[pl>=6?'yes_captain':'yes_blade',2.6,1.4],['yes_spear',-3,2.4],['yes_shield',0,4.4],['yes_archer',5.6,-3.4],[pl>=4?'yes_torch':'yes_blade',-4.6,-2.6]].forEach(([t,x,z],i)=>{const f=new Foe(t,s.x+x,s.z+z,g,lv);f.r=Math.atan2(x,z);g.m.push(f);if(!i)g.lead=f})}
    g.id=k;g.post=s.id;g.mission=k;for(const f of g.m)f.group=g;Missions.spawned.set(k,g)}},
  taken(g){const s=NL.W.sites[g.post];if(!s||this.mine(s))return;Party.act({k:'prog',id:'op-'+s.id,ph:1});News.send(`took ${s.name} from G.P.T. You can travel there now.`,0,true);Snd.horn();showBanner(`${s.name} is yours`,'Rest by its fire, and travel here from the map whenever you like.',4600,'#8fe0d2');
    gainXP(60*(1+save.level*.12),s.x,H(s.x,s.z)+2.6,s.z);Camp.bundle({coins:[8,14],iron:[1,3],wood:[2,4]},s.x+1.6,s.z+1.8);const t=wpnFind(true);NL.dropItem(t,WPN[t].dur,s.x-1.8,s.z+1.8);Ways.burst(s,[1.6,3,2.6])},
  line(s){return this.mine(s)?'Yours. You can rest and travel here':'G.P.T. holds it with five soldiers. Beat them and it is yours'},
  flag(s){const g=new THREE.Group(),y=H(s.x+3,s.z-2);g.add(propMesh([part(cyl(.07,.09,6.4,7),'#5c412d',{p:[0,3.2,0]}),part(ico(.13,0),'#c9a45c',{p:[0,6.45,0]})]));const own=this.mine(s),c=new THREE.Group();c.position.set(.06,5.4,0);
    c.add(propMesh(own?[part(box(1.9,1.15,.05),'#1f7f73',{p:[.98,0,0]}),part(ico(.27,0),'#ffd27a',{p:[.95,0,0],s:[1,1.35,.2]})]:[part(box(1.9,1.15,.05),'#efeae0',{p:[.98,0,0]}),...[-1,1].map(q=>part(box(.12,.2,.07),'#1b1a1d',{p:[.95+q*.24,.16,0]})),part(box(.56,.08,.07),'#1b1a1d',{p:[.95,-.2,0]})]));g.add(c);g.position.set(s.x+3,y,s.z-2);scene.add(g);return{g,c,own}},
  drop(id){const f=this.fl.get(id);if(!f)return;scene.remove(f.g);f.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});this.fl.delete(id)},
  update(dt,time){const on=NLH.on&&NL.W&&!Ins();if(this.w!==NL.W){for(const id of[...this.fl.keys()])this.drop(id);this.w=NL.W}if(!on){for(const id of[...this.fl.keys()])this.drop(id);return}
    for(const s of this.all()){const near=Math.hypot(s.x-P.x,s.z-P.z)<230,f=this.fl.get(s.id);if(!near){if(f)this.drop(s.id);continue}if(f&&f.own!==this.mine(s)){this.drop(s.id);continue}if(!f)this.fl.set(s.id,this.flag(s));else{f.c.rotation.y=.5+Math.sin(time*1.3+s.id)*.16;f.c.children[0].rotation.x=Math.sin(time*3+s.id)*.05}}}};

/* ===================== the shop =====================
   One card for each thing: its picture, what it does, a price tag and a Buy button that says what is missing if you can't
   afford it. The same cards are used at the camp's stall and in the towns. */
const Shop={say:'',
  // what the smith has today: six weapons and a shield of the grade that suits you
  arms(){const c=Camp.rec(),seed=(c&&c.seed)||1,day=Math.floor((c&&c.clock||0)/3600)+(Camp.shop?Camp.shop.id*97:0),T=tierAt(save.level),L=[],pool=LOOT_W.filter(f=>!WPN[f].shield);
    for(let i=0;L.length<6&&i<40;i++){const f=pool[Math.floor(NLGen.hash(day,31+i,seed,7)*pool.length)%pool.length];if(!L.some(q=>wFam(q)===f))L.push(T>1?f+'_'+T:f)}const s=NLGen.hash(day,77,seed,7)<.65?'kite':'buckler';L.push(T>1?s+'_'+T:s);return L},
  price(t){return[0,18,26,38,54,76][wTier(t)]||20},
  buy(i){const t=this.arms()[i];if(!t||Camp.tl()<2)return;if(!Camp.spend([0,0,0,this.price(t),0])){this.say='Not enough coins.';Camp.draw();return}Snd.chime?.();
    const full=WPN[t].shield?Gear.sh().length>=SHIELD_MAX:Wpn.inv().length>=WPN_MAX;if(full){NL.dropItem(t,WPN[t].dur,P.x+Math.sin(P.r)*1.1,P.z+Math.cos(P.r)*1.1);this.say=`Bought: ${WPN[t].n}. Your bag is full, so it lies at your feet.`}else{Wpn.add(t,WPN[t].dur);this.say=`Bought: ${WPN[t].n}. It's in your ${WPN[t].shield?'bag':'hand'}.`}Camp.draw()},
  card(img,name,sub,price,coins,attr,o={}){const no=o.no||(coins<price?`Need ${price-coins} more`:'');return`<div class="sh-card"${o.col?` style="border-color:${o.col}"`:''}><span class="sh-pic"><img alt="" src="${img}">${o.n?`<em>${o.n}</em>`:''}</span><b${o.col?` style="color:${o.col}"`:''}>${esc(name)}</b><small>${sub}</small><div class="sh-foot"><span class="sh-tag${coins<price?' short':''}"><i></i>${price}</span><button class="btn sm${no?'':' pri'}" ${attr}${no?' disabled':''} aria-label="Buy ${esc(name)} for ${price} coins">${no||'Buy'}</button></div></div>`},
  // how a weapon on the shelf measures up to the best you carry
  vs(t){const W=WPN[t];if(W.shield){const a=Gear.arm();return`Stops ${Math.round(W.guard*100)}%${a?` <i>(yours: ${Math.round(WPN[a.t].guard*100)}%)</i>`:''}`}const v=Wpn.inv().filter(w=>!!WPN[w.t].bow===!!W.bow).map(wPow),d=Math.round(wPow({t})*100),b=v.length?Math.round(Math.max(...v)*100):0;return`Damage ${d}${b?` <i class="${d>b?'up':d<b?'dn':''}">(your best: ${b})</i>`:''}`},
  // the purse, and what you just bought: above the shelves, where it stays in sight
  top(){return`<span class="sh-tag big"><i></i>${Camp.stock()[3]|0} coins</span>${this.say?`<span class="sh-say" role="status">${esc(this.say)}</span>`:''}`},
  html(){const coins=Camp.stock()[3]|0,sh=Camp.shop,pots=Gear.pots(),H1=t=>`<h3 class="sh-h">${t}</h3>`;let h=sh?'':`<div class="sh-wal" id="cp-trader">Trader's stall</div>`;
    h+=H1('Potions')+`<div class="sh-grid">${POT_KEYS.map(p=>this.card(Pics.item('pot:'+p),POTS[p].n,esc(POTS[p].d)+` <i>(you have ${pots[p]|0})</i>`,Camp.price('pot'),coins,`data-buy="pot" data-p="${p}"`,{no:pots[p]>=POT_MAX?'Full':''})).join('')}</div>`;
    h+=H1(Camp.tl()>=2?'Arrows and arms':'Arrows')+`<div class="sh-grid">${this.card(Pics.item('arrows'),'10 arrows',`For any bow <i>(you have ${Gear.arrows()})</i>`,Camp.price('arrows'),coins,'data-buy="arrows"',{n:'\u00d710',no:Gear.arrows()>=ARROW_MAX?'Full':''})}${Camp.tl()>=2?this.arms().map((t,i)=>this.card(Pics.item(t),WPN[t].n,this.vs(t),this.price(t),coins,`data-arm="${i}"`,{col:wCol(t)})).join(''):''}</div>`;return h}};
