
/* ===================== the monsters =====================
   Everyone in G.P.T.'s service is a monster behind a fixed, happy smile. The models are made in Blender
   (art/monsters.blend) and shipped as models/monsters.glb.gz, baked into the page.
   Each monster is one smooth skin on a skeleton, so elbows, knees and tails bend cleanly and a whole monster costs
   two or three draw calls. All of them share one mesh in the file: colours live in the vertices (sRGB bytes), _TYPE says
   whose vertex it is, and the skeletons are in the node's "art" extra: per monster its build (d) and its bones
   [name, parent, resting place, modelling pose, 1 if the game's own rig doesn't have it].
   The two-legged ones hang on the same bones as the Warden, so every attack animation works on them; their extra
   bones (jaws, capes, a nightcap) move on their own in monLife. Beasts, the peacock and the sky dragon have their own poses.
   Until the models have decoded, or if they fail to, the older hand-built bodies in p9n stand in. */
const MON={ready:false,types:{}};
const MONM={};
function monMats(){if(!MONM.cloth){MONM.cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.6,side:THREE.DoubleSide});
  MONM.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.72,envMapIntensity:1.1,side:THREE.DoubleSide});
  MONM.glow=new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(2.6,2.6,2.6)})}return MONM}
async function loadMonsters(){const el=document.getElementById('monsterModels'),b64=(el?.textContent||'').replace(/\s+/g,'');if(!b64)return;
  try{const[{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js')]);
    const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const zip=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),bin=await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),gltf=await L.parseAsync(bin,'');
    gltf.scene.updateMatrixWorld(true);let meta=null;gltf.scene.traverse(o=>{if(!meta&&o.userData&&o.userData.art)meta=JSON.parse(o.userData.art)});if(!meta)throw new Error('no skeletons');
    const names=Object.keys(meta),nm=new THREE.Matrix3(),v3=new THREE.Vector3(),B={};
    gltf.scene.traverse(o=>{if(!o.isMesh)return;const cat=o.material.name,G=o.geometry,A=G.attributes,ix=G.index,ty=A._type;nm.getNormalMatrix(o.matrixWorld);
      for(let t=0;t<ix.count;t++){const v=ix.getX(t),n=names[Math.round(ty.getX(v))],T=B[n]||(B[n]={}),b=T[cat]||(T[cat]={map:new Map(),pos:[],nor:[],col:[],si:[],sw:[],idx:[]});
        let k=b.map.get(v);if(k==null){k=b.map.size;b.map.set(v,k);v3.fromBufferAttribute(A.position,v).applyMatrix4(o.matrixWorld);b.pos.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(A.normal,v);if(v3.lengthSq()>.1)v3.applyMatrix3(nm).normalize();else b.hard=true;b.nor.push(v3.x,v3.y,v3.z);
          for(const c of[A.color.getX(v),A.color.getY(v),A.color.getZ(v)])b.col.push(c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4));
          b.si.push(A.skinIndex.getX(v),A.skinIndex.getY(v),A.skinIndex.getZ(v),A.skinIndex.getW(v));b.sw.push(A.skinWeight.getX(v),A.skinWeight.getY(v),A.skinWeight.getZ(v),A.skinWeight.getW(v))}
        b.idx.push(k)}});
    for(const n of names){const m=meta[n],T={k:m.k,d:m.d,bones:[],geo:{},inv:[]},ak=m.k==='hum'?m.d.armK:1;
      // the arms are stretched by the rig itself (armK), so their modelling pose carries the same stretch
      for(const[b,p,at,M,ex]of m.b){const mx=new THREE.Matrix4().set(...M,0,0,0,1);let q=b,arm=false;while(q){if(/^sh[LR]$/.test(q))arm=true;q=(m.b.find(z=>z[0]===q)||[])[1]}if(arm&&ak!==1)mx.scale(v3.set(ak,ak,ak));
        T.bones.push({n:b,p,at,ex:!!ex,arm});T.inv.push(mx.invert())}
      for(const cat in B[n]){const b=B[n][cat],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
        g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(b.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(b.sw,4));g.setIndex(b.idx);if(b.hard)monNormals(g);g.userData.shared=true;T.geo[cat]=g}
      MON.types[n]=T}
    MON.ready=true}catch(e){console.warn('monster models failed to load; using the older bodies',e)}}
// hard parts (armour, horns, masks) come without normals, already split along their edges: average the faces round each corner
function monNormals(g){const p=g.attributes.position,n=g.attributes.normal,ix=g.index,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),need=new Uint8Array(n.count);for(let i=0;i<n.count;i++)need[i]=n.getX(i)===0&&n.getY(i)===0&&n.getZ(i)===0?1:0;
  for(let t=0;t<ix.count;t+=3){const i=ix.getX(t),j=ix.getX(t+1),k=ix.getX(t+2);if(!need[i])continue;a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j).sub(a);c.fromBufferAttribute(p,k).sub(a);b.cross(c);for(const v of[i,j,k])n.setXYZ(v,n.getX(v)+b.x,n.getY(v)+b.y,n.getZ(v)+b.z)}
  for(let i=0;i<n.count;i++)if(need[i]){a.fromBufferAttribute(n,i).normalize();n.setXYZ(i,a.x,a.y,a.z)}}
