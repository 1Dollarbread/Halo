

/* ===================== THE LONG NIGHT, AS EACH WARDEN TELLS IT =====================
   One battle, five tellings. All five Wardens stood between G.P.T. and the spire, and they fell in the same order in
   everybody's story: the bow, the quick one, the bell, Oda, and last the shield. Whoever is talking is seen plainly.
   The other four are only shadows with a lantern each, so no story gives away another. A telling is a list of short
   shots; the bodies, the soldiers, the stones and the spire are shared, so the next Warden needs only a new list.
   The music is five notes, one for each of them. When one falls, their note stops. */
const FELL=['bow','quick','bell','oda','shield'];
const Night={on:false,dawn:false,i:0,t:0,S:{},alive:{},note:{oda:146.8,shield:174.6,bell:220,quick:261.6,bow:329.6},
  // ---------- the shared pieces ----------
  build(){if(this.g){this.hideAll();return}const g=this.g=new THREE.Group();g.position.set(WARD.x,3,WARD.z);scene.add(g);
    // the other four are really there, in their own clothes, but the light never reaches their faces: a hard shadow
    // falls across each of them from the hips up, the colour is washed out, and only fire picks out an edge
    const cache=new Map(),shd=(m,U)=>{const c=m.clone();c.onBeforeCompile=(q,rn)=>{if(m.onBeforeCompile)m.onBeforeCompile(q,rn);Object.assign(q.uniforms,U);const lit=q.fragmentShader.includes('vViewPosition');q.vertexShader='varying vec3 vShW;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvShW=(modelMatrix*vec4(transformed,1.)).xyz;');
      q.fragmentShader='varying vec3 vShW;uniform vec4 uSh;uniform vec3 uShD;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`{vec3 o=vShW-uSh.xyz;float a=dot(o,uShD)*.34+sin(o.y*5.+o.x*3.)*.035;float lg=smoothstep(.47,.37,o.y/uSh.w+a);float l=dot(outgoingLight,vec3(.3,.59,.11));vec3 k=mix(vec3(l)*vec3(1.,.93,.9),outgoingLight,.45);outgoingLight=k*mix(.075,.85,lg);${lit?'float e=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.5);outgoingLight+=vec3(.95,.4,.14)*e*.3;':''}}\n#include <opaque_fragment>`)};c.customProgramCacheKey=()=>'odash'+m.uuid;return c};
    const cover=(o,U)=>o.traverse(m=>{if(m.isMesh&&m.material!==M.flame){m.material=shd(m.material,U)}if(m.isSprite)m.visible=false}),P0=(L)=>propMesh(L);
    const pill=(look,sc)=>{const r=buildPill(Object.assign({race:0,eyew:'none',scale:sc},look));r.U={uSh:{value:new THREE.Vector4(0,0,0,1.65*sc)},uShD:{value:new THREE.Vector3(.7,0,.3)}};const l=makeLantern();l.g.position.set(.34,.74,.12);l.g.scale.setScalar(1.15);r.inner.add(l.g);r.lan=l.g;r.lit=1;scene.add(r.root);return r};
    const S=this.S;S.bow=pill({top:'#58704f',bot:'#4a3d30',head:'hood',extra:'cape'},1.02);S.quick=pill({top:'#a0603a',bot:'#4f3a30',head:'bandana',extra:'scarf'},.98);S.bell=pill({top:'#6d6a86',bot:'#3f3c4a',head:'bun',extra:'cape'},.86);S.shield=pill({top:'#5f7588',bot:'#474c54',head:'ironhelm'},1.34);
    {const b=P0([part(new THREE.TorusGeometry(.62,.028,5,14,2.3),'#7a6248',{r:[0,Math.PI/2,0],p:[0,0,-.42]}),part(cyl(.008,.008,1.12,4),'#7a6248',{p:[0,0,-.18]})]);b.rotation.x=0;b.children;S.bow.L.hand.add(S.bow.w=b);b.geometry.rotateX(0)}
    S.quick.R.hand.add(P0([part(box(.05,.02,.8),'#7a6248',{p:[0,0,.45]})]));S.quick.L.hand.add(P0([part(box(.05,.02,.62),'#7a6248',{p:[0,0,.36]})]));
    S.bell.R.hand.add(S.bell.w=P0([part(cyl(.025,.025,1.9,5),'#7a6248',{p:[0,.35,.05]}),part(cone(.16,.26,8),'#7a6248',{p:[0,1.2,.05]}),part(ico(.05,1),'#7a6248',{p:[0,1.05,.05]})]));
    S.shield.inner.add(S.shield.w=P0([part(cbox4(1.02,1.42,.09),'#7a6248',{}),part(ico(.17,1),'#7a6248',{p:[0,.05,.08],s:[1,1,.5]}),part(box(.08,1.3,.05),'#7a6248',{p:[0,0,.06]})]));S.shield.w.position.set(0,.78,.62);
    for(const k in S)cover(S[k].root,S[k].U);Siege.build();
    // the great bell over the gate
    this.bellG=new THREE.Group();this.bellG.position.set(0,10.6,1.6);this.bellG.add(propMesh([part(cyl(.5,1.15,1.5,10),'#6d5630',{p:[0,-1.5,0]}),part(cyl(1.15,1.3,.3,10),'#7d6438',{p:[0,-2.35,0]}),part(ico(.22,1),'#3a3024',{p:[0,-2.6,0]}),part(cyl(.05,.05,.9,5),'#3a2c1e',{p:[0,-.4,0]})]));g.add(this.bellG);
    // three arrows, the ring of plague, the stones that come down, the hollows they leave
    this.arrows=[0,1,2].map(()=>{const m=P0([part(cyl(.02,.02,1.1,4),'#6a543c',{r:[Math.PI/2,0,0]}),part(cone(.05,.14,4),'#6a543c',{p:[0,0,.6],r:[Math.PI/2,0,0]})]);m.scale.setScalar(1.5);g.add(m);return m});
    this.ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:new THREE.Color(.25,.95,.5),transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));this.ring.rotation.x=-Math.PI/2;g.add(this.ring);
    {const wg=new THREE.CylinderGeometry(1,1,1,48,1,true),y=wg.attributes.position,c=[];for(let i=0;i<y.count;i++){const v=y.getY(i)>0?0:1;c.push(.12*v,.5*v,.26*v)}wg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const wm=this.ring.material.clone();wm.color.set('#fff');wm.vertexColors=true;this.wave=new THREE.Mesh(wg,wm);g.add(this.wave)}
    this.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(.8,1.5,1.05),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));g.add(this.glow);this.gl=new THREE.PointLight(new THREE.Color(.6,1,.75),0,30,1.5);g.add(this.gl);
    const Rn=mulberry(41),cs=['#5b554d','#6d665c','#4c4740'];this.stones=[];for(let i=0;i<30;i++){const big=i<8,q=big?.7+Rn()*.55:.25+Rn()*.45,a=Rn()*TAU,d=Math.sqrt(Rn())*2.5,m=propMesh([part(big&&i%2?box(q*1.7,q*1.1,q*1.3):dod(q),cs[i%3],{j:.12,v:.08,seed:i})]);m.castShadow=true;g.add(m);this.stones.push({m,x:5.4+Math.sin(a)*d,z:2.6+Math.cos(a)*d*.8,y:Math.max(.2,(big?.5:.3)+(2.5-d)*.42*Rn()),t:.28+Rn()*.85,h:9+Rn()*5,r:[Rn()*6,Rn()*6,Rn()*6],w:(Rn()-.5)*7})}
    // through the gap: rough dark stone round the eye, carried with the camera
    this.lens=new THREE.Group();{const bm=new THREE.MeshBasicMaterial({color:'#060507',fog:false});for(let i=0;i<13;i++){const a=i/13*TAU,m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),bm);m.position.set(Math.cos(a)*(.60+Rn()*.05),Math.sin(a)*(.36+Rn()*.05),-.72);m.scale.set(.27+Rn()*.09,.19+Rn()*.07,.12);m.rotation.set(Rn()*3,Rn()*3,Rn()*3);this.lens.add(m)}this.lens.position.z=0;scene.add(this.lens)}
    // the slab the physician lifts away, and in the grey morning: hollows, a cart, a blanket
    this.slab=propMesh([part(box(3.6,.5,2.6),'#57524b',{j:.12,v:.06}),part(dod(.7),'#635c53',{p:[1.1,.4,.3],j:.15}),part(dod(.55),'#4c4740',{p:[-1,.35,-.5],j:.15})]);g.add(this.slab);
    this.after=new THREE.Group();{const L=[];for(const[x,z,q]of[[-8.6,6.4,1.15],[-5.6,11.2,1.05],[1.7,8.2,.95],[9.2,8.2,1.35]]){for(let i=0;i<13;i++){const a=i/13*TAU,s=(.32+Rn()*.38)*q;L.push(part(i%3?dod(s):box(s*1.8,s,s*1.2),cs[i%3],{p:[x+Math.sin(a)*(1.35+Rn()*.35)*q,s*.45,z+Math.cos(a)*(1.1+Rn()*.3)*q],r:[Rn()*3,a,Rn()*.6],j:.06,v:.08}))}L.push(part(cyl(1.15*q,1.0*q,.04,10),'#141216',{p:[x,.05,z]}),part(cone(.09,.1,6),'#4a3c25',{p:[x+.5,.34,z+.4]}),part(cyl(.08,.07,.2,6),'#2b2521',{p:[x+.5,.18,z+.4]}))}
      this.after.add(propMesh(L));const c=this.cart=new THREE.Group();c.add(propMesh([part(box(1.5,.12,2.9),'#5a4030',{p:[0,.72,0]}),...[-1,1].map(s=>part(box(.08,.36,2.9),'#4b3524',{p:[s*.74,.92,0]})),...[-1,1].map(s=>part(cyl(.06,.06,1.9,5),'#4b3524',{p:[s*.5,.8,2.2],r:[Math.PI/2,0,0]})),...[-1,1].map(s=>part(new THREE.TorusGeometry(.58,.07,5,14),'#3f2d20',{p:[s*.88,.6,-.3],r:[0,Math.PI/2,0]})),...[-1,1].map(s=>part(cyl(.1,.1,.2,6),'#2f2e30',{p:[s*.88,.6,-.3],r:[0,0,Math.PI/2]}))]),(()=>{const m=propMesh([part(ico(1,2),'#6f6a62',{p:[0,1.02,-.15],s:[.66,.42,1.15],j:.04}),part(ico(.36,1),'#8d3a34',{p:[0,1.16,.98],s:[1,.8,.9]}),part(lathe2(),'#d9ccb0',{p:[0,1.1,1.0]})]);return m})());this.after.add(c)}g.add(this.after);
    // the physician's round glasses and one small light
    {const r=Cut.a.doc,L=[];for(const q of[-1,1])L.push(part(new THREE.TorusGeometry(.06,.014,5,12),'#8a7a52',{p:[q*.09,.02,.275],r:[0,q*.3,0]}),part(cyl(.055,.055,.015,10),'#5f7f86',{p:[q*.09,.02,.272],r:[Math.PI/2,0,-q*.3]}));r.face.add(propMesh(L));const l=makeLantern();r.R.hand.add(l.g)}
    if(this.more)this.more(pill,cover);const m0=Snd.music.bind(Snd);Snd.music=m=>m0(this.on||this.quiet?null:m);this.hideAll()},
  hideAll(){for(const k in this.S)this.S[k].root.visible=false;for(const o of[...this.arrows,this.ring,this.wave,this.glow,this.slab,this.after,this.lens,this.bellG])o.visible=false;for(const s of this.stones)s.m.visible=false;this.gl.intensity=0;const a=Cut.a;if(a.doc)a.doc.root.visible=false;if(a.drop)a.drop.visible=false;if(Fight.front)for(const q of Fight.front)q.f.rig.root.visible=false;Fight.split.visible=false;Fight.ham.visible=false;a.oda.root.visible=false;a.gpt.rig.root.visible=false;},
  start(L){Siege.show(true);this.on=true;this.dawn=false;this.quiet=false;this.L=L;this.i=-1;this.tot=0;this.bt=.6;this.bn=0;for(const k of FELL)this.alive[k]=true;Fight.build();Fight.soft=true;Fight.fk=1;Fight.stop=0;Fight.th.length=0;Fight.show(true);const a=Cut.a;a.ham.visible=false;a.oda.L.sh.visible=a.oda.R.sh.visible=false;a.oda.R.sh.visible=false;this.lampK=1;this.green=0;this.next()},
  close(){if(!this.g)return;this.on=false;this.dawn=false;this.quiet=false;Fight.soft=false;Fight.fk=1;this.hideAll();Siege.show(false);Cut.a.oda.L.sh.visible=true;$('odaBlack').style.opacity=0},
  next(){this.i++;const s=this.L[this.i];if(!s)return true;this.hideAll();this.t=0;this.ev=0;Fight.th.length=0;Fight.tv=0;this.army();Fight.door.visible=!!s.door;if(s.go)s.go.call(this);if(s.say!==undefined)this.say(s.say);return false},
  say(t){const c=$('introCard');c.classList.remove('on');if(t)setTimeout(()=>{if(this.on&&!Cut.ending){$('introKick').textContent='';$('introText').textContent='\u201c'+t+'\u201d';c.classList.add('on')}},180)},
  fall(k){this.alive[k]=false},
  // the soldiers: in rows behind him, or closing in a ring
  army(z=34,x=0){Cut.a.yes.forEach((f,i)=>{const row=i/7|0;f.x=WARD.x+x+(i%7-3)*2.9+row*1.2;f.z=WARD.z+z+row*3;f.r=Math.PI;f.nsp=0;f.rig.root.visible=true})},
  noArmy(){for(const f of Cut.a.yes)f.rig.root.visible=false},
  // a shadow's body: where, which way, how it leans, and its arms
  sh(k,x,z,ry,dt,q={}){const r=this.S[k];r.root.visible=true;r.U.uSh.value.set(WARD.x+x,3+(q.y||0),WARD.z+z,r.U.uSh.value.w);r.root.position.set(WARD.x+x,3+(q.y||0),WARD.z+z);r.root.rotation.set(0,ry,0);posePlayer(r,{a:q.a||'idle',t:q.t||0,sp:q.sp||0},dt,time);if(!q.a){if(q.L){sr(r.L.sh,q.L[0],q.L[1]||0,q.L[2]||0);sr(r.L.el,q.L[3]||0,0,0)}if(q.R){sr(r.R.sh,q.R[0],q.R[1]||0,q.R[2]||0);sr(r.R.el,q.R[3]||0,0,0)}r._rx+=q.lean||0;r._rz+=q.roll||0;r._sq+=q.sq||0;sr(r.neck,q.nod||0,q.turn||0,0);bodyApply(r);pillSync(r,dt,time)}
    if(k==='shield')r.w.position.set(q.sx||0,q.sy===undefined?.78:q.sy,q.sz===undefined?.62:q.sz),r.w.rotation.set(q.sr||0,0,0);
    const v=q.lit===undefined?(this.alive[k]?1:0):q.lit;r.lan.visible=true;r.lan.traverse(o=>{if(o.isSprite){o.visible=v>.02;o.material.opacity=.95*v*(.9+Math.sin(time*9+r.seed)*.1);o.scale.setScalar(.95*(this.lk||1))}else if(o.isMesh&&o.material===M.flame)o.visible=v>.3})},
  // the row they stood in at the start
  row(dt,z=0,sp=0,q={}){this.sh('bow',-4.6,5.6+z,.06,dt,{sp,L:[-.5,0,.25,-.5],R:[-.1,0,-.2,-.6]});this.sh('bell',-2.35,6.2+z,.03,dt,{sp,R:[-.55,0,-.2,-.5],L:[-.1,0,.2,-.3]});this.sh('quick',2.4,6.3+z*1.12,-.03,dt,{sp,lean:.1,L:[.2,0,.35,-.4],R:[.2,0,-.35,-.4]});this.sh('shield',4.9,5.8+z*.94,-.05,dt,{sp,L:[-1,0,.1,-.4],R:[-1,0,-.1,-.4]})},
  him(z,dt,q={}){const G=[z,q.y||0,q.lean||.03,q.tw||0,-.35,-.2,-.5,-.1,.3,-.4,q.nod===undefined?.12:q.nod,q.turn||0,q.jaw||0];if(q.R)G.splice(4,3,...q.R);if(q.L)G.splice(7,3,...q.L);Fight.him(G,dt,q)},
  dawnLight(){this.dawn=true;SKY.fog.setRGB(.36,.38,.42);SKY.hor.setRGB(.55,.5,.48);SKY.zen.setRGB(.2,.24,.33);scene.fog.color.copy(SKY.fog);scene.fog.density=.0052;W_.sun.color.setRGB(.9,.85,.82);W_.sun.intensity=2.3;W_.hemi.color.setRGB(1.0,1.06,1.2);W_.hemi.groundColor.setRGB(.5,.46,.42);W_.skyU.uNight.value=0;Fight.fk=0},
  // ---------- running a telling ----------
  update(dt){const s=this.L[this.i];if(!s)return true;let k=1;if(Fight.stop>0){Fight.stop-=dt;k=.03}this.t+=dt*k;this.tot+=dt;const t=this.t;
    if(s.ev)while(this.ev<s.ev.length&&t>=s.ev[this.ev][0]){s.ev[this.ev][1].call(this);this.ev++}
    this.frame(s,Math.min(t,s.d),dt*k);if(Fight.ham.visible)Fight.streak(Math.max(dt*k,1e-3),.16);Fight.tick(dt*Math.max(k,.15));
    let b=0;if(s.fi)b=Math.max(b,1-t/s.fi);if(s.fo)b=Math.max(b,1-(s.d-t)/s.fo);if(s.black)b=Math.max(b,s.black(t));$('odaBlack').style.opacity=clamp(b,0,1);
    // the five notes, going round; a silence where somebody was
    this.bt-=dt;if(this.bt<=0&&!s.still){const o=['oda','shield','bell','quick','bow'],n=o[this.bn%5];this.bt+=.4;if(this.bt<-.4)this.bt=.4;if(this.alive[n]){Snd.pluck(this.note[n],0,.085);if(this.bn%10===0||n==='oda')Snd.swell(this.note[n]/2,0,2.4,.03)}if(this.bn%5===0)Snd.tone('sine',62,40,.34,.2,.3);this.bn++}
    // the next shot is posed straight away, so no frame is ever drawn with nobody in it
    if(t>=s.d){if(this.next())return true;const q=this.L[this.i];this.frame(q,0,1e-3);$('odaBlack').style.opacity=clamp(Math.max(q.fi?1:0,q.black?q.black(0):0),0,1)}return false},
  frame(s,t,dt){const k=clamp(t/s.d,0,1);s.tick.call(this,t,dt,k);
    Siege.update(dt,this.dawn,this.green,this.lampK);
    if(s.cam){const[p,l,f]=s.cam.call(this,k,t),h=s.hand===undefined?1:s.hand;camera.position.copy(Fight.w(p[0]+Math.sin(t*1.9+this.i)*.05*h,p[1]+Math.sin(t*2.7+this.i*2)*.035*h,p[2]));_cl.copy(Fight.w(l[0]+Math.sin(t*2.3+this.i)*.05*h,l[1]+Math.sin(t*3.1)*.03*h,l[2]));if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}}
    if(this.lens.visible){camera.lookAt(_cl);this.lens.position.copy(camera.position);this.lens.quaternion.copy(camera.quaternion)}},
  // any moment of any telling, on its own: which shot, how far in
  at(L,i,t){if(this.L!==L||!this.on){Cut.a.oda.L.sh.visible=false;this.start(L)}if(this.i!==i){this.dawn=false;this.i=i-1;this.next()}for(let j=0;j<4;j++)this.frame(this.L[i],t,1/60);for(const f of Cut.a.yes){f.y=3;f.sp=0;f.pose(1/60,time);f.bar.style.display='none'}const s=this.L[i];let b=0;if(s.fi)b=1-t/s.fi;if(s.fo)b=Math.max(b,1-(s.d-t)/s.fo);if(s.black)b=Math.max(b,s.black(t));$('odaBlack').style.opacity=clamp(b,0,1);camera.lookAt(_cl)}};
