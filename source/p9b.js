
/* ===================== the Northlands =====================
   A separate area behind Kindlewick's north gate. Walking through the gate fades out Kindlewick (it is hidden, not
   destroyed) and fades in the generated world, built 64 m square by square around the Warden as they move. Each
   square carries its own ground, trees, buildings, colliders and enemies, and is thrown away when left far behind.
   Kindlewick's own builders (trees, rocks, cottages, gates) dress the squares, borrowing the shared batches. */
const NL={on:false,W:null,ch:new Map(),want:[],R:3,items:[],kw:[],cleared:new Set(),stash:null,water:null,spire:null,lastArea:'',busy:false,
  CH:64,RES:2,
  world(){const s=NLNet.worldSeed(),ru=NLNet.worldRules();if(!this.W||this.W.seed!==s||this.W.ru!==ru){this.W=NLGen.make(s,ru);Ctrl.install(this.W)}return this.W},
  markKindlewick(before){this.kw=scene.children.filter(o=>!before.has(o))},
  canEnter(){return !!(save.ch1&&(save.ch1.done||Tut.i>=TI.done))},
  // ---------- entering and leaving ----------
  enter(){if(this.on||this.busy)return;if(NLNet.coop()&&!NLNet.worldSeed()){callout("Waiting to hear the host's world. Try again in a moment.");return}
    this.busy=true;const f=$('fade');f.classList.remove('quick');f.classList.add('on');Snd.creak();
    setTimeout(()=>{try{this.doEnter()}catch(e){console.error(e)}f.classList.remove('on');this.busy=false},850)},
  doEnter(){const W=this.world();this.on=true;NLH.on=true;
    for(const o of this.kw){o.userData.nlVis=o.visible;o.visible=false}
    this.stash={chim:W_take(W_.chimneys),flames:W_take(W_.flames),hide:NPCS.map(n=>n.hide),dum:DUM.map(d=>d.root.visible)};
    for(const n of NPCS)n.hide=true;for(const d of DUM)d.root.visible=false;Dlg.reset();
    if(!this.water){const g=new THREE.PlaneGeometry(2600,2600,1,1);g.rotateX(-Math.PI/2);this.water=new THREE.Mesh(g,M.water);this.water.receiveShadow=true;scene.add(this.water)}this.water.visible=true;this.water.position.y=W.WATER;
    if(!this.spire)this.buildSpire();this.spire.visible=true;
    const s=W.spawn;P.x=s.x;P.z=s.z+18;P.r=Math.PI;P.vx=P.vz=0;P.lock=null;$('reticle').classList.add('hidden');camS.yaw=P.r+Math.PI;camS.init=false;clearStatus();
    this.stream(true);P.y=H(P.x,P.z);save.nl.visits=(save.nl.visits|0)+1;persist();this.lastArea='';
    Air.enter();Far.enter();Giant.enter();this.objective();Party.tripStart();Comp.enter();
    showBanner('The Northlands',NLNet.coop()?`The party's world \u00b7 G.P.T.'s armies hold the north`:`Seed ${W.seed.toString(16).toUpperCase()} \u00b7 G.P.T.'s armies hold the north`,3400,'#d8c39a')},
  exit(){if(!this.on||this.busy)return;this.busy=true;const f=$('fade');f.classList.remove('quick');f.classList.add('on');Snd.creak();
    setTimeout(()=>{try{this.doExit()}catch(e){console.error(e)}f.classList.remove('on');this.busy=false},850)},
  doExit(){Oda.exit();if(Gran.in)Gran.out();if(Works.in)Works.out();Places.out();Places.each('exit');Quince.drop();Lark.drop();Horns.drop();Tam.exit();Nan.exit();Story.exit();Towns.clear();Raid.clear();Horse.exit();Flags.clear();Air.exit();Far.exit();Giant.exit();NGrass.exit();Amb.exit();Wild.exit();Party.tripEnd();Burn.clear();Comp.exit();Ways.clear();for(const o of Missions.props.values())scene.remove(o.m);Missions.props.clear();Missions.spawned.clear();for(const k of[...this.ch.keys()])this.unload(k,true);clearFoes();for(const it of this.items)scene.remove(it.g);this.items=[];
    this.on=false;NLH.on=false;for(const o of this.kw)o.visible=o.userData.nlVis!==false;
    if(this.stash){W_.chimneys.length=0;W_.chimneys.push(...this.stash.chim);W_.flames.length=0;W_.flames.push(...this.stash.flames);NPCS.forEach((n,i)=>n.hide=this.stash.hide[i]);DUM.forEach((d,i)=>d.root.visible=this.stash.dum[i]);this.stash=null}
    if(this.water)this.water.visible=false;if(this.spire)this.spire.visible=false;
    Tut.render();P.x=0;P.z=-VR+7;P.r=0;P.vx=P.vz=0;P.lock=null;$('reticle').classList.add('hidden');camS.yaw=P.r+Math.PI;camS.init=false;clearStatus();P.y=H(P.x,P.z);showArea('Kindlewick',true)},
  // ---------- ground height, matching the drawn triangles ----------
  h(x,z){const c=this.ch.get(this.key(Math.floor(x/this.CH),Math.floor(z/this.CH)));if(c&&c.hg){const n=this.CH/this.RES,N=n+1,fx=clamp((x-c.x0)/this.RES,0,n-1e-4),fz=clamp((z-c.z0)/this.RES,0,n-1e-4),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,g=c.hg,a=g[j*N+i],b=g[j*N+i+1],cc=g[(j+1)*N+i],d=g[(j+1)*N+i+1];
      return u>=v?a+(b-a)*u+(d-b)*v:a+(cc-a)*v+(d-cc)*u}return this.W?this.W.h(x,z):0},
  key:(i,j)=>i+','+j,
  // throw a square away and build it again (a village in it changed: caught fire, burned out, was saved)
  rebuild(c){const{i,j,k}=c;if(!this.ch.has(k))return;this.unload(k,false);this.build(i,j)},
  // ---------- streaming ----------
  stream(sync){if(Ins())return;const ci=Math.floor(P.x/this.CH),cj=Math.floor(P.z/this.CH),W=this.W,R=this.R,need=[];
    for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){if(P.x<4500&&(i*this.CH>W.X1+this.CH||(i+1)*this.CH<W.X0-this.CH||j*this.CH>W.Z1+this.CH||(j+1)*this.CH<W.Z0-this.CH))continue;const d=(i-ci)*(i-ci)+(j-cj)*(j-cj);if(d>R*R+1)continue;const k=this.key(i,j);if(!this.ch.has(k))need.push([d,i,j,k])}
    need.sort((a,b)=>a[0]-b[0]);
    const t0=performance.now();for(const[d,i,j]of need){if(!sync&&performance.now()-t0>7)break;if(sync&&d>2)break;this.build(i,j)}
    for(const[k,c]of this.ch){const d=Math.max(Math.abs(c.i-ci),Math.abs(c.j-cj));if(d>R+1)this.unload(k,false)}},
  build(i,j){const W=this.W,CH=this.CH,RES=this.RES,n=CH/RES,N=n+1,x0=i*CH,z0=j*CH,k=this.key(i,j);
    const c={i,j,x0,z0,k,meshes:[],obs:[],box:[],chim:[],flames:[],foes:[],hg:null,bodies:[],crows:[],spin:[],bst:new Map(),ruins:[]};this.ch.set(k,c);Far.mask(i,j,true);
    // heights
    const hg=new Float32Array(N*N);for(let b=0;b<N;b++)for(let a=0;a<N;a++)hg[b*N+a]=W.h(x0+a*RES,z0+b*RES);
    // ground: two triangles a square, coloured by biome, slope, road and who holds the land
    const pos=[],col3=[];const terr=W.terrAt(x0+CH/2,z0+CH/2),gpt=terr.owner==='gpt'?.22:terr.owner==='contested'?.1:0;
    for(let b=0;b<n;b++)for(let a=0;a<n;a++){const X=x0+a*RES,Z=z0+b*RES,va=[X,hg[b*N+a],Z],vb=[X+RES,hg[b*N+a+1],Z],vc=[X,hg[(b+1)*N+a],Z+RES],vd=[X+RES,hg[(b+1)*N+a+1],Z+RES];
      const cx=X+RES/2,cz=Z+RES/2,rd=W.roadDist(cx,cz),hv=(va[1]+vd[1])/2;
      for(const tri of[[va,vb,vd],[va,vd,vc]]){const e1x=tri[1][0]-tri[0][0],e1y=tri[1][1]-tri[0][1],e1z=tri[1][2]-tri[0][2],e2x=tri[2][0]-tri[0][0],e2y=tri[2][1]-tri[0][1],e2z=tri[2][2]-tri[0][2];
        let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nzz=e1x*e2y-e1y*e2x;const nl=Math.hypot(nx,ny,nzz)||1;ny=Math.abs(ny/nl);
        const _cc=groundColor(W,cx,cz,hv,ny,gpt,rd);const kk=.94+hash3(a,b,i*31+j,7)*.12;triUp(pos,col3,tri[0],tri[1],tri[2],{r:_cc.r*kk,g:_cc.g*kk,b:_cc.b*kk})}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col3,3));g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new THREE.Mesh(g,M.terrain);gm.receiveShadow=true;scene.add(gm);c.meshes.push(gm);c.hg=hg;
    // dressing, built with Kindlewick's own pieces into this square's batches
    const keep=nlBorrow();try{
      for(const s of W.sites)if(s.x>=x0&&s.x<x0+CH&&s.z>=z0&&s.z<z0+CH)nlSite(s,W,c);
      townDress(W,c);
      nlFlora(c,W);odaDress(W,c);tamDress(W,c);nanDress(W,c);if(W.ru===2){const s=Heralds.site('hunger');if(s&&Math.abs(c.x0+NL.CH/2-s.x)<90&&Math.abs(c.z0+NL.CH/2-s.z)<90)granOutside(s,c);const q=Heralds.site('ash');if(q&&Math.abs(c.x0+NL.CH/2-q.x)<90&&Math.abs(c.z0+NL.CH/2-q.z)<90)worksOutside(q,c)}Places.each('dress',c,W);nlWrecks(c,W)}finally{nlReturn(keep,c)}
    c.spawned=false;c.mine=false;
    return c},
  unload(k,all){const c=this.ch.get(k);if(!c)return;for(const m of c.meshes){scene.remove(m.isGroup&&m.g?m.g:m);m.geometry.dispose()}
    for(const ch of c.chim){const i=W_.chimneys.indexOf(ch);if(i>=0)W_.chimneys.splice(i,1)}
    for(const f of c.flames){const i=W_.flames.indexOf(f);if(i>=0)W_.flames.splice(i,1)}
    for(const f of FOES.slice())if(!f.remote&&f.chunk===k&&(all||f.dead||!(f.state==='fight'||f.state==='alert'||f.state==='flee')||NLNet.nearest(f.x,f.z)>60))f.dispose();
    this.ch.delete(k);Far.mask(c.i,c.j,false)},
  near(x,z){const out=[],ci=Math.floor(x/this.CH),cj=Math.floor(z/this.CH);for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){const c=this.ch.get(this.key(i,j));if(c)out.push(c)}return out},
  // ---------- collisions ----------
  collide(o,rad){const W=this.W;if(!W)return;if(o.x<-4500){const q=Places.at(o.x,o.z);if(q){if(q.push)q.push(o,rad);return}if(inGran(o.x,o.z))Gran.push(o,rad);else if(inWood(o.x,o.z))Wood.push(o,rad);else if(inMarsh(o.x,o.z))Marsh.push(o,rad);else if(inWorks(o.x,o.z))Works.push(o,rad);else if(Mill.in)Mill.push(o,rad);return}if(Quince.g)Quince.push(o,rad);if(Lark.g)Lark.push(o,rad);if(Horns.g)Horns.push(o,rad);Places.each('pushOut',o,rad);
    for(const c of this.near(o.x,o.z)){for(const b of c.obs){const dx=o.x-b.x,dz=o.z-b.z,m=b.r+rad,d2=dx*dx+dz*dz;if(d2<m*m){const d=Math.sqrt(d2)||1e-3;o.x=b.x+dx/d*m;o.z=b.z+dz/d*m}}
      for(const b of c.box){const dx=o.x-b.x,dz=o.z-b.z;if(Math.abs(dx)>b.hw+b.hd+rad+1||Math.abs(dz)>b.hw+b.hd+rad+1)continue;
        const lx=b.c*dx-b.s*dz,lz=b.s*dx+b.c*dz,cx=clamp(lx,-b.hw,b.hw),cz=clamp(lz,-b.hd,b.hd);let nx=lx-cx,nz=lz-cz,d=Math.hypot(nx,nz),px,pz;if(d>=rad)continue;
        if(d<1e-4){const ox=b.hw-Math.abs(lx),oz=b.hd-Math.abs(lz);if(ox<oz){px=Math.sign(lx||1)*(b.hw+rad);pz=lz}else{px=lx;pz=Math.sign(lz||1)*(b.hd+rad)}}else{px=cx+nx/d*rad;pz=cz+nz/d*rad}
        o.x=b.x+b.c*px+b.s*pz;o.z=b.z-b.s*px+b.c*pz}}
    o.x=clamp(o.x,W.X0+60,W.X1-60);o.z=clamp(o.z,W.Z0+60,-6)},
  inside(x,y,z,pad){if(x<-4500)return Places.at(x,z)?!!(Places.at(x,z).solid&&Places.at(x,z).solid(x,y,z,pad)):inGran(x,z)?Gran.solid(x,y,z,pad):inWood(x,z)?Wood.solid(x,y,z,pad):inMarsh(x,z)||inWorks(x,z)?false:Mill.in&&Mill.solid(x,y,z,pad);if(Quince.g&&Quince.solid(x,y,z,pad)||Places.any('solidOut',x,y,z,pad))return true;for(const c of this.near(x,z))for(const b of c.box){if(y>b.top)continue;const dx=x-b.x,dz=z-b.z,lx=b.c*dx-b.s*dz,lz=b.s*dx+b.c*dz;if(Math.abs(lx)<b.hw+pad&&Math.abs(lz)<b.hd+pad)return true}return false},
  obsNear(x,z){const out=[];for(const c of this.near(x,z))out.push(...c.obs);return out},
  // ---------- combat glue ----------
  targets(L){for(const f of FOES)if(!f.dead&&!Gran.hidden(f)&&!Ear.hidden(f)&&Math.hypot(f.x-P.x,f.z-P.z)<32)L.push({t:'f',o:f,x:f.x,z:f.z,rad:f.rad,y:1.2*(f.D.scale||1)})},
  diagnose(x,z){let n=0;for(const f of FOES)if(!f.dead&&Math.hypot(f.x-x,f.z-z)<16){f.diag=10;n++}callout(n?`Weak points revealed on ${n} ${n===1?'enemy':'enemies'}`:'No one hostile nearby');Snd.cure();return true},
  onKill(f,pay){if(pay&&Party.trip)Party.trip.kills++;if(pay)gainXP(f.D.xp*(1+f.lvl*.6)*(1+.075*((f.pl||1)-1)),f.x,f.y+2.4,f.z);
    if(f.group){const gl=f.group;if(gl.m.every(m=>m.dead)){this.cleared.add(gl.id);if(gl.crew!=null)Burn.crewBeaten(gl.crew);if(gl.mission)Missions.groupCleared(gl);if(pay&&gl.lead&&Party.trip)Party.trip.squads++;if(pay)callout(gl.lead?'Squad destroyed':'Cleared')}}persist()},
  dropItem(t,d,x,z,u){const g=wpnMesh(t);if(WPN[t].shield){g.rotation.set(-Math.PI/2,0,Math.random()*TAU);g.position.y=-.06}else g.rotation.set(0,Math.random()*TAU,Math.PI/2);g.scale.setScalar(1.15);const holder=new THREE.Group();holder.add(g);holder.position.set(x,H(x,z)+.18,z);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:wTier(t)>1?new THREE.Color(wCol(t)).multiplyScalar(1):new THREE.Color(1.6,1.2,.6),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));halo.scale.setScalar(1.2+.1*wTier(t));halo.position.y=.25;holder.add(halo);
    scene.add(holder);this.items.push({t,d:Math.max(1,Math.round(d)),u:u|0,x,z,g:holder,born:performance.now()})},
  // how a found weapon compares with what you carry: damage and reach (shields: what they stop and cost)
  compare(it){const W=WPN[it.t],dm=wPow,pct=(a,b)=>{const d=Math.round((a/b-1)*100);return d>0?`<b class="up">\u25b2 ${d}%</b>`:d<0?`<b class="dn">\u25bc ${-d}%</b>`:'<b>same</b>'};
    if(W.shield){const a=Gear.arm();if(!a)return'<span class="cmp">hold C to block</span>';const A=WPN[a.t],g=Math.round((W.guard-A.guard)*100),c=A.cost-W.cost;
      return`<span class="cmp">stops ${g>0?`<b class="up">\u25b2 ${g}%</b>`:g<0?`<b class="dn">\u25bc ${-g}%</b>`:'<b>the same</b>'} · stamina ${c>0?`<b class="up">\u25bc ${c}</b>`:c<0?`<b class="dn">\u25b2 ${-c}</b>`:'<b>same</b>'}</span>`}
    const same=w=>!!WPN[w.t].bow===!!W.bow,c=Wpn.cur(),v=Wpn.inv(),ref=c&&same(c)?c:v.filter(same).sort((a,b)=>dm(b)-dm(a))[0];
    if(!ref)return`<span class="cmp">${W.bow?'your first bow: hold attack to draw':'damage '+Math.round(dm(it)*100)}</span>`;
    const rr=W.reach-WPN[ref.t].reach,rch=W.bow?'':` · reach ${rr>0?`<b class="up">\u25b2 ${rr} m</b>`:rr<0?`<b class="dn">\u25bc ${-rr} m</b>`:'<b>same</b>'}`;
    return`<span class="cmp">damage ${pct(dm(it),dm(ref))}${rch}</span>`},
  // ---------- prompts ----------
  // a weapon on the ground within reach
  lying(K,bd=2.2){let best=null;for(const it of this.items){if(it.k)continue;const d=Math.hypot(it.x-P.x,it.z-P.z);if(d<bd){bd=d;best=it}}
    if(best){const w=WPN[best.t],full=w.shield?Gear.sh().length>=SHIELD_MAX:Wpn.inv().length>=WPN_MAX;return{t:`<kbd>${K}</kbd>${full?'Swap for':'Pick up'} <b style="color:${wCol(best.t)}">${esc(w.n)}</b>${best.u?` +${best.u}`:''} <small>${best.d} / ${w.dur}</small> ${this.compare(best)}`,fn:()=>this.pick(best)}}
    return null},
  prompt(K){const W=this.W;if(!W)return null;{const q=Places.prompt(K);if(q||Places.now())return q}{const q=Oda.prompt(K);if(q||Mill.in)return q}{const q=Tam.prompt(K);if(q||Wood.in)return q}{const q=Nan.prompt(K);if(q||Marsh.in)return q}if(Works.in)return this.lying(K,1.7)||Works.prompt(K)||this.lying(K);{const q=Works.prompt(K);if(q)return q}{const q=Gran.prompt(K)||(Gran.in?null:Quince.prompt(K));if(q)return q}{const q=this.lying(K);if(q)return q}
    {const mp=Missions.prompt(K)||Comp.prompt(K)||Endgame.prompt(K)||Horse.prompt(K)||Camp.prompt(K)||Towns.prompt(K)||Story.prompt(K)||signPrompt(K)||Giant.prompt(K);if(mp)return mp}
    for(const c of this.near(P.x,P.z))for(const b of c.bodies)if(Math.hypot(b.x-P.x,b.z-P.z)<2.2)return{t:`<kbd>${K}</kbd>Bury the fallen`,fn:()=>Burn.bury(b)};
    {const gp=Gear.prompt(K)||Ways.prompt(K);if(gp)return gp}
    const gt=W.gate;if(Math.hypot(P.x-gt.x,P.z-gt.z)<6)return{t:`<kbd>${K}</kbd>Return to Kindlewick`,fn:()=>this.exit()};
    const hm=W.sites.find(s=>s.k==='home');if(hm&&Math.hypot(P.x-hm.x-9,P.z-hm.z+4)<3.4)return{t:`<kbd>${K}</kbd>Climb the Watchtower`,fn:()=>{Tower.open();if(Net.mode==='solo')G.paused=Tower.on}};
    return null},
  pick(it){const sh=WPN[it.t].shield,L=sh?Gear.sh():Wpn.inv(),full=L.length>=(sh?SHIELD_MAX:WPN_MAX);
    // full: swap the found one for the one in hand (or on the arm)
    if(full){let c=sh?Gear.arm()||L[0]:Wpn.cur();if(c&&c.t==='warden')c=L.filter(w=>w.t!=='warden').sort((a,b)=>a.d/WPN[a.t].dur-b.d/WPN[b.t].dur)[0];// never the Warden's blade: the most worn one goes instead
      if(c){L.splice(L.indexOf(c),1);this.dropItem(c.t,c.d,P.x+Math.sin(P.r)*.8,P.z+Math.cos(P.r)*.8,c.u|0)}}
    Wpn.add(it.t,it.d,it.u);scene.remove(it.g);this.items.splice(this.items.indexOf(it),1);Snd.chime();callout(WPN[it.t].n)},
  objective(){const won=Endgame.won();$('objHead').textContent=won?'After the war':'The Northlands';$('objText').textContent=won?"The war is won. Raise the burned villages again, then go and see the north.":Endgame.lastStand()?"The clock has run out. Hold the Warden Camp: the Last Stand.":"Push north into G.P.T.'s land. Yesman squads hold the camps, villages and strongholds.";$('objKey').textContent='';$('objProg').textContent='';show('obj',true)},
  area(){{const o=Posts.near(24);if(o)return`${o.name} \u00b7 ${Posts.mine(o)?'yours':'held by G.P.T.'}`}if(Mill.in)return MROOM[Mill.at].n;if(Wood.in)return Wood.area();if(Marsh.in)return Marsh.area();if(Works.in)return Works.area();{const o=Places.now(),a=o?o.area&&o.area():Places.any('area');if(a)return a}if(this.W.tam&&Math.hypot(P.x-this.W.tam.x,P.z-this.W.tam.z)<30)return Tam.p('tam')?"Tam's grove":'The Whistling Wood';if(this.W.nan&&Math.hypot(P.x-this.W.nan.x,P.z-this.W.nan.z)<28)return Nan.p('nan')?"Nan's ferry":'The ferry landing';if(Gran.in){const c=Gran.cell(P.x,P.z);return P.z>GRAN0.z+52?'The Long Granary':GZN[Gran.zone(c[0],c[1])]}if(this.W.oda&&Math.hypot(P.x-this.W.oda.x,P.z-this.W.oda.z)<34)return Oda.p('oda')?"Oda's mill":'The watermill';const gi=this.W.giant;if(gi&&Giant.on(this.W,P.x,P.z,.8))return`${gi.name} \u00b7 ${BIO_NAME[this.W.biome(P.x,P.z)]}`;const t=this.W.terrAt(P.x,P.z),o=t.owner==='gpt'?"G.P.T.'s land":t.owner==='contested'?'contested':'held by the Wardens';return`${t.name} \u00b7 ${BIO_NAME[this.W.biome(P.x,P.z)]} \u00b7 ${o}`},
  // ---------- each frame ----------
  update(rdt,dt,time){this.stream(false);this.spawnT=(this.spawnT||0)-rdt;if(this.spawnT<=0){this.spawnT=.4;this.population()}
    if(this.water){this.water.position.x=Math.round(P.x/50)*50;this.water.position.z=Math.round(P.z/50)*50}
    // (inside the mill, or in a memory, the weather and the far country can wait)
    if(!Ins()&&!Cut.on){Far.update();NGrass.update();Air.update(rdt,time);Amb.update(rdt);Wild.update(rdt,dt,time);Marks.update();Giant.update()}for(const c of this.ch.values()){for(const g of c.spin)g.rotation.z-=rdt*.35;if(c.fine&&c.fine.length){const v=Math.hypot(Math.max(c.x0-P.x,P.x-c.x0-this.CH,0),Math.max(c.z0-P.z,P.z-c.z0-this.CH,0))<92;for(const m of c.fine)m.visible=v}}
    updateFoes(dt,time);Gran.update(dt,time);Quince.update(dt,time);Lark.update(dt,time);Horns.update(dt,time);Posts.update(dt,time);Wood.update(dt,time);Marsh.update(dt,time);Works.update(dt,time);Places.each('update',dt,time);NLNet.update(dt);if(!Ins()&&!Cut.on)Comp.update(dt,time);Ways.update(time);Towns.update(dt,time);
    for(const it of this.items){it.g.children[0].rotation.y+=rdt*.8;it.g.position.y=H(it.x,it.z)+.2+Math.sin(time*2+it.x)*.06}
    if(this.items.length>40){const o=this.items.shift();scene.remove(o.g)}
    for(const f of W_.flames)if(Math.random()<.6&&(f.x-P.x)**2+(f.z-P.z)**2<6400)emit(f.x,f.y,f.z,{n:1,c:[3.2,1.3,.4],sp:.3,up:1.6,grav:1.4,life:1,size:.2,spread:.35});
    if(G.mode==='play'&&!Cut.on){const a=this.area();if(a!==this.lastArea){this.lastArea=a;showArea(a,true)}}},
  population(){const ci=Math.floor(P.x/this.CH),cj=Math.floor(P.z/this.CH),own=()=>FOES.filter(f=>!f.dead&&!f.remote).length,alive=own();
    for(const f of FOES.slice()){if(f.dead||f.remote||f.battle||f.gran||f.forge||f.place)continue;const d=NLNet.nearest(f.x,f.z),hot=f.state==='fight'||f.state==='alert'||f.state==='flee';if(d>150||(d>95&&!hot)){const c=this.ch.get(f.chunk);if(c&&!hot)c.spawned=false;f.dispose()}}
    if(alive>=NL_FOE_CAP)return;for(const c of this.ch.values()){if(c.spawned)continue;if(Math.max(Math.abs(c.i-ci),Math.abs(c.j-cj))>2)continue;if(!NLNet.maySpawn(c))continue;c.spawned=true;c.mine=true;nlSpawns(c,this.W);if(own()>=NL_FOE_CAP)break}},
  // the spire after the war: a broken stump, still smoking
  spireRuin(){if(this.spire)scene.remove(this.spire);const W=this.W,s=W.spire,g=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:new THREE.Color(.09,.08,.11),fog:false});
    for(let i=0;i<5;i++){const w=46*(1-i*.14),h=18-i*2.6,m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*.82),dark);m.position.set((i%2-.5)*3,i*12+h/2,0);m.rotation.set((i-2)*.05,i*.34,(i%3-1)*.07);g.add(m)}
    for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(8+i,6,7+i%3*3),dark);const a=i/9*TAU;m.position.set(Math.sin(a)*(34+i*2),2,Math.cos(a)*(34+i*2));m.rotation.set(i*.3,a,i*.2);g.add(m)}
    g.position.set(s.x,W.h(s.x,s.z)-4,s.z);g.visible=NLH.on;scene.add(g);this.spire=g;g.userData.fade=[...new Set(g.children.map(m=>m.material))].filter(m=>m&&m.color).map(m=>[m,m.color.clone()])},
  buildSpire(){if(Endgame.won())return this.spireRuin();const W=this.W,s=W.spire,g=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:new THREE.Color(.09,.08,.11),fog:false}),glow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.4,1.1),fog:false});
    let y=0,w=46;for(let i=0;i<16;i++){const h=lerp(30,16,i/15),m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*.82),dark);m.position.y=y+h/2;m.rotation.y=i*.34;g.add(m);
      for(let k=0;k<3;k++){const sl=new THREE.Mesh(new THREE.BoxGeometry(w*.06,h*.4,.6),glow);const a=k/3*TAU+i;sl.position.set(Math.sin(a)*w*.45,y+h*.5,Math.cos(a)*w*.45);sl.rotation.y=a;g.add(sl)}y+=h*.92;w*=.86}
    const tip=new THREE.Mesh(new THREE.ConeGeometry(w*.8,80,4),dark);tip.position.y=y+40;g.add(tip);g.position.set(s.x,W.h(s.x,s.z)-4,s.z);scene.add(g);this.spire=g;g.userData.fade=[...new Set(g.children.map(m=>m.material))].filter(m=>m&&m.color).map(m=>[m,m.color.clone()])}};
