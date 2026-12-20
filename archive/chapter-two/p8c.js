
/* ===================== vision kit =====================
   Small effect pieces the Symptoms are built from: rings, bolts, growing spikes, beams and word sprites.
   Every effect lives in VK.fx until it reports it is finished. */
const VK={fx:[],sc:null};
const vMat=(hex,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(hex),flatShading:true,roughness:.6,metalness:0},o));
const hdrM=(r,g,b,o)=>new THREE.MeshBasicMaterial(Object.assign({color:new THREE.Color(r,g,b)},o||{}));
const addFx=(r,g,b,o)=>new THREE.MeshBasicMaterial(Object.assign({color:new THREE.Color(r,g,b),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},o||{}));
function addM(par,geo,mat,p,r,s){const m=new THREE.Mesh(geo,mat);if(p)m.position.set(p[0],p[1],p[2]);if(r)m.rotation.set(r[0],r[1],r[2]);if(s!=null){if(typeof s==='number')m.scale.setScalar(s);else m.scale.set(s[0],s[1],s[2])}m.castShadow=!(mat.blending===THREE.AdditiveBlending||mat.isMeshBasicMaterial);m.receiveShadow=true;par.add(m);return m}
const lathe=(pts,seg=16)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const rainbow=(u,k=2.4)=>{const c=new THREE.Color().setHSL(((u%1)+1)%1,1,.6);return[c.r*k,c.g*k,c.b*k]};
function disposeTree(o){o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x.map&&x.map!==TX.glow&&x.map!==TX.sigil)x.map.dispose();x.dispose()})}})}
function vfx(o){VK.fx.push(o);return o}
function vfxUpdate(dt){for(let i=VK.fx.length-1;i>=0;i--){const f=VK.fx[i];if(f.update(dt)===false){if(f.dispose)f.dispose();VK.fx.splice(i,1)}}}
function vfxClear(){for(const f of VK.fx)if(f.dispose)f.dispose();VK.fx=[]}
function ringFx(par,pos,col,r0,r1,dur,o={}){const m=new THREE.Mesh(new THREE.RingGeometry(o.inner??.86,1,72),addFx(col[0],col[1],col[2]));m.position.copy(pos);if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]);else m.rotation.x=-Math.PI/2;if(o.look)m.lookAt(o.look);par.add(m);let t=0;
  return vfx({update(dt){t+=dt;const k=t/dur;if(k>=1)return false;const e=1-(1-k)*(1-k);m.scale.setScalar(Math.max(.001,lerp(r0,r1,e)));m.material.opacity=(1-k)*(o.a??1);if(o.move)m.position.addScaledVector(o.move,dt)},dispose(){par.remove(m);m.geometry.dispose();m.material.dispose()}})}
function flashFx(par,pos,col,s,dur){const sp=glowSprite(col,s);sp.position.copy(pos);par.add(sp);let t=0;return vfx({update(dt){t+=dt;const k=t/dur;if(k>=1)return false;sp.material.opacity=1-k;sp.scale.setScalar(s*(1+k*.6))},dispose(){par.remove(sp);sp.material.dispose()}})}
class Bolt{constructor(par,col,w=.07,n=16){this.st=new Streak(n,w,col,par);this.st.flat=true;this.pts=[];for(let i=0;i<n;i++)this.pts.push(new THREE.Vector3());this.life=0;this.max=1;this.a=new THREE.Vector3();this.b=new THREE.Vector3();this.jag=.6}
  fire(a,b,life=.15,jag=.6){this.a.copy(a);this.b.copy(b);this.life=this.max=life;this.jag=jag;this.reroll()}
  reroll(){const n=this.pts.length;for(let i=0;i<n;i++){const u=i/(n-1),p=this.pts[i].lerpVectors(this.a,this.b,u),j=Math.sin(Math.PI*u)*this.jag;p.x+=(Math.random()-.5)*j;p.y+=(Math.random()-.5)*j;p.z+=(Math.random()-.5)*j}this.st.h=this.pts.slice()}
  update(dt,cam){if(this.life<=0){this.st.mesh.visible=false;return}this.life-=dt;if(Math.random()<.45)this.reroll();this.st.mat.uniforms.uO.value=clamp(this.life/this.max*1.6,0,1)*(.7+Math.random()*.3);this.st.update(cam,0)}
  dispose(){this.st.dispose()}}
// many spikes from one instanced mesh: each grows at t0, may shatter at t1
class Spikes{constructor(par,geo,mat,list){this.list=list;this.par=par;this.im=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length));this.im.castShadow=true;this.im.frustumCulled=false;par.add(this.im);this.t=0;this.apply()}
  apply(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3();
    for(let i=0;i<this.list.length;i++){const L=this.list[i];let k=clamp((this.t-L.t0)/(L.g||.16),0,1);k=k<1?easeOut(k)*(1+.3*Math.sin(Math.PI*k)):1;let sh=1;if(L.t1!=null&&this.t>L.t1)sh=Math.max(0,1-(this.t-L.t1)/(L.d1||.22));
      const g=k*sh;q.setFromEuler(e.set(L.rx||0,L.ry||0,L.rz||0));m.compose(p.set(L.x,L.y||0,L.z),q,s.set(Math.max(1e-4,L.w*Math.min(1,g*1.6)),Math.max(1e-4,L.s*g),Math.max(1e-4,L.w*Math.min(1,g*1.6))));this.im.setMatrixAt(i,m)}
    this.im.instanceMatrix.needsUpdate=true}
  update(dt){this.t+=dt;this.apply()}
  dispose(){this.par.remove(this.im);this.im.dispose()}}
function beamMesh(col,r=.05){const g=new THREE.CylinderGeometry(r,r,1,6,1,true);g.translate(0,.5,0);return new THREE.Mesh(g,addFx(col[0],col[1],col[2]))}
const _bq=new THREE.Quaternion(),_bu=new THREE.Vector3(0,1,0);
function aimBeam(m,a,b){_t4.subVectors(b,a);const l=_t4.length()||1e-3;m.position.copy(a);_bq.setFromUnitVectors(_bu,_t4.multiplyScalar(1/l));m.quaternion.copy(_bq);m.scale.set(1,l,1)}
function textSprite(txt,col,h=1){const c=document.createElement('canvas'),g=c.getContext('2d'),F='700 64px Cinzel, serif';g.font=F;const w=Math.ceil(g.measureText(txt).width)+28;c.width=w;c.height=92;g.font=F;g.textBaseline='middle';g.fillStyle='#fff';g.fillText(txt,14,48);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:new THREE.Color(col[0],col[1],col[2]),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(h*w/92,h,1);s.userData.noForm=true;return s}
const fxk=L=>1.8*L/(1-Math.exp(-1.8*L));
const spikeGeo=(r=.5,s=5)=>{const g=new THREE.ConeGeometry(r,1,s);g.translate(0,.5,0);return g};
// stage props shared by several vignettes
function propRock(G,x,z,s,col,R){return addM(G,jitter(new THREE.DodecahedronGeometry(s,0).toNonIndexed(),s*.15,(R()*999)|0),vMat(col,{roughness:.9}),[x,s*.25,z],[R()*3,R()*3,R()*3],[1+R()*.4,.6+R()*.5,1+R()*.3])}
function deadTree(G,x,z,s,col,R){const B=[];const br=(a,b,r,d)=>{B.push(part(rodGeo(a,b,r,r*.65,5),col,{seed:(R()*999)|0}));if(d>2)return;const n=d===0?3:2;for(let i=0;i<n;i++){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)*.62,an=R()*TAU,tl=.5+R()*.5;
    br(b,[b[0]+dx/Math.hypot(dx,dy,dz)*l*.5+Math.sin(an)*l*tl,b[1]+l*.75,b[2]+dz/Math.hypot(dx,dy,dz)*l*.5+Math.cos(an)*l*tl],r*.6,d+1)}};
  br([0,-.3,0],[(R()-.5)*.6*s,2.2*s,(R()-.5)*.6*s],.18*s,0);const g=mergeGeometries(B);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9}));m.position.set(x,0,z);m.castShadow=true;G.add(m);return m}

/* ===================== the Eight Symptoms =====================
   Each one: lore, a stage (palette, fog, props, drifting particles), make() -> {root, update(dt,phase,t,time)}.
   phase is 'idle' or 'atk'; t counts seconds into the signature attack. They hover or stand on the
   stage origin facing +z, where the camera keeps them. */
