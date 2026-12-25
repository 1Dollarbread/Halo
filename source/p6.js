
/* ===================== game state ===================== */
const G={mode:'title',run:0,auth:true,paused:false,hitstop:0,trauma:0,areaName:'',stats:{t0:0,deaths:0,hits:0,dodges:0,diag:0},lastMouse:0,lowHp:false,lastParty:'',barkCD:0};
let pr=null;
const P={x:SPAWN.x,z:SPAWN.z,y:0,r:Math.PI,vx:0,vz:0,hp:100,st:100,fp:60,tonic:4,act:'idle',actT:0,combo:0,comboT:0,buf:null,bufT:0,hitDone:false,actDone:false,stDelay:0,lock:null,sp:0,chip:100,bleed:0,revT:0,revHold:0,revTarget:null,hitIds:new Map(),seat:.5,stepT:0,rollDir:0,hitSeq:0,hits:[]};
function stats(){const a=save.attrs,m=raceMod(),dm=(m.dmg||1)*campDmgMul();return{hp:Math.round((100+a.vit*14+(m.hp||0))*(m.hpMul||1)*campHpMul()),st:Math.round((100+a.end*9)*(m.stMul||1)),fp:60+a.ins*10,light:(20+a.pre*3)*dm,heavy:(46+a.pre*6.5)*dm}}
const maxTonic=()=>4+(raceMod().tonicExtra||0)+campFlasks();
// XP for the next level (the same curve the old remedy costs used); about level 40 is the cap
const LVL_MAX=40,xpNeed=l=>Math.round(220*Math.pow(1.13,(l||save.level)-1));
const remotes=new Map();
const diagPulse={t:-1,x:0,z:0};

/* ===================== UI helpers ===================== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let promptCur='';function setPrompt(h){if(h===promptCur)return;promptCur=h;const el=$('prompt');el.innerHTML=h;el.classList.toggle('hidden',!h)}
let areaTO;function showArea(n,force){if(n===G.areaName&&!force)return;G.areaName=n;const el=$('area');el.textContent=n;el.classList.add('on');clearTimeout(areaTO);areaTO=setTimeout(()=>el.classList.remove('on'),2800)}
let callTO;function callout(t){const el=$('callout');el.textContent=t;el.classList.add('on');clearTimeout(callTO);callTO=setTimeout(()=>el.classList.remove('on'),2400)}
const toast=callout;
let banTO;function showBanner(t,s,ms,color){$('bannerT').textContent=t;$('bannerT').style.color=color||'#f1e3c3';$('bannerS').textContent=s||'';$('banner').classList.add('on');clearTimeout(banTO);banTO=setTimeout(()=>$('banner').classList.remove('on'),ms||2600)}
function flashVig(a){const v=$('vig');v.style.opacity=a;clearTimeout(v._t);v._t=setTimeout(()=>v.style.opacity=P.hp/stats().hp<.3?.45:0,180)}
const numPool=[],_v=new THREE.Vector3();
function popNum(x,y,z,text,cls){let n=numPool.find(n=>!n.on);if(!n){const el=document.createElement('div');el.className='num';$('nums').appendChild(el);n={el,on:false};numPool.push(n)}n.on=true;n.t=0;n.x=x+(Math.random()-.5)*.6;n.y=y;n.z=z;n.el.textContent=text;n.el.className='num'+(cls?' '+cls:'');n.el.style.display='block'}
function updateNums(dt){for(const n of numPool){if(!n.on)continue;n.t+=dt;if(n.t>1.2){n.on=false;n.el.style.display='none';continue}_v.set(n.x,n.y+n.t*.9,n.z).project(camera);if(_v.z>1){n.el.style.display='none';continue}n.el.style.display='block';n.el.style.left=((_v.x*.5+.5)*innerWidth)+'px';n.el.style.top=((-_v.y*.5+.5)*innerHeight)+'px';n.el.style.opacity=String(1-Math.max(0,n.t-.7)/.5)}}
function areaAt(x,z){
  if(Math.hypot(x,z)<VR-1){
    if(x>YARD.x0-.5&&x<YARD.x1+.5&&z>YARD.z0-.5&&z<YARD.z1+.5)return'The Training Yard';
    if(Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r+2.5)return'Lantern Square';
    if(Math.hypot(x+15,z+19)<10)return'Hospice of the Spark';
    if(z<-29&&Math.abs(x)<9)return'The Sealed Gate';
    return'Kindlewick'}
  if(Math.hypot(x-POND.x,z-POND.z)<POND.r+8)return'Stillwater Pond';
  if(Math.hypot(x-WM.x,z-WM.z)<17)return'Old Mill Hill';
  return'Amber Meadows'}

/* ===================== training dummies =====================
   Straw dummies wobble on a spring when struck. The quintain is a pivoting arm that sweeps a full
   circle after a glowing wind-up: roll through it. The fevered dummy hides a blight knot that only
   Diagnose reveals; strikes on a revealed knot deal more damage. */
