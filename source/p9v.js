
/* ===================== the far view =====================
   Beyond the squares built in full (about 190 m), the land goes on: coarse hills in their biome's colours, a simple
   tree where every real one stands, roofs of villages and the ten landmarks, out to a distance set by the quality
   setting. It comes in 128 m tiles made a few milliseconds at a time. A small mask texture tells the tiles which
   squares are built in full, and they leave those out, so the two never show at once. */
const Far={tiles:new Map(),marks:new Map(),on:false,t:0,TILE:128,N:80,OI:40,OJ:72,
  range(){return([420,760,1000][save.settings.q]||760)*(1+.4*Giant.high())},
  setup(){if(this.tex)return;const n=this.N,d=new Uint8Array(n*n);this.d=d;this.tex=new THREE.DataTexture(d,n,n,THREE.RedFormat,THREE.UnsignedByteType);this.tex.magFilter=this.tex.minFilter=THREE.NearestFilter;this.tex.needsUpdate=true;
    this.cap={value:.7};const m=this.mat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});m.onBeforeCompile=sh=>{sh.uniforms.uMask={value:this.tex};sh.uniforms.uCap=this.cap;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWXZ;varying float vWY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWXZ=(modelMatrix*vec4(position,1.)).xz;vWY=(modelMatrix*vec4(position,1.)).y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWXZ;varying float vWY;uniform sampler2D uMask;uniform float uCap;').replace('#include <fog_fragment>',`float fogF=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);fogF=min(fogF,mix(1.,uCap,smoothstep(25.,65.,vWY)));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogF);`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(texture2D(uMask,(floor(vWXZ/${NL.CH}.)+vec2(${this.OI}.5,${this.OJ}.5))/${n}.).r>.5)discard;`)};
    // the land's mask test needs world positions, so tiles sit at the origin and carry world coordinates
  },
  mask(i,j,on){this.setup();const a=i+this.OI,b=j+this.OJ;if(a<0||b<0||a>=this.N||b>=this.N)return;this.d[b*this.N+a]=on?255:0;this.tex.needsUpdate=true;for(const o of this.marks.values())if(o.i===i&&o.j===j)o.g.visible=!on},
  enter(){this.setup();this.on=true;this.t=0},
  exit(){this.on=false;for(const t of this.tiles.values())if(t.mesh){scene.remove(t.mesh);t.mesh.geometry.dispose()}this.tiles.clear();for(const o of this.marks.values()){scene.remove(o.g);o.g.traverse(q=>q.geometry&&q.geometry.dispose())}this.marks.clear()},
  update(){if(!this.on)return;const W=NL.W,T=this.TILE,R=this.range(),t0=performance.now();
    if(this.job){this.run(t0,2.5);return}
    if(t0-this.t<120)return;const ci=Math.floor(P.x/T),cj=Math.floor(P.z/T),n=Math.ceil(R/T);let best=null,bd=1e9;
    for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++){const x=(i+.5)*T,z=(j+.5)*T;if(x<W.X0-T||x>W.X1+T||z<W.Z0-T||z>W.Z1)continue;const d=Math.hypot(x-P.x,z-P.z);if(d>R||d>=bd||this.tiles.has(i+','+j))continue;bd=d;best=[i,j]}
    for(const[k,t]of this.tiles)if(Math.hypot((t.i+.5)*T-P.x,(t.j+.5)*T-P.z)>R+T*1.6){if(t.mesh){scene.remove(t.mesh);t.mesh.geometry.dispose()}this.tiles.delete(k)}
    if(best){const t={i:best[0],j:best[1],mesh:null};this.tiles.set(t.i+','+t.j,t);this.job={t,pos:[],col:[],step:0,seed:W.seed}}else{this.t=t0;if(MDL.ready)this.landmarks(W,R)}},
  landmarks(W,R){for(const s of W.sites){if(s.k!=='landmark')continue;const d=Math.hypot(s.x-P.x,s.z-P.z),o=this.marks.get(s.mark);
      if(d<R*1.05&&!o){const g=MDL.mesh('lm_'+s.mark),ry=markYaw(s),y=markY(s);g.position.set(s.x,y,s.z);g.rotation.y=ry;const hub=MDL.parts['lm_'+s.mark].m.hub;if(hub){const q=MDL.mesh('lm_sails');q.position.set(...hub);g.add(q)}g.traverse(m=>{m.castShadow=false});scene.add(g);
        const i=Math.floor(s.x/NL.CH),j=Math.floor(s.z/NL.CH);g.visible=!NL.ch.has(NL.key(i,j));this.marks.set(s.mark,{g,i,j});return}
      if(o&&d>R*1.3){scene.remove(o.g);o.g.traverse(q=>q.geometry&&q.geometry.dispose());this.marks.delete(s.mark)}}},
  // one tile, a slice at a time: the ground, then its four squares' trees, then houses
  run(t0,ms){const J=this.job,W=NL.W,T=this.TILE,n=16,c=T/n,x0=J.t.i*T,z0=J.t.j*T;if(J.seed!==W.seed){this.job=null;return}
    while(performance.now()-t0<ms){const s=J.step++;
      if(s===0){J.h=new Float32Array((n+1)*(n+1))}
      else if(s<=n+1){const b=s-1;for(let a=0;a<=n;a++)J.h[b*(n+1)+a]=W.h(x0+a*c,z0+b*c)}
      else if(s<=2*n+1){const b=s-n-2,h=J.h,m=n+1,terr=W.terrAt(x0+T/2,z0+T/2),g=terr.owner==='gpt'?.2:terr.owner==='contested'?.09:0;
        for(let a=0;a<n;a++){const X=x0+a*c,Z=z0+b*c,A=h[b*m+a],B=h[b*m+a+1],C=h[(b+1)*m+a],D=h[(b+1)*m+a+1],ny=1/Math.sqrt(1+((B-A+D-C)/(2*c))**2+((C-A+D-B)/(2*c))**2),k=groundColor(W,X+c/2,Z+c/2,(A+D)/2,ny,g,W.roadDist(X+c/2,Z+c/2)+1.2),v=.95+hash3(X,Z,1,3)*.1;
          triUp(J.pos,J.col,[X,A,Z],[X+c,B,Z],[X+c,D,Z+c],{r:k.r*v,g:k.g*v,b:k.b*v});triUp(J.pos,J.col,[X,A,Z],[X+c,D,Z+c],[X,C,Z+c],{r:k.r*v,g:k.g*v,b:k.b*v})}}
      else if(s<=2*n+5){const q=s-2*n-2,i=J.t.i*2+(q&1),j=J.t.j*2+(q>>1);for(const t of treeSpots(W,i,j))farTree(J,t)}
      else{for(const v of W.sites)if(v.x>=x0&&v.x<x0+T&&v.z>=z0&&v.z<z0+T)farSite(J,v,W);
        const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(J.pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(J.col,3));G.computeVertexNormals();G.computeBoundingSphere();
        const m=J.t.mesh=new THREE.Mesh(G,this.mat);m.matrixAutoUpdate=false;scene.add(m);this.job=null;return}}}};
