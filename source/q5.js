
/* ===================== Dame Oda Quince: her yard, her memory, her power =====================
   The first of the five great Wardens. She lives at a watermill in the orchards near Quincemill (NLGen puts it there in every
   new world: W.oda). Bread, the memory of the Long Night (Cut, with q6 to q8), the mill put right (q4), and then Oda's Weight:
   one great blow that breaks any guard. It is all kept in the party record's "prog", so it counts for everyone:
   oda 1 = fed, 2 = told, 5 = power given; oda-r0..2 = the three rooms; oda-s = how far the stone is up.
   The yard is laid out round its own origin; YO is where that origin falls in this world. */
const OYARD={x:4,z:-400},WARD={x:6200,z:-1700},YO={x:0,y:3,z:0,W:null};
function yardSet(W){if(YO.W===W)return;YO.W=W;const o=W.oda;if(!o)return;YO.x=o.x-OYARD.x;YO.z=o.z-OYARD.z;YO.y=W.h(o.x,o.z);MDOOR.x=16+YO.x;MDOOR.z=-407.3+YO.z}
function odaPut(n,x,z,ry=0,s=1,o={}){const P=MDL.put(n,x,z,ry,s,o);if(!P)return;const c=Math.cos(ry),q=Math.sin(ry);
  for(const b of P.m.block||[])addObs(x+(b[0]*c+b[1]*q)*s,z+(-b[0]*q+b[1]*c)*s,b[2]*s);
  if(P.m.hw)addBox(x,z,P.m.hw*s,P.m.hd*s,ry,H(x,z)+6)}
const MILL={x:16,z:-412},WHEEL={x:22.3,z:-412},OVEN={x:-1.5,z:-389},HAM={x:-4.6,z:-399};
const BOARDZ=[-393.6,-399.4,-405.2];
const DRESS=[];{const A=(...a)=>DRESS.push(a);
  A('oda_mill',MILL.x,MILL.z);A('oda_oven',OVEN.x,OVEN.z,-.35);A('oda_table',3.2,-388.6,.12);A('oda_hammer',HAM.x,HAM.z,.5);
  for(let i=0;i<3;i++)A('oda_trough',WHEEL.x,-406.2+i*6);for(const z of BOARDZ)A('oda_sluice',WHEEL.x,z);
  A('woodstack',-5.6,-388.4,.6);A('chopblock',-7,-390.5,1);A('haybale',9.5,-388.2,.4);A('haybale',11,-389.6,1.3);A('pumpkins',6.4,-389.6);A('beehive',-13.5,-383.5,.5);A('beehive',-15.5,-385,1);A('lanternpost',-6.4,-408,1.2);A('lanternpost',-5.2,-376,2);
  for(const[x,z,k]of[[-20,-392,'apple_a'],[-22,-402,'apple_b'],[-19,-411,'apple_c'],[-20,-384,'apple_b'],[13,-380,'apple_a'],[21,-383,'apple_c'],[-4,-418,'apple_b'],[4,-424,'apple_a'],[-20,-424,'oak']])A(k,x,z,x*.7,1.05);
  for(let i=0;i<16;i++)A(i%2?'flowers_a':'flowers_b',Math.sin(i*2.3)*(17+i%4*2)+4,-400+Math.cos(i*2.3)*(19+i%3*2),i,1.1,{obs:false});}
function odaDress(W,c){const CH=NL.CH;if(!W.oda||!MDL.ready)return;const inC=(x,z)=>x>=c.x0&&x<c.x0+CH&&z>=c.z0&&z<c.z0+CH;if(inC(WARD.x,WARD.z)){odaPut('oda_ward',WARD.x,WARD.z);return}
  yardSet(W);const ox=YO.x,oz=YO.z;if(c.x0>W.oda.x+70||c.x0+CH<W.oda.x-70||c.z0>W.oda.z+70||c.z0+CH<W.oda.z-70)return;const wx=WHEEL.x+ox,wz=WHEEL.z+oz;
  for(const a of DRESS)if(inC(a[1]+ox,a[2]+oz))odaPut(a[0],a[1]+ox,a[2]+oz,...a.slice(3));
  for(const s of[-1,1])if(inC(wx,-400+oz))addBox(wx,-400+oz,.85,9.2,0,99);
  if(inC(wx,wz)){const K=kit(BW,wx,wz,0);// the wheel's stone pool, and the spring that feeds the trough
    for(let i=0;i<18;i++){const a=i/18*TAU;K.add(box(.9,.7,.6),i%3?PAL.stone:PAL.stoneL,{p:[Math.sin(a)*2.1,.15,Math.cos(a)*3.5],r:[0,a,0],j:.06,v:.08,seed:i})}addBox(wx,wz,2.2,3.6,0,99);K.add(box(1.7,.24,.3),PAL.timber,{p:[.1,2.6,0]})}
  if(inC(wx,-387+oz)){const K=kit(BW,wx,-387.6+oz,0);K.add(dod(2.6),PAL.stoneD,{p:[.3,.9,2.4],s:[1.5,1.1,1],j:.35,v:.08,seed:3});K.add(dod(1.6),PAL.stone,{p:[-1.9,.5,1.2],s:[1,1.2,1],j:.3,v:.08,seed:4});K.add(dod(1.5),PAL.stone,{p:[2.2,.6,.9],s:[1,1.3,1],j:.3,v:.08,seed:5});K.add(dod(1.4),PAL.stoneL,{p:[-.5,2.6,1.8],s:[1.4,.7,1],j:.3,v:.08,seed:6});
    K.add(box(1.5,1.6,2.2),PAL.stoneD,{p:[0,.75,-1.6],j:.06});addObs(wx,-385.6+oz,3.6);addObs(wx,-388.6+oz,1.6)}
}