const W_=W,NL_FOE_CAP=48;function W_take(a){return a.splice(0,a.length)}
// borrow the shared batches and collider lists while one square is dressed, then give them back
function nlBorrow(){const k={l:[BW.l,BF.l,BG.l,BD.l,BC.l,BP.l],o:OBS.length,b:BOX.length,ch:W_.chimneys.length,f:W_.flames.length,doors:Object.keys(DOORS)};for(const B of[BW,BF,BG,BD,BC,BP])B.l=[];return k}
function nlReturn(k,c){const add=m=>{if(m)c.meshes.push(m)};add(BW.build(M.flat));add(BF.build(M.leaf));add(BG.build(M.glow,false,false));add(BD.build(M.ground,false,true));add(BC.build(M.cloth));add(BP.build(M.flat));
  [BW.l,BF.l,BG.l,BD.l,BC.l,BP.l]=k.l;c.obs.push(...OBS.splice(k.o));c.box.push(...BOX.splice(k.b));c.chim.push(...W_.chimneys.slice(k.ch));c.flames.push(...W_.flames.slice(k.f));
  for(const d of Object.keys(DOORS))if(!k.doors.includes(d))delete DOORS[d]}
// G.P.T.'s roads fill with wrecks as the hours pass: each square on his side gets one at its own hour
function nlWrecks(c,W){const CH=NL.CH,t=W.terrAt(c.x0+CH/2,c.z0+CH/2);if(t.owner==='party')return;const R=W.chunkRng(c.i,c.j,91);if(R()>=(W.ru===2?.35:Burn.hours()/60))return;
  for(let k=0;k<40;k++){const x=c.x0+4+R()*(CH-8),z=c.z0+4+R()*(CH-8);if(W.roadDist(x,z)>2.5||W.siteAt(x,z,5)||W.pathDist(x,z)<12)continue;const r=R()*TAU,wx=x+Math.cos(r)*3.2,wz=z-Math.sin(r)*3.2;wreckCart(wx,wz,r,R);
    const nb=Math.floor(R()*3);for(let i=0;i<nb;i++){const a=R()*TAU,bx=wx+Math.sin(a)*(2.2+R()),bz=wz+Math.cos(a)*(2.2+R());nlBody(c,`r${c.k}-${i}`,bx,bz,R()*TAU,R()<.5?'face':'arrows',Math.floor(R()*1e4),R)}return}}