// a cone, a ball or a post, in as few triangles as will read at 200 m
function farCone(J,x,y,z,r,h,n,c,c2){const v=(a,q)=>[x+Math.sin(a)*r*q,y,z+Math.cos(a)*r*q];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,k=c2&&i%2?c2:c;J.pos.push(...v(a,1),...v(b,1),x,y+h,z);for(let q=0;q<3;q++)J.col.push(k.r,k.g,k.b)}}
function farBall(J,x,y,z,r,h,c){const n=5,p=i=>[x+Math.sin(i/n*TAU)*r,y+h*.4,z+Math.cos(i/n*TAU)*r];for(let i=0;i<n;i++){const a=p(i),b=p(i+1),k=.82+i*.06;J.pos.push(...a,...b,x,y+h,z,...b,...a,x,y,z);for(let q=0;q<3;q++)J.col.push(c.r*k,c.g*k,c.b*k);for(let q=0;q<3;q++)J.col.push(c.r*k*.6,c.g*k*.6,c.b*k*.6)}}
function farBox(J,x,y,z,w,h,d,ry,c){const g=part(box(w,h,d),c,{p:[0,h/2,0],v:.03}),e=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);g.applyMatrix4(e);J.pos.push(...g.attributes.position.array);J.col.push(...g.attributes.color.array)}
function farRoof(J,x,y,z,w,h,d,ry,c){const g=part(prism(d,h,w),c,{r:[0,Math.PI/2,0],v:.04}),e=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);g.applyMatrix4(e);J.pos.push(...g.attributes.position.array);J.col.push(...g.attributes.color.array)}
const FAR_C={};function farC(h){return FAR_C[h]||(FAR_C[h]=new THREE.Color(h))}
function farTree(J,t){const y=t.h,s=t.s,n=t.n,v=hash3(t.x|0,t.z|0,2,2);
  if(n[0]==='f'){const H=n==='fir_c'?14.5:n==='fir_a'?9.5:n==='fir_b'?7.2:3;farCone(J,t.x,y+H*.14*s,t.z,(H*.2+.35)*s,H*.86*s,5,farC(v<.5?'#2b4a3a':'#365a46'))}
  else if(n[0]==='s'&&n[1]==='n'){const H=n==='snowfir_a'?8.4:n==='snowfir_b'?6:2.7;farCone(J,t.x,y+H*.12*s,t.z,(H*.2+.35)*s,H*.88*s,6,farC('#3a5548'),farC('#c3d0db'))}
  else if(n==='oak'||n[0]==='a'||n==='birch'){const b=n==='birch',o=n==='oak',c=b?['#c9a63c','#d8b850']:['#b8762e','#c9923a','#a3602b','#8f8a3c'];farBall(J,t.x,y+(o?2.2:b?2.8:1.3)*s,t.z,(o?2.9:b?1.5:1.9)*s,(o?4.6:b?3.4:2.7)*s,farC(c[(v*c.length)|0]))}
  else if(n==='willow')farBall(J,t.x,y+1.2*s,t.z,2.9*s,4.6*s,farC('#76824a'));
  else if(n[0]==='c'){const H=n==='cypress_a'?8.6:6.6;farCone(J,t.x,y,t.z,.6*s,H*.6*s,4,farC('#5f594f'));farBall(J,t.x,y+H*.5*s,t.z,1.6*s,H*.55*s,farC('#64703f'))}
  else if(n==='deadtree')farCone(J,t.x,y,t.z,.4*s,4.4*s,3,farC('#5f594f'));
  else if(n[0]==='s'){const H=n==='saguaro_a'?3.8:n==='saguaro_b'?2.8:4.6;farCone(J,t.x,y,t.z,.5*s,H*s,4,farC('#54713f'))}
  else if(n[0]==='h')farCone(J,t.x,y-.5,t.z,1.7*s,7*s,5,farC('#b8683f'),farC('#c98055'));
  else if(n[0]==='p'){farCone(J,t.x,y,t.z,.25,4*s,3,farC('#7a6a55'));farBall(J,t.x,y+3.4*s,t.z,1.9*s,1*s,farC('#6f8242'))}}