const cbox4=(x,y,z)=>{const g=new THREE.CylinderGeometry(.62,.5,1,6);g.rotateX(Math.PI/2);g.scale(x/1.1,y/1.1,z);return g},lathe2=()=>new THREE.TorusGeometry(.3,.045,5,10);

/* ---------- Oda's telling ---------- */
const HREST=[.1,.84,.42,2.15,.35,0],HLOW=[-.3,.72,.12,1.85,-2.5,0];
Night.ODA=[
  // five small lights in a gate
  {d:5.4,fi:.9,say:'There were five of us between him and the spire.',cam:k=>{const u=easeIO(clamp((k-.12)/.6,0,1));return[[-6.4+k*2,3.4-u*1.2,32-k*10.5],[lerp(-5,-.7,u),lerp(23,1.7,u),0],58-u*16]},
    go(){this.army(25,6)},tick(t,dt){this.lk=2.3;this.row(dt);this.lk=1;Fight.her([0,7,0,0,.04,0,.02],HREST,dt);this.him(23-t*.55,dt,{x:6.4,sp:.4});this.army(26-t*.5,7);for(const f of Cut.a.yes)f.nsp=.35}},
  // the row, from the side: she is the only one you can see
  {d:2.8,say:'I stood in front. I always stood in front.',cam:k=>[[-3.6+k*1.5,1.25,10.9-k*.3],[.5+k*.2,1.55,6.6],42],
    tick(t,dt){this.row(dt);Fight.her([0,7.5,0,-.12,.06,0,.03+Math.sin(t*3.4)*.018],HREST,dt,{look:.05})}},
  // what was coming
  {d:3.0,say:'And that was everybody he had.',hand:.5,cam:k=>[[7.5-k*1.5,14.5+k*2.4,4.5],[-1.2,-.5,38],60],ev:[[.2,()=>Snd.tone('sine',52,46,1.6,.2,.6)],[1.4,()=>Snd.tone('sine',52,46,1.6,.2,.6)]],
    go(){this.army(26)},tick(t,dt){this.row(dt);Fight.her([0,7,0,0,.04,0,.02],HREST,dt);this.him(24-t*.5,dt,{sp:.4});this.army(27-t*.5);for(const f of Cut.a.yes)f.nsp=.35}},
  // and then nobody waited
  {d:1.8,say:'',cam:(k,t)=>[[3.7,.75,14.4+t*4.9],[-.5,1.7,8.2+t*4.9],48],ev:[[.05,()=>Snd.whoosh()]],
    tick(t,dt){const z=t*4.9;this.row(dt,z,1.15);Fight.her([0,7.6+z,0,0,.24,0,0],HLOW,dt,{sp:1.15})}},
  {d:1.5,cam:k=>[[-6.2,1.45,9.0+k*.5],[.6,1.75,13.4],50],ev:[[.32,()=>{Snd.swing(true)}],[.5,()=>{Fight.hit(1,1.5,15.2,.5);Snd.straw(true,1)}]],
    tick(t,dt){const F=.96+t*.62;Fight.body(F,dt);this.sh('quick',-5+t*7.5,16.8-t*.6,1.4,dt,{sp:1.4,lean:.25,L:[-1.2,0,.6,-.2],R:[-.4,0,-.9,-.2]});this.sh('shield',5.2,13.2+t*.8,.1,dt,{sp:.6,lean:.2,sz:.62+Math.max(0,Math.sin(t*5))*.35,L:[-1.2,0,.1,-.3],R:[-1.2,0,-.1,-.3]})}},
  // the staff comes down, and the shield gets under it with her
  {d:2.8,say:'He hits like a house falling over.',cam:k=>[[-5.4+k*.4,1.0,20.0-k*.3],[.45,2.15,17.0],47],ev:[[.95,()=>{Fight.hit(0,3,17.4,.75);Fight.throwChips(0,17,16,4);Fight.dust(0,17,16,5);Weight.crack(WARD.x,3,WARD.z+16.6,0)}],[1.7,()=>Snd.clang(.6)],[1.9,()=>Snd.creak()]],
    tick(t,dt){const F=t<.95?2.6+t*.79:Math.min(4.5,3.35+(t-.95)*.62);Fight.body(F,dt);const k=easeIO(clamp((t-1.15)/.55,0,1));this.sh('shield',lerp(5,.75,k),lerp(14.4,18.25,k),lerp(-1,-.1,k),dt,{sp:k<1?1.1:0,lean:.12*k,sq:.14*k,sy:lerp(.78,1.5,k),sz:lerp(.62,.34,k),sr:-.95*k,L:[-2.3*k-.4,0,.2,-.2],R:[-2.3*k-.4,0,-.2,-.2]})}},
  // for about a minute
  {d:2.1,door:true,say:'For about a minute I thought we had him.',cam:k=>[[-8.4,1.5,16.2+k*1.4],[.4,3.0,20.2+k*1.2],50],ev:[[.18,()=>Snd.swing(true)],[.33,()=>{Fight.hit(0,2.7,21,.6);Fight.dust(0,20.8,6,3)}],[.62,()=>Snd.swing(true)],[.84,()=>Fight.hit(0,3.4,21.4,.7)],[1.15,()=>Snd.clang(.3)],[1.4,()=>Snd.clang(.3)]],
    tick(t,dt){const F=5.07+t*.98;Fight.body(F,dt);const gz=Fight.g.z;[[.9,3.4,.4],[1.15,4.3,-.35],[1.4,3.8,.1]].forEach(([h,y,x],i)=>{const m=this.arrows[i],u=(t-h+.45)/.45;m.visible=u>0;if(u<=0)return;const e=Math.min(1,u);m.position.set(lerp(-7,x,e),lerp(2.2,y,e)+Math.sin(e*Math.PI)*.5,lerp(9.5,gz-1.15,e));m.rotation.set(-.12,.55,0)})}},
  {d:1.75,door:true,say:'',cam(k,t){return[[-7.8,.7,26.4],[lerp(Fight.o.x,0,.4)+.4,Fight.o.y+1.7,lerp(Fight.o.z,Fight.g.z,.38)],52]},ev:[[.42,()=>Snd.whoosh()]],
    tick(t,dt){Fight.body(8.02+(t<1.1?t*.7:.77+(t-1.1)*.4),dt)}},
  {d:1.15,cam:k=>[[-8.6,1.5,23.6+k*.2],[0,2.7,26.6],48],ev:[[.0,()=>{Fight.hit(0,3.7,26.9,.95,[1.6,2.4,1.5]);Fight.dust(0,27,14,5)}],[.6,()=>{Snd.slam();Fight.dust(-.5,25.6,10,3)}]],
    tick(t,dt){Fight.body(9.05+t*.72,dt);this.sh('quick',4.4,22.8,-.6,dt,{L:[-.3,0,.4,-.3],R:[-.3,0,-.4,-.3]})}},
  // the split closes
  {d:2.7,say:'Then it closed up again. And he smiled at me.',cam:(k,t)=>{const u=easeIO(clamp((t-.9)/1.3,0,1));return[[-1.8+u*.4,2.4+u*.4,22.7+u*.3],[0,2.9+u*1.9,27.6],33]},ev:[[.35,()=>{for(let i=0;i<7;i++)Snd.tone('triangle',460-i*22,450-i*22,.12,.035,.6,i*.1)}]],
    tick(t,dt){Fight.body(10.0+t*.62,dt);Fight.ham.visible=false;Cut.a.oda.root.visible=false}},
  // ---------- one by one ----------
  {d:2.5,fi:.15,say:'The bow went quiet first.',cam:k=>[[.55,1.95,5.6+k*.25],[-3.5,1.35,12.2],43],ev:[[.35,()=>Snd.tone('triangle',190,120,.18,.12,.3)],[.95,()=>{Snd.tone('sine',980,960,1.4,.03,.9)}],[1.45,function(){this.fall('bow')}]],
    go(){this.army(30,-4)},tick(t,dt){const b=clamp((t-.85)/.5,0,1),d=easeIO(clamp((t-1.35)/.6,0,1)),w=t<.35?1:t<.55?0:t<.85?(t-.55)/.3:1;this.sh('bow',-5.4,12,.95,dt,{y:-.06*d,lean:d*.42,sq:d*.3,nod:d*.4,lit:this.alive.bow?1-b*.3:Math.max(0,1-(t-1.45)*5),L:d>.1?[-2.2,0,.5,-1.6]:[-1.55,0,.1,0],R:d>.1?[-2.2,0,-.5,-1.6]:[-1.5,-.3-w*.3,-.35,-.9*w]});this.S.bow.w.visible=d<.3;
      Fight.her([-.75,9.5,0,lerp(.3,-.75,easeIO(clamp((t-1.2)/.6,0,1))),.1,0,.03],HREST,dt,{look:-.25});const L=b*(1-d*.75);this.glow.visible=true;this.glow.position.set(2.5,4.2,21);this.glow.scale.setScalar(5+b*13);this.glow.material.opacity=L*.75;this.gl.position.set(-1.5,2.8,15.4);this.gl.intensity=L*70}},
  {d:2.3,fi:.12,say:'Then the quick one. Nobody outruns that.',cam:k=>[[3.4,.7,6.4],[1.9+k*2.2,1.25,16],48],ev:[[.05,()=>Snd.noise(1.2,200,900,1.2,.16,'bandpass',.4)],[1.28,function(){this.fall('quick');Snd.tone('sine',120,48,.5,.22,.4)}]],
    go(){this.army(31,-3)},tick(t,dt){const u=Math.min(t,1.28),x=-1.2+u*5.1,z=17.4-u*4,d=clamp((t-1.28)/.38,0,1),sl=easeOut(clamp((t-1.28)/.7,0,1))*1.4;if(d<1)this.sh('quick',x+sl*.8,z-sl*.6,2.2,dt,{y:Math.sin(d*Math.PI)*.35,sp:t<1.28?1.6:0,lean:.3+d*1.05,roll:d*.4,L:[1.1,0,.7,0],R:[1.1,0,-.7,0]});else this.sh('quick',x+sl*.8,z-sl*.6,2.2+Math.PI,dt,{a:'dead',t:2});
      {const R=2+Math.min(t,2.2)*7.1,o=clamp(2.2-t,0,1);this.ring.visible=this.wave.visible=true;this.ring.position.set(0,.12,22);this.ring.scale.setScalar(R);this.ring.material.opacity=.6*o;this.wave.position.set(0,.8,22);this.wave.scale.set(R,1.6,R);this.wave.material.opacity=.75*o}this.him(23,dt,{L:[-1.7,.5,-.3]})}},
  {d:2.5,fi:.12,say:'Then the bell stopped.',cam:k=>[[-5.2,.9,15.4-k*.5],[-1.5,3.7-k*1.5,3.4],50],ev:[[.05,()=>{Snd.tone('sine',196,194,1.1,.16,.9);Snd.tone('sine',392,390,.7,.05,.9)}],[1.35,function(){this.fall('bell')}]],
    go(){this.noArmy()},tick(t,dt){this.bellG.visible=true;this.bellG.rotation.x=0;this.bellG.rotation.z=t<.95?Math.cos(t*5.2)*.5:Math.cos(.95*5.2)*.5*Math.exp(-(t-.95)*9);const d=easeIO(clamp((t-1.3)/.75,0,1));this.sh('bell',-2.7,7.7,Math.PI-.15,dt,{nod:-.5+d*1.0,lean:-.08+d*.35,sq:d*.32,L:[-.3-d*1.2,0,.25,-.4-d*.8],R:[-.5,0,-.25,-.5]});this.S.bell.w.rotation.x=d*1.1}},
  // two left
  {d:2.8,fi:.12,say:'So it was the two of us. And I was tired.',cam:k=>[[-4.5+k*.9,1.15,14.6+k*.3],[.15,1.4,9.6],40],ev:[[.3,()=>Snd.noise(.5,500,240,.8,.06,'bandpass',.1)],[1.7,()=>Snd.noise(.5,500,240,.8,.06,'bandpass',.1)]],
    tick(t,dt){const b=Math.sin(t*4.3);Fight.her([-.72,10.1,0,-.45,.2+b*.02,.05,.09+b*.035],[.16,.72,.42,2.2,.4,0],dt,{look:-.2});this.sh('shield',1.25,9.7,2.0,dt,{lean:.1,sq:.04-b*.02,L:[-1.1,0,.1,-.4],R:[-1.1,0,-.1,-.4]});
      const r=7.4-t*.45;Cut.a.yes.forEach((f,i)=>{const a=-.45+Math.PI*.12+i/13*(TAU-1.55);f.x=WARD.x+Math.sin(a+.35)*r*(1+(i%3)*.09);f.z=WARD.z+9.7+Math.cos(a+.35)*r*(1+(i%3)*.09);f.r=a+.35+Math.PI;f.nsp=.25})}},
  // everything she has
  {d:2.62,say:'So I gave him all of it.',still:true,cam:k=>[[-8.2+k*.9,1.3,6.2+k*.6],[.4,2.75,10.2],50],black:t=>t>2.42?1:0,ev:[[.2,()=>Snd.tone('sine',46,92,1.4,.2,.4)],[1.52,()=>Snd.swing(true)],[1.72,()=>{Snd.thud?.();Snd.tone('sine',84,40,.7,.4,.2);Fight.stop=.12;Cut.shake=.6;Fight.hit(0,3,11.5,.3)}],[2.42,function(){Snd.crack();Snd.tone('sine',70,30,.5,.35,.2);this.fall('oda')}]],
    go(){this.army(24)},tick(t,dt){const o=key(t,[[0,[0,6.4,0,-.4,.12,0,.12]],[.5,[0,6.2,0,-.75,.04,.07,.24]],[1.38,[0,8.7,0,-.85,.14,.05,.08]],[1.72,[.1,9.8,0,.32,.24,-.05,-.1],'i'],[2.6,[.08,9.75,0,.3,.22,-.05,-.02]]]),h=key(t,[[0,HLOW],[.5,[-.36,.62,-.05,2.12,-2.85,0]],[1.4,[-.36,.72,0,1.9,-2.7,0]],[1.72,[0,1.05,.52,.85,-.1,0],'i'],[2.6,[0,1.05,.52,.87,-.12,0]]]);Fight.her(o,h,dt,{sp:t>.55&&t<1.5?.9:0,sh:t<1.5?.5:t>1.72?1.6:0,glow:clamp((t-.3)/1,0,1)*(t<1.75?1:Math.max(0,1-(t-1.75)*3))});
      this.him(12.3,dt,{nod:t>1.75?.3+Math.min(1,(t-1.75)*2)*.18:.12,lean:.02})}},
  {d:2.7,say:'It wasn\u2019t his armour that broke.',still:true,cam:k=>[[-7.8+k*.5,1.6,11.2],[2.3+k*.7,2.1,4.8],46],ev:[[.0,()=>{Snd.whoosh()}],[.44,()=>{Snd.slam();Snd.boom();Cut.shake=.9;Fight.dust(5.4,2.6,26,5);Fight.throwChips(5.2,3,18,4)}],[.9,()=>{Snd.slam();Fight.dust(5.4,2.8,24,4)}],[1.3,()=>{Snd.rumble();Fight.dust(5.2,3,26,3)}]],
    go(){this.army(24)},tick(t,dt){const u=clamp(t/.44,0,1),d=clamp((t-.44)/.35,0,1);Fight.her([lerp(.3,5.5,u),lerp(9.4,2.5,u),0,2.2,-.5-u*.5,u*1.2,d*.3],HLOW,dt,{y:lerp(1.1,1.5,u)+Math.sin(u*Math.PI)*.7-d*1.5});Fight.ham.visible=false;const a=Cut.a;a.drop.visible=true;const q=clamp(t/.8,0,1);a.drop.position.set(WARD.x+lerp(.3,-2.2,q),3.55+Math.sin(q*Math.PI)*2.2,WARD.z+lerp(9.6,7.2,q));a.drop.rotation.set(Math.PI/2*q+q*TAU*(1-q),0,.5+q*.3);
      const w=easeOut(clamp(t/.35,0,1));this.him(12.3,dt,{tw:lerp(.4,-.75,w),lean:.16*(1-w*.5),R:[lerp(-1.2,-.9,w),lerp(-.2,-1.35,w),-.1],L:[.1,.5,-.5]});this.fallen(t)}},
  // what she could see from under it
  {d:3.9,still:true,say:'The last thing I saw was the shield. Still up.',cam:(k,t)=>[[5.0,.6,2.4],[1.3+Math.sin(t*.9)*.12,2.15,8.6],41],black:t=>Math.max(1-t/.7,t>1.35&&t<1.62?Math.sin((t-1.35)/.27*Math.PI):0,clamp((t-3.05)/.35,0,1)),ev:[[1.92,()=>{Snd.clang(.5);Snd.slam();Cut.shake=.45}],[2.82,()=>{Snd.clang(.5);Snd.slam();Cut.shake=.6}],[3.15,function(){this.fall('shield')}]],
    go(){this.army(20);this.lens.visible=true},tick(t,dt){const beat=u=>u<0?0:u<.45?easeIO(u/.45):u<.56?1-easeIn((u-.45)/.11):0,b=Math.max(beat(t-1.36),beat(t-2.26)),dn=t>1.92||t>2.82?1:0,hit=Math.max(0,1-Math.abs(t-1.97)*6,1-Math.abs(t-2.87)*6);this.sh('shield',.7,6.7,0,dt,{lean:.08,sq:.03+hit*.16+(t>2.82?.1:0),sy:.98,sz:.6,sr:-.3,L:[-1.6,0,.1,-.4],R:[-1.6,0,-.1,-.4]});
      this.him(11.6,dt,{lean:lerp(dn?.42:.05,-.2,b),R:[lerp(dn?-.95:-.5,-2.5,b),-.2,lerp(dn?-.1:-.5,-.7,b)],nod:.2})}},
  // the light at the top
  {d:3.4,fi:.5,fo:.35,still:true,hand:.3,say:'By morning the spire was his.',cam:k=>[[-46+k*8,62+k*6,-6-k*6],[-16,138+k*14,-300],62],ev:[[.75,()=>Snd.tone('sine',329.6,311,1.6,.04,.9)],[1.1,()=>Snd.tone('sawtooth',55,82,1.9,.06,.6)]],
    go(){this.noArmy()},tick(t,dt){this.lampK=t<.35?1:t<.85?(Math.sin(t*46)>.1?.75:.15):0;this.green=clamp((t-.95)/1.5,0,1)}},
  // hands
  {d:3.7,still:true,say:'Somebody dug me out. A mask, and cold hands. No name.',cam:k=>[[5.1,.35,2.6],[5.5,3.1,4.2],54],black:t=>Math.max(1-(t-.25)/.9,clamp((t-3.35)/.35,0,1)),ev:[[.3,()=>Snd.noise(.9,240,90,.8,.22,'lowpass',.2)],[.95,()=>Snd.noise(.8,300,100,.8,.25,'lowpass',.2)],[1.9,()=>Snd.tone('triangle',146.8,146.4,2.2,.07,.8)]],
    go(){this.dawnLight();this.noArmy();this.lens.visible=true},tick(t,dt){const k=easeIO(clamp((t-.35)/1.15,0,1)),l=easeIO(clamp((t-1.0)/1.1,0,1)),a=Cut.a,r=a.doc;this.slab.visible=k<.99;this.slab.position.set(5.2+k*3.4,1.75+k*.9,3.2-k*.4);this.slab.rotation.set(0,.2,-k*.75);
      r.root.visible=true;r.root.position.set(WARD.x+5.6,3+1.05,WARD.z+4.75-l*.55);r.root.rotation.set(0,Math.PI+.12,0);poseBase(r,0,dt,time);const g=easeIO(clamp((t-2.1)/.9,0,1));sr(r.L.sh,-1.3-g*.35,0,.35-g*.2);sr(r.L.el,-.2,0,0);sr(r.R.sh,-1.3-g*.35,0,-.35+g*.2);sr(r.R.el,-.2,0,0);r._rx+=.45+l*.3;bodyApply(r);pillSync(r,dt,time);this.lens.children.forEach((m,i)=>m.position.setLength(Math.hypot(m.position.x,m.position.y,m.position.z)));this.lens.scale.setScalar(1);this.lens.visible=k<.4}},
  // the holes
  {d:3.4,fi:.5,fo:.5,still:true,hand:.3,say:'There were four more holes in that rubble. All of them empty.',cam:k=>[[-6+k*1.6,8.6,23.5],[.6+k*.6,3.4,2],56],ev:[[.4,()=>Snd.noise(3,300,200,.6,.05,'lowpass',.2)]],
    go(){this.dawnLight();this.noArmy()},tick(t,dt){this.after.visible=true;this.fallen(9);const x=7.2-t*.4,z=11.4+t*.6;this.cart.position.set(x,0,z);this.cart.rotation.y=-.6;const a=Cut.a,r=a.doc;r.root.visible=true;r.root.position.set(WARD.x+x-Math.sin(.6)*3.1,3,WARD.z+z+Math.cos(.6)*3.1);r.root.rotation.set(0,-.6,0);poseBase(r,.5,dt,time);sr(r.L.sh,.7,0,.35);sr(r.R.sh,.7,0,-.35);r._rx+=.18;bodyApply(r);pillSync(r,dt,time);a.drop.visible=true;a.drop.position.set(WARD.x-2.2,3.55,WARD.z+7.2);a.drop.rotation.set(Math.PI/2,0,.8)}},
];
// the pillar beside the gate, coming down
Night.fallen=function(t){for(const s of this.stones){const u=t-s.t;s.m.visible=u>0;if(u<=0)continue;const y=s.h-13*u*u*.5-3*u;const dn=y<=s.y;s.m.position.set(s.x,dn?s.y:y,s.z);const w=dn?0:(s.y-y)*.18*s.w*.3;s.m.rotation.set(s.r[0]+w,s.r[1],s.r[2]+w)}};
