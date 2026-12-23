
/* ===================== the big towns =====================
   Worlds played by "land you claim" have seven of them: Fairwater and Stonecross near the camp, still fighting back, and
   the towns where the five great Wardens were last seen. Each is about 150 m across: a wall with a gate wherever a road
   comes in, two dozen houses in the style of its biome, streets, and a market round the well in the middle.
   Everything stands where the world seed says (townPlan), and is built square by square like the rest of the land.
   Freeing one is a longer fight than a village: the gate, the streets, the market, then a captain in the square
   (Missions.siege). A free town has a shop, townsfolk, and is a place to travel to and to wake in. */
const TOWN_R=66,TOWN_WALL={orchard:{k:'stone',c:['#8b8274','#7c7367','#958b7c'],t:'#a2988a',roof:'#7d3f33'},pine:{k:'log',c:['#6d5036','#5d4530','#7a5a3c'],t:'#4a3a2c',roof:'#4d5a3c'},marsh:{k:'log',c:['#6f6a52','#5f5c46','#7d7759'],t:'#57523f',roof:'#8a7c50'},
  desert:{k:'clay',c:['#cf9a68','#c48c5a','#d8a878'],t:'#b9794c',roof:'#dba878'},snow:{k:'stone',c:['#8d95a3','#7d8593','#9aa3b1'],t:'#e2e9f0',roof:'#54443a'}};
// where everything in a town stands: gates (as angles), houses (L, the same shape as a village's), wall pieces and the odds and ends
function townPlan(s,W){if(!W._tp)W._tp=new Map();const hit=W._tp.get(s.id);if(hit)return hit;const R=W.chunkRng(s.x,s.z,s.id+31),b=W.biome(s.x,s.z),gates=[];
  for(const r of W.roads){if(r.a!==s.id&&r.b!==s.id)continue;const p=r.a===s.id?r.pts:r.pts.slice().reverse();
    for(let i=0;i<p.length-1;i++){const dx=p[i+1][0]-p[i][0],dz=p[i+1][1]-p[i][1],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)));let done=false;for(let k=0;k<=n;k++){const x=p[i][0]+dx*k/n-s.x,z=p[i][1]+dz*k/n-s.z;if(x*x+z*z>=TOWN_R*TOWN_R){const a=Math.atan2(x,z);if(!gates.some(g=>Math.abs(angD(g,a))<.24))gates.push(a);done=true;break}}if(done)break}}
  // never fewer than two ways in
  if(!gates.length)gates.push(0);if(gates.length===1)gates.push(gates[0]+Math.PI*(.8+R()*.4));
  const L=[],roofs=['thatch','slate','shingle','tile'],turn=Math.floor(R()*3),road=(x,z)=>{let m=W.roadDist(x,z);for(const g of gates){const u=(x-s.x)*Math.sin(g)+(z-s.z)*Math.cos(g),v=(x-s.x)*Math.cos(g)-(z-s.z)*Math.sin(g);if(u>0)m=Math.min(m,Math.abs(v))}return m};
  for(const[r0,n]of[[26,10],[41,15],[55,17]]){const off=R()*TAU;for(let i=0;i<n;i++){const a=off+i/n*TAU+(R()-.5)*.08,r=r0+(R()-.5)*2.4,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,o={seed:s.id*97+L.length*13+r0,w:5.4+R()*1.6,d:4.4+R()*.8,two:R()<(r0<30?.75:.4),roof:roofs[Math.floor(R()*4)],wf:[1.4],chim:R()<.5?1:-1,fl:R()<.7},v=R();
      if(road(x,z)<7||L.some(h=>(h.x-x)**2+(h.z-z)**2<92)||v<.08)continue;L.push({x,z,ry:face(x,z,s.x,s.z)+(R()-.5)*.16,n:b==='orchard'?null:`${b}_h${1+(turn+L.length)%3}`,o})}}
  // the wall, a piece every five metres, with a gap at each gate
  const wall=[],N=Math.round(TAU*TOWN_R/5);for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;if(gates.some(g=>Math.abs(angD(g,a))<.075))continue;wall.push({x:s.x+Math.sin(a)*TOWN_R,z:s.z+Math.cos(a)*TOWN_R,a,l:TAU*TOWN_R/N+.12,i})}
  // odds and ends: [model or kind, x, z, turn, how wide it stands]
  const bits=[],free=(x,z,m)=>road(x,z)>2.6&&!L.some(h=>(h.x-x)**2+(h.z-z)**2<36)&&!bits.some(q=>(q[1]-x)**2+(q[2]-z)**2<m*m)&&Math.hypot(x-s.x+3.2,z-s.z+2.6)>3;
  for(let i=0;i<6;i++){const a=i/6*TAU+.5;const x=s.x+Math.sin(a)*13,z=s.z+Math.cos(a)*13;if(free(x,z,5))bits.push(['stall',x,z,face(x,z,s.x,s.z),1.4])}
  for(let i=0;i<4;i++){const a=i/4*TAU+.1,x=s.x+Math.sin(a)*8,z=s.z+Math.cos(a)*8;if(free(x,z,2))bits.push(['lamp',x,z,a+Math.PI,0])}
  const many=[...VILLAGE_BITS[b].filter(q=>!/bonfire|punt|boardwalk|stall/.test(q[0])).map(q=>[q[0],q[1]*3,q[2]]),['crates',9,.8],['barrels',10,.7],['lamp',7,0],['cart',2,1.3]];
  for(const[n,k,ob]of many)for(let i=0,t=0;i<k&&t<k*8;t++){const a=R()*TAU,r=9+R()*51,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,ry=R()*TAU;if(!free(x,z,2.6))continue;bits.push([n,x,z,ry,ob||0]);i++}
  const shop=bits.find(q=>q[0]==='stall')||['stall',s.x+11,s.z+3,0,1.4],plan={b,L,gates,wall,bits,shop:{x:shop[1],z:shop[2]}};W._tp.set(s.id,plan);return plan}