/* ---------- the people ---------- */
// a broad, kind face: dark eyes, heavy brows, red cheeks, a wide mouth and (these days) flour on the nose
function odaFace(young){const L=[],br=young?'#3f2a1c':'#8d867d';for(const s of[-1,1]){L.push(part(ico(.034,1),'#1d1613',{p:[s*.095,-.03,.292],s:[.85,1.25,.5],r:[0,s*.33,0]}),part(box(.1,.024,.03),br,{p:[s*.1,.045,.298],r:[0,s*.33,s*(young?.24:-.14)]}),part(ico(.045,1),'#c4694e',{p:[s*.165,-.105,.255],s:[1.1,.75,.4],r:[0,s*.6,0]}))}
  L.push(part(ico(.036,1),'#c07f5c',{p:[0,-.075,.315],s:[1.1,.9,.9]}),...(young?[part(box(.105,.034,.02),'#4a211a',{p:[0,-.155,.29]}),part(box(.088,.018,.022),'#efe6d6',{p:[0,-.155,.291]})]:[part(new THREE.TorusGeometry(.062,.0105,4,10,Math.PI),'#5a2a20',{p:[0,-.125,.298],r:[-.05,0,Math.PI]})]));if(!young)L.push(part(ico(.022,1),'#f4efe4',{p:[.012,-.05,.338],s:[1.4,.8,.7]}),part(ico(.03,1),'#f4efe4',{p:[-.15,-.075,.278],s:[1.3,.6,.4],r:[0,-.5,0]}));return propMesh(L)}
function odaRig(young){const r=buildPill({race:0,top:'#cf9670',bot:'#6f4c36',hair:'#8d867d',head:'none',eyew:'none',scale:1.62});
  const up=new THREE.Group();up.position.y=-.73;{const v=MDL.mesh(young?'oda_young':'oda_vest');v.scale.set(1.13,1,1.13);up.add(v)}r.upper.add(up);
  const lo=new THREE.Group();lo.position.y=-.67;{const v=MDL.mesh('oda_apron');v.scale.set(1.08,1,1.08);lo.add(v)}if(!young)r.hips.add(lo);
  const hd=MDL.mesh(young?'oda_headY':'oda_head');hd.position.y=-PILL.eye;hd.scale.set(1.06,1,1.06);r.face.add(hd);r.face.add(odaFace(young));if(!young)r.R.sh.visible=false;return r}
const hammerIn=(k)=>{const g=new THREE.Group();g.rotation.x=Math.PI/2;const m=MDL.mesh('oda_hammerH');m.scale.setScalar(k);g.add(m);return g};
function mkNPC(id,name,role,r,x,z,ry,mode){scene.add(r.root);const n={id,name,role,r,base:mode,sp:0,look:0,talk:0,ry,x,z,lineI:0,ambT:-60,seat:null,turn:0,way:null,v:0},tag=document.createElement('div');tag.className='npct';tag.innerHTML=esc(name)+(role?`<small>${esc(role)}</small>`:'');tag.style.display='none';$('tags').appendChild(tag);n.tag=tag;NPCS.push(n);return n}
function walkNPC(n,dt){if(!n.way||!n.way.length){n.v=damp(n.v,0,8,dt);n.sp=n.v/3.2;return}const[x,z]=n.way[0],dx=x-n.x,dz=z-n.z,l=Math.hypot(dx,dz);if(l<.35){n.way.shift();if(!n.way.length&&n.then){const f=n.then;n.then=null;f()}return}n.v=damp(n.v,n.pace||3.2,5,dt);const s=Math.min(n.v*dt,l);n.x+=dx/l*s;n.z+=dz/l*s;n.ry=dampAng(n.ry,Math.atan2(dx,dz),7,dt);n.sp=n.v/3.2}

