
/* ===================== the giant =====================
   One enormous piece of nature in every world: a mountain range, a lone peak, a tableland or an old volcano with a
   lake in it. The generator (p9a) decides which, where, its shape and its path. Here: its colours, the lamps along
   the path, the signpost where the path leaves the road, the lookout at the top with its telescope, its place on the
   horizon, and the rule that makes the path matter: the steep sides are too steep to walk up (sliding down is fine). */
const GIANT_WHAT={range:'mountain range',peak:'lone mountain',table:'tableland',crater:'old volcano'};
const Giant={mesh:null,lake:null,hintT:0,push:0,ax:0,az:0,at:0,
  // 0 at its foot, 1 at its top
  rel(W,h){return(h-W.giant.lvl)/W.giant.H},
  on(W,x,z,k=.78){return!!W.giant&&W.giantD(x,z)<W.giant.R*k},
  // no trees up here: on the cliffs, in the lake, above the tree line
  bare(W,x,z,h){const G=W.giant;if(!this.on(W,x,z))return false;if(G.kind==='table')return false;const r=this.rel(W,h);if(G.kind==='crater')return r>.55;return r>.4+W.noise(x*.03,z*.03,46)*.2},
  C:null,
  shade(W,x,z,h,ny,b,out){const G=W.giant,C=this.C||(this.C={ash:new THREE.Color('#6b5f59'),ashD:new THREE.Color('#564c49'),red:new THREE.Color('#8f5f4c'),grey:new THREE.Color('#878589'),greyD:new THREE.Color('#706f76'),warm:new THREE.Color('#9a8a75'),warmD:new THREE.Color('#7e7161'),snow:new THREE.Color('#dbe3ec')}),r=this.rel(W,h),n=W.noise(x*.03,z*.03,47),steep=clamp((.9-ny)*5,0,1);
    if(G.kind==='crater'){const k=Math.max(steep,sstep(.3,.62,r+n*.2));out.lerp(n>.05?C.ash:C.ashD,k);const d=W.giantD(x,z)/G.k;if(d<88)out.lerp(C.red,sstep(88,60,d)*.65);return}
    if(b==='desert'){const st=BIO_C.strata;out.lerp(st[((Math.floor(h/5.5+n*.7)%5)+5)%5],Math.max(steep,G.kind==='table'?0:sstep(.35,.6,r)))}
    else if(G.kind==='table')out.lerp(((Math.floor(h/6+n*.8)%2)+2)%2?C.warm:C.warmD,steep);
    else out.lerp(((Math.floor(h/9+n*1.4)%2)+2)%2?C.grey:C.greyD,Math.max(steep*.95,sstep(.25,.5,r+n*.25)));
    if(G.kind!=='table'&&b!=='desert')out.lerp(C.snow,sstep(.56,.7,r+n*.22)*(1-steep*.42))},
  // the direction the lookout faces: out over the drop
  yaw(W){const G=W.giant;if(G.ry!=null)return G.ry;if(G.kind==='table')return G.ry=Math.atan2(G.top.x-G.x,G.top.z-G.z)+.55;let best=0,b=1e9;for(let i=0;i<16;i++){const a=i/16*TAU;let s=0;for(let d=20;d<=420;d+=40)s+=Math.max(-60,W.h(G.top.x+Math.sin(a)*d,G.top.z+Math.cos(a)*d)-G.top.y);const near=W.pathDist(G.top.x+Math.sin(a)*9,G.top.z+Math.cos(a)*9)<4?200:0;if(s+near<b){b=s+near;best=a}}return G.ry=best},
  sign(W){const G=W.giant;if(!G||!G.path.length)return null;const n=G.path.length,a=G.path[n-1],b=G.path[Math.max(0,n-3)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,m=Math.round((G.top.y-G.foot.y)/10)*10,x=a[0]+ux*8-uz*3.4,z=a[1]+uz*8+ux*3.4;
    return{x,z,ry:Math.atan2(ux,uz),s:{name:G.name},txt:`A ${GIANT_WHAT[G.kind]}. This path goes all the way up: ${Math.round((G.path.length-G.climb)*9/10)*10} m to its foot, then a ${m} m climb`}},
  // what stands on it in one square: lamps on the outer edge of the path, now and then a cairn, and the lookout
  props(c,W){const G=W.giant;if(!G||!MDL.ready)return;const in_=(x,z)=>x>=c.x0&&x<c.x0+NL.CH&&z>=c.z0&&z<c.z0+NL.CH,P_=G.path;
    for(let i=7,k=0;i<G.climb-4;i+=9,k++){const p=P_[i],q=P_[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let ox=-(q[1]-p[1])/l,oz=(q[0]-p[0])/l;if(W.h(p[0]+ox*6,p[1]+oz*6)>W.h(p[0]-ox*6,p[1]-oz*6)){ox=-ox;oz=-oz}const x=p[0]+ox*2.9,z=p[1]+oz*2.9;if(!in_(x,z)||W.pathDist(x,z)<2.2)continue;
      if(k%4===3)MDL.put('cairn',x,z,k,1.1);else{MDL.put('lanternpost',x,z,Math.atan2(-ox,-oz),.8)}}
    for(let i=G.climb+4,k=0;i<P_.length-4;i+=9,k++){const p=P_[i],q=P_[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=k%2?1:-1,x=p[0]-(q[1]-p[1])/l*3.2*s,z=p[1]+(q[0]-p[0])/l*3.2*s;if(in_(x,z)&&W.h(x,z)>W.WATER+.2)MDL.put('cairn',x,z,k*2,.9)}
    if(in_(G.top.x,G.top.z)){const ry=this.yaw(W),co=Math.cos(ry),si=Math.sin(ry),m=MDL.put('lm_lookout',G.top.x,G.top.z,ry,1,{y:G.top.y,obs:false}).m;for(const[bx,bz,r]of m.block)addObs(G.top.x+bx*co+bz*si,G.top.z-bx*si+bz*co,r)}},
  enter(){const W=NL.W,G=W.giant;this.exit();if(!G)return;
    if(G.lake){const L=new THREE.Mesh(new THREE.CircleGeometry(G.lake.r,30).rotateX(-Math.PI/2),M.water);L.position.set(G.lake.x,G.lake.y,G.lake.z);L.receiveShadow=true;scene.add(L);this.lake=L}
    // the whole thing once more, coarsely, for the horizon: seen from much further off than anything else
    const c=15,pos=[],col=[],lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of G.spine)for(let i=0;i<2;i++){lo[i]=Math.min(lo[i],p[i]-G.R*.86);hi[i]=Math.max(hi[i],p[i]+G.R*.86)}
    const nx=Math.ceil((hi[0]-lo[0])/c),nz=Math.ceil((hi[1]-lo[1])/c),h=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)h[j*(nx+1)+i]=W.h(lo[0]+i*c,lo[1]+j*c)-3.5;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const X=lo[0]+i*c,Z=lo[1]+j*c;if(W.giantD(X+c/2,Z+c/2)>G.R*.86)continue;const A=h[j*(nx+1)+i],B=h[j*(nx+1)+i+1],C=h[(j+1)*(nx+1)+i],D=h[(j+1)*(nx+1)+i+1],ny=1/Math.sqrt(1+((B-A+D-C)/(2*c))**2+((C-A+D-B)/(2*c))**2),g=groundColor(W,X+c/2,Z+c/2,(A+D)/2+3.5,ny,0,99),k={r:g.r,g:g.g,b:g.b};triUp(pos,col,[X,A,Z],[X+c,B,Z],[X+c,D,Z+c],k);triUp(pos,col,[X,A,Z],[X+c,D,Z+c],[X,C,Z+c],k)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();Far.setup();this.mesh=new THREE.Mesh(g,Far.mat);this.mesh.matrixAutoUpdate=false;scene.add(this.mesh)},
  exit(){for(const k of['mesh','lake'])if(this[k]){scene.remove(this[k]);this[k].geometry.dispose();this[k]=null}},
  // how high up the Warden is, 0..1: the haze thins and the view opens
  high(){return NLH.on?clamp((P.y-28)/95,0,1):0},
  // after a step from (px, pz): too steep to go up unless on the path
  climb(px,pz,dt){const W=NL.W,G=W&&W.giant;if(!NLH.on||!G||!this.on(W,P.x,P.z,.95)||W.pathDist(P.x,P.z)<4.6)return;const e=.8,gx=(H(P.x+e,P.z)-H(P.x-e,P.z))/(2*e),gz=(H(P.x,P.z+e)-H(P.x,P.z-e))/(2*e),s=Math.hypot(gx,gz);if(s<1){this.push=Math.max(0,this.push-dt);return}
    // wedged in a hollow with steep sides all round: after five seconds of pushing in one place, a scramble out
    if(Math.hypot(P.x-this.ax,P.z-this.az)>2.5){this.ax=P.x;this.az=P.z;this.at=0}else if(P.sp>.3)this.at+=dt;if(this.at>5){if(this.at>6.4)this.at=0;return}
    const ux=gx/s,uz=gz/s,up=(P.x-px)*ux+(P.z-pz)*uz;if(up>0){P.x-=ux*up;P.z-=uz*up;this.push+=dt}else this.push=Math.max(0,this.push-dt);if(s>1.25){const k=Math.min(3.4,(s-1.1)*3)*dt;P.x-=ux*k;P.z-=uz*k}
    const now=performance.now();if(this.push>.7&&now-this.hintT>15000){this.hintT=now;this.push=0;callout('Too steep to climb here. Lamps mark the path up.')}},
  spied(){return Array.isArray(save.nl.spied)?save.nl.spied:(save.nl.spied=[])},
  knows(s){return Marks.seen().includes(s.mark)||this.spied().includes(s.mark)},
  prompt(K){const W=NL.W,G=W&&W.giant;if(!G||!G.top||!MDL.ready||Math.hypot(P.x-G.top.x,P.z-G.top.z)>3.4)return null;return{t:`<kbd>${K}</kbd>Look through the telescope`,fn:()=>this.look()}},
  look(){const W=NL.W,G=W.giant,L=W.sites.filter(s=>s.k==='landmark').map(s=>({s,d:Math.hypot(s.x-P.x,s.z-P.z)})).filter(q=>q.d<1600).sort((a,b)=>a.d-b.d),old=this.spied(),fresh=L.filter(q=>!this.knows(q.s));for(const q of fresh)old.push(q.s.mark);if(fresh.length)persist();
    const say=q=>`${q.s.name} (${COMPASS[(Math.round(Math.atan2(q.s.x-P.x,-(q.s.z-P.z))/(TAU/8))+8)%8].toLowerCase()}, ${(q.d/1000).toFixed(1)} km)`;Snd.chime?.();
    showBanner(fresh.length?'On your map now':'The view from '+G.name,(fresh.length?fresh:L).slice(0,4).map(say).join(' \u00b7 ')||'Hills and more hills, all the way out',6500,'#e8d9b0');P.r=this.yaw(W);camS.yaw=P.r+Math.PI;camS.pitch=.08},
  update(){const W=NL.W,G=W.giant;if(!G)return;const T=G.top;if(!save.nl.top&&Math.hypot(T.x-P.x,T.z-P.z)<8){save.nl.top=1;persist();const xp=Math.round(900*(1+W.north(T.z)));showBanner(G.name,`You reached the top \u00b7 ${Math.round(T.y-G.foot.y)} m up \u00b7 +${xp} XP`,5600,'#ffd27a');gainXP(xp,P.x,P.y+2.6,P.z);Snd.chord?.();Party.note(`climbed ${G.name}`);News.send(`climbed to the top of ${G.name}`,0)}}};
