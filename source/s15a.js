
/* ===================== Ingram Holt: the ship in the ice, his story, and Ingram's Stand =====================
   The last of the five, and the shield. Forty soldiers from Fortywatch stood behind him on the Long Night. His shield held,
   and they did not. He lives in the hold of an old ship frozen into a pond in the snowfields (W.ingram), and keeps forty
   small lamps lit there, one for each. His hands shake when he holds anything.
   In the party record's "prog": ingram 1 = met, 2 = told, 3 = the forty lit, 5 = power given, 6 = promised;
   ingram-r0 to -r2 the three stretches of ice. Every stretch, and the forty, leaves a letter. The ice is s15b.js, his
   memory s15c.js. Everything here is registered once with Places (the bottom of this file). */
const IGR={x:0,z:0},ISHIP={x:0,z:-3,ry:.06},ISPOT=[3.2,9.6],IICE=[0,-17.5],IHOLD=[0,7.6];
function ingSet(W){if(W.ingram){IGR.x=W.ingram.x;IGR.z=W.ingram.z}}
const ingAt=(x,z,y=0)=>new THREE.Vector3(IGR.x+x,H(IGR.x+x,IGR.z+z)+y,IGR.z+z);

/* ---------- Ingram himself: very big, very gentle, and never quite still ---------- */
function ingFace(old){const L=[];for(const s of[-1,1]){L.push(part(ico(.028,1),'#20262d',{p:[s*.09,-.015,.296],s:[.9,1.1,.5],r:[0,s*.33,0]}),part(ico(.009,0),'#eef2f4',{p:[s*.09+.009,.004,.314]}),
    // heavy brows that worry about everything
    part(box(.1,.026,.03),old?'#c9c4bb':'#6d5a48',{p:[s*.095,.06,.297],r:[0,s*.33,s*(old?.22:.06)]}),part(ico(.036,1),'#c98e78',{p:[s*.162,-.088,.255],s:[1.1,.7,.4],r:[0,s*.6,0]}))}
  L.push(part(ico(.034,1),'#c4876c',{p:[0,-.058,.318],s:[1,1.15,1.05]}));if(old)L.push(part(box(.022,.07,.008),'#b88a72',{p:[.13,.04,.284],r:[0,.4,.5]}));return propMesh(L)}
// a quilted coat in faded Fortywatch blue, a thick scarf, and big mittened hands
function ingCloth(old){const L=[],R=.325,g=old?'#56697a':'#5f7588',d=old?'#46535f':'#4d5e6d';L.push(part(new THREE.CylinderGeometry(R*1.08,R*1.22,.66,20),g,{p:[0,.66,0],v:.05}));
  for(let i=0;i<5;i++)L.push(part(new THREE.TorusGeometry(R*(1.1+i*.024),.014,4,20),d,{p:[0,.44+i*.12,0],r:[Math.PI/2,0,0]}));
  L.push(part(new THREE.CylinderGeometry(R*1.2,R*1.2,.08,20),'#3b3029',{p:[0,.52,0]}),part(box(.12,.1,.03),'#9a8a6a',{p:[0,.52,R*1.21]}),part(new THREE.TorusGeometry(R*1.0,.075,7,20),old?'#8c3b30':'#7a3a2e',{p:[0,.99,0],r:[Math.PI/2,0,0]}),part(box(.12,.34,.05),old?'#8c3b30':'#7a3a2e',{p:[.12,.8,R*1.12],r:[-.12,0,.1]}));return L}
function ingHead(old){const L=[],c=old?'#b8b3aa':'#6d5a48';L.push(part(new THREE.SphereGeometry(.335,18,8,0,TAU,0,Math.PI*.3),c,{p:[0,.03,-.03],s:[1,.75,1],v:.04}));for(const s of[-1,1])L.push(part(ico(.06,1),c,{p:[s*.3,-.06,.02],s:[.6,1,1]}));return L}
// the little lamp he always has in his hands
const ingLamp=()=>{const g=new THREE.Group(),L=[part(cyl(.055,.07,.03,8),'#5a4630',{p:[0,0,0]}),part(cyl(.05,.05,.13,8),'#c9b89a',{p:[0,.08,0]}),part(cone(.065,.06,8),'#5a4630',{p:[0,.17,0]}),part(new THREE.TorusGeometry(.03,.006,4,8),'#5a4630',{p:[0,.22,0]})];g.add(propMesh(L));const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.022,1),M.flame);f.position.y=.085;f.scale.set(1,1.5,1);g.add(f);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.78,.32),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));h.scale.setScalar(.5);h.position.y=.09;g.add(h);g.fl=f;return g};
function ingRig(young){const r=buildPill({race:0,top:'#d0a080',bot:young?'#474c54':'#3e434a',hair:young?'#6d5a48':'#b8b3aa',head:young?'ironhelm':'none',eyew:'none',beard:young?'chops':'full',extra:'none',scale:1.36}),up=new THREE.Group();up.position.y=-.73;up.add(propMesh(ingCloth(!young)));r.upper.add(up);r.face.add(ingFace(!young));if(!young)r.face.add(propMesh(ingHead(true)));
  if(young){const s=propMesh([part(cbox4(1.02,1.42,.09),'#6b7a88',{v:.04}),part(ico(.17,1),'#c9b26a',{p:[0,.05,.08],s:[1,1,.5]}),part(box(.08,1.3,.05),'#4b5866',{p:[0,0,.06]}),part(box(.9,.07,.05),'#4b5866',{p:[0,.32,.06]})]);r.shield=s;r.inner.add(s);s.position.set(0,.78,.62)}
  else{const l=ingLamp();r.lamp=l;r.R.hand.add(l);l.position.set(.02,-.06,.05)}return r}

