/* ===================== pill-folk =====================
   Every character is a two-tone capsule with no legs. It stands on its round base and toddles, rocking from side
   to side like a weeble and hopping a little with each step, while its mitts float on the hand bones. The lower
   shell rides the hips, the upper shell rides the spine and copies the chest's turn, and the face is blank: hats,
   glasses and beards sit on it. One set of poses drives the player, villagers and co-op allies alike.
   Cosmetics live in CAT (grouped by CATS) and races in RACES: add an entry and it appears in the creator. */
const PILL={R:.28,y0:.02,y1:1.5,seam:.76,eye:1.16,by:.76};
const PILL_RU=PILL.R*1.03,PILL_YD=(PILL.y1-PILL.R)-PILL.eye; // upper shell radius; dome centre in face space
const pillZ=(x,y)=>{const r=y<=PILL_YD?PILL_RU:Math.sqrt(Math.max(0,PILL_RU*PILL_RU-(y-PILL_YD)**2));return Math.sqrt(Math.max(0,r*r-x*x))};
const RARITY=[{n:'Common',c:'#c4bdad'},{n:'Uncommon',c:'#7cc77f'},{n:'Rare',c:'#62aef0'},{n:'Epic',c:'#bb86f0'},{n:'Legendary',c:'#f2b84b'},{n:'Mythical',c:'#ff7aa8'}];
// w = roll weight in percent. mod feeds stats() and the combat hooks in the play section. sc scales the body,
// fin is the shell finish and trait names the features raceTraits() adds (ears, tusks, stone, horns, halo).
const RACES=[
  {id:'human',n:'Human',r:0,w:18,fin:{rough:.42,cc:.4,ccr:.2},perk:'Adaptable',d:'+6% damage and +6% stamina. Good at everything, best at nothing.',mod:{dmg:1.06,stMul:1.06}},
  {id:'halfling',n:'Halfling',r:0,w:18,sc:[.9,.84,.9],fin:{rough:.5,cc:.3},trait:'curl',perk:'Light-Footed',d:'Rolls cost 25% less stamina. Small, quick and hard to pin down.',mod:{rollCost:.75}},
  {id:'goblin',n:'Goblin',r:0,w:18,sc:[.93,.88,.93],fin:{rough:.55,cc:.2},trait:'goblin',perk:'Scurry',d:'+10% movement speed. Big ears, bigger plans.',mod:{speed:1.1}},
  {id:'elf',n:'Elf',r:1,w:11,sc:[.95,1.07,.95],fin:{rough:.22,cc:.9,ccr:.08},trait:'elf',perk:'Keen Sight',d:'Diagnose costs half the focus. Strikes on a revealed weak point deal 40% more.',mod:{diagCost:.5,weak:1.4}},
  {id:'dwarf',n:'Dwarf',r:1,w:11,sc:[1.14,.88,1.14],fin:{rough:.68},trait:'dwarf',perk:'Iron Belly',d:'Tonics heal 40% more and you carry one extra flask. +10 maximum health.',mod:{tonicHeal:1.4,tonicExtra:1,hp:10}},
  {id:'orc',n:'Orc',r:2,w:7,sc:[1.06,1.02,1.06],fin:{rough:.6,cc:.15},trait:'orc',perk:'War Blood',d:'+12% damage. Heavy strikes cost 20% less stamina.',mod:{dmg:1.12,heavyCost:.8}},
  {id:'ogre',n:'Ogre',r:2,w:7,sc:[1.24,1.12,1.24],fin:{rough:.82},trait:'ogre',perk:'Hulking',d:'+30 maximum health and take 10% less damage. The ground notices when you walk.',mod:{hp:30,dr:.1}},
  {id:'golem',n:'Golem',r:3,w:5.5,sc:[1.08,1.02,1.08],fin:{rough:.95,rock:true},trait:'golem',perk:'Living Stone',d:'Take 25% less damage and +20 maximum health. Heavy strikes cost 20% less stamina.',mod:{dr:.25,hp:20,heavyCost:.8}},
  {id:'dragonkin',n:'Dragonkin',r:4,w:3.2,fin:{rough:.3,metal:.35,cc:1,irid:.6},trait:'dragon',perk:'Dragon Blood',d:'Regenerate 2 health every second. +10% damage and +15 maximum health.',mod:{regen:2,dmg:1.1,hp:15}},
  {id:'seraph',n:'Seraph',r:5,w:1.3,fin:{rough:.16,cc:1,irid:1,emis:.07,glow:'#fff0c8'},trait:'seraph',perk:'Second Dawn',d:'+20% damage, health and stamina. Once per rest, a fatal blow leaves you standing at 1 health.',mod:{dmg:1.2,hpMul:1.2,stMul:1.2,secondWind:true}}];
const raceMod=()=>RACES[clamp(save.look?.race|0,0,RACES.length-1)].mod;
// shell colours and hair colours
const SHELLS=[{n:'Ivory',c:'#f2ede2'},{n:'Ember',c:'#d9714a'},{n:'Amber',c:'#e0b04a'},{n:'Crimson',c:'#c93a3a'},{n:'Rose',c:'#e889a8'},{n:'Violet',c:'#8e6ad8'},{n:'Cobalt',c:'#4f86d6'},{n:'Aqua',c:'#5fc4d0'},
  {n:'Sage',c:'#5aa86a'},{n:'Lime',c:'#9bc94a'},{n:'Umber',c:'#7a5236'},{n:'Slate',c:'#4a5060'},{n:'Onyx',c:'#232127'},{n:'Ashen Gold',c:'#c9a24a'},{n:'Verdigris',c:'#3f9a86'},{n:'Moonpearl',c:'#dcd6f5'},{n:'Pillfront Blue',c:'#33619e'}];
const HAIRC=[{n:'Chestnut',c:'#4a2f1e'},{n:'Auburn',c:'#8a4524'},{n:'Flax',c:'#d2aa62'},{n:'Silver',c:'#dcd8d0'},{n:'Raven',c:'#1e1b1e'},{n:'Berry',c:'#c74a7a'}];

/* shared geometry and materials (built once, on first use) */
const PG={},PM={},PMC={};
function pillGeos(){if(PG.lo)return PG;const R=PILL.R,RU=PILL_RU,cb=PILL.y0+R,ct=PILL.y1-R,s=PILL.seam,V=(x,y)=>new THREE.Vector2(x,y);
  const lo=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI/2;lo.push(V(Math.max(1e-3,Math.cos(a)*R),cb+Math.sin(a)*R))}lo.push(V(R,s+.03),V(R*.86,s+.03));
  const up=[V(R*.86,s-.05),V(RU,s-.05)];for(let i=0;i<=11;i++){const a=i/11*Math.PI/2;up.push(V(Math.max(1e-3,Math.cos(a)*RU),ct+Math.sin(a)*RU))}
  const lq=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;lq.push(V(Math.max(1e-3,Math.cos(a)*R*.8),cb+Math.sin(a)*R*.8))}lq.push(V(R*.8,s-.02),V(1e-3,s-.02));
  PG.lo=new THREE.LatheGeometry(lo,32);PG.up=new THREE.LatheGeometry(up,32);PG.liq=new THREE.LatheGeometry(lq,24);
  for(const s of[1,-1])PG['mitt'+(s>0?'L':'R')]=mergeGeometries([new THREE.SphereGeometry(.07,14,10).scale(1,1.08,.9).translate(0,-.035,0),new THREE.SphereGeometry(.03,10,8).scale(1,1.3,1).translate(-s*.055,-.015,.035)]);
  for(const k in PG)PG[k].userData.shared=true;return PG}
// the golem's shell: the same capsule, faceted and knocked about so it reads as carved stone
function rockGeos(){pillGeos();if(PG.rlo)return PG;const R=PILL.R,RU=PILL_RU,cb=PILL.y0+R,ct=PILL.y1-R,s=PILL.seam,V=(x,y)=>new THREE.Vector2(x,y);
  const lo=[];for(let i=0;i<=4;i++){const a=-Math.PI/2+i/4*Math.PI/2;lo.push(V(Math.max(1e-3,Math.cos(a)*R),cb+Math.sin(a)*R))}lo.push(V(R,s+.03),V(R*.86,s+.03));
  const up=[V(R*.86,s-.05),V(RU,s-.05),V(RU,(s+ct)/2)];for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;up.push(V(Math.max(1e-3,Math.cos(a)*RU),ct+Math.sin(a)*RU))}
  const mk=(pts,seed)=>{const n=new THREE.LatheGeometry(pts,11).toNonIndexed();n.deleteAttribute('uv');jitter(n,.013,seed);n.computeVertexNormals();n.userData.shared=true;return n};PG.rlo=mk(lo,3);PG.rup=mk(up,5);return PG}
/* ---------- the imported pill body ----------
   loadPillModel() reads the .glb in #pillModelData, stands it up, scales it to the pill's height (feet at PILL.y0, crown at PILL.y1),
   centres it and cuts it at the seam into an upper half (rides the chest) and a lower half (rides the hips), so every pose, race and
   cosmetic keeps working. Shell colours tint its textures; race finishes (stone, iridescence, glow) apply on top. */
const PMOD={on:false,lo:[],up:[],acc:{},r:PILL_RU,rs:PILL.R,wx:1,wz:1,wk:1};
async function loadPillModel(){const el=document.getElementById('pillModelData'),b64=(el?.textContent||'').replace(/\s+/g,'');if(!b64)return false;
  try{const{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const gltf=await new GLTFLoader().parseAsync(bin.buffer,'');return fitPillModel(gltf.scene,+(el.dataset.yaw||0))}
  catch(e){console.warn('Pill model could not load; using the built-in capsule.',e);return false}}
// some exporters (Godot among them) write triangles wound against their own normals; three would then draw the inside of the far wall
function fixWinding(g){const p=g.attributes.position,n=g.attributes.normal;if(!n)return 0;let bad=0,good=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),m=new THREE.Vector3();
  for(let t=0;t<p.count;t+=3){a.fromBufferAttribute(p,t);b.fromBufferAttribute(p,t+1).sub(a);c.fromBufferAttribute(p,t+2).sub(a);b.cross(c);m.set(0,0,0);for(let k=0;k<3;k++)m.x+=n.getX(t+k),m.y+=n.getY(t+k),m.z+=n.getZ(t+k);(b.dot(m)<0?bad++:good++)}
  if(bad<=good)return 0;for(const k in g.attributes){const at=g.attributes[k],s=at.itemSize,d=at.array;for(let t=0;t<at.count;t+=3)for(let j=0;j<s;j++){const i1=(t+1)*s+j,i2=(t+2)*s+j,x=d[i1];d[i1]=d[i2];d[i2]=x}at.needsUpdate=true}return bad}
// cut a non-indexed geometry with the level plane y=h: triangles that cross it are sliced, every attribute interpolated, winding kept
function cutAt(g,h){const keys=Object.keys(g.attributes),A=keys.map(k=>g.attributes[k]),out=[keys.map(()=>[]),keys.map(()=>[])],y=i=>A[keys.indexOf('position')].getY(i);
  const vert=(i,j,t)=>A.map((a,ki)=>{const n=a.itemSize,v=[];for(let c=0;c<n;c++){const x=a.array[i*n+c],z=j<0?x:a.array[j*n+c];v.push(x+(z-x)*t)}
    if(keys[ki]==='normal'){const l=Math.hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l}return v});
  const put=(side,...vs)=>{for(const v of vs)v.forEach((d,ki)=>out[side][ki].push(...d))};
  for(let t=0;t<g.attributes.position.count;t+=3){const ids=[t,t+1,t+2],up=ids.map(i=>y(i)>h?1:0),n=up[0]+up[1]+up[2];
    if(n===0||n===3){put(n?0:1,...ids.map(i=>vert(i,-1,0)));continue}
    const lone=up.findIndex(u=>n===1?u===1:u===0),a=ids[lone],b=ids[(lone+1)%3],c=ids[(lone+2)%3],sa=n===1?0:1,sb=1-sa;
    const ab=vert(a,b,(h-y(a))/(y(b)-y(a))),ac=vert(a,c,(h-y(a))/(y(c)-y(a))),va=vert(a,-1,0),vb=vert(b,-1,0),vc=vert(c,-1,0);
    put(sa,va,ab,ac);put(sb,ab,vb,vc);put(sb,ab,vc,ac)}
  return out.map(side=>{if(!side[0].length)return null;const o=new THREE.BufferGeometry();keys.forEach((k,ki)=>o.setAttribute(k,new THREE.BufferAttribute(new Float32Array(side[ki]),A[ki].itemSize,A[ki].normalized)));return o})}
