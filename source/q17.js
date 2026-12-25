
/* ===================== Nan Teasel: her landing, her story, and Nan's Hush =====================
   The third of the five, and the quiet one. Her husband Perrin rang the bell on the Long Night. She runs the ferry by
   Perrin's Landing (W.nan) alone now, says about as much as she needs to, and rings one bell once a night, for him.
   In the party record's "prog": nan 1 = met, 2 = told, 5 = power given, 6 = promised; nan-r0 the near water crossed, nan-r1
   the creeping water, nan-r2 the spare bell hung. The marsh itself is q18.js, her memory q19.js, her town q20.js. */
function nanFace(old){const L=[];for(const s of[-1,1]){L.push(part(ico(.031,1),'#232a33',{p:[s*.092,-.02,.294],s:[.85,1.25,.5],r:[0,s*.33,0]}),part(ico(.0095,0),'#e9eef2',{p:[s*.092+.01,.0,.313]}),part(box(.08,.016,.026),old?'#b9b6b0':'#6a5546',{p:[s*.098,.062,.296],r:[0,s*.33,s*-.12]}),part(ico(.034,1),'#c98a72',{p:[s*.158,-.095,.256],s:[1.1,.7,.4],r:[0,s*.6,0]}));
    if(old)for(const q of[0,1])L.push(part(box(.034,.007,.01),'#a9795e',{p:[s*.146,-.012-q*.026,.272],r:[0,s*.55,s*(.35-q*.6)]}))}
  L.push(part(ico(.026,1),'#c08a6c',{p:[0,-.062,.315],s:[.9,1.1,1]}),part(box(.074,.011,.014),'#7a3b32',{p:[0,-.118,.306]}),part(box(.02,.01,.012),'#7a3b32',{p:[.042,-.12,.299],r:[0,.2,.5]}));return propMesh(L)}
// a dark wool dress, a shawl the colour of wet slate, and a scarf over her hair
function nanCloth(old){const L=[],R=.325,g=old?'#4a4a63':'#565478',d=old?'#63698a':'#6f6a94',e='#c9bfa4';L.push(part(new THREE.CylinderGeometry(R*1.05,R*1.24,.62,20),g,{p:[0,.66,0],v:.04}),part(new THREE.CylinderGeometry(R*1.15,R*1.15,.06,20),'#3a2f2a',{p:[0,.6,0]}),part(box(.34,.42,.02),e,{p:[0,.5,R*1.2],r:[-.1,0,0]}),
    part(new THREE.CylinderGeometry(R*1.0,R*1.52,.3,18),d,{p:[0,.83,0],v:.05}),part(new THREE.TorusGeometry(R*1.03,.045,6,20),d,{p:[0,.985,0],r:[Math.PI/2,0,0]}));for(let i=0;i<18;i++){const a=i/18*TAU;L.push(part(box(.02,.09,.012),e,{p:[Math.sin(a)*R*1.49,.69,Math.cos(a)*R*1.49],r:[0,a,0]}))}
  // cork floats at her belt, and a ring on a cord that isn't hers
  if(old)L.push(part(cyl(.045,.045,.08,7),'#b98a56',{p:[-.3,.52,.26],r:[.2,0,.3]}),part(cyl(.045,.045,.08,7),'#c79a62',{p:[-.36,.45,.18],r:[.1,0,-.3]}),part(new THREE.TorusGeometry(.026,.008,5,10),'#e0b24a',{p:[0,.84,.42]}));return L}