loadMonsters();
const monHas=t=>MON.ready&&!!MON.types[t];
// a monster's rig: the bones the poses expect, plus its own, with the skin bound to them
function monRig(type){const A=MON.types[type],d=A.d,mk=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);if(p)p.add(o);return o},root=new THREE.Group(),bones={};let r;
  if(A.k==='hum'){const tk=d.tk||1,body=mk(root,0,0,0),pelvis=mk(body,0,d.hip-.67,0),hips=mk(pelvis,0,.67,0),spine=mk(hips,0,.06*tk,0),chest=mk(spine,0,.3*tk,0),neck=mk(chest,0,.2*tk,0),head=mk(neck,0,.1*tk,0);Object.assign(bones,{hips,chest,head});
    const arm=s=>{const g=s==='L'?1:-1,sh=mk(chest,g*d.shx*Math.max(1,d.w*.92),.1*tk,0);sh.scale.setScalar(d.armK);const el=mk(sh,0,-.28,0),hand=mk(el,0,-.26,0);bones['sh'+s]=sh;bones['el'+s]=el;return{sh,el,hand}},
      leg=s=>{const g=s==='L'?1:-1,th=mk(body,g*d.hx*d.w,d.hip,0),kn=mk(th,0,-d.th,0);bones['th'+s]=th;bones['kn'+s]=kn;th.userData.l=d.th;kn.userData.l=d.sn;return[th,kn]},L=arm('L'),R=arm('R'),legs={L:leg('L'),R:leg('R')};
    r={type,root,body,pelvis,hips,spine,chest,neck,head,L,R,legs,hum:true,robe:d.robe,hunch:d.hunch,crouch:d.crouch,by:d.hip,upper:chest,face:head,anim:[],pill:false,phase:Math.random()*6,seed:Math.random()*9,t:0,amp:0,_rx:0,_rz:0,_ry:0,_lift:0,_sq:0,_sy:0,_dz:0,_free:false,shield:!!d.shield,drum:!!d.drum}}
  else{const body=mk(root,0,0,0);r={type,root,body,phase:Math.random()*6,seed:Math.random()*9,amp:0,mon:A.k,beast:A.k==='beast'?type:null}}
  // the monster's own bones: where they rest, measured from their parent
  const at={};for(const b of A.bones)at[b.n]=b.at;
  for(const b of A.bones){if(bones[b.n])continue;const p=b.p?bones[b.p]:r.body,q=b.p?at[b.p]:[0,0,0],k=b.arm&&A.k==='hum'?1/d.armK:1;bones[b.n]=mk(p,(b.at[0]-q[0])*k,(b.at[1]-q[1])*k,(b.at[2]-q[2])*k)}
  r.b=bones;r.d=d;r.cape=bones.cape;
  root.updateMatrixWorld(true);const sk=new THREE.Skeleton(A.bones.map(b=>bones[b.n]),A.inv),F=monMats(),I=new THREE.Matrix4();r.skel=sk;
  for(const cat of['cloth','metal','glow']){if(!A.geo[cat])continue;let mt=F[cat];if(cat==='glow'&&/^herald|^tyrant/.test(type))mt=r.glowM=mt.clone();const m=new THREE.SkinnedMesh(A.geo[cat],mt);m.bind(sk,I);m.castShadow=cat!=='glow';m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),d.reach||2.4);root.add(m)}
  return r}
/* ----- how the beasts move -----
   Legs in two pieces: the upper swings, the lower folds as the foot comes forward. The spine leans into a bite, the
   jaw opens on the wind-up and snaps shut on the strike. */
const wob=(t,a,s)=>Math.sin(t*a+s);
function monPose(f,dt,time){if(f.rig.mon==='serpent')return serpentPose(f,dt,time);if(f.rig.mon==='bird')return birdPose(f,dt,time);const r=f.rig,b=r.b,big=monBig(f),run=Math.min(1.5,f.sp),k=damp(r.amp,run,8,dt);r.amp=k;r.phase+=dt*(3.5+k*9.5)*(big?.55:1);const p=r.phase,g=Math.min(1,k*1.4),still=1-Math.min(1,k*3);
  // a trot: opposite corners move together; at a run the pairs close up into a bound
  const bound=sstep(.9,1.35,k)*.8,leg=(U,L,ph,hind)=>{const s=Math.sin(ph),lift=Math.max(0,Math.cos(ph));b[U].rotation.set(-s*.62*g+(hind?.05:0),0,0);b[L].rotation.set((hind?.95:.8)*lift*g+.04,0,0)};
  leg('fL','gL',p,0);leg('fR','gR',p+Math.PI*(1-bound*.8),0);leg('bL','cL',p+Math.PI*(1-bound*.35),1);leg('bR','cR',p+Math.PI*bound*.9,1);
  let lean=0,lift=0,lunge=0,jaw=.05+still*.03*Math.max(0,wob(time,2.4,r.seed)),nk=0,hd=0;
  if(f.atk&&!big){const w=f.atk.wind||.4,u=f.actT/w;if(f.atk.charge){lean=u<1?.12*u:-.05;nk=u<1?.35*u:.42;hd=.15;jaw=.12;if(u<1){b.fR.rotation.x=-.5*Math.abs(Math.sin(f.actT*11));b.gR.rotation.x=.9*Math.abs(Math.sin(f.actT*11))}}
    else if(u<1){const e=easeOut(u);lean=-.16*e;nk=-.35*e;jaw=.75*e;lunge=-.14*e;b.fL.rotation.x-=.25*e;b.fR.rotation.x-=.25*e}else{const e=Math.max(0,1-(u-1)*2.2);lean=.14*e;nk=.3*e;lunge=.34*e;jaw=u<1.12?.5:.04;lift=.04*e}}
  if(big){const q=bullPose(f,dt,time);lean+=q.lean;lunge+=q.lunge;lift+=q.lift;nk+=q.nk;hd+=q.hd;jaw=Math.max(jaw,q.jaw)}
  if(f.act==='hurt'){const e=Math.sin(Math.PI*clamp(f.actT/.42,0,1));lean-=.22*e;nk-=.3*e;jaw=.5*e;lunge-=.12*e}
  if(f.dead){const e=easeOut(clamp(f.deadT/.45,0,1));r.body.rotation.set(0,0,1.48*e);r.body.position.set(0,.14*e,0);b.neck.rotation.set(.35*e,0,0);b.head.rotation.set(.2*e,0,0);b.jaw.rotation.set(.35*e,0,0);for(const q of['fL','fR'])b[q].rotation.set(-.5*e,0,0);for(const q of['bL','bR'])b[q].rotation.set(.35*e,0,0);for(const q of['gL','gR','cL','cR'])b[q].rotation.set(.5*e,0,0);return}
  const hunt=f.state==='fight'?1:0;r.low=damp(r.low||0,hunt,5,dt);
  r.body.position.set(0,Math.abs(Math.sin(p))*.045*g+lift+bound*.05*Math.sin(p*1)-.02*r.low,lunge);r.body.rotation.set(lean+bound*.09*Math.sin(p+.6),0,Math.sin(p)*.025*g);
  b.neck.rotation.set(nk+.16*r.low+Math.sin(p*2)*.04*g+still*.03*wob(time,1.7,r.seed),still*.12*wob(time,.6,r.seed*2)+(r.yaw||0),0);b.head.rotation.set(hd-.1*r.low-lean*.6-nk*.35,still*.1*wob(time,.6,r.seed*2-.4)+(r.yaw||0)*.6,r.roll||0);b.jaw.rotation.set(jaw,0,0);
  for(let i=0,q;(q=b[i?'tail'+(i+1):'tail']);i++)q.rotation.set((r.low?.12:0)+.05*wob(time,2.1,i*.8+r.seed),(.16+.1*i)*wob(time,f.state==='fight'?6.5:2.6,-i*.7+r.seed),0)}