// the parts of any town that fall in one square of land
function townDress(W,c){const CH=NL.CH;for(const s of W.towns){if(s.x<c.x0-80||s.x>c.x0+CH+80||s.z<c.z0-80||s.z>c.z0+CH+80)continue;const P0=townPlan(s,W),st=TOWN_WALL[P0.b],inC=(x,z)=>x>=c.x0&&x<c.x0+CH&&z>=c.z0&&z<c.z0+CH,ours=W.terrAt(s.x,s.z).owner==='party',R=W.chunkRng(c.i,c.j,s.id+77);let any=false;
    const own=P0.b!=='orchard'&&MDL.ready;P0.L.forEach((h,i)=>{if(!inC(h.x,h.z))return;any=true;h.o.smoke=i%3?0:.4;if(own)biomeHouse(h,h.o.smoke);else cottage(`tw${s.id}_${i}`,h.x,h.z,h.ry,h.o)});
    for(const w of P0.wall)if(inC(w.x,w.z)){any=true;townWall(st,w,R)}
    for(const g of P0.gates){const x=s.x+Math.sin(g)*TOWN_R,z=s.z+Math.cos(g)*TOWN_R;if(inC(x,z)){any=true;townGate(st,x,z,g,ours)}}
    for(const[n,x,z,ry,ob]of P0.bits)if(inC(x,z)){any=true;if(n==='lamp'){lampPost(x,z,ry);continue}
        if(n==='crates'||n==='barrels'||n==='cart'){const K=kit(BW,x,z,ry),q=(x*7+z*3|0)>>>0;if(n==='crates'){crate(K,0,0,.2,.9,0,q);crate(K,.95,.2,.5,.7,0,q+1);if(q%2)crate(K,.1,.05,.6,.6,.9,q+2)}else if(n==='barrels'){barrel(K,0,0,1,q);barrel(K,.8,.25,.9,q+1);if(q%3)barrel(K,.3,.8,.85,q+2)}else cart(K,0,0,.3,q);K.circ(.3,.2,n==='cart'?1.5:.8);continue}
        if(MDL.ready){MDL.put(n,x,z,ry,1,{seed:x*3|0,obs:false});if(ob)addObs(x,z,ob)}}
    if(inC(s.x,s.z)){any=true;// the square: paving, the well, a notice board, banners
      const K=kit(BW,s.x,s.z,0);for(let r=3;r<17;r+=1.5){const n=Math.round(TAU*r/1.6);for(let i=0;i<n;i++){if((i*7+(r*10|0))%9===0)continue;const a=(i+(r*2%2)*.5)/n*TAU,px=Math.sin(a)*r,pz=Math.cos(a)*r;K.add(box(1.42,.12,1.3),st.k==='clay'?st.c[i%3]:st.k==='log'?['#7a5a3c','#6d5036','#866544'][i%3]:st.c[i%3],{p:[px,H(s.x+px,s.z+pz)-H(s.x,s.z)-.01,pz],r:[0,a,0],v:.1,seed:i+r*7|0})}}
      if(own)MDL.put(P0.b+'_well',s.x,s.z,face(s.x,s.z,s.x-3,s.z-3)+Math.PI/2);else{K.add(cyl(1.1,1.2,.85,12),PAL.stone,{p:[0,.42,0],j:.04});K.add(cyl(.95,.95,.1,12),'#2d3a40',{p:[0,.82,0]});for(const q of[-1,1])K.add(cyl(.08,.09,2.6,6),PAL.timber,{p:[q*1.05,1.3,0]});K.add(cone(1.6,.9,4),'#7d3f33',{p:[0,2.9,0],r:[0,Math.PI/4,0]});K.circ(0,0,1.3)}
      for(let i=0;i<4;i++){const a=i*TAU/4+.78;townBanner(s.x+Math.sin(a)*17.5,s.z+Math.cos(a)*17.5,a+Math.PI,ours)}
      const B=kit(BW,s.x+6.5,s.z-6.5,-.7);for(const q of[-1,1])B.add(cyl(.06,.07,2.2,6),PAL.timber,{p:[q*.95,1.1,0]});B.add(box(2.1,1.2,.08),'#6b4a30',{p:[0,1.45,0]});for(let i=0;i<6;i++)B.add(box(.36,.44,.01),i%2?'#e8dfc6':'#d9cca8',{p:[-.78+i*.31,1.45+(i%2?.16:-.14),.05],r:[0,0,(i-2)*.06]});B.circ(0,0,.9)}
    if(any)c.bst.set(s.id,Burn.sig(s))}}