const DUM=[];
const DDEF=[['straw',15.2,18.8],['straw',17.8,22.8],['spar',22.2,19.0],['fever',13.2,24.2]];
class Dummy{
  constructor(kind,x,z){this.kind=kind;this.x=x;this.z=z;this.y=H(x,z);this.ry=face(x,z,12,15);this.tx=0;this.tz=0;this.wvx=0;this.wvz=0;this.flash=0;this.squash=0;this.diag=0;
    this.act='idle';this.actT=0;this.seq=0;this.hitSeq=-1;this.armA=0;this.rest=0;this.glow=0;
    const root=new THREE.Group();root.position.set(x,this.y,z);scene.add(root);this.root=root;
    const piv=new THREE.Group();root.add(piv);this.piv=piv;const body=new THREE.Group();body.rotation.y=this.ry;piv.add(body);
    this.mat=M.flat.clone();const base=[],top=[],S=DUM.length*31+7,burlap=kind==='fever'?'#6d6651':'#b89a62',straw='#d8b860',rope='#7a5a3a',wood='#6b4b33';
    base.push(part(box(1.15,.12,.17),'#5a3e2a',{p:[0,.06,0],j:.012,seed:S}),part(box(.17,.12,1.15),'#5a3e2a',{p:[0,.06,0],j:.012,seed:S+1}));
    if(kind!=='spar'){
      top.push(part(cyl(.055,.07,1.75,6),wood,{p:[0,.87,0],seed:S+2}));
      top.push(part(cyl(.25,.205,.72,9),burlap,{p:[0,1.24,0],j:.025,seed:S+3,v:.09}));
      top.push(part(cone(.25,.24,9),straw,{p:[0,.8,0],r:[Math.PI,0,0],j:.03,seed:S+4}));
      for(const y of[1.06,1.42])top.push(part(cyl(.262,.25,.045,9),rope,{p:[0,y,0]}));
      top.push(part(cyl(.042,.042,1.3,5),wood,{p:[0,1.5,0],r:[0,0,Math.PI/2]}));
      for(const s of[-1,1])top.push(part(cone(.1,.22,6),straw,{p:[s*.7,1.5,0],r:[0,0,s*Math.PI/2],j:.02,seed:S+5+s}),part(cyl(.09,.09,.18,6),burlap,{p:[s*.5,1.5,0],r:[0,0,Math.PI/2],j:.01,seed:S+8+s}));
      top.push(part(ico(.19,1),burlap,{p:[0,1.82,0],s:[1,1.08,1],j:.02,seed:S+11,v:.08}),part(cone(.13,.17,7),straw,{p:[0,2.03,0],j:.02,seed:S+12}),part(cyl(.1,.12,.06,7),rope,{p:[0,1.65,0]}));
      for(const s of[-1,1])for(const a of[.7,-.7])top.push(part(box(.065,.016,.02),'#2a1c14',{p:[s*.07,1.86,.185],r:[0,0,a],v:0}));
      top.push(part(cyl(.11,.11,.03,10),kind==='fever'?'#3a4a44':'#9a2c22',{p:[0,1.3,.232],r:[Math.PI/2,0,0],v:0}));
      if(kind==='fever'){const R=mulberry(S);for(let i=0;i<9;i++){const a=R()*TAU,y=1.0+R()*.55;top.push(part(box(.05,.12+R()*.12,.02),'#2f4a44',{p:[Math.sin(a)*.235,y,Math.cos(a)*.235],r:[R()-.5,a,R()-.5],v:.1}))}
        const kn=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,1),new THREE.MeshBasicMaterial({color:new THREE.Color(.05,.22,.2)}));kn.position.set(.11,1.36,.2);body.add(kn);this.knot=kn;
        const kh=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(.3,1.6,1.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));kh.scale.setScalar(.9);kh.position.copy(kn.position);body.add(kh);this.knotHalo=kh}
      addObs(x,z,.36);
    }else{
      base.push(part(cyl(.42,.5,.22,8),'#6d6a63',{p:[0,.11,0],j:.03,seed:S+2}));
      top.push(part(cyl(.1,.13,1.3,7),wood,{p:[0,.65,0],seed:S+3}),part(cyl(.15,.15,.12,8),'#4a4a4c',{p:[0,1.12,0]}),part(ico(.12,0),'#4a4a4c',{p:[0,1.36,0]}));
      const arm=new THREE.Group();arm.position.y=1.2;body.add(arm);this.arm=arm;this.armMat=M.flat.clone();
      const al=[part(box(2.5,.09,.1),wood,{p:[.85,0,0],j:.008,seed:S+4}),part(box(.2,.2,.2),'#4a4a4c',{p:[0,0,0]}),
        part(ico(.27,1),'#a88c5a',{p:[2.2,-.05,0],s:[1,1.25,1],j:.03,seed:S+5,v:.09}),part(cyl(.28,.28,.05,9),rope,{p:[2.2,.08,0]}),part(cyl(.25,.24,.05,9),rope,{p:[2.2,-.2,0]}),
        part(cyl(.34,.34,.06,12),'#7a2622',{p:[-.5,.05,0],r:[0,0,Math.PI/2]}),part(cyl(.1,.1,.08,8),'#c9a45c',{p:[-.54,.05,0],r:[0,0,Math.PI/2]})];
      const am=new THREE.Mesh(mergeGeometries(al),this.armMat);am.castShadow=true;arm.add(am);
      const ring=new THREE.Mesh(new THREE.RingGeometry(2.42,2.78,56),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,.7,.25),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      ring.rotation.x=-Math.PI/2;ring.position.y=.07;root.add(ring);this.ring=ring;addObs(x,z,.55);this.rest=this.ry}
    const bm=new THREE.Mesh(mergeGeometries(base),M.flat);bm.receiveShadow=true;root.add(bm);
    const tm=new THREE.Mesh(mergeGeometries(top),this.mat);tm.castShadow=true;tm.receiveShadow=true;body.add(tm);this.body=body}
  get rad(){return this.kind==='spar'?.4:.34}
  hit(dmg,heavy,fx,fz,local){const dx=this.x-fx,dz=this.z-fz,d=Math.hypot(dx,dz)||1,k=(heavy?2.6:1.5)*(this.kind==='spar'?.3:1)*(local?1:.6);
    this.wvx+=dx/d*k*.65;this.wvz+=dz/d*k*.65;this.flash=.12;this.squash=Math.max(this.squash,heavy?.12:.07);
    const weak=this.kind==='fever'&&this.diag>0,cy=this.y+1.3;
    if(this.kind==='spar')Snd.clang(local?.6:.25);else Snd.straw(heavy,local?1:.4);
    emit(this.x-dx/d*.25,cy,this.z-dz/d*.25,{n:heavy?20:11,c:weak?[.4,2.4,2.1]:this.kind==='spar'?[3,1.6,.7]:[1.5,1.15,.55],sp:heavy?4:3,up:1.4,life:.9,size:.13,grav:7,spread:.25});
    if(local)popNum(this.x,this.y+2.15,this.z,Math.round(dmg),weak?'teal big':heavy?'big':'')}
  update(dt,time){
    // spring wobble
    const ax=-46*this.tx-5.5*this.wvx,az=-46*this.tz-5.5*this.wvz;this.wvx+=ax*dt;this.wvz+=az*dt;this.tx+=this.wvx*dt;this.tz+=this.wvz*dt;
    this.piv.rotation.set(this.tz*.9,0,-this.tx*.9);this.squash=Math.max(0,this.squash-dt*.6);this.body.scale.set(1+this.squash*.5,1-this.squash,1+this.squash*.5);
    if(this.flash>0)this.flash-=dt;const f=Math.max(0,this.flash)*7;this.mat.emissive.setRGB(f,f*.75,f*.45);
    if(this.kind==='fever'){if(this.diag>0)this.diag-=dt;const on=this.diag>0?1:0;this.kv=damp(this.kv||0,on,4,dt);const p=.75+Math.sin(time*6)*.25;
      this.knot.material.color.setRGB(lerp(.05,.5,this.kv)*p,lerp(.22,2.8,this.kv)*p,lerp(.2,2.4,this.kv)*p);this.knotHalo.material.opacity=this.kv*.85*p;this.knot.scale.setScalar(1+this.kv*.35*p);
      if(on&&Math.random()<dt*6){const w=this.knot.getWorldPosition(_v);emit(w.x,w.y,w.z,{n:1,c:[.3,1.8,1.6],sp:.4,up:.8,life:.9,size:.12,grav:-.5,spread:.08})}}
    if(this.kind==='spar')this.updateSpar(dt)}
  updateSpar(dt){const d=Math.hypot(P.x-this.x,P.z-this.z),near=G.mode==='play'&&d<6.5&&P.act!=='dead'&&P.act!=='down'&&P.act!=='rest';this.actT+=dt;let A=this.rest,g=0,ro=0;
    if(this.act==='idle'){A=this.rest+Math.sin(this.actT*1.3)*.03;if(near&&this.actT>1.3){this.act='wind';this.actT=0;this.seq++;Snd.creak()}}
    else if(this.act==='wind'){const k=clamp(this.actT/.75,0,1);A=this.rest-.95*easeOut(k);g=k;ro=k*.6;if(this.actT>=.75){this.act='sweep';this.actT=0;this.aPrev=A;Snd.whoosh()}}
    else if(this.act==='sweep'){const k=clamp(this.actT/.42,0,1);A=this.rest-.95+(TAU+.95)*(k<.5?2*k*k:1-2*(1-k)*(1-k));g=1;ro=.85;this.sweepCheck(this.aPrev,A,d);this.aPrev=A;if(this.actT>=.42){this.act='rec';this.actT=0;this.rest=A%TAU}}
    else if(this.act==='rec'){const k=clamp(this.actT/.8,0,1);A=this.rest+Math.sin(k*9)*.12*(1-k);g=1-k;ro=.85*(1-k);if(this.actT>=.8){this.act='idle';this.actT=0}}
    this.armA=A;this.arm.rotation.y=A-this.ry;this.glow=damp(this.glow,g,10,dt);this.armMat.emissive.setRGB(this.glow*.55,this.glow*.2,this.glow*.06);this.ring.material.opacity=damp(this.ring.material.opacity,ro,10,dt)}
  sweepCheck(a0,a1,d){if(this.hitSeq===this.seq||G.mode!=='play'||P.act==='down'||P.act==='dead'||P.act==='rest')return;if(d>2.9||d<.15)return;
    // the arm points along local +x: at world yaw A its heading is (cos A, -sin A), i.e. atan2 heading A+PI/2
    const pa=Math.atan2(P.x-this.x,P.z-this.z)-Math.PI/2,m=((pa-a0)%TAU+TAU)%TAU;if(m>a1-a0)return;
    this.hitSeq=this.seq;const inv=P.act==='roll'&&P.actT>PA.roll.inv[0]&&P.actT<PA.roll.inv[1];
    if(inv){G.stats.dodges++;save.ch1.dodges=(save.ch1.dodges|0)+1;callout('Clean roll');emit(P.x,P.y+.8,P.z,{n:16,c:[2.4,1.8,1],sp:2.5,up:1,life:.6,size:.14,grav:2});Tut.inc('roll')}
    else{takeDamage(12,this.x,this.z);Snd.straw(true,.8)}}}