/* ---------- the memory ---------- */
const YV=(x,y,z)=>new THREE.Vector3(x+YO.x,y+YO.y,z+YO.z);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const Cut={on:false,shots:null,i:0,t:0,a:{},done:null,ending:false,seen:false,
  play(done,who='oda'){if(this.on||Tale.on||G.mode!=='play')return;if(Horse.riding)Horse.dismount();if(Tower.on)Tower.close();this.on=true;this.who=who;this.i=-1;this.shots=null;this.ending=false;this.done=done;const f=$('fade');f.classList.remove('quick');f.classList.add('on');releasePointer();Dlg.reset();Snd.creak();
    setTimeout(()=>{if(!this.on)return;try{this.begin()}catch(e){console.error(e);this.on=false;f.classList.remove('on');document.body.classList.remove('tale');done&&done()}},850)},
  begin(){this.back={x:P.x,z:P.z,r:P.r,yaw:camS.yaw,pitch:camS.pitch};document.body.classList.add('tale');pr.root.visible=false;P.x=WARD.x;P.z=WARD.z+16;NL.stream(true);this.night(true);this.cast();
    this.i=-1;this.t=0;this.next();const el=$('intro');$('introSkip').textContent='Skip';el.classList.remove('hidden');requestAnimationFrame(()=>el.classList.remove('off'));$('fade').classList.remove('on')},
  night(on){if(on){this.sky={fog:SKY.fog.clone(),hor:SKY.hor.clone(),zen:SKY.zen.clone(),sun:SKY.sun.clone(),d:scene.fog.density,sc:W_.sun.color.clone(),si:W_.sun.intensity,hk:W_.hemi.color.clone(),hg:W_.hemi.groundColor.clone(),un:W_.skyU.uNight.value};
      SKY.fog.setRGB(.17,.085,.062);SKY.hor.setRGB(.5,.18,.075);SKY.zen.setRGB(.022,.02,.04);SKY.sun.setRGB(.4,.45,.7);scene.fog.color.copy(SKY.fog);scene.fog.density=.0034;W_.sun.color.setRGB(.5,.62,1);W_.sun.intensity=1.5;W_.hemi.color.setRGB(.44,.36,.44);W_.hemi.groundColor.setRGB(.4,.19,.09);W_.skyU.uNight.value=1;
      if(!this.fire){this.fire=[];for(const[x,y,z,c]of[[-15,3,8,0],[14,3,9,0],[0,5,-6,1]]){const l=new THREE.PointLight(new THREE.Color(1,.5,.2),0,90,1.5);l.position.set(WARD.x+x,3+y,WARD.z+z);scene.add(l);this.fire.push(l)}}for(const l of this.fire)l.visible=true}
    else if(this.sky){const s=this.sky;SKY.fog.copy(s.fog);SKY.hor.copy(s.hor);SKY.zen.copy(s.zen);SKY.sun.copy(s.sun);scene.fog.color.copy(s.fog);scene.fog.density=s.d;W_.sun.color.copy(s.sc);W_.sun.intensity=s.si;W_.hemi.color.copy(s.hk);W_.hemi.groundColor.copy(s.hg);W_.skyU.uNight.value=s.un;this.sky=null;if(this.fire)for(const l of this.fire)l.visible=false}},
  cast(){const a=this.a,wx=WARD.x,wz=WARD.z;
    if(!a.oda){a.oda=odaRig(true);a.ham=hammerIn(.72);a.oda.R.hand.add(a.ham);scene.add(a.oda.root);
      a.drop=MDL.mesh('oda_hammerH');a.drop.scale.setScalar(.72*1.62);scene.add(a.drop);
      a.doc=buildPill({race:0,top:'#2e2b33',bot:'#1f1d24',head:'hood',beard:'beak',eyew:'none',extra:'cape',scale:1.05});scene.add(a.doc.root);
      const mk=(t,x,z)=>{const f=new Foe(t,x,z,null,0);FOES.splice(FOES.indexOf(f),1);f.bar.style.display='none';f.state='fight';return f};
      a.gpt=mk('tyrant',wx,wz+24);a.yes=[];for(let i=0;i<14;i++){const row=i/7|0,f=mk(i%5===2?'yes_shield':i%4===1?'yes_spear':'yes_blade',wx+(i%7-3)*2.9+row*1.2,wz+34+row*3);f.r=Math.PI;a.yes.push(f)}}
    for(const o of[a.oda,a.doc,a.gpt.rig,...a.yes.map(f=>f.rig)])o.root.visible=true;a.oda.R.sh.visible=true;a.ham.visible=true;a.drop.visible=false;a.doc.root.visible=false;
    Object.assign(a,{ox:wx,oz:wz+7,or:0,oa:'idle',ot:0,osp:0,gx:wx,gz:wz+22,gr:Math.PI,hits:0,dx:wx-2,dz:wz+2,dr:0,dsp:0,smoke:0});a.gpt.act='idle';a.gpt.atk=null;Fight.build();Fight.show(true);Fight.ham.visible=false;Fight.tr.visible=false;Night.build()},
  // each shot: how long, camera from/to, look from/to (from the Ward's gate), words, and what happens
  list(){const w=(x,y,z)=>V3(WARD.x+x,3+y,WARD.z+z),a=this.a;{const o=Places.w(this.who);if(o&&o.memory)return o.memory(this,w)}if(this.who==='tam'){const g=(x,y,z)=>V3(TGR.x+x,NL.W.h(TGR.x,TGR.z)+y,TGR.z+z),bx=TBENCH[0]-.5,bz=TBENCH[1]-1.1;return[{fight:true,d:999,go:()=>Night.start(Night.TAM)},Object.assign({},Night.TAMEND,{c:[g(bx+2.6,1.9,bz+3.4),g(bx+1.3,1.6,bz+2.2)],l:[g(bx,1.2,bz),g(bx+.05,1.3,bz)],go:()=>{Night.close();Fight.close();this.night(false);for(const o of this.all())o.root.visible=false;a.drop.visible=false;P.x=TGR.x;P.z=TGR.z+6;NL.stream(true);for(let i=0;i<30;i++)NL.stream(false);Tam.home();$('odaBlack').style.opacity=0}})]}if(this.who==='nan'){const g=(x,y,z)=>V3(NGR.x+x,H(NGR.x+NSPOT[0],NGR.z+NSPOT[1])+y,NGR.z+z),[bx,bz]=NSPOT;return[{fight:true,d:999,go:()=>Night.start(Night.NAN)},Object.assign({},Night.NANEND,{c:[g(bx+3.4,1.9,bz+3.6),g(bx+1.7,1.5,bz+2.4)],l:[g(bx+.6,1.1,bz-1),g(bx,1.25,bz)],go:()=>{Night.close();Fight.close();this.night(false);for(const o of this.all())o.root.visible=false;a.drop.visible=false;P.x=NGR.x;P.z=NGR.z+4;NL.stream(true);for(let i=0;i<30;i++)NL.stream(false);Nan.home();setTimeout(()=>Nan.ring(.5),700);$('odaBlack').style.opacity=0}})]}return[
    {fight:true,d:999,go:()=>Night.start(Night.ODA)},
    {d:4.2,yard:true,k:'',t:'“And that’s how I died. Mind the oven.”',c:[YV(6.2,1.7,-397.4),YV(3.9,1.45,-395.5)],l:[YV(.3,1.1,-391.2),YV(.4,1.35,-391.3)],
      go:()=>{Night.close();Fight.close();this.far();this.night(false);for(const o of this.all())o.root.visible=false;a.drop.visible=false;P.x=YO.x;P.z=YO.z-392;NL.stream(true);for(let i=0;i<30;i++)NL.stream(false);Oda.home(true)}}]},
  all(){const a=this.a;return a.oda?[a.oda,a.doc,a.gpt.rig,...a.yes.map(f=>f.rig)]:[]},
  far(){},
  next(){this.i++;const L=this.shots||(this.shots=this.list());if(this.i>=L.length){this.end();return}this.t=0;const s=L[this.i];if(s.go)s.go();$('introCard').classList.remove('on');if(s.t)setTimeout(()=>{if(this.on&&L[this.i]===s&&!this.ending){$('introKick').textContent=s.k;$('introText').textContent=s.t;$('introCard').classList.add('on')}},this.i?350:900)},
  update(dt){if(!this.on||!this.shots)return;const s=this.shots[Math.min(this.i,this.shots.length-1)],a=this.a;this.t+=dt;this.tot=(this.tot||0)+dt;const k=clamp(this.t/s.d,0,1),e=k*k*(3-2*k)*.5+k*.5;if(s.tick&&!this.ending)s.tick(this.t);let over=false;
    if(s.fight){if(!this.ending)over=Night.update(dt)}else{camera.position.lerpVectors(s.c[0],s.c[1],e);_cl.lerpVectors(s.l[0],s.l[1],e);if(Fight.ham)Fight.tick(dt)}this.shake=Math.max(0,(this.shake||0)-dt*1.4);const q=this.shake*this.shake*.28;camera.position.x+=Math.sin(time*61)*q;camera.position.y+=Math.sin(time*53)*q;camera.lookAt(_cl);
    if(this.i>=0){NL.stream(false);NGrass.update();if(s.yard)Far.update()}if(!s.yard&&a.oda){if(!s.fight)this.stand(dt);
      this.fire.forEach((l,i)=>l.intensity=(Night.dawn?0:i===2?60:95)*(1+Math.sin(time*(13+i*3))*.14+Math.sin(time*29+i)*.08));
      for(const f of a.yes){f.y=3;f.sp=f.nsp||0;f.pose(dt,time);f.bar.style.display='none'}
      for(const[x,y,z,n]of[[-15,1,8,2],[14,1,9,2],[-22,14,-1,1],[9.5,12,1.4,1],[-10,9,1.4,1]])if(!Night.dawn&&Math.random()<.8)emit(WARD.x+x+(Math.random()-.5)*2,3+y,WARD.z+z,{n,c:[3.4,1.3,.35],sp:.5,up:3.2,grav:-1.2,life:1.4,size:.5,spread:.8})}
    if((this.t>=s.d||over)&&!this.ending)this.next()},
  stand(dt){const a=this.a;if(this.i<2)Fight.rank(-.6,dt);{a.oda.root.position.set(a.ox,3,a.oz);a.oda.root.rotation.y=a.or;posePlayer(a.oda,{a:a.oa,t:a.ot,sp:a.osp},dt,time);
      a.doc.root.position.set(a.dx,3,a.dz);a.doc.root.rotation.y=a.dr;poseBase(a.doc,a.dsp,dt,time);sr(a.doc.L.sh,-1.2,0,.1);sr(a.doc.R.sh,-1.2,0,-.1);a.doc._rx+=.2;bodyApply(a.doc);pillSync(a.doc,dt,time);
      const g=a.gpt;g.x=a.gx;g.z=a.gz;g.y=3;g.r=a.gr;g.actT+=dt;if(g.act==='hurt'&&g.actT>.42)g.act='idle';g.sp=0;g.pose(dt,time);g.bar.style.display='none';}},
  end(){if(this.ending||!this.on)return;this.ending=true;$('fade').classList.add('on');$('introCard').classList.remove('on');$('odaWhite').classList.remove('on');
    clearTimeout(this.et);this.et=setTimeout(()=>this.fin(),850)},
  // back to the yard; or at once, when the player is leaving the north altogether
  fin(quit){clearTimeout(this.et);if(!this.on)return;{const el=$('intro');el.classList.add('off');setTimeout(()=>el.classList.add('hidden'),700);Night.close();Fight.close();this.far();this.night(false);for(const o of this.all())o.root.visible=false;if(this.a.drop)this.a.drop.visible=false;const b=this.back;P.x=b.x;P.z=b.z;P.r=b.r;P.vx=P.vz=0;P.act='idle';camS.yaw=b.yaw;camS.pitch=b.pitch;camS.init=false;NL.stream(true);pr.root.visible=true;document.body.classList.remove('tale');$('odaBlack').style.opacity=0;for(const q in input)if(typeof input[q]==='number')input[q]=0;input.atkHeld=input.hvyHeld=input.useHeld=false;this.on=false;P.y=H(P.x,P.z);this.shots=null;this.seen=true;$('fade').classList.remove('on');canvas.focus();requestLock();const d=this.done;this.done=null;this.ending=false;if(!quit&&d)d()}}};