const SYMPTOMS=[
/* ---------- 1 · Confabula, the Mirror Choir ---------- */
{id:'confabula',name:'Confabula',title:'The Mirror Choir',sym:'Confabulation',place:'the Salt Mirror Flats',bearing:'far to the west',atk:'Certain Answers',
  line:'A choir of mirrors that sings what it has never heard, and believes every word of it.',
  note:'Splits into reflections that all speak at once. Only one of them is there.',
  env:{top:[.025,.02,.07],hor:[.5,.37,.52],bot:[.4,.35,.42],fog:[.32,.26,.38],fd:.022,g1:'#a49da2',g2:'#7f777f',key:[1,.86,.95],ki:2.1,kd:[-.4,.7,.5],hs:[.5,.47,.66],hg:[.28,.24,.3],hi:.7,ex:.8,amb:{c:[1.6,1.5,1.9],dir:1,rate:14}},
  props(G,R){const salt=vMat('#f3efe9',{roughness:.5}),mir=new THREE.MeshStandardMaterial({color:0xe8eef5,metalness:1,roughness:.05,flatShading:true});
    for(let i=0;i<22;i++){const a=R()*TAU,r=8+R()*20,x=Math.sin(a)*r,z=Math.cos(a)*r;for(let k=0;k<3+R()*3;k++)addM(G,new THREE.BoxGeometry(.3+R()*.4,.5+R()*1.4,.3+R()*.4),salt,[x+(R()-.5)*1.2,.2,z+(R()-.5)*1.2],[R()*.5,R()*3,R()*.5])}
    for(let i=0;i<7;i++){const a=R()*TAU,r=10+R()*12;addM(G,new THREE.BoxGeometry(1.4+R(),2.6+R()*1.6,.08),mir,[Math.sin(a)*r,1.1,Math.cos(a)*r],[R()*.3-.15,R()*3,R()*.4-.2])}},
  make(){const root=new THREE.Group(),mir=new THREE.MeshStandardMaterial({color:0xe4ebf4,metalness:1,roughness:.06,flatShading:true,envMapIntensity:1.7}),pearl=vMat('#efe8f2',{roughness:.25,metalness:.25,flatShading:false});
    const robe=new THREE.Group();robe.position.y=.25;root.add(robe);for(let i=0;i<16;i++){const a=i/16*TAU,g=new THREE.Group();g.rotation.y=a;robe.add(g);const h=2.5+(i%3)*.28;addM(g,new THREE.BoxGeometry(.36,h,.05),mir,[0,h/2,.74],[-.22,0,0])}
    addM(root,new THREE.CylinderGeometry(.26,.5,2.8,8),pearl,[0,1.7,0]);
    for(let i=0;i<12;i++){const a=i/12*TAU,g=new THREE.Group();g.rotation.y=a;g.position.y=3.02;root.add(g);addM(g,new THREE.BoxGeometry(.2,.05,.34),mir,[0,0,.36],[.5,0,0])}
    const head=new THREE.Group();head.position.y=3.42;root.add(head);addM(head,new THREE.SphereGeometry(.33,22,16),mir,[0,0,0],null,[.85,1.18,.85]);
    const pipes=new THREE.Group();pipes.position.set(0,3.25,-.38);root.add(pipes);const tips=[];
    for(let i=0;i<7;i++){const a=(i-3)*.3,h=1.05+.34*(3-Math.abs(i-3)),g=new THREE.Group();g.rotation.z=-a;pipes.add(g);addM(g,new THREE.CylinderGeometry(.085,.085,h,6),mir,[0,h/2,0]);const c=rainbow(i/7,1.6);tips.push(addM(g,new THREE.CylinderGeometry(.1,.1,.09,6),hdrM(c[0],c[1],c[2]),[0,h,0]))}
    const hands=[];for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*.56,2.32,.58);root.add(h);for(let k=0;k<4;k++)addM(h,shardGeo(.05,.17,.05,k+s*10+20),mir,[(k-1.5)*.065,0,0],[.35,0,0]);hands.push(h)}
    const book=new THREE.Group();book.position.set(0,2.46,.72);root.add(book);for(const s of[-1,1])addM(book,new THREE.BoxGeometry(.38,.02,.5),mir,[s*.19,0,0],[0,0,s*.22]);
    const ghost=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.04,transparent:true,opacity:.5,emissive:new THREE.Color(.25,.12,.38),envMapIntensity:2.2,depthWrite:false});
    let clones=null,beams=[];const sc=()=>root.parent;
    return{root,update(dt,ph,t,time){root.position.y=.15+Math.sin(time*1.3)*.08;robe.rotation.y+=dt*.15;pipes.rotation.z=Math.sin(time*.8)*.04;book.position.y=2.46+Math.sin(time*2)*.03;
      tips.forEach((m,i)=>{const c=rainbow(i/7+time*.1,ph==='atk'&&t>.3&&t<2.6?3.2:1.4);m.material.color.setRGB(c[0],c[1],c[2])});
      if(ph!=='atk')return;
      if(!clones&&t>0){clones=[-1,1].map(s=>{const c=root.clone();c.traverse(m=>{if(m.isMesh)m.material=ghost});c.userData.s=s;sc().add(c);return c});Snd.chord()}
      const out=clamp(t/.6,0,1),orb=t>.7?(t-.7)*.9:0;
      if(clones&&t<2.6)clones.forEach(c=>{const a=c.userData.s*2.1+orb;c.position.set(Math.sin(a)*3.4*easeOut(out),root.position.y,Math.cos(a)*3.4*easeOut(out)-0);c.rotation.y=a+(t>.7?Math.sin(t*2)*.6:0)});
      if(t>.7&&t<2.6){if(!beams.length){const figs=[root,...clones];for(const f of figs){const set=[[2.6,.3,.3],[.3,2.6,.5],[.4,.6,2.8]].map(c=>{const b=beamMesh(c,.045);b.userData.noForm=true;sc().add(b);return b});beams.push({f,set})}Snd.beam()}
        for(const B of beams){const f=B.f,a=f.rotation.y+Math.sin(t*1.7+(f===root?0:f.userData.s))*.9,o=V3(f.position.x,f.position.y+3.4,f.position.z);const tg=V3(f.position.x+Math.sin(a)*7,0,f.position.z+Math.cos(a)*7);
          B.set.forEach((b,i)=>{aimBeam(b,o,_t3.copy(tg).add(_t2.set(Math.cos(a)*(i-1)*.35,0,-Math.sin(a)*(i-1)*.35)))});if(Math.random()<.7){const c=rainbow(Math.random());emit(tg.x,.1,tg.z,{n:3,c,sp:2.4,up:2,life:.6,size:.16,grav:-5})}}}
      if(t>=2.6&&clones){for(const c of clones){emit(c.position.x,2,c.position.z,{n:80,c:rainbow(Math.random(),2.8),sp:5,up:2,life:1.2,size:.2,grav:-3,spread:2});sc().remove(c)}clones=null;for(const B of beams)B.set.forEach(b=>{sc().remove(b);b.geometry.dispose();b.material.dispose()});beams=[];Snd.shatter()}}}}},