function geoPick(g,tris){const out=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],n=a.itemSize,d=new a.array.constructor(tris.length*3*n);
    let o=0;for(const t of tris)for(let v=t*3;v<t*3+3;v++)for(let j=0;j<n;j++)d[o++]=a.array[v*n+j];out.setAttribute(k,new THREE.BufferAttribute(d,n,a.normalized))}return out}
/* Parts are found by name. "Body" is the shell: it is cut at the seam and takes the creator's colours. "Gear" rides the body in its own
   colours (belt, boots). Any other named part becomes a wearable piece (Helmet, Visor, Pack); a name ending in Trim takes the shell
   colour, one ending in Roll or another suffix joins its base piece. A model with no Body part is treated as all shell. */
function fitPillModel(src,yaw){src.updateMatrixWorld(true);const parts=[];
  src.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrixWorld);
    for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);fixWinding(g);
    const name=(o.name||o.parent?.name||'').replace(/[_.]\d+$/,''),mats=Array.isArray(o.material)?o.material:[o.material];
    if(mats.length>1&&g.groups.length){for(const gr of g.groups){const t=[];for(let i=gr.start/3;i<(gr.start+gr.count)/3;i++)t.push(i);parts.push({g:geoPick(g,t),m:mats[gr.materialIndex]||mats[0],name})}}
    else parts.push({g,m:mats[0],name})});
  if(!parts.length)return false;
  const named=parts.some(p=>p.name==='Body');for(const p of parts){p.role=!named||p.name==='Body'?'shell':p.name==='Gear'?'own':'acc'}
  const bb=new THREE.Box3(),grow=list=>{bb.makeEmpty();for(const p of list){p.g.computeBoundingBox();bb.union(p.g.boundingBox)}return bb.getSize(new THREE.Vector3())},shell=parts.filter(p=>p.role==='shell');
  // stand it up: a pill is taller than it is wide, so the body's longest side is its height
  let sz=grow(shell);const rot=new THREE.Matrix4();if(sz.z>sz.y*1.15&&sz.z>=sz.x)rot.makeRotationX(-Math.PI/2);else if(sz.x>sz.y*1.15)rot.makeRotationZ(Math.PI/2);
  if(yaw)rot.premultiply(new THREE.Matrix4().makeRotationY(yaw));for(const p of parts)p.g.applyMatrix4(rot);
  // the body spans the pill's height exactly, so the seam, face and hands of the rig land where they always have
  sz=grow(shell);const c=bb.getCenter(new THREE.Vector3()),s=(PILL.y1-PILL.y0)/sz.y,
    fit=new THREE.Matrix4().makeTranslation(0,PILL.y0,0).multiply(new THREE.Matrix4().makeScale(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-c.x,-bb.min.y,-c.z));
  // body width at head height sets where hats, glasses and race features sit; width at the seam sets the arms and the seam caps
  for(const p of parts){p.g.applyMatrix4(fit);if(!p.g.attributes.normal)p.g.computeVertexNormals()}
  // measured by slicing the body's triangles with a level plane, so a low-poly body measures as truly as a dense one
  const slice=h=>{let x=0,z=0,r=0;for(const p of shell){const q=p.g.attributes.position;for(let t=0;t<q.count;t+=3)for(let e=0;e<3;e++){const a=t+e,b=t+(e+1)%3,ya=q.getY(a),yb=q.getY(b);
      if((ya-h)*(yb-h)>0||ya===yb)continue;const k=(h-ya)/(yb-ya),px=q.getX(a)+(q.getX(b)-q.getX(a))*k,pz=q.getZ(a)+(q.getZ(b)-q.getZ(a))*k;x=Math.max(x,Math.abs(px));z=Math.max(z,Math.abs(pz));r=Math.max(r,Math.hypot(px,pz))}}return{x,z,r}};
  const se=slice(PILL.eye),ss=slice(PILL.seam),rx=se.x,rz=se.z,rs=ss.r;
  PMOD.wx=(rx||PILL_RU)/PILL_RU;PMOD.wz=(rz||PILL_RU)/PILL_RU;PMOD.wk=Math.max(PMOD.wx,PMOD.wz);PMOD.r=PILL_RU*PMOD.wk;PMOD.rs=rs||PILL.R;
  // cut the body and its gear at the seam by triangle centre; wearable pieces stay whole
  for(const p of parts){if(p.role==='acc'){const key=p.name.replace(/(Trim|Roll|Strap|Band)$/,'');(PMOD.acc[key]=PMOD.acc[key]||[]).push({g:Object.assign(p.g,{userData:{shared:true}}),src:p.m,trim:/Trim$/.test(p.name)});continue}
    // gear (belt, boots) stays in one piece on whichever half holds most of it; the body is cut cleanly along the seam
    let U=null,L=null;if(p.role==='own'){p.g.computeBoundingBox();if((p.g.boundingBox.min.y+p.g.boundingBox.max.y)/2>PILL.seam)U=p.g;else L=p.g}
    else[U,L]=cutAt(p.g,PILL.seam);
    for(const[g,dst]of[[U,PMOD.up],[L,PMOD.lo]])if(g){g.userData.shared=true;dst.push({g,src:p.m,vc:!!g.attributes.color,role:p.role})}}
  // caps inside the seam, so a bent pill never shows its hollow
  const cap=(up)=>{const g=new THREE.CircleGeometry(PMOD.rs*.96,28).toNonIndexed();g.rotateX(up?Math.PI/2:-Math.PI/2);g.translate(0,PILL.seam+(up?.004:-.004),0);g.deleteAttribute('uv');g.userData.shared=true;return{g,src:null,vc:false,role:'shell'}};
  PMOD.up.push(cap(true));PMOD.lo.push(cap(false));
  PMOD.on=true;return true}
// the body's material: race finish and shell colour, keeping the model's own texture, normal and roughness maps
const SKC={},OWC={};
function skinMat(ri,hex,p){if(p.role==='own')return ownMat(p.src);const k=ri+hex+(p.src?.uuid||'-')+(p.vc?'v':'');if(SKC[k])return SKC[k];const m=pillMat(ri,hex).clone(),s=p.src;
  if(s){for(const t of['map','normalMap','roughnessMap','aoMap','emissiveMap'])if(s[t])m[t]=s[t];if(s.normalScale&&m.normalMap)m.normalScale.copy(s.normalScale);if(s.transparent){m.transparent=true;m.opacity=s.opacity}}
  if(p.vc)m.vertexColors=true;if(!s)m.side=THREE.DoubleSide;return SKC[k]=m}
// gear and wearable pieces keep the model's own colours (a Trim piece takes the shell colour, a touch brighter, like a team stripe)
function ownMat(src,hex){const k=(src?.uuid||'-')+(hex||'');if(OWC[k])return OWC[k];const c=hex?new THREE.Color(hex):(src?.color?.clone()||new THREE.Color(.5,.5,.5));
  if(hex){const h={};c.getHSL(h);c.setHSL(h.h,Math.min(1,h.s*1.15+.05),Math.min(.62,h.l*1.15+.06))}
  const m=new THREE.MeshStandardMaterial({color:c,roughness:Math.min(src?.roughness??.8,.8),metalness:src?.metalness||0,envMapIntensity:.7,map:src?.map||null,normalMap:src?.normalMap||null});
  return OWC[k]=m}
function pfPiece(key,ctx,slot){const L=PMOD.on&&PMOD.acc[key];if(!L)return null;const g=new THREE.Group();
  for(const p of L){const m=new THREE.Mesh(p.g,ownMat(p.src,p.trim?ctx.top:null));m.castShadow=true;g.add(m)}
  // pieces are already in the pill's frame: undo the slot's offset and the body-width stretch the slot applies to built-in cosmetics
  g.position.y=slot==='up'?.28:-PILL.eye;g.scale.set(1/PMOD.wx,1,1/PMOD.wz);return g}
function rockModel(){if(PMOD.rlo)return;const mk=list=>list.map(p=>{if(p.role!=='shell'||!p.src)return p;const g=p.g.clone();jitter(g,.01,7);g.computeVertexNormals();g.userData.shared=true;return{...p,g}});PMOD.rlo=mk(PMOD.lo);PMOD.rup=mk(PMOD.up)}
function pm(){if(PM.acc)return PM;
  PM.acc=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.7,envMapIntensity:.6,side:THREE.DoubleSide});
  PM.soft=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,envMapIntensity:.7,side:THREE.DoubleSide});
  PM.metal=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.3,metalness:.8,envMapIntensity:1.2,side:THREE.DoubleSide});
  PM.eye=new THREE.MeshStandardMaterial({color:0x131116,roughness:.1,metalness:.2,envMapIntensity:1.3});
  PM.eyeW=new THREE.MeshStandardMaterial({color:0xf8f6f0,roughness:.3});
  PM.hi=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.7,1.7)});
  PM.leg=new THREE.MeshStandardMaterial({color:0x2e2a28,roughness:.6});
  PM.shoe=new THREE.MeshStandardMaterial({color:0x4a3324,roughness:.7});
  PM.glove=new THREE.MeshPhysicalMaterial({color:0xd8d2c6,roughness:.42,clearcoat:.4,envMapIntensity:.7});
  PM.glass=new THREE.MeshStandardMaterial({color:0x5fd4c4,roughness:.06,metalness:.3,emissive:0x1a5a54,emissiveIntensity:.7,transparent:true,opacity:.78});
  PM.visor=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,2.2,2),transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});
  PM.ember=new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.3,.45),transparent:true,opacity:.82,side:THREE.DoubleSide,depthWrite:false});
  PM.halo=new THREE.MeshBasicMaterial({color:new THREE.Color(1.75,1.3,.55)});
  PM.speck=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.45,1.3)});
  return PM}
function pillMat(ri,hex){const k=ri+hex;if(PMC[k])return PMC[k];const f=RACES[ri].fin,c=new THREE.Color(hex);
  // near-white shells would sit above the bloom threshold in direct dusk sun: cap the albedo so they read as cream, not glare
  const mx=Math.max(c.r,c.g,c.b);if(mx>.66)c.multiplyScalar(.66/mx);
  const m=new THREE.MeshPhysicalMaterial({color:c,roughness:f.rough??.4,metalness:f.metal||0,clearcoat:f.cc||0,clearcoatRoughness:f.ccr??.12,envMapIntensity:.9});
  if(f.sheen){m.sheen=f.sheen;m.sheenColor=new THREE.Color(f.sheenC||'#ffffff');m.sheenRoughness=.45}
  if(f.irid){m.iridescence=1;m.iridescenceIOR=1.4;m.iridescenceThicknessRange=[180,560]}
  if(f.emis){m.emissive=f.glow?new THREE.Color(f.glow):c.clone();m.emissiveIntensity=f.emis}
  if(f.rock)m.flatShading=true;
  return PMC[k]=m}

