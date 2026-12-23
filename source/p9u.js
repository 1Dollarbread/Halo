
/* ===================== dressing the biomes =====================
   What each biome's ground, trees, small finds and villages look like. Where a tree stands is worked out from the
   world seed alone (treeSpots), so the far view (p9v) plants its distant forests in the very same places. */
const BIO_NAME={orchard:'Orchards',pine:'Pine woods',marsh:'Marsh',desert:'Desert',snow:'Snowfields'};
const BIO={
  orchard:{ground:['#a39045','#b8913f','#8f9549'],rock:'#7a7266',stone:'#a2988a',tent:'#d8d2c4',dens:15,open:.3,
    trees:[['apple_a',2],['apple_b',2],['apple_c',2],['oak',3],['birch',2]],
    small:[['flowers_a',5,.9,1.4],['flowers_b',4,.9,1.4],['boulder_b',.5,.4,.9],['mushrooms',.6,.9,1.3],['haybale',.22,1,1.1],['pumpkins',.2,.9,1.2],['wheat',1.2,1,1.2,'wheat']]},
  pine:{ground:['#5a6638','#6d6238','#4c5a34'],rock:'#6f6d66',stone:'#7f8672',tent:'#b7b39a',dens:27,open:.62,
    trees:[['fir_a',5],['fir_b',4],['fir_c',2],['fir_s',2]],
    small:[['fern',9,.8,1.4],['toadstools',1.3,.8,1.3],['mushrooms',1.6,.8,1.3],['mosslog',.7,.8,1.2],['stumpm',.8,.8,1.2],['boulder_a',.9,.5,1.5],['boulder_b',.9,.5,1.4],['fir_s',1.5,.5,.8]]},
  marsh:{ground:['#5d6a40','#4c5839','#6b6d42'],rock:'#66675a',stone:'#7c8069',tent:'#a8a588',dens:10,open:.45,
    trees:[['willow',3],['cypress_a',3],['cypress_b',3],['deadtree',2]],
    small:[['reeds',13,.8,1.3,'shore'],['lilies',7,.9,1.5,'water'],['reeds',4,.7,1.1],['mosslog',.4,.8,1.1],['boulder_b',.4,.4,.8],['punt',.12,1,1,'shore'],['mushrooms',.8,.9,1.2]]},
  desert:{ground:['#d09a62','#c48a55','#dcae76'],rock:'#b56a42',stone:'#cf9468',tent:'#e0c090',dens:6,open:.4,
    trees:[['saguaro_a',3],['saguaro_b',3],['saguaro_c',2],['palm_b',.6],['hoodoo_a',.5],['hoodoo_b',.6]],
    small:[['scrub',7,.7,1.4],['barrelcactus',1.3,.7,1.3],['redrock',1.5,.4,1.3],['tumble',.8,.7,1.1],['bones',.2,.9,1.1]]},
  snow:{ground:['#cfd9e2','#bfccd9','#d8e0e8'],rock:'#717886',stone:'#aebccb',tent:'#a58f76',dens:13,open:.4,
    trees:[['snowfir_a',5],['snowfir_b',5],['snowfir_s',2]],
    small:[['snowrock',1.4,.5,1.4],['drift',3,.7,1.6],['snowtwig',2.4,.8,1.3],['iceshards',.6,.6,1.2],['iceshards',1.6,.5,1,'ice'],['snowfir_s',.8,.6,.9],['snowman',.02,1,1]]}};
const BIO_C={};
function bioColors(){const c=h=>new THREE.Color(h);for(const k in BIO)BIO_C[k]={g:BIO[k].ground.map(c),rock:c(BIO[k].rock)};
  Object.assign(BIO_C,{road:c('#8a7556'),roadD:c('#c49a68'),roadS:c('#b9bcbe'),mud:c('#4a4434'),ash:c('#625d57'),snowC:c('#d9e1ea'),ice:c('#9fc3d6'),iceD:c('#7fa9c2'),strata:['#b8623b','#cd8252','#a9542f','#d49763','#bb6a42'].map(c)})}