/* ---------- Oda's Weight ---------- */
// a shieldbearer's shield is part of his body mesh, so losing it means a second copy of the mesh without it: the big
// loose pieces that hang on the left forearm, and whatever is fixed to them, have their faces taken out
const BARE=new WeakMap();
function dropShield(rig){if(rig.shield&&rig.shield.isObject3D){rig.shield.visible=false;return}if(!rig.skel||!rig.b||!rig.b.elL)return;const el=rig.skel.bones.indexOf(rig.b.elL);
  const P=[];rig.root.traverse(m=>{if(!m.isSkinnedMesh)return;const g=m.geometry,p=g.attributes.position,k=g.attributes.skinIndex,ix=g.index,n=ix?ix.count:p.count,at=i=>ix?ix.getX(i):i,par=new Map(),fd=a=>{while(par.get(a)!==a)a=par.get(a);return a},key=v=>[p.getX(v),p.getY(v),p.getZ(v)].map(q=>Math.round(q*400)).join(),T=[];
    for(let i=0;i<n;i+=3){const v=[at(i),at(i+1),at(i+2)];if(k.getX(v[0])!==el)continue;const K=v.map(key);for(const q of K)if(!par.has(q))par.set(q,q);const a=fd(K[0]);par.set(fd(K[1]),a);par.set(fd(K[2]),a);T.push([v,K[0],i])}
    const C=new Map();for(const[v,q,i0]of T){const a=fd(q);let c=C.get(a);if(!c)C.set(a,c={b:new THREE.Box3(),v:[],t:[]});c.t.push(i0);for(const i of v){c.b.expandByPoint(new THREE.Vector3().fromBufferAttribute(p,i));c.v.push(i)}}P.push({m,g,C:[...C.values()]})});
  const sz=new THREE.Vector3(),big=P.flatMap(q=>q.C).filter(c=>{c.b.getSize(sz);return Math.max(sz.x,sz.y,sz.z)>.4}).map(c=>c.b.clone().expandByScalar(.02));rig.bared=big.length;if(!big.length)return;
  for(const q of P){let g=BARE.get(q.g);if(!g){g=q.g.clone();const n=g.index?g.index.count:g.attributes.position.count,I=Array.from({length:n},(_,i)=>g.index?g.index.getX(i):i);// its faces shrink to nothing where they are: no point moves, so nothing can stretch
      for(const c of q.C)if(big.some(b=>b.containsBox(c.b)))for(const t of c.t)I[t+1]=I[t+2]=I[t];g.setIndex(I);BARE.set(q.g,g);BARE.set(g,g)}q.m.geometry=g}}