function townWall(st,w,R){const K=kit(BW,w.x,w.z,w.a),l=w.l,h=4.1,q=w.i;// a wall follows the ground, so each piece reaches well below it
  if(st.k==='log'){for(let i=0;i<7;i++){const u=-l/2+(i+.5)*l/7,y=h+.25*((q*7+i*5)%4)/3;K.add(cyl(.33,.36,y+1.2,6),st.c[(q+i)%3],{p:[u,y/2-.6,0],v:.08});K.add(cone(.33,.6,6),st.c[(q+i+1)%3],{p:[u,y+.3,0]})}K.add(box(l,.22,.2),st.t,{p:[0,2.9,-.42]});K.add(box(l,.22,.2),st.t,{p:[0,1.1,-.42]})}
  else if(st.k==='clay'){K.add(box(l,h+1,1.05),st.c[q%3],{p:[0,h/2-.5,0],j:.05,v:.05,seed:q});K.add(box(l,.3,1.25),st.t,{p:[0,h+.05,0]});for(let i=0;i<2;i++)K.add(box(l*.27,.65,.95),st.c[(q+1)%3],{p:[(i-.5)*l*.5,h+.5,0],j:.04,seed:q+i});if(q%4===0)for(const y of[1.3,2.7])K.add(cyl(.09,.09,1.7,5),'#6b4a30',{p:[0,y,0],r:[Math.PI/2,0,0]})}
  else{K.add(box(l,h+1,.95),'#5f574e',{p:[0,h/2-.5,0]});for(let r=0;r<6;r++)for(let i=0;i<3;i++){const u=-l/2+(i+.5)*l/3+(r%2?.3:-.3);if(Math.abs(u)>l/2-.5&&r%2)continue;for(const f of[-1,1])K.add(box(l/3-.1,.6,.16),st.c[(q*3+r*2+i)%3],{p:[u*.94,.3+r*.66,f*.5],v:.08,seed:q*20+r*3+i})}
    K.add(box(l,.16,1.2),st.t,{p:[0,h,0]});for(let i=0;i<2;i++)K.add(box(l*.28,.7,.5),st.c[(q+i)%3],{p:[(i-.5)*l*.5,h+.4,.3],v:.06,seed:q+i})}
  K.box(0,0,l,1,h)}