/* the Herald of Hunger: a bull. He hooks left and right with the horns, and before a charge he drops his head, paws the
   ground and blows; the charge itself is a gallop with the horns level. He roars with his head thrown up */
function bullPose(f,dt,time){const r=f.rig,b=r.b,A=f.atk,o={lean:0,lunge:0,lift:0,nk:.1,hd:0,jaw:0};let yaw=0,roll=0;
  if(A){const{wind,dur}=foeTiming(A),u=f.actT/wind,v=clamp((f.actT-wind)/Math.max(.2,dur-wind),0,1);
    if(A.charge){if(u<1){const e=easeOut(u),pw=Math.abs(Math.sin(f.actT*8.5));o.lean=.1*e;o.nk=.5*e;o.hd=.12*e;o.lunge=-.22*e;o.jaw=.2;b.fR.rotation.x=-.55*pw;b.gR.rotation.x=1.0*pw;if(pw>.9&&Math.random()<dt*30){const q=.34*(f.D.scale||1);emit(f.x+Math.sin(f.r)*q*1.5-Math.cos(f.r)*q,f.y+.15,f.z+Math.cos(f.r)*q*1.5+Math.sin(f.r)*q,{n:4,c:[.6,.5,.36],sp:2,vx:-Math.sin(f.r)*4,vz:-Math.cos(f.r)*4,up:1,life:.7,size:.2,grav:3,spread:.3})}}
      else{o.nk=.52*(1-v*.6);o.hd=.1;o.lunge=.25*(1-v);o.jaw=.1}}
    else{const g=A.a==='l2'?-1:1;if(u<1){const e=easeOut(u);o.nk=.45*e;o.hd=.15*e;o.lean=.06*e;o.lunge=-.28*e;yaw=-g*.5*e;roll=g*.28*e;o.jaw=.15*e}
      else{const e=1-v,k=Math.sin(Math.PI*Math.min(1,v*1.6));o.nk=-.4*k+.2*e;o.hd=-.25*k;o.lean=-.12*k;o.lunge=.42*Math.sqrt(e);o.lift=.05*k;yaw=g*.6*Math.sin(Math.PI*Math.min(1,v*1.25+.25));roll=-g*.4*k;o.jaw=.35*e}}}
  if((r.roarT||0)>0){const e=Math.sin(Math.PI*clamp(r.roarT/2.2,0,1));o.nk-=.62*e;o.hd-=.35*e;o.lean-=.1*e;o.jaw=Math.max(o.jaw,.7*e);roll=.05*Math.sin(time*40)*e}
  r.yaw=damp(r.yaw||0,yaw,A?16:7,dt);r.roll=damp(r.roll||0,roll,A?16:7,dt);return o}
/* the Herald of Praise: a peacock. He struts the way big birds do, the head holding still while the body catches up, the
   fan up behind him and six masks circling. He pecks from the full height of his neck, leaps and rakes with both feet,
   and for the great blow spreads everything he has and shrieks. A dead peacock goes down on his side under his own tail */