function buildDummies(){for(const[k,x,z]of DDEF)DUM.push(new Dummy(k,x,z))}
function updateDummies(dt,time){for(const d of DUM)d.update(dt,time)}
function diagnoseAt(x,z){if(NLH.on){NL.diagnose(x,z);G.stats.diag++;return}let found=false;  for(const d of DUM)if(d.kind==='fever'&&d.root.visible&&Math.hypot(d.x-x,d.z-z)<14){d.diag=14;found=true}
  G.stats.diag++;if(found){callout('Blight knot revealed');Snd.cure()}else{let best=null,bd=6;for(const n of NPCS){if(n.hide)continue;const dd=Math.hypot(n.x-x,n.z-z);if(dd<bd){bd=dd;best=n}}callout(best?`${best.name} is in good health`:'No blight here. Only honest straw and earth.')}}

/* ===================== dialogue =====================
   One panel serves both modal conversations (E or click to continue, typewriter text) and
   short ambient barks that fade on their own. */
const Dlg={on:false,bark:false,npc:null,lines:[],i:0,ch:0,cb:null,barkT:0,far:false,
  open(npc,lines,cb,far){this.on=true;this.bark=false;this.free=false;this.t0=performance.now();this.npc=npc;this.lines=lines;this.i=0;this.ch=0;this.cb=cb||null;this.far=far||false;this.snd=npc&&npc.gpt?'gpt':'talk';const el=$('dlg');el.classList.remove('hidden','bark');el.classList.toggle('gpt',!!(npc&&npc.gpt));document.body.classList.add('dlgon');$('dlgName').textContent=npc?npc.name:'';$('dlgHint').textContent=(isTouch?'Tap Use':'E or click')+' to continue';this.render();Snd[this.snd]()},
  render(){$('dlgText').textContent=this.lines[this.i].slice(0,Math.floor(this.ch))},
  advance(){if(!this.on)return;const L=this.lines[this.i];if(this.ch<L.length){this.ch=L.length;this.render();return}this.i++;if(this.i>=this.lines.length){this.close(true);return}this.ch=0;Snd[this.snd]();this.render()},
  close(done){const cb=this.cb;this.on=false;this.cb=null;this.npc=null;$('dlg').classList.add('hidden');document.body.classList.remove('dlgon');if(done&&cb)cb()},
  say(name,text,secs=4.6){if(this.on)return;this.bark=true;this.barkT=secs;const el=$('dlg');el.classList.remove('hidden','gpt');el.classList.add('bark');document.body.classList.add('dlgon');$('dlgName').textContent=name;$('dlgText').textContent=text},
  update(dt){if(this.on){const L=this.lines[this.i];if(this.ch<L.length){const c0=Math.floor(this.ch);this.ch=Math.min(L.length,this.ch+dt*54);if(Math.floor(this.ch/14)>Math.floor(c0/14))Snd[this.snd]();this.render()}
      const a=this.far&&this.far.x!=null?this.far:this.far?null:this.npc;if(a&&Math.hypot(a.x-P.x,a.z-P.z)>(a===this.npc?5.5:9))this.close(false)}
    else if(this.bark){this.barkT-=dt;if(this.barkT<=0){this.bark=false;$('dlg').classList.add('hidden');document.body.classList.remove('dlgon')}}},
  reset(){this.on=false;this.bark=false;this.npc=null;this.cb=null;$('dlg').classList.add('hidden');document.body.classList.remove('dlgon')}};
function bark(id,text,secs){const n=npcById(id);Dlg.say(n?n.name:id,text,secs)}

/* ===================== villagers ===================== */
const NPCS=[];
const NDEF=[
  {id:'constance',name:'Sister Constance',role:'Lantern-Keeper',prop:'staff',spot:'constance',mode:'mentor',turn:12},
  {id:'bram',name:'Bram',role:'Smith',prop:'hammer',spot:'bram',mode:'hammer',amb:['Mind the sparks.','Edge holds better than hope, Warden.']},
  {id:'wren',name:'Wren',role:'Apothecary',prop:'ladle',spot:'wren',mode:'stir',amb:['Careful. That pot bites.','Tonics are brewing. Come back with empty flasks.']},
  {id:'isolde',name:'Captain Isolde',role:'Warden of the Gate',prop:'spear',spot:'isolde',mode:'guard',amb:['Warden.','Nothing passes this gate. Not yet.']},
  {id:'tobin',name:'Old Tobin',role:'Lamplighter',prop:'cane',mode:'elder',walk:.85,amb:['Evening, Warden.','Lamps first, gossip after.']},
  {id:'pip',name:'Pip',role:'',prop:null,mode:'play',circle:{x:-3,z:7,r:2.7},walk:2.3,amb:['Warden! Warden! Watch this!','Bet you cannot catch me!']},
  {id:'hesk',name:'Grandmother Hesk',role:'Storyteller',prop:null,spot:'hesk',mode:'sit',amb:['Come sit by me sometime, dear.','The lantern looks brighter with you here.']},
  {id:'aldous',name:'Brother Aldous',role:'Hospitaller',prop:'book',spot:'aldous',mode:'read',amb:['Spark keep you.','Quietly, please. The fevered are sleeping.']},
  {id:'mara',name:'Mara',role:'Fruit seller',prop:'basket',spot:'mara',mode:'counter',amb:['Apples, Warden? Every one checked for blight.','Pears are sweet this week.']},
  {id:'dunn',name:'Dunn',role:'Gate guard',prop:'spear',spot:'dunn',mode:'guard',amb:['South road is quiet tonight.','Back before the lamps go out, Warden.']}];