const Weight={has:false,cd:0,CD:6,on:false,ghost:null,cracks:[],
  use(){if(!this.has||G.mode!=='play'||!NLH.on||Dlg.on||G.paused||anyPanel()||Mill.in)return;if(this.cd>0){callout('Still too heavy. A moment.');return}if(Horse.riding||['down','dead','rest','sit','wake','roll'].includes(P.act))return;
    if(!this.ghost){this.ghost=hammerIn(1);const m=new THREE.MeshBasicMaterial({color:new THREE.Color(.62,.3,.07),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});this.ghost.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false}});this.gm=m}
    P.buf=null;startAct('hv');this.on=true;P.weight=true;this.cd=this.CD;pr.R.hand.add(this.ghost);this.ghost.visible=true;Snd.chargeUp();setTimeout(()=>Snd.swing(true),420)},
  land(){this.on=false;P.weight=false;const fx=Math.sin(P.r),fz=Math.cos(P.r),x=P.x+fx*2.4,z=P.z+fz*2.4,y=H(x,z);let n=0;G.hitstop=.14;G.trauma=1;Snd.slam();Snd.boom();Quince.strike(x,z,9);Lark.strike(x,z,9);Horns.strike(x,z,9);Places.each('strike',x,z,9);if(Gran.in&&Gran.ph()===1&&Math.hypot(x-Gran.pl.x,z-Gran.pl.z)<3.4)Gran.act('gran',2);
    for(const f of FOES.slice()){if(f.dead)continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d>8.5||(Math.abs(angD(P.r,Math.atan2(dx,dz)))>1.25&&d>2.6))continue;n++;
      // guard or no guard: the shield is simply not there any more
      if(f.D.shield){if(f.remote)NLNet.send(f.owner,'ham',{f:f.fid});f.D=Object.assign({},f.D,{shield:0});dropShield(f.rig);emit(f.x,f.y+1.2,f.z,{n:22,c:[1.4,1.1,.8],sp:6,up:2,life:.9,size:.14,grav:9});popNum(f.x,f.y+2.7,f.z,'Shield broken','big');Snd.clang(1)}
      const boss=f.D.boss||f.type==='tyrant'||f.herald;if(!boss){f.act='hurt';f.actT=0;f.atk=null;f.poise=0}f.hit(stats().heavy*2.1*(1+.035*(save.level-1))*(1-d*.04),true,P.x,P.z,true);const k=d<1?1:d;if(!boss){f.vx+=dx/k*13;f.vz+=dz/k*13}}
    ringFx(x,z,4,[3.4,2,.6]);ringFx(x,z,7,[2.6,1.4,.4]);emit(x,y+.3,z,{n:60,c:[.34,.27,.19],sp:7,up:3.5,life:1.1,size:.5,grav:8,spread:1.2});emit(x,y+.4,z,{n:40,c:[3.6,2,.6],sp:9,up:1,life:.7,size:.16,grav:3,spread:.6});this.crack(x,y,z,P.r);
    return n},
  crack(x,y,z,r){const L=[],R=mulberry((x*91+z*37)|0);for(let i=0;i<11;i++){const a=r+(R()-.5)*2.4;let px=0,pz=0,q=a,w=.24;for(let k=0;k<4;k++){const l=.5+R()*.7,nx=px+Math.sin(q)*l,nz=pz+Math.cos(q)*l;L.push(part(box(w,.02,l),'#2a211a',{p:[(px+nx)/2,.05,(pz+nz)/2],r:[0,q,0]}));px=nx;pz=nz;q+=(R()-.5)*.9;w*=.68}}
    const g=mergeGeometries(L),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#2b221a',transparent:true,opacity:.75,depthWrite:false}));m.position.set(x,y,z);scene.add(m);this.cracks.push({m,t:0})},
  update(dt,time){if(this.cd>0)this.cd=Math.max(0,this.cd-dt);if(this.on&&P.act!=='hv'){this.on=false;P.weight=false}if(this.ghost){const show=P.act==='hv'&&(this.on||P.actT<.95);if(show){const k=clamp(P.actT/.5,0,1);this.ghost.scale.setScalar(.35+.65*easeIO(k));this.gm.opacity=.6*(P.actT>.7?1-(P.actT-.7)/.25:k)}this.ghost.visible=show&&(this.on||P.wsw);if(!show)P.wsw=false}
    for(let i=this.cracks.length-1;i>=0;i--){const c=this.cracks[i];c.t+=dt;c.m.material.opacity=.75*clamp((9-c.t)/3,0,1);if(c.t>9){scene.remove(c.m);c.m.geometry.dispose();this.cracks.splice(i,1)}}
    if(this.has&&pr&&NLH.on){pr.halo.scale.setScalar(.62+Math.sin(time*2)*.05);pr.halo.material.color.setRGB(2,1.05,.3)}
    const el=$('odaPane');if(el&&this.has){const k=Math.round((1-this.cd/this.CD)*100);if(k!==this._k){this._k=k;el.style.setProperty('--k',k+'%');el.classList.toggle('rdy',k>=100)}}},
  // whoever is in the party has it, wherever they are in the north
  sync(){const h=NLH.on&&Story.is()&&Story.p('oda')>=5;if(h===this.has)return;this.has=h}};