const FAR_ROOF={orchard:['#d2c3a0','#8d6a45'],pine:['#6d5036','#5d4a3a'],marsh:['#7d7358','#8a7c50'],desert:['#c98d60','#dba878'],snow:['#54443a','#dde5ec']};
function farSite(J,s,W){if(s.k==='village'||s.k==='town'){const plan=s.k==='town'?townPlan(s,W):villagePlan(s,W),[w,r]=FAR_ROOF[plan.b],ash=Burn.state(s)==='ash';for(const h of plan.L){const m=h.n&&MDL.ready?MDL.parts[h.n].m:{w:h.o.w,d:h.o.d,eave:h.o.two?5.3:3,rise:2.6},y=W.h(h.x,h.z),W2=m.across?m.d:m.w,D2=m.across?m.w:m.d;
      if(ash){farBox(J,h.x,y,h.z,W2,1.3,D2,h.ry,'#2f2825');continue}farBox(J,h.x,y,h.z,W2,m.eave,D2,h.ry,w);if(m.flat)farBox(J,h.x,y+m.eave,h.z,W2*.6,Math.max(.5,m.rise),D2*.6,h.ry,r);else farRoof(J,h.x,y+m.eave,h.z,W2+1,m.rise,D2+1,h.ry,r)}}
  else if(s.k==='waystone'){const y=W.h(s.x,s.z);farBox(J,s.x,y,s.z,1.7,8,1.7,.4,'#a2988a')}
  else if(s.k==='stronghold'&&W.ru===2&&s.herald==='Hunger'){const y=W.h(s.x,s.z-15);farBox(J,s.x,y,s.z-15,34,11,16,0,'#7b705b');farRoof(J,s.x,y+11,s.z-15,35,5,18,0,'#5a4a38');for(const[a,b,r2,h]of[[-24,-12,4,15],[24,-12,4,15],[-24,-23,3.4,12],[25,-23,3.4,11]])farBox(J,s.x+a,y,s.z+b,r2*1.8,h+1,r2*1.8,0,'#8c8068')}
  else if(Places.any('far',J,s,W)){}
  else if(s.k==='stronghold'&&W.ru===2&&s.herald==='Ash'){const y=W.h(s.x,s.z-14);for(let i=0;i<9;i++)farBox(J,s.x-26+i*6.5,y-2,s.z-14,7.4,11+(4-Math.abs(i-4))*3,11,0,i%2?'#7c4433':'#8a4d38');for(const[u,v,h]of[[-19,-18,22],[-9,-21,28],[8,-20,31],[20,-18,20],[14,-25,25]])farBox(J,s.x+u,y,s.z+v,2.6,h,2.6,0,'#4a342d')}
  else if(s.k==='stronghold'){for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(angD(a,0))<.25)continue;const x=s.x+Math.sin(a)*s.r*.75,z=s.z+Math.cos(a)*s.r*.75;farCone(J,x,W.h(x,z),z,.7,4.6,3,farC('#5c4635'))}}
  else if(s.k==='watchpost'){farBox(J,s.x,W.h(s.x,s.z),s.z,2.2,6.4,2.2,.3,'#5e4a37')}}