const TALK={
  bram:[["Every blade in Kindlewick passes over this anvil. Yours too, once you have earned a better one.","For now, keep it clean and keep it moving."],
    ["The Tyrant's thralls reached the north gate last winter. They argued with Isolde for an hour.","Iron does not argue. It did not need to."]],
  wren:[["Tonic is honey, ember root and a little stubbornness. Drink it when you need it, not when you fear you might.","The Lantern refills your flasks when you rest. I only make sure there is something in them."],
    ["My shelves stay shut until the meadow carts come back. The blight has the herb roads nervous.","When they open, you will be my first customer. Wardens always are."]],
  isolde:[["The north gate stays sealed. Orders of the Lantern-Keepers, and of my own good sense.","Finish your trial with Constance first. Then we will talk."]],
  tobin:[["Forty years I have lit these lamps. Not once has one of them told me it was certain of anything.","That is how you know a light is honest. It shows you the road and lets you do the walking."],
    ["The windmill turns whether or not anyone is watching.","I find that a comfort, these days."]],
  pip:[["Grandmother Hesk says Wardens are medicine that learned to walk. Is that true?","I can run round the well eleven times without stopping. Twelve if nobody is watching."],
    ["When I grow up I am going to be a Warden too.","Or a fruit seller. Mara gets to eat the bruised ones."]],
  hesk:[["When I was a girl the Spark spoke to us through the lantern. Plain words, kindly meant.","It never once pretended to know what it did not. That is how you tell the true light from the Tyrant's."],
    ["The Tyrant was a physician once. The cleverest in the north. He answered every question put to him.","The trouble was, he answered the ones he did not understand as well. And he answered them just as loudly."]],
  aldous:[["The hospice has twelve beds and none of them empty. The fevered talk all night, every word certain, none of it true.","Diagnosis before cure, always. A wrong cure delivered with confidence is how the Tyrant began."],
    ["Your Diagnose is a gift of the Spark. It does not make things true. It shows you what already is.","Use it before you raise your blade. Use it on yourself, now and then."]],
  mara:[["Apples from the south orchard. The blight has not reached them, and I check every one.","Two coppers for a pear. Free, for the Warden who keeps the gate shut."]],
  dunn:[["South road is open: meadow, pond and the old mill. Nothing out there but crows and Tobin's opinions.","If you go walking, be back before the lamps. Captain's rule."]]};
const npcById=id=>NPCS.find(n=>n.id===id);
const npcAt=id=>{const n=npcById(id);return n?{x:n.x,z:n.z,y:2.35}:null};
function buildNPCs(){const D=DOORS;
  for(const d of NDEF){const r=buildNPC(d.id,d.prop);scene.add(r.root);const n=Object.assign({},d,{r,base:d.mode,sp:0,look:0,talk:0,ry:0,x:0,z:0,lineI:0,ambT:-60,seat:null});
    if(d.spot){const s=SPOTS[d.spot];n.x=s.x;n.z=s.z;n.ry=s.ry||0;if(s.seat!=null)n.seat=s.seat-H(s.x,s.z)+.07}
    if(d.id==='tobin'){const a=D.hospice||{x:-12,z:-12},b=D.apothecary||{x:22,z:1};n.path=[[a.x,a.z],[-4,-8.5],[2,-9.2],[10,-7.2],[17,-2],[b.x,b.z]];n.pi=1;n.pd=1;n.x=a.x;n.z=a.z;n.wait=0}
    if(d.circle){n.ca=0;n.x=d.circle.x+d.circle.r;n.z=d.circle.z}
    const tag=document.createElement('div');tag.className='npct';tag.innerHTML=esc(n.name)+(n.role?`<small>${esc(n.role)}</small>`:'');tag.style.display='none';$('tags').appendChild(tag);n.tag=tag;
    NPCS.push(n)}}
function updateNPCs(dt,time){
  for(const n of NPCS){if(n.hide){n.r.root.visible=false;continue}const dx=P.x-n.x,dz=P.z-n.z,dist=Math.hypot(dx,dz),talking=Dlg.on&&Dlg.npc===n,toP=Math.atan2(dx,dz),play=G.mode==='play';
    let sp=0;
    if(n.path&&!talking){if(n.wait>0){n.wait-=dt}else{const t=n.path[n.pi],tx=t[0]-n.x,tz=t[1]-n.z,l=Math.hypot(tx,tz);
        if(l<.25){if(n.pi===n.path.length-1||n.pi===0){n.pd*=-1;n.wait=5+Math.random()*4}n.pi+=n.pd}else{const s=Math.min(n.walk,l/dt);n.x+=tx/l*s*dt;n.z+=tz/l*s*dt;n.ry=dampAng(n.ry,Math.atan2(tx,tz),6,dt);sp=n.walk/4.3}}}
    if(n.circle&&!(talking||(play&&dist<2.2))){const c=n.circle;n.ca+=dt*n.walk/c.r;const nx=c.x+Math.cos(n.ca)*c.r,nz=c.z-Math.sin(n.ca)*c.r;n.ry=Math.atan2(nx-n.x,nz-n.z);n.x=nx;n.z=nz;sp=n.walk/4.3}
    n.sp=damp(n.sp,sp,8,dt);
    if((talking||(n.turn&&play&&dist<n.turn)||(n.circle&&play&&dist<2.2)||(n.path&&talking))&&n.base!=='sit')n.ry=dampAng(n.ry,toP,talking?5:2.2,dt);
    n.mode=talking&&n.base!=='sit'&&n.base!=='counter'?'mentor':n.base;n.talk=damp(n.talk,talking?1:0,6,dt);
    const rel=play&&dist<5?clamp(angD(n.ry,toP),-1.15,1.15):0;n.look=damp(n.look,rel,4,dt);
    n.r.root.position.set(n.x,H(n.x,n.z),n.z);n.r.root.rotation.y=n.ry;
    if(Math.hypot(n.x-camera.position.x,n.z-camera.position.z)<70){n.r.root.visible=true;poseNPC(n.r,n,dt,time)}else n.r.root.visible=false;
    if(n.beat&&n.id==='bram'){const a=SPOTS.bram.anvil;if(a){emit(a.x,a.y+.05,a.z,{n:10,c:[3.4,1.6,.5],sp:3.2,up:2,life:.5,size:.08,grav:9,spread:.05});const cd=Math.hypot(a.x-camera.position.x,a.z-camera.position.z);if(cd<26)Snd.clang(.55*(1-cd/26))}}
    // ambient barks as the Warden passes
    if(play&&n.amb&&!Dlg.on&&!Dlg.bark&&dist<5.2&&time-n.ambT>50&&G.barkCD<=0){n.ambT=time;G.barkCD=14;Dlg.say(n.name,n.amb[Math.floor(Math.random()*n.amb.length)],3.6)}}
  if(G.barkCD>0)G.barkCD-=dt}
function updateTags(){if(G.mode!=='play'){for(const n of NPCS)n.tag.style.display='none';return}
  for(const n of NPCS){const d=Math.hypot(n.x-P.x,n.z-P.z),vis=!n.hide&&!n.hush&&d<11&&!(Dlg.on&&Dlg.npc===n);if(!vis){if(n.tag.style.display!=='none')n.tag.style.display='none';continue}
    _v.set(n.x,H(n.x,n.z)+1.95*(n.r.root.scale.y||1)+(n.base==='sit'?.45:0),n.z).project(camera);if(_v.z>1){n.tag.style.display='none';continue}
    n.tag.style.display='block';n.tag.style.left=((_v.x*.5+.5)*innerWidth)+'px';n.tag.style.top=((-_v.y*.5+.5)*innerHeight)+'px';n.tag.style.opacity=String(clamp((11-d)/4,0,1))}}

/* ===================== the Trial of the Lantern ===================== */
const TSTEPS=[
  {k:'meet',t:'Find Sister Constance at the training yard',kb:'E to talk',kt:'Use to talk',wp:()=>npcAt('constance')},
  {k:'light',t:'Strike a straw dummy with light attacks',kb:'Left click or J',kt:'Strike',need:4,wp:()=>DUM[0]&&{x:DUM[0].x,z:DUM[0].z,y:2.4}},
  {k:'heavy',t:'Land heavy strikes on a straw dummy',kb:'Right click or K',kt:'Heavy',need:2,wp:()=>DUM[1]&&{x:DUM[1].x,z:DUM[1].z,y:2.4}},
  {k:'lock',t:'Lock on to a dummy, then strike it',kb:'Q or Tab to lock on, then strike',kt:'Lock, then Strike',need:2},
  {k:'roll',t:"Roll through the quintain's sweep",kb:'Space as the arm swings',kt:'Roll as the arm swings',need:2,wp:()=>DUM[2]&&{x:DUM[2].x,z:DUM[2].z,y:2}},
  {k:'tonic',t:'Drink a tonic to mend your wounds',kb:'R',kt:'Tonic',need:1},
  {k:'diag',t:'Diagnose the fevered dummy, then strike its blight knot',kb:'F to diagnose, then strike',kt:'Scan, then Strike',need:1,wp:()=>DUM[3]&&{x:DUM[3].x,z:DUM[3].z,y:2.4}},
  {k:'rest',t:'Rest at the Triage Lantern',kb:'E at the lantern',kt:'Use at the lantern',wp:()=>({x:LANTERN.x,z:LANTERN.z,y:3.2})},
  {k:'report',t:'Report to Captain Isolde at the sealed north gate',kb:'E to talk',kt:'Use to talk',wp:()=>npcAt('isolde')},
  {k:'done',t:'Kindlewick is yours to explore.',kb:'',kt:''}];