const _gc=new THREE.Color(),_g2=new THREE.Color();
// the colour of the ground at a point: the biomes there, mixed by their shares; then rock, road, shore, ice and G.P.T.'s ash
function groundColor(W,x,z,h,ny,gpt,rd){const gi=Giant.on(W,x,z);const S=W.shares(x,z),B=W.BIOMES,nz=W.noise(x*.06,z*.06,31),n2=W.noise(x*.017,z*.017,33);let r=0,g=0,b=0;const steep=clamp((.86-ny)*5,0,1);
  for(let i=0;i<5;i++){const w=S[i];if(w<=0)continue;const C=BIO_C[B[i]];_g2.copy(C.g[0]).lerp(C.g[1],clamp(nz*1.6+.5,0,1)).lerp(C.g[2],clamp(n2*2.2,0,.7));
    if(i===3&&steep>0){const st=BIO_C.strata;_g2.lerp(st[((Math.floor(h/3.4+n2*.5)%5)+5)%5],steep)}else if(steep>0)_g2.lerp(C.rock,i===4?steep*.85:steep);
    if(i===1&&h>34&&!gi)_g2.lerp(BIO_C.snowC,clamp((h-34)/22,0,.85)*(1-steep*.6));r+=_g2.r*w;g+=_g2.g*w;b+=_g2.b*w}
  _gc.setRGB(r,g,b);if(gi)Giant.shade(W,x,z,h,ny,W.biome(x,z),_gc);const ice=S[4]>.5?W.lake(x,z):0;if(ice>.93&&rd>6)_gc.copy(BIO_C.ice).lerp(BIO_C.iceD,clamp(nz*1.8+.4,0,1));
  if(rd<3.2)_gc.lerp(S[3]>.5?BIO_C.roadD:S[4]>.5?BIO_C.roadS:BIO_C.road,clamp((3.2-rd)/1.4,0,1)*.9);if(h<W.WATER+.15)_gc.lerp(BIO_C.mud,.7);if(gpt)_gc.lerp(BIO_C.ash,gpt);return _gc}

// ---------- forests ----------
const pickW=(L,r)=>{let s=0;for(const q of L)s+=q[1];r*=s;for(const q of L){r-=q[1];if(r<=0)return q[0]}return L[0][0]};
const spotCache=new Map();
// the trees of one 64 m square: [{x,z,h,n: model,s: size,ry,b: biome}]
function treeSpots(W,i,j){const key=W.ru+':'+W.seed+':'+i+','+j,hit=spotCache.get(key);if(hit)return hit;const CH=NL.CH,x0=i*CH,z0=j*CH,R=W.chunkRng(i,j,1),out=[],b0=W.biome(x0+CH/2,z0+CH/2),q=BIO[b0],patch=W.noise((x0+CH/2)*.006,(z0+CH/2)*.006,41);
  const target=Math.round(q.dens*clamp(q.open+.25+patch*2.4,.08,1.5));let tries=0;
  while(out.length<target&&tries<target*4){tries++;const x=x0+R()*CH,z=z0+R()*CH,a=R(),s=.85+R()*.45,ry=R()*TAU;if(x<W.X0+70||x>W.X1-70||z>-24)continue;if(W.roadDist(x,z)<5.5||W.siteAt(x,z,5))continue;const b=W.biome(x,z);if(b!==b0&&R()>BIO[b].dens/q.dens)continue;
    const h=W.h(x,z);if(h<W.WATER+(b==='marsh'?-.35:.3))continue;if(b==='snow'&&W.lake(x,z)>.8)continue;if(Giant.bare(W,x,z,h))continue;if(Math.abs(W.h(x+1.6,z)-h)+Math.abs(W.h(x,z+1.6)-h)>2.6)continue;
    let n=pickW(BIO[b].trees,a);if(n[0]==='h'||n==='palm_b'||n[0]==='o'||n[0]==='a'){let near=false;for(const o of out)if((o.x-x)**2+(o.z-z)**2<(n[0]==='h'?64:16)){near=true;break}if(near)continue}out.push({x,z,h,n,s,ry,b})}
  if(spotCache.size>900)spotCache.delete(spotCache.keys().next().value);spotCache.set(key,out);return out}