function nanHead(old){const R=.338,L=[],c=old?'#7a4438':'#8c4a3c';L.push(part(new THREE.SphereGeometry(R,20,9,Math.PI/2+.92,TAU-1.84,0,Math.PI*.5),c,{p:[0,.012,-.012],v:.04}));for(let i=0;i<9;i++){const a=lerp(-1,1,i/8)*1.05;L.push(part(ico(.044,1),old?'#dcd8cf':'#6a5546',{p:[Math.sin(a)*R*.86,Math.cos(a)*R*.86,R*.42],s:[1.2,1,.8]}))}L.push(part(ico(.13,1),old?'#dcd8cf':'#6a5546',{p:[0,.1,-R*1.05],s:[1,.95,.8]}),part(cone(.06,.16,5),c,{p:[.05,-.12,-R*.98],r:[2.7,0,.3]}),part(cone(.06,.14,5),c,{p:[-.05,-.12,-R*.98],r:[2.7,0,-.3]}));return L}
// the ferry pole, with a bell on it whose tongue is tied up in rag
const nanPole=young=>propMesh([part(cyl(.026,.032,2.5,6),'#7a5c3e',{p:[0,.42,0]}),part(cone(.05,.1,6),'#5d6068',{p:[0,-.86,0],r:[Math.PI,0,0]}),part(box(.2,.03,.03),'#5a412c',{p:[.08,1.55,0]}),part(cyl(.05,.095,.14,8),'#c79a3f',{p:[.16,1.44,0]}),part(ico(.045,1),young?'#8a6a2c':'#d9cfb8',{p:[.16,1.36,0]})]);
function nanRig(young){const r=buildPill({race:0,top:'#d0a07c',bot:'#3f3c4a',hair:young?'#6a5546':'#dcd8cf',head:'none',eyew:'none',beard:'none',extra:'none',scale:.9}),up=new THREE.Group();up.position.y=-.73;up.add(propMesh(nanCloth(!young)));r.upper.add(up);r.face.add(nanFace(!young),propMesh(nanHead(!young)));const st=nanPole(young);st.rotation.x=Math.PI/2;r.staff=st;r.R.hand.add(st);return r}

/* ---------- the landing, laid out round its own middle: the water to the north, her hut to the west ---------- */
const NGR={x:0,z:0},NJET={x:0,z:-9.2},NBELL=[4.6,-3.4],NSPOT=[1.5,-5.4];
function nanSet(W){if(W.nan){NGR.x=W.nan.x;NGR.z=W.nan.z}}
function nanDress(W,c){const s=W.nan;if(!s||!MDL.ready)return;const CH=NL.CH,inC=(x,z)=>x>=c.x0&&x<c.x0+CH&&z>=c.z0&&z<c.z0+CH;if(c.x0>s.x+60||c.x0+CH<s.x-60||c.z0>s.z+60||c.z0+CH<s.z-60)return;const X=s.x,Z=s.z,R=mulberry(s.id*47+5),put=(n,x,z,ry=0,k=1,o)=>{if(inC(X+x,Z+z))odaPut(n,X+x,Z+z,ry,k,o)};
  put('marsh_h2',-10.5,.5,1.35);put('netrack',9.6,1.4,-.5,1.1);put('lanternpost',-3.4,-4.6,.6,.8);put('punt',8.6,-6.4,2.1,.9);put('willow',11.5,-13,1,1.15);put('willow',-13.5,-12,3,1.05);put('willow',-6,13,2,1);put('cypress_a',15,8,1);put('cypress_b',-17,8,4);
  for(let i=0;i<30;i++){const a=i/30*TAU+R()*.12,r=10.6+R()*2;if(Math.abs(Math.sin(a))<.24&&Math.cos(a)>0)continue;put('reeds',Math.sin(a)*r,-16+Math.cos(a)*r,R()*6,.9+R()*.5,{obs:false})}
  for(let i=0;i<14;i++){const a=R()*TAU,r=17+R()*12;put(['cypress_a','cypress_b','willow','mosslog'][i%4],Math.sin(a)*r,6+Math.cos(a)*r*.8,R()*6,.8+R()*.4)}for(let i=0;i<7;i++)put('toadstools',(R()-.5)*22,4+R()*8,R()*6,1,{obs:false});
  const K0=(x,z,ry=0)=>inC(X+x,Z+z)?kit(BW,X+x,Z+z,ry):null;let K;
  // two stools, two cups. One of them is always clean
  if(K=K0(-4.4,1.6,.3)){K.add(cyl(.62,.62,.09,10),'#7a5c3e',{p:[0,.72,0],v:.06});K.add(cyl(.09,.13,.7,7),'#5a412c',{p:[0,.35,0]});for(const q of[-1,1]){K.add(cyl(.28,.3,.1,8),'#86653f',{p:[q*1.15,.46,0],v:.06});for(let i=0;i<3;i++){const a=i*2.1;K.add(cyl(.035,.04,.44,5),'#5a412c',{p:[q*1.15+Math.sin(a)*.18,.22,Math.cos(a)*.18]})}K.add(cyl(.075,.06,.14,8),q>0?'#8fa6b0':'#c9bfa4',{p:[q*.3,.84,0]})}K.circ(0,0,.7)}
  // the bell she rings
  if(K=K0(NBELL[0],NBELL[1],.2)){for(const q of[-1,1])K.add(cyl(.1,.13,3.1,7),'#5a412c',{p:[q*.85,1.5,0]});K.add(box(2.2,.16,.2),'#6b4b33',{p:[0,3.02,0]});for(const q of[-1,1])K.add(box(1.4,.07,.9),'#4b4a3e',{p:[q*.56,3.42,0],r:[0,0,-q*.5]});K.circ(-.85,0,.2);K.circ(.85,0,.2)}}
