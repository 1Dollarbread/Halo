
/* ===================== renderer & scene ===================== */
const canvas=$('gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}
catch(e){bootMsg('WebGL is not available in this browser.');throw e}
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.95;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=QS().soft?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,2400);
const SUN=new THREE.Vector3(-.5,.27,-.82).normalize();
const SKY={zen:new THREE.Color(.15,.19,.31),hor:new THREE.Color(.9,.66,.46),sun:new THREE.Color(1.4,1.0,.68),fog:new THREE.Color(.6,.5,.41)};
scene.fog=new THREE.FogExp2(SKY.fog.clone(),.0056);
const W={time:{value:0},chimneys:[],flames:[]};

function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const TX={};
function buildTextures(){
  TX.glow=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(.25,'rgba(255,255,255,.26)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  TX.sigil=canvasTex(512,512,(g,w,h)=>{g.translate(256,256);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=5;[240,206,120].forEach(r=>{g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()});g.font='bold 22px monospace';g.textAlign='center';const R=mulberry(7),ch='01<>{}#%&/\\=+*';for(let i=0;i<64;i++){g.save();g.rotate(i/64*TAU);g.fillText(ch[Math.floor(R()*ch.length)],0,-216);g.restore()}for(let i=0;i<12;i++){g.save();g.rotate(i/12*TAU);g.fillRect(-2,-200,4,78);g.restore()}});
}

/* ===================== sky & light ===================== */
function buildSky(){
  const uN={value:0},mk=(r)=>{const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{uSun:{value:SUN},uZen:{value:SKY.zen},uHor:{value:SKY.hor},uSunC:{value:SKY.sun},uFog:{value:SKY.fog},uT:{value:0},uNight:uN},
    vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 uSun,uZen,uHor,uSunC,uFog;uniform float uT,uNight;varying vec3 vD;
      float h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(uHor,uZen,pow(clamp(y,0.,1.),.42));
        float sd=max(dot(d,uSun),0.);c+=uSunC*(pow(sd,5.)*.2*(1.-uNight*.85)+pow(sd,40.)*.42*(1.-uNight*.55)+pow(sd,600.)*.7*uNight);c+=uSunC*smoothstep(.9993,.9997,sd)*(11.-uNight*6.);
        if(uNight>0.&&y>-.02){vec3 q=d*250.;vec3 qi=floor(q);float r=h31(qi);float st=step(.9952,r)*smoothstep(.42,.0,length(fract(q)-.5));
          vec3 nb=normalize(vec3(.62,.5,-.6));float band=exp(-pow(dot(d,nb)*4.2,2.))*fb(d.xz*3.1+d.y*2.+7.)*.9;
          float hz=smoothstep(-.02,.22,y);c+=(vec3(.9,.95,1.)*st*(.55+.45*sin(uT*2.3+r*80.))*2.2+vec3(.32,.38,.62)*band*.16)*uNight*hz;}
        if(y>0.){vec2 cp=d.xz/(y+.09);float n=fb(cp*.85+vec2(uT*.006,uT*.0025));float cl=smoothstep(.5,.78,n)*smoothstep(0.,.16,y);
          vec3 cc=mix(uHor*.55+uZen*.4,uZen*1.3,smoothstep(.0,.6,y));cc+=uSunC*pow(sd,3.)*(1.4-uNight*.95)*(1.-n*.6);c=mix(c,cc*(.72+.45*n),cl*.8);}
        c=mix(c,uFog*1.08,smoothstep(.1,-.03,y));gl_FragColor=vec4(c,1.);}`});
    const s=new THREE.Mesh(new THREE.SphereGeometry(r,48,24),m);s.renderOrder=-10;s.frustumCulled=false;return s};
  W.sky=mk(2000);scene.add(W.sky);
  const env=new THREE.Scene();env.add(mk(50));W.envScene=env;
  const pm=new THREE.PMREMGenerator(renderer);W.envRT=pm.fromScene(env,.02,.1,200);scene.environment=W.envRT.texture;pm.dispose();
  W.skyU=W.sky.material.uniforms;W.skyU.uNight=uN;
}
function buildLights(){
  const s=W.sun=new THREE.DirectionalLight(new THREE.Color(1,.84,.67),2.8);
  s.castShadow=true;const q=QS();s.shadow.mapSize.set(q.shadow,q.shadow);
  const sc=s.shadow.camera;sc.left=-36;sc.right=36;sc.top=36;sc.bottom=-36;sc.near=1;sc.far=320;s.shadow.bias=-.0005;s.shadow.normalBias=.04;
  scene.add(s,s.target);
  W.hemi=new THREE.HemisphereLight(new THREE.Color(.58,.62,.74),new THREE.Color(.34,.28,.22),.62);scene.add(W.hemi);
}

/* ===================== materials ===================== */
const M={};
function sway(m,amp,mode){m.onBeforeCompile=sh=>{sh.uniforms.uT=W.time;
  const k=mode==='cloth'?'float k=(1.-uv.y)*(.35+uv.x*.65);':mode==='tip'?'float k=max(0.,position.y);':'float k=1.;';
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
  ${k}float ph=dot(position,vec3(.23,.11,.19));transformed.x+=sin(uT*1.7+ph)*${amp.toFixed(3)}*k;transformed.z+=cos(uT*1.35+ph*1.3)*${(amp*.75).toFixed(3)}*k;transformed.y+=sin(uT*2.3+ph*2.)*${(amp*.3).toFixed(3)}*k;`)};
  m.customProgramCacheKey=()=>'sway'+mode+amp;return m}