/* ---------- the ship in the ice ---------- */
// a hull as a shell: wide in the middle, a pointed bow, a blunt stern that has rotted open onto the hold
function ingHull(){const g=new THREE.CylinderGeometry(1,1,20,14,10,true,-Math.PI/2,Math.PI);g.rotateX(Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(z+10)/20,f=u<.5?Math.pow(Math.sin(u*Math.PI),.55):1-Math.pow((u-.5)*2,3)*.18;p.setXYZ(i,x*3.2*f,y*2.6*(.55+.45*f)-(u<.2?(.2-u)*2.4:0),z)}g.computeVertexNormals();return g}
function ingShip(){const g=new THREE.Group(),L=[],T='#3f3328',T2='#4b3c2e',S='#e9eef2';
  L.push(part(ingHull(),T,{v:.05}));{const h=ingHull();h.scale(-.97,.97,.985);L.push(part(h,'#2b221c'))}
  // strakes along the side, the rail, the deck boards (some gone), a broken mast and its fallen yard
  for(let k=0;k<4;k++)for(const s of[-1,1])L.push(part(box(.06,.09,17-k*1.2),T2,{p:[s*(3.15-k*.25),-.45-k*.55,-.6+k*.3],r:[0,s*-.01,s*(.2+k*.15)]}));for(const s of[-1,1])L.push(part(box(.16,.16,18.6),T2,{p:[s*3.12,.05,-.4]}));
  for(let i=0;i<22;i++){if(i===6||i===7||i===15)continue;const z=-9+i*.82;L.push(part(box(Math.min(6,6.4*Math.pow(Math.sin(clamp((z+10)/20,0,1)*Math.PI),.55)+.1),.08,.74),i%2?'#5a4836':'#524130',{p:[0,-.05,z],v:.06}))}
  L.push(part(cyl(.22,.26,6.4,8),'#4d3d2c',{p:[0,3.1,-2.6],r:[.05,0,.08]}),part(cone(.3,.7,6),'#4d3d2c',{p:[0,6.4,-2.4],r:[.2,0,.1],s:[1,1,.6]}),part(cyl(.1,.12,7.4,6),'#4d3d2c',{p:[2.6,.6,1.2],r:[0,.4,1.38]}));
  // snow on the deck and against the windward side, and icicles off the rail
  for(let i=0;i<9;i++)L.push(part(ico(1,1),S,{p:[(i%3-1)*1.6,.05,-7.5+i*1.9],s:[1.1,.2,1.2],j:.1,v:.03,seed:i}));for(let i=0;i<7;i++)L.push(part(ico(1.3,1),S,{p:[-3.3,-1.4,-7+i*2.4],s:[.9,.7,1.6],j:.12,seed:i+9}));
  for(let i=0;i<14;i++)L.push(part(cone(.05,.26+(i%3)*.12,4),'#d6e6f0',{p:[3.15,-.14-(i%3)*.06,-8+i*1.2],r:[Math.PI,0,0]}));
  // the hold: shelves down both sides, a cot, a stove, and a curtain he never draws
  for(const s of[-1,1])for(const y of[-1.3,-.4])L.push(part(box(.42,.06,7.6),'#6a5440',{p:[s*2.25,y,3.6]}));L.push(part(box(1.1,.38,2.2),'#5a4632',{p:[-1.2,-1.85,1.2]}),part(box(1,.1,2),'#8c3b30',{p:[-1.2,-1.6,1.2]}),part(cyl(.32,.36,.9,8),'#2a2726',{p:[1.3,-1.7,.4]}),part(cyl(.07,.07,2.4,6),'#2a2726',{p:[1.3,-.3,.4]}));
  // a plank to step down into the hold, and the stern post
  L.push(part(box(1.1,.08,2.6),'#6a5440',{p:[0,-1.75,8.9],r:[-.52,0,0]}),part(box(.3,3,.3),T2,{p:[0,-1,9.6]}));
  const m=propMesh(L);m.receiveShadow=true;g.add(m);
  // forty small lamps on the shelves, one for each of them
  const F=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045,1),M.flame,40),K=new THREE.InstancedMesh(cyl(.06,.07,.13,6),new THREE.MeshLambertMaterial({color:'#8a7a5e'}),40),o=new THREE.Object3D();g.userData.fl=[];
  for(let i=0;i<40;i++){const s=i<20?-1:1,j=i%20,y=j<10?-1.27:-.37,z=.4+(j%10)*.7;o.position.set(s*2.2,y+.07,z);o.scale.setScalar(1);o.updateMatrix();K.setMatrixAt(i,o.matrix);o.position.y+=.13;o.scale.set(1,1.5,1);o.updateMatrix();F.setMatrixAt(i,o.matrix);g.userData.fl.push([s*2.2,y+.2,z])}F.instanceMatrix.needsUpdate=K.instanceMatrix.needsUpdate=true;F.frustumCulled=K.frustumCulled=false;g.add(K,F);g.userData.F=F;
  const li=new THREE.PointLight(new THREE.Color(1,.62,.3),14,13,1.6);li.position.set(0,-.5,4.4);g.add(li);g.userData.li=li;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.4,.7,.28),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.22}));gl.scale.set(4,2.4,1);gl.position.set(0,-.9,6.4);g.add(gl);return g}