/* geometry helpers for cosmetics: sp() keeps smooth normals, part() (from the kit) is faceted */
function sp(g,hex,o={}){if(g.attributes.uv)g.deleteAttribute('uv');g.clearGroups();place(g,o.p,o.r,o.s);if(o.j)jitter(g,o.j,o.seed||1);g.computeVertexNormals();
  const c=col(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
function AM(list,mat){list=list.filter(Boolean);if(list.some(g=>!g.index)&&list.some(g=>g.index))list=list.map(g=>{if(!g.index)return g;const n=g.toNonIndexed();g.dispose();return n});
  const m=new THREE.Mesh(mergeGeometries(list),mat||pm().acc);for(const g of list)g.dispose();m.castShadow=true;return m}
function GR(...o){const g=new THREE.Group();for(const x of o)if(x)g.add(x);return g}
const sph=(r,a,b,c,d,ws=18,hs=10)=>new THREE.SphereGeometry(r,ws,hs,a??0,b??TAU,c??0,d??Math.PI);
const tor=(r,t,rs=6,ts=24,arc=TAU)=>new THREE.TorusGeometry(r,t,rs,ts,arc);
const ocyl=(rt,rb,h,s,t0,tl)=>new THREE.CylinderGeometry(rt,rb,h,s,1,true,t0,tl);
function starGeo(r1,r2,n=5,hole=0){const S=new THREE.Shape(),pt=(sh,ro,ri)=>{for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU+Math.PI/2,r=i%2?ri:ro;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}};
  pt(S,r1,r2);if(hole){const h=new THREE.Path();pt(h,r1*hole,r2*hole);S.holes.push(h)}const g=new THREE.ExtrudeGeometry(S,{depth:.012,bevelEnabled:false});g.translate(0,0,-.006);return g}
const D2=s=>[1,-1].map(s);
const EX=.095,EZ=pillZ(EX,0),EA=Math.atan2(EX,EZ),YD=PILL_YD;

/* the cosmetics catalogue. slot: face (turns with the gaze), up (upper shell), hip (lower shell).
   b(ctx) builds it; ctx.h is the hair colour. Face space: origin on the axis at eye height, +z forward. */
const CAT={
  none:{n:'None'},
  // head
  // the Pillfront soldier's own kit, cut from the imported model; without the model each falls back to the nearest built-in piece
  pfhelm:{n:'Pillfront Helmet',c:'head',pm:true,b:x=>pfPiece('Helmet',x,'head')||CAT.ironhelm.b(x)},
  brim:{n:'Warden Brim',c:'head',b:()=>AM([part(cyl(.47,.47,.026,20),'#3a2e26',{p:[0,.215,0],r:[-.05,0,0]}),part(cyl(.205,.24,.21,14),'#3a2e26',{p:[0,.33,-.005]}),part(cyl(.244,.244,.052,14),'#6a3a2a',{p:[0,.255,-.005]})])},
  hood:{n:'Pilgrim Hood',c:'head',b:()=>AM([sp(sph(.314,Math.PI/2+.95,TAU-1.9,0,Math.PI/2),'#6b5a48',{p:[0,YD,-.008]}),sp(ocyl(.314,.35,.52,20,.95,TAU-1.9),'#6b5a48',{p:[0,YD-.26,-.008]})],pm().soft)},
  mirror:{n:'Head Mirror',c:'head',b:()=>GR(AM([sp(tor(.292,.017,6,30),'#ece6da',{p:[0,.12,0],r:[Math.PI/2,0,0]})],pm().soft),AM([part(cyl(.075,.075,.016,20),'#d7dce2',{p:[0,.205,.278],r:[Math.PI/2-.55,0,0]}),part(tor(.077,.011,5,20),'#b08d48',{p:[0,.205,.278],r:[-.55,0,0]})],pm().metal),AM([part(ico(.017,0),'#2a2622',{p:[0,.21,.288]})]))},
  nurse:{n:'Nurse Cap',c:'head',b:()=>{const r=[-.45,0,0];return AM([part(box(.32,.11,.17),'#f4f1ea',{p:[0,.29,.05],r}),part(box(.34,.045,.06),'#e4ded2',{p:[0,.25,.14],r}),part(box(.066,.02,.012),'#c9302c',{p:[0,.333,.13],r}),part(box(.02,.066,.012),'#c9302c',{p:[0,.333,.13],r})])}},
  tophat:{n:'Top Hat',c:'head',b:()=>AM([part(cyl(.32,.32,.022,20),'#1e1b1e',{p:[0,.25,0]}),part(cyl(.2,.21,.36,16),'#1e1b1e',{p:[0,.44,0]}),part(cyl(.213,.213,.06,16),'#8a2a2a',{p:[0,.29,0]})])},
  beanie:{n:'Knit Beanie',c:'head',b:()=>AM([sp(sph(.3,0,TAU,0,Math.PI/2),'#c74a3a',{p:[0,YD,0],s:[1,1.12,1]}),sp(tor(.298,.034,8,26),'#a83a30',{p:[0,YD+.01,0],r:[Math.PI/2,0,0]}),sp(ico(.066,1),'#f4efe4',{p:[0,.4,0],j:.006})],pm().soft)},
  straw:{n:'Straw Hat',c:'head',b:()=>AM([part(cyl(.44,.42,.02,20),'#d9b866',{p:[0,.22,0],j:.004}),part(cyl(.17,.24,.16,12),'#d9b866',{p:[0,.31,0],j:.004}),part(cyl(.217,.231,.04,12),'#8a3a2a',{p:[0,.255,0]})])},
  wizard:{n:'Wizard Hat',c:'head',b:()=>AM([part(cyl(.4,.4,.02,18),'#4a3a8a',{p:[0,.22,0]}),part(cone(.235,.62,14),'#4a3a8a',{p:[0,.54,-.03],r:[-.12,0,0]}),part(cone(.075,.2,8),'#4a3a8a',{p:[0,.875,-.12],r:[-.65,0,0]}),part(cyl(.236,.24,.045,14),'#d9b866',{p:[0,.255,-.01]}),
    ...[[.13,.42,.12],[-.1,.55,.08],[.05,.68,.03],[-.16,.38,-.06],[.12,.5,-.1]].map(p=>part(ico(.024,0),'#f0d070',{p}))])},
  crown:{n:'Gilt Crown',c:'head',b:()=>{const L=[part(cyl(.218,.205,.1,10,1,true),'#e2b84a',{p:[0,.3,0]})];for(let i=0;i<8;i++){const a=i/8*TAU;L.push(part(cone(.034,.1,4),'#e2b84a',{p:[Math.sin(a)*.212,.395,Math.cos(a)*.212]}),part(ico(.017,0),'#f3d27a',{p:[Math.sin(a)*.212,.452,Math.cos(a)*.212]}))}
    return GR(AM(L,pm().metal),AM([part(ico(.03,0),'#c9302c',{p:[0,.3,.222]}),part(ico(.024,0),'#4f86d6',{p:[.222,.3,0]}),part(ico(.024,0),'#4f86d6',{p:[-.222,.3,0]}),part(ico(.024,0),'#5aa86a',{p:[0,.3,-.222]})]))}},
  bandana:{n:'Bandana',c:'head',b:()=>AM([sp(sph(.298,0,TAU,0,1.3),'#b83a2a',{p:[0,YD,0]}),sp(ico(.05,1),'#a3301f',{p:[0,.1,-.29]}),sp(box(.06,.15,.02),'#b83a2a',{p:[.04,0,-.295],r:[.2,0,.3]}),sp(box(.06,.13,.02),'#b83a2a',{p:[-.045,.005,-.295],r:[.2,0,-.35]}),
    ...[0,1,2,3,4,5].map(i=>{const a=i/6*TAU+.3;return sp(ico(.013,0),'#f4efe4',{p:[Math.sin(a)*.235,.245,Math.cos(a)*.235]})})],pm().soft)},
  ironhelm:{n:'Kettle Helm',c:'head',b:()=>AM([part(sph(.306,0,TAU,0,1.5,16,8),'#8e9196',{p:[0,YD,0]}),part(cyl(.4,.38,.025,20),'#8e9196',{p:[0,.085,0],r:[-.08,0,0]}),part(tor(.306,.014,4,18,Math.PI),'#6d6f73',{p:[0,YD,0],r:[0,Math.PI/2,0]})],pm().metal)},
  horned:{n:'Horned Helm',c:'head',b:()=>GR(AM([part(sph(.304,0,TAU,0,1.55,16,8),'#9a9ca2',{p:[0,YD,0]}),part(tor(.3,.022,5,24),'#b08d48',{p:[0,.075,0],r:[Math.PI/2,0,0]})],pm().metal),
    AM(D2(s=>[part(cone(.052,.26,8),'#ece3cf',{p:[s*.31,.24,0],r:[0,0,-s*.9]}),part(cone(.03,.13,6),'#ece3cf',{p:[s*.43,.36,0],r:[0,0,-s*.25]})]).flat()))},
  propeller:{n:'Propeller Cap',c:'head',b:()=>{const L=[0,1,2,3].map(k=>sp(sph(.299,k*Math.PI/2,Math.PI/2,0,Math.PI/2,6,8),k%2?'#e0b04a':'#4f86d6',{p:[0,YD,0]}));L.push(sp(box(.22,.016,.12),'#c93a3a',{p:[0,.07,.31]}),sp(cyl(.012,.012,.08,6),'#3b3f4a',{p:[0,.385,0]}));
    const pg=GR(AM([part(box(.34,.01,.055),'#c93a3a'),part(ico(.02,0),'#e0b04a')]));pg.position.y=.43;const g=GR(AM(L,pm().soft),pg);g.userData.spin=pg;return g}},
  sprout:{n:'Lucky Sprout',c:'head',b:()=>{const lv=GR(AM([sp(ico(.05,1),'#7fbf4a',{p:[.055,0,0],s:[1.3,.28,.65],r:[0,0,.45]}),sp(ico(.05,1),'#6aae3a',{p:[-.055,0,0],s:[1.3,.28,.65],r:[0,0,-.45]})],pm().soft));lv.position.y=.47;
    const g=GR(AM([part(cyl(.008,.013,.13,5),'#4f8a3a',{p:[0,.41,0]})]),lv);g.userData.sway=lv;return g}},
  bun:{n:'Top Bun',c:'head',hair:true,b:x=>AM([sp(sph(.296,0,TAU,0,1.05),x.h,{p:[0,YD,-.004]}),sp(ico(.1,2),x.h,{p:[0,.32,-.12],j:.008})],pm().soft)},
  mohawk:{n:'Mohawk',c:'head',hair:true,b:x=>{const L=[];for(let i=0;i<7;i++){const t=.85-i*.33;L.push(part(cone(.045,.17,5),x.h,{p:[0,YD+.33*Math.cos(t),.33*Math.sin(t)],r:[t,0,0]}))}return AM(L)}},
  laurel:{n:'Golden Laurel',c:'head',b:()=>{const L=[];for(let i=0;i<18;i++){const a=i/18*TAU;if(Math.abs(angD(a,0))<.35)continue;L.push(part(ico(.042,0),i%2?'#e2c860':'#b89a3a',{p:[Math.sin(a)*.272,.19+(i%2)*.02,Math.cos(a)*.272],s:[1.5,.45,.7],r:[0,a+Math.PI/2,.3]}))}return AM(L,pm().metal)}},
  // eyewear
  round:{n:'Round Specs',c:'eyew',b:()=>AM([...D2(s=>part(tor(.052,.009,5,18),'#b08d48',{p:[s*EX,0,.302]})),part(box(.05,.01,.01),'#b08d48',{p:[0,.012,.31]}),...D2(s=>part(box(.008,.012,.2),'#b08d48',{p:[s*.212,0,.2],r:[0,-s*.75,0]}))],pm().metal)},
  square:{n:'Scholar Frames',c:'eyew',b:()=>AM([...D2(s=>[part(box(.12,.014,.012),'#1e1b1e',{p:[s*EX,.042,.303]}),part(box(.12,.014,.012),'#1e1b1e',{p:[s*EX,-.042,.303]}),part(box(.014,.084,.012),'#1e1b1e',{p:[s*EX+.06,0,.3]}),part(box(.014,.084,.012),'#1e1b1e',{p:[s*EX-.06,0,.303]}),part(box(.008,.012,.2),'#1e1b1e',{p:[s*.212,0,.2],r:[0,-s*.75,0]})]).flat(),part(box(.05,.01,.01),'#1e1b1e',{p:[0,.012,.31]})])},
  monocle:{n:'Monocle',c:'eyew',b:()=>AM([part(tor(.056,.008,5,18),'#d4b04a',{p:[-EX,0,.304]}),part(box(.006,.22,.006),'#d4b04a',{p:[-.15,-.12,.29],r:[0,0,.35]})],pm().metal)},
  goggles:{n:'Aviator Goggles',c:'eyew',b:()=>GR(AM([sp(tor(.293,.02,6,30),'#5a4330',{p:[0,.14,0],r:[Math.PI/2,0,0]})],pm().soft),AM(D2(s=>part(cyl(.06,.064,.05,12),'#b08d48',{p:[s*.1,.15,.285],r:[Math.PI/2-.35,0,0]})),pm().metal),AM(D2(s=>sp(cyl(.05,.05,.052,14),'#5fd4c4',{p:[s*.1,.15,.287],r:[Math.PI/2-.35,0,0]})),pm().glass))},
  shades:{n:'Night Shades',c:'eyew',b:()=>AM([...D2(s=>part(box(.115,.07,.02),'#121114',{p:[s*.088,0,.302],r:[0,s*.18,0]})),part(box(.25,.014,.014),'#121114',{p:[0,.032,.31]}),...D2(s=>part(box(.008,.012,.2),'#121114',{p:[s*.212,0,.2],r:[0,-s*.75,0]}))],pm().metal)},
  eyepatch:{n:'Eyepatch',c:'eyew',b:()=>AM([part(cyl(.06,.06,.012,12),'#1a1716',{p:[-EX,.005,.288],r:[Math.PI/2,0,0]}),sp(tor(.293,.009,4,32),'#1a1716',{p:[0,.03,0],r:[-Math.PI/2,.38,0]})].map(g=>g.index?g.toNonIndexed():g))},
  brass:{n:'Plague Lenses',c:'eyew',b:()=>GR(AM(D2(s=>part(cyl(.042,.048,.08,10),'#b08d48',{p:[s*EX,0,.3],r:[Math.PI/2,0,0]})),pm().metal),...D2(s=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.082,12).rotateX(Math.PI/2),M.lens);m.position.set(s*EX,0,.302);return m}))},
  pfvisor:{n:'Pillfront Visor',c:'eyew',pm:true,b:x=>pfPiece('Visor',x,'eyew')||CAT.visor.b(x)},
  visor:{n:'Spark Visor',c:'eyew',b:()=>GR(new THREE.Mesh(ocyl(.31,.31,.075,24,-1,2),pm().visor),AM([part(tor(.31,.008,4,24,2),'#2a2a30',{p:[0,.04,0],r:[Math.PI/2,0,Math.PI/2-1]}),part(tor(.31,.008,4,24,2),'#2a2a30',{p:[0,-.04,0],r:[Math.PI/2,0,Math.PI/2-1]})],pm().metal))},
  starglass:{n:'Starglass',c:'eyew',b:()=>GR(AM(D2(s=>part(starGeo(.072,.034,5,.72),'#e2b84a',{p:[s*EX,0,.3]})),pm().metal),AM(D2(s=>part(starGeo(.052,.025),'#ff7aa8',{p:[s*EX,0,.296]}))))},
  // facial hair
  handlebar:{n:'Handlebar',c:'beard',hair:true,b:x=>AM([...D2(s=>sp(ico(.04,1),x.h,{p:[s*.042,-.078,.283],s:[1.7,.5,.7],r:[0,s*.3,s*.2]})),...D2(s=>sp(ico(.021,1),x.h,{p:[s*.108,-.052,.262]}))],pm().soft)},
  walrus:{n:'Walrus',c:'beard',hair:true,b:x=>AM([sp(ico(.075,2),x.h,{p:[0,-.095,.275],s:[1.45,.7,.5],j:.01})],pm().soft)},
  pencil:{n:'Pencil Line',c:'beard',hair:true,b:x=>AM(D2(s=>part(box(.065,.011,.015),x.h,{p:[s*.03,-.072,.288],r:[0,s*.2,-s*.08]})))},
  full:{n:'Full Beard',c:'beard',hair:true,b:x=>AM([sp(ocyl(.301,.312,.26,20,-1.35,2.7),x.h,{p:[0,-.2,0],j:.008}),sp(ico(.1,2),x.h,{p:[0,-.31,.22],s:[1.55,.85,.65],j:.01}),...D2(s=>sp(ico(.05,1),x.h,{p:[s*.045,-.075,.29],s:[1.5,.55,.6]}))],pm().soft)},
  goatee:{n:'Goatee',c:'beard',hair:true,b:x=>AM([sp(ico(.05,1),x.h,{p:[0,-.225,.28],s:[.9,1.3,.55],j:.006}),sp(ico(.03,1),x.h,{p:[0,-.072,.29],s:[2.2,.55,.6]})],pm().soft)},
  chops:{n:'Mutton Chops',c:'beard',hair:true,b:x=>AM([sp(ocyl(.302,.306,.22,6,.95,.7),x.h,{p:[0,-.13,0],j:.006}),sp(ocyl(.302,.306,.22,6,-1.65,.7),x.h,{p:[0,-.13,0],j:.006})],pm().soft)},
  sage:{n:'Sage Beard',c:'beard',hair:true,b:x=>AM([sp(ocyl(.301,.31,.2,18,-1.2,2.4),x.h,{p:[0,-.17,0],j:.008}),sp(cone(.17,.58,12),x.h,{p:[0,-.53,.235],r:[Math.PI-.12,0,0],j:.008}),...D2(s=>sp(ico(.05,1),x.h,{p:[s*.045,-.075,.29],s:[1.5,.55,.6]}))],pm().soft)},
  braided:{n:'Braided Beard',c:'beard',hair:true,b:x=>GR(AM([sp(ocyl(.301,.312,.24,20,-1.3,2.6),x.h,{p:[0,-.19,0],j:.008}),...D2(s=>sp(ico(.05,1),x.h,{p:[s*.045,-.075,.29],s:[1.5,.55,.6]})),...[0,1,2,3,4].map(i=>sp(ico(.043,1),x.h,{p:[0,-.33-i*.075,.272-i*.006]}))],pm().soft),AM([part(cyl(.036,.036,.022,8),'#b08d48',{p:[0,-.635,.25]})],pm().metal))},
  gilded:{n:'Gilded Beard',c:'beard',b:()=>AM([sp(ocyl(.301,.312,.26,20,-1.35,2.7),'#e2b84a',{p:[0,-.2,0],j:.008}),sp(ico(.1,2),'#e2b84a',{p:[0,-.31,.22],s:[1.55,.85,.65],j:.01}),...D2(s=>sp(ico(.05,1),'#f0cf6a',{p:[s*.045,-.075,.29],s:[1.5,.55,.6]}))].map(g=>g.toNonIndexed()),pm().metal)},
  // extras
  beak:{n:'Plague Beak',c:'extra',b:()=>AM([sp(cone(.075,.36,14),'#e9e2d0',{p:[0,-.11,.43],r:[Math.PI/2+.28,0,0]}),sp(tor(.293,.012,4,30),'#5a4330',{p:[0,-.01,0],r:[Math.PI/2,0,0]})],pm().soft)},
  stetho:{n:'Stethoscope',c:'extra',slot:'up',b:()=>GR(AM([sp(tor(.3,.013,6,32),'#2a2a2e',{p:[0,1.26,0],r:[Math.PI/2+.28,0,0]}),...D2(s=>sp(cyl(.007,.007,.17,6),'#2a2a2e',{p:[s*.045,1.1,.302]}))],pm().soft),AM([part(cyl(.036,.036,.016,12),'#d7dce2',{p:[0,1.01,.305],r:[Math.PI/2,0,0]}),part(box(.1,.012,.012),'#d7dce2',{p:[0,1.025,.302]})],pm().metal))},
  scarf:{n:'Wool Scarf',c:'extra',slot:'up',b:()=>AM([sp(tor(.302,.056,8,30),'#b8412f',{p:[0,1.26,0],r:[Math.PI/2,0,0]}),sp(box(.1,.3,.045),'#b8412f',{p:[.13,1.08,.3],r:[.12,0,.12]}),sp(box(.104,.045,.05),'#e8d9a8',{p:[.148,.965,.313],r:[.12,0,.12]})],pm().soft)},
  bowtie:{n:'Bow Tie',c:'extra',slot:'up',b:()=>AM([...D2(s=>part(cone(.05,.09,4),'#8a2a4a',{p:[s*.045,1.24,.302],r:[0,0,s*Math.PI/2]})),part(ico(.024,0),'#6a1a3a',{p:[0,1.24,.306]})])},
  cape:{n:'Gate Cape',c:'extra',slot:'up',b:()=>GR(AM([sp(ocyl(.31,.42,.98,22,Math.PI-1.55,3.1),'#5a2420',{p:[0,.88,-.01]}),sp(ocyl(.322,.312,.07,22,Math.PI-1.62,3.24),'#7a2a24',{p:[0,1.37,-.01]})],pm().soft),AM(D2(s=>part(ico(.03,0),'#b8913c',{p:[s*.3,1.36,.03]})),pm().acc))},
  pfpack:{n:'Pillfront Pack',c:'extra',slot:'up',pm:true,b:x=>pfPiece('Pack',x,'up')||CAT.satchel.b(x)},
  satchel:{n:'Satchel',c:'extra',slot:'up',b:()=>GR(AM([sp(tor(.305,.014,4,34),'#5a3a26',{p:[0,1.08,0],r:[-Math.PI/2,.55,0]})],pm().soft),AM([part(box(.17,.15,.075),'#7a5236',{p:[.262,.86,.12],r:[0,1.1,0]}),part(box(.175,.06,.082),'#5a3a26',{p:[.264,.92,.122],r:[0,1.1,0]}),part(ico(.016,0),'#b08d48',{p:[.295,.9,.155]})]))},
  plaster:{n:'Cheek Plaster',c:'extra',b:()=>AM([part(box(.095,.028,.01),'#ead6bc',{p:[.16,-.07,.242],r:[0,.59,.6]}),part(box(.095,.028,.01),'#ead6bc',{p:[.16,-.07,.243],r:[0,.59,-.6]})])},
  apron:{n:'Work Apron',c:'extra',slot:'hip',b:()=>{const g=AM([sp(ocyl(.296,.306,.5,16,-1,2),'#e6dcc4',{p:[0,.78,0]}),sp(tor(.297,.012,4,30),'#c9b89a',{p:[0,1.02,0],r:[Math.PI/2,0,0]})],pm().soft);g.userData.up=AM([sp(ocyl(.297,.297,.24,12,-.62,1.24),'#e6dcc4',{p:[0,1.17,0]})],pm().soft);return g}},
  wings:{n:'Ember Wings',c:'extra',slot:'up',b:()=>{const S=new THREE.Shape();S.moveTo(0,0);S.quadraticCurveTo(.2,.02,.34,.3);S.quadraticCurveTo(.2,.24,.14,.12);S.quadraticCurveTo(.08,.06,0,0);
    const wg=new THREE.ExtrudeGeometry(S,{depth:.008,bevelEnabled:false});const g=new THREE.Group(),W2=[];for(const s of[1,-1]){const p=new THREE.Group();p.position.set(s*.12,1.28,-.27);const m=new THREE.Mesh(wg,pm().ember);m.scale.x=s;m.rotation.x=.15;p.add(m);g.add(p);W2.push(p)}g.userData.flap=W2;return g}},
};
const CATS={head:['none','pfhelm','brim','hood','mirror','nurse','tophat','beanie','straw','wizard','crown','bandana','ironhelm','horned','propeller','sprout','bun','mohawk','laurel'],
  eyew:['none','pfvisor','round','square','monocle','goggles','shades','eyepatch','brass','visor','starglass'],
  beard:['none','handlebar','walrus','pencil','full','goatee','chops','sage','braided','gilded'],
  extra:['none','pfpack','beak','stetho','scarf','bowtie','cape','satchel','plaster','apron','wings']};