/* ---------- 2 · Echolalia, the Brass Parrot ---------- */
{id:'echolalia',name:'Echolalia',title:'The Brass Parrot',sym:'Echolalia',place:'the Hollow Bellfields',bearing:'over the eastern hills',atk:'Repeat After Me',
  line:'It has no words of its own. It takes yours, and gives them back louder.',
  note:'Each cry comes back larger than the last, and emptier.',
  env:{top:[.07,.045,.035],hor:[.62,.37,.19],bot:[.3,.22,.14],fog:[.36,.24,.15],fd:.03,g1:'#6c583c',g2:'#52422c',key:[1,.76,.48],ki:2.3,kd:[.6,.55,.3],hs:[.55,.46,.36],hg:[.24,.18,.12],hi:.7,ex:.84,amb:{c:[1.8,1.3,.6],dir:1,rate:10}},
  props(G,R){const verd=vMat('#4f8f7d',{metalness:.5,roughness:.5}),wood=vMat('#4a3424');const bell=lathe([[0,1.3],[.3,1.25],[.45,.9],[.55,.3],[.8,0],[.78,-.02],[0,0]],12);
    for(let i=0;i<12;i++){const a=R()*TAU,r=7+R()*18;addM(G,bell,verd,[Math.sin(a)*r,-.2-R()*.4,Math.cos(a)*r],[R()*.8-.4,R()*3,R()*.8-.4],.7+R()*.8)}
    for(let i=0;i<3;i++){const a=i*2.1+.5,r=12+R()*5,F=new THREE.Group();F.position.set(Math.sin(a)*r,0,Math.cos(a)*r);F.rotation.y=a;G.add(F);for(const s of[-1,1])addM(F,new THREE.BoxGeometry(.25,4,.25),wood,[s*1.6,2,0],[0,0,s*.05]);addM(F,new THREE.BoxGeometry(3.8,.3,.3),wood,[0,3.9,0]);addM(F,bell,verd,[0,2.5,0],null,.9)}},
  make(){const root=new THREE.Group(),brass=vMat('#b48c3e',{metalness:.85,roughness:.3}),verd=vMat('#4f8f7d',{metalness:.5,roughness:.45}),red=vMat('#9c2a25',{roughness:.6}),gold=vMat('#e6b85a',{metalness:.9,roughness:.22});
    for(const s of[-1,1]){const L=new THREE.Group();L.position.set(s*.38,1.2,0);root.add(L);addM(L,new THREE.CylinderGeometry(.06,.05,1.2,6),brass,[0,-.6,0],[0,0,s*.08]);for(const a of[-.5,0,.5])addM(L,new THREE.ConeGeometry(.05,.35,4),gold,[Math.sin(a)*.12,-1.18,Math.cos(a)*.16],[Math.PI/2+.3,0,0]);addM(L,new THREE.ConeGeometry(.05,.3,4),gold,[0,-1.18,-.15],[-Math.PI/2-.3,0,0])}
    const body=new THREE.Group();body.position.y=2.1;root.add(body);
    addM(body,lathe([[0,-.95],[.5,-.75],[.74,-.15],[.7,.45],[.45,.95],[0,1.1]],14),brass,[0,0,0],[-.45,0,0]);addM(body,new THREE.SphereGeometry(.55,14,10,0,TAU,0,1.2),red,[0,-.05,.38],[1.1,0,0],[1,1,.6]);
    for(let i=0;i<8;i++){const a=(i-3.5)*.22;addM(body,new THREE.SphereGeometry(.035,6,4),gold,[Math.sin(a)*.62,-.05+Math.cos(a)*.1,.62])}
    const neck=new THREE.Group();neck.position.set(0,.85,.42);body.add(neck);addM(neck,new THREE.CylinderGeometry(.16,.22,.6,10),verd,[0,.2,.08],[.5,0,0]);
    const horn=new THREE.Group();horn.position.set(0,.5,.3);neck.add(horn);addM(horn,lathe([[.09,0],[.11,.35],[.17,.65],[.36,.92],[.72,1.12],[.76,1.16]],18),brass,[0,0,0],[Math.PI/2,0,0]).material.side=THREE.DoubleSide;
    const mouth=addM(horn,new THREE.CircleGeometry(.68,18),hdrM(2.2,1.4,.5),[0,0,1.05]);
    for(let i=0;i<5;i++)addM(neck,new THREE.BoxGeometry(.05,.55-i*.06,.16),red,[0,.6+i*.02,-.1-i*.12],[-.5-i*.18,0,0]);
    const wings=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.62,.35,-.1);body.add(w);for(let i=0;i<6;i++){const l=1.5-i*.16;addM(w,new THREE.CylinderGeometry(.055,.055,l,6),i%2?brass:verd,[s*(.05+i*.07),-l/2+.2,-i*.1],[.2+i*.05,0,s*(.18+i*.05)])}for(let i=0;i<4;i++)addM(w,new THREE.BoxGeometry(.04,.8,.22),red,[s*.12,-.5-i*.1,.12-i*.12],[.3,0,s*.3]);wings.push(w)}
    const tail=new THREE.Group();tail.position.set(0,-.6,-.6);body.add(tail);for(let i=0;i<8;i++){const a=(i-3.5)*.12;addM(tail,new THREE.BoxGeometry(.1,1.5,.02),i%2?gold:brass,[Math.sin(a)*.5,-.55,-.25],[.7,0,a*1.3])}
    const key=new THREE.Group();key.position.set(0,.3,-.78);body.add(key);addM(key,new THREE.CylinderGeometry(.04,.04,.4,6),gold,[0,0,-.15],[Math.PI/2,0,0]);for(const s of[-1,1])addM(key,new THREE.TorusGeometry(.14,.035,5,10),gold,[s*.16,0,-.36],[0,Math.PI/2,0]);
    const words=['REPEAT AFTER ME','AFTER ME','ME'];let fired=0;
    return{root,update(dt,ph,t,time){key.rotation.z+=dt*(ph==='atk'?14:2.5);body.position.y=2.1+Math.sin(time*2.2)*.04;let lean=Math.sin(time*.9)*.05,hx=0;
      wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(time*1.4)*.04);mouth.material.color.setRGB(2.2,1.4,.5);
      if(ph==='atk'){const shots=[.55,1.25,1.95];lean=-.28*clamp(t/.5,0,1);for(let k=0;k<3;k++){const d=t-shots[k];if(d>0&&d<.3){lean+=.4*Math.sin(Math.PI*d/.3);mouth.material.color.setRGB(5,3.4,1.4)}}
        if(fired<3&&t>=shots[fired]){const k=fired++;const mw=mouth.getWorldPosition(new THREE.Vector3()),dir=V3(0,0,1).applyQuaternion(horn.getWorldQuaternion(new THREE.Quaternion())).normalize(),sc=root.parent;
          for(let j=0;j<3;j++){setTimeout(()=>{if(VK.sc)ringFx(sc,mw,[.74,.5,.2],.55,2.6+k*1.6+j*.5,1.1,{rot:[0,0,0],look:mw.clone().add(dir),move:dir.clone().multiplyScalar(9+k*2)})},j*70)}
          ringFx(sc,V3(0,.08,0),[.66,.43,.18],.5,9+k*4,1.4,{inner:.92});for(let i=0;i<12;i++){const a=i/12*TAU,r=2+k;puff(Math.sin(a)*r,.3,Math.cos(a)*r,{n:1,c:[.42,.33,.22],sp:3,vx:Math.sin(a)*5,vz:Math.cos(a)*5,up:.5,size:1.5,life:1.6,a:.5})}
          const ws=textSprite(words[k],[2.8,2,.8],.55+k*.25);ws.position.copy(mw);sc.add(ws);let wt=0;vfx({update(d2){wt+=d2;if(wt>1.6)return false;ws.position.addScaledVector(dir,d2*(5+k));ws.position.y+=d2*.6;ws.material.opacity=1-wt/1.6;ws.scale.multiplyScalar(1+d2*.6)},dispose(){sc.remove(ws);ws.material.map.dispose();ws.material.dispose()}});
          for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.05,.5,.14),red);f.position.copy(mw);sc.add(f);const a=(i-2.5)*.22,v=V3(dir.x*Math.cos(a)-dir.z*Math.sin(a),dir.y+.1,dir.z*Math.cos(a)+dir.x*Math.sin(a)).multiplyScalar(16);let ft=0;const tr=new Streak(10,.06,[2,.4,.3],sc);
            vfx({update(d2){ft+=d2;if(ft>1)return false;v.y-=6*d2;f.position.addScaledVector(v,d2);f.lookAt(_t4.copy(f.position).add(v));f.rotateX(Math.PI/2);tr.push(f.position);tr.update(camera.position)},dispose(){sc.remove(f);f.geometry.dispose();tr.dispose()}})}
          G.trauma=Math.min(1,G.trauma+.35);Snd.horn(k)}}
      body.rotation.x=lean;neck.rotation.x=hx-lean*.6}}}},