// one of the fallen (or their grave, once buried)
function nlBody(c,id,x,z,r,kind,e,R){const buried=save.nl.buried.includes(id),m=buried?graveMesh(x,z,r):bodyMesh(x,z,r,kind,R);scene.add(m);c.meshes.push(m);if(!buried)c.bodies.push({id,x,z,r,m,e,chunk:c.k})}
// a house on fire: flames along the roof slopes, scorched walls, thick smoke and a glow in every window
function burnHouse(hx,hz,ry,o,R){const K=kit(BW,hx,hz,ry),jt=o.two?.28:0,rw=o.w+jt*2,rd=o.d+jt*2,yC=.3+(o.h1||2.7)+(o.two?2.3:0),rise=o.rise??rd*.55;
  // the roof runs along x and falls toward the front and back, so a point's height depends on its distance from the ridge
  const roofY=pz=>yC+rise*(1-Math.min(1,Math.abs(pz)/(rd/2)));
  for(let k=0;k<6;k++){const px=(R()-.5)*rw*.85,pz=(R()-.5)*rd*.9,py=roofY(pz)+.1,s=.55+R()*.4;
    K.add(cone(s,1.4+R()*1.2,5),HC(3.6,1.25,.25),{p:[px,py+.6,pz]},BG);K.add(cone(s*.55,.9+R()*.6,5),HC(4.4,2.6,.8),{p:[px,py+.45,pz]},BG);
    W_.flames.push(K.wp(px,py+.4,pz));W_.flames.push(K.wp(px,py+.9,pz));const p=K.wp(px,py+1.6,pz);W_.chimneys.push({x:p.x,y:p.y,z:p.z,rate:1})}
  for(const sz of[-1,1])K.add(box(o.w*.9,1.2,.05),'#2a211c',{p:[0,.9,sz*(o.d/2+.03)],v:.15});
  for(let k=0;k<2;k++){const px=(R()-.5)*o.w,pz=(R()<.5?-1:1)*(o.d/2+.7);K.add(cone(.45,1.2,5),HC(3.4,1.1,.25),{p:[px,.6,pz]},BG);W_.flames.push(K.wp(px,.5,pz))}}