const LOOK_KEYS=['head','eyew','beard','extra'];
const defLook=()=>({race:0,top:16,bot:16,hair:0,head:'pfhelm',eyew:'pfvisor',beard:'none',extra:'pfpack'});
function fixLook(l){const d=defLook();l=Object.assign(d,l||{});l.race=clamp(l.race|0,0,RACES.length-1);l.top=clamp(l.top|0,0,SHELLS.length-1);l.bot=clamp(l.bot|0,0,SHELLS.length-1);l.hair=clamp(l.hair|0,0,HAIRC.length-1);
  for(const k of LOOK_KEYS)if(!CATS[k].includes(l[k]))l[k]=d[k];return l}
// network form: eight small integers
const encLook=l=>[l.race,l.top,l.bot,l.hair,...LOOK_KEYS.map(k=>Math.max(0,CATS[k].indexOf(l[k])))];
function decLook(a){if(!Array.isArray(a))return defLook();const l={race:a[0]|0,top:a[1]|0,bot:a[2]|0,hair:a[3]|0};LOOK_KEYS.forEach((k,i)=>{l[k]=CATS[k][clamp(a[4+i]|0,0,CATS[k].length-1)]});return fixLook(l)}
const lookSpec=l=>({race:l.race,top:SHELLS[l.top].c,bot:SHELLS[l.bot].c,hair:HAIRC[l.hair].c,head:l.head,eyew:l.eyew,beard:l.beard,extra:l.extra});