/* ---------- 3 · Pyrexia, the Kiln Saint ---------- */
{id:'pyrexia',name:'Pyrexia',title:'The Kiln Saint',sym:'Fever',place:'the Cinder Kilns',bearing:'north-east, past the spire',atk:'Boiling Point',
  line:'It runs hotter than any honest thing should. Someone set its temperature far too high.',
  note:'The glass on its back is a thermometer. When it is full, the ground boils.',
  env:{top:[.03,.015,.015],hor:[.75,.22,.07],bot:[.2,.06,.03],fog:[.24,.08,.04],fd:.034,g1:'#2a211d',g2:'#191412',key:[1,.55,.3],ki:1.8,kd:[.3,.5,-.6],hs:[.6,.3,.2],hg:[.2,.08,.04],hi:.7,ex:.95,amb:{c:[3,1.2,.3],dir:1,rate:26}},
  props(G,R){const brick=vMat('#3a2420',{roughness:.9}),ash=vMat('#2e2926',{roughness:1});for(let i=0;i<6;i++){const a=i/6*TAU+R()*.4,r=14+R()*9,h=6+R()*6,x=Math.sin(a)*r,z=Math.cos(a)*r;addM(G,new THREE.CylinderGeometry(.9,1.3,h,8),brick,[x,h/2,z]);addM(G,new THREE.CylinderGeometry(.95,.95,.3,8),hdrM(2.6,.8,.2),[x,h,z])}
    for(let i=0;i<14;i++){const a=R()*TAU,r=6+R()*16;propRock(G,Math.sin(a)*r,Math.cos(a)*r,.6+R()*1.2,'#24201d',R)}
    for(let i=0;i<10;i++){const a=R()*TAU,r=4+R()*14,m=addM(G,new THREE.PlaneGeometry(.18,2+R()*4),hdrM(2.4,.7,.15),[Math.sin(a)*r,.03,Math.cos(a)*r],[-Math.PI/2,0,R()*3]);m.castShadow=false}},
  make(){const root=new THREE.Group(),bas=vMat('#1d1916',{roughness:.85}),iron=vMat('#2f2b29',{metalness:.7,roughness:.45}),mol=hdrM(3.2,1.1,.25),hot=hdrM(4,2,.7),goldT=vMat('#c9983e',{metalness:.9,roughness:.3});
    const glass=new THREE.MeshStandardMaterial({color:0xcfe6ff,roughness:.05,transparent:true,opacity:.3,envMapIntensity:2,depthWrite:false});const R=mulberry(31);
    for(let i=0;i<18;i++){const a=i/18*TAU,g=new THREE.Group();g.rotation.y=a;root.add(g);addM(g,jitter(new THREE.BoxGeometry(.62,2.3,.4).toNonIndexed(),.06,i),bas,[0,1.1,.95],[-.18,0,0]);if(i%3===0)addM(g,new THREE.BoxGeometry(.05,1.8,.05),mol,[.32,1.1,1.0],[-.18,0,0])}
    const chest=new THREE.Group();chest.position.y=2.75;root.add(chest);addM(chest,jitter(new THREE.BoxGeometry(1.6,1.3,1.1,2,2,2).toNonIndexed(),.06,3),bas,[0,0,0]);
    addM(chest,new THREE.CylinderGeometry(.42,.42,.3,12,1,false,0,Math.PI),new THREE.MeshBasicMaterial({color:0x080404}),[0,.05,.45],[Math.PI/2,0,0]);addM(chest,new THREE.BoxGeometry(.84,.5,.3),new THREE.MeshBasicMaterial({color:0x080404}),[0,-.2,.45]);
    const furnace=addM(chest,new THREE.SphereGeometry(.34,12,8),hot,[0,-.05,.36]);const fg=glowSprite([2.4,.9,.25],2.6,.8);fg.position.set(0,0,.7);chest.add(fg);for(let i=0;i<4;i++)addM(chest,new THREE.CylinderGeometry(.03,.03,.9,5),iron,[-.3+i*.2,-.05,.62]);
    for(const s of[-1,1])addM(chest,jitter(new THREE.DodecahedronGeometry(.48,0).toNonIndexed(),.05,s+5),bas,[s*1.0,.42,0],null,[1.2,.8,1]);
    const arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*1.05,.3,0);chest.add(sh);addM(sh,new THREE.CylinderGeometry(.3,.26,1.1,7),bas,[0,-.55,0]);const el=new THREE.Group();el.position.y=-1.1;sh.add(el);
      addM(el,jitter(new THREE.BoxGeometry(.5,1.0,.5).toNonIndexed(),.05,s+9),bas,[0,-.45,.05]);addM(el,new THREE.TorusGeometry(.32,.07,5,10),iron,[0,-.6,.05],[Math.PI/2,0,0]);addM(el,jitter(new THREE.DodecahedronGeometry(.42,0).toNonIndexed(),.06,s+12),bas,[0,-1.1,.1]);arms.push({sh,el,s})}
    const head=new THREE.Group();head.position.set(0,.95,.25);chest.add(head);addM(head,new THREE.ConeGeometry(.42,.8,8),bas,[0,.2,0],[.3,0,0]);addM(head,new THREE.SphereGeometry(.12,8,6),hdrM(2,.6,.15),[0,.05,.22]);for(let i=0;i<7;i++){const a=(i-3)*.32;addM(head,new THREE.ConeGeometry(.03,.42,4),iron,[Math.sin(a)*.32,.5,Math.cos(a)*.1-.1],[-.2,0,-a*.8])}
    const th=new THREE.Group();th.position.set(0,.3,-.85);th.rotation.x=-.12;root.add(th);addM(th,new THREE.CylinderGeometry(.17,.17,3.6,14,1,true),glass,[0,2.15,0]).castShadow=false;addM(th,new THREE.SphereGeometry(.34,14,10),glass,[0,.25,0]).castShadow=false;
    const bulb=addM(th,new THREE.SphereGeometry(.26,12,8),hdrM(3,.25,.18),[0,.25,0]);const colG=new THREE.CylinderGeometry(.09,.09,1,8);colG.translate(0,.5,0);const col=addM(th,colG,hdrM(3,.25,.18),[0,.45,0],null,[1,1,1]);
    for(let i=0;i<8;i++)addM(th,new THREE.TorusGeometry(.18,.015,4,12),goldT,[0,.8+i*.4,0],[Math.PI/2,0,0]);
    let level=.28,slammed=false,fis=[];
    return{root,update(dt,ph,t,time){let up=0,flare=1;
      if(ph==='atk'){level=lerp(.28,1,clamp(t/1.1,0,1));up=t<1.15?easeOut(clamp(t/1,0,1)):Math.max(0,1-(t-1.15)/.14);
        if(t<1.15&&Math.random()<.6){const a=Math.random()*TAU,r=1.6+Math.random();emit(Math.sin(a)*r,.3+Math.random()*2,Math.cos(a)*r,{n:2,c:[3,1.2,.3],sp:.6,up:3,life:1.2,size:.14,grav:1.5})}
        if(t>=1.15&&!slammed){slammed=true;const sc=root.parent;G.trauma=1;Snd.slam();flashFx(sc,V3(0,.8,1.4),[3,1.4,.4],12,.6);ringFx(sc,V3(0,.1,1.2),[3,1.2,.3],.5,11,1);
          for(let i=0;i<7;i++){const a=(i-3)*.42,m=new THREE.Mesh(new THREE.PlaneGeometry(.3,1).translate(0,.5,0),addFx(3,1,.25));m.rotation.set(Math.PI/2,0,-a);m.position.set(0,.04,1.2);m.userData.noForm=true;sc.add(m);fis.push({m,a,t:0})}}
        if(slammed)for(const f of fis){f.t+=dt;const L=Math.min(9,f.t*16);f.m.scale.set(1,Math.max(.01,L),1);f.m.material.opacity=f.t<1.6?1:Math.max(0,1-(f.t-1.6)/.6);
          for(let d=2;d<=8;d+=2){const g=.12+d*.06;if(f.t>=g&&f.t-dt<g){const x=Math.sin(f.a)*d,z=1.2+Math.cos(f.a)*d,sc=root.parent;emit(x,.2,z,{n:26,c:[3.2,1.3,.3],sp:1.2,up:9,grav:-4,life:1,size:.3,spread:.5});emit(x,.2,z,{n:10,c:[4,2.4,.8],sp:.6,up:12,grav:-5,life:.7,size:.18});puff(x,1.5,z,{n:3,c:[.12,.08,.07],up:3,size:2,life:2.4,a:.6});
            const col2=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,5,10,1,true).translate(0,2.5,0),addFx(3,1.1,.3));col2.position.set(x,0,z);sc.add(col2);let ct=0;vfx({update(d2){ct+=d2;if(ct>.7)return false;col2.scale.set(1-ct,1+ct*.6,1-ct);col2.material.opacity=1-ct/.7},dispose(){sc.remove(col2);col2.geometry.dispose();col2.material.dispose()}})}}}
        flare=t>1.1?2.2:1+t}
      else level=damp(level,.28+Math.sin(time*.7)*.03,2,dt);
      col.scale.y=level*3.5;const hb=1+(flare-1)*.6;bulb.material.color.setRGB(3*hb,.25*hb+.4*(flare-1),.18*hb);furnace.material.color.setRGB(4*flare*.6+1.6,2*flare*.5,.7*flare*.4);fg.material.opacity=Math.min(1,.5+flare*.25);
      for(const A of arms){A.sh.rotation.set(-2.6*up+(ph==='atk'&&t>1.15&&t<2.2?-.6:0),0,A.s*(.15+.25*up));A.el.rotation.x=-.4-.5*up}chest.rotation.x=ph==='atk'?(t<1.15?-.1*up:t<2?.3:0):Math.sin(time*.8)*.03}}}},

/* ---------- 4 · Rigor, the Shiver Queen ---------- */
{id:'rigor',name:'Rigor',title:'The Shiver Queen',sym:'Rigors',place:'Hoarfrost Abbey',bearing:'up in the northern passes',atk:'Fever Break',
  line:'The cold that comes after the fever, when the whole body shakes. She has never stopped shaking.',
  note:'Frost runs out from her in branches, and every branch grows teeth.',
  env:{top:[.012,.02,.05],hor:[.2,.28,.4],bot:[.28,.34,.42],fog:[.22,.28,.38],fd:.032,g1:'#aebbc9',g2:'#8696aa',key:[.75,.85,1],ki:1.9,kd:[-.5,.6,.4],hs:[.42,.5,.66],hg:[.24,.28,.36],hi:.8,ex:.84,amb:{c:[1.4,1.6,1.9],dir:-1,rate:60,snow:true}},
  props(G,R){const stone=vMat('#7d8794',{roughness:.85}),ice=new THREE.MeshStandardMaterial({color:0xb8dcff,roughness:.1,transparent:true,opacity:.8,flatShading:true,emissive:new THREE.Color(.04,.1,.18)}),snow=vMat('#f2f7fc',{roughness:.6});
    for(let i=0;i<3;i++){const a=i*2.2+.8,r=13+R()*4,A=new THREE.Group();A.position.set(Math.sin(a)*r,0,Math.cos(a)*r);A.rotation.y=a;G.add(A);for(const s of[-1,1]){addM(A,new THREE.BoxGeometry(.9,5,.9),stone,[s*2.2,2.5,0]);addM(A,new THREE.BoxGeometry(1,.3,1),snow,[s*2.2,5.1,0])}addM(A,new THREE.TorusGeometry(2.2,.4,5,12,Math.PI),stone,[0,5,0]);
      if(i===1)A.children[A.children.length-1].rotation.z=.4}
    for(let i=0;i<10;i++){const a=R()*TAU,r=7+R()*15,h=2+R()*4;addM(G,new THREE.CylinderGeometry(.3+R()*.3,.45+R()*.3,h,6),ice,[Math.sin(a)*r,h/2-.2,Math.cos(a)*r],[R()*.3-.15,R()*3,R()*.3-.15])}},
  make(){const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);
    const ice=new THREE.MeshStandardMaterial({color:0xc2e2ff,metalness:.1,roughness:.08,transparent:true,opacity:.84,flatShading:true,envMapIntensity:1.8,emissive:new THREE.Color(.05,.12,.22)}),frost=vMat('#eef6ff',{roughness:.35,flatShading:false}),navy=vMat('#1d2b4c',{roughness:.5});const R=mulberry(41);
    for(let tr=0;tr<3;tr++){const n=14+tr*5,y=2.65-tr*.85,r=.42+tr*.32;for(let i=0;i<n;i++){const a=i/n*TAU+tr*.2,l=.9+tr*.25+R()*.4;addM(inner,new THREE.ConeGeometry(.08+tr*.015,l,4),ice,[Math.sin(a)*r,y-l/2,Math.cos(a)*r],[Math.PI+Math.cos(a)*.12,0,-Math.sin(a)*.12])}}
    addM(inner,new THREE.CylinderGeometry(.5,.9,1.6,10),navy,[0,1.75,0]);addM(inner,lathe([[0,0],[.3,.1],[.36,.6],[.27,1.0],[.16,1.32],[0,1.42]],12),ice,[0,2.45,0]);
    const heart=addM(inner,new THREE.IcosahedronGeometry(.13,1),hdrM(1.2,2.2,3.2),[0,3.05,.05]);const hg=glowSprite([.6,1.2,2],1.6,.8);hg.position.set(0,3.05,.1);inner.add(hg);
    addM(inner,new THREE.CylinderGeometry(.05,.07,.4,6),frost,[0,3.95,0]);const head=new THREE.Group();head.position.y=4.28;inner.add(head);addM(head,new THREE.SphereGeometry(.23,16,12),frost,[0,0,0],null,[.9,1.15,.9]);
    for(let i=0;i<9;i++){const a=(i-4)*.32;addM(head,shardGeo(.05,.35+.2*(1-Math.abs(i-4)/4),.05,60+i),ice,[Math.sin(a)*.22,.3+Math.cos(a)*.18,-.05],[0,0,-a])}
    const arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*.33,3.75,0);inner.add(sh);addM(sh,new THREE.CylinderGeometry(.05,.045,1.05,6),frost,[0,-.52,0]);const el=new THREE.Group();el.position.y=-1.05;sh.add(el);addM(el,new THREE.CylinderGeometry(.045,.035,1.15,6),frost,[0,-.57,0]);
      for(let f=0;f<5;f++)addM(el,new THREE.ConeGeometry(.022,.5,4),ice,[(f-2)*.035,-1.38,0],[Math.PI+(f-2)*.08,0,(f-2)*.12]);arms.push({sh,el,s})}
    let spikes=null,emitted=null,shattered=false,shiver=.3;
    return{root,update(dt,ph,t,time){let open=0,clasp=0;
      if(ph==='atk'){clasp=t<.8?easeOut(clamp(t/.5,0,1)):0;open=t>=.8?Math.min(1,(t-.8)/.15):0;shiver=t<.8?.3+t*1.6:t<2.4?.6:1.4;
        if(t<.8&&Math.random()<.5)puff((Math.random()-.5)*2,.4,(Math.random()-.5)*2,{n:1,c:[.75,.82,.92],sp:.8,up:.2,size:1.2,life:1.4,a:.45});
        if(!spikes&&t>=.8){const L=[],RR=mulberry(5);const walk=(x,z,a,len,d,dist,w)=>{for(let s=0;s<len;s++){a+=(RR()-.5)*.5;x+=Math.sin(a)*.42;z+=Math.cos(a)*.42;dist+=.42;L.push({x,z,y:-.1,s:(1.35-dist*.06)*(.6+RR()*.7)*(d?.7:1),w:w*(.7+RR()*.5),rx:(RR()-.5)*.5,rz:(RR()-.5)*.5,ry:RR()*3,t0:.8+dist/7.5,t1:2.4+RR()*.12});if(d<2&&RR()<.2)walk(x,z,a+(RR()>.5?1:-1)*(.6+RR()*.5),6+((RR()*5)|0),d+1,dist,w*.75)}};
          for(let i=0;i<7;i++)walk(0,0,i/7*TAU+.2,20,0,0,.26);spikes=new Spikes(root.parent,spikeGeo(.5,5),ice,L);spikes.t=t;vfx(spikes);emitted=new Set();ringFx(root.parent,V3(0,.06,0),[1.6,2.2,3],.5,12,1.2);Snd.frost()}
        if(spikes){for(let i=0;i<spikes.list.length;i++){const s=spikes.list[i];if(!emitted.has(i)&&t>=s.t0){emitted.add(i);if(i%2===0)emit(s.x,.3,s.z,{n:3,c:[1.5,2,2.8],sp:1.4,up:1.5,life:.6,size:.12,grav:-4})}}
          if(t>=2.4&&!shattered){shattered=true;Snd.shatter();G.trauma=Math.min(1,G.trauma+.4);for(let i=0;i<spikes.list.length;i+=2){const s=spikes.list[i];emit(s.x,.5+s.s*.5,s.z,{n:4,c:[1.6,2.1,2.8],sp:3,up:2,life:.9,size:.14,grav:-5})}}}}
      else shiver=damp(shiver,.3,2,dt);
      inner.position.set((Math.random()-.5)*.025*shiver,.1+Math.sin(time*1.1)*.05,(Math.random()-.5)*.025*shiver);inner.rotation.z=(Math.random()-.5)*.012*shiver;
      for(const A of arms){A.sh.rotation.set(-.9*clasp-.3*open,0,A.s*(.12+1.25*open-.1*clasp));A.el.rotation.set(-.9*clasp,0,A.s*-.2*open)}heart.material.color.setRGB(1.2+open,2.2+open,3.2+open);head.rotation.x=-.25*open}}}},