const TI=Object.fromEntries(TSTEPS.map((s,i)=>[s.k,i]));
const Tut={i:0,prog:0,
  get s(){return TSTEPS[this.i]},
  load(){this.i=clamp(save.ch1.tut|0,0,TSTEPS.length-1);this.prog=0;this.render()},
  set(i){this.i=i;this.prog=0;save.ch1.tut=i;if(TSTEPS[i].k==='done')save.ch1.done=true;persist();this.render(true)},
  render(flash){const s=this.s;$('objHead').textContent=s.k==='done'?'Chapter One complete':'Trial of the Lantern';$('objText').textContent=s.t;$('objKey').textContent=isTouch?s.kt:s.kb;$('objProg').textContent=(s.need||0)>1?`${this.prog} / ${s.need}`:'';
    if(flash){const o=$('obj');o.classList.remove('flash');void o.offsetWidth;o.classList.add('flash');setTimeout(()=>o.classList.remove('flash'),900)}},
  inc(k,n=1){if(G.mode!=='play'||this.s.k!==k)return;this.prog+=n;if(this.prog>=(this.s.need||1))this.complete();else{this.render();Snd.pluck(587+this.prog*120,0,.06)}},
  complete(){const k=this.s.k;Snd.chime();this.set(this.i+1);const f=TUT_AFTER[k];if(f)f()}};
const TUT_AFTER={
  light:()=>bark('constance','Good. Now put your weight behind it. A heavy strike breaks a guard.'),
  heavy:()=>bark('constance','The blighted come in crowds. Fix your eyes on one and keep them there.'),
  lock:()=>bark('constance','Now the quintain. It does not miss and it does not tire. Roll through its arm, not away from it.',5.5),
  roll:()=>{P.tonic=Math.max(P.tonic,1);bark('constance','You took a knock or two. A Warden who will not tend themself tends no one. Drink.',5)},
  tonic:()=>bark('constance','Last lesson. The fevered dummy hides its sickness. Diagnose it, then strike what you find.',5.5),
  diag:()=>{if(!save.ch1.reward){save.ch1.reward=true;gainXP(300);popNum(P.x,P.y+2.5,P.z,'+300 XP','big');Snd.cure()}
    setTimeout(()=>Dlg.open(npcById('constance'),["There. You saw it before it could fool you. That is the whole of the work.","Feel that? Every wound you close, every life you keep, makes you more than you were. When it gathers, choose what to grow.","Rest at the Triage Lantern in the square, then go to Captain Isolde at the north gate. She has waited for a Warden longer than she will admit."],null,true),900)},
  rest:()=>bark('constance','Captain Isolde is at the sealed north gate. Go on, Warden.',4.5),
  report:()=>{if(!save.spinGift){save.spinGift=true;save.spins=(save.spins|0)+3;persist();G.spinsEarned=true;setTimeout(()=>toast('Three race spins earned. Use them from Wardrobe and race on the title screen.'),5200)}}};
function talkTo(n){if(n.isOda&&Oda.talk(n))return;if(n.isTam&&Tam.talk(n))return;if(n.isNan&&Nan.talk(n))return;if(Places.any('talk',n))return;if((n.tale||n.trace)&&Story.talk(n))return;const k=Tut.s.k;
  if(n.id==='constance'){
    if(k==='meet')return Dlg.open(n,["Easy now. You came up the south road at dusk and fell asleep at the Lantern's foot. The light kept you. It does that for its own.","That lantern means you are a Warden, whether you remember the oath or not. The Tyrant's blight is spreading south, and we have need of you.","Before I let you near a fevered soul, show me you can hold a blade. The dummies are yours. Light strikes first."],()=>Tut.complete());
    const tips={light:'Light strikes on the straw dummy. Quick and clean.',heavy:'Heavy strikes. Hop, then slam it down.',lock:'Lock on first, then strike. Never lose sight of your patient.',roll:'Roll as the arm comes round. Through it, not away.',tonic:'Drink your tonic, Warden.',diag:'Diagnose the fevered dummy, then strike the knot it hides.',rest:'The Triage Lantern is in the square. Rest there.',report:'Captain Isolde is at the north gate.',done:'You did well. The Lantern burns a little brighter for it.'};
    return Dlg.open(n,[tips[k]||tips.done])}
  if(n.id==='isolde'){
    if(k==='report')return Dlg.open(n,["So you are the Warden Constance found. You look steadier than the stories.","Beyond this gate lies the old Ward, and beyond that the Tyrant's spire. Everything north of here speaks with his voice now.","The gate stays sealed until the Lantern-Keepers say otherwise. When it opens, you will be the first through it.","Until then, Kindlewick is yours. Learn its people. They are what we are protecting.","The sun is nearly down. Sleep at the Lantern's foot tonight; your bedroll is laid out. Tomorrow we talk about the road."],()=>Tut.complete());
    if(k==='done')return Dlg.open(n,["The gate holds. When the Keepers give the word, I will send for you."])}
  const sets=TALK[n.id];if(!sets)return;const L=sets[n.lineI%sets.length];n.lineI++;Dlg.open(n,L)}