/* race features. Ears are cones flattened into blades; everything here is in the pill's own frame
   (un: upper shell, hn: lower shell, face: turns with the gaze). */
function raceTraits(r,race,spec,mTop,mBot,face,un,hn){const P2=pm(),t=race.trait;if(!t)return;
  const ears=(len,rad,tilt,y)=>face.add(AM(D2(s=>{const g=new THREE.ConeGeometry(rad,len,8);g.translate(0,len/2,0);g.scale(1,1,.42);g.rotateZ(-s*(Math.PI/2-tilt));g.translate(s*.265,y,-.03);return g}),mTop));
  const tusks=(rad,len,x,y)=>face.add(AM(D2(s=>part(cone(rad,len,6).translate(0,len*.5,0),'#efe6cc',{p:[s*x,y,pillZ(x,y)-.03],r:[.5,0,-s*.2]}))));
  const glowSprite=(c,sc,y,parent,op=.5)=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));g.scale.setScalar(sc);g.position.y=y;parent.add(g);return g};
  if(t==='curl'&&(!spec.head||spec.head==='none'))face.add(AM([[-.07,.3,.06],[0,.33,.02],[.07,.3,.05],[0,.3,-.08]].map((p,i)=>sp(ico(.055,1),spec.hair||'#4a2f1e',{p,j:.006,seed:i+1})),pm().soft));
  if(t==='goblin')ears(.32,.085,-.3,0);
  if(t==='elf')ears(.27,.05,.62,.02);
  if(t==='dwarf')hn.add(GR(AM([sp(tor(.29,.03,6,30),'#4a3324',{p:[0,.72,0],r:[Math.PI/2,0,0]})],pm().soft),AM([part(box(.1,.075,.03),'#c9a24a',{p:[0,.72,.3]}),part(box(.05,.03,.035),'#6a4a2a',{p:[0,.72,.31]})],pm().metal)));
  if(t==='orc')tusks(.034,.15,.085,-.31);
  if(t==='ogre'){tusks(.05,.21,.11,-.33);face.add(AM([[-.13,.07,.25],[.16,-.04,.235],[.06,.2,.22],[-.2,-.12,.19]].map((p,i)=>sp(ico(.034,1),spec.top,{p,s:[1,1,.6],seed:i})),mTop))}
  if(t==='golem'){const gm=new THREE.MeshBasicMaterial({color:new THREE.Color(.35,1.7,1.5)}),z=PILL_RU+.014;
    un.add(AM([part(box(.014,.16,.012),'#fff',{p:[0,.93,z]}),...D2(s=>part(box(.012,.09,.012),'#fff',{p:[s*.05,.97,z-.004],r:[0,s*.17,s*.6]})),part(tor(.04,.009,5,16),'#fff',{p:[0,.83,z]}),
      part(box(.012,.11,.012),'#fff',{p:[.17,1.02,.245],r:[0,.62,.5]}),part(box(.012,.08,.012),'#fff',{p:[-.2,.88,.21],r:[0,-.78,-.4]})],gm));
    hn.add(AM([part(box(.012,.12,.012),'#fff',{p:[.1,.45,.272],r:[0,.36,.35]}),part(box(.012,.07,.012),'#fff',{p:[-.14,.55,.253],r:[0,-.52,-.6]})],gm));
    un.add(AM([[.1,1.47,.06],[-.08,1.46,-.1],[.17,1.36,-.14],[-.19,1.3,.1]].map((p,i)=>sp(ico(.075,1),i%2?'#5f7f3a':'#6f8f44',{p,s:[1.3,.38,1.1],j:.012,seed:i+3})),pm().acc));
    r.anim.push((dt,tt)=>{const k=.7+.3*Math.sin(tt*2.2+r.seed);gm.color.setRGB(.35*k,1.7*k,1.5*k)})}
  if(t==='dragon'){const hc='#cdb894',kc='#8a2a1e';
    face.add(AM(D2(s=>[part(cone(.07,.4,8).translate(0,.2,0),hc,{p:[s*.14,.17,-.03],r:[-.42,0,-s*.5]}),part(cone(.032,.16,6).translate(0,.08,0),hc,{p:[s*.2,.12,-.13],r:[-1.15,0,-s*.6]})]).flat(),pm().acc));
    un.add(AM([.86,1.02,1.18,1.33].map((y,i)=>part(cone(.055-i*.006,.2-i*.02,4),kc,{p:[0,y,-pillZ(0,y-PILL.eye)+.02],r:[-Math.PI/2+.6,0,0]})),pm().acc));
    hn.add(AM([.42,.6].map(y=>part(cone(.05,.18,4),kc,{p:[0,y,-PILL.R+.02],r:[-Math.PI/2+.6,0,0]})),pm().acc));
    const t0=new THREE.Group();t0.position.set(0,-.4,-.2);r.hips.add(t0);const segs=[];let par=t0;
    for(let i=0;i<5;i++){const sg=new THREE.Group();if(i)sg.position.z=-.15;par.add(sg);const g=new THREE.ConeGeometry(.1*(1-i*.15),.21,8);g.rotateX(-Math.PI/2);g.translate(0,0,-.08);sg.add(new THREE.Mesh(g,mBot));segs.push(sg);par=sg}
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.09,.17,4).scale(1,1,.3).rotateZ(Math.PI/2).rotateX(-Math.PI/2).translate(0,0,-.2),P2.acc);tip.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(tip.geometry.attributes.position.count*3).fill(.45),3));par.add(tip);
    r.anim.push((dt,tt)=>{segs.forEach((s,i)=>{s.rotation.y=Math.sin(tt*2.6+r.seed-i*.8)*.26;s.rotation.x=i?.2:-.3})});
    const E=[];for(let i=0;i<6;i++){const s=glowSprite(new THREE.Color(2.4,.9,.3),.08,0,r.root,.9);s.userData.ph=i/6;E.push(s)}
    r.anim.push((dt,tt)=>{for(const s of E){const ph=s.userData.ph,k=(tt*.45+ph)%1,a=ph*13+tt*.8;s.position.set(Math.cos(a)*(.3+k*.25),.3+k*1.5,Math.sin(a)*(.3+k*.25));s.material.opacity=.9*(1-k);s.scale.setScalar(.05+.06*(1-k))}})}
  if(t==='seraph'){const h=new THREE.Mesh(tor(.18,.022,6,30),P2.halo);h.rotation.x=Math.PI/2-.42;face.add(h);const g=glowSprite(new THREE.Color(1.6,1.3,.7),.5,0,face,.14);
    r.anim.push((dt,tt)=>{h.position.y=g.position.y=.5+Math.sin(tt*1.8+r.seed)*.025});
    const S=new THREE.Shape();S.moveTo(0,0);S.quadraticCurveTo(.16,.08,.36,.36);S.quadraticCurveTo(.3,.2,.34,.12);S.quadraticCurveTo(.24,.1,.3,.0);S.quadraticCurveTo(.18,.02,.22,-.1);S.quadraticCurveTo(.1,-.04,0,0);
    const wg=new THREE.ExtrudeGeometry(S,{depth:.012,bevelEnabled:false}),wm=new THREE.MeshStandardMaterial({color:0xe9e2d4,emissive:0xffe8c0,emissiveIntensity:.03,roughness:.7,side:THREE.DoubleSide}),W2=[];
    for(const s of[1,-1]){const p=new THREE.Group();p.position.set(s*.08,.98,-.26);const m=new THREE.Mesh(wg,wm);m.scale.set(s*1.75,1.75,1);m.rotation.x=.12;p.add(m);un.add(p);W2.push(p)}
    r.anim.push((dt,tt)=>{const f=Math.sin(tt*2.6+r.seed)*.28;W2[0].rotation.y=-.45-f;W2[1].rotation.y=.45+f});
    const C=[[2.2,1.9,1.2],[1.6,1.8,2.4],[2.4,1.5,1.8]],S2=[];for(let i=0;i<7;i++){const s=glowSprite(new THREE.Color(...C[i%3]),.1,0,r.root,.5);s.userData.ph=i/7;S2.push(s)}
    r.anim.push((dt,tt)=>{for(const s of S2){const ph=s.userData.ph,a=tt*.9+ph*TAU;s.position.set(Math.cos(a)*.5,.3+((tt*.18+ph)%1)*1.4,Math.sin(a)*.5);s.scale.setScalar(.1+.06*Math.sin(tt*6+ph*20))}})}}