/* ---------- 5 · Miasma, the Censer Shepherd ---------- */
{id:'miasma',name:'Miasma',title:'The Censer Shepherd',sym:'Contagion',place:'the Sallowfen marshes',bearing:'south-west, into the fens',atk:'Bad Air',
  line:'It walks the fens with its censer swinging. Where its smoke goes, its flock follows.',
  note:'The smoke is the sickness. The little sheep are made of it.',
  env:{top:[.03,.04,.02],hor:[.42,.46,.22],bot:[.2,.22,.12],fog:[.3,.34,.16],fd:.04,g1:'#3a3a22',g2:'#262818',key:[.85,.9,.6],ki:1.6,kd:[.4,.6,-.5],hs:[.5,.55,.35],hg:[.2,.2,.1],hi:.8,ex:1.05,amb:{c:[1.2,2,.4],dir:1,rate:24}},
  props(G,R){const pool=new THREE.MeshStandardMaterial({color:0x0e140c,metalness:.9,roughness:.08}),reed=vMat('#6a6a38',{roughness:.9});
    for(let i=0;i<7;i++){const a=R()*TAU,r=6+R()*14,m=addM(G,new THREE.CircleGeometry(1.5+R()*2.5,16),pool,[Math.sin(a)*r,.03,Math.cos(a)*r],[-Math.PI/2,0,0]);m.castShadow=false}
    for(let i=0;i<26;i++){const a=R()*TAU,r=5+R()*18,x=Math.sin(a)*r,z=Math.cos(a)*r;for(let k=0;k<6;k++){const h=1+R()*1.6;addM(G,new THREE.CylinderGeometry(.015,.03,h,3),reed,[x+(R()-.5)*.8,h/2,z+(R()-.5)*.8],[(R()-.5)*.3,0,(R()-.5)*.3])}}
    for(let i=0;i<6;i++){const a=R()*TAU,r=9+R()*12;deadTree(G,Math.sin(a)*r,Math.cos(a)*r,1+R()*.6,'#2a2a1e',R)}},
  make(){const root=new THREE.Group(),cloth=vMat('#1d1f17',{roughness:.95,side:THREE.DoubleSide}),bone=vMat('#d8cfb4',{roughness:.6}),brassD=vMat('#8a6a32',{metalness:.8,roughness:.35}),wood=vMat('#3a2c1e');
    const cg=new THREE.CylinderGeometry(.55,1.55,3.8,16,6,true).toNonIndexed();{const p=cg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<-1.8){p.setY(i,y+Math.random()*.5)}p.setX(i,p.getX(i)+(Math.random()-.5)*.06);p.setZ(i,p.getZ(i)+(Math.random()-.5)*.06)}cg.computeVertexNormals()}
    addM(root,cg,cloth,[0,1.9,0]);addM(root,new THREE.ConeGeometry(.95,1,12),cloth,[0,3.6,0]);const hood=new THREE.Group();hood.position.set(0,4.05,.05);root.add(hood);addM(hood,new THREE.ConeGeometry(.55,1.15,12),cloth,[0,.3,-.05],[.25,0,0]);addM(hood,new THREE.SphereGeometry(.34,12,10),new THREE.MeshBasicMaterial({color:0x000000}),[0,0,.2]);
    const L=new THREE.Group();L.position.set(-.85,3.4,.1);root.add(L);addM(L,new THREE.ConeGeometry(.22,1.3,8),cloth,[0,-.55,.15],[.35,0,.2]);addM(L,new THREE.SphereGeometry(.1,8,6),bone,[.05,-1.15,.45]);
    const staff=new THREE.Group();staff.position.set(.05,-1.15,.45);L.add(staff);addM(staff,new THREE.CylinderGeometry(.045,.05,4.8,6),wood,[0,-.4,0]);addM(staff,new THREE.TorusGeometry(.3,.045,5,14,Math.PI*1.3),wood,[.3,2.05,0],[0,0,.4]);
    const Rt=new THREE.Group();Rt.position.set(.85,3.4,.1);root.add(Rt);addM(Rt,new THREE.ConeGeometry(.22,1.3,8),cloth,[0,-.55,.15],[.35,0,-.2]);const hand=new THREE.Group();hand.position.set(-.05,-1.15,.45);Rt.add(hand);addM(hand,new THREE.SphereGeometry(.1,8,6),bone,[0,0,0]);
    const swing=new THREE.Group();hand.add(swing);for(let i=0;i<6;i++)addM(swing,new THREE.TorusGeometry(.05,.012,4,8),brassD,[0,-.12-i*.15,0],[0,i%2?Math.PI/2:0,0]);const cen=new THREE.Group();cen.position.y=-1.05;swing.add(cen);
    addM(cen,new THREE.IcosahedronGeometry(.25,0),brassD,[0,0,0]);addM(cen,new THREE.ConeGeometry(.16,.22,8),brassD,[0,.26,0]);const ember=addM(cen,new THREE.SphereGeometry(.16,8,6),hdrM(1.4,2.4,.4),[0,0,0]);const cgl=glowSprite([.8,1.6,.3],1.6,.7);cen.add(cgl);
    const sheepM=new THREE.MeshStandardMaterial({color:0x7a8a5a,roughness:1,transparent:true,opacity:.82,flatShading:true}),sheep=[];
    for(let i=0;i<3;i++){const s=new THREE.Group();for(let k=0;k<6;k++)addM(s,new THREE.IcosahedronGeometry(.28+Math.random()*.12,0),sheepM,[(Math.random()-.5)*.5,.55+Math.random()*.2,(Math.random()-.5)*.7]);addM(s,new THREE.SphereGeometry(.17,8,6),vMat('#1a1c14'),[0,.62,.45]);for(const lx of[-.15,.15])for(const lz of[-.22,.22])addM(s,new THREE.CylinderGeometry(.03,.03,.35,4),vMat('#1a1c14'),[lx,.18,lz]);root.add(s);sheep.push({g:s,a:i/3*TAU,on:true})}
    let pops=null,burst=false;const cw=new THREE.Vector3();
    return{root,update(dt,ph,t,time){let ang=Math.sin(time*1.2)*.35,lift=0,sweep=null;sheep.forEach((S,i)=>{if(!S.on)return;S.a+=dt*.35;const r=2.6+Math.sin(time+i)*.3;S.g.position.set(Math.sin(S.a)*r,Math.abs(Math.sin(time*3+i))*.12,Math.cos(S.a)*r);S.g.rotation.y=S.a+Math.PI/2});
      if(ph==='atk'){lift=clamp(t/.4,0,1);if(t>.4&&t<2.3)sweep=(t-.4)/1.9*TAU*1.15}
      Rt.rotation.set(-.4*lift,0,0);if(sweep!=null){Rt.rotation.set(-1.3,0,0);swing.rotation.set(0,0,0);hand.rotation.set(0,0,0);root.rotation.y=-sweep*.35;swing.rotation.x=1.3;swing.rotation.z=Math.sin(sweep)*1.1;swing.rotation.x=1.3+Math.cos(sweep)*.6}else{swing.rotation.set(ang*.3,0,ang);root.rotation.y=damp(root.rotation.y,0,3,dt)}
      cen.getWorldPosition(cw);if(Math.random()<(sweep!=null?1:.12))puff(cw.x,cw.y,cw.z,{n:sweep!=null?2:1,c:[.32,.44,.12],sp:sweep!=null?2.4:.3,up:.3,size:sweep!=null?2.2:.6,grow:sweep!=null?3.2:2.4,life:sweep!=null?3.4:2,a:sweep!=null?.5:.35});
      if(sweep!=null&&Math.random()<.8)emit(cw.x,cw.y,cw.z,{n:2,c:[1.4,2.4,.4],sp:2.4,up:.4,life:2.2,size:.12,grav:.15,spread:.6});
      ember.material.color.setRGB(1.4,2.4+(sweep!=null?1:0),.4);
      if(ph==='atk'&&t>=2.3&&!pops){pops=[];for(let i=0;i<16;i++){const a=i/16*TAU*1.6,r=1.6+i*.42;pops.push({x:Math.sin(a)*r,z:Math.cos(a)*r,t:2.3+i*.05,on:false})}}
      if(pops)for(const p of pops)if(!p.on&&t>=p.t){p.on=true;emit(p.x,.8+Math.random(),p.z,{n:18,c:[1.6,2.6,.5],sp:3,up:1.2,life:.7,size:.16,grav:-1.5});puff(p.x,.8,p.z,{n:2,c:[.36,.48,.14],sp:1.2,up:.6,size:1.8,life:2,a:.45});if(Math.random()<.4)Snd.pop()}
      if(ph==='atk'&&t>=2.35&&!burst){burst=true;sheep.forEach(S=>{S.on=false;S.g.visible=false;const p=S.g.position;puff(p.x,.7,p.z,{n:8,c:[.4,.5,.2],sp:2,up:.8,size:2,life:2.6,a:.6});emit(p.x,.7,p.z,{n:24,c:[1.4,2.4,.4],sp:3.5,up:1,life:1,size:.14,grav:-1})})}}}}},