const LEAF_MIX=[null,{leafG:'leafB',leafB:'leafA'},{leafG:'leafA',leafA:'leafC'},{leafA:'leafG'},{leafG:'leafC',leafB:'leafC'}];
function mixTint(m){if(!m)return null;const t={};for(const k in m)t[k]=MDL.pal[m[k]];return t}
const FINE=/^(flowers|fern|toadstools|mushrooms|reeds|lilies|wheat|scrub|tumble|bones|barrel|snowtwig|iceshards)/;
function nlFlora(c,W){const CH=NL.CH;
  for(const t of treeSpots(W,c.i,c.j)){const TR=W.chunkRng(Math.round(t.x*8),Math.round(t.z*8),3);
    if(Burn.felled(t.x,t.z)&&t.b!=='desert'){stump(t.x,t.z,t.s,TR);continue}
    if(t.n==='oak')oak(t.x,t.z,t.s,TR);else if(t.n==='birch')birch(t.x,t.z,t.s,TR);
    else if(!MDL.ready){t.b==='desert'?rock(t.x,t.z,t.s*.8,TR):t.b==='marsh'?birch(t.x,t.z,t.s,TR):t.b==='orchard'?oak(t.x,t.z,t.s*.8,TR):pine(t.x,t.z,t.s*1.1,TR)}
    else MDL.put(t.n,t.x,t.z,t.ry,t.s,{k:.88+TR()*.22,seed:(TR()*1e4)|0,tint:t.n[0]==='a'?mixTint(LEAF_MIX[(TR()*5)|0]):null})}
  // small finds: flowers, ferns, reeds, bones...
  if(!MDL.ready)return;const R=W.chunkRng(c.i,c.j,2),b0=W.biome(c.x0+CH/2,c.z0+CH/2);
  for(const[n,many,lo,hi,where]of BIO[b0].small){MDL.fine=FINE.test(n);let m=Math.floor(many)+(R()<many%1?1:0);for(let k=0,t=0;k<m&&t<m*4;t++){const x=c.x0+R()*CH,z=c.z0+R()*CH,s=lo+R()*(hi-lo),ry=R()*TAU;if(W.roadDist(x,z)<3.4||W.siteAt(x,z,2)||W.biome(x,z)!==b0)continue;const h=W.h(x,z);if(b0==='pine'&&h>44&&n[0]!=='b'&&!Giant.on(W,x,z))continue;if(Giant.on(W,x,z)&&(Giant.bare(W,x,z,h)||Math.abs(W.h(x+1.5,z)-h)+Math.abs(W.h(x,z+1.5)-h)>1.6))continue;
      if(where==='water'){if(h>W.WATER-.25)continue;MDL.put(n,x,z,ry,s,{y:W.WATER+.03,seed:t});k++;continue}
      if(where==='shore'?(h<W.WATER-.7||h>W.WATER+.45):where==='ice'?W.lake(x,z)<.9:h<W.WATER+.2||(b0==='snow'&&W.lake(x,z)>.8))continue;
      if(where==='wheat'){for(let a=0;a<9;a++)MDL.put(n,x+(a%3-1)*1.35,z+(((a/3)|0)-1)*1.35,ry+a,s,{seed:a});k++;continue}
      const lean=/boulder|redrock|snowrock|drift|mosslog/.test(n)?0:(R()-.5)*.1;MDL.put(n,x,z,ry,s,{rx:lean,y:n==='punt'?W.WATER-.05:undefined,k:.92+R()*.16,seed:t});k++}}
  MDL.fine=false;Giant.props(c,W);
  // the smallest things cast no shadow and are only drawn near by (NL.update): from further off nobody could tell
  c.fine=[FINE_W.build(M.flat,false),FINE_F.build(M.leaf,false)].filter(Boolean);c.meshes.push(...c.fine);
  // now and then a cairn beside the road
  if(R()<.12)for(let t=0;t<30;t++){const x=c.x0+R()*CH,z=c.z0+R()*CH,rd=W.roadDist(x,z);if(rd<3.2||rd>5||W.siteAt(x,z,4)||W.h(x,z)<W.WATER+.3)continue;MDL.put('cairn',x,z,R()*TAU,.9+R()*.3,{tint:b0==='desert'?{stone:MDL.pal.sandst,stoneL:MDL.pal.sandstL,stoneD:MDL.pal.sandstD}:null});break}
  for(const s of nlSigns(W))if(s.x>=c.x0&&s.x<c.x0+CH&&s.z>=c.z0&&s.z<c.z0+CH)MDL.put('signpost',s.x,s.z,s.ry,1)}