// the pond: a sheet of grey ice round the hull, a lamp post at each step of the road north, and the path out onto the long ice
function ingLand(){const g=new THREE.Group();{const f=new THREE.CircleGeometry(19,40);f.rotateX(-Math.PI/2);const p=f.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),w=1+Math.sin(Math.atan2(x,z)*5)*.06;if(r>19*w*.96){p.setX(i,x*w*.96);p.setZ(i,z*w*.96)}p.setY(i,H(IGR.x+p.getX(i),IGR.z-6+p.getZ(i))+.06)}const m=new THREE.Mesh(f,new THREE.MeshStandardMaterial({color:'#a9bcc8',roughness:.55,metalness:.05}));m.position.set(IGR.x,0,IGR.z-6);m.receiveShadow=true;g.add(m)}
  const s=ingShip();s.position.copy(ingAt(ISHIP.x,ISHIP.z,1.45));s.rotation.set(.04,ISHIP.ry,.12);g.add(s);g.userData.ship=s;
  // the road posts: dark until the forty are lit
  const P0=[],fl=[];for(let i=0;i<7;i++){const x=Math.sin(i*1.7)*1.2,z=-15-i*3.1,y=H(IGR.x+x,IGR.z+z);P0.push(part(cyl(.07,.09,1.6,6),'#4a3c2e',{p:[x,y+.8,z]}),part(box(.26,.3,.26),'#3a3028',{p:[x,y+1.72,z]}),part(cone(.21,.2,4),'#2c2622',{p:[x,y+1.97,z],r:[0,Math.PI/4,0]}));fl.push([x,y+1.72,z])}
  const pm=propMesh(P0);pm.position.set(IGR.x,0,IGR.z);g.add(pm);g.userData.road=fl.map(([x,y,z])=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.8,.34),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85}));h.scale.setScalar(1.6);h.position.set(IGR.x+x,y,IGR.z+z);g.add(h);return h});
  scene.add(g);return g}
function ingDress(W,c){const s=W.ingram;if(!s||!MDL.ready||!Places.w('ingram'))return;const CH=NL.CH,inC=(x,z)=>x>=c.x0&&x<c.x0+CH&&z>=c.z0&&z<c.z0+CH;if(c.x0>s.x+60||c.x0+CH<s.x-60||c.z0>s.z+60||c.z0+CH<s.z-60)return;const X=s.x,Z=s.z,R=mulberry(s.id*53+11),put=(n,x,z,ry=0,k=1,o)=>{if(inC(X+x,Z+z))odaPut(n,X+x,Z+z,ry,k,o)};
  put('sled',6.4,12.4,.7);put('fishrack',-6.8,10.6,-.3,1.1);put('drift',-7.5,-2,1.2,1.4,{obs:false});put('drift',8.2,-8,.3,1.2,{obs:false});put('iceshards',10.5,-14,.4);put('iceshards',-11,-15,2);put('snowrock',12.5,4,1,1.1);put('snowrock',-13,3,2.4);put('woodstack',-4.4,12.6,.2);
  for(let i=0;i<16;i++){const a=R()*TAU,r=24+R()*14;put(['snowfir_a','snowfir_b','snowfir_s','snowrock'][i%4],Math.sin(a)*r,Math.cos(a)*r*.9,R()*6,.8+R()*.4)}for(let i=0;i<8;i++){const a=R()*TAU,r=20+R()*8;put('snowtwig',Math.sin(a)*r,Math.cos(a)*r,R()*6,1,{obs:false})}
  // two crates by the stern: one for sitting on, one for the oil
  const K0=(x,z,ry=0)=>inC(X+x,Z+z)?kit(BW,X+x,Z+z,ry):null;let K;if(K=K0(5.6,10.8,.3)){K.add(box(.9,.7,.9),'#6a5440',{p:[0,.35,0],v:.06});K.add(box(.6,.55,.6),'#5a4632',{p:[1.1,.27,.3],v:.06});K.add(cyl(.12,.14,.4,8),'#4a5866',{p:[1.1,.75,.3]});K.circ(0,0,.6);K.circ(1.1,.3,.45)}}

/* ---------- Ingram's Stand: you don't move ----------
   For eight seconds you, and any friend within nine metres of you, can't be staggered or knocked down: health can't fall
   below one, blows land softer, and whoever lands one rocks back off you. Sleep, horses and the wind can't shift you
   either. Heralds and their like stagger too, and the dragon is felled (Drake.FELL.stand). */