function birdPose(f,dt,time){const r=f.rig,b=r.b,s=r.seed,A=f.atk,run=Math.min(1.3,f.sp),k=damp(r.amp,run,6,dt),hot=f.state==='fight'||f.state==='alert'?1:0,big=f.D.scale||1;r.amp=k;r.phase+=dt*(1.1+k*5.2);r.hot=damp(r.hot||0,hot,4,dt);
  const p=r.phase,g=Math.min(1,k*1.8),w=(a,q)=>wob(time,a,s+(q||0)),o={y:0,z:0,pitch:0,roll:0,n1:0,n2:0,hd:0,jaw:.04+.03*Math.max(0,w(1.8)),wing:.06+.03*w(1.3),fan:.8+.2*r.hot,tilt:0,kick:0,yaw:.22*w(.55)*(1-r.hot*.7)};
  if(f.dead){const e=easeIn(clamp(f.deadT/.7,0,1)),t=clamp((f.deadT-.7)/.25,0,1),bo=Math.sin(Math.PI*t)*.06,d=s>4.5?1:-1;b.body.position.set(0,1.22-.86*e+bo,0);b.body.rotation.set(.1*e,0,d*(1.32*e-bo*2));b.neck.rotation.set(.55*e,0,d*.25*e);b.neck2.rotation.set(.5*e,0,d*.3*e);b.head.rotation.set(-.3*e,0,0);b.jaw.rotation.set(.4*e,0,0);b.fan.rotation.set(-.5*e,0,d*.2*e);const q=lerp(r.fan||1,.62,e);b.fan.scale.set(q,q,1);
    for(const[h,m]of[['L',1],['R',-1]]){b['t'+h].rotation.set(-.5*e+(m===d?.25:0)*e,0,0);b['s'+h].rotation.set(.7*e,0,0);b['k'+h].rotation.set(.6*e,0,0);b['w'+h].rotation.set(0,0,m*(m===d?.2:-.7)*-e*.6)}
    if(!r.hush){r.hush=1;for(let i=0;i<6;i++){const m=b['m'+i];m.getWorldPosition(_v);emit(_v.x,_v.y,_v.z,{n:14,c:i%2?[1.5,1.4,1.2]:[.6,1.9,1.8],sp:2.6,up:.6,life:1,size:.15,grav:7,spread:.3});m.scale.setScalar(1e-3)}Snd.clang?.(.5)}
    if(!r.thud&&f.deadT>.7){r.thud=1;monThud(f,1,26)}return}
  if(A){const{wind,dur}=foeTiming(A),u=f.actT/wind,v=clamp((f.actT-wind)/Math.max(.2,dur-wind),0,1),e=easeOut(Math.min(1,u)),q=1-v,sn=Math.sin(Math.PI*Math.min(1,v*1.5));
    if(A.a==='l1'){if(u<1){o.pitch=-.2*e;o.n1=-.42*e;o.n2=-.35*e;o.hd=.55*e;o.jaw=.5*e;o.z=-.16*e;o.wing=.35*e}else{const h=Math.sqrt(q);o.pitch=.72*h;o.n1=1.05*h;o.n2=.42*h;o.hd=-.35*h;o.z=.42*h;o.y=-.24*h;o.jaw=v<.12?.5:.03;o.wing=.5*h}}
    else if(A.a==='l2'){if(u<1){o.y=-.16*e;o.pitch=.12*e;o.n1=-.25*e;o.wing=.7*e;o.jaw=.35*e}else{o.y=.5*sn;o.z=.35*Math.sqrt(q);o.pitch=-.55*sn;o.n1=.3*sn;o.kick=sn;o.wing=1.25*q;o.jaw=.5*q}}
    else if(u<1){o.y=.12*e;o.pitch=-.42*e;o.n1=-.3*e;o.n2=-.35*e;o.hd=-.25*e;o.jaw=.75*e;o.wing=1.35*e;o.fan=1.18;o.tilt=-.12*e}
    else{const h=Math.sqrt(q);o.y=-.1*h;o.pitch=.34*h;o.n1=.45*h;o.n2=.2*h;o.hd=-.35*h;o.jaw=.8*q;o.z=.25*h;o.wing=1.1*q-.1;o.fan=1.22;o.tilt=.42*h}}
  else if(f.act==='hurt'){const e=Math.sin(Math.PI*clamp(f.actT/.42,0,1));o.pitch=-.22*e;o.n1=-.35*e;o.n2=.3*e;o.jaw=.6*e;o.wing=.7*e;o.z=-.15*e}
  if((r.roarT||0)>0){const e=Math.sin(Math.PI*clamp(r.roarT/2.2,0,1)),j=.02*Math.sin(time*50)*e;o.pitch-=.3*e;o.n1-=.2*e;o.n2-=.3*e;o.hd-=.3*e+j;o.jaw=Math.max(o.jaw,.85*e);o.wing=Math.max(o.wing,1.3*e);o.fan=Math.max(o.fan,1.2)}
  // he watches whoever stands at his feet
  const d=Math.hypot(P.x-f.x,P.z-f.z);r.look=damp(r.look||0,!A&&d<26&&f.z>-8000?clamp(Math.atan2(1.9*big-1.3,Math.max(1.5,d)),0,.9):.1,4,dt);
  const m=(q,h,R=18)=>r['_'+q]=damp(r['_'+q]??h,h,R,dt),bob=Math.sin(p*2),y=m('y',o.y),pt=m('pt',o.pitch),n1=m('n1',o.n1),n2=m('n2',o.n2),hd=m('hd',o.hd),jw=m('jw',o.jaw,26),wg=m('wg',o.wing,12),fn=m('fan',o.fan,8),tl=m('tl',o.tilt,14),kk=m('kk',o.kick,22),yw=m('yw',o.yaw,5);r.fan=fn;
  b.body.position.set(Math.sin(p)*.05*g,1.22+y+Math.abs(Math.sin(p))*.05*g-.03+.012*w(1.6),m('z',o.z));b.body.rotation.set(pt+.05*g,Math.sin(p)*.06*g,-Math.sin(p)*.05*g);
  b.neck.rotation.set(n1+r.look*.25+.1*bob*g-.03*w(1.6),yw*.5,0);b.neck2.rotation.set(n2+r.look*.3-.16*bob*g,yw*.4,0);b.head.rotation.set(hd-pt*.7-(n1+n2)*.35+r.look*.45+.06*bob*g,yw*.5,.05*w(.9));b.jaw.rotation.x=jw;b.crest.rotation.x=-.25*(1-r.hot)+.05*w(2.7)-.25*jw;
  b.fan.scale.set(fn,fn,1);b.fan.rotation.set(tl-.25*(1-fn)-pt*.55+.02*w(1.1)-.06*g,0,.035*w(.9)*(1+g)+(A||r.roarT>0?.03*Math.sin(time*32):0));
  // legs: the feet stay planted where they stand and the knees do the bending; walking lifts one and swings it through.
  // In the kick both come up in front, claws first
  const B=b.body,bx=B.rotation.x,cs=Math.cos(bx),sn2=Math.sin(bx),hy=B.position.y-.14*cs-.02*sn2,hz=B.position.z-.14*sn2+.02*cs;
  for(const[h,q,m2]of[['L',0,1],['R',Math.PI,-1]]){const a=p+q,lf=Math.max(0,Math.cos(a))*g,Dy=.1+.24*lf-hy,Dz=.02+.34*Math.sin(a)*g+m2*.06*(1-g)-hz,d=clamp(Math.hypot(Dy,Dz),.2,1.045),aD=Math.atan2(Dz,-Dy),
      aA=aD-Math.acos(clamp((.2125+d*d-.3497)/(.922*d),-1,1)),ky=-.461*Math.cos(aA),kz=.461*Math.sin(aA),aC=Math.atan2(Math.sin(aD)*d-kz,Math.cos(aD)*d+ky),t1=-.425-aA,s1=.327-aC;
    b['t'+h].rotation.set(lerp(t1-bx,-pt*.9-1.25,kk),0,m2*.04-B.rotation.z);b['s'+h].rotation.set(lerp(s1-t1,-.2,kk),0,0);b['k'+h].rotation.set(lerp(.55*lf-s1,-.45,kk),0,0);
    b['w'+h].rotation.set(-.15*wg,m2*.75*wg,m2*(.95*wg+.05*Math.sin(time*(A?24:3)+m2)*wg))}
  // the chorus
  r.orb=(r.orb||0)+dt*(A?2.4:r.roarT>0?3:.5);const R=m('R',A?2.1:1.65,4);for(let i=0;i<6;i++){const a=i/6*TAU+r.orb,q=b['m'+i];q.position.set(Math.sin(a)*R,1.75+.22*Math.sin(time*1.7+i*2.1)+.3*(i%2),Math.cos(a)*R);q.rotation.set(.12*Math.sin(time*2.3+i),r.orb,.1*Math.sin(time*1.3+i))}}
/* the sky dragon. Its head flies: it circles high while nothing is happening, weaves in front of the Warden in a fight,
   sinks low when someone runs in close, rears back before a bite and dives to land it. Everything behind the head is a
   ribbon: each moment the nape leaves a point in the air, the points stream away behind it (curling slowly round the
   fight, rising to cruising height, with waves running down them), and the bones of the body hang along that line at
   equal steps. So every turn of the head travels down the whole fifty metres. Where the fight happens is still f.x, f.z:
   the flight is only drawn, so it needs nothing from the network and every screen shows its own */
