
/* ===================== the biome models =====================
   Trees, houses, props, animals and landmarks for the five biomes, sculpted by the scripts in art/biomes (Blender) and
   shipped as models/biomes.bin.gz: a JSON header, then for every model its corners, faces, a palette number per face
   and how much sky each face sees (soft shadows, baked in). A model is copied into the square's shared batches in
   whatever place, turn, size and tint is asked for, so a whole forest is still one draw call.
   Until the file is unpacked, or if that fails, squares are dressed with Kindlewick's own pieces. */
const FINE_W=new Batch(),FINE_F=new Batch();
const MDL={ready:false,parts:{},pal:{},
  async load(){const el=document.getElementById('biomeModels'),b64=(el?.textContent||'').replace(/\s+/g,'');if(!b64)return;
    try{const zip=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),bin=await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();this.read(bin);el.textContent='';this.ready=true;
      // squares built before the models were ready are dressed again
      if(NLH.on)for(const c of[...NL.ch.values()])NL.rebuild(c)}catch(e){console.warn('biome models failed to load; using the older pieces',e)}},
  read(bin){const n=new DataView(bin).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n)));let o=4+n;const kinds=[];
    for(const[k,c,kd]of head.pal){kinds.push(kd);this.pal[k]=new THREE.Color(c)}const names=head.pal.map(p=>p[0]);
    for(const p of head.parts){const q=new Uint16Array(bin,o,p.v*3);o+=p.v*6;const F=new Uint16Array(bin,o,p.f*3);o+=p.f*6;const M=new Uint8Array(bin,o,p.f);o+=p.f;const S=new Uint8Array(bin,o,p.f);o+=p.f;
      // split by how each colour is drawn: still, swaying or glowing. Faces are unshared: flat shading needs every corner its own
      const by={};for(let i=0;i<p.f;i++)(by[kinds[M[i]]]||(by[kinds[M[i]]]=[])).push(i);const G={};
      for(const kd in by){const L=by[kd],pos=new Float32Array(L.length*9),nor=new Float32Array(L.length*9),mat=new Array(L.length),sh=new Float32Array(L.length);
        L.forEach((f,i)=>{const v=[];for(let k=0;k<3;k++){const a=F[k*p.f+f];for(let d=0;d<3;d++)v.push(pos[i*9+k*3+d]=p.lo[d]+q[d*p.v+a]/65535*p.sp[d])}
          const ax=v[3]-v[0],ay=v[4]-v[1],az=v[5]-v[2],bx=v[6]-v[0],by_=v[7]-v[1],bz=v[8]-v[2];let nx=ay*bz-az*by_,ny=az*bx-ax*bz,nz=ax*by_-ay*bx;const l=Math.hypot(nx,ny,nz)||1;for(let k=0;k<3;k++){nor[i*9+k*3]=nx/l;nor[i*9+k*3+1]=ny/l;nor[i*9+k*3+2]=nz/l}
          mat[i]=names[M[f]];sh[i]=S[f]/255});
        G[kd]={pos,nor,mat,sh,n:L.length}}
      this.parts[p.n]={n:p.n,g:p.g,G,m:p.m,pts:p.p,lo:p.lo,hi:p.lo.map((v,i)=>v+p.sp[i])}}},
  // one model's geometry of one kind, placed. tint: a colour by palette name, or a number that darkens or lightens it all
  geo(P,kd,Mx,o={}){const g=P.G[kd];if(!g)return null;const n=g.n*9,pos=new Float32Array(n),nor=new Float32Array(n),col=new Float32Array(n),e=Mx.elements,k=o.k||1,T=o.tint||{},seed=o.seed|0,s=1/Math.hypot(e[0],e[1],e[2]);
    for(let i=0;i<n;i+=3){const x=g.pos[i],y=g.pos[i+1],z=g.pos[i+2],a=g.nor[i],b=g.nor[i+1],c=g.nor[i+2];pos[i]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
      nor[i]=(e[0]*a+e[4]*b+e[8]*c)*s;nor[i+1]=(e[1]*a+e[5]*b+e[9]*c)*s;nor[i+2]=(e[2]*a+e[6]*b+e[10]*c)*s}
    if(Mx.determinant()<0)for(let i=0;i<n;i+=9)for(let k=0;k<3;k++){const t=pos[i+3+k];pos[i+3+k]=pos[i+6+k];pos[i+6+k]=t}
    let last=null,C=null;for(let i=0;i<g.n;i++){const m=g.mat[i];if(m!==last){last=m;C=T[m]||this.pal[m]}const v=(kd==='glow'?1.55:g.sh[i])*k*(.95+hash3(i,seed,7,3)*.1);for(let j=0;j<3;j++){const q=i*9+j*3;col[q]=C.r*v;col[q+1]=C.g*v;col[q+2]=C.b*v}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));return G},
  _m:new THREE.Matrix4(),_e:new THREE.Euler(),_q:new THREE.Quaternion(),_p:new THREE.Vector3(),_s:new THREE.Vector3(),
  mx(x,y,z,ry=0,s=1,rx=0,rz=0){return this._m.compose(this._p.set(x,y,z),this._q.setFromEuler(this._e.set(rx,ry,rz,'YXZ')),typeof s==='number'?this._s.set(s,s,s):this._s.set(s[0],s[1],s[2]))},
  // stand a model in the square being dressed. o: y (default: on the ground), rx, rz, k, tint, seed, still (leaves don't sway), obs (false: walk through it)
  put(name,x,z,ry=0,s=1,o={}){const P=this.parts[name];if(!P)return null;const M=this.mx(x,o.y??H(x,z),z,ry,s,o.rx,o.rz);
    let g=this.geo(P,'flat',M,o);if(g)(this.fine?FINE_W:BW).add(g);g=this.geo(P,'leaf',M,o);if(g)(this.fine?FINE_F:o.still?BW:BF).add(g);g=this.geo(P,'glow',M,o);if(g)BG.add(g);
    if(P.m.r&&o.obs!==false)addObs(x,z,P.m.r*(typeof s==='number'?s:s[0]));return P},
  // a point stored with the model (a chimney's top, a lamp), in the world
  at(P,p,M){return new THREE.Vector3(p[0],p[1],p[2]).applyMatrix4(M)},
  // a loose mesh of a model (animals, sails), with the material of each kind
  mesh(name,o={}){const P=this.parts[name],g=new THREE.Group(),I=new THREE.Matrix4(),MT={flat:M.flat,leaf:M.flat,glow:M.glow};for(const kd in P.G){const m=new THREE.Mesh(this.geo(P,kd,I,o),MT[kd]);m.castShadow=kd!=='glow';m.receiveShadow=kd!=='glow';g.add(m)}return g}};
MDL.load();
