// Northlands world generator checks. Run from the repo folder:  node tests/gen.test.js
// No installs needed. Exits with code 1 if anything fails.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','source','p9a.js'),'utf8');
const NLGen=new Function(src+';return NLGen')();
let fails=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)fails++};

// 1. the same seed always builds the same world; different seeds build different worlds
const seeds=[1,42,12345,3156791485,4294967295];
const digests=seeds.map(s=>NLGen.digest(NLGen.make(s)));
ok(seeds.every((s,i)=>NLGen.digest(NLGen.make(s))===digests[i]),'same seed, same world (5 seeds, built twice each)');
ok(new Set(digests).size===seeds.length,'different seeds, different worlds');
// a fixed fingerprint: if this changes, existing parties' worlds would change. Only update it on purpose.
// (0.17 added eight waystones and fourteen camps after everything else, and changed it on purpose)
ok(digests[3]==='24247897',`world for seed 3156791485 unchanged (got ${digests[3]}, expected 24247897)`);

// where the villages, roads and territories stand has its own fingerprint: 0.10.0 changed the land's biomes but not these
const hash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return(x>>>0).toString(16)};
// the 22 places added in 0.17 always come last
const before17=w=>{const n=w.sites.findIndex(s=>s.k==='outpost');return w.sites.slice(0,n<0?w.sites.length:n-8)};
const lay=w=>hash(JSON.stringify([before17(w).filter(s=>s.k!=='landmark').map(s=>[s.id,s.k,s.x,s.z,s.r,s.name]),w.roads,w.terr.map(t=>[t.id,t.x,t.z,t.name])]));
ok(lay(NLGen.make(3156791485))==='257e306','villages, roads and territories are where they were before the biomes');

// 2. every world is complete and playable
for(const s of seeds){const w=NLGen.make(s),c={};for(const x of w.sites)c[x.k]=(c[x.k]||0)+1;
  const tag=`seed ${s}:`;
  ok(c.spire===1&&w.spire.z<-3500,`${tag} one spire, in the far north`);
  ok(c.village===24&&c.waystone===12&&c.outpost===14&&c.stronghold===4&&c.home===1&&c.gate===1,`${tag} 24 villages, 12 Waystones, 14 camps, 4 strongholds, camp and gate`);
  ok(w.sites.every(x=>x.x>w.X0+100&&x.x<w.X1-100&&x.z>w.Z0+100&&x.z<=w.Z1),`${tag} every site inside the map`);
  ok(new Set(w.sites.filter(x=>x.name).map(x=>x.name)).size===w.sites.filter(x=>x.name).length,`${tag} every named place has its own name`);
  ok(w.terr.length>=60&&w.terr.length<=80,`${tag} ${w.terr.length} territories`);
  ok(w.terrAt(w.spawn.x,w.spawn.z).owner==='party'&&w.terrAt(w.spire.x,w.spire.z).owner==='gpt',`${tag} start is the Wardens' land, the spire is G.P.T.'s`);
  // roads join the camp to every village, Waystone, stronghold and the spire
  const adj=new Map();for(const r of w.roads){(adj.get(r.a)||adj.set(r.a,[]).get(r.a)).push(r.b);(adj.get(r.b)||adj.set(r.b,[]).get(r.b)).push(r.a)}
  const home=w.sites.find(x=>x.k==='home').id,seen=new Set([home]),q=[home];while(q.length){const n=q.shift();for(const m of adj.get(n)||[])if(!seen.has(m)){seen.add(m);q.push(m)}}
  ok(before17(w).filter(x=>['village','waystone','stronghold','spire'].includes(x.k)).every(x=>seen.has(x.id)),`${tag} roads reach every village, Waystone, stronghold and the spire`);
  let bad=0;for(let i=0;i<2000;i++){const h=w.h(-1900+(i*37)%3800,-((i*53)%3990));if(!Number.isFinite(h))bad++}
  ok(bad===0,`${tag} ground height is a real number everywhere`);
  ok(w.h(w.spawn.x,w.spawn.z)>w.WATER+.3,`${tag} the camp is on dry land`)}

// 3. five biomes, about a fifth of the map each, placed sensibly, with two landmarks each
for(const s of seeds){const w=NLGen.make(s),n={},tag=`seed ${s}:`;let c=0,snowZ=0,desZ=0;for(let x=w.X0+20;x<w.X1;x+=40)for(let z=w.Z0+20;z<w.Z1;z+=40){const b=w.biome(x,z);n[b]=(n[b]||0)+1;c++;if(b==='snow')snowZ+=z;if(b==='desert')desZ+=z}
  ok(w.BIOMES.length===5&&w.BIOMES.every(b=>n[b]/c>.18&&n[b]/c<.22),`${tag} each biome covers about a fifth (${w.BIOMES.map(b=>b+' '+(n[b]/c*100).toFixed(1)+'%').join(', ')})`);
  ok(snowZ/n.snow<desZ/n.desert,`${tag} the snow lies further north than the desert`);
  ok(w.biome(w.spawn.x,w.spawn.z)==='orchard',`${tag} the camp is in the orchards`);
  const L=w.sites.filter(q=>q.k==='landmark'),of={};for(const q of L)(of[w.biome(q.x,q.z)]=of[w.biome(q.x,q.z)]||[]).push(q.mark);
  ok(L.length===10&&w.BIOMES.every(b=>of[b]&&of[b].length===2),`${tag} ten landmarks, two in every biome`);
  let bad=0;for(let i=0;i<500;i++){const S=w.shares(-1900+(i*37)%3800,-((i*53)%3990));if(Math.abs(S.reduce((a,b)=>a+b,0)-1)>1e-6)bad++}ok(bad===0,`${tag} biome shares always add up to one`)}

