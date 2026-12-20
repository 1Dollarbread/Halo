
/* =====================================================================
   THE NORTHLANDS · WORLD GENERATOR
   Everything beyond Kindlewick's north gate is built from one number, the world seed. The same seed makes the same
   world on every computer: layout decisions use only integer hashing and + - * / floor sqrt, never Math.random,
   trigonometry or the clock. This section touches nothing else in the game, so tests can run it on its own.
   Coordinates: x runs west (-) to east (+), z runs from the gate (0) north to the spire (about -3800).
   ===================================================================== */
const NLGen=(()=>{
  const X0=-2000,X1=2000,Z0=-4000,Z1=0,WATER=-0.45,CELL=256;
  const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
  const ss=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
  // 32-bit integer hash of (x, z, seed, salt) -> [0, 1)
  function hash(x,z,seed,salt){let h=Math.imul(x|0,0x27d4eb2d)^Math.imul(z|0,0x165667b1)^Math.imul(seed|0,0x9e3779b1)^Math.imul(salt|0,0x85ebca77);
    h=Math.imul(h^(h>>>15),0x2c1b3c6d);h=Math.imul(h^(h>>>12),0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296}
  // seeded random stream (mulberry32)
  function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
  const G8=[[1,0],[-1,0],[0,1],[0,-1],[.7071,.7071],[-.7071,.7071],[.7071,-.7071],[-.7071,-.7071]];
  // gradient noise, roughly -0.7..0.7
  function noise(x,z,seed,salt){const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi;
    const g=(i,j,dx,dz)=>{const v=G8[(hash(xi+i,zi+j,seed,salt)*8)|0];return v[0]*dx+v[1]*dz};
    const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fz*fz*fz*(fz*(fz*6-15)+10);
    const a=g(0,0,fx,fz),b=g(1,0,fx-1,fz),c=g(0,1,fx,fz-1),d=g(1,1,fx-1,fz-1);
    return lerp(lerp(a,b,u),lerp(c,d,u),v)}
  function fbm(x,z,oct,seed,salt){let s=0,a=1,f=1,n=0;for(let i=0;i<oct;i++){s+=noise(x*f,z*f,seed,salt+i*101)*a;n+=a;a*=.5;f*=2.03}return s/n}
  const SYL1=['Ash','Bram','Cold','Dun','Elder','Fen','Gall','Hollow','Iron','Kes','Low','Marrow','Nettle','Oak','Pell','Quill','Rook','Salt','Thorn','Under','Vale','Wick','Yarrow','Brack','Crow','Mire','Holt','Sorrow','Lark','Grey'];
  const SYL2=['ford','mere','stead','wick','holm','by','ton','croft','fell','well','hollow','moor','gate','reach','barrow','field','marsh','combe','haven','mouth'];
  const POI_KINDS=['camp','ruin','mine','cave','wreck','shrine','depot','watchpost'];

  function make(seed){
    seed=seed>>>0;const R=rng(seed^0x51ed270b),world={seed,X0,X1,Z0,Z1,WATER,version:1};
    const sites=[],used=new Set();
    const name=()=>{for(let k=0;k<40;k++){const n=SYL1[(R()*SYL1.length)|0]+SYL2[(R()*SYL2.length)|0];if(!used.has(n)){used.add(n);return n}}return'Nameless'+sites.length};
    const far=(x,z,m,kinds)=>{for(const s of sites){if(kinds&&!kinds.includes(s.k))continue;const dx=s.x-x,dz=s.z-z;if(dx*dx+dz*dz<m*m)return false}return true};
    const add=(k,x,z,r,extra)=>{const s=Object.assign({id:sites.length,k,x:Math.round(x),z:Math.round(z),r,name:''},extra||{});sites.push(s);return s};
    add('gate',0,-14,18,{name:'The North Gate'});add('home',0,-64,34,{name:'Warden Camp'});
    add('spire',Math.round((R()-.5)*700),-3780,110,{name:"The Tyrant's Spire"});
    // villages
    for(let t=0,n=0;n<24&&t<4000;t++){const x=lerp(X0+220,X1-220,R()),z=lerp(-3420,-260,R());if(!far(x,z,300))continue;add('village',x,z,40,{name:name()});n++}
    // Waystones: one per band of the march north, alternating sides
    const bands=[.24,.42,.6,.76];bands.forEach((b,i)=>{for(let t=0;t<400;t++){const side=i%2?1:-1,x=side*lerp(250,1500,R()),z=-4000*b+(R()-.5)*300;if(!far(x,z,260))continue;add('waystone',x,z,22,{name:'Waystone of '+name()});break}});
    // the four Heralds' strongholds
    const heralds=['Praise','Ash','Hunger','Certainty'];[.5,.6,.7,.82].forEach((b,i)=>{for(let t=0;t<400;t++){const x=lerp(X0+300,X1-300,R()),z=-4000*b+(R()-.5)*260;if(!far(x,z,320))continue;add('stronghold',x,z,48,{name:'Stronghold of '+heralds[i],herald:heralds[i]});break}});
    // smaller points of interest
    for(let t=0,n=0;n<40&&t<5000;t++){const x=lerp(X0+150,X1-150,R()),z=lerp(-3600,-200,R());if(!far(x,z,170))continue;const k=POI_KINDS[(R()*POI_KINDS.length)|0];add(k,x,z,16,{name:name()});n++}
    // roads: a minimum spanning tree over the camp, villages, Waystones and the spire, plus a few loops
    const net=sites.filter(s=>['home','village','waystone','spire','stronghold'].includes(s.k)),inT=[net[0]],out=net.slice(1),edges=[];
    const d2=(a,b)=>(a.x-b.x)*(a.x-b.x)+(a.z-b.z)*(a.z-b.z);
    while(out.length){let bi=-1,bj=-1,bd=1e18;for(let i=0;i<inT.length;i++)for(let j=0;j<out.length;j++){const d=d2(inT[i],out[j]);if(d<bd){bd=d;bi=i;bj=j}}edges.push([inT[bi],out[bj]]);inT.push(out[bj]);out.splice(bj,1)}
    const has=(a,b)=>edges.some(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));
    const extra=[];for(let i=0;i<net.length;i++)for(let j=i+1;j<net.length;j++){const d=d2(net[i],net[j]);if(d<700*700&&!has(net[i],net[j]))extra.push([d,net[i],net[j]])}
    extra.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id||a[2].id-b[2].id);for(let i=0;i<Math.min(5,extra.length);i++)edges.push([extra[i][1],extra[i][2]]);
    edges.push([sites[0],sites[1]]);
    const roads=[];for(const[a,b]of edges){const pts=[[a.x,a.z]];const n=Math.max(2,Math.round(Math.sqrt(d2(a,b))/180));const nx=-(b.z-a.z),nz=b.x-a.x,nl=Math.sqrt(nx*nx+nz*nz)||1;
      for(let i=1;i<n;i++){const t=i/n,w=(R()-.5)*90;pts.push([Math.round(lerp(a.x,b.x,t)+nx/nl*w),Math.round(lerp(a.z,b.z,t)+nz/nl*w)])}pts.push([b.x,b.z]);roads.push({a:a.id,b:b.id,pts})}
    const segs=[];for(const r of roads)for(let i=0;i<r.pts.length-1;i++)segs.push([r.pts[i][0],r.pts[i][1],r.pts[i+1][0],r.pts[i+1][1]]);
    // territories: one around each notable site, topped up with open ground to about 70
    const terr=[];for(const s of sites)if(s.k!=='gate')terr.push({id:terr.length,x:s.x,z:s.z,site:s.id,name:s.name});
    for(let t=0;terr.length<70&&t<6000;t++){const x=lerp(X0+120,X1-120,R()),z=lerp(-3700,-120,R());let ok=true;for(const q of terr){const dx=q.x-x,dz=q.z-z;if(dx*dx+dz*dz<240*240){ok=false;break}}if(!ok)continue;
      terr.push({id:terr.length,x:Math.round(x),z:Math.round(z),site:-1,name:'The '+['Ashen','Pale','Quiet','Broken','Low','High','Grey','Long'][(R()*8)|0]+' '+['Fields','Heath','Wood','Downs','Hollows','Moor','Rise','Reach'][(R()*8)|0]})}
    for(const q of terr)q.owner=q.z>-430?'party':q.z>-700?'contested':'gpt';
    world.sites=sites;world.roads=roads;world.terr=terr;
    // spatial buckets so height and road lookups stay fast
    const bk=new Map(),key=(i,j)=>i+','+j,put=(i,j,v)=>{const k=key(i,j);let a=bk.get(k);if(!a)bk.set(k,a=[]);a.push(v)};
    for(const s of sites){const r=s.r+40,i0=Math.floor((s.x-r)/CELL),i1=Math.floor((s.x+r)/CELL),j0=Math.floor((s.z-r)/CELL),j1=Math.floor((s.z+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s})}
    for(const g of segs){const r=14,i0=Math.floor((Math.min(g[0],g[2])-r)/CELL),i1=Math.floor((Math.max(g[0],g[2])+r)/CELL),j0=Math.floor((Math.min(g[1],g[3])-r)/CELL),j1=Math.floor((Math.max(g[1],g[3])+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{g})}
    const near=(x,z)=>bk.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||[];
    const segD=(x,z,g)=>{const dx=g[2]-g[0],dz=g[3]-g[1],L=dx*dx+dz*dz||1,t=cl(((x-g[0])*dx+(z-g[1])*dz)/L,0,1),px=g[0]+dx*t-x,pz=g[1]+dz*t-z;return Math.sqrt(px*px+pz*pz)};
    world.roadDist=(x,z)=>{let m=1e9;for(const o of near(x,z))if(o.g){const d=segD(x,z,o.g);if(d<m)m=d}return m};
    world.siteAt=(x,z,pad=0)=>{for(const o of near(x,z))if(o.s){const s=o.s,dx=s.x-x,dz=s.z-z;if(dx*dx+dz*dz<(s.r+pad)*(s.r+pad))return s}return null};
    // the land itself
    const north=z=>cl(-z/4000,0,1);
    const mountMask=(x,z)=>{const t=north(z);return ss(.02,.22,fbm(x/1100+5.2,z/1100,3,seed,11))*ss(.22,.36,t)*(1-ss(.86,.95,t))};
    const marshMask=(x,z)=>{const t=north(z);return ss(.04,.2,fbm(x/900-3.1,z/900+7.7,2,seed,23))*(1-ss(.6,.74,t))};
    function raw(x,z){const t=north(z);let h=fbm(x/700,z/700,4,seed,1)*26+fbm(x/170,z/170,3,seed,2)*5+noise(x/40,z/40,seed,3)*1.1;
      const m=mountMask(x,z);if(m>0){const r=1-Math.abs(fbm(x/300,z/300,4,seed,4))*2.2;h+=m*m*(r>0?r*r:0)*110+m*12}
      const w=marshMask(x,z)*(1-m);if(w>0)h=lerp(h,-1.1+noise(x/30,z/30,seed,5)*1.6,w);
      if(t>.86)h+=ss(.86,1,t)*18*fbm(x/400,z/400,2,seed,6);
      // walls of the map: mountains on every side but the south gate
      const ex=ss(X1-260,X1,Math.abs(x)),en=ss(Z0+260,Z0,z),es=ss(-60,0,z)*(1-ss(20,70,Math.abs(x)));h+=(ex+en)*90+es*40;return h}
    const smooth=(x,z)=>fbm(x/700,z/700,2,seed,1)*20;
    function height(x,z){let h=raw(x,z);
      const rd=world.roadDist(x,z);if(rd<14){const k=ss(14,3,rd);h=lerp(h,Math.max(smooth(x,z),WATER+.35),k*.85)}
      for(const o of near(x,z))if(o.s){const s=o.s,dx=s.x-x,dz=s.z-z,d=Math.sqrt(dx*dx+dz*dz);if(d<s.r+40){const sh=s.h0??(s.h0=Math.max(raw(s.x,s.z)*.4+smooth(s.x,s.z)*.6,WATER+.6));h=lerp(h,sh,ss(s.r+40,s.r,d))}}
      return h}
    world.raw=raw;world.h=height;world.north=north;
    world.biome=(x,z)=>{const t=north(z);if(t>.82)return'tundra';if(mountMask(x,z)>.45)return'mount';if(marshMask(x,z)>.55)return'marsh';return t<.4?'orchard':'heath'};
    world.terrAt=(x,z)=>{let b=null,bd=1e18;for(const q of terr){const dx=q.x-x,dz=q.z-z,d=dx*dx+dz*dz;if(d<bd){bd=d;b=q}}return b};
    world.chunkRng=(cx,cz,salt)=>rng(Math.floor(hash(cx,cz,seed,salt|0)*4294967296));
    world.noise=(x,z,salt)=>noise(x,z,seed,salt);
    world.spawn={x:0,z:-60};world.gate=sites[0];world.spire=sites[2];
    return world}
  // a short digest of a world: used by tests and to check two computers built the same thing
  function digest(w){let h=2166136261;const mix=v=>{const s=String(v);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}};
    for(const s of w.sites)mix(s.k+s.x+','+s.z+s.name);for(const r of w.roads)mix(r.pts.join(';'));for(const t of w.terr)mix(t.x+','+t.z+t.owner+t.name);
    for(let i=0;i<64;i++)for(let j=0;j<64;j++)mix(w.h(-1900+i*60,-3900+j*60).toFixed(4));return(h>>>0).toString(16)}
  return{make,digest,rng,hash,CHUNK:64}})();