/* build one pill: spec {race, top, bot, hair, head, eyew, beard, extra, scale} */
function buildPill(spec){const G0=pillGeos(),P2=pm(),ri=clamp(spec.race|0,0,RACES.length-1),race=RACES[ri],rock=!!race.fin.rock;if(rock)rockGeos();
  const root=new THREE.Group(),body=new THREE.Group(),inner=new THREE.Group();root.add(body);body.position.y=PILL.by;body.add(inner);inner.position.y=-PILL.by;
  const b={},mk=(n,p,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);(p?b[p]:inner).add(o);b[n]=o};
  mk('hips',null,0,.67,0);mk('spine','hips',0,.06,0);mk('chest','spine',0,.3,0);mk('neck','chest',0,.25,0);mk('head','neck',0,.1,0);
  const shx=.37*(PMOD.on?Math.max(.85,Math.min(1.35,PMOD.rs/PILL.R)):1);for(const[s,c]of[[1,'L'],[-1,'R']]){mk('sh'+c,'chest',s*shx,.08,0);mk('el'+c,'sh'+c,0,-.28,0);mk('hand'+c,'el'+c,0,-.26,0)}
  const mTop=pillMat(ri,spec.top),mBot=pillMat(ri,spec.bot),cast=m=>{m.castShadow=true;return m};
  const upper=new THREE.Group();b.spine.add(upper);
  if(PMOD.on){if(rock)rockModel();
    for(const p of rock?PMOD.rlo:PMOD.lo){const m=cast(new THREE.Mesh(p.g,skinMat(ri,spec.bot,p)));m.position.y=-.67;b.hips.add(m)}
    for(const p of rock?PMOD.rup:PMOD.up){const m=cast(new THREE.Mesh(p.g,skinMat(ri,spec.top,p)));m.position.y=-.73;upper.add(m)}}
  else{const lo=cast(new THREE.Mesh(rock?PG.rlo:G0.lo,mBot));lo.position.y=-.67;b.hips.add(lo);
    const um=cast(new THREE.Mesh(rock?PG.rup:G0.up,mTop));um.position.y=-.73;upper.add(um)}
  // ub and hb hold the up and hip slot cosmetics, modelled for a pill that stood .28 higher: they sit .28 lower.
  // un and hn are in the pill's own frame, for race features.
  const ub=new THREE.Group();ub.position.y=-1.01;upper.add(ub);const hb=new THREE.Group();hb.position.y=-.95;b.hips.add(hb);
  const un=new THREE.Group();un.position.y=-.73;upper.add(un);const hn=new THREE.Group();hn.position.y=-.67;b.hips.add(hn);
  const face=new THREE.Group();face.rotation.order='YXZ';face.position.y=PILL.eye-.73;upper.add(face);
  for(const[s,c]of[[1,'L'],[-1,'R']]){const m=cast(new THREE.Mesh(G0['mitt'+c],rock?mTop:P2.glove));if(rock)m.scale.setScalar(1.25);b['hand'+c].add(m)}
  const r={root,body,inner,hips:b.hips,spine:b.spine,chest:b.chest,neck:b.neck,head:b.head,L:{sh:b.shL,el:b.elL,hand:b.handL},R:{sh:b.shR,el:b.elR,hand:b.handR},
    phase:Math.random()*6,seed:Math.random()*9,t:0,pill:true,by:PILL.by,upper,face,anim:[],spec,amp:0,_rx:0,_rz:0,_ry:0,_lift:0,_sq:0,_sy:0,_dz:0,_free:false};
  const ctx={h:spec.hair||'#4a2f1e',top:spec.top||'#f2ede2'};
  for(const k of['head','eyew','beard','extra']){const id=spec[k];if(!id||id==='none'||!CAT[id]||!CAT[id].b)continue;const it=CAT[id],o=it.b(ctx);
    (it.slot==='up'?ub:it.slot==='hip'?hb:face).add(o);if(o.userData.up)ub.add(o.userData.up);
    if(o.userData.spin){const p=o.userData.spin;r.anim.push(dt=>{p.rotation.y+=dt*13})}
    if(o.userData.sway){const p=o.userData.sway;r.anim.push((dt,t)=>{p.rotation.z=Math.sin(t*2.2+r.seed)*.18})}
    if(o.userData.flap){const[a,c]=o.userData.flap;r.anim.push((dt,t)=>{const f=Math.sin(t*3.4+r.seed)*.22;a.rotation.y=-.35-f;c.rotation.y=.35+f})}}
  raceTraits(r,race,spec,mTop,mBot,face,un,hn);
  // an imported body wider or narrower than the capsule: hats, glasses and race features follow its head
  if(PMOD.on&&(Math.abs(PMOD.wx-1)>.02||Math.abs(PMOD.wz-1)>.02))for(const g of[ub,hb,un,hn,face]){g.scale.x*=PMOD.wx;g.scale.z*=PMOD.wz}
  root.traverse(o=>{if(o.isMesh&&o.material!==P2.visor&&o.material!==P2.ember&&o.material.blending!==THREE.AdditiveBlending)o.castShadow=true});
  const sc=spec.scale||1,rs=race.sc||[1,1,1];root.scale.set(sc*rs[0],sc*rs[1],sc*rs[2]);
  return r}
function disposePill(r){if(!r)return;r.root.traverse(o=>{if(o.isMesh||o.isSprite){if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()}});if(r.root.parent)r.root.parent.remove(r.root)}
function pillSync(r,dt,time){if(!r.pill)return;r.upper.quaternion.copy(r.chest.quaternion);
  r.face.rotation.set(clamp((r.neck.rotation.x+r.head.rotation.x)*.35,-.25,.25),r.neck.rotation.y+r.head.rotation.y,0);
  for(const a of r.anim)a(dt,time)}

function propMesh(list,mat=M.flat){const g=mergeGeometries(list);const m=new THREE.Mesh(g,mat);m.castShadow=true;return m}
function makeBlade(){const g=new THREE.Group();g.rotation.x=Math.PI/2;g.position.y=-.03;
  g.add(propMesh([part(cyl(.022,.026,.2,6),'#3e2f24',{p:[0,-.02,0]}),part(box(.17,.03,.05),'#b08d48',{p:[0,.085,0]}),part(ico(.03,0),'#b08d48',{p:[0,-.13,0]})]));
  const s=new THREE.Shape();s.moveTo(-.024,0);s.lineTo(-.03,.62);s.lineTo(0,.92);s.lineTo(.03,.62);s.lineTo(.024,0);s.lineTo(-.024,0);
  const bg=new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelThickness:.007,bevelSize:.006,bevelSegments:1});bg.translate(0,.1,-.005);bg.computeVertexNormals();
  const bm=new THREE.Mesh(bg,M.steel);bm.castShadow=true;g.add(bm);return g}
function makeLantern(){const g=new THREE.Group();g.position.y=-.07;const L=[part(cyl(.006,.006,.16,4),'#b08d48',{p:[0,-.08,0]}),part(cone(.075,.07,6),'#7d6030',{p:[0,-.19,0]}),part(cyl(.062,.054,.035,6),'#7d6030',{p:[0,-.335,0]}),part(new THREE.TorusGeometry(.018,.005,4,8),'#b08d48',{p:[0,-.005,0]})];
  for(let i=0;i<6;i++){const a=i/6*TAU;L.push(part(box(.008,.13,.008),'#b08d48',{p:[Math.sin(a)*.056,-.26,Math.cos(a)*.056]}))}g.add(propMesh(L));
  const fl=new THREE.Mesh(new THREE.IcosahedronGeometry(.036,1),M.flame);fl.position.y=-.26;g.add(fl);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.75,.3),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));halo.scale.setScalar(.42);halo.position.y=-.26;g.add(halo);
  return{g,fl,halo}}
// the player (and co-op allies): a pill from a saved look, with blade and lantern
function buildWarden(look){const L=fixLook(look),r=buildPill(lookSpec(L));
  r.weapon=makeBlade();r.R.hand.add(r.weapon);const ln=makeLantern();r.L.hand.add(ln.g);r.lantern=ln.g;r.flame=ln.fl;r.halo=ln.halo;r.lookKey=JSON.stringify(encLook(L));return r}

/* villagers of Kindlewick, as pill-folk */
const LOOKS={
  constance:{race:0,top:'#8f8aa6',bot:'#b9a37a',hair:'#cfc8bd',head:'hood',eyew:'round'},
  bram:{race:4,top:'#c0623a',bot:'#5a3a26',hair:'#7a3f22',head:'bandana',beard:'full',extra:'apron'},
  wren:{race:1,top:'#7fb08a',bot:'#e6dcc4',hair:'#2a1c14',head:'bun',extra:'apron'},
  isolde:{race:5,top:'#7f9a6a',bot:'#7a2622',head:'pfhelm',extra:'cape'},
  tobin:{race:0,top:'#e8d9a8',bot:'#6a8a4a',hair:'#e2ded6',head:'straw',beard:'walrus',scale:.97},
  pip:{race:2,top:'#8fbf5a',bot:'#4f6f9a',head:'propeller',scale:.72},
  hesk:{race:3,top:'#b48ab0',bot:'#5a4f6a',hair:'#dcd8d0',head:'bun',eyew:'square',extra:'scarf',scale:.94},
  aldous:{race:0,top:'#d6c7a6',bot:'#6a5038',hair:'#5a3e2a',head:'mirror',eyew:'monocle',beard:'goatee',extra:'stetho'},
  mara:{race:1,top:'#e2b24a',bot:'#b8412f',head:'beanie',extra:'satchel'},
  dunn:{race:6,top:'#8a9a7a',bot:'#7a2622',hair:'#6a4a2a',head:'ironhelm',beard:'chops'}};
function npcProp(kind){let g,vert=false,hand='R';
  if(kind==='staff'){hand='L';vert=true;const L=[part(cyl(.022,.028,1.95,6),'#6b4b33',{p:[0,-.02,0]}),part(cone(.07,.07,6),'#8a6a35',{p:[0,1.02,0]}),part(cyl(.06,.055,.035,6),'#8a6a35',{p:[0,.78,0]})];for(let i=0;i<6;i++){const a=i/6*TAU;L.push(part(box(.008,.2,.008),'#b08d48',{p:[Math.sin(a)*.052,.89,Math.cos(a)*.052]}))}
    g=new THREE.Group();g.add(propMesh(L));const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.04,1),M.flame);f.position.y=.89;g.add(f);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.75,.3),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.75}));h.scale.setScalar(.6);h.position.y=.89;g.add(h)}
  else if(kind==='spear'){vert=true;g=propMesh([part(cyl(.02,.024,2.2,6),'#6b4b33',{p:[0,.2,0]}),part(cone(.04,.22,4),'#b9bcc0',{p:[0,1.41,0]}),part(box(.08,.04,.04),'#b08d48',{p:[0,1.29,0]})])}
  else if(kind==='hammer'){g=new THREE.Group();g.rotation.x=Math.PI/2;g.add(propMesh([part(cyl(.018,.02,.42,5),'#6b4b33',{p:[0,.12,0]}),part(box(.08,.09,.18),'#3b3a3b',{p:[0,.32,0]})]))}
  else if(kind==='ladle'){g=new THREE.Group();g.rotation.x=Math.PI/2+.3;g.add(propMesh([part(cyl(.012,.014,.75,5),'#6b4b33',{p:[0,.25,0]}),part(ico(.05,0),'#6b4b33',{p:[0,.62,0],s:[1,.5,1]})]))}
  else if(kind==='book'){hand='L';g=new THREE.Group();g.position.set(-.04,-.06,.06);g.rotation.set(-.4,0,-1.2);g.add(propMesh([part(box(.2,.025,.26),'#5a2a22',{}),part(box(.18,.03,.24),'#ece3cf',{p:[0,.015,0]})]))}
  else if(kind==='cane'){vert=true;g=propMesh([part(cyl(.014,.016,.9,5),'#5a3e2a',{p:[0,-.38,0]}),part(new THREE.TorusGeometry(.05,.014,4,8,Math.PI),'#5a3e2a',{p:[.05,.07,0]})])}
  else if(kind==='basket'){hand='L';g=propMesh([part(cyl(.13,.1,.12,8),'#a07a4a',{p:[0,-.14,0]}),part(new THREE.TorusGeometry(.12,.01,4,10,Math.PI),'#7a5a3a',{p:[0,-.08,0]}),part(ico(.05,0),'#b8322a',{p:[.03,-.07,.02]}),part(ico(.05,0),'#8fa33a',{p:[-.04,-.07,-.02]})])}
  g.userData={vertical:vert,hand};return g}
function buildNPC(id,propKind){const r=buildPill(LOOKS[id]);if(propKind){const p=npcProp(propKind);(p.userData.hand==='L'?r.L:r.R).hand.add(p);r.prop=p}return r}

/* pose helpers */
const sr=(o,x,y,z)=>o.rotation.set(x,y,z);
function key(t,frames){if(t<=frames[0][0])return frames[0][1];for(let i=1;i<frames.length;i++){if(t<=frames[i][0]){const[t0,v0]=frames[i-1],[t1,v1,e]=frames[i];const k=(t-t0)/(t1-t0);const f=e==='o'?easeOut(k):e==='i'?easeIn(k):easeIO(k);return v0.map((x,j)=>lerp(x,v1[j],f))}}return frames[frames.length-1][1]}
const PA={
  l1:{dur:.62,win:.2,act:.12,trail:[.12,.36]},
  l2:{dur:.6,win:.18,act:.12,trail:[.1,.34]},
  l3:{dur:.8,win:.32,act:.12,trail:[.24,.48]},
  hv:{dur:1.12,win:.56,act:.12,trail:[.46,.72]},
  roll:{dur:.62,inv:[.04,.42]},drink:{dur:1.05,at:.62},quaff:{dur:.8,at:.46},draw:{dur:1e9},drawH:{dur:1e9},loose:{dur:.32},diag:{dur:.72,at:.28},hurt:{dur:.38},rest:{dur:1e9},rev:{dur:1e9},down:{dur:1e9},sit:{dur:1e9},wake:{dur:1.7},hop:{dur:.6},sleep:{dur:1e9},rise:{dur:1.75}};