const SP={d:new THREE.Vector3(),u:new THREE.Vector3(),x:new THREE.Vector3(),v:new THREE.Vector3(),m:new THREE.Matrix4(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),up:new THREE.Vector3(0,1,0)};
function serpentPose(f,dt,time){const r=f.rig,b=r.b,D=r.d,k=f.D.scale||1,n=D.n,step=D.seg*k,s=r.seed,pic=f.z<-8000,A=f.atk,fx=Math.sin(f.r),fz=Math.cos(f.r),gy=H(f.x,f.z);
  if(f.dead)return serpentFall(f,dt,time);
  let S=r.sky;if(!S||Math.hypot(S.x-f.x,S.z-f.z)>40){S=r.sky={x:f.x-fx*3,y:gy+7,z:f.z-fz*3,dx:fx,dy:0,dz:fz,trail:[],nodes:[],turn:s>4.5?1:-1,jaw:.1};for(let i=0;i<n;i++)S.nodes.push(new THREE.Vector3());
    if(pic)serpentPortrait(f,S);else for(let i=0;i<220;i++)serpentFly(f,S,.05,time-(220-i)*.05)}
  if(!pic)serpentFly(f,S,Math.min(dt,.05),time);
  // the body: walk back along the ribbon and hang a bone every step
  const T=S.trail,N=S.nodes,nx=S.x-S.dx*.28*k,ny=S.y-S.dy*.28*k,nz=S.z-S.dz*.28*k;let px=nx,py=ny,pz=nz,qx=nx-S.dx*.5*k,qy=ny-S.dy*.5*k,qz=nz-S.dz*.5*k,ti=T.length,left=step*.5,i=0;
  while(i<n){let ex=qx-px,ey=qy-py,ez=qz-pz,l=Math.hypot(ex,ey,ez);if(l>=left&&l>1e-4){const t=left/l;px+=ex*t;py+=ey*t;pz+=ez*t;N[i++].set(px,py,pz);left=step;continue}left-=l;px=qx;py=qy;pz=qz;ti--;
    if(ti>=0){qx=T[ti].x;qy=T[ti].y;qz=T[ti].z}else{const a=T[0]||{a:f.r+Math.PI};qx=px+Math.sin(a.a)*step;qy=py;qz=pz+Math.cos(a.a)*step}}
  for(let w=0;w<3;w++)for(let j=1;j<n-1;j++){N[j].x+=(N[j-1].x+N[j+1].x-2*N[j].x)*.25;N[j].y+=(N[j-1].y+N[j+1].y-2*N[j].y)*.25;N[j].z+=(N[j-1].z+N[j+1].z-2*N[j].z)*.25}
  for(let j=1;j<n;j++)N[j].y=Math.max(N[j].y,H(N[j].x,N[j].z)+1.1);
  serpentBones(f,S,time);
  // a blow that lands knocks the head back and strikes sparks off the mask
  if(f.hp<(r.hp0??f.hp)-.5){S.x-=S.dx*.7;S.z-=S.dz*.7;S.y+=.35;S.jaw=.6;emit(S.x+S.dx*.6*k,S.y+.1*k,S.z+S.dz*.6*k,{n:16,c:[3,1.5,.5],sp:4,up:1.4,life:.6,size:.13,grav:7,spread:.5})}r.hp0=f.hp;
  // whiskers trail, the short legs paddle (and reach forward in a dive)
  const w=(a,p)=>Math.sin(time*a+p+s),reach=S.dive||0;b.jaw.rotation.x=S.jaw;
  for(const[q,d]of[['L',1],['R',-1]]){b['v'+q].rotation.set(.22*w(2.1,d),d*(.2*w(1.7,0)-.25*reach),.2*w(2.4,1+d));b['w'+q].rotation.set(.3*w(2.1,d-.9),d*.35*w(1.7,-.9),.2*w(2.4,d));
    b['f'+q].rotation.set(lerp(.55+.3*w(3.1,d*1.5),-1.1,reach),0,d*(.12+.3*reach));b['f2'+q].rotation.set(lerp(.3+.25*w(3.1,d*1.5-.8),.5,reach),0,0);b['h'+q].rotation.set(.6+.3*w(3.1,d*1.5+2),0,d*.1);b['h2'+q].rotation.set(.3+.25*w(3.1,d*1.5+1.2),0,0)}}
// the camera's side of it: is this one of the giants, and how far up is its face?
const monBig=o=>o.rig&&o.rig.skel&&(o.D.herald||o.D.tyrant)?1:0;
const monRise=o=>!monBig(o)?0:o.rig.sky?clamp(o.rig.sky.y-H(o.x,o.z)-1.1,0,9)*.8:(o.D.scale||1)*.8;
// where arrows can hit it: the head, and every length of the body, wherever they are in the air
function monHits(f,L){const S=f.rig.sky;if(!S)return false;const k=f.D.scale||1,add=(x,y,z,r)=>{const g=H(x,z);L.push({o:f,x,z,rad:r,lo:y-g-r,top:y-g+r})};add(S.x+S.dx*.3*k,S.y,S.z+S.dz*.3*k,.62*k);
  for(let i=1;i<S.nodes.length-4;i++){const n=S.nodes[i];add(n.x,n.y,n.z,.36*k)}return true}
// for the bestiary: the face up front, the body stacked in switchbacks behind it
function serpentPortrait(f,S){const a=f.r-.35,c=Math.cos(a),q=Math.sin(a),gy=H(f.x,f.z),at=(x,y,z)=>({x:f.x+x*c+z*q,y:gy+y,z:f.z-x*q+z*c,a:0,t:0,w:0}),h=at(0,3.4,5.5);Object.assign(S,{x:h.x,y:h.y,z:h.z,dx:q*.97,dy:-.22,dz:c*.97,jaw:.12});
  for(let i=240;i>=0;i--){const t=i/240,e=sstep(0,.12,t);S.trail.push(at(5.6*Math.sin(t*TAU*2.3+.2)*e*(1-.25*t),3.4+1.2*e+9*t,3.9-5*e-1.5*t))}}