function townGate(st,x,z,a,ours){const K=kit(BW,x,z,a),col=i=>st.c[i%3];for(const s of[-1,1]){const u=s*5.1;
    if(st.k==='log'){for(let i=0;i<4;i++)K.add(cyl(.28,.34,8,6),col(i),{p:[u+(i%2?.95:-.95),3.4,i<2?-.95:.95]});K.add(box(2.6,.2,2.6),st.t,{p:[u,5.6,0]});for(const[p,d]of[[[0,-1.2],[2.6,.1]],[[0,1.2],[2.6,.1]],[[-1.2,0],[.1,2.6]],[[1.2,0],[.1,2.6]]])K.add(box(d[0],.8,d[1]),col(1),{p:[u+p[0],6.1,p[1]]});for(let i=0;i<5;i++)K.add(box(2.1,.5,.14),col(i),{p:[u,.4+i*.9,.98]})}
    else{K.add(cyl(1.75,2,8,10),col(s+1),{p:[u,3,0],j:.06,v:.08,seed:s+3});K.add(cyl(2,1.8,.6,10),st.t,{p:[u,7,0]});for(let i=0;i<7;i++)K.add(box(.6,.7,.4),col(i),{p:[u+Math.sin(i/7*TAU)*1.8,7.6,Math.cos(i/7*TAU)*1.8],r:[0,i/7*TAU,0]});for(let i=0;i<9;i++)K.add(box(.7,.45,.14),col(i+1),{p:[u+Math.sin(i*2.1)*1.86,.8+i*.6,Math.cos(i*2.1)*1.86],r:[0,i*2.1,0]})}
    K.add(cone(2.2,2,st.k==='log'?4:10),st.roof,{p:[u,st.k==='log'?8.2:8.9,0],r:[0,Math.PI/4,0],v:.06});K.circ(u,0,2)}
  K.add(box(6.6,1.1,1),st.k==='log'?st.t:col(1),{p:[0,5.6,0],v:.06});K.add(box(7,.24,1.3),st.t,{p:[0,6.25,0]});
  // the doors stand open, folded back against the towers
  for(const s of[-1,1]){K.add(box(.18,4.4,2.6),'#5e3c27',{p:[s*3.05,2.2,-1.5],v:.08});for(const y of[.9,3.4])K.add(box(.24,.16,2.5),'#35302c',{p:[s*3.05,y,-1.5]})}
  // his smile is nailed over the arch until the town is free; then it is the Wardens' lantern
  if(ours){K.add(box(1.5,1.7,.1),'#1f6f66',{p:[0,4.9,.62]});K.add(box(.5,.7,.06),'#e3bb4c',{p:[0,4.95,.7]});K.add(cone(.36,.3,4),'#e3bb4c',{p:[0,5.45,.7]})}
  else{K.add(box(2.2,1.1,.1),'#ece7da',{p:[0,5.5,.62],r:[0,0,.05]});for(const s of[-1,1])K.add(ico(.09,1),'#1b1a1d',{p:[s*.34,5.65,.7],s:[.8,1.3,.4]});K.add(new THREE.TorusGeometry(.46,.04,4,12,Math.PI),'#1b1a1d',{p:[0,5.6,.7],r:[0,0,Math.PI]})}}