function buildMats(){
  M.flat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9,metalness:0,envMapIntensity:.5});
  M.ground=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96,metalness:0,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  M.terrain=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.97,metalness:0,envMapIntensity:.4});
  M.leaf=sway(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,envMapIntensity:.45}),.06,'all');
  M.cloth=sway(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9,side:THREE.DoubleSide,envMapIntensity:.4}),.16,'cloth');
  M.glow=new THREE.MeshBasicMaterial({vertexColors:true});M.glow.color.setScalar(.58); // lamps, windows and embers: glowing, not glaring
  M.char=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82,metalness:0,envMapIntensity:.55,side:THREE.DoubleSide});
  M.steel=new THREE.MeshStandardMaterial({color:0xd5d8de,flatShading:true,metalness:.9,roughness:.26,envMapIntensity:1.15});
  M.flame=new THREE.MeshBasicMaterial({color:new THREE.Color(5,2.2,.9)});
  M.flameSpark=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3.2,2.8)});
  M.lens=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.6,.7)});
  M.teal=new THREE.MeshBasicMaterial({color:new THREE.Color(.35,2.4,2.1),fog:false});
  M.water=new THREE.MeshStandardMaterial({color:0x1f4a55,flatShading:true,roughness:.12,metalness:.25,transparent:true,opacity:.9,envMapIntensity:.75});
  M.water.onBeforeCompile=sh=>{sh.uniforms.uT=W.time;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sin(uT*1.1+position.x*.8+position.z*.3)*.05+cos(uT*1.4+position.z*.9)*.04;')};
}