// one step of the flight: where the head wants to be, how fast it gets there, and the ribbon streaming off behind it
function serpentFly(f,S,dt,time){const r=f.rig,k=f.D.scale||1,s=r.seed,A=f.atk,fx=Math.sin(f.r),fz=Math.cos(f.r),gy=H(f.x,f.z),hot=f.state==='fight'||f.state==='alert'||!!A;
  let near=99;for(const T of NLNet.pl)near=Math.min(near,Math.hypot(T.x-f.x,T.z-f.z));if(P.act!=='dead')near=Math.min(near,Math.hypot(P.x-f.x,P.z-f.z));
  let tx,ty,tz,w=2.6,lx,ly,lz,jaw=.1+.06*Math.sin(time*1.6+s),dive=0;const low=1-sstep(3.5,10,near),aim=clamp(near,2.4,5);
  if(!hot){const a=time*.3*S.turn+s;tx=f.x+Math.sin(a)*6;tz=f.z+Math.cos(a)*6;ty=gy+9+1.6*Math.sin(time*.5+s);lx=Math.cos(a)*S.turn;lz=-Math.sin(a)*S.turn;ly=.12*Math.cos(time*.5+s);w=1.6}
  else{const sw=Math.sin(time*.95+s)*lerp(2.6,1.2,low),bk=-1.2+.9*Math.sin(time*.63+s);tx=f.x+fx*bk+fz*sw;tz=f.z+fz*bk-fx*sw;ty=gy+lerp(6.4,3.2,low)+.55*Math.sin(time*1.35+s);
    if(A){const{wind,dur}=foeTiming(A),u=f.actT/wind,v=clamp((f.actT-wind)/Math.max(.2,dur-wind),0,1);
      if(A.a==='hv'){if(u<.92){const e=easeOut(u);tx=f.x-fx*1.5;tz=f.z-fz*1.5;ty=gy+lerp(5,11.5,e);w=9;jaw=.25+.6*e}else{tx=f.x+fx*.8;tz=f.z+fz*.8;ty=gy+1.9;w=24;dive=1-v*.6;jaw=.9*(1-v)}}
      else{const sd=A.a==='l2'?1:-1;if(u<.84){const e=easeOut(u);tx=f.x-fx*3.4*e+fz*sd*1.6*e;tz=f.z-fz*3.4*e-fx*sd*1.6*e;ty=gy+lerp(3.2,5.4,e);w=7;jaw=.2+.65*e}else{const o=aim-1.6;tx=f.x+fx*o;tz=f.z+fz*o;ty=gy+2+.8*v;w=lerp(22,6,v);dive=1-v;jaw=v<.18?.8:.08}}}
    else if(f.act==='hurt'){tx-=fx*1.6;tz-=fz*1.6;ty+=.8;w=6;jaw=.7}
    if((r.roarT||0)>0){const e=Math.sin(Math.PI*clamp(r.roarT/2.2,0,1));ty+=2.4*e;jaw=Math.max(jaw,.95*e)}
    // eyes on the Warden: down the line to where they stand
    lx=f.x+fx*aim-S.x;ly=gy+1.1-S.y;lz=f.z+fz*aim-S.z;if((r.roarT||0)>.4)ly+=3}
  const e=1-Math.exp(-w*dt),ox=S.x,oy=S.y,oz=S.z;S.x+=(tx-S.x)*e;S.y+=(ty-S.y)*e;S.z+=(tz-S.z)*e;S.y=Math.max(S.y,H(S.x,S.z)+1.7);
  {const l=Math.hypot(lx,ly,lz)||1,t=1-Math.exp(-(dive?14:5)*dt);S.dx+=(lx/l-S.dx)*t;S.dy+=(clamp(ly/l,-.75,.6)-S.dy)*t;S.dz+=(lz/l-S.dz)*t;const m=Math.hypot(S.dx,S.dy,S.dz)||1;S.dx/=m;S.dy/=m;S.dz/=m}
  S.jaw=damp(S.jaw,jaw,dive?26:12,dt);S.dive=damp(S.dive||0,dive,14,dt);
  // the ribbon
  const flow=(hot?6.4:5.2)*dt,curl=(hot?.36:.3)*S.turn*dt,T=S.trail,base=gy+(hot?6.6:8),L=D_len(r,k);
  for(const p of T){p.t+=dt;p.a+=curl;p.x+=Math.sin(p.a)*flow;p.z+=Math.cos(p.a)*flow;const up=base+(hot?2.6:1.2)*sstep(.4,3.4,p.t)+2.7*Math.sin(p.w);p.y+=(up-p.y)*(1-Math.exp(-1.7*dt))}
  S.acc=(S.acc||0)+dt;if(S.acc>=.03){S.acc%=.03;const h=Math.atan2(-S.dx,-S.dz)+.95*Math.sin(time*2.5+s);T.push({x:S.x-S.dx*.55*k,y:S.y-S.dy*.55*k,z:S.z-S.dz*.55*k,a:h,t:0,w:time*2.3+s*2})}
  const far=L/5.2*1.25+1;while(T.length&&T[0].t>far)T.shift()}
const D_len=(r,k)=>r.d.seg*r.d.n*k;
// hang the bones on the line: each looks along it toward the head, its back kept to the sky
function serpentBones(f,S,time){const r=f.rig,b=r.b,k=f.D.scale||1,N=S.nodes,n=N.length,R=r.root,c=Math.cos(-f.r),q=Math.sin(-f.r);SP.q2.setFromAxisAngle(SP.up,-f.r);
  const put=(bone,x,y,z,d)=>{const X=x-R.position.x,Z=z-R.position.z;bone.position.set((X*c+Z*q)/k,(y-R.position.y)/k,(-X*q+Z*c)/k);SP.x.crossVectors(SP.u,d).normalize();SP.v.crossVectors(d,SP.x);SP.m.makeBasis(SP.x,SP.v,d);bone.quaternion.setFromRotationMatrix(SP.m).premultiply(SP.q2)};
  SP.d.set(S.dx,S.dy,S.dz).normalize();SP.u.set(0,1,0);put(b.head,S.x,S.y,S.z,SP.d);
  for(let i=0;i<n;i++){const a=i?N[i-1]:null,z=N[Math.min(n-1,i+1)];if(a)SP.d.subVectors(a,z);else SP.d.set(S.x-S.dx*.28*k-z.x,S.y-S.dy*.28*k-z.y,S.z-S.dz*.28*k-z.z);if(SP.d.lengthSq()<1e-6)SP.d.set(0,0,1);SP.d.normalize();
    // carry the last bone's "up" along, easing back toward the sky, so a steep climb never flips it over
    SP.u.lerp(SP.up,.35);SP.u.addScaledVector(SP.d,-SP.u.dot(SP.d));if(SP.u.lengthSq()<1e-4)SP.u.set(-SP.d.y,SP.d.x,0);SP.u.normalize();put(b['b'+i],N[i].x,N[i].y,N[i].z,SP.d)}}