/* ---------- 6 · Ictus, the Storm Synapse ---------- */
{id:'ictus',name:'Ictus',title:'The Storm Synapse',sym:'Seizure',place:'the Stormspine cliffs',bearing:'out over the eastern sea',atk:'Misfire',
  line:'A single thought that fired once and never stopped. It hangs over the cliffs, flickering.',
  note:'It nails lightning to the ground, then lets it jump wherever it likes.',
  env:{top:[.02,.015,.05],hor:[.24,.18,.38],bot:[.12,.1,.16],fog:[.16,.13,.24],fd:.032,g1:'#3a3842',g2:'#25242c',key:[.7,.6,1],ki:1.5,kd:[.5,.7,-.3],hs:[.4,.35,.6],hg:[.12,.1,.15],hi:.8,ex:.98,amb:{c:[1.2,1.1,2],dir:-1,rate:50,rain:true}},
  props(G,R){for(let i=0;i<14;i++){const a=R()*TAU,r=8+R()*16,h=3+R()*8,x=Math.sin(a)*r,z=Math.cos(a)*r;addM(G,jitter(new THREE.ConeGeometry(1+R()*1.2,h,6,3).toNonIndexed(),.25,i),vMat('#2c2b33',{roughness:.85}),[x,h/2-.3,z],[(R()-.5)*.2,R()*3,(R()-.5)*.2])}
    for(let i=0;i<12;i++){const a=R()*TAU,r=5+R()*14;propRock(G,Math.sin(a)*r,Math.cos(a)*r,.5+R(),'#34323b',R)}},
  make(){const root=new THREE.Group(),soma=new THREE.Group();soma.position.y=3.7;root.add(soma);
    const memb=new THREE.MeshStandardMaterial({color:0x8a5cff,roughness:.2,transparent:true,opacity:.42,emissive:new THREE.Color(.25,.08,.6),depthWrite:false,side:THREE.DoubleSide,flatShading:true}),nucM=hdrM(2.2,1.6,3.2),dend=vMat('#5a3aa8',{emissive:new THREE.Color(.22,.08,.5),roughness:.4}),tipM=hdrM(1.8,1.3,3.2);
    addM(soma,new THREE.IcosahedronGeometry(1,2),memb,[0,0,0]).castShadow=false;const nuc=addM(soma,new THREE.IcosahedronGeometry(.38,1),nucM,[0,.05,0]);addM(soma,new THREE.SphereGeometry(.12,8,6),hdrM(3.5,3.2,4),[.12,.12,.25]);const sg=glowSprite([1,.6,2.2],4,.7);soma.add(sg);
    const tips=[];const R=mulberry(61);
    const tree=(o,dir,len,r,d,B)=>{const e=[o[0]+dir[0]*len,o[1]+dir[1]*len,o[2]+dir[2]*len];B.push(part(rodGeo(o,e,r,r*.65,5),'#5a3aa8',{seed:(R()*999)|0}));if(d>=3){tips.push(e);return}for(let i=0;i<2;i++){const a=R()*TAU,sp=.5+R()*.4;let nd=[dir[0]+Math.sin(a)*sp,dir[1]+Math.cos(a)*sp*.6+.15,dir[2]+Math.cos(a)*sp];const l=Math.hypot(...nd);nd=nd.map(v=>v/l);tree(e,nd,len*.72,r*.62,d+1,B)}};
    const dendG=new THREE.Group();soma.add(dendG);for(let i=0;i<7;i++){const a=i/7*TAU,el=.3+R()*.6,dir=[Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)],B=[];tree([dir[0]*.9,dir[1]*.9,dir[2]*.9],dir,.9,.11,0,B);const m=new THREE.Mesh(mergeGeometries(B),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.4,emissive:new THREE.Color(.2,.07,.45)}));m.castShadow=true;dendG.add(m)}
    for(const p of tips)addM(dendG,new THREE.SphereGeometry(.07,6,4),tipM,p);
    let prev=[0,-.95,0];for(let i=0;i<5;i++){const n=[Math.sin(i*1.3)*.25,-.95-(i+1)*.55,Math.cos(i*.9)*.15];addM(soma,new THREE.CapsuleGeometry(.15,.32,3,8),dend,[(prev[0]+n[0])/2,(prev[1]+n[1])/2,(prev[2]+n[2])/2]);prev=n}
    for(let i=0;i<4;i++){const a=i/4*TAU,e=[prev[0]+Math.sin(a)*.6,prev[1]-.5,prev[2]+Math.cos(a)*.6];addM(soma,rodGeo(prev,e,.05,.03,5),dend);addM(soma,new THREE.SphereGeometry(.06,6,4),tipM,e)}
    const bolts=[];const nodes=[];let nodeM=[],discharged=false,nextJump=0;const sc=()=>root.parent;const getB=()=>{let b=bolts.find(b=>b.life<=0);if(!b){b=new Bolt(sc(),[1.8,1.3,3.4],.06);bolts.push(b);vfx({update(d){b.update(d,camera.position)},dispose(){b.dispose()}})}return b};
    const tipW=i=>dendG.localToWorld(_t1.set(...tips[i%tips.length])).clone();
    return{root,update(dt,ph,t,time){soma.position.y=3.7+Math.sin(time*1.2)*.15;dendG.rotation.y=Math.sin(time*.4)*.2;const nb=ph==='atk'?(t<2.6?1.8:2.6):1;nuc.material.color.setRGB(2.2*nb,1.6*nb,3.2*nb);sg.material.opacity=Math.min(1,.5+nb*.2);
      if(Math.random()<(ph==='atk'&&t<.7?.6:.05)){const i=(Math.random()*tips.length)|0,j=(Math.random()*tips.length)|0;if(i!==j)getB().fire(tipW(i),tipW(j),.12,.25)}
      if(ph!=='atk')return;
      for(let i=0;i<5;i++){const tt=.75+i*.12;if(t>=tt&&nodes.length===i){const a=i/5*TAU+.3,p=V3(Math.sin(a)*5.2,.05,Math.cos(a)*5.2);nodes.push(p);getB().fire(soma.getWorldPosition(new THREE.Vector3()),p,.3,1.4);emit(p.x,.3,p.z,{n:30,c:[1.8,1.3,3.4],sp:4,up:2,life:.6,size:.16,grav:-6});
        const d=new THREE.Mesh(new THREE.CircleGeometry(.6,20),addFx(1.4,1,2.8));d.rotation.x=-Math.PI/2;d.position.copy(p);d.position.y=.06;d.userData.noForm=true;sc().add(d);nodeM.push(d);Snd.zap();Vision.flash(.5)}}
      nodeM.forEach((d,i)=>{d.material.opacity=.6+Math.sin(time*30+i)*.4});
      if(t>1.3&&t<2.6&&t>=nextJump&&nodes.length){nextJump=t+.05+Math.random()*.16;const a=nodes[(Math.random()*nodes.length)|0],b=Math.random()<.3?soma.getWorldPosition(new THREE.Vector3()):nodes[(Math.random()*nodes.length)|0];if(a!==b){getB().fire(a.clone().setY(.2),b.y>1?b:b.clone().setY(.2),.12,.9);emit(a.x,.3,a.z,{n:8,c:[1.8,1.4,3.4],sp:3,up:1.5,life:.4,size:.12,grav:-5});if(Math.random()<.5)Snd.zap();if(Math.random()<.3)Vision.flash(.3)}}
      if(t>=2.6&&!discharged){discharged=true;const c=soma.getWorldPosition(new THREE.Vector3());for(const n of nodes){const b=getB();b.st.w=.14;b.fire(n,c,.4,1)}flashFx(sc(),c,[2.4,1.8,4],14,.7);ringFx(sc(),V3(0,.08,0),[1.6,1.2,3.2],.5,13,1);Snd.thunder();Vision.flash(1);G.trauma=1}
      if(t>3&&nodeM.length){nodeM.forEach(d=>{sc().remove(d);d.geometry.dispose();d.material.dispose()});nodeM=[]}}}}},

