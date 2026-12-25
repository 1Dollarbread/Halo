
/* =====================================================================
   THE NORTHLANDS · WORLD GENERATOR
   Everything beyond Kindlewick's north gate is built from one number, the world seed. The same seed makes the same
   world on every computer: layout decisions use only integer hashing and + - * / floor sqrt, never Math.random,
   trigonometry or the clock. This section touches nothing else in the game, so tests can run it on its own.
   Coordinates: x runs west (-) to east (+), z runs from the gate (0) north to the spire (about -3800).
   Biomes: the map is split into 25 regions with wandering edges, five for each biome (orchard, pine, marsh, desert,
   snow). Snow leans north and desert south, neighbours like to match, and the camp always lies in orchard. The
   edges are then moved in or out until every biome covers a fifth of the map. Villages, roads and names come from
   the same random stream as before the biomes, so older worlds kept theirs.
   The giant: every world has one enormous piece of nature, a mountain range, a lone peak, a tableland or an old
   volcano with a lake in it, set in the widest empty land the seed left. A path is walked down from its top at a
   steady grade, cut into the slope, and led on to the nearest road.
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
  const BIOMES=['orchard','pine','marsh','desert','snow'];
  // the big sights, two per biome; each stands once in every world
  const LANDMARKS=[['oldoak','orchard','The Grandmother Oak'],['windmill','orchard','The Last Windmill'],['colossus','pine','The Stone Warden'],['hollowlog','pine','The Fallen Giant'],
    ['belltower','marsh','The Drowned Bell'],['leviathan','marsh','The Leviathan'],['arch','desert','The Red Arch'],['temple','desert','The Buried Temple'],['ship','snow','The Frozen Ship'],['icespires','snow','The Singing Ice']];
  // kinds of giant: footprint in metres from its middle line, height, the biomes it likes, half the length of that line
  const GIANTS={range:{R:235,H:185,likes:[4,1],half:190},peak:{R:300,H:180,likes:[4,1,2],half:0},table:{R:330,H:88,likes:[3,0,2],half:0},crater:{R:290,H:125,likes:[3,1,0,4],half:0}};
  const GIANT_NAME={range:['The # Range','The Teeth of #','The # Heights'],peak:['Mount #','The # Horn','Old #'],table:['The # Table','# Mesa','The High # Flats'],crater:['The # Cauldron','Mount #','The Bowl of #']};
  const POI_KINDS=['camp','ruin','mine','cave','wreck','shrine','depot','watchpost'];

  // the big towns of a new world (rules 2): the two that are still fighting, then one for each great Warden in the land they know
  const TOWNS=[['Fairwater',null,null],['Stonecross',null,null],['Quincemill','orchard','oda'],['Larkwood','pine','tam'],["Perrin's Landing",'marsh','nan'],['Redrace','desert','hesper'],['Fortywatch','snow','ingram']];

  // ru: the rules this world was made under. 1 (or nothing): the front line and the clock, exactly as it always was.
  // 2: seven big towns, and every settlement owns the land around it.
  function make(seed,ru){
    seed=seed>>>0;ru=ru===2?2:1;const R=rng(seed^0x51ed270b),world={seed,ru,X0,X1,Z0,Z1,WATER,version:3};
    // ----- biomes -----
    // 25 regions on a loose 5 x 5 grid; which biome each one gets is settled by swapping until everybody is fairly happy
    const Rb=rng(seed^0x2b10e5),reg=[],kind=[];
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){const c=j===4&&i===2;reg.push([X0+400+i*800+(Rb()-.5)*(c?100:560),c?-330:Z0+400+j*800+(Rb()-.5)*560])}
    {const bag=[];for(let b=0;b<5;b++)for(let k=0;k<5;k++)bag.push(b);for(let i=24;i>0;i--){const j=(Rb()*(i+1))|0,t=bag[i];bag[i]=bag[j];bag[j]=t}
      const at=bag.indexOf(0);bag[at]=bag[22];bag[22]=0;for(let i=0;i<25;i++)kind.push(bag[i]);
      const mood=[];for(let i=0;i<125;i++)mood.push(Rb());
      const cost=(i,b)=>{const t=1-((i/5)|0)/4;return(b===4?(1-t)*2.2:b===3?t*2.2:b===1?(1-t)*.5:b===0?t*.5:0)+mood[i*5+b]*1.1};
      const kin=i=>{const x=i%5,y=(i/5)|0,k=kind[i];let n=0;if(x>0&&kind[i-1]===k)n++;if(x<4&&kind[i+1]===k)n++;if(y>0&&kind[i-5]===k)n++;if(y<4&&kind[i+5]===k)n++;return n>2?2:n};
      const all=()=>{let e=0;for(let i=0;i<25;i++)e+=cost(i,kind[i])-kin(i)*.42;return e};
      let e=all();for(let n=0;n<900;n++){const a=(Rb()*25)|0,b=(Rb()*25)|0;if(a===22||b===22||kind[a]===kind[b])continue;const t=kind[a];kind[a]=kind[b];kind[b]=t;const f=all();if(f<=e)e=f;else{kind[b]=kind[a];kind[a]=t}}}
    const grow=[0,0,0,0,0],BD=[0,0,0,0,0],BWT=[0,0,0,0,0];
    // how far (x, z) is from each biome's nearest region, with the edges bent by noise
    const warpX=(x,z)=>fbm(x/560,z/560,3,seed,71)*620+noise(x/85,z/85,seed,73)*34,warpZ=(x,z)=>fbm(x/560+9.3,z/560-4.1,3,seed,72)*620+noise(x/85-7.7,z/85+3.2,seed,74)*34;
    const reach=(x,z)=>{for(let b=0;b<5;b++)BD[b]=1e9;for(let i=0;i<25;i++){const dx=reg[i][0]-x,dz=reg[i][1]-z,d=Math.sqrt(dx*dx+dz*dz),k=kind[i];if(d<BD[k])BD[k]=d}for(let b=0;b<5;b++)BD[b]-=grow[b];return BD};
    // the camp's own land is always orchard: the edges are pushed away from it
    const home=(x,z,D)=>{const dz=z+64,d=Math.sqrt(x*x+dz*dz)-330;if(d<D[0])D[0]=d;return D};
    {const n=60,pts=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=X0+(i+.5)/n*(X1-X0),z=Z0+(j+.5)/n*(Z1-Z0);pts.push([x+warpX(x,z),z+warpZ(x,z),x,z])}
      for(let it=0;it<16;it++){const c=[0,0,0,0,0];for(const p of pts){const D=home(p[2],p[3],reach(p[0],p[1]));let m=0;for(let b=1;b<5;b++)if(D[b]<D[m])m=b;c[m]++}for(let b=0;b<5;b++)grow[b]+=(.2-c[b]/pts.length)*620}}
    // the share of each biome at a point (adds up to 1; more than one only within about 45 m of an edge). The array is reused.
    let wx=NaN,wz=NaN,wm=0;
    const shares=(x,z)=>{if(x===wx&&z===wz)return BWT;wx=x;wz=z;const D=home(x,z,reach(x+warpX(x,z),z+warpZ(x,z)));let m=0;for(let b=1;b<5;b++)if(D[b]<D[m])m=b;wm=m;let s=0;for(let b=0;b<5;b++){const k=1-(D[b]-D[m])/90,v=k>0?k*k:0;BWT[b]=v;s+=v}for(let b=0;b<5;b++)BWT[b]/=s;return BWT};
    const biome=(x,z)=>{shares(x,z);return BIOMES[wm]};
    world.shares=shares;world.biome=biome;world.BIOMES=BIOMES;
    const sites=[],used=new Set();
    const name=()=>{for(let k=0;k<40;k++){const n=SYL1[(R()*SYL1.length)|0]+SYL2[(R()*SYL2.length)|0];if(!used.has(n)){used.add(n);return n}}return'Nameless'+sites.length};
    const far=(x,z,m,kinds)=>{for(const s of sites){if(kinds&&!kinds.includes(s.k))continue;const dx=s.x-x,dz=s.z-z,q=s.k==='town'?m+60:m;if(dx*dx+dz*dz<q*q)return false}return true};
    const add=(k,x,z,r,extra)=>{const s=Object.assign({id:sites.length,k,x:Math.round(x),z:Math.round(z),r,name:''},extra||{});sites.push(s);return s};
    add('gate',0,-14,18,{name:'The North Gate'});add('home',0,-64,34,{name:'Warden Camp'});
    add('spire',Math.round((R()-.5)*700),-3780,110,{name:"The Tyrant's Spire"});
    // the big towns: the first two a few minutes' walk from the camp, one to each side; the Wardens' own towns deep in their biomes
    if(ru===2){const T=rng(seed^0x70a11c3),side=T()<.5?1:-1,put=(t,x,z)=>{used.add(t[0]);add('town',x,z,74,{name:t[0],warden:t[2]||null,first:!t[1]})};
      for(let i=0;i<2;i++)for(let t=0;t<600;t++){const x=(i?-side:side)*lerp(250,560,T()),z=lerp(-600,-330,T());if(far(x,z,240)||t===599){put(TOWNS[i],x,z);break}}
      for(let i=2;i<7;i++){const b=TOWNS[i][1];let best=null;for(let t=0;t<4000;t++){const ease=t/4000,x=lerp(X0+330,X1-330,T()),z=lerp(-3350,-480,T());if(biome(x,z)!==b)continue;const e=95*(1-ease);
          if(!(biome(x+e,z)===b&&biome(x-e,z)===b&&biome(x,z+e)===b&&biome(x,z-e)===b))continue;if(!far(x,z,620-ease*340)){if(!best&&far(x,z,240))best=[x,z];continue}best=[x,z];break}
        if(best)put(TOWNS[i],best[0],best[1])}}
    // villages
    for(let t=0,n=0;n<24&&t<4000;t++){const x=lerp(X0+220,X1-220,R()),z=lerp(-3420,-260,R());if(!far(x,z,300))continue;add('village',x,z,40,{name:name()});n++}
    // Waystones: one per band of the march north, alternating sides
    const bands=[.24,.42,.6,.76];bands.forEach((b,i)=>{for(let t=0;t<400;t++){const side=i%2?1:-1,x=side*lerp(250,1500,R()),z=-4000*b+(R()-.5)*300;if(!far(x,z,260))continue;add('waystone',x,z,22,{name:'Waystone of '+name()});break}});
    // the four Heralds' strongholds
    const heralds=['Praise','Ash','Hunger','Certainty'];[.5,.6,.7,.82].forEach((b,i)=>{for(let t=0;t<400;t++){const x=lerp(X0+300,X1-300,R()),z=-4000*b+(R()-.5)*260;if(!far(x,z,320))continue;add('stronghold',x,z,48,{name:'Stronghold of '+heralds[i],herald:heralds[i]});break}});
    // smaller points of interest
    for(let t=0,n=0;n<40&&t<5000;t++){const x=lerp(X0+150,X1-150,R()),z=lerp(-3600,-200,R());if(!far(x,z,170))continue;const k=POI_KINDS[(R()*POI_KINDS.length)|0];add(k,x,z,16,{name:name()});n++}
    // roads: a minimum spanning tree over the camp, villages, Waystones and the spire, plus a few loops
    const net=sites.filter(s=>['home','village','town','waystone','spire','stronghold'].includes(s.k)),inT=[net[0]],out=net.slice(1),edges=[];
    const d2=(a,b)=>(a.x-b.x)*(a.x-b.x)+(a.z-b.z)*(a.z-b.z);
    while(out.length){let bi=-1,bj=-1,bd=1e18;for(let i=0;i<inT.length;i++)for(let j=0;j<out.length;j++){const d=d2(inT[i],out[j]);if(d<bd){bd=d;bi=i;bj=j}}edges.push([inT[bi],out[bj]]);inT.push(out[bj]);out.splice(bj,1)}
    const has=(a,b)=>edges.some(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));
    const extra=[];for(let i=0;i<net.length;i++)for(let j=i+1;j<net.length;j++){const d=d2(net[i],net[j]);if(d<700*700&&!has(net[i],net[j]))extra.push([d,net[i],net[j]])}
    extra.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id||a[2].id-b[2].id);for(let i=0;i<Math.min(5,extra.length);i++)edges.push([extra[i][1],extra[i][2]]);
    edges.push([sites[0],sites[1]]);
    const roads=[];for(const[a,b]of edges){const pts=[[a.x,a.z]];const n=Math.max(2,Math.round(Math.sqrt(d2(a,b))/180));const nx=-(b.z-a.z),nz=b.x-a.x,nl=Math.sqrt(nx*nx+nz*nz)||1;
      for(let i=1;i<n;i++){const t=i/n,w=(R()-.5)*90;pts.push([Math.round(lerp(a.x,b.x,t)+nx/nl*w),Math.round(lerp(a.z,b.z,t)+nz/nl*w)])}pts.push([b.x,b.z]);roads.push({a:a.id,b:b.id,pts})}
    const segs=[];for(const r of roads)for(let i=0;i<r.pts.length-1;i++)segs.push([r.pts[i][0],r.pts[i][1],r.pts[i+1][0],r.pts[i+1][1]]);
    const segD=(x,z,g)=>{const dx=g[2]-g[0],dz=g[3]-g[1],L=dx*dx+dz*dz||1,t=cl(((x-g[0])*dx+(z-g[1])*dz)/L,0,1),px=g[0]+dx*t-x,pz=g[1]+dz*t-z;return Math.sqrt(px*px+pz*pz)};
    // territories: one around each notable site, topped up with open ground to about 70
    const terr=[];for(const s of sites)if(ru===2?['home','town','village','stronghold','spire'].includes(s.k):s.k!=='gate')terr.push({id:terr.length,x:s.x,z:s.z,site:s.id,name:s.name});
    for(let t=0;ru!==2&&terr.length<70&&t<6000;t++){const x=lerp(X0+120,X1-120,R()),z=lerp(-3700,-120,R());let ok=true;for(const q of terr){const dx=q.x-x,dz=q.z-z;if(dx*dx+dz*dz<240*240){ok=false;break}}if(!ok)continue;
      terr.push({id:terr.length,x:Math.round(x),z:Math.round(z),site:-1,name:'The '+['Ashen','Pale','Quiet','Broken','Low','High','Grey','Long'][(R()*8)|0]+' '+['Fields','Heath','Wood','Downs','Hollows','Moor','Rise','Reach'][(R()*8)|0]})}
    for(const q of terr)if(ru===2){const s=sites[q.site];q.owner=s.k==='home'?'party':s.first?'contested':'gpt'}else q.owner=q.z>-430?'party':q.z>-700?'contested':'gpt';
    world.sites=sites;world.towns=sites.filter(s=>s.k==='town');world.roads=roads;world.terr=terr;
    // the ten great sights: well inside their biome, off the road but not far from one
    {const RL=rng(seed^0x1a4d3a7),sd=(x,z)=>{let m=1e9;for(const g of segs){const d=segD(x,z,g);if(d<m)m=d}return m};
      for(const[mark,b,nm]of LANDMARKS){let done=false;for(let t=0;t<900&&!done;t++){const ease=t/900,x=lerp(X0+320,X1-320,RL()),z=lerp(-3600,-240,RL());if(biome(x,z)!==b)continue;const e=70*(1-ease);if(e>4&&!(biome(x+e,z)===b&&biome(x-e,z)===b&&biome(x,z+e)===b&&biome(x,z-e)===b))continue;
          if(!far(x,z,190-ease*90))continue;const d=sd(x,z);if(d<38||d>330+ease*600)continue;add('landmark',x,z,20,{name:nm,mark});done=true}}}
    // spatial buckets so height and road lookups stay fast
    const bk=new Map(),key=(i,j)=>i+','+j,put=(i,j,v)=>{const k=key(i,j);let a=bk.get(k);if(!a)bk.set(k,a=[]);a.push(v)};
    for(const s of sites){const r=s.r+40,i0=Math.floor((s.x-r)/CELL),i1=Math.floor((s.x+r)/CELL),j0=Math.floor((s.z-r)/CELL),j1=Math.floor((s.z+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s})}
    for(const g of segs){const r=30,i0=Math.floor((Math.min(g[0],g[2])-r)/CELL),i1=Math.floor((Math.max(g[0],g[2])+r)/CELL),j0=Math.floor((Math.min(g[1],g[3])-r)/CELL),j1=Math.floor((Math.max(g[1],g[3])+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{g})}
    // ----- the giant: where it stands -----
    const Rg=rng(seed^0x6e17c4b),GT=(()=>{const kinds=Object.keys(GIANTS);for(let i=3;i>0;i--){const j=(Rg()*(i+1))|0,t=kinds[i];kinds[i]=kinds[j];kinds[j]=t}
      const DIR=[[1,0],[.9239,.3827],[.7071,.7071],[.3827,.9239],[0,1],[-.3827,.9239],[-.7071,.7071],[-.9239,.3827]];
      const spineD=(sp,x,z)=>{let m=1e9;for(let i=0;i<sp.length-1;i++){const d=segD(x,z,[sp[i][0],sp[i][1],sp[i+1][0],sp[i+1][1]]);if(d<m)m=d}return m};
      // it keeps clear of every road and every place; if the first kind has no room, the next one is tried, then smaller ones
      for(const k of[1,.88,.76,.64])for(let q=0;q<4;q++){const kind=kinds[q],K=GIANTS[kind],R=K.R*k,half=K.half*k;for(let t=0;t<900;t++){const x=Math.round(lerp(X0+260+R,X1-260-R,Rg())),z=Math.round(lerp(Z0+280+R,-180-R,Rg())),u=DIR[(Rg()*8)|0],b1=(Rg()-.5)*110*k,b2=(Rg()-.5)*110*k;
          if(t<500&&!K.likes.includes(BIOMES.indexOf(biome(x,z))))continue;
          const bend=a=>{const l=1-a*a;return l*(b1*(1-a)+b2*(1+a))*.6},sp=half?[-1,-.8,-.6,-.4,-.2,0,.2,.4,.6,.8,1].map(a=>[Math.round(x+u[0]*a*half-u[1]*bend(a)),Math.round(z+u[1]*a*half+u[0]*bend(a))]):[[x,z],[x,z]];
          let ok=true;for(const p of sp)if(Math.abs(p[0])>X1-250-R||p[1]<Z0+270+R||p[1]>-160-R)ok=false;if(!ok)continue;
          for(const s of sites)if(spineD(sp,s.x,s.z)<R+s.r+44){ok=false;break}if(!ok)continue;
          for(const g of segs){const n=Math.max(1,Math.ceil(Math.sqrt((g[2]-g[0])*(g[2]-g[0])+(g[3]-g[1])*(g[3]-g[1]))/30));for(let i=0;i<=n&&ok;i++)if(spineD(sp,lerp(g[0],g[2],i/n),lerp(g[1],g[3],i/n))<R+34)ok=false;if(!ok)break}
          if(!ok)continue;const word=SYL1[(Rg()*SYL1.length)|0],L=GIANT_NAME[kind];return{kind,name:L[(Rg()*L.length)|0].replace('#',word),x,z,k,R,H:K.H*k,spine:sp,half,dir:u,path:[]}}}
      return null})();
    const near=(x,z)=>bk.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||[];
    const roadD=(x,z)=>{let m=1e9;for(const o of near(x,z))if(o.g){const d=segD(x,z,o.g);if(d<m)m=d}return m};
    // the giant's path lies in finer buckets: [x, z, x2, z2, height at one end, height at the other]
    const pk=new Map(),PC=32,near2=(x,z)=>pk.get(key(Math.floor(x/PC),Math.floor(z/PC)));
    const pathD=(x,z)=>{const L=near2(x,z);let m=1e9;if(L)for(const g of L){const d=segD(x,z,g);if(d<m)m=d}return m};
    world.pathDist=pathD;world.roadDist=(x,z)=>Math.min(roadD(x,z),pathD(x,z));
    world.siteAt=(x,z,pad=0)=>{for(const o of near(x,z))if(o.s){const s=o.s,dx=s.x-x,dz=s.z-z;if(dx*dx+dz*dz<(s.r+pad)*(s.r+pad))return s}return null};
    // the land itself: every biome shapes the same rolling base its own way, blended across the edges
    const north=z=>cl(-z/4000,0,1);
    const low=g=>g>0?g+2.2:2.2+g*.34;
    const ridge=(x,z)=>{const r=1-Math.abs(fbm(x/300,z/300,4,seed,4))*2.2;return r>0?r*r:0};
    const peaks=(x,z)=>ss(.0,.24,fbm(x/1000+5.2,z/1000,3,seed,11));
    // frozen lakes in the snow (1 on the ice)
    const lake=(x,z)=>ss(.12,.2,fbm(x/380+2.7,z/380-6.1,2,seed,53));
    // flat-topped mesas in the desert, in three steps
    const mesa=(x,z)=>{const m=fbm(x/360-8.8,z/360+1.9,3,seed,61)+noise(x/38,z/38,seed,62)*.018;return ss(.1,.128,m)*15+ss(.165,.19,m)*13+ss(.24,.262,m)*11};
    const SHAPE=[
      (x,z,g)=>low(g*.9),
      (x,z,g)=>{const p=peaks(x,z);return low(g)+.6+p*(ridge(x,z)*78+8)},
      (x,z)=>{const h=-.35+fbm(x/95,z/95,2,seed,5)*3+noise(x/24,z/24,seed,8)*.7;return h<-1.5?-1.5:h},
      (x,z,g)=>{const q=x+noise(x/120,z/120,seed,64)*40,d=1-Math.abs(noise(q/62,z/150,seed,63))*2.4;return g*.4+3.5+(d>0?d*d:0)*4.6+mesa(x,z)},
      (x,z,g)=>{const p=peaks(x+900,z-700),h=low(g)+.6+p*(ridge(x,z)*104+10),l=lake(x,z)*(1-p);return lerp(h,WATER+.45,l)}];
    function raw(x,z){const t=north(z),W=shares(x,z);const g=fbm(x/700,z/700,4,seed,1)*26+fbm(x/170,z/170,3,seed,2)*5+noise(x/40,z/40,seed,3)*1.1;let h=0;
      const w0=W[0],w1=W[1],w2=W[2],w3=W[3],w4=W[4];if(w0>0)h+=w0*SHAPE[0](x,z,g);if(w1>0)h+=w1*SHAPE[1](x,z,g);if(w2>0)h+=w2*SHAPE[2](x,z,g);if(w3>0)h+=w3*SHAPE[3](x,z,g);if(w4>0)h+=w4*SHAPE[4](x,z,g);
      if(t>.86)h+=ss(.86,1,t)*18*fbm(x/400,z/400,2,seed,6);
      // walls of the map: mountains on every side but the south gate
      const ex=ss(X1-260,X1,Math.abs(x)),en=ss(Z0+260,Z0,z),es=ss(-60,0,z)*(1-ss(20,70,Math.abs(x)));h+=(ex+en)*90+es*40;return h}
    // the gentle line that roads and villages follow
    const smooth=(x,z)=>{const W=shares(x,z),a=W[0]+W[1]+W[4],m=W[2],d=W[3],f=fbm(x/700,z/700,2,seed,1);return a*low(f*20)+m*.55+d*(f*9+4)};
    // ----- the giant: its shape -----
    let gt=0;// where along its middle line the nearest point is, 0..1
    const giantD=(x,z)=>{const S=GT.spine;let m=1e9;for(let i=0;i<S.length-1;i++){const ax=S[i][0],az=S[i][1],dx=S[i+1][0]-ax,dz=S[i+1][1]-az,L=dx*dx+dz*dz||1,t=cl(((x-ax)*dx+(z-az)*dz)/L,0,1),px=ax+dx*t-x,pz=az+dz*t-z,d=px*px+pz*pz;if(d<m){m=d;gt=(i+t)/(S.length-1)}}return Math.sqrt(m)};
    if(GT){GT.lvl=Math.max(smooth(GT.x,GT.z),WATER+1.6);
      // a range has four summits of its own heights, one of them the highest
      if(GT.kind==='range'){const at=[.08,.36,.64,.92],hi=(Rg()*4)|0;GT.tops=at.map((t,i)=>[t,i===hi?1:.74+Rg()*.16]);GT.hi=hi}}
    const foot=(d,a,R,h)=>{const t=cl((R-d)/(R-a),0,1);return h*t*t};
    // how far the giant stands above its level at a point; big: without the small crags (what the path follows)
    function giantH(x,z,big){const k=GT.k,R=GT.R;let d=giantD(x,z);if(d>R)return 0;const t=gt,wob=(noise(x/150,z/150,seed,81)*78+noise(x/52,z/52,seed,82)*20)*k*ss(8,80,d)*ss(R,R*.7,d);d=Math.max(0,d+wob)/k;let h=0,c=0;
      if(GT.kind==='peak'){h=d<14?180:d<135?lerp(180,32,(d-14)/121):foot(d,135,300,32);c=ss(20,50,d)*ss(170,110,d)*13}
      else if(GT.kind==='crater'){if(d<40)h=100-(1-d*d/1600)*2.2;else if(d<78)h=lerp(100,125,(d-40)/38);else if(d<84)h=125;else h=d<168?lerp(125,26,(d-84)/84):foot(d,168,290,26);c=ss(90,110,d)*ss(200,150,d)*8}
      else if(GT.kind==='table'){h=d<185?88+noise(x/46,z/46,seed,83)*3.4*ss(185,150,d):d<222?lerp(88,24,(d-185)/37):foot(d,222,330,24);c=ss(188,200,d)*ss(240,215,d)*7}
      else{let q=.6+noise(t*11,2.5,seed,84)*.06;for(const p of GT.tops){const v=p[1]-Math.abs(t-p[0])*1.7;if(v>q)q=v}const top=185*q;h=d<5?top:d<118?lerp(top,28,(d-5)/113):foot(d,118,235,28);c=ss(12,40,d)*ss(150,95,d)*14}
      if(!big&&c>0){// buttresses and gullies running down the slope, broken up by smaller rocks
        let a,b;if(GT.half){const s=GT.spine,n=s.length-1,i=Math.min(n-1,Math.floor(t*n)),sx=s[i+1][0]-s[i][0],sz=s[i+1][1]-s[i][1],side=(x-s[i][0])*sz-(z-s[i][1])*sx;a=(t*GT.half*2+noise(x/60,z/60,seed,87)*22)/27;b=d/95+(side>0?40:0)}
        else{const dx=x-GT.x,dz=z-GT.z,l=Math.sqrt(dx*dx+dz*dz)||1,q=GT.kind==='table'?7.5:4.6,w=noise(x/60,z/60,seed,87)*.9;a=dx/l*q+w;b=dz/l*q+d/150}
        const n=1-Math.abs(noise(a,b,seed,85))*2.7,m=1-Math.abs(noise(a*2.3+5,b*2.3,seed,89))*2.4;h+=c*(n*.95-.45)+c*(m-.4)*.35+noise(x/8,z/8,seed,86)*c*.3}
      return h*k}
    // the land without the path
    function land(x,z,big){let h=raw(x,z);if(GT){const d=giantD(x,z);if(d<GT.R){const m=ss(GT.R,GT.R*.72,d);h=lerp(h,GT.lvl,m)+giantH(x,z,big)}}return h}
    world.giant=GT;world.giantD=GT?giantD:()=>1e9;
    // a point moved off the giant, for whatever must stand on ordinary ground
    world.clear=(x,z)=>{if(!GT)return[x,z];const d=giantD(x,z);if(d>=GT.R+8)return[x,z];let dx=x-GT.x,dz=z-GT.z,l=Math.sqrt(dx*dx+dz*dz);if(l<1){dx=0;dz=1;l=1}for(let i=0;i<80&&giantD(x,z)<GT.R+8;i++){x+=dx/l*10;z+=dz/l*10}return[x,z]};
    function height(x,z){let h=land(x,z);
      if(GT){const L=near2(x,z);if(L){let sw=0,sy=0,w=0;for(const g of L){const dx=g[2]-g[0],dz=g[3]-g[1],q=dx*dx+dz*dz||1,t=cl(((x-g[0])*dx+(z-g[1])*dz)/q,0,1),px=g[0]+dx*t-x,pz=g[1]+dz*t-z,d=Math.sqrt(px*px+pz*pz),v=ss(9.5,3,d);if(v>0){const v2=v*v*v;sw+=v2;sy+=v2*lerp(g[4],g[5],t);if(v>w)w=v}}if(sw>0)h=lerp(h,sy/sw,w)}
        const T=GT.top;if(T){const dx=x-T.x,dz=z-T.z,d=dx*dx+dz*dz;if(d<256)h=lerp(h,T.y,ss(16,8,Math.sqrt(d)))}}
      const rd=roadD(x,z);if(rd<28){const k=ss(28,4,rd);h=lerp(h,Math.max(smooth(x,z),WATER+.35),k*.88)}
      for(const o of near(x,z))if(o.s){const s=o.s,dx=s.x-x,dz=s.z-z,d=Math.sqrt(dx*dx+dz*dz);if(d<s.r+40){const sh=s.h0??(s.h0=Math.max(raw(s.x,s.z)*.4+smooth(s.x,s.z)*.6,WATER+.6));h=lerp(h,sh,ss(s.r+40,s.r,d))}}
      return h}
    if(GT){// ----- the giant: its path, walked down from the top at a steady grade -----
      const at=(t)=>{const S=GT.spine,q=t*(S.length-1),i=Math.min(S.length-2,Math.floor(q)),f=q-i;return[lerp(S[i][0],S[i+1][0],f),lerp(S[i][1],S[i+1][1],f)]};
      const grade=.27,surf=(x,z)=>land(x,z,true),hand0=Rg()<.5?1:-1;let hand=hand0,u=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]][(Rg()*8)|0],x,z;
      if(GT.kind==='range'){[x,z]=at(GT.tops[GT.hi][0]);const s=Rg()<.5?1:-1;u=[-GT.dir[1]*s,GT.dir[0]*s]}
      else{const r=GT.k*(GT.kind==='crater'?81:GT.kind==='table'?168:0);x=GT.x+u[0]*r;z=GT.z+u[1]*r;
        // on a tableland: as near the edge as is comfortable
        if(GT.kind==='table'){let q=100;while(q<240&&surf(GT.x+u[0]*(q+3)*GT.k,GT.z+u[1]*(q+3)*GT.k)>GT.lvl+81*GT.k)q+=3;q-=15;x=GT.x+u[0]*q*GT.k;z=GT.z+u[1]*q*GT.k}
        if(GT.kind==='crater')for(let i=0,b=-1e9,bx=x,bz=z;i<30;i++){const px=GT.x+u[0]*GT.k*(60+i*1.6),pz=GT.z+u[1]*GT.k*(60+i*1.6),h=surf(px,pz);if(h>b){b=h;bx=px;bz=pz}if(i===29){x=bx;z=bz}}}
      x=Math.round(x);z=Math.round(z);let y=surf(x,z),dx=u[0],dz=u[1],run=0,leg=130+Rg()*150;GT.top={x,z,y};const P=[[x,z,y]];
      for(let i=0;i<900;i++){const e=5,gx=(surf(x+e,z)-surf(x-e,z))/(2*e),gz=(surf(x,z+e)-surf(x,z-e))/(2*e),s=Math.sqrt(gx*gx+gz*gz);const d=giantD(x,z);let ox,oz;
        if(s<grade*1.02||i<4){// gentle ground: straight out from the middle
          let q=i<4?0:d;if(q>2){const[ax,az]=at(gt);ox=(x-ax)/q;oz=(z-az)/q}else{ox=u[0];oz=u[1]}const l=Math.sqrt(ox*ox+oz*oz)||1;ox/=l;oz/=l}
        else{const over=cl((y-surf(x,z))/6,-.5,1),k=cl(grade*(1-over*.6)/s,0,1),f=Math.sqrt(1-k*k);ox=-gz/s*hand*f-gx/s*k;oz=gx/s*hand*f-gz/s*k;run+=4;if(run>leg&&y>GT.lvl+GT.H*.3){hand=-hand;run=0;leg=130+Rg()*150}}
        dx=dx*.45+ox*.55;dz=dz*.45+oz*.55;const l=Math.sqrt(dx*dx+dz*dz)||1;dx/=l;dz/=l;x+=dx*4;z+=dz*4;if(i>3)y=cl(surf(x,z),y-4*.34,y+4*.1);P.push([x,z,y]);if(giantD(x,z)>GT.R*.74)break}
      GT.climb=P.length;GT.foot={x,z,y};
      // on from the foot to the nearest road
      let bx=x,bz=z,bd=1e18;for(const g of segs)for(let i=0;i<=8;i++){const px=lerp(g[0],g[2],i/8),pz=lerp(g[1],g[3],i/8),d=(px-x)*(px-x)+(pz-z)*(pz-z);if(d<bd){bd=d;bx=px;bz=pz}}
      {const D=Math.sqrt(bd),n=Math.max(1,Math.round(D/9)),nx=-(bz-z)/(D||1),nz=(bx-x)/(D||1),x0=x,z0=z;for(let i=1;i<=n;i++){const t=i/n,w=noise(t*D/80,3.7,seed,88)*46*ss(0,.25,t)*ss(1,.75,t);x=lerp(x0,bx,t)+nx*w;z=lerp(z0,bz,t)+nz*w;{const s=world.siteAt(x,z,-3);if(s&&(s.k==='village'||s.k==='town'||s.k==='stronghold'||s.k==='home'))break}P.push([x,z,1e9])}}
      GT.road={x:P[P.length-1][0],z:P[P.length-1][1]};// (a trail that meets a village ends at its edge)
      for(const p of P)if(p[2]===1e9)p[2]=Math.max(height(p[0],p[1]),WATER+.4);
      // even out the trail's bumps, then lay the path into its buckets
      for(let q=0;q<8;q++)for(let i=GT.climb;i<P.length-1;i++)P[i][2]=(P[i-1][2]+P[i][2]*2+P[i+1][2])/4;
      GT.path=P;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],g=[a[0],a[1],b[0],b[1],a[2],b[2]],m=12,i0=Math.floor((Math.min(a[0],b[0])-m)/PC),i1=Math.floor((Math.max(a[0],b[0])+m)/PC),j0=Math.floor((Math.min(a[1],b[1])-m)/PC),j1=Math.floor((Math.max(a[1],b[1])+m)/PC);for(let q=i0;q<=i1;q++)for(let j=j0;j<=j1;j++){const k=key(q,j);let L=pk.get(k);if(!L)pk.set(k,L=[]);L.push(g)}}
      if(GT.kind==='crater')GT.lake={x:GT.x,z:GT.z,r:46*GT.k,y:GT.lvl+(100.6)*GT.k}}
    world.lake=(x,z)=>GT&&giantD(x,z)<GT.R?0:shares(x,z)[4]>.5?lake(x,z)*(1-peaks(x+900,z-700)):0;
    world.raw=raw;world.h=height;world.north=north;
    world.terrAt=(x,z)=>{let b=null,bd=1e18;for(const q of terr){const dx=q.x-x,dz=q.z-z,d=dx*dx+dz*dz;if(d<bd){bd=d;b=q}}return b};
    world.chunkRng=(cx,cz,salt)=>rng(Math.floor(hash(cx,cz,seed,salt|0)*4294967296));
    world.noise=(x,z,salt)=>noise(x,z,seed,salt);
    world.spawn={x:0,z:-60};world.gate=sites[0];world.spire=sites[2];
    // ----- Oda's watermill (new worlds): added last of all, so nothing already standing in a world moves for it.
    // Level ground near Quincemill, off the road, with a lane to it. Far outside the map lie two places of their own: the
    // inside of the mill (x below -4500) and the old Ward on the Long Night (x above 4500), reached only through a door or a memory
    if(ru===2){const Q=world.towns.find(t=>t.warden==='oda'),lvl=(x,z)=>{let a=1e9,b=-1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=height(x+i*30,z+j*30);if(h<a)a=h;if(h>b)b=h}return[a,b]};let best=null,bs=1e9;
      for(let pass=0;pass<3&&!best;pass++)for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){const x=Q.x+i*24,z=Q.z+j*24,d=Math.sqrt((i*i+j*j)*576);if(d<134||d>340)continue;if(pass<2&&biome(x,z)!=='orchard')continue;if(Math.abs(x)>X1-150||z<Z0+150||z>-160)continue;
        let ok=true;for(const o of sites){const e=Math.sqrt((o.x-x)*(o.x-x)+(o.z-z)*(o.z-z));if(e<o.r+(pass?40:52)){ok=false;break}}if(!ok||giantD(x,z)<(GT?GT.R:0)+44)continue;const rd=roadD(x,z);let r2=rd;for(const g of segs){const e=segD(x,z,g);if(e<r2)r2=e}if(r2<40||pathD(x,z)<44)continue;
        const[a,b]=lvl(x,z);if(a<WATER+(pass?.2:.9))continue;const v=(b-a)*6+Math.max(0,r2-60)*.5+Math.abs(d-190)*.25+(terr[world.terrAt(x,z).id].site===Q.id?0:60);if(v<bs){bs=v;best={x,z}}}
      if(!best)best={x:Q.x,z:Q.z+150};const o={id:sites.length,k:'oda',name:'The watermill',x:best.x,z:best.z,r:33,warden:'oda'};sites.push(o);world.oda=o;
      {const r=o.r+40,i0=Math.floor((o.x-r)/CELL),i1=Math.floor((o.x+r)/CELL),j0=Math.floor((o.z-r)/CELL),j1=Math.floor((o.z+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s:o})}
      // the lane: from the front of the yard to the nearest road
      let bx=Q.x,bz=Q.z,bd=1e18;for(const g of segs)for(let i=0;i<=10;i++){const px=lerp(g[0],g[2],i/10),pz=lerp(g[1],g[3],i/10),d=(px-o.x)*(px-o.x)+(pz-o.z)*(pz-o.z);if(d<bd){bd=d;bx=px;bz=pz}}
      const ax=o.x-8,az=o.z+12,D=Math.sqrt((bx-ax)*(bx-ax)+(bz-az)*(bz-az))||1,n=Math.max(2,Math.round(D/12)),lane=[[ax,az]];for(let i=1;i<=n;i++){const t=i/n,w=noise(t*D/60,9.1,seed,93)*26*ss(0,.25,t)*ss(1,.75,t);lane.push([lerp(ax,bx,t)-(bz-az)/D*w,lerp(az,bz,t)+(bx-ax)/D*w])}world.lane=lane;
      const lx0=Math.min(...lane.map(p=>p[0]))-20,lx1=Math.max(...lane.map(p=>p[0]))+20,lz0=Math.min(...lane.map(p=>p[1]))-20,lz1=Math.max(...lane.map(p=>p[1]))+20,laneD=(x,z)=>{if(x<lx0||x>lx1||z<lz0||z>lz1)return 1e9;let m=1e9;for(let i=0;i<lane.length-1;i++){const d=segD(x,z,[lane[i][0],lane[i][1],lane[i+1][0],lane[i+1][1]]);if(d<m)m=d}return m};
      const rd0=world.roadDist,sa0=world.siteAt,h0=world.h,ta0=world.terrAt,sh0=world.shares,bi0=world.biome,wd={k:'far',r:420,x:0,z:0,name:''},far=[1,0,0,0,0],OUT=4500;
      world.roadDist=(x,z)=>{if(x>OUT||x<-OUT)return 0;let d=Math.min(rd0(x,z),laneD(x,z)+1);const dx=x-o.x,dz=z-o.z,q=dx*dx+dz*dz;if(q<1600)d=Math.min(d,Math.max(0,Math.sqrt(dx*dx+(dz-3)*(dz-3))-13+noise(x/5,z/5,seed,12)*2.6));return d};
      world.siteAt=(x,z,p)=>x>OUT||x<-OUT?wd:sa0(x,z,p);world.terrAt=(x,z)=>x>OUT||x<-OUT?terr[0]:ta0(x,z);world.shares=(x,z)=>x>OUT||x<-OUT?far:sh0(x,z);world.biome=(x,z)=>x>OUT||x<-OUT?'orchard':bi0(x,z);
      world.h=(x,z)=>{if(x<-OUT)return 3;if(x>OUT){const dx=x-6200,dz=z+1700,d=Math.sqrt(dx*dx+dz*dz)-330,b=noise(x/14,z/14,seed,9)*.12;if(d<=0)return 3+b*.5;const e=7+noise(x/170,z/170,seed,5)*17+noise(x/60,z/60,seed,6)*5+noise(x/22,z/22,seed,7)*.8;return lerp(3+b,Math.max(1.2,e),ss(0,46,d))}return h0(x,z)}
      // Tam's grove, at the edge of the Whistling Wood: later still, so once more nothing moves for it
      {const Q=world.towns.find(t=>t.warden==='tam');if(Q){let best=null,bs=1e9;for(let pass=0;pass<3&&!best;pass++)for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){const x=Q.x+i*24+8,z=Q.z+j*24+5,d=Math.sqrt((x-Q.x)*(x-Q.x)+(z-Q.z)*(z-Q.z));if(d<130||d>(pass?380:320))continue;if(pass<2&&biome(x,z)!=='pine')continue;if(Math.abs(x)>X1-150||z<Z0+150||z>-160)continue;
          let ok=true;for(const p of sites){const e=Math.sqrt((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z));if(e<p.r+(pass?38:48)){ok=false;break}}if(!ok||giantD(x,z)<(GT?GT.R:0)+44)continue;const r2=world.roadDist(x,z);if(r2<38||pathD(x,z)<44)continue;
          const[a,b]=lvl(x,z);if(a<WATER+(pass?.2:.9))continue;const v=(b-a)*6+Math.max(0,Math.min(r2,200)-70)*.4+Math.abs(d-180)*.25+(terr[ta0(x,z).id].site===Q.id?0:60);if(v<bs){bs=v;best={x,z}}}
        if(!best)best={x:Q.x,z:Q.z-150};const t={id:sites.length,k:'tam',name:'The Whistling Wood',x:best.x,z:best.z,r:28,warden:'tam'};sites.push(t);world.tam=t;
        const r=t.r+40,i0=Math.floor((t.x-r)/CELL),i1=Math.floor((t.x+r)/CELL),j0=Math.floor((t.z-r)/CELL),j1=Math.floor((t.z+r)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s:t})}}}
    // ----- eight more waystones and fourteen of G.P.T.'s camps (0.17), by the roads. Put in after everything else, in old
    // worlds too, so nothing already standing moves and every site keeps its number
    {const RP=rng(seed^0x3c0a57e1),flat=(x,z)=>{let a=1e9,b=-1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=height(x+i*11,z+j*11);if(h<a)a=h;if(h>b)b=h}return[a,b]},
      nm=()=>{for(let k=0;k<60;k++){const n=SYL1[(RP()*SYL1.length)|0]+SYL2[(RP()*SYL2.length)|0];if(!used.has(n)){used.add(n);return n}}return'Nameless'+sites.length},
      put2=(k,r,want,gap,d0,d1,z0,z1)=>{let n=0;for(let t=0;n<want&&t<9000;t++){const ease=t/9000,x=Math.round(lerp(X0+230,X1-230,RP())),z=Math.round(lerp(z0,z1,RP())),g=gap*(1-ease*.55);let ok=true;
          for(const o of sites){const e=Math.sqrt((o.x-x)*(o.x-x)+(o.z-z)*(o.z-z)),same=o.k==='waystone'||o.k==='outpost'||o.k==='home';if(e<o.r+r+22||(same&&e<g)){ok=false;break}}if(!ok)continue;const rd=roadD(x,z);if(rd<d0||rd>d1+ease*160||giantD(x,z)<(GT?GT.R:0)+40||pathD(x,z)<34)continue;
          const[a,b]=flat(x,z);if(a<WATER+.8||b-a>2.6+ease*4)continue;const s={id:sites.length,k,name:(k==='waystone'?'Waystone of ':'')+nm()+(k==='outpost'?' Camp':''),x,z,r};sites.push(s);n++;
          const q=r+40,i0=Math.floor((x-q)/CELL),i1=Math.floor((x+q)/CELL),j0=Math.floor((z-q)/CELL),j1=Math.floor((z+q)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s})}};
      put2('waystone',22,8,700,14,46,-3500,-330);put2('outpost',19,14,430,20,64,-3450,-230)}
    // Nan's landing, in the marsh by Perrin's Landing (0.18): last of all, so nothing already there moves
    if(ru===2){const Q=world.towns.find(t=>t.warden==='nan');if(Q){const flat=(x,z)=>{let a=1e9,b=-1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=height(x+i*15,z+j*15);if(h<a)a=h;if(h>b)b=h}return[a,b]};let best=null,bs=1e9;for(let pass=0;pass<4&&!best;pass++)for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){const x=Q.x+i*31+7,z=Q.z+j*31+4,d=Math.sqrt((x-Q.x)*(x-Q.x)+(z-Q.z)*(z-Q.z));if(d<128||d>(pass?370:310))continue;if(pass<2&&biome(x,z)!=='marsh')continue;if(Math.abs(x)>X1-150||z<Z0+150||z>-160)continue;
          let ok=true;for(const p of sites){const e=Math.sqrt((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z));if(e<p.r+(pass>1?32:44)){ok=false;break}}if(!ok||giantD(x,z)<(GT?GT.R:0)+44)continue;const r2=world.roadDist(x,z);if(r2<(pass>2?20:34)||pathD(x,z)<44)continue;const[a,b]=flat(x,z);if(a<WATER+(pass>1?.05:.4))continue;const v=(b-a)*14+Math.abs(d-170)*.2+(terr[world.terrAt(x,z).id].site===Q.id?0:50);if(v<bs){bs=v;best={x,z}}}
        if(!best)best={x:Q.x,z:Q.z+150};const t={id:sites.length,k:'nan',name:'The ferry landing',x:best.x,z:best.z,r:26,warden:'nan'};sites.push(t);world.nan=t;
        const q=t.r+40,i0=Math.floor((t.x-q)/CELL),i1=Math.floor((t.x+q)/CELL),j0=Math.floor((t.z-q)/CELL),j1=Math.floor((t.z+q)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s:t})}}
    // Hesper's and Ingram's homes (0.20). Both are placed now, before either is built, so that whichever is finished first
    // can't move the other. Places.hidden keeps them off the map until then. Anything new goes after these
    if(ru===2)for(const[wk,bio,name]of[['hesper','desert','The racing yard'],['ingram','snow','The ship in the ice']]){const Q=world.towns.find(t=>t.warden===wk);if(Q){const flat=(x,z)=>{let a=1e9,b=-1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=height(x+i*15,z+j*15);if(h<a)a=h;if(h>b)b=h}return[a,b]};let best=null,bs=1e9;for(let pass=0;pass<4&&!best;pass++)for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){const x=Q.x+i*31+7,z=Q.z+j*31+4,d=Math.sqrt((x-Q.x)*(x-Q.x)+(z-Q.z)*(z-Q.z));if(d<128||d>(pass?370:310))continue;if(pass<2&&biome(x,z)!==bio)continue;if(Math.abs(x)>X1-150||z<Z0+150||z>-160)continue;
          let ok=true;for(const p of sites){const e=Math.sqrt((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z));if(e<p.r+(pass>1?32:44)){ok=false;break}}if(!ok||giantD(x,z)<(GT?GT.R:0)+44)continue;const r2=world.roadDist(x,z);if(r2<(pass>2?20:34)||pathD(x,z)<44)continue;const[a,b]=flat(x,z);if(a<WATER+(pass>1?.05:.4))continue;const v=(b-a)*14+Math.abs(d-170)*.2+(terr[world.terrAt(x,z).id].site===Q.id?0:50);if(v<bs){bs=v;best={x,z}}}
        if(!best)best={x:Q.x,z:Q.z+150};const t={id:sites.length,k:wk,name,x:best.x,z:best.z,r:26,warden:wk,reserved:1};sites.push(t);world[wk]=t;
        const q=t.r+40,i0=Math.floor((t.x-q)/CELL),i1=Math.floor((t.x+q)/CELL),j0=Math.floor((t.z-q)/CELL),j1=Math.floor((t.z+q)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)put(i,j,{s:t})}}
    return world}
  // a short digest of a world: used by tests and to check two computers built the same thing
  function digest(w){let h=2166136261;const mix=v=>{const s=String(v);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}};
    for(const s of w.sites)mix(s.k+s.x+','+s.z+s.name);for(const r of w.roads)mix(r.pts.join(';'));for(const t of w.terr)mix(t.x+','+t.z+t.owner+t.name);
    for(let i=0;i<64;i++)for(let j=0;j<64;j++)mix(w.h(-1900+i*60,-3900+j*60).toFixed(4));return(h>>>0).toString(16)}
  return{make,digest,rng,hash,BIOMES,LANDMARKS,TOWNS,CHUNK:64}})();