// one built site: a village, a camp, a ruin, a Waystone...
function nlSite(s,W,c){const R=W.chunkRng(s.x,s.z,s.id+9),x=s.x,z=s.z,BB=BIO[W.biome(x,z)];
  if(s.k==='landmark')return landmark(s,c);
  // the Watchtower at the Warden Camp: four posts, a platform, a peaked roof and a ladder
  const nlTower=(tx,tz)=>{const K=kit(BW,tx,tz,0);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])K.add(cyl(.12,.15,7,6),PAL.timber,{p:[a*1.1,3.5,b*1.1]});
    K.add(box(3,.18,3),PAL.timber,{p:[0,6.2,0],v:.05});for(const[a,b,w,d]of[[0,-1.45,3,.08],[0,1.45,3,.08],[-1.45,0,.08,3],[1.45,0,.08,3]])K.add(box(w,.7,d),PAL.timber,{p:[a,6.65,b]});
    K.add(cone(2.3,1.6,4),'#7d2c2a',{p:[0,8.3,0],r:[0,Math.PI/4,0],v:.06});for(const[a,b]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])K.add(cyl(.06,.06,1.4,5),PAL.timber,{p:[a,7.2,b]});
    for(let i=0;i<9;i++)K.add(box(.7,.06,.06),PAL.timber,{p:[0,.5+i*.65,1.5]});K.add(box(.06,6.2,.06),PAL.timber,{p:[-.33,3.1,1.5]});K.add(box(.06,6.2,.06),PAL.timber,{p:[.33,3.1,1.5]});
    K.add(box(.9,1.3,.04),'#c9a45c',{p:[0,5.6,-1.2],v:.04});K.circ(0,0,1.6)};
  const tent=(tx,tz,ry,col)=>{const K=kit(BW,tx,tz,ry);K.add(cone(1.5,2.2,4),col,{p:[0,1.1,0],r:[0,Math.PI/4,0],j:.05,v:.08});K.add(box(.6,1.1,.05),'#2a2420',{p:[0,.55,1.06]});K.circ(0,0,1.3)};
  // an anvil on a stump, and a weapon rack with a few blades on it
  const anvil=(ax,az,ry)=>{const K=kit(BW,ax,az,ry);K.add(cyl(.42,.5,.62,8),'#5a4330',{p:[0,.31,0],j:.03});K.add(box(.7,.18,.34),'#45474b',{p:[0,.71,0]});K.add(box(.42,.14,.26),'#45474b',{p:[0,.6,0]});
    K.add(cone(.16,.34,4),'#45474b',{p:[.5,.73,0],r:[0,0,-Math.PI/2],s:[1,1,.6]});K.add(box(.08,.04,.3),'#6b4b33',{p:[-.2,.84,.24],r:[0,.4,0]});K.add(box(.12,.1,.1),'#3a3b3e',{p:[-.2,.84,.36],r:[0,.4,0]});K.circ(0,0,.6)};
  const rack=(rx,rz,ry)=>{const K=kit(BW,rx,rz,ry);for(const x of[-.9,.9])K.add(box(.12,1.5,.12),'#5a4330',{p:[x,.75,0]});K.add(box(2,.1,.14),'#5a4330',{p:[0,1.35,0]});K.add(box(2,.1,.14),'#5a4330',{p:[0,.45,.08]});
    for(let i=0;i<4;i++){const x=-.6+i*.4;K.add(box(.05,1.1,.02),i%2?'#8d9094':'#c9cbc6',{p:[x,.85,.1],r:[.12,0,0]});K.add(box(.18,.03,.05),'#3a3b3e',{p:[x,1.25,.12]})}K.box(0,0,2.1,.5,1.6)};
  const fire=(fx,fz)=>{const K=kit(BW,fx,fz,0);for(let i=0;i<7;i++){const a=i/7*TAU;K.add(dod(.18),PAL.stone,{p:[Math.sin(a)*.5,.06,Math.cos(a)*.5],j:.04})}K.add(ico(.22,0),HC(3,1.3,.4),{p:[0,.25,0]},BG);W_.flames.push(K.wp(0,.4,0))};
  const banner=(bx,bz)=>{const K=kit(BW,bx,bz,R()*TAU);K.add(cyl(.06,.07,4,6),PAL.timber,{p:[0,2,0]});K.add(box(.9,1.4,.04),'#eae5d8',{p:[.48,3.1,0],v:.04});K.add(box(.5,.08,.05),'#1b1a1d',{p:[.48,3.1,.03]});K.circ(0,0,.2)};
  if(s.k==='village'){const plan=villagePlan(s,W,R),st=Burn.state(s),RR=W.chunkRng(s.id,7,13),lived=st==='safe'||st==='untouched'||st==='saved'||st==='rebuilt',own=plan.b!=='orchard'&&MDL.ready;c.bst.set(s.id,Burn.sig(s));
    plan.L.forEach((h,i)=>{const o=h.o,hx=h.x,hz=h.z,ry=h.ry,id=`${s.id}:${i}`;o.smoke=lived?.4:0;const m=own?MDL.parts[h.n].m:null,sz=m||o;
      if(st==='ash'&&!Endgame.isReb(id)){ruinHouse(hx,hz,ry,RR,sz.w,sz.d);if(Endgame.won())c.ruins.push({id,x:hx,z:hz,site:s.id,chunk:c.k});return}
      if(st==='ash')o.smoke=.4;if(own)biomeHouse(h,o.smoke);else cottage(`nl${s.id}_${i}`,hx,hz,ry,o);
      if(st==='burning')burnHouse(hx,hz,ry,m?{w:m.across?m.d:m.w,d:m.across?m.w:m.d,h1:m.eave-.3,rise:m.flat?.2:m.rise}:o,RR)});
    if(own)MDL.put(plan.b+'_well',x,z,face(x,z,x-3,z-3)+Math.PI/2);
    else{const K=kit(BW,x,z,0);K.add(cyl(1,1.1,.8,10),PAL.stone,{p:[0,.4,0],j:.04});K.add(cyl(.85,.85,.1,10),'#2d3a40',{p:[0,.78,0]});K.circ(0,0,1.15)}
    if(MDL.ready)villageBits(s,W,plan,st);
    if(st!=='ash')lampPost(x+3,z+2,0);
    // ash: the fallen, graves for those already buried, and crows
    if(st==='ash'){const nb=3+Math.floor(RR()*4),kinds=['laid','face','burnt','arrows'];
      for(let i=0;i<nb;i++){const a=RR()*TAU,r=i%2?4+RR()*4:22+RR()*5,bx=x+Math.sin(a)*r,bz=z+Math.cos(a)*r,br=RR()*TAU,kind=RR()<.08?'squirrels':kinds[Math.floor(RR()*4)],id=`v${s.id}-${i}`,e=Math.floor(RR()*1e4);
        nlBody(c,id,bx,bz,br,kind,e,RR)}
      for(let i=0;i<5;i++){const m=crowMesh();scene.add(m);c.meshes.push(m);c.crows.push({m,a:RR()*TAU,sp:(.35+RR()*.3)*(RR()<.5?1:-1),r:6+RR()*10,cx:x,cz:z,y:H(x,z)+9+RR()*6})}}
    // saved: a Warden pennant by the well
    if(st==='saved'){const B=kit(BW,x-2.5,z+2,0);B.add(cyl(.06,.07,4.2,6),PAL.timber,{p:[0,2.1,0]});B.add(box(1,1.3,.04),'#c9a45c',{p:[.52,3.4,0],v:.04});B.add(box(.12,.6,.05),'#7d2c2a',{p:[.52,3.4,.03]});B.circ(0,0,.2)}}
  else if(s.k==='stronghold'&&W.ru===2&&Places.own(s.herald)){}
  else if(s.k==='camp'||s.k==='stronghold'){const n=s.k==='stronghold'?6:3;for(let i=0;i<n;i++){const a=i/n*TAU+R(),r=6+R()*5;tent(x+Math.sin(a)*r,z+Math.cos(a)*r,face(x+Math.sin(a)*r,z+Math.cos(a)*r,x,z),BB.tent)}fire(x,z);banner(x+3,z-2);
    if(s.k==='stronghold'){for(let i=0;i<34;i++){const a=i/34*TAU;if(Math.abs(angD(a,0))<.25)continue;const px=x+Math.sin(a)*s.r*.75,pz=z+Math.cos(a)*s.r*.75,K=kit(BW,px,pz,a);K.add(rodGeo([0,-.5,0],[0,4.2,0],.32,.3,6),PAL.log,{v:.08});K.add(cone(.3,.6,6),PAL.log,{p:[0,4.5,0]});K.circ(0,0,.38)}
      for(let i=0;i<4;i++)banner(x+Math.sin(i*1.57)*9,z+Math.cos(i*1.57)*9)}}
  else if(s.k==='home'){nlTower(x+9,z-4);anvil(x-3.8,z-2.6,.5);rack(x+3.8,z-2.2,-.35);tent(x-6,z+3,.6,'#b8a272');tent(x+6,z+4,-.6,'#b8a272');tent(x,z-6,Math.PI,'#a88f63');fire(x,z);lampPost(x+2.5,z+6,0);
    const K=kit(BW,x-9,z-4,.3);crate(K,0,0,.2,1,0,9001);barrel(K,1.2,.3,1,9002);campBuildings(x,z)}
  else if(s.k==='gate'){const K=kit(BW,x,z,0),S=5000;gateFrame(K,S);leaf(K.sub(-5.45,0,0,-1.2),1,5.4,4.6,S+10);leaf(K.sub(5.45,0,0,1.2),-1,5.4,4.6,S+20);
    for(const sx of[-1,1])for(let i=0;i<12;i++){const px=x+sx*(7+i*1.1),K2=kit(BW,px,z,0);K2.add(rodGeo([0,-.5,0],[0,4+R()*.6,0],.3,.28,6),PAL.log,{v:.08});K2.circ(0,0,.4)}}
  else if(s.k==='outpost'){for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(angD(a,0))<.5||i%7===3)continue;const px=x+Math.sin(a)*12.5,pz=z+Math.cos(a)*12.5,K=kit(BW,px,pz,a);K.add(rodGeo([0,-.5,0],[0,2.3+R()*.5,0],.22,.2,6),PAL.log,{v:.08});K.circ(0,0,.3)}for(const[tx,tz]of[[-7,-4.5],[6.6,-6.2],[-.6,-8.6]])tent(x+tx,z+tz,face(x+tx,z+tz,x,z),BB.tent);fire(x,z);const K=kit(BW,x+7,z+3.4,.4);crate(K,0,0,.2,1,0,s.id*13);barrel(K,1.2,.5,1,s.id*17);rack(x-7.4,z+2.6,1.2)}
  else if(s.k==='waystone'){anvil(x+3.6,z+2.2,-.6);const K=kit(BW,x,z,R()*TAU);K.add(cyl(2.4,2.8,.6,8),PAL.stone,{p:[0,.3,0],j:.06});K.add(cyl(.75,1,7,6),PAL.stoneL,{p:[0,3.9,0],j:.08,v:.06});K.add(box(1.6,1.4,1.6),PAL.iron,{p:[0,8,0]});K.add(cone(1.2,1.2,4),PAL.iron,{p:[0,9.3,0],r:[0,Math.PI/4,0]});
    for(let i=0;i<8;i++){const a=i/8*TAU;K.add(box(.5,1.2+R()*.8,.5),PAL.stone,{p:[Math.sin(a)*6,.5,Math.cos(a)*6],r:[R()*.2,a,R()*.2],j:.05})}K.circ(0,0,2.6)}
  else if(s.k==='ruin'||s.k==='shrine'){const K=kit(BW,x,z,R()*TAU);for(let i=0;i<6;i++){const a=i/6*TAU,l=3+R()*3,h=.8+R()*2.4;K.add(new THREE.BoxGeometry(l,h,.7,2,2,1),BB.stone,{p:[Math.sin(a)*6,h/2,Math.cos(a)*6],r:[0,a+Math.PI/2,0],j:.08,v:.08});K.box(Math.sin(a)*6,Math.cos(a)*6,.9,.9,h)}
    if(s.k==='shrine'){K.add(box(.8,4,.8),'#e2ddd0',{p:[0,2,0],j:.05});K.circ(0,0,.6)}}
  else if(s.k==='depot'||s.k==='wreck'){const K=kit(BW,x,z,R()*TAU);cart(K,0,0,.3,R()*1e4|0);for(let i=0;i<6;i++){const a=R()*TAU,r=2+R()*4;crate(K,Math.sin(a)*r,Math.cos(a)*r,R(),.7+R()*.5,0,R()*1e4|0)}for(let i=0;i<3;i++)barrel(K,R()*6-3,R()*6-3,1,R()*1e4|0);if(s.k==='depot')banner(x+4,z+3)}
  else if(s.k==='mine'||s.k==='cave'){const K=kit(BW,x,z,R()*TAU);K.add(dod(4),BB.rock,{p:[0,0,-2],s:[1.4,.9,1.1],j:.4,v:.08});K.add(box(2.4,2.8,1),'#141214',{p:[0,1.2,1.6]});K.box(0,-2,6,5,4);
    if(s.k==='mine'){for(const sx of[-1,1])K.add(box(.25,3,.25),PAL.timber,{p:[sx*1.35,1.4,2.2]});K.add(box(3,.25,.3),PAL.timber,{p:[0,2.9,2.2]})}}
  else if(s.k==='watchpost'){watchtower(x,z,s.id*7);banner(x+3,z+3)}}
