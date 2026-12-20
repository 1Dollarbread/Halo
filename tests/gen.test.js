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
ok(digests[3]==='f09c774',`world for seed 3156791485 unchanged (got ${digests[3]}, expected f09c774)`);

// 2. every world is complete and playable
for(const s of seeds){const w=NLGen.make(s),c={};for(const x of w.sites)c[x.k]=(c[x.k]||0)+1;
  const tag=`seed ${s}:`;
  ok(c.spire===1&&w.spire.z<-3500,`${tag} one spire, in the far north`);
  ok(c.village===24&&c.waystone===4&&c.stronghold===4&&c.home===1&&c.gate===1,`${tag} 24 villages, 4 Waystones, 4 strongholds, camp and gate`);
  ok(w.sites.every(x=>x.x>w.X0+100&&x.x<w.X1-100&&x.z>w.Z0+100&&x.z<=w.Z1),`${tag} every site inside the map`);
  ok(new Set(w.sites.filter(x=>x.name).map(x=>x.name)).size===w.sites.filter(x=>x.name).length,`${tag} every named place has its own name`);
  ok(w.terr.length>=60&&w.terr.length<=80,`${tag} ${w.terr.length} territories`);
  ok(w.terrAt(w.spawn.x,w.spawn.z).owner==='party'&&w.terrAt(w.spire.x,w.spire.z).owner==='gpt',`${tag} start is the Wardens' land, the spire is G.P.T.'s`);
  // roads join the camp to every village, Waystone, stronghold and the spire
  const adj=new Map();for(const r of w.roads){(adj.get(r.a)||adj.set(r.a,[]).get(r.a)).push(r.b);(adj.get(r.b)||adj.set(r.b,[]).get(r.b)).push(r.a)}
  const home=w.sites.find(x=>x.k==='home').id,seen=new Set([home]),q=[home];while(q.length){const n=q.shift();for(const m of adj.get(n)||[])if(!seen.has(m)){seen.add(m);q.push(m)}}
  ok(w.sites.filter(x=>['village','waystone','stronghold','spire'].includes(x.k)).every(x=>seen.has(x.id)),`${tag} roads reach every village, Waystone, stronghold and the spire`);
  let bad=0;for(let i=0;i<2000;i++){const h=w.h(-1900+(i*37)%3800,-((i*53)%3990));if(!Number.isFinite(h))bad++}
  ok(bad===0,`${tag} ground height is a real number everywhere`);
  ok(w.h(w.spawn.x,w.spawn.z)>w.WATER+.3,`${tag} the camp is on dry land`)}

// 3. speed: a world builds quickly
const t0=Date.now();NLGen.make(777);const ms=Date.now()-t0;ok(ms<500,`a world builds in ${ms} ms`);
console.log(fails?`\n${fails} check(s) failed`:'\nAll checks passed');process.exit(fails?1:0);