const Stand={has:false,cd:0,CD:22,LAST:8,R:9,t:99,x:0,z:0,who:null,n:0,g:null,rk:0,
  sync(){const h=NLH.on&&Story.is()&&Story.p('ingram')>=5;if(h!==this.has){this.has=h;if(h)Pane.cur='ingram'}},
  can(){return this.has&&G.mode==='play'&&NLH.on&&!Dlg.on&&!G.paused&&!anyPanel()&&!Mill.in&&this.cd<=0&&P.act!=='dead'&&P.act!=='down'},
  use(){if(!this.has)return;if(this.cd>0){callout('Not yet. Your hands are still shaking.');return}if(!this.can())return;this.cd=this.CD;this.plant(P.x,P.z);for(const[id]of NLNet.north())NLNet.send(id,'ingram',{st:[rnd1(P.x),rnd1(P.z)]})},
  plant(x,z,who=null){this.x=x;this.z=z;this.t=0;this.who=who;this.n++;this.rk=0;const near=Math.hypot(P.x-x,P.z-z)<70;if(near){Snd.tone('sine',73.4,73,2.6,.32,.5);Snd.tone('triangle',146.8,146,1.8,.07,.6);Snd.clang(.35);G.trauma=Math.max(G.trauma||0,.35);
      emit(x,H(x,z)+.15,z,{n:46,c:[1.5,1.7,1.9],sp:7,up:.5,life:.9,size:.3,grav:3,spread:1});if(this.mine()){ST.drowsy=0;if(P.act==='sleep')startAct('rise');if(P.act==='hurt')P.act='idle';P.vx=P.vz=0;callout('You don\u2019t move.')}}if(Works.in&&Works.foe()&&this.mine())Drake.fell('stand',!who)},
  live(){return this.t<this.LAST},
  // is this Warden inside it? (whoever used it carries it with them)
  holds(T){return this.live()&&Math.hypot(T.x-this.x,T.z-this.z)<this.R},mine(){return this.holds(P)},
  boss(f){return!!(f.D.herald||f.D.tyrant||f.D.boss)},
  // a blow that lands on you while you stand: it rings off, and the one who struck it rocks back
  rang(fx,fz){const now=performance.now();if(now-(this.rt||0)<120)return;this.rt=now;Snd.clang(.7);emit(P.x,P.y+1.2,P.z,{n:16,c:[1.8,2,2.3],sp:5,up:1,life:.45,size:.12,grav:4});G.hitstop=Math.max(G.hitstop||0,.05);if(fx==null)return;
    let b=null,bd=5.5;for(const f of FOES){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z),e=Math.hypot(f.x-fx,f.z-fz);if(e<2.6+(f.rad||0)&&d<bd+(f.rad||0)){bd=d;b=f}}if(b)this.rock(b,true)},
  rock(f,send){if(f.remote){if(send)NLNet.send(f.owner,'ingram',{rk:f.fid});return}if(f.dead)return;const big=this.boss(f),dx=f.x-P.x,dz=f.z-P.z,l=Math.hypot(dx,dz)||1;
    if(big){if(this.n===f.stood)return;f.stood=this.n;f.atk=null;f.act='hurt';f.actT=-1.1;f.cd=Math.max(f.cd||0,1.6);f.poise=0;popNum(f.x,f.y+3.4*(f.D.scale||1),f.z,'Staggered','big');callout(f.D.tyrant?'He hits you, and you don\u2019t move. He didn\u2019t expect that.':'It hits you, and you don\u2019t move. It reels!');return}
    f.atk=null;f.act='hurt';f.actT=-.5;f.cd=Math.max(f.cd||0,.9);f.poise=0;f.vx=(f.vx||0)+dx/l*7;f.vz=(f.vz||0)+dz/l*7;if(++this.rk===1)popNum(f.x,f.y+2.4,f.z,'Rocked back','')},
  build(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=mulberry(9);x.translate(128,128);for(let i=0;i<70;i++){const a=R()*TAU,l=60+R()*66;x.strokeStyle=`rgba(225,240,255,${.25+R()*.5})`;x.lineWidth=1+R()*2.2;x.beginPath();let px=Math.cos(a)*18,py=Math.sin(a)*18;x.moveTo(px,py);for(let k=0;k<5;k++){const q=a+(R()-.5)*.7,s=l/5;px+=Math.cos(q)*s;py+=Math.sin(q)*s;x.lineTo(px,py);if(R()<.4){x.moveTo(px,py);x.lineTo(px+Math.cos(q+1.2)*s*.5,py+Math.sin(q+1.2)*s*.5);x.moveTo(px,py)}}x.stroke()}
    const gr=x.createRadialGradient(0,0,10,0,0,128);gr.addColorStop(0,'rgba(230,242,255,.5)');gr.addColorStop(.25,'rgba(230,242,255,.12)');gr.addColorStop(1,'rgba(230,242,255,0)');x.fillStyle=gr;x.fillRect(-128,-128,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(.9,1,1.15),polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.frustumCulled=false;this.g=m;scene.add(m)},
  update(dt){if(this.cd>0)this.cd=Math.max(0,this.cd-dt);if(this.has)Places.fill('ingram',1-this.cd/this.CD);if(this.t>this.LAST+.6||!NLH.on){if(this.g)this.g.visible=false;return}if(!this.g)this.build();this.t+=dt;
    {const a=this.who?remotes.get(this.who):P;if(a&&Math.hypot(a.x-this.x,a.z-this.z)<40){this.x=a.x;this.z=a.z}}
    const k=easeOut(clamp(this.t/.5,0,1)),o=clamp((this.LAST-this.t)/1.4,0,1),g=this.g;g.visible=true;g.position.set(this.x,H(this.x,this.z)+.06,this.z);g.scale.setScalar(this.R*k);g.material.opacity=o*.85;
    if(this.mine()){ST.drowsy=0;if(P.act==='sleep')startAct('rise');if(P.hp<1)P.hp=1;if(Math.random()<dt*6)emit(P.x+(Math.random()-.5)*.8,H(P.x,P.z)+.1,P.z+(Math.random()-.5)*.8,{n:1,c:[1.3,1.5,1.7],sp:.4,up:.3,life:.9,size:.16,grav:.2})}}};