const nanPlace=(m,x,z,y=0)=>{m.position.set(NGR.x+x,H(NGR.x+x,NGR.z+z)+y,NGR.z+z);return m};
// the still water, the jetty, the bell on its beam and the ferry: there while anyone is near
function nanLand(){const g=new THREE.Group(),y0=H(NGR.x,NGR.z-7)+.05;{const f=new THREE.CircleGeometry(10.4,30);f.rotateX(-Math.PI/2);const p=f.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(NGR.x+p.getX(i),NGR.z-16+p.getZ(i))+.07);const m=new THREE.Mesh(f,Marsh.water());m.position.set(NGR.x,0,NGR.z-16);g.add(m)}
  const L=[];for(let i=0;i<9;i++)L.push(part(box(2.1,.1,.62),i%2?'#7a6248':'#86704f',{p:[0,.42,-5.2-i*.7],r:[0,(i%3-1)*.02,0],v:.07}));for(const q of[-1,1])for(const z of[-5.4,-8,-10.7])L.push(part(cyl(.1,.12,1.5,6),'#4f3c2b',{p:[q*1.05,.3,z]}));const j=propMesh(L);j.position.set(NGR.x,y0,NGR.z);g.add(j);
  const b=Marsh.boatMesh();b.position.set(NGR.x+2.35,y0+.1,NGR.z-9.6);b.rotation.y=.12;g.add(b);const bl=Marsh.bellMesh(-1);nanPlace(bl,NBELL[0],NBELL[1],2.9);g.add(bl);g.userData={b,bl,y0};scene.add(g);return g}

/* ---------- Nan's Hush: a quiet that walks with you ----------
   For eight seconds nothing inside it can call, sound a horn, cast or loose an arrow, and whatever it touches falters and
   hits softer. Nobody who hasn't seen you will notice you, a blow from the quiet lands far harder (UNHEARD), and anyone not
   already on top of you loses you. Horses and animals don't mind it at all. */