// who lives in a square: squads at camps and in G.P.T.'s land, packs and sleepers in the wild
function nlSpawns(c,W){const CH=NL.CH,cx=c.x0+CH/2,cz=c.z0+CH/2,R=W.chunkRng(c.i,c.j,77),lvl=W.north(cz),terr=W.terrAt(cx,cz),bio=W.biome(cx,cz);
  if(Math.hypot(cx-W.spawn.x,cz-W.spawn.z)<110)return;
  // after the war only the wild remains: wolves, boars and the odd band of bandits
  if(Endgame.won()){let gi=0;const g=(fn)=>{const id=c.k+':w'+(gi++);if(NL.cleared.has(id))return;const sq=fn();sq.id=id;for(const m of sq.m){m.chunk=c.k;m.group=sq}c.foes.push(...sq.m)};
    if(R()<.12){const x=c.x0+8+R()*(CH-16),z=c.z0+8+R()*(CH-16);if(W.h(x,z)>W.WATER+.3&&!W.siteAt(x,z,2)){const k=R();g(()=>spawnPack(k<.5?'wolf':k<.8?'boar':'bandit',x,z,lvl,k<.5?2+Math.floor(R()*3):k<.8?1:3,R))}}return}
  let gi=0;const grp=(fn)=>{const id=c.k+':'+(gi++);if(NL.cleared.has(id))return;const sq=fn();if(!sq)return;sq.id=id;for(const m of sq.m){m.chunk=c.k;m.group=sq}c.foes.push(...sq.m)};
  const spot=()=>{for(let t=0;t<10;t++){const x=c.x0+8+R()*(CH-16),z=c.z0+8+R()*(CH-16);if(W.h(x,z)>W.WATER+.3&&!W.siteAt(x,z,34)&&!(Giant.on(W,x,z)&&(W.giant.kind!=='table'||Math.abs(W.h(x+2,z)-W.h(x-2,z))+Math.abs(W.h(x,z+2)-W.h(x,z-2))>2.4)))return[x,z]}return null};
  for(const s of W.sites){if(!(s.x>=c.x0&&s.x<c.x0+CH&&s.z>=c.z0&&s.z<c.z0+CH))continue;
    if(s.k==='camp'||s.k==='depot'||s.k==='watchpost')grp(()=>spawnSquad(s.x+4,s.z+4,lvl,R));
    if(s.k==='stronghold'){grp(()=>spawnSquad(s.x+6,s.z+(W.ru===2?9:0),lvl+.2,R,6));if(!(W.ru===2&&Places.own(s.herald)))grp(()=>spawnSquad(s.x-6,s.z+5,lvl+.2,R,5))}
    if(s.k==='village'&&terr.owner!=='party'){const st=Burn.state(s);
      if(st==='untouched'){grp(()=>spawnSquad(s.x+5,s.z-5,lvl,R,2));grp(()=>spawnPack('sleeper',s.x,s.z,lvl,2+Math.floor(R()*3),R))}
      else if(st==='burning')grp(()=>{const q=spawnCrew(s.x+4,s.z+4,lvl,R);q.crew=s.id;return q});
      else if(st==='ash'&&R()<.6)grp(()=>spawnPack('bandit',s.x+6,s.z+5,lvl,2+Math.floor(R()*2),R))}}
  // the guards at a held town's gates
  for(const t of W.towns)if(terr.owner!=='party'&&W.terrAt(cx,cz).site===t.id)for(const a of townPlan(t,W).gates){const x=t.x+Math.sin(a)*54,z=t.z+Math.cos(a)*54;if(x>=c.x0&&x<c.x0+CH&&z>=c.z0&&z<c.z0+CH)if(!t.warden||t.warden!=='tam'&&t.warden!=='nan'&&!(Places.w(t.warden)&&Places.w(t.warden).fight))grp(()=>spawnSquad(x,z,lvl,R,2))}
  // (and nothing else in or right outside a town)
  if(W.towns.some(t=>Math.hypot(cx-t.x,cz-t.z)<112))return;
  const own=terr.owner,pSquad=own==='gpt'?.16+lvl*.2:own==='contested'?.12:.03;
  if(R()<pSquad){const p=spot();if(p)grp(()=>spawnSquad(p[0],p[1],lvl,R))}
  if(bio!=='marsh'&&R()<(bio==='desert'?.05:.1)){const p=spot();if(p)grp(()=>spawnPack('wolf',p[0],p[1],lvl,2+Math.floor(R()*3),R))}
  if((bio==='orchard'||bio==='pine')&&R()<.07){const p=spot();if(p)grp(()=>spawnPack('boar',p[0],p[1],lvl,1,R))}
  if(bio==='marsh'&&R()<.25){const p=spot();if(p)grp(()=>spawnPack('sleeper',p[0],p[1],lvl,2+Math.floor(R()*3),R))}
  if(own!=='gpt'&&W.roadDist(cx,cz)<30&&R()<.08){const p=spot();if(p)grp(()=>spawnPack('bandit',p[0],p[1],lvl,2+Math.floor(R()*2),R))}}

// Kindlewick's north gate: once the Trial is done, it leads to the Northlands
function nlGatePrompt(K){if(Math.abs(P.x)>4.5||P.z>-VR+6||P.z<-VR-2)return null;if(!NL.canEnter())return null;return{t:`<kbd>${K}</kbd>Pass through the north gate`,fn:()=>NL.enter()}}