function townBanner(x,z,ry,ours){const K=kit(BW,x,z,ry);K.add(cyl(.07,.09,5.2,6),PAL.timber,{p:[0,2.6,0]});K.add(box(1.2,.08,.08),PAL.timber,{p:[0,5,0]});K.add(box(1.1,2.1,.05),ours?'#1f6f66':'#eae5d8',{p:[0,3.9,.02],v:.04});if(ours){K.add(box(.36,.5,.04),'#e3bb4c',{p:[0,4,.07]});K.add(cone(.26,.2,4),'#e3bb4c',{p:[0,4.35,.07]})}else{for(const s of[-1,1])K.add(box(.12,.2,.04),'#1b1a1d',{p:[s*.2,4.2,.06]});K.add(new THREE.TorusGeometry(.27,.035,4,10,Math.PI),'#1b1a1d',{p:[0,4,.06],r:[0,0,Math.PI]})}K.circ(0,0,.2)}
// where each wave of a town's fight waits: inside the gate nearest you, then the streets, then the square
function townWave(W,m,n){const s=W.sites.find(q=>q.id===m.site),P0=townPlan(s,W),at=(a,r)=>({x:s.x+Math.sin(a)*r,z:s.z+Math.cos(a)*r});if(n>=m.waves)return at(P0.gates[0],9);
  let g=P0.gates[0],bd=1e9;for(const q of P0.gates){const p=at(q,TOWN_R),d=Math.hypot(p.x-P.x,p.z-P.z);if(d<bd){bd=d;g=q}}if(n===1)return at(g,48);if(n===m.waves-1)return at(g,16);
  const o=P0.gates[(P0.gates.indexOf(g)+n-1)%P0.gates.length];return at(o,33)}

const TOWN_FOLK=[['Hanne','Baker'],['Osric','Cooper'],['Little Wick','Errand boy'],['Goody Marsh','Weaver'],['Piers','Farrier'],['Elspeth','Innkeeper'],['Corin','Miller'],['Old Ness','Fishwife'],['Dov','Carter'],['Sibley','Chandler'],['Marl','Mason'],['Annot','Beekeeper'],['Rafe','Thatcher'],['Winnow','Shepherd']],
 TOWN_SAY=["Weeks I've been smiling. My face doesn't know what to do now.","They made us rate the weather. The weather, Warden. Out of ten.","He never raised his voice, you know. That was the worst of it. He just kept agreeing until there was nothing left of you.","The shop's open again. Same prices, fewer compliments.","I kept a lantern lit in the cellar the whole time. Under a bucket. Don't tell the bucket.","If you're going further north, take bread. If you're not, take bread anyway.","My lad wants to be a Warden now. I told him to eat his supper first.","They painted over our signs. All of them said 'Great!' I couldn't find my own house.","There were Wardens here once. Great ones. Folk still leave flowers.","We heard you coming. It sounded like somebody dropping a kitchen down a well. Lovely sound.","The flag looks well up there. Better than that grinning thing.","Mind how you go past the walls. He doesn't like losing."];