const PACT=['idle','l1','l2','l3','hv','roll','drink','diag','hurt','down','rest','rev','dead','sit','wake','hop','sleep','rise','draw','drawH','loose','quaff'];
/* the body. A capsule rocks on its round base: _rx tips it forward, _rz to the side, _ry twists it, _lift raises it,
   _sq squashes it (negative stretches) and _sy/_dz move it up and forward onto a seat. bodyApply turns these into a
   transform that keeps the base on the ground, so every pose below only has to say how the pill leans. */
function bodyApply(r){const R=PILL.R,h=r.by-R,rx=r._rx,rz=r._rz,sq=r._sq,sy=1-sq,sxz=1+sq*.55;
  r.body.rotation.set(rx,r._ry+(r._spin||0),rz);r.body.scale.set(sxz,sy,sxz);
  r.body.position.set(-R*rz-h*Math.sin(rz),R+h*Math.cos(rx)*Math.cos(rz)-r.by*sq+r._lift+r._sy,R*rx+h*Math.sin(rx)+r._dz)}
// the toddle: each step rocks the pill onto one side of its base and gives a small hop, landing with a squash.
// Standing still it breathes, sways a little and its mitts bob.
function poseBase(r,sp,dt,time,ampK=1){const tgt=Math.min(1.25,sp)*ampK;r.amp=damp(r.amp||0,tgt,9,dt);const A=r.amp,still=1-Math.min(1,A*3);
  if(tgt>.03)r.phase+=dt*(5.2+sp*6.2);else r.phase=damp(r.phase,Math.round(r.phase/Math.PI)*Math.PI,5,dt);
  const ph=r.phase,st=Math.sin(ph),hop=Math.abs(st),br=Math.sin(time*2.1+r.seed);
  r._free=false;r._sy=0;r._dz=0;r._ry=st*.09*A;
  r._rx=.12*A;r._rz=st*.16*A+Math.sin(time*1.25+r.seed)*.014*still;r._lift=hop*.09*A;r._sq=Math.pow(1-hop,3)*.08*A-br*.012*still;
  r.hips.rotation.set(0,0,0);r.hips.position.y=.67;sr(r.spine,0,0,0);sr(r.chest,br*.012,-st*.1*A,0);sr(r.neck,-.05*A,0,0);sr(r.head,0,0,0);
  const bob=Math.sin(time*2.6+r.seed)*.018*still;r.L.hand.position.y=-.26+bob;r.R.hand.position.y=-.26-bob;
  sr(r.L.sh,-st*.6*A-.05,0,.22+.22*A);sr(r.L.el,-.3-.25*A,0,0);sr(r.R.sh,st*.6*A-.05,0,-.22-.22*A);sr(r.R.el,-.3-.25*A,0,0);
  return{ph,sw:st*.6*A,amp:A,hop}}
// sitting: the pill perches on the seat and leans back a touch
function sitPose(r,seat,k=1,time=0){r._sy=lerp(r._sy,seat-.05,k);r._rx=lerp(r._rx,-.12,k);r._rz=lerp(r._rz,0,k);r._lift*=1-k;r._dz=lerp(r._dz,-.06,k);r._ry*=1-k;r._sq=lerp(r._sq,.02+Math.sin(time*1.9+r.seed)*.01,k)}
function posePlayer(r,s,dt,time){
  poseBase(r,s.ride?0:(s.sp||0),dt,time);sr(r.L.el,-.4,0,0);sr(r.R.el,-.55,0,0);r.L.sh.rotation.z=.24;r.R.sh.rotation.x-=.05;r.R.sh.rotation.z=-.24;
  const a=s.a,T=s.t||0,R=PILL.R,h=r.by-R;r._spin=0;r._aim=null;if(r.weapon&&r.weapon.userData.rx0!=null)r.weapon.rotation.set(r.weapon.userData.rx0,0,0);
  // the shield raised: the off arm comes across the chest, the body hunches behind it
  const bw=r.weapon&&r.weapon.userData.bow;if(bw)r.weapon.rotation.x=0;
  if(s.blk&&(a==='idle'||a==='hurt'||!a)){sr(r.L.sh,-1.05,-.2,-.5);sr(r.L.el,-1.45,0,0);sr(r.R.sh,-.5,0,-.35);sr(r.R.el,-.9,0,0);r._rx+=.1;r._sq+=.05;sr(r.neck,-.08,0,0)}
  // the bow: the bow arm straight out in front, the string hand pulled back to the cheek as the draw fills
  else if(a==='draw'||a==='drawH'||a==='loose'){const k=a==='loose'?Math.max(0,1-T/.12):clamp(T/(a==='drawH'?1.1:.6),0,1),e=easeIO(k);
    sr(r.L.sh,-1.5,.12,-.12);sr(r.L.el,-.08,0,0);sr(r.R.sh,-1.45+.1*e,-.35*e,.25+.55*e);sr(r.R.el,-.4-1.55*e,0,0);sr(r.chest,0,-.25*e,0);r._ry=-.15*e;r._rx=.04;r._sq=.03*e;if(bw)r.weapon.rotation.x=Math.PI/2*e;// the bow turns upright as it comes up
    if(a==='loose'){const j=1-clamp(T/.32,0,1);sr(r.R.sh,-1.3,-.2,1.05*j+.2);sr(r.R.el,-.7*j-.3,0,0);r._rx=-.05*j}}
  else if(r.wst&&r.wst[a])armPose(r,a,T,r.wst[a]);
  else if(a==='l1'||a==='l2'||a==='l3'||a==='hv'){
    // arms and chest carry the cut; the whole capsule leans, twists, hops and squashes into it. bd = [lean, lift, squash, twist]
    let ch,sh,el,bd;
    if(a==='l1'){ch=key(T,[[0,[0,0,0]],[.2,[0,-.75,0]],[.32,[0,.6,0],'o'],[.62,[0,0,0]]]);sh=key(T,[[0,[-.3,0,-.2]],[.2,[-1.3,.3,-1.25]],[.32,[-1.35,-.2,.55],'o'],[.62,[-.4,0,-.2]]]);el=key(T,[[0,[-.6,0,0]],[.2,[-.9,0,0]],[.32,[-.15,0,0],'o'],[.62,[-.5,0,0]]]);
      bd=key(T,[[0,[0,0,0,0]],[.2,[-.1,0,-.04,-.3]],[.32,[.24,.04,.06,.32],'o'],[.62,[0,0,0,0]]])}
    else if(a==='l2'){ch=key(T,[[0,[0,.4,0]],[.18,[0,.75,0]],[.3,[0,-.65,0],'o'],[.6,[0,0,0]]]);sh=key(T,[[0,[-1.2,0,.4]],[.18,[-1.4,-.2,.75]],[.3,[-1.3,.3,-1.3],'o'],[.6,[-.4,0,-.2]]]);el=key(T,[[0,[-.8,0,0]],[.18,[-1,0,0]],[.3,[-.1,0,0],'o'],[.6,[-.5,0,0]]]);
      bd=key(T,[[0,[0,0,0,.15]],[.18,[-.08,0,-.04,.32]],[.3,[.24,.04,.06,-.32],'o'],[.6,[0,0,0,0]]])}
    else if(a==='l3'){ch=key(T,[[0,[0,0,0]],[.32,[-.25,-.2,0]],[.44,[.24,.1,0],'o'],[.8,[0,0,0]]]);sh=key(T,[[0,[-.4,0,-.2]],[.32,[-2.9,0,-.25]],[.44,[-.55,0,-.05],'o'],[.8,[-.4,0,-.2]]]);el=key(T,[[0,[-.5,0,0]],[.32,[-.6,0,0]],[.44,[-.1,0,0],'o'],[.8,[-.5,0,0]]]);
      bd=key(T,[[0,[0,0,0,0]],[.32,[-.22,.16,-.1,0]],[.44,[.28,0,.14,0],'o'],[.56,[.2,0,.03,0]],[.8,[0,0,0,0]]])}
    else{ch=key(T,[[0,[0,0,0]],[.56,[-.35,-.1,0]],[.68,[.28,0,0],'o'],[1.12,[0,0,0]]]);sh=key(T,[[0,[-.4,0,-.2]],[.56,[-3.0,0,-.15]],[.68,[-.45,0,0],'o'],[1.12,[-.4,0,-.2]]]);el=key(T,[[0,[-.5,0,0]],[.56,[-.9,0,0]],[.68,[-.05,0,0],'o'],[1.12,[-.5,0,0]]]);
      const lsh=key(T,[[0,[-.2,0,.2]],[.56,[-2.7,0,-.3]],[.68,[-.6,0,-.2],'o'],[1.12,[-.2,0,.2]]]);sr(r.L.sh,lsh[0],lsh[1],lsh[2]);sr(r.L.el,-.9,0,0);
      // the heavy: crouch, spring up with the blade overhead, slam down and squash flat on the landing
      bd=key(T,[[0,[0,0,0,0]],[.3,[-.06,0,.12,0]],[.56,[-.24,.46,-.12,0],'o'],[.68,[.26,0,.24,0],'i'],[.84,[.18,0,.05,0]],[1.12,[0,0,0,0]]])}
    r._rx=bd[0]+r._rx*.3;r._lift=bd[1];r._sq=bd[2];r._ry=bd[3];r._rz*=.3;
    sr(r.chest,ch[0],ch[1],ch[2]);sr(r.R.sh,sh[0],sh[1],sh[2]);sr(r.R.el,el[0],el[1],el[2]);r.spine.rotation.x+=ch[0]*.5}
  else if(a==='roll'){
    // a real tumble: the capsule goes end over end, its centre riding high on the round ends and low on its side
    const k=clamp(T/.55,0,1),tk=Math.sin(Math.PI*k),th=easeIO(k)*TAU,sq=k<.12?.14*(k/.12):k>.86?.14*((1-k)/.14):0;r._free=true;
    r.body.rotation.set(th,0,0);r.body.scale.set(1+sq*.5,1-sq,1+sq*.5);r.body.position.set(0,R+h*Math.abs(Math.cos(th))*(1-sq)+.12*tk,0);
    sr(r.L.sh,-1.5*tk,0,.5);sr(r.R.sh,-1.5*tk,0,-.5);sr(r.L.el,-.7,0,0);sr(r.R.el,-.7,0,0)}
  else if(a==='drink'||a==='quaff'){const T2=a==='quaff'?T*1.31:T,k=key(T2,[[0,[0]],[.3,[1]],[.8,[1]],[1.05,[0]]])[0],g=T2>.62&&T2<1.02?Math.sin((T2-.62)*28)*(1-(T2-.62)/.4):0;
    sr(r.L.sh,-1.9*k,0,-.65*k+.24*(1-k));sr(r.L.el,-1.3*k-.3,0,0);sr(r.neck,-.25*k,0,0);r._rx=-.26*k;r._sq=-.06*k+g*.05;r._rz=g*.06}
  else if(a==='diag'){const k=key(T,[[0,[0]],[.22,[1],'o'],[.5,[1]],[.72,[0]]])[0];sr(r.L.sh,-2.7*k,0,.24+.25*k);sr(r.L.el,-.2,0,0);sr(r.spine,-.12*k,0,0);r._rx=-.16*k;r._sq=-.09*k;r._lift=.06*k}
  else if(a==='hurt'){const k=Math.sin(Math.PI*clamp(T/.38,0,1)),sd=(r.seed|0)%2?1:-1;r._rx=-.4*k;r._rz=.15*k*sd;r._sq=.12*k;r._lift=0;r.L.sh.rotation.z+=.8*k;r.R.sh.rotation.z-=.8*k;r.spine.rotation.x-=.2*k}
  else if(a==='down'||a==='dead'){r._free=true;const br=Math.sin(time*1.6)*.012;r.body.rotation.set(-Math.PI/2+.07,0,a==='dead'?.25:0);r.body.scale.set(1+br,1,1+br);r.body.position.set(0,R+.01,-h*.85);
    sr(r.L.sh,-.2,0,1.35);sr(r.R.sh,-.2,1.4,-1.35);sr(r.L.el,-.2,0,0);sr(r.R.el,-.2,0,0)}
  else if(a==='sleep'){r._free=true;const br=Math.sin(time*1.05+r.seed)*.022;r.body.rotation.set(-Math.PI/2+.05,0,.16);r.body.scale.set(1+br,1-br*.4,1+br);r.body.position.set(0,R+.02,-h*.86);
    sr(r.L.sh,-.5,0,.55);sr(r.L.el,-1.3,0,0);sr(r.R.sh,-.45,0,-.5);sr(r.R.el,-1.25,0,0);sr(r.neck,.08,0,0)}
  else if(a==='rise'){
    // jolted awake: sits up off the bedroll, rocks onto its base and turns to look for the noise
    if(T<1.05){r._free=true;const k=easeIO(clamp(T/1.05,0,1)),th=lerp(-Math.PI/2+.05,0,k),j=Math.sin(Math.PI*clamp(T/.3,0,1))*.06;r.body.rotation.set(th+j,0,.16*(1-k));r.body.scale.set(1,1,1);r.body.position.set(0,R+h*Math.cos(th),h*.9*Math.sin(th));
      sr(r.L.sh,lerp(-.5,-.3,k),0,lerp(.55,.3+.9*Math.sin(Math.PI*k),k));sr(r.R.sh,lerp(-.45,-.3,k),0,-lerp(.5,.3+.9*Math.sin(Math.PI*k),k));sr(r.L.el,lerp(-1.3,-.3,k),0,0);sr(r.R.el,lerp(-1.25,-.3,k),0,0)}
    else{const l=clamp((T-1.05)/.7,0,1),d=1-l;r._sq=.16*d*d*d;r._rz=Math.sin(l*18)*.05*d;r._rx=.06*d;r._lift=0;r._ry=Math.sin(l*Math.PI*1.5)*.55*d;sr(r.neck,-.1*d,0,0)}}
  else if(a==='rest'){const br=Math.sin(time*1.4+r.seed);r._rx=-.3;r._rz=br*.02;r._sq=.04+br*.012;r._lift=0;r._ry=0;sr(r.L.sh,-.9,0,.4);sr(r.L.el,-.5,0,0);sr(r.R.sh,-.8,0,-.4);sr(r.R.el,-.6,0,0);sr(r.neck,.15,0,0)}
  else if(a==='rev'){r._rx=.32;r._sq=.05;r._lift=0;sr(r.L.sh,-1.4,0,.1);sr(r.L.el,-.3,0,0);sr(r.R.sh,-.6,0,-.3);r._rz=Math.sin(time*7)*.03}
  else if(a==='sit'){const seat=(s.seat??.56)+.04,sw=Math.sin(time*1.1+r.seed);sitPose(r,seat,1,time);r._rz=sw*.02;sr(r.L.sh,-.35,0,.32);sr(r.L.el,-.5,0,0);sr(r.R.sh,-.4,0,-.32);sr(r.R.el,-.6,0,0);sr(r.neck,.25+sw*.04,0,0)}
  else if(a==='wake'){const seat=(s.seat??.56)+.04;
    // wake up: stretch and shiver on the seat, hop down off it, land with a squash and a wobble
    if(T<.6){const st=Math.sin(Math.PI*T/.6);sitPose(r,seat,1,time);r._sq=-.1*st;r._rz=Math.sin(T*22)*.05*st;sr(r.L.sh,-.2,0,.3+2.2*st);sr(r.R.sh,-.2,0,-.3-2.2*st);sr(r.L.el,-.2,0,0);sr(r.R.el,-.2,0,0);sr(r.neck,-.3*st,0,0)}
    else if(T<1.12){const j=(T-.6)/.52,arc=Math.sin(Math.PI*j);r._sy=lerp(seat-.05,0,easeIn(j));r._lift=arc*.3;r._dz=lerp(-.06,.08,j);r._rx=.18*arc-.12*(1-j);r._rz=0;r._sq=-.08*arc;r._ry=0;
      sr(r.L.sh,-.3,0,.3+1.6*arc);sr(r.R.sh,-.3,0,-.3-1.6*arc);sr(r.L.el,-.2,0,0);sr(r.R.el,-.2,0,0)}
    else{const l=clamp((T-1.12)/.58,0,1),d=1-l;r._dz=.08*d*d;r._sq=.18*d*d*d;r._rz=Math.sin(l*20)*.07*d;r._rx=.08*d;r._lift=0;r._ry=0}}
  else if(a==='hop'){const k=clamp(T/.6,0,1),u=clamp((k-.15)/.7,0,1),j=Math.sin(Math.PI*u),sq=k<.15?k/.15:k>.85?(1-k)/.15:0;
    r._lift=.34*j;r._sq=.12*sq-.08*j;r._rx=0;r._rz=0;r._ry=easeIO(u)*TAU;sr(r.L.sh,-.3,0,.3+2.2*j);sr(r.R.sh,-.3,0,-.3-2.2*j);sr(r.L.el,-.2,0,0);sr(r.R.el,-.2,0,0)}
  // in the saddle: the pill sits up on the horse's back and rides its gait
  if(s.ride){r._sy=s.ride;r._lift*=.25;r._dz=-.05;r._rz*=.5;r._lift+=Math.abs(Math.sin(time*(s.sp>1.7?11:6)))*.03*Math.min(1,s.sp)}
  if(!r._free)bodyApply(r);if(!r.hum)aimWeapon(r);
  if(r.flame){const f=1+Math.sin(time*23)*.08+Math.sin(time*37)*.05;r.flame.scale.setScalar(f)}
  if(r.lantern&&r.lantern.parent===r.hips){r.lantern.rotation.x=-(r._free?0:r._rx)*.85+Math.sin(time*4.3)*.06;r.lantern.rotation.z=Math.sin(time*3)*.05-(r._free?0:r._rz)*.8}
  else if(r.lantern){r.lantern.rotation.x=-(r.L.sh.rotation.x+r.L.el.rotation.x+r.spine.rotation.x+r.chest.rotation.x+(r._free?0:r._rx))*.85;r.lantern.rotation.z=Math.sin(time*3)*.05-(r.L.sh.rotation.z+(r._free?0:r._rz))*.8}
  pillSync(r,dt,time)}