// dead: the head drops first and the rest follows it down, length after length
function serpentFall(f,dt,time){const r=f.rig,k=f.D.scale||1,S=r.sky;if(!S)return;if(!S.v){S.v=S.nodes.map(()=>0);S.hv=1.5;S.hit=[];Snd.roar?.()}
  if(r.glowM)r.glowM.color.setScalar(2.6*Math.max(.06,1-f.deadT*.4));if(f.deadT>5)return;const t=f.deadT,N=S.nodes,n=N.length,near=Math.hypot(P.x-f.x,P.z-f.z);
  const land=(i,x,y,z)=>{if(S.hit[i])return;S.hit[i]=1;if(i%2===0)emit(x,y,z,{n:7,c:[.75,.6,.42],sp:2.4,up:1,life:.9,size:.3,grav:2,spread:1.2});if(i%6===0&&near<34){G.trauma=Math.min(1,G.trauma+.22);if(NLH.on)Snd.tone('sine',74,30,.5,.3*(1-near/40),.2)}};
  S.hv-=15*dt;S.y+=S.hv*dt;{const g=H(S.x,S.z)+.85;if(S.y<g){S.y=g;S.hv*=-.15;land(0,S.x,S.y,S.z)}}S.dy=damp(S.dy,S.y>H(S.x,S.z)+1.2?-.7:-.05,5,dt);S.dx=damp(S.dx,S.dx,1,dt);S.jaw=damp(S.jaw,.55,4,dt);r.b.jaw.rotation.x=S.jaw;
  for(let i=0;i<n;i++){if(t<i*.045)continue;const p=N[i],rad=k*(.3-.2*Math.max(0,i/n-.5));S.v[i]-=15*dt;p.y+=S.v[i]*dt;const g=H(p.x,p.z)+rad*.85;if(p.y<g){p.y=g;S.v[i]*=-.15;land(i+1,p.x,p.y,p.z)}}
  for(let j=1;j<n-1;j++){N[j].x+=(N[j-1].x+N[j+1].x-2*N[j].x)*.04;N[j].z+=(N[j-1].z+N[j+1].z-2*N[j].z)*.04;const y=(N[j-1].y+N[j+1].y)/2;if(N[j].y<y)N[j].y+=(y-N[j].y)*.12}
  serpentBones(f,S,time)}
/* small signs of life: the bones the game's own rig doesn't have. Jaws open on the wind-up and snap shut on
   the blow, the Tyrant's spare arms reach. A knight goes down like a dropped kitchen */
function monLife(f,dt,time){const r=f.rig,b=r.b,s=r.seed,A=f.atk,u=A?f.actT/foeTiming(A).wind:0,hot=!f.dead&&(f.state==='fight'||f.state==='alert')?1:0,boss=!!r.glowM;
  if(f.dead&&f.flash>0)f.flash-=dt;// the flash of the last blow has to fade on the fallen too
  // the light inside a boss swells as it winds up (that is its warning: the rest of it hardly glows), burns hotter in a rage, and goes out when it falls
  if(boss)monBoss(f,dt,time);if(boss&&(r.mon!=='serpent'||!f.dead))r.glowM.color.setScalar(f.dead?2.6*Math.max(.1,1-f.deadT*.6):2.6*(.82+.12*Math.sin(time*2.6+s)+(f.rage?.3:0)+(f.diag>0?.7+.3*Math.sin(time*9):0)+(A?1.7*(u<1?u*u:Math.max(0,1.4-u*.8)):0)));
  if(!r.hum)return;
  if(f.dead&&!r.fell&&f.deadT>.4&&f.type==='pale_knight'){r.fell=1;if(Math.hypot(P.x-f.x,P.z-f.z)<30)Snd.clang?.(.6);monThud(f,.5,12)}
  // falling: over backwards from the heels, arms thrown wide (the Warden's own pose leaves an arm in the air)
  if(f.dead){const e=easeIn(clamp(f.deadT/.42,0,1)),b2=f.deadT>.42?Math.sin(Math.PI*clamp((f.deadT-.42)/.18,0,1))*.05:0,k=s%2>1?1:-1;r.body.rotation.set((-Math.PI/2+.05+b2)*e,.12*k*e,0);r.body.position.set(0,(.15+(r.hunch||0)*.12)*e,0);r.spine.rotation.set((r.hunch||0)*(1-e*.75),0,0);
    sr(r.L.sh,-.25*e,0,.35+.85*e);sr(r.R.sh,-.15*e,0,-.35-.95*e);sr(r.L.el,-.45*e,0,0);sr(r.R.el,-.15*e,1.5*e,0);r.neck.rotation.set(-.1*e,.35*k*e,0);sr(r.legs.L[0],-.25*e,0,.16*e);sr(r.legs.L[1],.45*e,0,0);sr(r.legs.R[0],-.05*e,0,-.12*e);sr(r.legs.R[1],.15*e,0,0);if(r.cape)r.cape.rotation.x=.12}
  const mv=r.amp||0;r.hot=damp(r.hot||0,hot,5,dt);const H=r.hot,open=Math.max(r.roar||0,A?(u<1?.55*easeOut(u):Math.max(0,.5-(u-1)*2.2)):f.act==='hurt'?.4:0);
  if(b.jaw)b.jaw.rotation.x=f.dead?.45:open+.05*Math.max(0,wob(time,2.1,s));
  if(b.hL)for(const[h,i,d]of[['hL','iL',1],['hR','iR',-1]]){const w=wob(time,1.15,s+d*.7),k=A?(u<1?-.55*u:.45*Math.max(0,2-u)):0;b[h].rotation.set(.08*w+k*.6,d*(-.12*w-k*.5),d*(.1*w+.25*Math.max(0,-k)));b[i].rotation.set(.18*wob(time,1.7,s*d)+k,d*.2*w,0)}}