const UNHEARD=2;
const Hush={has:false,cd:0,CD:24,LAST:8,R:26,t:99,x:0,z:0,g:null,who:null,n:0,
  sync(){const h=NLH.on&&Story.is()&&Story.p('nan')>=5;if(h!==this.has){this.has=h;if(h)Pane.cur='nan'}},
  use(){if(!this.has||G.mode!=='play'||!NLH.on||Dlg.on||G.paused||anyPanel()||Mill.in||this.cd>0||P.act==='dead'||P.act==='down')return;this.cd=this.CD;this.hear(P.x,P.z);for(const[id]of NLNet.north())NLNet.send(id,'hush',{x:rnd1(P.x),z:rnd1(P.z)})},
  hear(x,z,who=null){this.x=x;this.z=z;this.t=0;this.who=who;this.n++;this.lost=0;const near=Math.hypot(P.x-x,P.z-z)<60;if(near){Snd.tone('sine',196,195,2.6,.2,.9);Snd.tone('sine',98,97,3,.12,.9);const c=Snd.ctx,m=Snd.master;if(c&&m&&m.gain){const v=save.settings.vol,t=c.currentTime;m.gain.cancelScheduledValues(t+.5);m.gain.setTargetAtTime(v*.16,t+.55,.14);m.gain.setTargetAtTime(v,t+2.6,.7)}}this.touch()},
  live(){return this.t<this.LAST},
  // everything inside it now; bosses shake it off after three seconds
  touch(){const now=performance.now();for(const f of FOES)if(!f.dead&&Math.hypot(f.x-this.x,f.z-this.z)<this.R){if((f.D.herald||f.D.tyrant||f.D.boss)&&this.t>3)continue;f.hush=now+350}},
  on(f){return f.hush>performance.now()},
  // is this Warden walking in the quiet?
  hides(T){return this.live()&&Math.hypot(T.x-this.x,T.z-this.z)<this.R-2},
  tough(f){return!!(f.D.herald||f.D.tyrant||f.D.boss||f.caller||f.gran||f.forge||f.place||f.fake||f.real)},
  build(){const wg=new THREE.CylinderGeometry(1,1,1,72,1,true),y=wg.attributes.position,c=[];for(let i=0;i<y.count;i++){const v=y.getY(i)>0?0:1;c.push(.42*v,.5*v,1*v)}wg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const mk=()=>new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});this.g=new THREE.Group();this.w=[new THREE.Mesh(wg,mk()),new THREE.Mesh(wg,mk())];for(const m of this.w){m.frustumCulled=false;this.g.add(m)}scene.add(this.g)},
  update(dt,time){if(this.cd>0)this.cd=Math.max(0,this.cd-dt);const el=$('nanPane');if(el&&this.has){const k=Math.round((1-this.cd/this.CD)*100);if(k!==this._k){this._k=k;el.style.setProperty('--k',k+'%');el.classList.toggle('rdy',k>=100)}}
    if(this.t>this.LAST+.5||!NLH.on){if(this.g)this.g.visible=false;return}if(!this.g)this.build();this.g.visible=true;this.t+=dt;{const a=this.who?remotes.get(this.who):P;if(a&&Math.hypot(a.x-this.x,a.z-this.z)<40){this.x=a.x;this.z=a.z}}if(this.live())this.touch();
    const y=H(this.x,this.z)+.7,r=this.R*easeOut(clamp(this.t/.9,0,1)),o=clamp((this.LAST-this.t)/1.2,0,1);this.w[0].position.set(this.x,y,this.z);this.w[0].scale.set(r,1.5,r);this.w[0].material.opacity=o*.34;const q=(this.t*.45)%1;this.w[1].position.set(this.x,y,this.z);this.w[1].scale.set(r*(1-q),.7,r*(1-q));this.w[1].material.opacity=o*.22*Math.sin(q*Math.PI);
    if(Math.random()<dt*14)for(const f of FOES)if(!f.dead&&this.on(f)&&Math.random()<.35)emit(f.x,f.y+1.9*(f.D.scale||1),f.z,{n:1,c:[.7,.9,2.2],sp:.15,up:-.2,life:.7,size:.12,grav:.4})}};
{const F=Foe.prototype,u0=F.update,c0=F.callSquad,a0=F.alert,h0=F.hit,k0=NL.onKill,calm=s=>s==='wander'||s==='idle'||s==='patrol'||s==='return';
  F.callSquad=function(){if(!Hush.on(this))c0.call(this)};
  // nobody notices what they cannot hear, unless you walk into them
  F.alert=function(loud){if(!loud&&Hush.live()&&calm(this.state)&&!Hush.tough(this)){const T=this.pick();if(T&&Hush.hides(T)&&Math.hypot(T.x-this.x,T.z-this.z)>2.2)return}a0.call(this,loud)};
  F.hit=function(dmg,heavy,fx,fz,local,sb){if(!this.remote&&!this.dead&&!this.fake&&Hush.on(this)&&calm(this.state)){dmg*=UNHEARD;emit(this.x,this.y+1.4,this.z,{n:26,c:[.8,1,2.6],sp:4,up:1.4,life:.7,size:.16,grav:1});if(local)callout('They never heard you')}return h0.call(this,dmg,heavy,fx,fz,local,sb)};
  F.update=function(dt,time){if(!this.remote&&!this.dead){const h=Hush.on(this);if(h!==!!this.hd){this.hd=h;this.dmgK*=h?.7:1/.7;if(h&&this.hn!==Hush.n){this.hn=Hush.n;if(!this.D.herald&&!this.D.tyrant&&!(this.atk&&this.atk.charge)&&this.type!=='yes_brute'&&!calm(this.state)){this.atk=null;this.act='hurt';this.actT=-.55;this.cd=Math.max(this.cd,.6)}}}
      if(h){if(this.D.ranged){this.rcd=Math.max(this.rcd||0,.6);if(this.atk&&this.atk.shoot){this.atk=null;this.act='idle'}}
        // not on top of you: they have lost you
        if(this.state==='fight'&&!this.atk&&!Hush.tough(this)&&Hush.t>.7){const T=this.pick();if(T&&Hush.hides(T)&&Math.hypot(T.x-this.x,T.z-this.z)>8.5){this.state='idle';this.stT=0;this.dropToken();this.home={x:this.x,z:this.z};if(T.local&&!Hush.lost){Hush.lost=1;callout('They\u2019ve lost you')}}}}}return u0.call(this,dt,time)};
  // every enemy that falls brings both powers back a little sooner
  NL.onKill=function(f,near){if(near){Ear.cd=Math.max(0,Ear.cd-2);Hush.cd=Math.max(0,Hush.cd-2)}return k0.call(this,f,near)}}