// ---------- signposts: one on a road out of every village, naming where its roads lead ----------
const COMPASS=['North','North-east','East','South-east','South','South-west','West','North-west'];
function nlSigns(W){if(W._signs)return W._signs;const L=[];for(const s of W.sites){if(s.k!=='village'&&s.k!=='town'&&s.k!=='home')continue;const mine=W.roads.filter(r=>r.a===s.id||r.b===s.id);if(!mine.length)continue;const r=mine[0],pts=r.a===s.id?r.pts:r.pts.slice().reverse();
    // a point on the road just outside the village, then a step to the side
    const want=s.r+6,a=pts[0],b=pts[1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,d=Math.min(want,l*.8),x=a[0]+ux*d-uz*3.6,z=a[1]+uz*d+ux*3.6;if(W.h(x,z)<W.WATER+.2)continue;
    const to=mine.map(q=>W.sites[q.a===s.id?q.b:q.a]).filter(q=>q.name).map(q=>({q,d:Math.hypot(q.x-s.x,q.z-s.z)})).sort((p,q)=>p.d-q.d).slice(0,4).map(({q,d})=>`${COMPASS[(Math.round(Math.atan2(q.x-s.x,-(q.z-s.z))/(TAU/8))+8)%8]}: ${q.name}, ${Math.round(d/10)*10} m`);
    L.push({x,z,ry:Math.atan2(ux,uz),s,txt:to.join(' \u00b7 ')})}const gs=Giant.sign(W);if(gs)L.push(gs);return W._signs=L}
function signPrompt(K){const W=NL.W;if(!W||!MDL.ready)return null;for(const s of nlSigns(W))if(Math.abs(s.x-P.x)<2.4&&Math.abs(s.z-P.z)<2.4)return{t:`<kbd>${K}</kbd>Read the signpost`,fn:()=>{showBanner(s.s.name,s.txt,5200,'#e8d9b0');Snd.tick?.()}};return null}

// ---------- villages ----------
// where a village's houses stand and what they are like; the far view uses it too. Keep the order of the draws: saves name houses by number
function villagePlan(s,W,R=W.chunkRng(s.x,s.z,s.id+9)){const n=3+Math.floor(R()*4),roofs=['thatch','slate','shingle','tile'],b=W.biome(s.x,s.z),L=[],turn=Math.floor(W.noise(s.x*.13,s.z*.13,45)*30+90);
  for(let i=0;i<n;i++){const a=i/n*TAU+R()*.4,r=11+R()*9,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;
    L.push({x,z,ry:face(x,z,s.x,s.z),n:b==='orchard'?null:`${b}_h${1+(turn+i)%3}`,o:{seed:s.id*97+i*13,w:5+R()*1.4,d:4.2+R()*.8,two:R()<.25,roof:roofs[Math.floor(R()*4)],wf:[1.4],chim:R()<.5?1:-1,fl:R()<.6}})}return{b,L}}
// one biome house: the model, its walls to bump into, its smoke
function biomeHouse(h,smoke){const P=MDL.parts[h.n],m=P.m,y=H(h.x,h.z);MDL.put(h.n,h.x,h.z,h.ry,1,{k:.94+hash3(h.x|0,h.z|0,3,5)*.12,seed:h.o.seed,obs:false});addBox(h.x,h.z,m.hw,m.hd,h.ry,y+m.eave+m.rise);
  if(smoke)for(const p of P.pts.smoke||[]){const w=MDL.at(P,p,MDL.mx(h.x,y,h.z,h.ry));W_.chimneys.push({x:w.x,y:w.y,z:w.z,rate:smoke})}}
const VILLAGE_BITS={orchard:[['haybale',3,.7],['pumpkins',2],['beehive',2,.5],['wheat',5],['apple_a',2],['flowers_a',4],['flowers_b',3]],pine:[['woodstack',2,1.1],['chopblock',1,.6],['lanternpost',2],['stumpm',2],['toadstools',2],['fern',5],['fir_b',2]],
  marsh:[['netrack',2,1.2],['punt',2,.9],['boardwalk',2],['reeds',9],['mosslog',1],['mushrooms',2]],desert:[['stall',2,1.4],['potset',3],['rug',2],['palm_a',3],['palm_b',3],['barrelcactus',2],['scrub',4]],snow:[['bonfire',1],['sled',2,.9],['fishrack',2,1.3],['snowman',.6],['drift',5],['snowtwig',3],['snowfir_b',2]]};
function villageBits(s,W,plan,st){const R=W.chunkRng(s.x,s.z,s.id+409),all=[],T=(x,z,m)=>{for(const h of plan.L)if((h.x-x)**2+(h.z-z)**2<34)return false;for(const q of all)if((q[0]-x)**2+(q[1]-z)**2<m*m)return false;return W.roadDist(x,z)>2.6&&Math.hypot(x-s.x+3.2,z-s.z+2.6)>3&&Math.hypot(x-s.x-3,z-s.z-2)>1.6};
  const put=(n,ob)=>{for(let t=0;t<24;t++){const a=R()*TAU,r=5.5+R()*22,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(!T(x,z,2.6))continue;all.push([x,z]);const P=MDL.put(n,x,z,/stall|netrack|fishrack|rug/.test(n)?face(x,z,s.x,s.z)+(R()-.5)*.5:R()*TAU,/palm|fir|apple/.test(n)?.9+R()*.3:1,{seed:t});if(ob)addObs(x,z,ob);if(n==='bonfire')W_.flames.push(new THREE.Vector3(x,H(x,z)+.7,z));return P}};
  if(plan.b==='orchard'&&st!=='ash')for(let t=0;t<20;t++){const a=R()*TAU,x=s.x+Math.sin(a)*27,z=s.z+Math.cos(a)*27,ry=face(x,z,s.x,s.z);let ok=W.roadDist(x,z)>6;for(const h of plan.L)if((h.x-x)**2+(h.z-z)**2<95)ok=false;if(!ok)continue;const m=MDL.parts.barn.m;MDL.put('barn',x,z,ry,1);addBox(x,z,m.hw,m.hd,ry,H(x,z)+5.5);all.push([x,z]);break}
  for(const[n,k,ob]of VILLAGE_BITS[plan.b]){if(st==='ash'&&!/reeds|scrub|drift|fern|palm|fir/.test(n))continue;const m=Math.floor(k)+(R()<k%1?1:0);for(let i=0;i<m;i++)put(n,ob)}}

// ---------- the ten landmarks ----------
const markYaw=s=>s._ry??(s._ry=(()=>{const W=NL.W;let b=null,bd=1e18;for(const r of W.roads)for(let i=0;i<r.pts.length-1;i++)for(let k=0;k<=4;k++){const x=lerp(r.pts[i][0],r.pts[i+1][0],k/4),z=lerp(r.pts[i][1],r.pts[i+1][1],k/4),d=(x-s.x)**2+(z-s.z)**2;if(d<bd){bd=d;b=[x,z]}}return b?face(s.x,s.z,b[0],b[1])+(/ship|leviathan|hollowlog/.test(s.mark)?1.1:0):0})());
const markY=s=>H(s.x,s.z)-(s.mark==='leviathan'?.5:.1);
function landmark(s,c){const n='lm_'+s.mark;if(!MDL.ready)return;const ry=markYaw(s),y=markY(s),P=MDL.put(n,s.x,s.z,ry,1,{y,obs:false}),co=Math.cos(ry),si=Math.sin(ry);for(const[bx,bz,r]of P.m.block||[])addObs(s.x+bx*co+bz*si,s.z-bx*si+bz*co,r);
  if(P.m.hub){const h=MDL.at(P,P.m.hub,MDL.mx(s.x,y,s.z,ry)),g=MDL.mesh('lm_sails');g.position.copy(h);g.rotation.order='YXZ';g.rotation.y=ry;scene.add(g);c.spin.push(g);
    c.meshes.push({geometry:{dispose(){g.traverse(o=>o.geometry&&o.geometry.dispose())}},isGroup:true,g})}}
const Marks={t:0,
  seen(){return Array.isArray(save.nl.seen)?save.nl.seen:(save.nl.seen=[])},
  update(){const now=performance.now();if(now-this.t<600)return;this.t=now;const W=NL.W,L=this.seen();for(const s of W.sites)if(s.k==='landmark'&&!L.includes(s.mark)&&Math.hypot(s.x-P.x,s.z-P.z)<34){L.push(s.mark);persist();const xp=Math.round(250*(1+W.north(s.z)));
      showBanner(s.name,`Landmark found (${L.length} of ${NLGen.LANDMARKS.length}) \u00b7 +${xp} XP`,4600,'#ffd27a');gainXP(xp,P.x,P.y+2.6,P.z);Snd.chord?.();Party.note(`found ${s.name}`);News.send(`found ${s.name}`,0)}}};