/* ---------- 7 · Lacuna, the Unremembering ---------- */
{id:'lacuna',name:'Lacuna',title:'The Unremembering',sym:'Amnesia',place:'the Drowned Library',bearing:'south, past the river mouths',atk:'Forget',
  line:'A statue of someone no one can recall. Where its head should be there is only a hole.',
  note:'What it takes is not destroyed. It is simply no longer there, and no one remembers it was.',
  env:{top:[.01,.01,.04],hor:[.16,.14,.34],bot:[.08,.08,.14],fog:[.1,.1,.2],fd:.03,g1:'#2a2c3a',g2:'#1c1d28',key:[.75,.75,1],ki:1.6,kd:[-.3,.8,.4],hs:[.4,.4,.65],hg:[.1,.1,.16],hi:.85,ex:.98,water:true,amb:{c:[2,1.6,.8],dir:1,rate:12}},
  props(G,R){const wood=vMat('#3a2a1e'),marble=vMat('#cfcac0',{roughness:.4}),books=['#6e2a24','#2f4a5a','#5a4a24','#3a5a32','#4a2a4a'];
    for(let i=0;i<7;i++){const a=R()*TAU,r=7+R()*12,S=new THREE.Group();S.position.set(Math.sin(a)*r,0,Math.cos(a)*r);S.rotation.set(0,R()*3,R()<.5?(R()-.5)*1.2:0);G.add(S);S.userData.r=r;addM(S,new THREE.BoxGeometry(2.2,2.8,.5),wood,[0,1.2,0]);for(let k=0;k<12;k++)addM(S,new THREE.BoxGeometry(.12,.5,.36),vMat(books[k%5]),[-.9+(k%6)*.32,.6+Math.floor(k/6)*.9,.1],[0,0,(R()-.5)*.3])}
    for(let i=0;i<8;i++){const a=R()*TAU,r=5+R()*14,h=1+R()*4,C=addM(G,new THREE.CylinderGeometry(.4,.45,h,10),marble,[Math.sin(a)*r,h/2-.3,Math.cos(a)*r],[(R()-.5)*.2,0,(R()-.5)*.2]);C.userData.r=r}
    for(let i=0;i<24;i++){const a=R()*TAU,r=2.5+R()*10,p=addM(G,new THREE.PlaneGeometry(.3,.4),vMat('#efe6d2',{side:THREE.DoubleSide,flatShading:false}),[Math.sin(a)*r,.5+R()*2.5,Math.cos(a)*r],[R()*3,R()*3,R()*3]);p.userData.r=r;p.userData.page=true}},
  make(){const root=new THREE.Group(),marble=vMat('#ebe7de',{roughness:.32,flatShading:false}),gold=vMat('#d9a84a',{metalness:.9,roughness:.22}),voidM=new THREE.MeshBasicMaterial({color:0x000000}),R=mulberry(71),chunks=[];
    const tiers=[[0,1.2,1.05,.86,10],[1.34,2.3,.82,.62,10],[2.44,3.12,.6,.42,9]];
    tiers.forEach(([y0,y1,rb,rt,n],ti)=>{const skip=new Set([(R()*n)|0,((R()*n)|0)]);for(let i=0;i<n;i++){if(skip.has(i))continue;const th=TAU/n,m=addM(root,new THREE.CylinderGeometry(rt,rb,y1-y0,2,1,false,i*th,th*.96),marble,[0,(y0+y1)/2,0]);if(R()<.25){m.userData.off=V3(Math.sin(i*th+th/2)*.15,R()*.1,Math.cos(i*th+th/2)*.15);chunks.push(m)}}
      addM(root,new THREE.RingGeometry(rt*.2,rt,n),gold,[0,y1+.005,0],[-Math.PI/2,0,0]).castShadow=false});
    const arm=new THREE.Group();arm.position.set(.55,2.95,0);root.add(arm);addM(arm,new THREE.CylinderGeometry(.11,.09,.9,8),marble,[.1,-.4,.2],[.7,0,.3]);const book=new THREE.Group();book.position.set(.15,-.75,.65);arm.add(book);
    for(const s of[-1,1]){addM(book,new THREE.BoxGeometry(.34,.03,.48),vMat('#f4ede0',{flatShading:false}),[s*.17,0,0],[0,0,s*.18]);addM(book,new THREE.BoxGeometry(.35,.012,.49),gold,[s*.17,-.022,0],[0,0,s*.18])}
    const ghostHand=addM(root,new THREE.SphereGeometry(.1,8,6),marble,[-.75,2.35,.4],null,[1,1.3,.7]);addM(root,new THREE.CylinderGeometry(.16,.2,.12,10),marble,[0,3.2,0]);
    const head=new THREE.Group();head.position.y=3.8;root.add(head);const vo=addM(head,new THREE.SphereGeometry(.46,24,18),voidM,[0,0,0]);vo.castShadow=false;
    const disk=new THREE.Group();disk.rotation.x=1.25;head.add(disk);const ch='ABEGKMRSTW0123456789{}<>?';const glyphs=[];for(let i=0;i<18;i++){const s=textSprite(ch[(R()*ch.length)|0],[2.2,1.6,.6],.2);s.userData.noForm=false;s.userData.a=i/18*TAU;s.userData.r=.75+R()*.35;disk.add(s);glyphs.push(s)}
    const rim=addM(disk,new THREE.RingGeometry(.58,.62,48),addFx(2.4,1.7,.6),[0,0,0]);
    let hole=null,flashed=false,drawn=[];const sc=()=>root.parent;
    return{root,update(dt,ph,t,time){chunks.forEach((m,i)=>{const o=m.userData.off;m.position.set(o.x*(1+Math.sin(time+i)),(m.userData.y0??(m.userData.y0=m.position.y))+o.y*Math.sin(time*1.3+i),o.z*(1+Math.sin(time+i)))});
      ghostHand.position.y=2.35+Math.sin(time*1.6)*.06;let grow=1,spin=.5;
      if(ph==='atk'){grow=t<.6?1+.5*easeOut(t/.6):t<2?1.5:Math.max(1,1.5-(t-2)*.8);spin=t<2?2+t*3:.5;
        if(t>.6&&t<2){for(let k=0;k<3;k++){const a=Math.random()*TAU,r=6+Math.random()*3,y=.2+Math.random()*3,x=Math.sin(a)*r,z=Math.cos(a)*r,hx=0,hy=3.8,hz=0,L=1.1;emit(x,y,z,{n:1,c:Math.random()<.6?[2.4,1.8,.7]:[1.6,1.6,1.8],sp:0,up:0,vx:(hx-x)/L*fxk(L),vz:(hz-z)/L*fxk(L),grav:(hy-y)*2/(L*L),life:L,size:.13,spread:.1})}
          if(!hole){hole=new THREE.Group();const d=addM(hole,new THREE.CircleGeometry(1,48),voidM,[0,.05,0],[-Math.PI/2,0,0]);d.castShadow=false;addM(hole,new THREE.RingGeometry(.96,1.02,64),addFx(2.6,1.8,.6),[0,.06,0],[-Math.PI/2,0,0]);hole.userData.noForm=true;sc().add(hole);Snd.forget()}
          const hr=Math.max(.01,clamp((t-.8)/1.2,0,1)*5.6);hole.scale.set(hr,1,hr);
          const pr=Vision.props;if(pr)pr.traverse(o=>{if(o.userData.r!=null&&o.visible){const p=o.getWorldPosition(_t1);const d=Math.hypot(p.x,p.z);if(o.userData.page&&d<9&&!drawn.includes(o))drawn.push(o);else if(!o.userData.page&&d<hr+.4){o.visible=false;emit(p.x,1,p.z,{n:14,c:[2.4,1.8,.7],sp:1.5,up:1,life:.8,size:.12,grav:1})}}})}
        for(const pg of drawn){if(!pg.visible)continue;const p=pg.position;p.x=damp(p.x,0,1.8,dt);p.z=damp(p.z,0,1.8,dt);p.y=damp(p.y,3.8,1.8,dt);pg.rotation.x+=dt*4;if(Math.hypot(p.x,p.y-3.8,p.z)<.6)pg.visible=false}
        if(t>=2&&!flashed){flashed=true;flashFx(sc(),V3(0,3.8,0),[3,3,3.2],16,.8);Vision.flash(.8);glyphs.forEach(g=>{const w=g.getWorldPosition(new THREE.Vector3());emit(w.x,w.y,w.z,{n:6,c:[2.4,1.8,.7],sp:4,up:1,life:1,size:.14,grav:-1})});Snd.thud()}}
      vo.scale.setScalar(grow);disk.rotation.z+=dt*spin;rim.material.opacity=.7+Math.sin(time*3)*.3;glyphs.forEach(g=>{const a=g.userData.a+time*.4;g.position.set(Math.cos(a)*g.userData.r*grow,Math.sin(a)*g.userData.r*grow,0);g.material.opacity=ph==='atk'&&t>2&&t<2.8?Math.max(0,1-(t-2)*2):1})}}}},