/* ----- the Heralds: weight, presence and a proper entrance ----- */
const HERALD_CARD={herald_praise:['The Herald of Praise','The peacock and his chorus','#8fe8e0'],herald_ash:['The Herald of Ash','The dragon over the burning woods','#ff9a4a'],herald_hunger:['The Herald of Hunger','The bull that is never full','#ff6a4a'],herald_certainty:['The Herald of Certainty','God of being right','#ffd98a']};
const MON_CARD=new Map();
function monBoss(f,dt,time){const r=f.rig,b=r.b,s=r.seed,k=f.D.scale||1,d=Math.hypot(P.x-f.x,P.z-f.z),play=NLH.on&&G.mode==='play'&&f.z>-8000,A=f.atk,near=Math.max(0,1-d/26);
  if(r.roarT>0)r.roarT-=dt;
  // the entrance: the first time a Warden comes near, it roars and is named, low on the screen so the card doesn't cover it
  const C=HERALD_CARD[f.type];if(C&&play&&!f.dead&&!r.card&&d<40){r.card=1;const now=performance.now();if(now-(MON_CARD.get(f.type)??-1e9)>120000){MON_CARD.set(f.type,now);r.roarT=2.2;showBanner(C[0],C[1],3600,C[2]);const q=$('banner').style;q.placeItems='end center';q.paddingBottom='14vh';clearTimeout(MON_CARD.t);MON_CARD.t=setTimeout(()=>{q.placeItems=q.paddingBottom=''},5200);Snd.roar();G.trauma=Math.min(1,G.trauma+.65)}}
  // something this big walks slowly, and the ground knows about it
  const mv=r.amp||0;if(r.hum&&mv>.03)r.phase-=dt*(5.2+f.sp*6.2)*clamp((k-1.2)*.36,0,.5);
  const st=Math.floor(r.phase/Math.PI*(r.beast?1.5:1));if(!f.dead&&r.mon!=='serpent'&&r.step!=null&&st!==r.step&&mv>.12&&play&&d<45)monThud(f,Math.min(1,mv)*.8,7,(st&1?1:-1)*.2*k,r.beast?(st%4<2?.5:-.6)*k:0);r.step=st;
  if(f.dead)return;monAura(f,dt,time,play);if(!r.hum)return;
  if(r.roarT>0){const e=Math.sin(Math.PI*clamp(r.roarT/2.2,0,1)),j=Math.sin(time*47)*.02*e;sr(r.L.sh,-.5*e,0,.3+1.05*e);sr(r.R.sh,-.5*e,0,-.3-1.05*e);sr(r.L.el,-.7*e,0,0);sr(r.R.el,-.7*e,0,0);r.spine.rotation.x-=.3*e+j;if(b.jaw)r.roar=e}else r.roar=0;
  // and it looks down at whoever is standing at its feet
  r.look=damp(r.look||0,near>0&&!A?clamp(Math.atan2(1.55*k-1.3,Math.max(1.5,d)),0,.75)*.62:.12,4,dt);r.neck.rotation.x+=r.look*(f.D.nod??1);
  if(b.halo){r.wk=damp(r.wk||0,f.ward?1:0,3,dt);b.halo.rotation.z+=dt*(.25+3.2*r.wk+(A?1.2:0));const h=1+.18*r.wk;b.halo.scale.set(h,h,1)}}
// a foot (or a whole boss) coming down: dust, a low note, and a shake that fades with distance
function monThud(f,w,n,sx=0,fz=0){const c=Math.cos(f.r),q=Math.sin(f.r),x=f.x+c*sx+q*fz,z=f.z-q*sx+c*fz,near=Math.max(0,1-Math.hypot(P.x-f.x,P.z-f.z)/26);if(f.z<-8000)return;emit(x,H(x,z)+.1,z,{n,c:[.6,.5,.36],sp:1.9+n*.08,up:.5,life:.7,size:.2,grav:2,spread:.5+n*.04});if(near>0&&NLH.on){G.trauma=Math.min(1,G.trauma+.32*near*w);Snd.tone('sine',62,34,.3,.32*near*w,.12)}}
// what hangs in the air round each of them
function monAura(f,dt,time,play){if(!play)return;const r=f.rig,b=r.b,k=f.D.scale||1,A=f.atk,R=n=>Math.random()*n-n/2;
  if(f.type==='herald_praise'){if(Math.random()<dt*8)emit(f.x+R(3.4)*k,f.y+Math.random()*2.6*k,f.z+R(3.4)*k,{n:1,c:Math.random()<.5?[.5,1.9,1.8]:[2.2,1.7,.6],sp:.2,up:.7,grav:-.4,life:1.6,size:.15,spread:.3});
    // the great blow: a ring of light rolls out of the open tail
    if(A&&A.a==='hv'&&f.actT>=foeTiming(A).wind){if(!r.shr){r.shr=1;Snd.roar?.();for(let i=0;i<30;i++){const a=f.r+R(2.6),v=9+Math.random()*3;emit(f.x+Math.sin(a)*k*.6,f.y+(.4+Math.random()*1.2)*k,f.z+Math.cos(a)*k*.6,{n:1,c:i%2?[.6,2.2,2.1]:[2.6,2,.7],sp:.4,vx:Math.sin(a)*v,vz:Math.cos(a)*v,up:0,grav:0,life:.55,size:.3,spread:.1})}}}else r.shr=0}
  else if(f.type==='herald_hunger'){const c=Math.cos(f.r),q=Math.sin(f.r);if(Math.random()<dt*(A?34:14)){const s=Math.random()<.5?1:-1,z=R(.5)-.1;emit(f.x+(c*s*.34+q*z)*k,f.y+(1.1+R(.3))*k,f.z+(-q*s*.34+c*z)*k,{n:1,c:[3,.7,.25],sp:.4,up:1.5,grav:-1,life:.9,size:.15,spread:.15})}
    // breath steams from his nostrils: slowly at rest, hard before a charge
    const hard=A&&A.charge&&f.actT<foeTiming(A).wind;if((hard||Math.sin(time*2+r.seed)>.88)&&Math.random()<dt*(hard?70:36)){b.jaw.getWorldPosition(_v);const s=Math.random()<.5?1:-1;emit(_v.x+(q*.45+c*s*.08)*k,_v.y-.1*k,_v.z+(c*.45-q*s*.08)*k,{n:2,c:hard?[1.6,.9,.6]:[.5,.46,.44],sp:.4,vx:q*(hard?5:2.4)+c*s,vz:c*(hard?5:2.4)-q*s,up:-.6,grav:-.6,life:.7,size:.3,spread:.1})}}
  else if(f.type==='herald_certainty'&&Math.random()<dt*6)emit(f.x+R(1)*k,f.y+(1.2+Math.random()*1.4)*k,f.z+R(1)*k,{n:1,c:Math.random()<.6?[1.8,1.5,.8]:[.6,1.9,2.1],sp:.1,up:0,grav:1.4,life:1.3,size:.1,spread:.3})}
// the dragon: fire from the jaws as a bite lands and while it climbs for the slam; embers shed all along the body
FOE_FX.herald_ash=(f,dt)=>{const r=f.rig,S=r.sky;if(!r.skel||f.dead||!S||f.z<-8000)return;const k=f.D.scale||1;
  if(Math.random()<dt*16){const n=S.nodes[Math.floor(Math.random()*S.nodes.length)];emit(n.x,n.y,n.z,{n:1,c:[3,1,.25],sp:.5,up:.2,grav:1.1,life:1.5,size:.15,spread:.9})}
  const A=f.atk,w=A?foeTiming(A).wind:0,on=A&&(A.a==='hv'?f.actT>w*.35&&f.actT<w:f.actT>w-.04&&f.actT<w+.42);if(!on)return;const x=S.x+S.dx*.95*k,y=S.y+S.dy*.95*k-.2*k,z=S.z+S.dz*.95*k,v=A.a==='hv'?5:9;
  emit(x,y,z,{n:6,c:[3.4,1.2,.28],sp:1.7,vx:S.dx*v,vz:S.dz*v,up:S.dy*v*1.3,grav:2,life:.7,size:.42,spread:.4})};