/* ---------- her story ---------- */
const Oda={s:0,oda:null,help:0,chk:0,
  STEP:[
    ['Follow the smell of bread',()=>'The watermill near Quincemill'],
    ['Ask her about the Long Night',()=>'E to talk'],
    ['Put Oda\u2019s mill right',()=>Mill.in?Mill.todo():'Water, grain and gears, in any order'],
    ['Raise the great millstone',()=>Mill.in?Mill.todo():'Back inside the mill'],
    ['See what was under the stone',()=>Mill.in?'E to take it':'Back inside the mill']],
  is(){return Story.is()&&!!NL.W.oda},p(k){return Story.p(k)},
  act(k,ph){Party.act({k:'prog',id:k,ph});Missions.cacheKey='';this.chk=0},
  // where the story stands, worked out from the party's record
  step(){const o=this.p('oda');if(o>=5)return 5;if(o<2)return o;return this.p('oda-r0')&&this.p('oda-r1')&&this.p('oda-r2')?this.p('oda-s')>=3?4:3:2},
  // the quest card: once somebody has heard of her, or simply found her
  known(){return this.is()&&(this.p('oda')>0||(Story.told('five')&&Story.found({id:NL.W.oda&&NL.W.towns.find(t=>t.warden==='oda').id})))},
  won(){return this.p('oda')>=5},
  card(){const S=this.STEP[this.step()],o=NL.W.oda;if(!S)return null;return{id:'oda',k:'five',site:o.id,x:o.x,z:o.z,title:S[0],who:'Anyone',key:S[1](),oda:1,help:this.p('oda')?'Dame Oda Quince, the one with the hammer. She lives at the watermill near Quincemill.':'The bread comes from the watermill near Quincemill. Go and knock.'}},
  target(){const s=this.step(),o=this.oda;if(Mill.in)return s===4?{x:HOIST.x,z:HOIST.z,y:2.4}:s>4?{x:MI.x,z:MI.z+10.6,y:2.4}:null;if(s>=2)return{x:MDOOR.x,z:MDOOR.z-.8,y:2.6};return o?{x:o.x,z:o.z,y:2.6}:{x:NL.W.oda.x,z:NL.W.oda.z,y:2.4}},
  dots(){const s=this.step();return s===2?['Water','Grain','Gears'].map((n,i)=>(Mill.rooms[i]||this.p('oda-r'+i)?'\u25cf ':'\u25cb ')+n).join('   '):s===3?`${Mill.st} / 3`:''},
  say(t,s){if(this.oda)Dlg.say('Oda',t,s||4.6)},
  // ----- being there -----
  at(x,z){return[x+YO.x,z+YO.z]},
  home(show){const o=this.oda;if(!o)return;const[x,z]=this.at(.6,-391.4);o.way=null;o.then=null;o.hub=null;o.want=null;o.x=x;o.z=z;o.ry=Math.PI-.3;o.base='knead';if(show)o.r.root.visible=true},
  place(){// where she is when you come upon her
    if(this.s>=2&&this.s<5&&!Mill.in){const o=this.oda;o.way=null;o.then=null;o.hub=null;o.base='idle';[o.x,o.z]=this.at(12.6,-405.4);o.want=this.at(8,-398)}else this.home()},
  spawn(){if(this.oda)return;this.oda=mkNPC('oda','Oda','',odaRig(false),0,0,0,'knead');this.oda.isOda=true;this.place();Mill.outdoors();Mill.og.visible=true;Mill.og.position.set(YO.x,YO.y-3,YO.z)},
  gone(){if(!this.oda)return;Story.drop(this.oda);this.oda=null;if(Mill.og)Mill.og.visible=false},
  exit(){if(Mill.in)Mill.out();if(Cut.on){if(Cut.shots)Cut.fin(true);else Cut.on=false}this.telling=false;this.gone();this.pc=null},
  tick(dt,time){Weight.sync();Weight.update(dt,time);const on=NLH.on&&this.is()&&MDL.ready;if(!on){if(this.oda)this.gone();return}
    yardSet(NL.W);const now=performance.now();
    if(this.pc!==Party.cur().code+NL.W.seed){this.pc=Party.cur().code+NL.W.seed;if(Mill.g){Mill.wipe();Mill.first&&Mill.recall()}this.s=this.step();this.hail=this.seenIn=this.saw=false}
    const d=Mill.in||Cut.on?0:Math.hypot(P.x-NL.W.oda.x,P.z-NL.W.oda.z);if(d<150)this.spawn();else if(d>185)this.gone();const o=this.oda;if(!o)return;
    if(now-this.chk>300){this.chk=now;NL.W.oda.name=this.p('oda')?'Oda\u2019s mill':'The watermill';const s=this.step();if(s!==this.s){const a=this.s;this.s=s;Missions.cacheKey='';if(s<5&&this.close()&&!Missions.manual){Missions.track='oda';Missions.off=false}this.moved(a,s)}}
    walkNPC(o,dt);if(o.want&&!(o.way&&o.way.length)&&!(Dlg.on&&Dlg.npc===o))o.ry=dampAng(o.ry,Math.atan2(o.want[0]-o.x,o.want[1]-o.z),3,dt);Mill.update(dt,time);
    if(this.s===0&&!this.hail&&G.mode==='play'&&!Cut.on&&d<24&&P.act!=='dead'){this.hail=true;this.say('You! Thin one! You smell of no breakfast. Get over here.',5)}},
  // the story has gone on a step, here or on a friend's screen
  moved(a,b){if(Cut.on)return;if(b===2&&a<2&&!Mill.in){if(!this.telling)this.place()}
    if(b===3&&a===2){Snd.cure();if(Mill.in||this.close()){showBanner('The mill is running','Now the great stone, in three lifts',4200,'#e9b45c');setTimeout(()=>{if(Mill.in)this.say('Water, grain and gears. That\u2019s a mill! Now the big stone. It\u2019s all numbered: weight, water, drum, brake. The slate says how heavy, and there\u2019s a plate by the door if you want to weigh a sack.',9)},1500)}}
    if(b===5){Mill.taken=true;if(!this.mine){if(Mill.in||this.close())this.gift();else showBanner('Oda\u2019s Weight',`Your friends won it for all of you. ${isTouch?'Tap Weight':'Press Z'}: one great blow that breaks any guard`,5600,'#f0b040')}this.mine=false}},
  close(){return Math.hypot(P.x-NL.W.oda.x,P.z-NL.W.oda.z)<90},
  gift(){Snd.bell();G.trauma=.4;emit(P.x,P.y+1.2,P.z,{n:60,c:[3.4,1.9,.5],sp:4,up:2,life:1.2,size:.2,grav:0});showBanner('Oda\u2019s Weight',isTouch?'Tap Weight: one great blow that breaks any guard or shield':'Press Z: one great blow that breaks any guard or shield',5600,'#f0b040')},
  // ----- talking -----
  talk(n){const s=this.s=this.step(),free=NL.W.towns.find(t=>t.warden==='oda'),ours=free&&Story.ours(free);
    if(s===0){const S=stats();Dlg.open(n,['There you are. Sit. Eat. Don\u2019t tell me you\u2019re not hungry, I can hear it from here.','That\u2019s a Warden\u2019s lantern on your belt. I\u2019ve not seen one of those in... eat your bread.',ours?'And you\u2019re the lot who let Quincemill out! I heard the bell from here. I may have burnt a loaf. Don\u2019t tell anyone.':'Quincemill\u2019s just over there, if you were wanting it. G.P.T.\u2019s lot shut the gates and nailed a smile on the front.','And now you\u2019ll ask if I\u2019m that Oda. The one on the statue. Broke a siege tower with one swing and died at the old Ward, very sad, lovely statue.'],()=>{P.hp=S.hp;P.st=S.st;P.fp=S.fp;P.tonic=maxTonic();Snd.heal();emit(P.x,P.y+1.4,P.z,{n:24,c:[3,1.6,.6],sp:1.2,up:2,life:1.2,size:.2,grav:2,spread:.6});callout('Fresh bread. You feel much better.');if(this.p('oda')<1){this.act('oda',1);if(!Story.told('five'))showBanner('Dame Oda Quince','One of the five great Wardens. Alive, and baking.',5200,'#ffd27a')}});return true}
    if(s===1){Dlg.open(n,['You don\u2019t want that story before breakfast.','You\u2019ve had breakfast. That\u2019s my own fault.','All right. Once. And then you help me with my mill.'],()=>{this.telling=true;if(this.p('oda')<2){this.act('oda',2);this.saw=true;News.send('is hearing Oda\u2019s story',0,true)}Cut.play(()=>{this.telling=false;this.after()})});return true}
    if(s===5&&ours&&this.p('oda')<6){Dlg.open(n,['I heard them come down. All three chains! I was elbow deep in dough and I shouted so loud the cat left.','I walked over. They\u2019d put flowers in my statue\u2019s bucket. I told them I\u2019m not dead, and an old boy fainted.','So that\u2019s my town free, with my own Weight, and I never lifted a thing. I could get used to that.','When you climb up to his spire, look for me at the bottom of it. I\u2019ll be there. I said it, so that\u2019s that.'],()=>{this.act('oda',6);showBanner('Oda\u2019s promise','She will be at the spire when you need her.',5000,'#f0b040');gainXP(500,P.x,P.y+2.5,P.z)});return true}
    if(s===5){const L=['Your lot, all sleeping in tents! Come and eat something.','That thing\u2019s for breaking walls. Not nuts. I did it once. We were picking shell out of the ceiling for a week.','When you go up to his spire, I\u2019ll be there. I can\u2019t swing it and I\u2019ll not pretend I can. But every wall he\u2019s got is only a wall, and I know where to lean.','There\u2019s four more of us somewhere up north, all being dead. Tell them Oda says it\u2019s boring.',ours?'I might walk over to Quincemill, market day. They\u2019ll want their flowers back.':'Go and knock on Quincemill\u2019s front door for me. From the knees.'];const S=stats();Dlg.open(n,[L[n.lineI++%L.length]],()=>{if(P.hp<S.hp){P.hp=S.hp;Snd.heal();callout('Fresh bread. You feel much better.')}});return true}
    Dlg.open(n,[Mill.in?Mill.hint():s===4?'Well, go on in and look! I can\u2019t.':'In you go. The door sticks. Everything in there sticks, now.']);return true},
  after(){this.s=this.step();if(!this.oda)return;if(this.s!==2){this.place();return}setTimeout(()=>{if(!this.oda||Mill.in)return;Dlg.open(this.oda,['So. I\u2019ve got one. It\u2019s plenty for bread. It\u2019s no use at all for a thing like that hammer out there.','I can\u2019t fight him again, and I won\u2019t pretend to you that I could. Don\u2019t look at me like a lame horse.','But there\u2019s something of mine under the big stone in my mill, and I think it had better be yours.','Only they came round in the autumn and improved it. A perfectly good mill! Levers on the water. Sums on the grain floor. And they had my gears apart and put pegs everywhere.','It hasn\u2019t ground a cupful since, and I can\u2019t work it with one arm. Come inside. Wipe your feet.'],()=>{const o=this.oda;if(!o||Mill.in)return;o.base='idle';o.pace=2.8;o.want=null;o.way=[this.at(4,-396),this.at(13,-402),this.at(16,-406.6)];o.then=()=>{if(!Mill.in)o.want=this.at(8,-400)}})},500)},
  // a friend beside her starts the memory for everyone who is there
  watch(){const v=this.p('oda');if(this._v===undefined||this._vc!==this.pc){this._v=v;this._vc=this.pc;return}if(v>=2&&this._v<2&&!this.saw&&!Cut.on&&!Mill.in&&this.oda&&Math.hypot(P.x-this.oda.x,P.z-this.oda.z)<26&&G.mode==='play'&&P.act!=='dead'&&P.act!=='down'){this.telling=true;Cut.play(()=>{this.telling=false;this.after()})}this._v=v},
  // ----- in the mill she keeps to the middle of the hall, or to the doorway of whichever room you are in -----
  HUB:[[-8.6,2.6],[-5.2,6.6],[5,6.2],[7.6,1.4],[7,-7],[3.2,-9]],AT:[0,3,5,1],
  stand(i=1){const o=this.oda;if(!o)return;const[x,z]=this.HUB[i];o.way=null;o.then=null;o.x=MI.x+x;o.z=MI.z+z;o.hub=i;o.want=[MI.x,MI.z];o.base='idle'},
  inside(){this.s=this.step();this.stand();if(!this.seenIn&&this.s<4){this.seenIn=true;setTimeout(()=>{if(!Mill.in)return;showBanner('Inside Oda\u2019s mill','Three rooms, and the great stone',3600,'#e9b45c');setTimeout(()=>{if(Mill.in&&this.s===2)this.say('West is the water, east is the grain, straight on is the gears. Stuck? Come and ask me. I like being asked.',7)},3900)},700)}},
  outside(){this.place()},
  follow(a){const o=this.oda;if(!o||this.s>3||!Mill.in||o.hub==null)return;const to=this.AT[a],W=[];for(let i=o.hub;i!==to;){i+=Math.sign(to-i);W.push([MI.x+this.HUB[i][0],MI.z+this.HUB[i][1]])}if(!W.length)return;o.hub=to;o.pace=3.2;o.want=null;o.way=(o.way||[]).concat(W);o.then=()=>{const r=MROOM[a];o.want=a===3?[MI.x,MI.z]:[MI.x+r.x,MI.z+r.z]}},
  room(i){if(Mill.in)this.say(['Listen to that! That\u2019s the big wheel! I\u2019d clap, but.','Four, seven and twelve. And Duchess never complained once. Put her down gently.','Round and round and the right way about! Oh, you clever article.'][i],5)},
  mark(n){this.say(n===1?'That\u2019s one! She\u2019s caught on the pin, she won\u2019t come down. That tank\u2019s spent, though. And look at the slate.':'Two! Look at her! One more. Same again, and don\u2019t lose your head.',6)},
  wrongway(){this.say('Down! That\u2019s down! The drum\u2019s going backwards. There\u2019s a dial for that, love, up on the beam.',5)},
  light(w){this.say(w?'Nearly. She\u2019s thinking about it. She wants more in the basket.':'There\u2019s nothing in the basket. It\u2019s pulling on its own boots.',4)},
  heavy(){this.say(['Too much! You\u2019ll have my beam down!','That\u2019s heavier than she asked for, love. Read the slate.','Less! Less than that!'][this.help++%3],3.6)},
  lifted(){const o=this.oda;if(!o||!Mill.in)return;this.chk=0;o.base='idle';o.pace=2.2;o.hub=1;o.want=null;o.way=[[HOIST.x-1.6,HOIST.z+4.6]];o.then=()=>{o.want=[HOIST.x,HOIST.z]}},
  take(){if(Mill.taken||!this.oda)return;P.vx=P.vz=0;const o=this.oda;o.way=null;o.want=null;Snd.cure();Dlg.open(o,['So that\u2019s where I put it.','That\u2019s a Warden\u2019s light. It\u2019s the part of us that does the impossible bit. Mine was weight. One swing, and everything I had went into it.','I told everyone it went out that night. It didn\u2019t. I hid it under a ton of granite, so I\u2019d not have to look at it while I made the bread.','It\u2019s no good to one arm. You\u2019ve got two, and no sense. Take it.','Stand close, breathe out, and let it be heavy. That\u2019s all there is to it. The rest is standing up again after.'],()=>{if(this.p('oda')>=5)return;Mill.taken=true;this.mine=true;this.act('oda',5);emit(HOIST.x,4.2,HOIST.z,{n:50,c:[3.4,1.9,.5],sp:3,up:2,life:1.3,size:.18,grav:.5});this.gift();const txt='won Oda\u2019s Weight for the party';Party.note(txt);gainXP(1200,P.x,P.y+2.6,P.z);News.send(txt,1200);News.feed(`You ${txt}`);if(Missions.track==='oda')Missions.track=null;setTimeout(()=>this.say('Try it somewhere there\u2019s no crockery.',4),5600)},{x:HOIST.x,z:HOIST.z})},
  prompt(K){if(!this.is()||!this.oda)return null;const near=(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r;
    if(Mill.in){if(this.s===4&&!Mill.taken&&Mill.lift>.8&&near(HOIST.x,HOIST.z,3.8))return{t:`<kbd>${K}</kbd>Take the light`,fn:()=>this.take()};return Mill.prompt(K)}
    if(this.p('oda')>=2){const[x,z]=this.at(HAM.x,HAM.z);if(near(x,z,3))return{t:`<kbd>${K}</kbd>Remember the Long Night <small>watch it again</small>`,fn:()=>Cut.play(()=>{})}}
    return Mill.prompt(K)}};
// Oda's own ways of standing: kneading with the one hand, talking with the one hand
function poseOda(n,dt,time){const r=n.r;if(n.base==='knead'&&!(Dlg.on&&Dlg.npc===n)&&n.v<.2){const a=time*2.6,k=Math.sin(a);sr(r.L.sh,-.95+k*.22,0,-.12);sr(r.L.el,-.65-k*.25,0,0);r._rx=.16+k*.05;r._sq=.03+Math.max(0,k)*.03;bodyApply(r);pillSync(r,dt,time);if(k>.96&&Math.random()<.2)emit(n.x-Math.sin(n.ry)*-.8,H(n.x,n.z)+1.6,n.z+Math.cos(n.ry)*.8,{n:3,c:[1.1,1.05,.95],sp:.6,up:.5,life:1,size:.18,grav:.4})}
  else if(n.talk>.05){const g=Math.sin(time*3.4);sr(r.L.sh,lerp(-.1,-1.0+g*.35,n.talk),0,.35);sr(r.L.el,lerp(-.3,-.9,n.talk),0,0)}}


/* ---------- joining it to the engine ---------- */
{const u0=updateNPCs;updateNPCs=(dt,time)=>{const T=G.paused?0:dt;Oda.tick(T,time);if(Oda.oda)Oda.watch();const o=Oda.oda,sp=o?o.sp:0;u0(dt,time);if(o&&Oda.oda===o&&o.r.root.visible){o.sp=o.v/3.2;poseOda(o,T,time)}}}
$('tWeight').addEventListener('pointerdown',e=>{e.preventDefault();Pane.use()});