/* ===================== low-poly kit =====================
   part(): any three.js geometry -> flat-shaded, non-indexed, vertex-coloured, placed.
   kit(): a local frame (a building) whose parts land in shared batches.
   Batches merge into one mesh per material, so the village costs a handful of draw calls. */
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_pv=new THREE.Vector3(),_sv=new THREE.Vector3(),_cc=new THREE.Color();
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(rt,rb,h,s=8)=>new THREE.CylinderGeometry(rt,rb,h,s),cone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s),ico=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),dod=r=>new THREE.DodecahedronGeometry(r,0);
function prism(w,h,d){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}
function place(g,p,r,s){_e.set(r?r[0]:0,r?r[1]:0,r?r[2]:0);_q.setFromEuler(_e);const sc=s==null?1:s;if(typeof sc==='number')_sv.set(sc,sc,sc);else _sv.set(sc[0],sc[1],sc[2]);_m.compose(_pv.set(p?p[0]:0,p?p[1]:0,p?p[2]:0),_q,_sv);g.applyMatrix4(_m);return g}
function hash3(x,y,z,s){let h=Math.imul(x|0,73856093)^Math.imul(y|0,19349663)^Math.imul(z|0,83492791)^Math.imul(s|0,2654435761);h=Math.imul(h^(h>>>15),2246822519);h=Math.imul(h^(h>>>13),3266489917);return((h^(h>>>16))>>>0)/4294967296}
function jitter(g,a,seed=1){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=Math.round(p.getX(i)*400),y=Math.round(p.getY(i)*400),z=Math.round(p.getZ(i)*400);p.setXYZ(i,p.getX(i)+(hash3(x,y,z,seed)-.5)*2*a,p.getY(i)+(hash3(y,z,x,seed+7)-.5)*2*a,p.getZ(i)+(hash3(z,x,y,seed+13)-.5)*2*a)}return g}
function paint(g,col,v=.06,seed=0){const n=g.attributes.position.count,a=new Float32Array(n*3);if(col&&col.isColor)_cc.copy(col);else _cc.set(col);const R=mulberry(seed*977+n*13+1);for(let i=0;i<n;i+=3){const k=1+(R()-.5)*2*v;for(let j=0;j<3&&i+j<n;j++){a[(i+j)*3]=_cc.r*k;a[(i+j)*3+1]=_cc.g*k;a[(i+j)*3+2]=_cc.b*k}}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
function part(geo,col,o={}){let g=geo.index?geo.toNonIndexed():geo;if(g.attributes.uv&&!o.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');g.clearGroups();place(g,o.p,o.r,o.s);if(o.j)jitter(g,o.j,o.seed||1);g.computeVertexNormals();paint(g,col,o.v??.06,o.seed||0);return g}
const HC=(r,g,b)=>new THREE.Color(r,g,b); // linear HDR colour for glowing parts
class Batch{constructor(){this.l=[]}add(g){this.l.push(g);return g}
  build(m,cast=true,recv=true){if(!this.l.length)return null;const g=mergeGeometries(this.l);this.l=[];if(!g)return null;g.computeBoundingSphere();const me=new THREE.Mesh(g,m);me.castShadow=cast;me.receiveShadow=recv;scene.add(me);return me}}
const BW=new Batch(),BG=new Batch(),BF=new Batch(),BD=new Batch(),BC=new Batch(),BP=new Batch();
const OBS=[],BOX=[];
const addObs=(x,z,r)=>OBS.push({x,z,r});
function addBox(x,z,hw,hd,ry,top){BOX.push({x,z,hw,hd,c:Math.cos(ry),s:Math.sin(ry),top})}
function kitM(B,Mx){return{B,M:Mx,
  add(geo,col,o={},batch){const g=part(geo,col,o);g.applyMatrix4(this.M);(batch||this.B).add(g);return g},
  sub(lx,ly,lz,ry){return kitM(this.B,this.M.clone().multiply(new THREE.Matrix4().makeRotationY(ry||0).setPosition(lx,ly,lz)))},
  wp(lx,ly,lz){return new THREE.Vector3(lx,ly,lz).applyMatrix4(this.M)},
  ry(){return Math.atan2(this.M.elements[8],this.M.elements[0])},
  box(lx,lz,w,d,h=4){const c=this.wp(lx,0,lz);addBox(c.x,c.z,w/2,d/2,this.ry(),c.y+h)},
  circ(lx,lz,r){const c=this.wp(lx,0,lz);addObs(c.x,c.z,r)}}}
function kit(B,x,z,ry=0,y){return kitM(B,new THREE.Matrix4().makeRotationY(ry).setPosition(x,y??H(x,z),z))}
const face=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
function collide(o,rad){if(NLH.on){NL.collide(o,rad);return}
  for(let k=0;k<OBS.length;k++){const c=OBS[k],dx=o.x-c.x,dz=o.z-c.z,m=c.r+rad,d2=dx*dx+dz*dz;if(d2<m*m){const d=Math.sqrt(d2)||1e-3;o.x=c.x+dx/d*m;o.z=c.z+dz/d*m}}
  for(let k=0;k<BOX.length;k++){const b=BOX[k],dx=o.x-b.x,dz=o.z-b.z;if(Math.abs(dx)>b.hw+b.hd+rad+1||Math.abs(dz)>b.hw+b.hd+rad+1)continue;
    const lx=b.c*dx-b.s*dz,lz=b.s*dx+b.c*dz,cx=clamp(lx,-b.hw,b.hw),cz=clamp(lz,-b.hd,b.hd);let nx=lx-cx,nz=lz-cz,d=Math.hypot(nx,nz),px,pz;
    if(d>=rad)continue;
    if(d<1e-4){const ox=b.hw-Math.abs(lx),oz=b.hd-Math.abs(lz);if(ox<oz){px=Math.sign(lx||1)*(b.hw+rad);pz=lz}else{px=lx;pz=Math.sign(lz||1)*(b.hd+rad)}}
    else{px=cx+nx/d*rad;pz=cz+nz/d*rad}
    o.x=b.x+b.c*px+b.s*pz;o.z=b.z-b.s*px+b.c*pz}
  // palisade ring, open only at the south gate
  const r=Math.hypot(o.x,o.z),a=Math.atan2(o.x,o.z);
  if(Math.abs(r-VR)<rad+.38&&Math.abs(angD(a,0))>GATE_A){const t=r<VR?VR-rad-.38:VR+rad+.38;o.x*=t/r;o.z*=t/r}
}
function insideBox(x,y,z,pad){if(NLH.on)return NL.inside(x,y,z,pad);for(const b of BOX){if(y>b.top)continue;const dx=x-b.x,dz=z-b.z,lx=b.c*dx-b.s*dz,lz=b.s*dx+b.c*dz;if(Math.abs(lx)<b.hw+pad&&Math.abs(lz)<b.hd+pad)return true}return false}

/* ===================== terrain =====================
   Two height grids (fine inner, coarse outer). H() samples the exact triangles
   that are drawn, so feet, props and grass sit on the visible ground. */
const VR=40,GATE_A=.14,POND={x:-57,z:4,r:8.5,wl:-.5},WM={x:-34,z:-61},PLAZA={x:1,z:4,r:9.5},YARD={x0:9,x1:27,z0:14,z1:27},LANTERN={x:4.5,z:1.5},SPAWN={x:3,z:3.6};
const ROADS=[[[0,-4],[0,-42],[3,-90],[9,-150]],[[0,13],[0,44],[-4,92],[-12,170]],[[0,47],[-22,46],[-39,35],[-46,19],[-46,6]],[[-46,6],[-47,-12],[-44,-34],[-38,-52]]];
const LANES=[]; // footpaths from doors to the plaza and roads, filled while the village is built
const roadDist=(x,z,lanes)=>{let m=1e9;for(const L of ROADS){const d=polyDist(x,z,L);if(d<m)m=d}if(lanes)for(const L of LANES){const d=polyDist(x,z,L)+.6;if(d<m)m=d}return m};
function Hn(x,z){const r=Math.hypot(x,z);
  let h=fbm(NA,x*.011,z*.011,4)*4+NB(x*.05,z*.05)*.4;
  const flat=sstep(VR+16,VR+3,r);h=lerp(h,.3+NB(x*.025,z*.025)*.45,flat);
  const rim=sstep(58,150,r);h+=rim*rim*(36+fbm(NB,x*.018,z*.018,4)*28)+rim*fbm(NC,x*.06,z*.06,3)*4;
  h+=6.5*Math.exp(-((x-WM.x)**2+(z-WM.z)**2)/(2*11*11));
  const pd=Math.hypot(x-POND.x,z-POND.z);h=lerp(h,-1.7,sstep(POND.r+4,POND.r-3,pd));
  const rd=roadDist(x,z);h=lerp(h,h*.7,sstep(4,1,rd)*(1-flat));
  return h}
const TG={};
function gridH(G,x,z){const fx=clamp((x+G.ext)/G.cell,0,G.n-1e-4),fz=clamp((z+G.ext)/G.cell,0,G.n-1e-4);const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,N=G.n+1,a=G.h[j*N+i],b=G.h[j*N+i+1],c=G.h[(j+1)*N+i],d=G.h[(j+1)*N+i+1];return u>=v?a+(b-a)*u+(d-b)*v:a+(d-c)*u+(c-a)*v}
// NLH: set while the Warden is in the Northlands (p9b); Kindlewick's ground and colliders sit idle meanwhile
const NLH={on:false};
function H(x,z){if(NLH.on)return Mill.in?NL.h(x,z)+Mill.step(x,z):x<-4500&&Marsh.in&&inMarsh(x,z)?3+Marsh.step(x,z):x<-4500&&Places.at(x,z)?Places.floor(x,z):NL.h(x,z);const I=TG.I;return(I&&Math.abs(x)<I.ext&&Math.abs(z)<I.ext)?gridH(I,x,z):gridH(TG.O,x,z)}
function buildHeights(){
  const O={ext:192,cell:4};O.n=Math.round(O.ext*2/O.cell);const NO=O.n+1;O.h=new Float32Array(NO*NO);
  for(let j=0;j<NO;j++)for(let i=0;i<NO;i++)O.h[j*NO+i]=Hn(-O.ext+i*O.cell,-O.ext+j*O.cell);TG.O=O;
  const I={ext:64,cell:2};I.n=Math.round(I.ext*2/I.cell);const NI=I.n+1;I.h=new Float32Array(NI*NI);
  for(let j=0;j<NI;j++)for(let i=0;i<NI;i++){const x=-I.ext+i*I.cell,z=-I.ext+j*I.cell;I.h[j*NI+i]=(i===0||j===0||i===I.n||j===I.n)?gridH(O,x,z):Hn(x,z)}TG.I=I;
}
const col=h=>new THREE.Color(h);
let TC;
function terrainColor(x,z,y,ny,R,out){
  const n1=fbm(NA,x*.045+7,z*.045,2),n2=NB(x*.13,z*.13),r=Math.hypot(x,z);
  _cc.copy(TC.a).lerp(TC.b,sstep(-.2,.35,n1)).lerp(TC.c,sstep(.15,.55,n2)*.55);
  _cc.lerp(TC.amber,sstep(72,140,r)*.55);if(r<VR-1)_cc.lerp(TC.in,.35);
  if(ny<.86)_cc.lerp(TC.rock,sstep(.86,.7,ny));
  const pd=Math.hypot(x-POND.x,z-POND.z);if(pd<POND.r+2.4)_cc.lerp(TC.sand,sstep(POND.r+2.4,POND.r+.9,pd));if(y<POND.wl-.12)_cc.copy(TC.bed);
  const k=.93+R()*.14;out[0]=_cc.r*k;out[1]=_cc.g*k;out[2]=_cc.b*k}
function gridMesh(G,skip){const N=G.n+1,pos=[],cl=[],R=mulberry(G.n*7+3),c3=[0,0,0];
  const V=(i,j)=>[-G.ext+i*G.cell,G.h[j*N+i],-G.ext+j*G.cell];
  for(let j=0;j<G.n;j++)for(let i=0;i<G.n;i++){const x0=-G.ext+i*G.cell,z0=-G.ext+j*G.cell;if(skip&&skip(x0,z0,x0+G.cell,z0+G.cell))continue;
    const a=V(i,j),b=V(i+1,j),c=V(i,j+1),d=V(i+1,j+1);
    for(const t of[[a,d,b],[a,c,d]]){const e1x=t[1][0]-t[0][0],e1y=t[1][1]-t[0][1],e1z=t[1][2]-t[0][2],e2x=t[2][0]-t[0][0],e2y=t[2][1]-t[0][1],e2z=t[2][2]-t[0][2];
      const nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,ny1=ny/Math.hypot(nx,ny,nz);
      terrainColor((t[0][0]+t[1][0]+t[2][0])/3,(t[0][2]+t[1][2]+t[2][2])/3,(t[0][1]+t[1][1]+t[2][1])/3,ny1,R,c3);
      for(const v of t){pos.push(v[0],v[1],v[2]);cl.push(c3[0],c3[1],c3[2])}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,M.terrain);m.receiveShadow=true;scene.add(m);return m}
function buildTerrain(){
  TC={a:col('#93964a'),b:col('#ad9c4c'),c:col('#788741'),amber:col('#bb8f46'),in:col('#8f9a4c'),rock:col('#877c6e'),sand:col('#b8a47c'),bed:col('#3f4536')};
  buildHeights();
  gridMesh(TG.I);gridMesh(TG.O,(x0,z0,x1,z1)=>x0>=-TG.I.ext&&x1<=TG.I.ext&&z0>=-TG.I.ext&&z1<=TG.I.ext);
  // pond surface
  {const r=POND.r+3.4,n=16,c=2*r/n,pos=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x0=POND.x-r+i*c,z0=POND.z-r+j*c,P=(x,z)=>[x,POND.wl,z],a=P(x0,z0),b=P(x0+c,z0),cc=P(x0,z0+c),d=P(x0+c,z0+c);if(Math.hypot(x0+c/2-POND.x,z0+c/2-POND.z)>r)continue;pos.push(...a,...d,...b,...a,...cc,...d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=new THREE.Mesh(g,M.water);m.receiveShadow=true;scene.add(m)}
}
// flat ground decals that follow the terrain: roads, the plaza, the training yard
function triUp(pos,cl,p0,p1,p2,c){const ny=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2]);const L=ny<0?[p0,p2,p1]:[p0,p1,p2];for(const p of L){pos.push(p[0],p[1],p[2]);cl.push(c.r,c.g,c.b)}}
function decalMesh(pos,cl){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();BD.add(g)}
function ribbon(L,w,hex,seed=5,v=.1){const pts=[];for(let i=0;i<L.length-1;i++){const[ax,az]=L[i],[bx,bz]=L[i+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/1.1));for(let k=0;k<n;k++)pts.push([lerp(ax,bx,k/n),lerp(az,bz,k/n)])}pts.push(L[L.length-1]);
  const R=mulberry(seed),base=col(hex),pos=[],cl=[],S=[];
  for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[Math.min(i+1,pts.length-1)],pp=pts[Math.max(i-1,0)];let tx=q[0]-pp[0],tz=q[1]-pp[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const hw=w/2*(.8+R()*.4),hw2=w/2*(.8+R()*.4);
    const Y=(x,z)=>H(x,z)+.05;S.push([[p[0]-tz*hw,0,p[1]+tx*hw],[p[0],0,p[1]],[p[0]+tz*hw2,0,p[1]-tx*hw2]].map(a=>(a[1]=Y(a[0],a[2]),a)))}
  for(let i=0;i<S.length-1;i++){const A=S[i],B=S[i+1];for(let k=0;k<2;k++){const c=base.clone().multiplyScalar(1+(R()-.5)*2*v);triUp(pos,cl,A[k],B[k],B[k+1],c);triUp(pos,cl,A[k],B[k+1],A[k+1],c.clone().multiplyScalar(1+(R()-.5)*v))}}
  decalMesh(pos,cl)}
function disc(cx,cz,r,rings,seg,hexA,hexB,seed=3){const R=mulberry(seed),A=col(hexA),Bc=col(hexB),pos=[],cl=[],P=[];
  for(let i=0;i<=rings;i++){const row=[];const rr=r*i/rings;const n=i===0?1:seg;for(let k=0;k<n;k++){const a=k/n*TAU+(i%2)*.1,j=i===0||i===rings?0:.35;const x=cx+Math.sin(a)*rr+(R()-.5)*j,z=cz+Math.cos(a)*rr+(R()-.5)*j;row.push([x,H(x,z)+.075,z])}P.push(row)}
  for(let i=1;i<=rings;i++){const a=P[i-1],b=P[i];for(let k=0;k<seg;k++){const k2=(k+1)%seg,c=(R()<.5?A:Bc).clone().multiplyScalar(.9+R()*.2);if(i===1)triUp(pos,cl,a[0],b[k],b[k2],c);else{triUp(pos,cl,a[k],b[k],b[k2],c);triUp(pos,cl,a[k],b[k2],a[k2],(R()<.5?A:Bc).clone().multiplyScalar(.9+R()*.2))}}}
  decalMesh(pos,cl)}
function patch(x0,z0,x1,z1,hex,seed=9){const R=mulberry(seed),C=col(hex),nx=Math.ceil((x1-x0)/1.6),nz=Math.ceil((z1-z0)/1.6),P=[],pos=[],cl=[];
  for(let j=0;j<=nz;j++){const row=[];for(let i=0;i<=nx;i++){const e=i===0||j===0||i===nx||j===nz;const x=lerp(x0,x1,i/nx)+(e?0:(R()-.5)*.5),z=lerp(z0,z1,j/nz)+(e?0:(R()-.5)*.5);row.push([x,H(x,z)+.055,z])}P.push(row)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){triUp(pos,cl,P[j][i],P[j+1][i+1],P[j][i+1],C.clone().multiplyScalar(.9+R()*.2));triUp(pos,cl,P[j][i],P[j+1][i],P[j+1][i+1],C.clone().multiplyScalar(.9+R()*.2))}
  decalMesh(pos,cl)}

/* ===================== grass ===================== */
let grassMesh=null,grassU;
function buildGrassField(){
  const GW=260,N=256,data=new Uint16Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*GW,z=((j+.5)/N-.5)*GW,k=(j*N+i)*4,r=Math.hypot(x,z);let d=sstep(-.3,.3,fbm(NA,x*.035+3,z*.035,3)+.25);
    if(r<VR)d*=.45+.55*sstep(VR-9,VR-1,r);
    d*=sstep(1.4,3,roadDist(x,z,true));d*=sstep(PLAZA.r+.5,PLAZA.r+2.5,Math.hypot(x-PLAZA.x,z-PLAZA.z));d*=sstep(POND.r+.8,POND.r+2.6,Math.hypot(x-POND.x,z-POND.z));d*=1-sstep(110,128,r);
    if(x>YARD.x0-.6&&x<YARD.x1+.6&&z>YARD.z0-.6&&z<YARD.z1+.6)d=0;
    if(Math.abs(r-VR)<.9)d=0;
    if(d>0){for(const o of OBS){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<(o.r+.2)**2){d=0;break}}if(d>0&&insideBox(x,-1e9,z,.4))d=0}
    data[k]=THREE.DataUtils.toHalfFloat(H(x,z));data[k+1]=THREE.DataUtils.toHalfFloat(d);data[k+2]=0;data[k+3]=THREE.DataUtils.toHalfFloat(1)}
  const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
  grassU={uHM:{value:t},uC:{value:new THREE.Vector3()},uP:{value:new THREE.Vector3()},uT:W.time,uTile:{value:50},uGW:{value:GW}};
}
function buildGrass(){
  if(grassMesh){scene.remove(grassMesh);grassMesh.geometry.dispose()}
  const q=QS(),n=q.grass,T=q.tile;grassU.uTile.value=T;
  const b=new THREE.PlaneGeometry(.13,1,1,3);b.translate(0,.5,0);const p=b.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1-y*.95))}
  const g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setAttribute('uv',b.attributes.uv);
  const a=new Float32Array(n*4),R=mulberry(99);for(let i=0;i<n;i++){a[i*4]=(R()-.5)*T;a[i*4+1]=(R()-.5)*T;a[i*4+2]=R()*TAU;a[i*4+3]=R()}
  g.setAttribute('aOff',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,side:THREE.DoubleSide,envMapIntensity:.5});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,grassU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aOff;uniform sampler2D uHM;uniform vec3 uC,uP;uniform float uT,uTile,uGW;varying float vGH;varying float vTn;`)
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
    .replace('#include <begin_vertex>',`vec2 wp=aOff.xy+uTile*floor((uC.xz-aOff.xy)/uTile+.5);vec4 hm=texture2D(uHM,wp/uGW+.5);float dist=length(wp-uC.xz);