/* ---------- 8 · Exsanguis, the Leech Cardinal ---------- */
{id:'exsanguis',name:'Exsanguis',title:'The Leech Cardinal',sym:'Bloodletting',place:'the Crimson Orchards',bearing:'west, along the old vine roads',atk:'The Letting',
  line:'It promises a cure by draining what is sick. It has never once found anything that was not.',
  note:'It opens the ground with its lancets and drinks what comes up into its glass phials.',
  env:{top:[.04,.005,.01],hor:[.5,.1,.12],bot:[.22,.05,.05],fog:[.28,.06,.07],fd:.034,g1:'#3a1a1a',g2:'#261010',key:[1,.72,.7],ki:1.7,kd:[-.5,.6,-.4],hs:[.6,.35,.35],hg:[.2,.06,.06],hi:.8,ex:1.08,amb:{c:[2.4,.4,.4],dir:1,rate:14}},
  props(G,R){const cry=vMat('#7a0c16',{metalness:.3,roughness:.15,emissive:new THREE.Color(.3,0,.03)});for(let row=-2;row<=2;row++)for(let k=0;k<5;k++){if(Math.abs(row)<1&&k<2)continue;const x=row*5.5+(R()-.5),z=-6-k*5.5+(R()-.5)*1.5;deadTree(G,x+(row===0?0:0),z+(row?0:-6),.9+R()*.5,'#2a1414',R)}
    for(let i=0;i<9;i++){const a=R()*TAU,r=7+R()*13,x=Math.sin(a)*r,z=Math.cos(a)*r;for(let k=0;k<4;k++)addM(G,shardGeo(.22,.7+R()*.8,.05,i*7+k),cry,[x+(R()-.5)*.8,.3,z+(R()-.5)*.8],[(R()-.5)*.8,R()*3,(R()-.5)*.8])}},
  make(){const root=new THREE.Group(),crim=vMat('#7a1018',{roughness:.45,metalness:.1}),crimD=vMat('#4a0a10',{roughness:.6,side:THREE.DoubleSide}),leech=new THREE.MeshStandardMaterial({color:0x3a0a10,roughness:.22,metalness:.2,envMapIntensity:1.3}),ivory=vMat('#ebdfc8',{roughness:.5}),gold=vMat('#c9983e',{metalness:.9,roughness:.3}),silver=vMat('#dde2e8',{metalness:1,roughness:.12});
    const coil=new THREE.Group();root.add(coil);[[.25,1.15,.3],[.62,.98,.26],[.96,.8,.23]].forEach(([y,r,tb],i)=>addM(coil,new THREE.TorusGeometry(r,tb,10,24),leech,[0,y,0],[Math.PI/2,0,i*.6]));addM(root,new THREE.CylinderGeometry(.42,.6,.6,12),leech,[0,1.3,0]);
    addM(root,new THREE.CylinderGeometry(.45,1.0,2.0,14),crim,[0,2.15,0]);addM(root,new THREE.CylinderGeometry(.62,1.25,2.1,16,1,true,Math.PI*.6,Math.PI*.8),crimD,[0,2.1,0]);
    for(let i=0;i<14;i++){const a=i/14*TAU;addM(root,new THREE.ConeGeometry(.1,.3,4),ivory,[Math.sin(a)*.45,3.18,Math.cos(a)*.45],[Math.cos(a)*1.2,0,-Math.sin(a)*1.2])}
    const head=new THREE.Group();head.position.y=3.55;root.add(head);addM(head,new THREE.SphereGeometry(.3,16,12),ivory,[0,0,0],null,[.9,1.1,.9]);addM(head,new THREE.TorusGeometry(.09,.03,6,14),vMat('#2a0608'),[0,-.04,.26]);
    for(const s of[-1,1]){addM(head,new THREE.BoxGeometry(.5,1.05,.05),crim,[0,.72,s*.07],[s*.14,0,0]);addM(head,new THREE.BoxGeometry(.52,.06,.07),gold,[0,.35,s*.08],[s*.14,0,0])}addM(head,new THREE.SphereGeometry(.08,8,6),hdrM(2.4,.25,.3),[0,.7,.18],null,[1,1.4,.6]);
    const arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*.55,3.0,.05);root.add(sh);addM(sh,new THREE.ConeGeometry(.2,1.2,8),crim,[0,-.55,.1],[.3,0,s*.15]);const hand=new THREE.Group();hand.position.set(s*.08,-1.1,.35);sh.add(hand);
      for(const o of[-.05,.05])addM(hand,new THREE.ConeGeometry(.025,.95,4),silver,[o,-.4,0],[Math.PI,0,0]);arms.push({sh,s})}
    const vials=[],vg=new THREE.Group();vg.position.y=2.6;root.add(vg);const glass=new THREE.MeshStandardMaterial({color:0xffe8e8,roughness:.05,transparent:true,opacity:.32,depthWrite:false,envMapIntensity:2});
    for(let i=0;i<6;i++){const v=new THREE.Group();vg.add(v);addM(v,new THREE.CylinderGeometry(.11,.11,.5,10),glass,[0,0,0]).castShadow=false;addM(v,new THREE.CylinderGeometry(.07,.08,.1,8),vMat('#6a4a2a'),[0,.3,0]);const lg=new THREE.CylinderGeometry(.09,.09,1,10);lg.translate(0,.5,0);const liq=addM(v,lg,hdrM(2,.12,.16),[0,-.24,0],null,[1,.12,1]);v.userData={a:i/6*TAU,liq};vials.push(v)}
    let sp=null,sh=false,fill=.12,stab=false;const sc=()=>root.parent;
    return{root,update(dt,ph,t,time){coil.rotation.y=Math.sin(time*.6)*.15;coil.scale.set(1+Math.sin(time*1.4)*.03,1,1+Math.cos(time*1.4)*.03);head.rotation.z=Math.sin(time*.7)*.06;let up=0,down=0,glow=1;
      vials.forEach((v,i)=>{const a=v.userData.a+time*.5;v.position.set(Math.sin(a)*1.55,Math.sin(time*1.5+i)*.15,Math.cos(a)*1.55);v.userData.liq.scale.y=Math.max(.02,fill*.48)});
      if(ph==='atk'){up=t<.6?easeOut(t/.6):0;down=t>=.6?Math.min(1,(t-.6)/.08):0;if(t>.6&&!stab){stab=true;G.trauma=Math.min(1,G.trauma+.5);Snd.slam();emit(0,.2,1.3,{n:30,c:[2.4,.2,.25],sp:4,up:3,grav:-9,life:.9,size:.16})}
        if(!sp&&t>=.62){const L=[],RR=mulberry(8),cryM=new THREE.MeshStandardMaterial({color:0x8a0c18,metalness:.35,roughness:.12,flatShading:true,emissive:new THREE.Color(.45,0,.05),envMapIntensity:1.5});
          for(let k=0;k<5;k++){const a=(k-2)*.45;for(let d=1.4;d<9.5;d+=.55){const j=(RR()-.5)*.5;L.push({x:Math.sin(a)*d+Math.cos(a)*j,z:Math.cos(a)*d-Math.sin(a)*j,y:-.15,s:(1.5-d*.07)*(.7+RR()*.6),w:.24+RR()*.12,rx:(RR()-.5)*.6+Math.cos(a)*.3,rz:(RR()-.5)*.6-Math.sin(a)*.3,ry:RR()*3,t0:.62+d*.085,t1:2.4+d*.03})}}
          const g=new THREE.OctahedronGeometry(1,0);g.scale(.5,1,.5);g.translate(0,.75,0);sp=new Spikes(sc(),g,cryM,L);sp.t=t;vfx(sp);sp.em=new Set();Snd.crystal()}
        if(sp){for(let i=0;i<sp.list.length;i++){const s=sp.list[i];if(!sp.em.has(i)&&t>=s.t0){sp.em.add(i);if(i%2===0)emit(s.x,.4,s.z,{n:4,c:[2.4,.15,.25],sp:2,up:2.5,life:.6,size:.12,grav:-7})}}
          if(t>1.5&&t<2.6){fill=lerp(.12,1,(t-1.5)/1.1);for(let k=0;k<4;k++){const s=sp.list[(Math.random()*sp.list.length)|0],v=vials[(Math.random()*6)|0].getWorldPosition(_t1),L=.7;emit(s.x,.6,s.z,{n:1,c:[2.6,.2,.3],sp:0,up:0,vx:(v.x-s.x)/L*fxk(L),vz:(v.z-s.z)/L*fxk(L),grav:(v.y-.6)*2/(L*L),life:L,size:.12,spread:.2})}}
          if(t>=2.4&&!sh){sh=true;for(let i=0;i<sp.list.length;i+=3){const s=sp.list[i];puff(s.x,.4,s.z,{n:1,c:[.28,.05,.06],up:.6,size:1.2,life:1.6,a:.5})}}}
        glow=t>2.6?2.2:1}
      else fill=damp(fill,.12,.5,dt);
      for(const A of arms){A.sh.rotation.set(-2.4*up+.4*down,0,A.s*.1)}vials.forEach(v=>v.userData.liq.material.color.setRGB(2*glow,.12*glow,.16*glow))}}}}];