// 4. the giant: one in every world, clear of every road and place, with a path that can be walked to the top
{const kinds={};for(const s of[...seeds,2,3,5,7,8,10,11,12,20,30,40,50]){const w=NLGen.make(s),g=w.giant,tag=`seed ${s}:`;if(!g){ok(false,`${tag} has a giant`);continue}kinds[g.kind]=1;
  let worst=0;for(let i=1;i<g.climb;i++){const a=g.path[i-1],b=g.path[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]);worst=Math.max(worst,Math.abs(w.h(a[0],a[1])-w.h(b[0],b[1]))/l)}
  const clear=w.sites.every(q=>w.giantD(q.x,q.z)>g.R+q.r)&&w.roads.every(r=>r.pts.every(p=>w.giantD(p[0],p[1])>g.R)),end=g.path[g.path.length-1],up=w.h(g.top.x,g.top.z)-w.h(g.foot.x,g.foot.z);
  ok(clear&&worst<.8&&up>45&&g.climb<700,`${tag} ${g.name} (${g.kind}): ${up.toFixed(0)} m up, steepest step of the path ${worst.toFixed(2)}, clear of roads and places`);
  let rd=1e9;for(const r of w.roads)for(let i=1;i<r.pts.length;i++){const[a,b]=[r.pts[i-1],r.pts[i]],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((end[0]-a[0])*dx+(end[1]-a[1])*dz)/(dx*dx+dz*dz)));rd=Math.min(rd,Math.hypot(a[0]+dx*t-end[0],a[1]+dz*t-end[1]))}
  ok(rd<3||w.siteAt(end[0],end[1],12),`${tag} the path starts at a road or a village`)}
 ok(Object.keys(kinds).length===4,'all four kinds of giant turn up')}

// 5. the new rules (worlds founded since 0.12): seven big towns in the right kind of land, one patch of land for every settlement
for(const s of[...seeds,2,3,5,7,8,10]){const w=NLGen.make(s,2),tag=`seed ${s}, new rules:`,k=n=>w.sites.filter(q=>q.k===n);
  ok(w.towns.length===7&&k('village').length===24&&k('stronghold').length===4,`${tag} 7 towns, 24 villages, 4 strongholds`);
  ok(w.towns.every((t,i)=>t.name===NLGen.TOWNS[i][0]&&(!NLGen.TOWNS[i][1]||w.biome(t.x,t.z)===NLGen.TOWNS[i][1])),`${tag} every town has its own name and biome`);
  ok(w.terr.length===37&&w.terr.every(t=>w.terrAt(w.sites[t.site].x,w.sites[t.site].z)===t),`${tag} every settlement stands on its own land`);
  ok(w.towns.every(t=>w.sites.every(q=>q===t||Math.hypot(q.x-t.x,q.z-t.z)>t.r+q.r)),`${tag} nothing else stands inside a town`)}
for(let q=1;q<=40;q++){const w=NLGen.make(q*13+1,2),o=w.oda;let a=1e9,b=-1e9;for(let i=-28;i<=28;i+=7)for(let j=-28;j<=28;j+=7)if(i*i+j*j<900){const h=w.h(o.x+i,o.z+j);a=Math.min(a,h);b=Math.max(b,h)}
  ok(w.biome(o.x,o.z)==='orchard'&&b-a<.6&&a>w.WATER+.3&&w.sites.every(s=>s===o||Math.hypot(s.x-o.x,s.z-o.z)>s.r+o.r),`seed ${q*13+1}: Oda's mill stands on level, dry orchard ground, clear of everything (${(b-a).toFixed(2)}, ${Math.round(Math.hypot(o.x-w.towns[2].x,o.z-w.towns[2].z))} m)`)}
// Hesper's and Ingram's homes (0.20), placed after everything else so nothing older moves
for(let q=1;q<=30;q++){const w=NLGen.make(q*13+1,2),n=w.sites.length,tag=`seed ${q*13+1}:`;for(const[k,b,i]of[['hesper','desert',n-2],['ingram','snow',n-1]]){const o=w[k],T=w.towns.find(t=>t.warden===k);
  ok(o&&w.sites[i]===o&&w.biome(o.x,o.z)===b&&w.h(o.x,o.z)>w.WATER&&w.sites.every(s=>s===o||Math.hypot(s.x-o.x,s.z-o.z)>s.r+o.r)&&Math.hypot(o.x-T.x,o.z-T.z)<420,`${tag} ${k}'s home stands in the ${b}, clear of everything, ${Math.round(Math.hypot(o.x-T.x,o.z-T.z))} m from ${T.name}`)}}
ok(JSON.stringify(NLGen.make(777).sites)===JSON.stringify(NLGen.make(777,1).sites)&&NLGen.make(777).ru===1,'a world with no rules written down is an old one');

// 6. speed: a world builds quickly
const t0=Date.now();NLGen.make(777);const ms=Date.now()-t0;ok(ms<1500,`a world builds in ${ms} ms`);
console.log(fails?`\n${fails} check(s) failed`:'\nAll checks passed');process.exit(fails?1:0);