float keep=step(aOff.w*.98,hm.g)*smoothstep(uTile*.5,uTile*.5-7.,dist);float hgt=(.3+aOff.w*.62)*keep*(.55+.6*hm.g);
float s=sin(aOff.z),c=cos(aOff.z);vec3 p=position;p.y*=hgt;p.x*=(.8+aOff.w*.8);p=vec3(p.x*c,p.y,p.x*s);
float wind=sin(uT*1.5+wp.x*.21+wp.y*.13)*.55+sin(uT*2.6+wp.x*.7-wp.y*.4)*.2+.3;float bend=position.y*position.y;
p.x+=wind*bend*.3*hgt;p.z+=wind*bend*.15*hgt;vec2 dp=wp-uP.xz;float pd=length(dp);p.xz+=dp/(pd+.001)*bend*smoothstep(1.3,0.,pd)*.6*hgt;p.y-=bend*smoothstep(1.3,0.,pd)*.3*hgt;
vec3 transformed=vec3(wp.x,hm.r-.02,wp.y)+p;vGH=position.y;vTn=fract(aOff.w*7.31);`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGH;varying float vTn;')
    .replace('#include <color_fragment>',`#include <color_fragment>
vec3 gA=vec3(.33,.31,.1),gB=vec3(.56,.47,.17),gC=vec3(.24,.32,.11);vec3 tn=mix(mix(gA,gB,vTn),gC,step(.8,vTn));diffuseColor.rgb=tn*mix(.35,1.15,vGH);`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.05*vGH;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
  grassMesh=new THREE.Mesh(g,m);grassMesh.frustumCulled=false;grassMesh.receiveShadow=true;scene.add(grassMesh);
}

/* ===================== particles ===================== */
const ptVS=`attribute float aS;attribute float aA;attribute vec3 aC;uniform float uPR;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uPR*(300./max(.5,-mv.z));vA=aA;vC=aC;}`;
const ptFS=`varying float vA;varying vec3 vC;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vC*a*vA,1.);}`;
const FX={n:2400},SMK={n:200};
function buildParticles(){
  const n=FX.n,g=new THREE.BufferGeometry();FX.pos=new Float32Array(n*3);FX.col=new Float32Array(n*3);FX.size=new Float32Array(n);FX.alpha=new Float32Array(n);FX.vel=new Float32Array(n*3);FX.life=new Float32Array(n);FX.max=new Float32Array(n);FX.grav=new Float32Array(n);FX.s0=new Float32Array(n);FX.i=0;
  g.setAttribute('position',new THREE.BufferAttribute(FX.pos,3));g.setAttribute('aC',new THREE.BufferAttribute(FX.col,3));g.setAttribute('aS',new THREE.BufferAttribute(FX.size,1));g.setAttribute('aA',new THREE.BufferAttribute(FX.alpha,1));
  FX.u={uPR:{value:1}};const m=new THREE.ShaderMaterial({uniforms:FX.u,vertexShader:ptVS,fragmentShader:ptFS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  FX.mesh=new THREE.Points(g,m);FX.mesh.frustumCulled=false;scene.add(FX.mesh);
  // chimney smoke (soft, normal blending)
  {const s=SMK,gs=new THREE.BufferGeometry();s.pos=new Float32Array(s.n*3);s.age=new Float32Array(s.n).fill(99);s.vel=new Float32Array(s.n*3);s.sz=new Float32Array(s.n);s.a=new Float32Array(s.n);s.i=0;s.t=0;
    gs.setAttribute('position',new THREE.BufferAttribute(s.pos,3));gs.setAttribute('aS',new THREE.BufferAttribute(s.sz,1));gs.setAttribute('aA',new THREE.BufferAttribute(s.a,1));
    s.mesh=new THREE.Points(gs,new THREE.ShaderMaterial({uniforms:{uPR:FX.u.uPR,uSC:{value:new THREE.Color(1,1,1)}},transparent:true,depthWrite:false,
      vertexShader:`attribute float aS;attribute float aA;uniform float uPR;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(260.,aS*uPR*(300./max(.5,-mv.z)));vA=aA;}`,
      fragmentShader:`uniform vec3 uSC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA;gl_FragColor=vec4(vec3(.62,.57,.52)*.55*uSC,a*.42);}`}));s.mesh.frustumCulled=false;scene.add(s.mesh)}
  // ambient motes
  const q=QS(),Mn=1500,mg=new THREE.BufferGeometry(),mp=new Float32Array(Mn*3),ms=new Float32Array(Mn*3),R=mulberry(5);
  for(let i=0;i<Mn;i++){mp[i*3]=(R()-.5)*60;mp[i*3+1]=R()*12;mp[i*3+2]=(R()-.5)*60;ms[i*3]=R();ms[i*3+1]=R();ms[i*3+2]=R()}
  mg.setAttribute('position',new THREE.BufferAttribute(mp,3));mg.setAttribute('seed',new THREE.BufferAttribute(ms,3));mg.setDrawRange(0,q.motes);
  W.motesU={uT:W.time,uC:{value:new THREE.Vector3()},uPR:FX.u.uPR};
  W.motes=new THREE.Points(mg,new THREE.ShaderMaterial({uniforms:W.motesU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 seed;uniform float uT,uPR;uniform vec3 uC;varying float vA;varying vec3 vCol;void main(){vec3 p=position;float T=60.;p.y=mod(p.y+uT*(.18+seed.x*.35),12.);p.x+=sin(uT*.5+seed.y*6.28)*.9+uT*.3;p.z+=cos(uT*.4+seed.z*6.28)*.9-uT*.1;
      vec3 w=p;w.xz=p.xz+T*floor((uC.xz-p.xz)/T+.5);w.y=p.y+uC.y-3.;vec4 mv=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;float d=length(w.xz-uC.xz);
      vA=smoothstep(30.,18.,d)*smoothstep(0.,1.5,p.y)*smoothstep(12.,8.,p.y)*max(0.,.4+.6*sin(uT*2.5+seed.x*40.));vCol=seed.y<.1?vec3(.4,1.7,1.5):vec3(2.2,1.25,.5);vA*=smoothstep(1.5,4.,-mv.z);gl_PointSize=min(16.*uPR,(.6+seed.z*1.2)*uPR*(44./max(.5,-mv.z)));}`,
    fragmentShader:`varying float vA;varying vec3 vCol;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vCol*smoothstep(.5,0.,d)*vA,1.);}`}));
  W.motes.frustumCulled=false;scene.add(W.motes);
}
function emit(x,y,z,o={}){const n=o.n||10;for(let k=0;k<n;k++){const i=FX.i=(FX.i+1)%FX.n;const sp=o.sp??3,a=Math.random()*TAU,u=Math.random()*2-1,r=Math.sqrt(1-u*u);
  FX.pos[i*3]=x+(Math.random()-.5)*(o.spread||.2);FX.pos[i*3+1]=y+(Math.random()-.5)*(o.spread||.2);FX.pos[i*3+2]=z+(Math.random()-.5)*(o.spread||.2);
  FX.vel[i*3]=Math.cos(a)*r*sp+(o.vx||0);FX.vel[i*3+1]=u*sp*.6+(o.up??1.5)*Math.random();FX.vel[i*3+2]=Math.sin(a)*r*sp+(o.vz||0);
  const c=o.c||[3,1.4,.6];FX.col[i*3]=c[0];FX.col[i*3+1]=c[1];FX.col[i*3+2]=c[2];FX.s0[i]=(o.size||.25)*(.5+Math.random());FX.life[i]=FX.max[i]=(o.life||.6)*(.6+Math.random()*.6);FX.grav[i]=o.grav??-6}}