/* ===================== grass in the Northlands =====================
   The same blades as around Kindlewick, over ground that never ends: a small wrap-around map (one texel a metre)
   follows the Warden and holds the height, how thick the grass grows, its colour and how tall it stands. */
const NGrass={N:64,mesh:null,q:-1,
  setup(){if(this.mesh&&this.q===save.settings.q)return;if(this.mesh){scene.remove(this.mesh);this.mesh.geometry.dispose()}this.q=save.settings.q;const N=this.N;
    if(!this.hm){this.hm=new Float32Array(N*N*4);this.cl=new Uint8Array(N*N*4);this.at=new Int32Array(N*N*2).fill(1e9|0);const mk=(d,ty)=>{const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,ty);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;return t};
      this.hd=new Uint16Array(N*N*4);this.tH=mk(this.hd,THREE.HalfFloatType);this.tC=mk(this.cl,THREE.UnsignedByteType);this.U={uHM:{value:this.tH},uCM:{value:this.tC},uC:{value:new THREE.Vector3()},uP:{value:new THREE.Vector3()},uT:W_.time,uTile:{value:50}}}
    const Q=QS(),T=Math.min(Q.tile,48),n=Math.round(Q.grass*.85);this.U.uTile.value=T;const b=new THREE.PlaneGeometry(.14,1,1,2);b.translate(0,.5,0);const p=b.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1-y*.95))}
    const g=new THREE.InstancedBufferGeometry();g.index=b.index;for(const k of['position','normal','uv'])g.setAttribute(k,b.attributes[k]);const a=new Float32Array(n*4),R=mulberry(77);
    // tufts: blades gather around shared roots
    for(let i=0;i<n;i+=5){const x=(R()-.5)*T,z=(R()-.5)*T,w=R();for(let k=i;k<Math.min(n,i+5);k++){a[k*4]=x+(R()-.5)*.42;a[k*4+1]=z+(R()-.5)*.42;a[k*4+2]=R()*TAU;a[k*4+3]=clamp(w+(R()-.5)*.25,0,1)}}
    g.setAttribute('aOff',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
    const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,this.U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aOff;uniform sampler2D uHM,uCM;uniform vec3 uC,uP;uniform float uT,uTile;varying float vGH;varying vec3 vTn;`).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>',`vec2 wp=aOff.xy+uTile*floor((uC.xz-aOff.xy)/uTile+.5);vec2 uvw=wp/${N}.;vec4 hm=texture2D(uHM,uvw),cm=texture2D(uCM,uvw);float dist=length(wp-uC.xz);
float keep=step(aOff.w*.98+.01,hm.g)*smoothstep(uTile*.5,uTile*.5-8.,dist);float hgt=(.26+aOff.w*.5)*keep*(.55+.6*hm.g)*cm.a*2.;
float s=sin(aOff.z),c=cos(aOff.z);vec3 p=position;p.y*=hgt;p.x*=(.5+aOff.w*.45)*(1.+dist*.035)*min(1.,hgt*2.6);p=vec3(p.x*c,p.y,p.x*s);
float wind=(sin(uT*1.5+wp.x*.21+wp.y*.13)*.55+sin(uT*2.6+wp.x*.7-wp.y*.4)*.2+.3)*hm.b;float bend=position.y*position.y;
p.x+=wind*bend*.3*hgt;p.z+=wind*bend*.15*hgt;vec2 dp=wp-uP.xz;float pd=length(dp);p.xz+=dp/(pd+.001)*bend*smoothstep(1.3,0.,pd)*.6*hgt;p.y-=bend*smoothstep(1.3,0.,pd)*.3*hgt;
vec3 transformed=vec3(wp.x,hm.r-.03,wp.y)+p;vGH=position.y;vTn=cm.rgb*cm.rgb*(.78+.5*fract(aOff.w*7.31));`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGH;varying vec3 vTn;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=vTn*mix(.62,1.25,vGH);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
    this.mesh=new THREE.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.receiveShadow=true;scene.add(this.mesh)},
  exit(){if(this.mesh)this.mesh.visible=false;if(this.at)this.at.fill(1e9|0)},
  TONE:[[.55,.42,.15],[.27,.35,.14],[.34,.4,.17],[.72,.55,.3],[.66,.66,.6]],THICK:[.95,.6,.9,.16,.1],TALL:[1,.85,1.4,1.1,1],
  update(){this.setup();const N=this.N,U=this.U,W=NL.W;this.mesh.visible=true;U.uC.value.set(P.x,0,P.z);U.uP.value.set(P.x,0,P.z);U.uT=W_.time;
    const cx=Math.floor(P.x),cz=Math.floor(P.z),h=N/2;let n=0;if(this.cx===cx&&this.cz===cz&&!this.more)return;const cap=this.cx==null||Math.abs(cx-this.cx)>20?4096:420;this.more=false;
    for(let r=0;r<h&&n<cap;r++){// from the Warden outward, so what is near is right first
      for(let a=-r-1;a<=r;a++)for(const[i,j]of[[cx+a,cz-r-1],[cx+a,cz+r],[cx-r-1,cz+a],[cx+r,cz+a]]){const ti=((i%N)+N)%N,tj=((j%N)+N)%N,k=tj*N+ti;if(this.at[k*2]===i&&this.at[k*2+1]===j)continue;if(n>=cap){this.more=true;continue}n++;this.at[k*2]=i;this.at[k*2+1]=j;this.texel(W,i+.5,j+.5,k*4)}}
    this.cx=cx;this.cz=cz;if(n){this.tH.needsUpdate=true;this.tC.needsUpdate=true}},
  texel(W,x,z,k){const y=NL.h(x,z),S=W.shares(x,z);let d=0,t=0,r=0,g=0,b=0;for(let i=0;i<5;i++){const w=S[i];if(!w)continue;d+=this.THICK[i]*w;t+=this.TALL[i]*w;const c=this.TONE[i];r+=c[0]*w;g+=c[1]*w;b+=c[2]*w}
    const pn=W.noise(x*.05,z*.05,37);d*=clamp(.75+pn*1.5,.1,1.05);const rd=W.roadDist(x,z);if(rd<3.4)d*=clamp((rd-2.2)/1.2,0,1);if(y<W.WATER+.12)d=0;if(Giant.on(W,x,z)){if(Giant.bare(W,x,z,y))d*=.12;const L=W.giant.lake;if(L&&y<L.y+.1&&Math.hypot(x-L.x,z-L.z)<L.r+2)d=0;const T=W.giant.top;if(Math.hypot(x-T.x,z-T.z)<6.6)d=0}else if(S[1]>.5&&y>34)d*=clamp(1-(y-34)/14,0,1);const sl=Math.abs(NL.h(x+1,z)-y)+Math.abs(NL.h(x,z+1)-y);if(sl>.9)d*=clamp(2.2-sl,0,1)*.8;if(S[4]>.5&&W.lake(x,z)>.85)d=0;
    if(d>0){const s=W.siteAt(x,z,0);if(s){const e=Math.hypot(x-s.x,z-s.z);if(s.k==='home'||s.k==='gate')d*=clamp((e-15)/8,0,1);else d*=.7;if(d>0&&NL.inside(x,-1e9,z,.5))d=0}}
    const v=.94+pn*.3,f=THREE.DataUtils.toHalfFloat,q=c=>clamp(Math.sqrt(c*v)*255,0,255);this.hd[k]=f(y);this.hd[k+1]=f(d);this.hd[k+2]=f(.8+S[3]*.6+S[4]*.4);this.hd[k+3]=f(1);this.cl[k]=q(r);this.cl[k+1]=q(g);this.cl[k+2]=q(b);this.cl[k+3]=clamp(t*127,0,255)}};