// the hooks: a blow through Gear.onHit, the flinch through Grace, being thrown from a horse through Horse.hit
{const g0=Gear.onHit,f0=Grace.flinch,h0=Horse.hit;
  Gear.onHit=function(d,fx,fz){let r=g0.call(this,d,fx,fz);if(Stand.mine()&&r>.05){r=Math.min(r*.55,Math.max(0,P.hp-1));Stand.rang(fx,fz)}return r};
  Grace.flinch=function(){if(Stand.mine())return false;return f0.call(this)};
  Horse.hit=function(d,fx,fz){if(Stand.mine()&&this.mine){const r=h0.call(this,d*.3,fx,fz);return r+d*.7}return h0.call(this,d,fx,fz)}}

/* ---------- his story ---------- */
const INGTXT={
  meet:['Stop there. Please. If you\u2019ve come about the forty, you can say it from there.','...','Oh. You haven\u2019t. You\u2019ve just come. Well. Come in out of the wind, then. Mind the lamps.','Ingram. Holt. I\u2019d shake your hand, but I\u2019d only rattle it.'],
  ask:['You\u2019ll want to know what you\u2019d be blaming me for. Everybody should get to know that much.','I\u2019ll tell it standing up. I\u2019m good at standing.'],
  after:['That\u2019s their lamps out on the ice. Forty of them, along the road home to Fortywatch. I lit them every winter.','I can\u2019t now. The wind gets in between my hands. I hold the flame, and it shakes, and it goes out.','Their families walk out to the lamps sometimes. They leave things. I don\u2019t go and look.','Would you? Keep the wind off. I\u2019ll keep the kettle on.'],
  wait:['The ice is through there, past the bow.','When the snow starts running, face the wind and get your shield up. Hold it there till it passes. The cold gets into the wood, mind. It won\u2019t last for ever.','Thin ice goes once. You walk it, it\u2019s gone. Think before you step. I never had to. Somebody always told me where to stand.'],
  forty:['You\u2019ve lit three stretches. There\u2019s one walk left: all forty, start to finish, and the flame mustn\u2019t go out once.','The little lamps won\u2019t give you a light. They\u2019re too small. You have to carry the one flame all the way.'],
  letters:['You found... those. Those are for me?','I can\u2019t. Look at my hands. I\u2019d tear them.','Would you read them? Out loud. I\u2019ll just stand here.'],
  // the four letters, in the families' own words
  L:[['From Bess Avery, whose son was Tom','Ingram. You won\u2019t remember me, but you carried my Tom\u2019s pack for him the whole first day because his boots were wrong. He wrote and told me. Come and have your dinner with us. I\u2019ve set a place every winter. It gets cold.'],
    ['From the Pell brothers, Corin and Ash','Sir. Our dad stood third from the left. He always said that was the best place in the world, behind you. He said nobody ever got past you. Nobody did, did they. It was the other thing.'],
    ['From Marta Quell','I walk out to my Jory\u2019s lamp in the spring. Somebody always has it lit before me. I know who. I never said. I\u2019m saying now: thank you. You can stop now if you want. Or not. Either is all right.'],
    ['From Fortywatch, all of us','We named the town for them. We should have put your name on it too. You were the forty-first. You came home, and we are glad. Please come home the rest of the way.']],
  take:['...','I kept thinking. If I\u2019d been bigger. If I\u2019d held it longer. If I\u2019d turned round.','They weren\u2019t waiting for me to say sorry. They were waiting for me to come home.','Here. This is the last of it. When the ground goes, and everything in you says run, and you don\u2019t. That\u2019s all it ever was.','Take it. My hands can stop now.']};