function updateParticles(dt){for(let i=0;i<FX.n;i++){if(FX.life[i]<=0){FX.alpha[i]=0;continue}FX.life[i]-=dt;const t=FX.life[i]/FX.max[i];FX.vel[i*3+1]+=FX.grav[i]*dt;const dr=Math.exp(-1.8*dt);FX.vel[i*3]*=dr;FX.vel[i*3+2]*=dr;
  FX.pos[i*3]+=FX.vel[i*3]*dt;FX.pos[i*3+1]+=FX.vel[i*3+1]*dt;FX.pos[i*3+2]+=FX.vel[i*3+2]*dt;FX.alpha[i]=Math.max(0,t);FX.size[i]=FX.s0[i]*(.4+.6*t)}
  const a=FX.mesh.geometry.attributes;a.position.needsUpdate=a.aA.needsUpdate=a.aS.needsUpdate=a.aC.needsUpdate=true;
  // smoke
  const s=SMK;s.t-=dt;if(s.t<=0&&W.chimneys.length){s.t=.16;for(const c of W.chimneys){if(Math.random()>c.rate)continue;const i=s.i=(s.i+1)%s.n;s.pos[i*3]=c.x+(Math.random()-.5)*.3;s.pos[i*3+1]=c.y;s.pos[i*3+2]=c.z+(Math.random()-.5)*.3;s.vel[i*3]=.35+Math.random()*.2;s.vel[i*3+1]=.8+Math.random()*.4;s.vel[i*3+2]=.15;s.age[i]=0}}
  for(let i=0;i<s.n;i++){if(s.age[i]>7){s.a[i]=0;continue}s.age[i]+=dt;const t=s.age[i]/7;s.pos[i*3]+=s.vel[i*3]*dt;s.pos[i*3+1]+=s.vel[i*3+1]*dt*(1-t*.5);s.pos[i*3+2]+=s.vel[i*3+2]*dt;s.sz[i]=.9+t*3.2;s.a[i]=Math.min(1,s.age[i]*2)*(1-t)}
  const b=s.mesh.geometry.attributes;b.position.needsUpdate=b.aS.needsUpdate=b.aA.needsUpdate=true}