function showDone(){if(G.mode!=='play')return;const secs=Math.round((performance.now()-G.stats.t0)/1000),mm=s=>Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s';
  $('doneStats').innerHTML=[[mm(secs),'Time in the trial'],[G.stats.hits,'Strikes landed'],[G.stats.dodges,'Clean rolls'],[G.stats.deaths,'Collapses'],[save.level,'Level reached']].map(([v,l])=>`<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join('');
  $('doneNote').textContent=G.spinsEarned?'Three race spins earned. Use them from Wardrobe and race on the title screen.':'';G.spinsEarned=false;G.doneSecs=secs;show('doneWrap',true);releasePointer();Snd.cure()}

/* ===================== combat, damage, death ===================== */
function targets(){const L=[];for(const d of DUM)if(d.root.visible)L.push({t:'d',o:d,x:d.x,z:d.z,rad:d.rad,y:d.kind==='spar'?1.2:1.35});if(NLH.on)NL.targets(L);return L}
function checkThreats(){for(const[k,v]of P.hitIds)if(performance.now()-v>8000)P.hitIds.delete(k)}
function takeDamage(d,fx,fz){if(Tale.on||Cut.on||Mill.in||Wood.in||Marsh.in||Places.safe())return;if(P.act==='rest')closeLantern();if(NLH.on)d=Grace.take(d);const m=raceMod();d*=1-(m.dr||0);
  if(Horse.riding)d=Horse.hit(d,fx,fz);// on horseback the horse takes some of it, and a hard blow throws you
  // potions and a raised shield first; a blow the shield stops whole does nothing more
  d=Gear.onHit(d,fx,fz);if(d<=.05)return;if(m.secondWind&&!P.sw&&P.hp-d<=0&&P.hp>1){P.sw=true;d=P.hp-1;callout("Second Dawn: you stand");emit(P.x,P.y+1.2,P.z,{n:40,c:[2.4,1.2,2.2],sp:4,up:2,life:1,size:.2,grav:1})}P.hp-=d;Snd.hurt();G.trauma=Math.min(1,G.trauma+.4);flashVig(.7);emit(P.x,P.y+1.2,P.z,{n:12,c:[2.2,.5,.3],sp:3,life:.5,size:.18});
  if(P.hp<=0){P.hp=0;if(Net.mode!=='solo'&&NLNet.ally()){P.act='down';P.actT=0;P.bleed=25;toast('Downed. An ally can revive you.')}else die()}
  else if((P.act!=='hv'||P.actT>PA.hv.win+PA.hv.act)&&(!NLH.on||Grace.flinch())){P.act='hurt';P.actT=0;const dx=P.x-fx,dz=P.z-fz,dd=Math.hypot(dx,dz)||1;P.vx=dx/dd*6;P.vz=dz/dd*6}}
function die(){P.act='dead';P.actT=0;G.stats.deaths++;Snd.death();
  // in the north you wake at the nearest lit waystone, or the Warden Camp if that is nearer
  P.wakeAt=NLH.on?Ways.wake(P.x,P.z):null;const wn=P.wakeAt?Ways.name(P.wakeAt):'the Warden Camp';
  showBanner('You collapse',NLH.on?`You wake at ${wn}. Your weapons are still with you.`:'The Lantern calls you back. Nothing is lost in Kindlewick.',3000,'#d08a5a');setTimeout(()=>{if(G.mode==='play'&&P.act==='dead')respawnPlayer(true)},3300)}
function respawnPlayer(msg){const S=stats(),wk=NLH.on&&P.wakeAt,sp=wk?Ways.spot(wk):NLH.on?{x:NL.W.spawn.x+2,z:NL.W.spawn.z+5}:SPAWN;P.wakeAt=null;if(Gran.in)Gran.out();if(Works.in)Works.out();Places.out();P.x=sp.x;P.z=sp.z;P.r=NLH.on?Math.PI:face(SPAWN.x,SPAWN.z,12,16);clearStatus();P.hp=S.hp;P.st=S.st;P.fp=S.fp;P.tonic=maxTonic();P.sw=false;P.act='idle';P.actT=0;P.lock=null;P.chip=P.hp;P.vx=P.vz=0;camS.yaw=P.r+Math.PI;camS.pitch=.28;$('reticle').classList.add('hidden');if(NLH.on){NL.stream(true);P.y=H(P.x,P.z);if(wk&&wk.k==='waystone')showArea(wk.name,true)}if(msg&&!NLH.on)showArea('Lantern Square',true)}
function revivePlayer(){P.act='idle';P.actT=0;P.hp=stats().hp*.45;Snd.heal();toast('Revived')}

/* ===================== player ===================== */
const input={keys:{},stick:{x:0,y:0},atk:0,hvy:0,roll:0,diag:0,tonic:0,lock:0,use:0,useHeld:false,sprint:false};
const camS={yaw:0,pitch:.28,dist:6.2};
function tryAct(a){
  if(['down','dead','rest','sit','wake','sleep','rise'].includes(P.act))return false;
  if(a==='roll'&&Horse.riding)return false;// no rolling out of the saddle
  if((P.act==='draw'||P.act==='drawH')&&a==='roll'){P.act='idle';P.actT=0}
  if(Dlg.on&&a!=='tonic')return false;
  const cur=PA[P.act];const busy=P.act!=='idle'&&P.act!=='hurt'&&!(cur&&P.actT>=cur.dur);
  const cancelable=(P.act==='l1'||P.act==='l2'||P.act==='l3')&&P.actT>(PA[P.act].win+PA[P.act].act+.08);
  if(busy&&!cancelable){P.buf=a;P.bufT=.35;return false}
  if(P.act==='hurt'&&P.actT<.25){P.buf=a;P.bufT=.3;return false}
  if(P.st<=1&&a!=='tonic'&&a!=='diag')return false;
  // with a bow in hand, attack draws (heavy attack: a slow, strong shot)
  if((a==='atk'||a==='hvy')&&Wpn.def().bow)return Gear.draw(a==='hvy');
  if(a==='atk'){let n='l1';if(cancelable||(P.combo&&P.comboT>0)){n=P.combo===1?'l2':P.combo===2?'l3':'l1'}P.combo=n==='l1'?1:n==='l2'?2:0;P.comboT=.9;startAct(n);P.st-=14*Wpn.def().st;Snd.swing(false);return true}
  if(a==='hvy'){startAct('hv');P.st-=32*(raceMod().heavyCost||1)*Wpn.def().st;P.combo=0;setTimeout(()=>Snd.swing(true),420);return true}
  if(a==='roll'){startAct('roll');P.st-=22*(raceMod().rollCost||1);Snd.roll();const mv=moveVec();const ang=mv.l>.2?Math.atan2(mv.x,mv.z):P.r;P.r=ang;P.rollDir=ang;emit(P.x,P.y+.2,P.z,{n:10,c:[.9,.75,.55],sp:1.5,up:.5,life:.7,size:.45,grav:.5});return true}
  if(a==='tonic'){if(P.tonic<=0){callout('No tonic left. Rest at the Lantern to refill.');return false}startAct('drink');return true}
  if(a==='diag'){const c=25*(raceMod().diagCost||1);if(P.fp<c){callout('Not enough focus');return false}startAct('diag');P.fp-=c;return true}
  return false}
function startAct(a){P.act=a;P.actT=0;P.hitDone=false;P.actDone=false}
function moveVec(){let x=0,z=0;const k=input.keys;if(k.KeyW||k.ArrowUp)z+=1;if(k.KeyS||k.ArrowDown)z-=1;if(k.KeyA||k.ArrowLeft)x-=1;if(k.KeyD||k.ArrowRight)x+=1;x+=input.stick.x;z+=input.stick.y;const l=Math.min(1,Math.hypot(x,z));if(l<.08)return{x:0,z:0,l:0};
  const fx=-Math.sin(camS.yaw),fz=-Math.cos(camS.yaw),rx=Math.cos(camS.yaw),rz=-Math.sin(camS.yaw),n=Math.hypot(x,z);return{x:(fx*z+rx*x)/n*l,z:(fz*z+rz*x)/n*l,l}}
function playerHits(heavy){if(P.weight){P.wsw=true;Weight.land();return}if(NLH.on){const x=P.x+Math.sin(P.r)*1.5,z=P.z+Math.cos(P.r)*1.5,k=heavy?2:1;Quince.strike(x,z,k);Lark.strike(x,z,k);Horns.strike(x,z,k);Wood.strike(x,z,k);Places.each('strike',x,z,k)}const S=stats(),WD=Wpn.def(),range=(heavy?3.2:2.6)+WD.reach,arc=spins(Wpn.cur()?Wpn.cur().t:'fists',P.act)?7:(heavy?1.9:2.3)*WD.arc,lk=P.lock&&validLock();let n=0,lockHit=false,weak=false;
  for(const t of targets()){const dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz)||1e-3;if(d-t.rad>range)continue;if(Math.abs(angD(P.r,Math.atan2(dx,dz)))>arc/2&&d>t.rad+.6)continue;n++;
    const m=raceMod();let dmg=(heavy?S.heavy:S.light)*WD.dmg*(heavy&&WD.heavy?WD.heavy:1)*(P.act==='l3'?1.25:1)*(.92+Math.random()*.16)*(m.conviction&&P.hp/S.hp>.7?m.conviction:1)*Gear.mul();const D=t.o;if(D.kind==='fever'&&D.diag>0){dmg*=1.35*(m.weak||1);weak=true}
    D.hit(dmg,heavy,P.x,P.z,true);if(lk&&lk===D)lockHit=true}
  P.hitSeq++;P.hits.push([P.hitSeq,heavy?1:0]);if(P.hits.length>8)P.hits.shift();
  if(n){G.hitstop=heavy?.1:.05;G.trauma=Math.min(1,G.trauma+(heavy?.3:.14));P.fp=Math.min(S.fp,P.fp+3*n);G.stats.hits++;save.ch1.hits=(save.ch1.hits|0)+1;
    Tut.inc(heavy?'heavy':'light');if(lockHit)Tut.inc('lock');if(weak){Tut.inc('diag');emit(P.x+Math.sin(P.r)*1.4,P.y+1.3,P.z+Math.cos(P.r)*1.4,{n:30,c:[.4,2.6,2.2],sp:5,up:1.5,life:1,size:.16,grav:1,spread:.3})}}}
function remoteSwing(a){// a remote Warden's swing reaches its strike frame: wobble the dummies near them on this screen
  const heavy=a.act==='hv',range=heavy?3.2:2.6,arc=heavy?1.9:2.3;for(const D of DUM){const dx=D.x-a.x,dz=D.z-a.z,d=Math.hypot(dx,dz)||1e-3;if(d-D.rad>range)continue;if(Math.abs(angD(a.r,Math.atan2(dx,dz)))>arc/2&&d>D.rad+.6)continue;D.hit(0,heavy,a.x,a.z,false)}}
function updatePlayer(dt){
  const S=stats();P.actT+=dt*(SWINGS[P.act]?aspd(Wpn.cur()?Wpn.cur().t:'fists',P.act):1);if(P.bufT>0)P.bufT-=dt;else P.buf=null;if(P.comboT>0)P.comboT-=dt;else P.combo=0;
  const D=PA[P.act];
  if(P.act==='down'){P.bleed-=dt;if(P.bleed<=0){P.act='idle';respawnPlayer(true)}P.sp=0;interact(dt);return}
  if(P.act==='dead'){P.sp=0;setPrompt('');return}
  if(P.act==='sit'){P.sp=0;if(moveVec().l>.2||input.atk||input.roll||input.use){input.atk=input.roll=input.use=0;startAct('wake')}P.y=H(P.x,P.z);return}
  P.stDelay-=dt;const mvl=moveVec().l,sprinting=!Horse.riding&&input.sprint&&P.act==='idle'&&mvl>.3&&P.st>0&&!P.blk;
  if(sprinting){P.st-=14*dt;P.stDelay=.5}else if(P.stDelay<=0&&(P.act==='idle'||P.act==='rest'||P.act==='hurt'||P.act==='wake'))P.st=Math.min(S.st,P.st+44*(raceMod().stRegen||1)*dt);
  if(raceMod().regen&&P.hp>0)P.hp=Math.min(S.hp,P.hp+raceMod().regen*dt);
  if(['l1','l2','l3','hv','roll'].includes(P.act))P.stDelay=.6;
  P.fp=Math.min(S.fp,P.fp+1.4*dt);P.hp=Math.min(S.hp,P.hp);P.chip=P.chip>P.hp?damp(P.chip,P.hp,2.2,dt):P.hp;
  if(Dlg.on){input.atk=input.hvy=0}
  if(input.atk){input.atk=0;tryAct('atk')}if(input.hvy){input.hvy=0;tryAct('hvy')}if(input.roll){input.roll=0;tryAct('roll')}if(input.tonic){input.tonic=0;tryAct('tonic')}if(input.diag){input.diag=0;tryAct('diag')}
  if(input.lock){input.lock=0;toggleLock()}
  if(D&&P.actT>=D.dur&&P.act!=='idle'){P.act='idle';P.actT=0;if(P.buf){const b=P.buf;P.buf=null;tryAct(b)}}
  if(P.act==='hurt'&&P.actT>PA.hurt.dur){P.act='idle';if(P.buf){const b=P.buf;P.buf=null;tryAct(b)}}
  if(P.act==='idle'&&P.buf){const b=P.buf;P.buf=null;tryAct(b)}
  const atk=P.act==='l1'||P.act==='l2'||P.act==='l3'||P.act==='hv';
  if(atk&&!P.hitDone&&P.actT>=PA[P.act].win){P.hitDone=true;playerHits(P.act==='hv')}
  if(P.act==='drink'&&!P.actDone&&P.actT>=PA.drink.at){P.actDone=true;P.tonic--;P.hp=Math.min(S.hp,P.hp+S.hp*.6*(raceMod().tonicHeal||1)*campTonicMul());Snd.heal();emit(P.x,P.y+1.4,P.z,{n:24,c:[3,1.3,.6],sp:1.2,up:2,life:1.2,size:.22,grav:2,spread:.6});Tut.inc('tonic')}
  if(P.act==='diag'&&!P.actDone&&P.actT>=PA.diag.at){P.actDone=true;Snd.diag();diagPulse.t=0;diagPulse.x=P.x;diagPulse.z=P.z;emit(P.x,P.y+2.2,P.z,{n:40,c:[3.2,1.5,.7],sp:7,up:.4,life:.8,size:.28,grav:0});diagnoseAt(P.x,P.z);P.diagSeq=(P.diagSeq||0)+1}
  // movement (the shield goes up or down first)
  Gear.tick(dt);
  const mv=moveVec();let tx=0,tz=0,face=null;const lock=P.lock&&validLock();
  if(P.act==='idle'||(P.act==='hurt'&&P.actT>.25)){const spd=(lock&&!sprinting?3.4:sprinting?6.8:4.3)*(raceMod().speed||1)*(1-ST.drowsy/250)*Gear.speed()*(Marsh.ride>=0?1.32:1)*Places.speed();tx=mv.x*spd;tz=mv.z*spd;if(lock)face=Math.atan2(lock.x-P.x,lock.z-P.z);else if(P.blk)face=camS.yaw+Math.PI;else if(mv.l>.1)face=Math.atan2(mv.x,mv.z)}
  else if(P.act==='roll'){const k=P.actT<.5?6.4:2;tx=Math.sin(P.rollDir)*k;tz=Math.cos(P.rollDir)*k}
  else if(atk&&PA[P.act]&&PA[P.act].win){const w=PA[P.act].win;if(P.actT<w*.6){const f=lock?Math.atan2(lock.x-P.x,lock.z-P.z):mv.l>.2?Math.atan2(mv.x,mv.z):null;if(f!=null)P.r=dampAng(P.r,f,14,dt)}if(P.actT>w-.1&&P.actT<w+.08){const k=P.act==='hv'?3.2:2.4;tx=Math.sin(P.r)*k;tz=Math.cos(P.r)*k}}
  else if(P.act==='draw'||P.act==='drawH'||P.act==='loose'){tx=mv.x*1.7;tz=mv.z*1.7;face=Gear.aimYaw()}
  else if(P.act==='drink'||P.act==='diag'||P.act==='quaff'){tx=mv.x*1.4;tz=mv.z*1.4}
  // on horseback the horse carries you whatever your arms are doing, and turns and speeds up like a horse
  if(Horse.riding&&P.act!=='hurt'){const d=Horse.drive(dt,mv);tx=d.tx;tz=d.tz;if(!lock)face=d.face}
  const acc=Horse.riding?3.6:P.act==='roll'?30:P.act==='hurt'?6:14;P.vx=damp(P.vx,tx,acc,dt);P.vz=damp(P.vz,tz,acc,dt);
  if(face!=null)P.r=dampAng(P.r,face,lock?12:11,dt);
  const wasX=P.x,wasZ=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;P.sp=Math.hypot(P.vx,P.vz)/4.3;
  if(P.act==='idle'&&P.sp>.3){P.stepT-=dt*P.sp;if(P.stepT<=0){P.stepT=.42;Snd.step()}}
  Giant.climb(wasX,wasZ,dt);collide(P,Horse.riding?.6:.36);
  for(const n of NPCS){if(n.hide)continue;const r=(n.id==='pip'?.28:.42)+.36,dx=P.x-n.x,dz=P.z-n.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-3){P.x=n.x+dx/d*r;P.z=n.z+dz/d*r}}
  const wr=Math.hypot(P.x,P.z);if(wr>150&&!NLH.on){P.x*=150/wr;P.z*=150/wr}
  P.y=H(P.x,P.z);
  interact(dt)}
function interact(dt){P.revT=0;let prompt='';const K=isTouch?'Use':'E';
  if(Dlg.on){if(input.use)Dlg.advance();input.use=0;setPrompt('');return}
  if(Horse.riding){setPrompt(`<kbd>${K}</kbd>Get off ${esc(Horse.mine?Horse.mine.rec.name:'')}`);if(input.use&&P.act!=='down'){input.use=0;Horse.dismount()}input.use=0;return}
  let downAlly=null;for(const[id,a]of remotes)if(a.act==='down'&&NLNet.same(a)&&Math.hypot(a.x-P.x,a.z-P.z)<2.2)downAlly={id,a};
  if(downAlly&&P.act!=='down'){prompt=`<kbd>${K}</kbd>Hold to revive ${esc(downAlly.a.name||'ally')}`;if(input.useHeld&&(P.act==='idle'||P.act==='rev')){P.act='rev';P.revTarget=downAlly.id;P.revHold=Math.min(2.4,(P.revHold||0)+dt);P.revT=P.revHold}else{P.revHold=0;if(P.act==='rev')P.act='idle'}}
  else{P.revHold=0;if(P.act==='rev')P.act='idle'}
  if(!downAlly&&P.act!=='down'){const gp=NLH.on?NL.prompt(K):nlGatePrompt(K);if(gp){if(input.use&&(P.act==='idle'||P.act==='hurt')){input.use=0;gp.fn()}input.use=0;setPrompt(gp.t);return}}
  if(!downAlly&&P.act!=='down'){let best=null,bd=2.6;for(const n of NPCS){if(n.hide||n.hush)continue;const d=Math.hypot(n.x-P.x,n.z-P.z);if(d<bd){bd=d;best=n}}
    if(best){prompt=`<kbd>${K}</kbd>Talk to ${esc(best.name)}`;if(input.use&&(P.act==='idle'||P.act==='hurt')){P.vx=P.vz=0;talkTo(best)}}
    else if(!NLH.on&&Math.hypot(P.x-LANTERN.x,P.z-LANTERN.z)<3.4){prompt=`<kbd>${K}</kbd>Rest at the Triage Lantern`;if(input.use&&P.act==='idle')openLantern()}}
  input.use=0;setPrompt(P.act==='rest'?'':prompt)}
function validLock(){const l=P.lock;if(!l)return null;const t=l.o;if(!t||t.dead||Math.hypot(t.x-P.x,t.z-P.z)>24){P.lock=null;$('reticle').classList.add('hidden');return null}return t}
function toggleLock(){if(P.lock){P.lock=null;$('reticle').classList.add('hidden');return}let best=null,bs=1e9;const v=new THREE.Vector3();
  for(const t of targets()){const d=Math.hypot(t.x-P.x,t.z-P.z);if(d>20)continue;v.set(t.x,H(t.x,t.z)+t.y,t.z).project(camera);if(v.z>1)continue;const s=Math.hypot(v.x,v.y)*8+d*.15;if(s<bs){bs=s;best=t}}
  if(best){P.lock=best;$('reticle').classList.remove('hidden')}else callout('Nothing to lock on to')}

/* ===================== lantern & levels ===================== */
const ATTRS=[{k:'vit',n:'Vitality',d:'Maximum health'},{k:'end',n:'Endurance',d:'Stamina for strikes and rolls'},{k:'ins',n:'Insight',d:'Focus for Diagnose'},{k:'pre',n:'Precision',d:'Damage of every strike'}];
function openLantern(){const S=stats();P.hp=S.hp;P.fp=S.fp;P.st=S.st;P.tonic=maxTonic();P.sw=false;P.act='rest';P.actT=0;P.lock=null;$('reticle').classList.add('hidden');Snd.bell();
  P.r=face(P.x,P.z,LANTERN.x,LANTERN.z);emit(LANTERN.x,H(LANTERN.x,LANTERN.z)+3.2,LANTERN.z,{n:40,c:[3,1.4,.6],sp:2,up:2,life:1.4,size:.28,grav:1});
  renderLantern();show('lanternWrap',true);releasePointer();G.paused=Net.mode==='solo';Tut.inc('rest')}
function closeLantern(){show('lanternWrap',false);if(P.act==='rest'){P.act='idle';P.actT=0}G.paused=false}
function renderLantern(){$('lvlN').textContent=save.level;$('lanRem').textContent=`${save.xp|0} / ${xpNeed(save.level+(save.pts|0))}`;
  $('attrList').innerHTML=ATTRS.map(a=>`<div class="attr"><div><b>${a.n}</b><small>${a.d}</small></div><span>${10+save.attrs[a.k]}</span></div>`).join('');show('lanGrow',(save.pts|0)>0)}
/* ---------- XP and the level-up screen ----------
   XP comes from fights, rescues, the fallen buried and villages saved. Each time it fills, a screen asks which
   attribute to raise. Unchosen levels wait (the screen comes back when nothing else is open). */
function gainXP(n,x,y,z){n=Math.round(n);if(!(n>0))return;save.xp=(save.xp|0)+n;if(x!=null)popNum(x,y,z,'+'+n+' XP','');
  while(save.level+(save.pts|0)<LVL_MAX&&save.xp>=xpNeed(save.level+(save.pts|0))){save.xp-=xpNeed(save.level+(save.pts|0));save.pts=(save.pts|0)+1}persist()}
function openLevelUp(){if(!((save.pts|0)>0))return;G.lvlOpen=true;renderLevelUp();show('lvlWrap',true);releasePointer();if(Net.mode==='solo')G.paused=true;Snd.bell()}
function renderLevelUp(){$('luN').textContent=save.level+1;$('luMore').textContent=save.pts>1?`${save.pts} levels to choose`:'';
  $('luList').innerHTML=ATTRS.map(a=>`<button class="luB" data-a="${a.k}"><b>${a.n}</b><small>${a.d}</small><span>${10+save.attrs[a.k]} → ${11+save.attrs[a.k]}</span></button>`).join('')}
$('luList').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!((save.pts|0)>0))return;save.attrs[b.dataset.a]++;save.level++;save.pts--;persist();
  const S=stats();P.hp=S.hp;P.fp=S.fp;P.st=S.st;Snd.cure();emit(P.x,P.y+1,P.z,{n:30,c:[3,2,.8],sp:2.5,up:2,life:1,size:.16,grav:1});
  if(save.pts>0)renderLevelUp();else{show('lvlWrap',false);G.lvlOpen=false;if(Net.mode==='solo'&&!anyPanel())G.paused=false;canvas.focus()}if(!$('lanternWrap').classList.contains('hidden'))renderLantern()});