const Ingram={s:0,n:null,chk:0,
  STEP:[['Go to the ship in the ice',()=>'Near Fortywatch, on the frozen pond'],['Ask him about the Long Night',()=>'E to talk'],['Light the lamps on the ice',()=>Ice.in?Ice.todo():'Past the ship\u2019s bow, onto the ice'],['Light all forty in one walk',()=>Ice.in?Ice.todo():'Past the ship\u2019s bow, onto the ice'],['Take the letters to Ingram',()=>'Back at the ship'],['Go back to the ship',()=>'']],
  is(){return Story.is()&&!!NL.W.ingram},p(k){return Story.p(k)|0},act(k,ph){Party.act({k:'prog',id:k,ph});Missions.cacheKey='';this.chk=0},
  step(){const o=this.p('ingram');if(o>=5)return 5;if(o<2)return o;if(o>=3)return 4;return this.p('ingram-r2')?3:2},won(){return this.p('ingram')>=5},
  letters(){return[0,1,2].filter(i=>this.p('ingram-r'+i)).length+(this.p('ingram')>=3?1:0)},
  town(){return NL.W.towns.find(t=>t.warden==='ingram')},
  known(){return this.is()&&(this.p('ingram')>0||(Story.told('five')&&!!this.town()&&Story.found({id:this.town().id})))},
  card(){const st=this.step(),S=st<5||Ice.in?this.STEP[Math.min(st,4)]:null,o=NL.W.ingram;return S?{id:'ingram',k:'five',site:o.id,x:o.x,z:o.z,title:S[0],who:'Anyone',key:S[1](),help:this.p('ingram')?'Ingram Holt, the shield. He lives in the old ship frozen into a pond near Fortywatch.':'Lamps burn out on the ice near Fortywatch, where nobody lives. Go and see who keeps them.'}:null},
  target(){const s=this.step(),o=this.n;if(Ice.in)return Ice.aim();if(s===2||s===3)return{x:IGR.x+IICE[0],z:IGR.z+IICE[1],y:2.4};return o?{x:o.x,z:o.z,y:3.2}:{x:NL.W.ingram.x,z:NL.W.ingram.z,y:2.4}},
  dots(){return this.step()===2?['First stretch','Thin ice','Drifts'].map((n,i)=>(this.p('ingram-r'+i)?'\u25cf ':'\u25cb ')+n).join('   '):this.step()===4?`Letters: ${this.letters()} of 4`:''},
  say(t,s){if(this.n)Dlg.say('Ingram',t,s||4.6)},
  home(){const n=this.n;if(!n)return;n.way=null;n.then=null;n.x=IGR.x+ISPOT[0];n.z=IGR.z+ISPOT[1];n.ry=Math.PI*.82;n.base='idle';n.r.root.visible=true},
  spawn(){if(this.n)return;this.n=mkNPC('ingram','Ingram','',ingRig(false),0,0,0,'idle');this.n.isIng=true;this.n.turn=6;this.home()},
  gone(){if(!this.n)return;Story.drop(this.n);this.n=null},
  exit(){if(Ice.in)Ice.out();this.gone();this.pc=null;if(this.g){scene.remove(this.g);this.g=null}},
  close(){return Math.hypot(P.x-NL.W.ingram.x,P.z-NL.W.ingram.z)<90},
  tick(dt,time){Stand.sync();Pane.sync();Stand.update(dt);const on=NLH.on&&this.is()&&MDL.ready;if(!on){if(this.n)this.gone();return}ingSet(NL.W);const now=performance.now(),id=Party.cur().code+NL.W.seed;if(this.pc!==id){this.pc=id;Ice.wipe();this.s=this.step();this.hail=this.saw=false;this._v=undefined;if(this.g){scene.remove(this.g);this.g=null}}
    const away=Mill.in||Gran.in||Wood.in||Marsh.in||Works.in||(!!Places.now()&&!Ice.in),d=Ice.in||Cut.on?0:Math.hypot(P.x-IGR.x,P.z-IGR.z);if((Ice.in||d<140)&&!away)this.spawn();else if(d>175||away)this.gone();
    if(d<150&&!away&&!Ice.in&&!Cut.on){if(!this.g&&NL.ch.size&&NL.ch.get(NL.key(Math.floor(IGR.x/NL.CH),Math.floor(IGR.z/NL.CH))))this.g=ingLand()}else if(this.g&&(d>175||away||Ice.in)){scene.remove(this.g);this.g=null}
    if(this.g){const u=this.g.userData,sh=u.ship.userData,lit=this.p('ingram')>=3;sh.li.intensity=14*(1+Math.sin(time*7.3)*.05+Math.sin(time*13)*.03);for(let i=0;i<u.road.length;i++){const h=u.road[i];h.visible=lit;h.material.opacity=.8+Math.sin(time*9+i*2)*.08}}
    const n=this.n;if(!n)return;if(now-this.chk>300){this.chk=now;NL.W.ingram.name=this.p('ingram')?'Ingram\u2019s ship':'The ship in the ice';const s=this.step();if(s!==this.s){this.s=s;Missions.cacheKey='';if(s<5&&this.close()&&!Missions.manual){Missions.track='ingram';Missions.off=false}if(s===5&&!this.mine)this.gift(true);this.mine=false}}
    if(Ice.in){Ice.seat(n);return}walkNPC(n,dt);if(this.s===0&&!this.hail&&G.mode==='play'&&!Cut.on&&d<22&&P.act!=='dead'){this.hail=true;this.say(Horse.riding?'You can leave the horse. Nobody steals anything out here. There\u2019s nobody.':'Hello? Mind the ice by the bow. It\u2019s thin.',4.6)}this.watch()},
  gift(friend){const how=isTouch?'Tap Stand':'Press Z';if(friend&&!this.close()&&!Ice.in){showBanner('Ingram\u2019s Stand',`Your friends won it for all of you. ${how}: for a few breaths, nothing can knock you down`,5600,'#bcd4e6');return}Snd.bell();emit(P.x,P.y+1.2,P.z,{n:60,c:[1.6,1.9,2.4],sp:4,up:2,life:1.2,size:.2,grav:0});
    showBanner('Ingram\u2019s Stand',`${how}: you and the friends beside you can\u2019t be knocked down, blows land soft, and whoever strikes you rocks back${Pane.list().length>1?`. ${isTouch?'Tap Pane':'N'} changes which power is lit`:''}`,6800,'#bcd4e6')},
  talk(n){if(!n.isIng)return false;const s=this.s=this.step(),t=this.town(),ours=t&&Story.ours(t),S=stats();
    if(Ice.in){Dlg.open(n,[Ice.hint()]);return true}
    if(s===0){Dlg.open(n,INGTXT.meet,()=>{P.hp=S.hp;P.st=S.st;Snd.heal();if(this.p('ingram')<1){this.act('ingram',1);if(!Story.told('five'))showBanner('Ingram Holt','One of the five great Wardens. Alive, and keeping forty lamps lit.',5200,'#bcd4e6')}});return true}
    if(s===1){Dlg.open(n,INGTXT.ask,()=>{this.telling=true;if(this.p('ingram')<2){this.act('ingram',2);this.saw=true;News.send('is hearing Ingram\u2019s story',0,true)}Cut.play(()=>{this.telling=false;this.after()},'ingram')});return true}
    if(s===4){Dlg.open(n,INGTXT.letters,()=>this.read());return true}
    if(s===5&&ours&&this.p('ingram')<6){Dlg.open(n,['I went into Fortywatch yesterday. First time in twelve years. I had my dinner at Bess Avery\u2019s. Twice.','That bridge. They all came over it, the whole town, and I just stood there at the end of it. Like old times. Only nobody fell.','When you go up to the spire, he\u2019ll hit you with everything. All of it at once. It\u2019s the only thing he does that isn\u2019t clever.','I\u2019ll be there. I\u2019ll be the big one at the front, shaking. Don\u2019t mind the shaking. I don\u2019t move.'],()=>{this.act('ingram',6);showBanner('Ingram\u2019s promise','He will be at the spire when you need him.',5000,'#bcd4e6');gainXP(500,P.x,P.y+2.5,P.z)});return true}
    if(s===5){const L=['Forty-one lamps on the shelf now. I lit one for me. It seemed fair.','The kettle\u2019s always on. That\u2019s not a figure of speech, I\u2019ve lost the lid.',ours?'They keep asking me to stand at the front of things in Fortywatch. Weddings. A goat show. I\u2019m very good at it.':'There\u2019s a bridge in Fortywatch the soldiers hold. Nobody gets across it. I know how they feel.',Nan.p('nan')?'Nan\u2019s alive? She used to make me tea in a cup the size of a thimble. I loved that thimble.':'Some nights I think I hear a bell, very far off. It\u2019s probably the wind. Everything\u2019s the wind out here.','You stand like somebody\u2019s behind you. That\u2019s good. Keep standing like that.'];Dlg.open(n,[L[n.lineI++%L.length]]);return true}
    Dlg.open(n,s===3?INGTXT.forty:[INGTXT.wait[n.lineI++%INGTXT.wait.length]]);return true},
  after(){this.s=this.step();if(!this.n)return;if(this.s!==2){this.home();return}setTimeout(()=>{if(!this.n||Ice.in)return;Dlg.open(this.n,INGTXT.after,()=>{if(Missions.track!=='ingram'&&!Missions.manual)Missions.track='ingram'})},500)},
  watch(){const v=this.p('ingram');if(this._v===undefined){this._v=v;return}if(v>=2&&this._v<2&&!this.saw&&!Cut.on&&!Ice.in&&this.n&&Math.hypot(P.x-this.n.x,P.z-this.n.z)<26&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down'){this.telling=true;Cut.play(()=>{this.telling=false;this.after()},'ingram')}this._v=v},
  // you read the four letters aloud, one after another, and then he gives you the last of it
  read(){const n=this.n;if(!n||this.p('ingram')>=5)return;const far={x:n.x,z:n.z},R={name:'You read',x:n.x,z:n.z,r:n.r},L=INGTXT.L,go=i=>{if(i>=L.length){this.take();return}Snd.tick?.();Dlg.open(R,[L[i][0]+':',L[i][1]],()=>setTimeout(()=>go(i+1),250),far)};this.reading=true;go(0)},
  take(){const n=this.n;this.reading=false;if(!n||this.p('ingram')>=5)return;P.vx=P.vz=0;Snd.cure();Dlg.open(n,INGTXT.take,()=>{if(this.p('ingram')>=5)return;this.mine=true;this.act('ingram',5);this.gift();const txt='won Ingram\u2019s Stand for the party';Party.note(txt);gainXP(1200,P.x,P.y+2.6,P.z);News.send(txt,1200);News.feed(`You ${txt}`);if(Missions.track==='ingram')Missions.track=null;setTimeout(()=>this.say('Go on. I\u2019ll be here. Standing.',4.5),7000)})},
  prompt(K){if(!this.is()||!this.n||Ice.in)return null;const near=(x,z,r)=>Math.hypot(P.x-IGR.x-x,P.z-IGR.z-z)<r;
    if(near(IICE[0],IICE[1],3)){if(this.p('ingram')>=2)return{t:`<kbd>${K}</kbd>Walk out onto the ice`,fn:()=>Ice.enter()};return{t:'The ice goes on a long way. <small>Talk to him first</small>',fn:()=>{}}}
    if(this.p('ingram')>=2&&near(IHOLD[0],IHOLD[1]+2.4,2.2))return{t:`<kbd>${K}</kbd>Remember the Long Night <small>watch it again</small>`,fn:()=>Cut.play(()=>{},'ingram')};return null}};
// he stands with the little lamp held in both hands, and they never quite keep still
function poseIngram(n,dt,time){const r=n.r,on=Dlg.on&&(Dlg.npc===n||Ingram.reading),q=Math.sin(time*21)*.035+Math.sin(time*33)*.02,w=on?.3:1;
  sr(r.R.sh,-.85+q*w,.12,-.18);sr(r.R.el,-1.15,0,0);sr(r.L.sh,-.82-q*w,-.2,.3);sr(r.L.el,-1.25+q*.5,0,0);if(r.lamp)r.lamp.rotation.set(.9+q*2,0,-.1);n.ht=damp(n.ht||0,on?0:Math.sin(time*.27)*.3,2,dt);sr(r.neck,on?.05:.16,n.ht,0);r._rx+=.04;bodyApply(r);pillSync(r,dt,time)}
{const u0=updateNPCs;updateNPCs=(dt,time)=>{const n=Ingram.n;u0(dt,time);if(n&&Ingram.n===n&&n.r.root.visible)poseIngram(n,G.paused?0:dt,time)}}

/* ---------- the plug ---------- */
const INGP=Places.add({key:'ingram',warden:'ingram',full:'Ingram Holt',box:{x0:-6560,x1:-5840,z0:-7500,z1:-7000},in:false,quiet:true,safe:true,
  step:(x,z)=>Ice.step(x,z),push:(o,rad)=>Ice.push(o,rad),solid:(x,y,z,pad)=>Ice.solid(x,y,z,pad),area(){if(this.in)return Ice.area();if(NL.W.ingram&&Math.hypot(P.x-NL.W.ingram.x,P.z-NL.W.ingram.z)<30)return this.p('ingram')?'Ingram\u2019s ship':'The ship in the ice'},
  spot:()=>NL.W.ingram,out(){Ice.out()},exit(){Ingram.exit()},update(dt,time){Ingram.tick(dt,time);Ice.update(dt,time)},prompt(K){return Ice.in?Ice.prompt(K):Ingram.prompt(K)},
  dress(c,W){ingSet(W);ingDress(W,c)},far(J,s,W){if(s.k!=='ingram')return false;const y=W.h(s.x,s.z-3);farBox(J,s.x,y-.6,s.z-3,6,2.6,19,.06,'#3f3328');farBox(J,s.x,y+1.6,s.z-5.6,.5,5,.5,0,'#4d3d2c');return true},
  // the hull is solid
  pushOut(o,rad){const W=NL.W;if(!W||!W.ingram||!Places.w('ingram'))return;const dx=o.x-IGR.x-ISHIP.x,dz=o.z-IGR.z-ISHIP.z;if(Math.abs(dx)>6||Math.abs(dz)>13)return;const a=3.3+rad,b=10.2+rad,e=dx*dx/(a*a)+dz*dz/(b*b);if(e>=1||e<1e-6)return;const k=1/Math.sqrt(e);o.x=IGR.x+ISHIP.x+dx*k;o.z=IGR.z+ISHIP.z+dz*k},
  solidOut(x,y,z,pad){const W=NL.W;if(!W||!W.ingram)return false;const dx=x-IGR.x-ISHIP.x,dz=z-IGR.z-ISHIP.z;return dx*dx/11+dz*dz/104<1&&y<H(IGR.x,IGR.z)+1.6},
  strike(x,z,k){Ice.strike(x,z,k)},talk(n){return Ingram.talk(n)},heard(e,from){if(Array.isArray(e.st)&&e.st.length===2&&e.st.every(isFinite)){Stand.plant(+e.st[0],+e.st[1],from);return}if(e.rk!=null){const f=FOES.find(f=>f.id===e.rk&&!f.remote);if(f)Stand.rock(f,false);return}Ice.heard(e,from)},
  card(){return Ingram.card()},target(){return Ingram.target()},dots(){return Ice.in?Ice.dots():Ingram.dots()},won(){return Ingram.won()},
  p(k){return Ingram.p(k)},known(){return Ingram.known()},line(){return this.p('ingram')?'Ingram Holt keeps forty lamps lit here':'Somebody keeps lamps lit out here, on the ice'},tip(){return'lives in the ship in the ice nearby'},
  found(){return Ingram.won()?'He came into the inn and stood at the back, the way he always did. Somebody bought him a drink. Then everybody did.':'Out on the frozen pond, there\u2019s an old ship. That\u2019s where the lamps are. Knock gently. He\u2019s a big man, and he startles.'},
  alive:'Somebody keeps forty lamps burning out on the ice, near an old ship. It is marked on your map.',
  icon(g,x,y,u){g.fillStyle='#9fb4c2';g.beginPath();g.ellipse(x,y+u*.5,u*1.8,u*.75,0,0,TAU);g.fill();g.stroke();g.fillStyle='#4b3c2e';g.beginPath();g.moveTo(x-u*1.3,y-u*.1);g.lineTo(x+u*1.1,y-u*.1);g.lineTo(x+u*1.5,y-u*.7);g.quadraticCurveTo(x,y+u*.6,x-u*1.3,y-u*.1);g.closePath();g.fill();g.stroke();g.fillStyle='#ffd27a';g.beginPath();g.arc(x+u*.1,y-u*1.1,u*.32,0,TAU);g.fill()},
  memory(cut,w){return Night.ingList(cut)},
  power:{k:'ingram',n:'Ingram\u2019s Stand',short:'Stand',col:'#bcd4e6',dark:'#25303a',has:false,use(){Stand.use()}}});
// keep the pane honest about whether the party has it
{const s0=Stand.sync;Stand.sync=function(){s0.call(this);INGP.power.has=this.has}}
// the dragon bites down on a Warden who is standing, and her own jaw takes it
Drake.FELL.stand=[4.2,'Her jaws close on you, and you don\u2019t move. She reels back, stunned. Hit her!'];