const Towns={folk:[],at:null,chk:0,
  land(){const W=NL.W||(Party.rec&&Party.cur().ru===2?NL.world():null);return W&&W.ru===2?W:null},
  tot(k){const W=this.land();if(!W)return[0,0];const L=W.sites.filter(s=>s.k===k);return[L.filter(s=>W.terrAt(s.x,s.z).owner==='party').length,L.length]},
  // for the top of the screen, and the Watchtower
  tally(){if(Party.cur().won!=null)return'The war is won';const rd=Raid.now();if(rd)return`${rd.s.name} under attack${Missions.phase(rd.id)?'':' \u00b7 '+Raid.clock(rd)}`;const sg=Ctrl.sig();if(this._ts===sg&&this._tw===NL.W)return this._tt;if(!this.land())return'';this._ts=sg;this._tw=NL.W;const[a,b]=this.tot('town'),[c,d]=this.tot('village');return this._tt=`Free: ${a} of ${b} towns \u00b7 ${c} of ${d} villages`},
  count(){const[a,b]=this.tot('town');return`${a} of ${b} towns free`},count2(){const[a,b]=this.tot('village');return`and ${a} of ${b} villages. Take them in any order.`},
  freed(s){return s.k==='town'?'The town and its land are yours. It has a shop, and you can travel here from the map.':'The village and its land are yours.'},
  near(){const W=NL.W;if(!W||W.ru!==2)return null;// (nobody is about while raiders are)
    for(const s of W.sites)if(!Raid.on(s)&&!(Raid.was&&Raid.was.s===s)&&(s.k==='town'||s.k==='village')&&Math.hypot(s.x-P.x,s.z-P.z)<(s.k==='town'?105:75)&&W.terrAt(s.x,s.z).owner==='party')return s;return null},
  update(){const now=performance.now();if(now-this.chk<900)return;this.chk=now;const s=NLH.on?this.near():null;this.rout(s);if(s===this.at)return;this.clear();this.at=s;if(!s)return;
    // a few of the people who live here, about their own business
    const W=NL.W,R=W.chunkRng(s.x,s.z,s.id+55),big=s.k==='town',n=big?6:2,plan=big?townPlan(s,W):villagePlan(s,W),off=Math.floor(R()*TOWN_FOLK.length),tops=['#b0563f','#4f7f8c','#c9b57a','#8f8aa6','#5c9a48','#7a5638'],bots=['#4d5a3a','#d8cba8','#5b4636','#4a4550'];
    for(let i=0;i<n;i++){let x=s.x,z=s.z;for(let t=0;t<30;t++){const a=R()*TAU,r=big?6+R()*15:5+R()*4;x=s.x+Math.sin(a)*r;z=s.z+Math.cos(a)*r;if(!NL.inside(x,H(x,z)+1,z,.7)&&!NL.obsNear(x,z).some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.7)&&Math.hypot(x-s.x+3.2,z-s.z+2.6)>2.6&&!(s.first&&Story.stage(s,x,z)))break}
      const[nm,ro]=TOWN_FOLK[(off+i)%TOWN_FOLK.length],id='tf'+i,q={id,name:nm,role:ro,mode:'idle'},r=buildPill({race:Math.floor(R()*6),top:tops[(i+off)%6],bot:bots[(i+off)%4],hair:['#3a2418','#8c6a3c','#d9d5cc','#6b4a2a'][Math.floor(R()*4)],head:['straw','bun','beanie','none','brim','hood'][Math.floor(R()*6)],beard:R()<.35?['full','walrus','goatee'][Math.floor(R()*3)]:'none',extra:R()<.4?['scarf','apron','satchel'][Math.floor(R()*3)]:'none',eyew:'dots',scale:.94+R()*.12});
      scene.add(r.root);const tag=document.createElement('div');tag.className='npct';tag.innerHTML=esc(nm)+`<small>${esc(ro)}</small>`;tag.style.display='none';$('tags').appendChild(tag);
      TALK[id]=Raid.thanks.has(s.id)&&i<3?[[RAID_THANKS[(off+i)%RAID_THANKS.length]],[TOWN_SAY[(off+i*5)%TOWN_SAY.length]]]:[[TOWN_SAY[(off+i*5)%TOWN_SAY.length]],[TOWN_SAY[(off+i*5+3)%TOWN_SAY.length]]];const N=Object.assign(q,{r,base:['idle','wave','idle','play'][i%4],sp:0,look:0,talk:0,ry:R()*TAU,x,z,lineI:0,ambT:-60,seat:null,turn:7,tag});NPCS.push(N);this.folk.push(N)}},
  // his guards don't stay once their captain has fallen, or in a place that has just been freed: the ones you aren't fighting slip away
  rout(s){if(!NLH.on||!NL.W||NL.W.ru!==2)return;if(!s){const m=Missions.list().find(m=>m.k==='lib'&&m.big&&Missions.phase(m.id)>m.waves&&Math.hypot(m.x-P.x,m.z-P.z)<130);s=m&&NL.W.sites[m.site];if(!s)return}else if(NL.W.terrAt(s.x,s.z).owner!=='party')return;const r=s.k==='town'?TOWN_R+4:34;for(const f of FOES.slice()){if(f.dead||f.remote||f.battle||!f.group||f.group.mission||Math.hypot(f.x-s.x,f.z-s.z)>r)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>16||(d>7&&f.state!=='fight')){emit(f.x,H(f.x,f.z)+1,f.z,{n:8,c:[.6,.58,.55],sp:1.4,up:1,life:.8,size:.3,grav:-.2});f.dispose()}}},
  clear(){for(const n of this.folk){const i=NPCS.indexOf(n);if(i>=0)NPCS.splice(i,1);scene.remove(n.r.root);n.r.root.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose()});n.tag.remove();delete TALK[n.id];if(Dlg.npc===n)Dlg.reset()}this.folk=[];this.at=null},
  prompt(K){const s=this.at;if(!s||s.k!=='town')return null;const q=townPlan(s,NL.W).shop;return Math.hypot(P.x-q.x,P.z-q.z)<3.1?{t:`<kbd>${K}</kbd>Trade at the shop`,fn:()=>{Camp.shop=s;Camp.open()}}:null}};