// villager poses: idle, walk, hammer, stir, sit, read, guard, mentor, counter, elder, play, talk, wave
function poseNPC(r,n,dt,time){const m=n.mode,b=poseBase(r,n.sp||0,dt,time,m==='play'?1.2:m==='elder'?.75:1),s=r.seed,tk=n.talk||0;n.beat=false;
  if(m==='hammer'){const c=(time*.85+s)%1.25,up=c<.8?easeIO(c/.8):1-easeIn(clamp((c-.8)/.13,0,1));if(n._c!=null&&n._c<.93&&c>=.93)n.beat=true;n._c=c;
    sr(r.R.sh,-.45-1.9*up,0,-.22);sr(r.R.el,-1.0+.55*up,0,0);sr(r.L.sh,-.55,0,.24);sr(r.L.el,-.75,0,0);sr(r.spine,.25-.1*up,0,0);r.chest.rotation.y=-.18;sr(r.neck,.25,0,0);
    r._rx+=.04+.16*(1-up)-.08*up;r._sq+=c>.9&&c<1.12?Math.sin(Math.PI*(c-.9)/.22)*.09:0;r._lift+=.05*up}
  else if(m==='stir'){const a=time*2.1+s;sr(r.R.sh,-.8+Math.sin(a)*.16,0,-.16+Math.cos(a)*.14);sr(r.R.el,-.75+Math.cos(a)*.1,0,0);sr(r.L.sh,-.5,0,.26);sr(r.L.el,-1.2,0,0);sr(r.spine,.24,0,0);sr(r.neck,.3,0,0);
    r._rx+=.14;r._rz+=Math.sin(a)*.04;r._ry+=Math.cos(a)*.06}
  else if(m==='sit'){sitPose(r,n.seat??.55,1,time);sr(r.spine,.12,0,0);sr(r.neck,.12+Math.sin(time*.7+s)*.05,0,0);const kn=Math.sin(time*5+s)*.06;sr(r.L.sh,-.5,0,.2);sr(r.L.el,-.7+kn,0,0);sr(r.R.sh,-.5,0,-.2);sr(r.R.el,-.7-kn,0,0);r._rz+=Math.sin(time*.9+s)*.02}
  else if(m==='read'){sr(r.L.sh,-.6,0,.2);sr(r.L.el,-1.35,0,0);const pg=Math.max(0,Math.sin(time*.5+s))**8;sr(r.R.sh,-.55-pg*.3,0,-.26+pg*.3);sr(r.R.el,-1.2,0,0);sr(r.neck,.3,0,0);sr(r.head,.12,0,0);sr(r.spine,.08,0,0);r._rx+=.09;r._rz+=Math.sin(time*.4+s)*.02;r._lift+=pg*.03}
  else if(m==='guard'){sr(r.R.sh,-.12,0,-.16);sr(r.R.el,-.95,0,0);sr(r.L.sh,.05,0,.18);sr(r.L.el,-.2,0,0);sr(r.spine,0,0,0);r.head.rotation.y=Math.sin(time*.25+s)*.45;r._sq-=.02;r._rz+=Math.sin(time*.5+s)*.025}
  else if(m==='mentor'){sr(r.L.sh,-.3,0,.26);sr(r.L.el,-.6,0,0);sr(r.R.sh,-.25,0,-.18);sr(r.R.el,-.7,0,0);sr(r.spine,.06,0,0);r._rz+=Math.sin(time*.8+s)*.03}
  else if(m==='counter'){const w=Math.sin(time*1.6+s);sr(r.L.sh,-.62,0,.18+w*.1);sr(r.L.el,-.55,0,0);sr(r.R.sh,-.62,0,-.18);sr(r.R.el,-.55,0,0);sr(r.spine,.18,0,0);r._rx+=.1;r._rz+=w*.03}
  else if(m==='elder'){sr(r.spine,.24,0,0);sr(r.neck,-.18,0,0);sr(r.R.sh,-.35+b.sw*.15,0,-.2);sr(r.R.el,-.55,0,0);r._rx+=.17;r._sq+=.03}
  else if(m==='play'){if(Math.sin(time*.45+s)>.25){const hp=Math.abs(Math.sin(time*7+s));sr(r.L.sh,-.2,0,1.3+hp*.5);sr(r.R.sh,-.2,0,-1.3-hp*.5);sr(r.L.el,0,0,0);sr(r.R.el,0,0,0);
    r._lift+=hp*.22;r._sq+=Math.pow(1-hp,4)*.14-hp*.06;r._ry+=Math.sin(time*1.7+s)*1.2;r._rz+=Math.cos(time*7+s)*.08}}
  else if(m==='wave'){sr(r.R.sh,-.4,0,-2.5+Math.sin(time*9)*.25);sr(r.R.el,-.5,0,0);r._rz+=Math.sin(time*9)*.04}
  else if(m==='idle'){sr(r.L.sh,-.05,0,.2);sr(r.R.sh,-.05,0,-.2)}
  if(tk>0&&m!=='hammer'&&m!=='stir'&&m!=='sit'&&m!=='read'){const g=Math.sin(time*3.1+s);r.R.sh.rotation.x=lerp(r.R.sh.rotation.x,-.55+g*.25,tk);r.R.el.rotation.x=lerp(r.R.el.rotation.x,-1.1,tk);r.R.sh.rotation.z=lerp(r.R.sh.rotation.z,-.34,tk)}
  if(tk>0){r.head.rotation.x+=Math.sin(time*5.3)*.04*tk;r._lift+=Math.abs(Math.sin(time*8.5+s))*.025*tk;r._rx+=.05*tk}
  if(n.look){r.neck.rotation.y+=n.look*.4;r.head.rotation.y+=n.look*.55;r.head.rotation.x+=n.lookP||0}
  bodyApply(r);
  if(r.prop&&r.prop.userData.vertical){const h=r.prop.userData.hand==='L'?r.L:r.R;r.prop.rotation.x=-(h.sh.rotation.x+h.el.rotation.x+r.spine.rotation.x+r.chest.rotation.x+r._rx);r.prop.rotation.z=-h.sh.rotation.z-r._rz}
  pillSync(r,dt,time)}