/* ---------- her story ---------- */
const Nan={s:0,n:null,chk:0,pt:0,
  STEP:[['Go to the ferry landing',()=>'On the water near Perrin\u2019s Landing'],['Ask her about the Long Night',()=>'E to talk'],['Bells and water',()=>Marsh.in?Marsh.todo():'Step onto the ferry'],['The ferry\u2019s last round',()=>Marsh.in?Marsh.todo():'Step onto the ferry'],['The ferry\u2019s last round',()=>Marsh.todo()],['Go back to the landing',()=>Marsh.todo()]],
  is(){return Story.is()&&!!NL.W.nan},p(k){return Story.p(k)|0},act(k,ph){Party.act({k:'prog',id:k,ph});Missions.cacheKey='';this.chk=0},
  step(){const o=this.p('nan');if(o>=5)return 5;if(o<2)return o;return this.p('nan-r2')?3:2},won(){return this.p('nan')>=5},
  town(){return NL.W.towns.find(t=>t.warden==='nan')},
  known(){return this.is()&&(this.p('nan')>0||(Story.told('five')&&Story.found({id:this.town().id})))},
  card(){const st=this.step(),S=st<5||Marsh.in?this.STEP[st]:null,o=NL.W.nan;return S?{id:'nan',k:'five',site:o.id,x:o.x,z:o.z,title:S[0],who:'Anyone',key:S[1](),nan:1,help:this.p('nan')?'Nan Teasel, the one with the bell. She runs the ferry near Perrin\u2019s Landing.':'One bell, once a night, out on the marsh near Perrin\u2019s Landing. Go and see who rings it.'}:null},
  target(){const s=this.step(),o=this.n;if(Marsh.in)return Marsh.aim();if(s>=2&&s<5)return{x:NGR.x+NJET.x,z:NGR.z+NJET.z,y:2.6};return o?{x:o.x,z:o.z,y:2.5}:{x:NL.W.nan.x,z:NL.W.nan.z,y:2.4}},
  dots(){return this.step()===2?['Near water','Creeping water','Spare bell'].map((n,i)=>(this.p('nan-r'+i)?'\u25cf ':'\u25cb ')+n).join('   '):''},
  say(t,s){if(this.n)Dlg.say('Nan',t,s||4.6)},
  home(){const n=this.n;if(!n)return;n.way=null;n.then=null;n.x=NGR.x+NSPOT[0];n.z=NGR.z+NSPOT[1];n.ry=.5;n.base='pole';n.seat=null;n.r.root.visible=true},
  spawn(){if(this.n)return;this.n=mkNPC('nan','Nan','',nanRig(false),0,0,0,'pole');this.n.isNan=true;this.home()},
  gone(){if(!this.n)return;Story.drop(this.n);this.n=null},
  exit(){if(Marsh.in)Marsh.out();this.telling=false;this.gone();this.pc=null;if(this.g){scene.remove(this.g);this.g=null}},
  close(){return Math.hypot(P.x-NL.W.nan.x,P.z-NL.W.nan.z)<90},
  ring(v=.34){const g=this.g;if(g)g.userData.sw=1;Ear3.note(196,NGR.x+NBELL[0],NGR.z+NBELL[1],v,0,3,{far:210});Ear3.note(392,NGR.x+NBELL[0],NGR.z+NBELL[1],v*.3,0,1.8,{far:150})},
  tick(dt,time){Hush.sync();Pane.sync();Hush.update(dt,time);const on=NLH.on&&this.is()&&MDL.ready;if(!on){if(this.n)this.gone();return}nanSet(NL.W);const now=performance.now(),id=Party.cur().code+NL.W.seed;if(this.pc!==id){this.pc=id;Marsh.wipe();this.s=this.step();this.hail=this.saw=false;this._v=undefined;if(this.g){scene.remove(this.g);this.g=null}}
    const away=Mill.in||Gran.in||Wood.in||Works.in||!!Places.now(),d=Marsh.in||Cut.on?0:Math.hypot(P.x-NGR.x,P.z-NGR.z);if((Marsh.in||d<140)&&!away)this.spawn();else if(d>175||away)this.gone();
    if(d<150&&!away&&!Marsh.in&&!Cut.on){if(!this.g&&NL.ch.size&&NL.ch.get(NL.key(Math.floor(NGR.x/NL.CH),Math.floor((NGR.z-10)/NL.CH))))this.g=nanLand()}else if(this.g&&(d>175||away)){scene.remove(this.g);this.g=null}
    if(this.g){const u=this.g.userData;u.b.position.y=u.y0+.1+Math.sin(time*1.1)*.03;u.b.rotation.z=Math.sin(time*.8)*.02;u.sw=Math.max(0,(u.sw||0)-dt*.35);u.bl.rotation.x=Math.sin(time*3.6)*.5*u.sw*u.sw}
    // one ring, out on the marsh. Just the one
    if(!Marsh.in&&!Cut.on&&!away&&d<190&&G.mode==='play'&&!Dlg.on&&now>this.pt){if(this.pt)this.ring();this.pt=now+(this.pt?70000:2500)}
    const n=this.n;if(!n)return;if(now-this.chk>300){this.chk=now;NL.W.nan.name=this.p('nan')?'Nan\u2019s ferry':'The ferry landing';const s=this.step();if(s!==this.s){this.s=s;Missions.cacheKey='';if(s<5&&this.close()&&!Missions.manual){Missions.track='nan';Missions.off=false}if(s===5&&!this.mine)this.gift(true);this.mine=false}}
    if(!Marsh.in)walkNPC(n,dt);if(!Marsh.in&&this.s===0&&!this.hail&&G.mode==='play'&&!Cut.on&&d<20&&P.act!=='dead'){this.hail=true;this.say(Horse.riding?'Horse stays this side.':'Ferry\u2019s a penny. Talking\u2019s extra.',4.6)}this.watch()},
  gift(friend){if(friend&&!this.close()&&!Marsh.in){showBanner('Nan\u2019s Hush',`Your friends won it for all of you. ${isTouch?'Tap Hush':'Press Z'}: nothing near you can call for help`,5600,'#a9b8f0');return}Snd.bell();emit(P.x,P.y+1.2,P.z,{n:60,c:[.8,1.1,2.8],sp:4,up:2,life:1.2,size:.2,grav:0});showBanner('Nan\u2019s Hush',`${isTouch?'Tap Hush':'Press Z'}: a quiet that walks with you. No horns, no arrows, and nobody notices you. Strike first, and it hurts${Pane.list().length>1?`. ${isTouch?'Tap Pane':'N'} changes which power is lit`:''}`,6800,'#a9b8f0')},
  talk(n){const s=this.s=this.step(),t=this.town(),ours=t&&Story.ours(t),S=stats();
    if(Marsh.in){if(Marsh.ride>=0)return true;Dlg.open(n,[Marsh.hint()]);return true}
    if(s===0){Dlg.open(n,['...','You\u2019re dripping on my jetty.','Nan. Teasel. There\u2019s tea.','That lantern. I had one of those. No, sit. You\u2019ll have the clean cup, he won\u2019t mind.'],()=>{P.hp=S.hp;P.st=S.st;Snd.heal();if(this.p('nan')<1){this.act('nan',1);if(!Story.told('five'))showBanner('Nan Teasel','One of the five great Wardens. Alive, and running a ferry.',5200,'#a9b8f0')}});return true}
    if(s===1){Dlg.open(n,['You want to know why I ring it.','I don\u2019t tell it. I\u2019ve never told it. People come over the water and they don\u2019t ask, and that\u2019s how I like people.','Well. You asked.'],()=>{this.telling=true;if(this.p('nan')<2){this.act('nan',2);this.saw=true;News.send('is hearing Nan\u2019s story',0,true)}Cut.play(()=>{this.telling=false;this.after()},'nan')});return true}
    if(s===5&&ours&&this.p('nan')<6){Dlg.open(n,['The horns stopped. I was mid-river. I put the pole down and just sat there.','They named that town after him, you know. He\u2019d have hated it. He\u2019d have told everybody about it for a year.','He\u2019ll start talking, up there. He\u2019s very good at it. It\u2019ll sound like your own idea.','I\u2019ll be at the spire. You\u2019ll know I\u2019m there, because you won\u2019t hear a thing.'],()=>{this.act('nan',6);showBanner('Nan\u2019s promise','She will be at the spire when you need her.',5000,'#a9b8f0');gainXP(500,P.x,P.y+2.5,P.z)});return true}
    if(s===5){const L=['Heron\u2019s back. That\u2019s all the news there is.','I rang it last night and stayed out on the water to hear it. It carries.',ours?'They keep bringing me soup. I live in a marsh. I am not short of wet things.':'Those horns in the Landing. Each one brings more of them. A horn can\u2019t blow if there\u2019s no such thing as noise.',Tam.p('tam')?'Tam\u2019s alive? Does he still talk to bees? ... Good.':'Somebody whistles, some nights, off to the south. I put the kettle on when I hear it. I couldn\u2019t tell you why.','You\u2019re all right. You don\u2019t fill gaps.'];Dlg.open(n,[L[n.lineI++%L.length]]);return true}
    Dlg.open(n,[s>=3?'One more crossing. I\u2019ll be in the boat this time.':'Step onto the ferry. I\u2019ll take you as far as the first bell.']);return true},
  after(){this.s=this.step();if(!this.n)return;if(this.s!==2){this.home();return}setTimeout(()=>{if(!this.n||Marsh.in)return;Dlg.open(this.n,['I had the quiet ready, right there in my hand. I could have stopped that voice before it reached him. And I looked up instead.','I\u2019ve never used it since. It was so quiet, after. I don\u2019t want to be the one who makes it like that.','His bell\u2019s still out there. It came down in the old water, past the drowned tower. That\u2019s where I put my light.','The marsh goes by bells. Somebody has to be on the ropes while somebody\u2019s in the boat. There used to be two of us.','So. Can you ring?'],()=>{if(Missions.track!=='nan'&&!Missions.manual)Missions.track='nan'})},500)},
  watch(){const v=this.p('nan');if(this._v===undefined){this._v=v;return}if(v>=2&&this._v<2&&!this.saw&&!Cut.on&&!Marsh.in&&this.n&&Math.hypot(P.x-this.n.x,P.z-this.n.z)<26&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down'){this.telling=true;Cut.play(()=>{this.telling=false;this.after()},'nan')}this._v=v},
  // after the last bell
  take(){const n=this.n;if(!n||this.p('nan')>=5)return;P.vx=P.vz=0;Snd.cure();Dlg.open(n,['...','I\u2019ve only ever been underneath it. Or holding the rope. I never once heard it from the water.','That\u2019s what he meant it to sound like. That\u2019s what he was ringing for. So we\u2019d know which way was home.','He said to me, that night: you hold the quiet, and I\u2019ll make the noise. Best marriage in the north.','Take the light. Go on. It isn\u2019t a sad thing, quiet. I\u2019d forgotten. It\u2019s only where you wait for somebody.'],()=>{if(this.p('nan')>=5)return;this.mine=true;this.act('nan',5);this.gift();const txt='won Nan\u2019s Hush for the party';Party.note(txt);gainXP(1200,P.x,P.y+2.6,P.z);News.send(txt,1200);News.feed(`You ${txt}`);if(Missions.track==='nan')Missions.track=null;setTimeout(()=>this.say('No charge for the crossing.',4.5),7000)},{x:Marsh.X(Marsh.bigAt[0]),z:Marsh.Z(Marsh.bigAt[1])})},
  prompt(K){if(!this.is()||!this.n)return null;if(Marsh.in)return Marsh.prompt(K);const near=(x,z,r)=>Math.hypot(P.x-NGR.x-x,P.z-NGR.z-z)<r;
    if(near(NJET.x,NJET.z,2.6)){if(this.p('nan')>=2)return{t:`<kbd>${K}</kbd>Step onto the ferry`,fn:()=>Marsh.enter()};return{t:'The ferry. <small>Talk to her first</small>',fn:()=>{}}}
    if(this.p('nan')>=2&&near(NBELL[0],NBELL[1],2.1))return{t:`<kbd>${K}</kbd>Remember the Long Night <small>watch it again</small>`,fn:()=>Cut.play(()=>{},'nan')};return null}};
// she leans on her pole and watches the water, and turns to you a beat late
function poseNan(n,dt,time){const r=n.r,on=Dlg.on&&Dlg.npc===n;r.staff.visible=true;if(n.boat){r.staff.visible=false;sr(r.R.sh,-.6,0,.32);sr(r.R.el,-1.15,0,0);sr(r.L.sh,-.6,0,-.32);sr(r.L.el,-1.15,0,0);n.ht=damp(n.ht||0,Math.sin(time*.31)*.5,2,dt);sr(r.neck,.02,n.ht,0);r._sq+=.12;bodyApply(r);pillSync(r,dt,time);return}
  sr(r.R.sh,-.75,0,-.1);sr(r.R.el,-.75,0,0);r.staff.rotation.x=Math.PI/2-.12;if(!on){sr(r.L.sh,-.7,0,.5);sr(r.L.el,-1.1,0,0);n.ht=damp(n.ht||0,Math.sin(time*.23)*.35,2,dt);sr(r.neck,.04,n.ht,0);r._rx+=.05}else{sr(r.neck,-.03,0,.05)}bodyApply(r);pillSync(r,dt,time)}
{const u0=updateNPCs;updateNPCs=(dt,time)=>{const T=G.paused?0:dt;Nan.tick(T,time);const n=Nan.n;u0(dt,time);if(n&&Nan.n===n&&n.r.root.visible){n.sp=n.v/3.2;if(Marsh.in)Marsh.seat(n);poseNan(n,T,time)}}}
