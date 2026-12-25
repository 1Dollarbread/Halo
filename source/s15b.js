
/* ===================== The long ice: forty lamps, and the wind =====================
   Ingram's puzzle. Past his ship's bow the frozen sea goes on for a long way, and the road home to Fortywatch is marked on
   it with lamps. It lies far outside the map (x -6560 to -5840, z -7000 to -7500), made from the world's seed. You carry
   one flame. When the wind comes (you can see it coming: the snow starts to run along the ice) it blows the flame out unless
   something is between it and the wind: a wall of snow, a drift, a raised shield, or at least your own back.
     the first stretch   one long path, lamps along it, and walls of snow to hide behind. Near the end the wind turns
     the thin ice        floes and bridges of thin ice: a bridge you have walked on breaks behind you. Light every lamp
     the drifts          the same, but drifts block some bridges. Dig through (they are shelter too), or go round
     the forty           all of it at once, forty lamps, and the little lamps can't give your flame back: one walk
   A lamp you walk past with a flame lights. In the first three, a lit lamp also gives you your flame back. Step into the
   water and you are back at the start of the stretch, and (if nobody else is in it) the ice freezes over again.
   Positions are u (east of x -6200) and v (north of z -7020). Which lamps are lit, which bridges are gone and how much of
   each drift is left are shared by everyone on the ice (net) and not saved; finishing a stretch is ("prog"). */
const IX=-6200,IZ=-7020,inIce=(x,z)=>x<-4500&&x>-6560&&x<-5840&&z<=-7000&&z>-7500;
// the forty, by name, in the order their lamps stand along the road
const FORTY=['Tom Avery','Hal Pell','Jory Quell','Ada Venn','Rook Garrow','Wil Teague','Simmy Lark','Oren Bly','Kit Marrow','Dunstan Hale','Bel Corrigan','Piet Ashdown','Nell Fairly','Abel Strand','Tess Morrow','Gil Harker','Mags Elwin','Lew Thatcher','Corin Pike','Hob Wren','Ivo Saltash','Jem Rudd','Ottilie Crane','Fen Holloway','Bram Tull','Rosa Kettle','Ned Calder','Wynn Ferris','Pip Haddon','Saul Brack','Elsie Doone','Moss Penhallow','Arlo Finch','Cass Werry','Davy Lomax','Hester Lune','Quill Barrow','Tobin Rede','Una Sallow','Will Holt'];
const Ice={in:false,g:null,seed:null,S:[],v:0,F:1,fl:true,part:-1,moving:false,last:null,on:-1,bar:null,
  X:u=>IX+u,Z:v=>IZ-v,U:x=>x-IX,V:z=>IZ-z,
  p(k){return Story.p(k)|0},done(i){return i<3?!!this.p('ingram-r'+i):this.p('ingram')>=3},
  // ----- making it from the seed -----
  // a walk that visits every floe of a cols x rows grid once, from the bottom row to the top
  ham(cols,rows,R,c0){const N=cols*rows,nb=k=>{const i=k%cols,j=Math.floor(k/cols),L=[];if(i>0)L.push(k-1);if(i<cols-1)L.push(k+1);if(j>0)L.push(k-cols);if(j<rows-1)L.push(k+cols);return L},seen=new Uint8Array(N),path=[];let n=0;
    const go=k=>{path.push(k);seen[k]=1;if(path.length===N){if(Math.floor(k/cols)===rows-1)return true}else if(n<30000){const L=nb(k).filter(q=>!seen[q]).map(q=>[nb(q).filter(r=>!seen[r]).length+R()*.9,q]).sort((a,b)=>a[0]-b[0]);for(const[,q]of L){n++;if(go(q))return true}}path.pop();seen[k]=0;return false};
    if(go(c0))return path;const s=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s.push(j*cols+(j%2?cols-1-i:i));return s},
  // floes on a grid, the walk as bridges, a few bridges more that lead astray, drifts, and walls of snow
  field(R,o){const{cols,rows,sx,sy,v0,dec,dr,ddr}=o,N=cols*rows,nodes=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)nodes.push({u:(i-(cols-1)/2)*sx+(R()-.5)*2.2,v:v0+j*sy+(R()-.5)*1.8,r:2.2+R()*.5,i,j});
    const path=this.ham(cols,rows,R,Math.floor(R()*cols)),E=[],has=new Set();for(let k=0;k+1<path.length;k++){const a=path[k],b=path[k+1];E.push({a,b,sol:true,hp:0});has.add(Math.min(a,b)+','+Math.max(a,b))}
    const C=[];for(let k=0;k<N;k++){if(k%cols<cols-1)C.push([k,k+1]);if(k+cols<N)C.push([k,k+cols])}for(let k=C.length-1;k>0;k--){const q=Math.floor(R()*(k+1));[C[k],C[q]]=[C[q],C[k]]}
    for(const[a,b]of C){if(E.length>=path.length-1+dec)break;if(!has.has(a+','+b)){E.push({a,b,sol:false,hp:0});has.add(a+','+b)}}
    // drifts: some on the walk (dig or find another way), some on the bridges that lead astray (shelter, and a temptation)
    const sol=E.filter(e=>e.sol&&e!==E[0]&&e!==E[E.length-1]),bad=E.filter(e=>!e.sol);for(let k=0;k<dr&&sol.length;k++)sol.splice(Math.floor(R()*sol.length),1)[0].hp=5;for(let k=0;k<ddr&&bad.length;k++)bad.splice(Math.floor(R()*bad.length),1)[0].hp=5;
    for(const e of E){const A=nodes[e.a],B=nodes[e.b];e.L=Math.hypot(B.u-A.u,B.v-A.v)}
    return{nodes,E,path,n0:path[0],n1:path[path.length-1],lamps:nodes.map((q,k)=>({u:q.u+.9,v:q.v-.9,k})),cols,rows}},
  make(seed){const R=NLGen.rng(Math.floor(NLGen.hash(seed&65535,seed>>>16,77,9151)*4294967296)),S=[];
    // the start: the shore, a brazier and Ingram
    this.shore={u:0,v:4.5,w:18,d:11};
    {// the first stretch: a winding path of solid ice, lamps at its bends, walls of snow on the windward side
      const pts=[[0,9]];for(let k=1;k<=7;k++)pts.push([(k%2?1:-1)*(6+R()*6),9+k*11.6]);const lamps=pts.slice(1).map(([u,v],k)=>({u:u+(k%2?-1.4:1.4),v,k})),walls=[];
      for(let k=0;k+1<pts.length;k++){const[a,b]=[pts[k],pts[k+1]],th=Math.atan2(b[0]-a[0],b[1]-a[1]),ry=th-Math.PI/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nu=-Math.cos(th),nv=Math.sin(th),side=nu<0?1:-1,at=(f,o)=>[a[0]+(b[0]-a[0])*f+nu*side*o,a[1]+(b[1]-a[1])*f+nv*side*o];{const[u,v]=at(.5,3.3);walls.push({u,v,ry,w:Math.min(3.8,l*.4),d:.9,h:1.7})}if(k>=4){const[u,v]=at(.78,-3.3);walls.push({u,v,ry,w:Math.min(3,l*.3),d:.9,h:1.7})}}
      // a wall that would stand on another bend of the path is left out
      for(let n=walls.length-1;n>=0;n--){const w=walls[n];let bad=false;for(let k=0;k+1<pts.length&&!bad;k++)for(let f=0;f<=1;f+=.05){const a=pts[k],b=pts[k+1];if(this.inBox(w,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,2.1)){bad=true;break}}if(bad)walls.splice(n,1)}
      S.push({i:0,kind:'path',pts,lamps,walls,W:.85,v0:6,v1:96,base:-Math.PI/2,entry:{u:0,v:4.5,w:18,d:11},exit:{u:pts[7][0],v:pts[7][1]+3,w:7,d:5}})}
    const mk=(i,o,base,ent,ex)=>{const f=this.field(R,o),walls=[];
      // a wall of snow beside most floes, on whichever side the wind most often comes from in this stretch
      const ang=(A,B)=>Math.atan2(B.u-A.u,-(B.v-A.v)),hits=w=>f.E.some(e=>{const A=f.nodes[e.a],B=f.nodes[e.b];for(let t=0;t<=1;t+=.05)if(this.inBox(w,A.u+(B.u-A.u)*t,A.v+(B.v-A.v)*t,1))return true;return false})||f.nodes.some(n=>this.inBox(w,n.u,n.v,n.r-.3));
      f.nodes.forEach((q,n)=>{if(R()>=(i===3?.8:.65))return;const out=f.E.filter(e=>e.a===n||e.b===n).map(e=>ang(q,f.nodes[e.a===n?e.b:e.a]));for(let tries=0;tries<6;tries++){const a=base+(i===3?Math.floor(R()*4)*Math.PI/2+.4*(R()-.5):(R()-.5)*1.4);if(out.some(b=>Math.abs(angD(a,b))<.75))continue;const d=q.r+.75,w={u:q.u+Math.sin(a)*d,v:q.v-Math.cos(a)*d,ry:-a,w:2.4+R()*.6,d:.8,h:1.6};if(hits(w))continue;walls.push(w);break}});
      S.push(Object.assign(f,{i,kind:'field',walls,base,v0:ent.v-ent.d/2,v1:ex.v+ex.d/2,entry:ent,exit:ex}))};
    mk(1,{cols:3,rows:3,sx:11,sy:10.5,v0:111,dec:3,dr:0,ddr:0},-Math.PI*.25,{u:0,v:101,w:14,d:6},{u:0,v:141,w:14,d:6});
    mk(2,{cols:3,rows:4,sx:11,sy:10.5,v0:162,dec:3,dr:2,ddr:1},Math.PI*.5,{u:0,v:152,w:14,d:6},{u:0,v:202.5,w:14,d:6});
    mk(3,{cols:5,rows:8,sx:8.4,sy:8.6,v0:223,dec:6,dr:3,ddr:1},0,{u:0,v:213,w:20,d:6},{u:0,v:293,w:20,d:9});
    // the ice between one stretch and the next only holds once the stretch before it is done
    this.gate=[[[S[0].exit.u,S[0].exit.v],[0,98.5]],[[0,143.5],[0,149.5]],[[0,205],[0,210.5]]];for(const g of this.gate)g.push(3);this.S=S;this.reset(-1)},
  // every stretch dark and frozen over again (or just one)
  reset(i){if(i<0||i===3)this.cp=null;for(const s of this.S){if(i>=0&&s.i!==i)continue;s.lit=s.lamps.map(()=>0);if(s.E)for(const e of s.E){e.gone=0;e.mid=0;e.d=e.hp}}},
  // ----- what everyone on the ice should agree on -----
  pack(){return{v:this.v,l:this.S.map(s=>s.lit.join('')).join('|'),b:this.S.map(s=>s.E?s.E.map(e=>e.gone?1:0).join(''):'').join('|'),d:this.S.map(s=>s.E?s.E.map(e=>Math.max(0,Math.ceil(e.d))).join(''):'').join('|')}},
  tell(to){for(const[id,a]of NLNet.north())if((!to||to===id)&&inIce(a.x,a.z))NLNet.send(id,'ingram',this.pack())},
  heard(e,from){if(!this.in||!this.S.length)return;if(e.ask){this.tell(from);return}const v=+e.v||0;if(v<=this.v||typeof e.l!=='string')return;const L=e.l.split('|'),B=String(e.b||'').split('|'),D=String(e.d||'').split('|');if(L.length!==this.S.length)return;this.v=v;
    this.S.forEach((s,i)=>{const l=L[i]||'';s.lit=s.lamps.map((_,k)=>l[k]==='1'?1:0);if(s.E)s.E.forEach((q,k)=>{q.gone=(B[i]||'')[k]==='1'?1:0;const n=+((D[i]||'')[k]);q.d=isFinite(n)?Math.min(q.hp,n):q.d})})},
  changed(){this.v++;this.tell()},
  // ----- where you can stand -----
  rect(q,u,v,m=0){return Math.abs(u-q.u)<q.w/2+m&&Math.abs(v-q.v)<q.d/2+m},
  seg(u,v,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((u-a[0])*dx+(v-a[1])*dz)/l2,0,1),x=a[0]+dx*t-u,z=a[1]+dz*t-v;return[Math.sqrt(x*x+z*z),t]},
  open(s,e){return this.done(s.i)||!e.gone},
  // what is under this point: 'shelf', 'path', a floe {n}, a bridge {e,t}, or nothing (water)
  under(u,v,m=0){if(this.rect(this.shore,u,v,m))return{k:'shelf'};for(let g=0;g<3;g++)if(this.done(g)){const G=this.gate[g];if(this.seg(u,v,G[0],G[1])[0]<G[2]/2+m)return{k:'shelf'}}
    for(const s of this.S){if(v<s.v0-6||v>s.v1+6)continue;if(this.rect(s.entry,u,v,m)||this.rect(s.exit,u,v,m))return{k:'shelf',s};
      if(s.kind==='path'){for(let k=0;k+1<s.pts.length;k++)if(this.seg(u,v,s.pts[k],s.pts[k+1])[0]<2+m)return{k:'path',s};continue}
      for(let n=0;n<s.nodes.length;n++){const q=s.nodes[n];if(Math.hypot(u-q.u,v-q.v)<q.r+m)return{k:'floe',s,n}}
      for(const e of s.E){if(!this.open(s,e))continue;const A=s.nodes[e.a],B=s.nodes[e.b],[d,t]=this.seg(u,v,[A.u,A.v],[B.u,B.v]);if(d<.85+m)return{k:'bridge',s,e,t}}
      // the thick ice from the shelves to the first floe and from the last one
      const en=s.nodes[s.n0],ex=s.nodes[s.n1];if(this.seg(u,v,[s.entry.u,s.entry.v],[en.u,en.v])[0]<1.1+m||this.seg(u,v,[ex.u,ex.v],[s.exit.u,s.exit.v])[0]<1.1+m)return{k:'shelf',s}}return null},
  step(x,z){const u=this.U(x),v=this.V(z),q=this.under(u,v);return!q?-.75:q.k==='bridge'?.16:q.k==='floe'?.28:.32},
  // walls of snow and drifts are solid; everything else is ice or water
  wallsNear(v){const L=[];for(const s of this.S){if(v<s.v0-12||v>s.v1+12)continue;for(const w of s.walls)L.push(w);if(s.E)for(const e of s.E){if(e.d>0&&!this.done(s.i)){const A=s.nodes[e.a],B=s.nodes[e.b];L.push({u:(A.u+B.u)/2,v:(A.v+B.v)/2,ry:Math.atan2(B.u-A.u,B.v-A.v),w:1.9,d:1.5+e.d*.12,h:.9+e.d*.18,drift:e})}}}return L},
  inBox(w,u,v,pad=0){const c=Math.cos(w.ry),s=Math.sin(w.ry),du=u-w.u,dv=v-w.v,a=du*c-dv*s,b=du*s+dv*c;return Math.abs(a)<w.w/2+pad&&Math.abs(b)<w.d/2+pad?[a,b]:null},
  push(o,rad){if(!this.S.length)return;const u=this.U(o.x),v=this.V(o.z);for(const w of this.wallsNear(v)){const q=this.inBox(w,u,v,rad);if(!q)continue;const c=Math.cos(w.ry),s=Math.sin(w.ry),ea=w.w/2+rad-Math.abs(q[0]),eb=w.d/2+rad-Math.abs(q[1]);let a=q[0],b=q[1];if(ea<eb)a=Math.sign(a||1)*(w.w/2+rad);else b=Math.sign(b||1)*(w.d/2+rad);o.x=this.X(w.u+a*c+b*s);o.z=this.Z(w.v-a*s+b*c)}},
  solid(x,y,z,pad){if(!this.S.length)return false;const u=this.U(x),v=this.V(z);for(const w of this.wallsNear(v))if(y<3.3+w.h&&this.inBox(w,u,v,pad||0))return true;return false},
  // ----- the wind: the same gusts for everyone, from the clock -----
  clock(){return Date.now()/1000+(this.skew||0)},
  wind(i){const C=i===3?9:10.5,T=this.clock(),k=Math.floor(T/C),t=T-k*C,h=NLGen.hash(k,i,this.seed&65535,4417),gl=(i===3?2.3:2.5)+h*1.3,w0=C-gl-1.7,s=this.S[i];if(!s)return null;let a=s.base;
    if(i===0)a=Math.PI*(P&&this.V(P.z)>58?(k%2?.5:-.5):-.5);else if(i===3)a=Math.floor(NLGen.hash(k,7,this.seed&65535,881)*4)*Math.PI/2;else a+=(h-.5)*.6;
    const ph=t<w0?'calm':t<C-gl?'warn':'gust';return{ph,a,wx:Math.sin(a),wz:-Math.cos(a),k:i===1?.75:1,t:ph==='warn'?(t-w0)/1.7:ph==='gust'?(t-(C-gl))/gl:0,left:C-t}},
  // is the flame out of the wind here? 1 sheltered, .7 your back to it, 0 out in it
  cover(u,v,W){if(Stand.mine())return 1;if(P.blk&&Math.abs(angD(P.r,W.a))<1.05)return 1;for(const w of this.wallsNear(v))for(let d=.6;d<=3.6;d+=.6)if(this.inBox(w,u+W.wx*d,v+W.wz*d,.05))return 1;const sp=Math.hypot(P.vx||0,P.vz||0);return Math.abs(angD(P.r,W.a+Math.PI))<.9&&sp<3.2?.7:0},
  // ----- in and out -----
  fade(fn){if(this.moving)return;this.moving=true;const f=$('fade');f.classList.add('on');P.vx=P.vz=0;setTimeout(()=>{this.moving=false;fn();this.last=[P.x,P.z];f.classList.remove('on')},850)},
  put(u,v,r=Math.PI){P.x=this.X(u);P.z=this.Z(v);P.vx=P.vz=0;P.r=r;P.y=H(P.x,P.z);P.lock=null;P.act='idle';this.last=[P.x,P.z];camS.yaw=r+Math.PI;camS.pitch=.3;camS.init=false},
  crowd(i){return NLNet.north().some(([,a])=>inIce(a.x,a.z)&&(i==null||this.at(this.V(a.z))===i))},
  at(v){for(const s of this.S)if(v>=s.v0-3&&v<=s.v1+3)return s.i;return-1},
  start(){const r=[0,1,2].map(i=>this.done(i));return this.done(3)?[0,293]:r[2]?[0,213]:r[1]?[0,152]:r[0]?[0,101]:[0,3]},
  enter(){if(Horse.riding)Horse.dismount();this.fade(()=>{if(!Ingram.is())return;if(this.seed!==NL.W.seed||!this.g){this.drop();this.seed=NL.W.seed;this.make(this.seed);this.build()}this.in=INGP.in=true;this.arm();if(!this.crowd())this.reset(-1),this.v=0;else for(const[id,a]of NLNet.north())if(inIce(a.x,a.z))NLNet.send(id,'ingram',{ask:1});
    this.put(...this.start());this.F=1;this.fl=true;this.part=-1;this.g.visible=true;this.hand(true);Missions.cacheKey='';this.light();const r=[0,1,2].map(i=>this.done(i));
    showBanner('The long ice',this.done(3)?'Forty lamps, burning all the way to the horizon.':r[2]?'All forty now. One flame, start to finish.':r[1]?'The drifts have come in across the bridges.':r[0]?'The ice gets thinner from here.':'Keep the wind off the flame.',5400,'#bcd4e6')})},
  leave(){this.fade(()=>{if(!this.in)return;this.out();P.x=IGR.x+IICE[0]+.5;P.z=IGR.z+IICE[1]+2.5;P.r=Math.PI;camS.yaw=0;camS.pitch=.2;camS.init=false;NL.stream(true);P.y=H(P.x,P.z);Ingram.home()})},
  out(){this.in=INGP.in=false;this.hand(false);SKY.sun.setRGB(1.4,1,.68);if(this.g)this.g.visible=false;if(this.bar)this.bar.style.display='none';Missions.cacheKey=''},
  wipe(){this.v=0;this.last=null;if(NL.W&&this.seed===NL.W.seed&&this.S.length){this.reset(-1);return}this.drop();this.seed=null;this.S=[]},
  drop(){if(this.g){scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.g=null}},
  // the flame you carry, in your left hand
  hand(on){if(!pr)return;if(on&&!this.lamp){this.lamp=ingLamp();this.lamp.scale.setScalar(1.3);pr.L.hand.add(this.lamp);this.lamp.position.set(0,-.08,.06)}if(this.lamp)this.lamp.visible=on},
  // where Ingram waits: on the shore, by the brazier
  seat(n){n.way=null;n.x=this.X(-3.2);n.z=this.Z(5.6);n.ry=dampAng(n.ry,Math.atan2(P.x-n.x,P.z-n.z),2,1/60);n.r.root.position.set(n.x,H(n.x,n.z),n.z);n.r.root.rotation.y=n.ry},
  area(){const s=this.S[this.part];return!s?'The edge of the ice':['The first stretch','The thin ice','The drifts','The forty'][s.i]},
  // ----- building it -----
  build(){const g=this.g=new THREE.Group();scene.add(g);const L=[],W=[],q=(geo,c,o)=>L.push(part(geo,c,o)),y0=3;
    {const w=new THREE.Mesh(new THREE.PlaneGeometry(900,520),new THREE.MeshStandardMaterial({color:'#1a2731',roughness:.12,metalness:.35}));w.rotation.x=-Math.PI/2;w.position.set(IX,y0-.45,IZ-250);g.add(w)}
    const slab=(u,v,w,d,c='#e6eef3',h=.5)=>{q(box(w,h,d),c,{p:[u,y0+.32-h/2,-v],v:.04});for(let i=0;i<Math.ceil(w*d/14);i++)q(ico(.8+Math.random()*.7,1),'#f2f6f8',{p:[u+(Math.random()-.5)*w*.9,y0+.32,-(v+(Math.random()-.5)*d*.9)],s:[1.4,.25,1.1],j:.1})};
    slab(this.shore.u,this.shore.v,this.shore.w,this.shore.d);
    // the brazier and the stool by it
    q(box(.6,.45,.6),'#6a5440',{p:[-2.4,y0+.55,-6.6]});
    // braziers, and at the start of each stretch a post with a little bell: ring it to start the stretch again
    this.fx=[];for(const[a,b]of this.fires()){q(cyl(.5,.35,.6,8),'#2d2a28',{p:[a,y0+.95,-b]});q(cyl(.08,.1,.7,6),'#2d2a28',{p:[a,y0+.5,-b]});for(let i=0;i<3;i++)q(box(.5,.12,.12),'#3a2c20',{p:[a,y0+1.2,-b],r:[0,i*1.05,.3]});this.fx.push([a,b])}
    for(const s of this.S.slice(1)){const e=s.entry,a=e.u+e.w/2-1.6,b=e.v-e.d/2+1.2;q(cyl(.07,.09,2.2,6),'#4a3c2e',{p:[a,y0+1.4,-b]});q(box(.6,.08,.08),'#4a3c2e',{p:[a+.25,y0+2.45,-b]});q(cyl(.1,.2,.26,8),'#a8893f',{p:[a+.48,y0+2.25,-b]})}
    for(const s of this.S){slab(s.entry.u,s.entry.v,s.entry.w,s.entry.d);slab(s.exit.u,s.exit.v,s.exit.w,s.exit.d);
      if(s.kind==='path'){for(let k=0;k+1<s.pts.length;k++){const[a,b]=[s.pts[k],s.pts[k+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]);q(box(4,.5,l+1.2),'#dfe9ef',{p:[(a[0]+b[0])/2,y0+.07,-(a[1]+b[1])/2],r:[0,-ry,0],v:.04});q(cyl(2,2,.5,10),'#dfe9ef',{p:[b[0],y0+.07,-b[1]]})}}
      else{for(const n of s.nodes){q(cyl(n.r,n.r*1.08,.55,11),'#dde8ee',{p:[n.u,y0+.03,-n.v],j:.12,v:.05});q(ico(n.r*.8,1),'#eef4f7',{p:[n.u+.3,y0+.3,-n.v],s:[1,.12,1],j:.08})}
        const en=s.nodes[s.n0],ex=s.nodes[s.n1];for(const[a,b]of[[[s.entry.u,s.entry.v],[en.u,en.v]],[[ex.u,ex.v],[s.exit.u,s.exit.v]]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]);q(box(2.2,.5,l),'#dfe9ef',{p:[(a[0]+b[0])/2,y0+.07,-(a[1]+b[1])/2],r:[0,-ry,0]})}}
      // walls of snow: a heaped bank, sometimes an old sledge on its side, sometimes a shield stood up in the snow
      for(const w of s.walls){const R=mulberry(Math.floor(w.u*31+w.v*17)),pick=R(),c=Math.cos(w.ry),sn=Math.sin(w.ry),at=(a,b,y)=>[w.u+a*c+b*sn,y,-(w.v-a*sn+b*c)];
        if(pick<.7){for(let i=0;i<4;i++){const a=(i-1.5)*w.w/4;q(ico(1,1),'#f1f5f7',{p:at(a,0,y0+.3),s:[w.w/3.4,w.h*(.7+R()*.35),w.d*.9],r:[0,-w.ry,0],j:.12,v:.03})}}
        else if(pick<.88){q(box(w.w,.12,w.h*.8),'#5a4632',{p:at(0,.1,y0+.35+w.h*.4),r:[Math.PI/2,-w.ry,0]});q(box(w.w,.5,.5),'#f1f5f7',{p:at(0,.4,y0+.55),r:[0,-w.ry,0]});for(const s2 of[-1,1])q(box(.1,.1,w.h),'#4a3a2b',{p:at(s2*w.w*.4,-.1,y0+.4+w.h*.5),r:[0,-w.ry,0]})}
        else{for(let i=0;i<3;i++){const a=(i-1)*.95;q(cbox4(.9,1.3,.08),i===1?'#6b7a88':'#5c6a76',{p:at(a,0,y0+.85),r:[-.12+R()*.1,-w.ry,(R()-.5)*.3]});q(ico(.14,1),'#a9965a',{p:at(a,.06,y0+.9),s:[1,1,.5],r:[0,-w.ry,0]})}q(box(w.w,.45,.7),'#f1f5f7',{p:at(0,0,y0+.4),r:[0,-w.ry,0]})}}
      // the lamps: a short iron post and a little glass head
      for(const l of s.lamps)W.push(part(cyl(.05,.07,1.25,6),'#3d3733',{p:[l.u,y0+.32+.62,-l.v]}),part(box(.22,.26,.22),'#2f2a26',{p:[l.u,y0+.32+1.35,-l.v]}),part(cone(.18,.18,4),'#2a2522',{p:[l.u,y0+.32+1.57,-l.v],r:[0,Math.PI/4,0]}),part(box(.16,.18,.16),'#a8b4ba',{p:[l.u,y0+.32+1.33,-l.v]}))}
    {const m=propMesh(L);m.receiveShadow=true;g.add(m);const w=propMesh(W);g.add(w)}
    // the ice between stretches: there only once the stretch before is done
    this.gm=this.gate.map(G=>{const[a,b]=G,l=Math.hypot(b[0]-a[0],b[1]-a[1])+1,ry=Math.atan2(b[0]-a[0],b[1]-a[1]),m=propMesh([part(box(G[2],.5,l),'#e2ebf0',{p:[0,0,0]})]);m.position.set((a[0]+b[0])/2,y0+.07,-(a[1]+b[1])/2);m.rotation.y=-ry;g.add(m);return m});
    // bridges of thin ice, each its own copy so it can crack and go under
    const bg=box(1.7,.24,1);this.bm=[];for(const s of this.S){if(!s.E)continue;const M2=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#b5ccd9',roughness:.2,metalness:.05,transparent:true,opacity:.9}),s.E.length),D=new THREE.InstancedMesh(ico(1,1),new THREE.MeshLambertMaterial({color:'#f4f7f9',flatShading:true}),s.E.length);M2.frustumCulled=D.frustumCulled=false;M2.receiveShadow=true;g.add(M2,D);s.M=M2;s.D=D;for(const e of s.E)e.y=0;this.place(s)}
    // flames and glows for every lamp, lit or not
    this.lf=[];for(const s of this.S){const F=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,1),M.flame,s.lamps.length);F.frustumCulled=false;g.add(F);s.F=F;s.gl=s.lamps.map(l=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.8,.34),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85}));h.scale.setScalar(2.2);h.position.set(this.X(l.u),y0+1.65,this.Z(l.v));h.visible=false;g.add(h);return h})}
    this.shift()},
  // everything above was laid out in u, -v: move it to where the ice really is
  shift(){for(const o of this.g.children){if(o.isSprite)continue;if(o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===900)continue;if(o.isInstancedMesh)continue;o.position.x+=IX;o.position.z+=IZ}},
  place(s){const o=new THREE.Object3D(),done=this.done(s.i);s.E.forEach((e,k)=>{const A=s.nodes[e.a],B=s.nodes[e.b],open=done||!e.gone;e.y=damp(e.y||0,open?0:-1.4,3,1/60);o.position.set(this.X((A.u+B.u)/2),3+.14+e.y,this.Z((A.v+B.v)/2));o.rotation.set(0,-Math.atan2(B.u-A.u,B.v-A.v),open?0:.35*(-e.y));o.scale.set(1,1,Math.max(.01,e.L-.4));o.updateMatrix();s.M.setMatrixAt(k,o.matrix);
    const d=done?0:Math.max(0,e.d);o.position.y=3+.2;o.rotation.set(0,o.rotation.y,0);o.scale.set(1.15*Math.min(1,d/2.5+.25)*(d>0?1:0)+1e-3,.55*(.35+d*.13),.95*(d>0?1:0)+1e-3);o.updateMatrix();s.D.setMatrixAt(k,o.matrix)});s.M.instanceMatrix.needsUpdate=s.D.instanceMatrix.needsUpdate=true},
  lamps(s,time){const o=new THREE.Object3D(),all=this.done(s.i);s.lamps.forEach((l,k)=>{const on=all||s.lit[k];o.position.set(this.X(l.u),3+.32+1.35,this.Z(l.v));o.scale.set(on?1:1e-3,on?1.4+Math.sin(time*11+k)*.15:1e-3,on?1:1e-3);o.updateMatrix();s.F.setMatrixAt(k,o.matrix);const h=s.gl[k];h.visible=!!on;if(on)h.material.opacity=.72+Math.sin(time*8+k*1.7)*.08});s.F.instanceMatrix.needsUpdate=true},
  light(dt=1/60){const won=this.done(3),f=won?[.2,.23,.3]:[.13,.16,.22],k=this.lk=this.lk||{f:[...f]};for(let i=0;i<3;i++)k.f[i]=damp(k.f[i],f[i],2,dt);SKY.sun.setRGB(.7,.6,.55);W_.sun.color.setRGB(.7,.76,.9);W_.sun.intensity=.55;W_.hemi.color.setRGB(.42,.5,.66);W_.hemi.groundColor.setRGB(.2,.23,.3);scene.fog.color.setRGB(...k.f);SKY.fog.setRGB(...k.f);SKY.hor.setRGB(k.f[0]*1.25,k.f[1]*1.25,k.f[2]*1.2);SKY.zen.setRGB(k.f[0]*.4,k.f[1]*.45,k.f[2]*.65);scene.fog.density=won?.011:.017;if(Air.mesh)Air.mesh.visible=false},
  // ----- what you can do -----
  prompt(K){const k=t=>`<kbd>${K}</kbd>${t}`,u=this.U(P.x),v=this.V(P.z),near=(a,b,r)=>Math.hypot(u-a,v-b)<r;if(this.moving)return{t:'',fn:()=>{}};
    if(near(0,.6,3.2))return{t:k('Go back to the ship'),fn:()=>this.leave()};if(this.done(3)&&near(0,293,4))return{t:k('Go back to the ship'),fn:()=>this.leave()};
    if(this.cp&&this.backed!=null&&this.S[3]&&!this.done(3)){const n=this.S[3].nodes[this.backed];if(n&&near(n.u,n.v,n.r+.4))return{t:k('Start the forty from the very beginning <small>if there\u2019s no way on from here</small>'),fn:()=>this.again(3)}}
    for(const s of this.S){if(s.i===0||this.done(s.i))continue;const e=s.entry;if(near(e.u+e.w/2-1.6,e.v-e.d/2+1.2,1.8)&&this.busy(s))return{t:k('Start this stretch again <small>the ice freezes over</small>'),fn:()=>this.again(s.i)}}return null},
  // a brazier on the shore and at the start of each stretch
  fires(){return[[2.4,5],...this.S.slice(1).map(s=>[s.entry.u-s.entry.w/2+1.4,s.entry.v])]},
  busy(s){return s.lit.some(Boolean)||(s.E&&s.E.some(e=>e.gone||e.d<e.hp))},
  // Ingram's old shield, for anyone who comes out without one
  arm(){if(Gear.arm())return;const L=Gear.sh();L.push({t:'kite',d:WPN.kite.dur});save.nl.shOn=L.length-1;persist();Wpn.dress();Wpn.hud(true);showBanner('Ingram\u2019s old shield','\u201cYou\u2019ll want this out there. Face the wind and hold it up: C.\u201d',4600,'#bcd4e6')},
  // the shield takes the gust, and the frost gets into it: a point of wear every 1.6 seconds
  frost(dt){const a=Gear.arm();if(!a)return;this.fw=(this.fw||0)+dt;if(this.fw<1.6)return;this.fw-=1.6;const W=WPN[a.t],f0=a.d/W.dur;Gear.wearShield(1);const b=Gear.arm();Snd.tone('sine',1900+Math.random()*600,1500,.12,.03,.2);emit(P.x+Math.sin(P.r)*.55,P.y+1.2,P.z+Math.cos(P.r)*.55,{n:6,c:[1.6,1.8,2],sp:1.2,up:.4,life:.5,size:.07,grav:1});if(!b||b!==a)return;const f=b.d/W.dur;if(f0>=.5&&f<.5)callout('The frost is getting into your shield.');else if(f0>=.25&&f<.25){Snd.crack();callout('Your shield is cracking in the cold!')}},
  // back to the last ten lamps in the forty: those lamps lit, those bridges gone, standing where you lit the tenth
  back(say){const c=this.cp,s=this.S[3];if(!c||!s)return this.again(3);this.fade(()=>{s.lit=[...c.lit];s.E.forEach((e,j)=>{e.gone=c.E[j][0];e.d=c.E[j][1];e.mid=0});this.changed();const n=s.nodes[c.k];this.put(n.u,n.v);this.F=c.F;this.fl=true;this.backed=c.k;callout(say||'The flame catches again.')})},
  again(i){this.backed=null;this.fade(()=>{this.reset(i);this.changed();const s=this.S[i];this.put(s.entry.u,s.entry.v);this.F=1;this.fl=true;Snd.crack();callout('The ice creaks, and freezes over.')})},
  strike(x,z,k){if(!this.in)return;const u=this.U(x),v=this.V(z);for(const s of this.S){if(!s.E||this.done(s.i))continue;for(const e of s.E){if(e.d<=0)continue;const A=s.nodes[e.a],B=s.nodes[e.b],mu=(A.u+B.u)/2,mv=(A.v+B.v)/2;if(Math.hypot(u-mu,v-mv)>2.2+(k>8?1.6:0))continue;
      e.d=Math.max(0,e.d-(k>8?99:k>1?2.5:1));emit(x,3.6,z,{n:22,c:[1.6,1.7,1.8],sp:4,up:2.2,life:.8,size:.22,grav:6,spread:.6});Snd.noise(.25,900,300,.8,.12,'lowpass',.1);if(e.d<=0){callout('Dug through.');Snd.straw?.(true,1)}this.changed();return}}},
  // the flame goes out: in the forty that ends the walk (unless a friend is still carrying one)
  douse(s){this.fl=false;this.F=0;Snd.noise(.6,2200,400,.6,.14,'highpass',.1);Snd.tone('sine',220,110,.6,.06,.4);emit(P.x,P.y+1,P.z,{n:14,c:[.6,.6,.62],sp:.6,up:1.4,life:1.4,size:.24,grav:-.5});
    if(s&&s.i===3&&!this.done(3)){if(this.crowd(3)){callout('Your flame is out. Your friends still have theirs.');return}if(this.cp){showBanner('The flame is out','Back to where you last had ten.',3600,'#bcd4e6');setTimeout(()=>this.back(),1200);return}showBanner('The flame is out','Every lamp goes dark with it. From the start of the forty, once more.',4200,'#bcd4e6');setTimeout(()=>this.again(3),1200);return}
    callout(s&&s.lit.some(Boolean)?'Out. A lit lamp will give it back.':'Out. The brazier at the start will give it back.')},
  // into the water
  fall(){if(this.moving)return;Snd.noise(.9,800,120,.6,.3,'lowpass',.3);Snd.tone('sine',140,60,.7,.12,.3);emit(P.x,3,P.z,{n:40,c:[1.1,1.3,1.5],sp:4,up:3,life:.9,size:.2,grav:9});const i=this.at(this.V(P.z)),s=this.S[Math.max(0,i)];if(s&&s.i===3&&this.cp&&!this.done(3)&&!this.crowd(3)){this.back('Cold. Very cold. Back to where you last had ten.');return}
    this.fade(()=>{if(s&&!this.done(s.i)&&!this.crowd(s.i)&&s.i>0){this.reset(s.i);this.changed()}const e=s?s.entry:this.shore;this.put(e.u,e.v);this.F=1;this.fl=true;callout(s&&s.i>0&&!this.done(s.i)?'Cold. Very cold. And the ice has closed over again.':'Cold. Very cold.')})},
  // ----- every frame -----
  update(dt,time){if(this.in&&!inIce(P.x,P.z)&&!this.moving)this.out();if(!this.in||!this.g)return;const play=G.mode==='play'&&!Dlg.on,u=this.U(P.x),v=this.V(P.z),i=this.at(v),s=this.S[i];if(play)this.light(dt);
    if(i!==this.part){const o=this.part;this.part=i;Missions.cacheKey='';if(i>o&&o>=-1&&s&&play&&!this.done(i)){const T=[['The first stretch','When the snow starts to blow, face into it and hold C to raise your shield. Walk past a lamp to light it.'],['The thin ice','A bridge you walk on breaks behind you. Light every lamp.'],['The drifts','Snow across some of the bridges. Dig, or go round.'],['The forty','Every floe once: each bridge breaks behind you. The little lamps won\u2019t relight your flame.']][i];showBanner(T[0],T[1],4800,'#bcd4e6')}}
    for(const S of this.S){if(S.E)this.place(S);this.lamps(S,time)}this.gm.forEach((m,g)=>m.visible=this.done(g));
    for(const[a,b]of this.fx)if(Math.abs(b-v)<70&&Math.random()<dt*24)emit(this.X(a)+(Math.random()-.5)*.5,4.35,this.Z(b)+(Math.random()-.5)*.5,{n:1,c:[3.4,1.4,.4],sp:.3,up:1.8,grav:-1.4,life:.7,size:.3,spread:.2});
    if(!play||this.moving||P.act==='dead')return this.hud(null);
    // into the water?
    if(!this.under(u,v,.45)&&P.act!=='roll'){this.fall();return}
    const q=this.under(u,v);
    // thin ice: once you have been out on the middle of a bridge, it goes when you step off it
    if(q&&q.k==='bridge'){if(q.t>.3&&q.t<.7&&!q.e.mid&&!this.done(q.s.i)){q.e.mid=1;Snd.creak();emit(P.x,3.2,P.z,{n:8,c:[1.2,1.4,1.6],sp:1.5,up:.4,life:.5,size:.1,grav:3})}this.onB=q}
    else if(this.onB){const b=this.onB;this.onB=null;if(b.e.mid&&!this.done(b.s.i)&&!b.e.gone){b.e.gone=1;b.e.mid=0;Snd.crack();Snd.noise(.7,600,140,.7,.16,'lowpass',.2);const A=b.s.nodes[b.e.a],B=b.s.nodes[b.e.b];emit(this.X((A.u+B.u)/2),3.2,this.Z((A.v+B.v)/2),{n:30,c:[1.2,1.4,1.6],sp:3,up:1.5,life:.8,size:.18,grav:8,spread:1.4});this.changed()}else if(b.e.mid)b.e.mid=0}
    // the brazier, and the lamps
    if(Math.hypot(u-2.4,v-5)<2.6)this.arm();
    for(const[a,b]of this.fires())if(Math.hypot(u-a,v-b)<2.2&&this.F<1&&!(s&&s.i===3&&s.lit.some(Boolean)&&!this.crowd(3))){if(!this.fl)Snd.chime();this.F=1;this.fl=true}
    if(s){let n=0;s.lamps.forEach((l,k)=>{if(Math.hypot(u-l.u,v-l.v)>1.9)return;if(s.lit[k]||this.done(s.i)){if(s.i<3&&(!this.fl||this.F<1)){if(!this.fl)callout('Lit again.');this.F=1;this.fl=true}return}if(!this.fl)return;s.lit[k]=1;n++;const c=s.lit.filter(Boolean).length;Snd.tone('sine',330*Math.pow(2,(c%12)/12),330*Math.pow(2,(c%12)/12),1.1,.06,.8);emit(this.X(l.u),4.7,this.Z(l.v),{n:14,c:[3,1.6,.6],sp:1.2,up:1,life:.6,size:.1,grav:-1});if(s.i===3){popNum(this.X(l.u),5.2,this.Z(l.v),FORTY[s.path.indexOf(l.k)]||'','');if(c%10===0&&c<40){this.cp={lit:[...s.lit],E:s.E.map(e=>[e.gone,e.d]),k:l.k,F:Math.max(this.F,.6)};callout(c+' lit. If the flame goes out now, you\u2019ll be back here.')}}else if(s.i<3)this.F=1});if(n)this.changed()}
    // the wind
    const W=s&&!this.done(s.i)?this.wind(i):null;if(W&&W.ph!=='calm'){const g=W.ph==='gust',k=g?1:W.t,dn=[-W.wx,-W.wz];for(let j=0;j<(g?5:2);j++){const a=Math.random()*TAU,r=2+Math.random()*9,x=P.x+Math.sin(a)*r-dn[0]*6,z=P.z-(Math.cos(a)*r-dn[1]*6);emit(x,3.3+Math.random()*(g?1.8:.4),z,{n:1,c:[1.3,1.4,1.5],sp:.2,up:.1,vx:dn[0]*(g?16:7),vz:-dn[1]*(g?16:7),life:1.1,size:g?.12:.08,grav:.3,spread:.4})}
      if(W.ph==='warn'&&this.fl&&(this.told|0)<3&&this.wk!==Math.floor(this.clock()/(i===3?9:10.5))){this.wk=Math.floor(this.clock()/(i===3?9:10.5));this.told=(this.told|0)+1;callout(Gear.arm()?'Here it comes. Face the wind and hold C.':'Here it comes. Get behind something!')}
      if(g&&this.fl&&!Stand.mine()&&P.blk&&Math.abs(angD(P.r,W.a))<1.05)this.frost(dt);
      if(g&&this.fl){const c=this.cover(u,v,W);this.cov=c;this.F-=dt*(c>=1?0:c>.5?1/(i===3?5.5:4.2):1/(i===3?2.4:1.35))*W.k;if(this.F<=0)this.douse(s)}else this.cov=1;
      if(!this.ws||this.ws!==W.ph+Math.floor(this.clock()/(i===3?9:10.5))){this.ws=W.ph+Math.floor(this.clock()/(i===3?9:10.5));Snd.noise(g?2.6:1.7,g?300:180,g?900:500,1.1,g?.13:.06,'bandpass',.4)}}
    else{this.cov=1;if(this.fl&&this.F<1)this.F=Math.min(1,this.F+dt/(i===3?8:5))}
    // a stretch is done when every lamp in it is lit
    if(s&&!this.done(s.i)&&s.lit.every(Boolean)){if(s.i<3){Ingram.act('ingram-r'+s.i,1);Snd.bell();showBanner(['The road lamps are lit','The thin ice is behind you','Through the drifts'][s.i],'Tied to the last lamp: a letter. \u201cFor Ingram Holt.\u201d',5200,'#bcd4e6');News.send(`lit a stretch of Ingram\u2019s lamps`,0,true);gainXP(250,P.x,P.y+2.4,P.z)}
      else{if(Ingram.p('ingram')<3)Ingram.act('ingram',3);Snd.bell();Snd.chord?.();G.trauma=.2;showBanner('The forty are lit','All the way home. And a last letter, from Fortywatch.',6400,'#ffd27a');News.send('lit all forty of Ingram\u2019s lamps',0,true);gainXP(500,P.x,P.y+2.4,P.z)}}
    this.hud(s)},
  // the flame, as a thin bar under the middle of the screen
  hud(s){if(!this.bar){const b=this.bar=document.createElement('div');b.style.cssText='position:fixed;left:50%;bottom:118px;transform:translateX(-50%);width:150px;height:7px;border-radius:4px;background:rgba(20,24,30,.55);box-shadow:0 0 0 1px rgba(255,220,160,.25);pointer-events:none;z-index:30';const i=document.createElement('i');i.style.cssText='display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ff9a3c,#ffe2a0)';b.appendChild(i);document.body.appendChild(b)}
    const on=this.in&&G.mode==='play';this.bar.style.display=on?'block':'none';if(!on)return;const f=this.fl?this.F:0,i=this.bar.firstChild;i.style.width=Math.round(f*100)+'%';i.style.opacity=this.cov<1?(.6+Math.sin(performance.now()/60)*.4):1;if(this.lamp){this.lamp.visible=true;this.lamp.fl.visible=this.fl;this.lamp.fl.scale.set(f*.8+.2,(f*.8+.2)*1.5*(this.cov<1?.7+Math.random()*.5:1),f*.8+.2);this.lamp.children[2].visible=this.fl}},
  todo(){const s=this.S[this.part];if(!this.fl)return s&&s.lit.some(Boolean)&&s.i<3?'Your flame is out: a lit lamp gives it back':'Your flame is out: the brazier on the shore';if(!s)return'Onto the ice. Take a light from the brazier';if(this.done(s.i))return s.i<3?'On to the next stretch':'Go back to the ship';
    const n=s.lit.filter(Boolean).length;return[`Lamps ${n} of ${s.lamps.length} \u00b7 shield the flame`,`Lamps ${n} of ${s.lamps.length} \u00b7 thin ice goes once`,`Lamps ${n} of ${s.lamps.length} \u00b7 dig through, or go round`,`${n} of 40 \u00b7 every floe once`][s.i]},
  dots(){return''},
  aim(){const s=this.S[this.part];if(!s)return{x:this.X(0),z:this.Z(12),y:4.6};if(this.done(s.i))return s.i<3?{x:this.X(this.S[s.i+1].entry.u),z:this.Z(this.S[s.i+1].entry.v),y:4.4}:{x:this.X(0),z:this.Z(293),y:4.4};if(s.i===0){const k=s.lit.findIndex(q=>!q);const l=s.lamps[k<0?0:k];return{x:this.X(l.u),z:this.Z(l.v),y:4.8}}return null},
  hint(){const s=this.S[this.part];if(!s)return'Take a light from the brazier. Then out you go. I\u2019ll be here. I\u2019m always here.';if(!this.fl)return'It went out? It does that. It did that to me for twelve years.';
    return[['When the snow starts running along the ice, that\u2019s the wind coming. Face it and get your shield up. Or get behind something.','Out near the end the wind comes from both sides. It did that to us, too.'],['Thin ice goes once. Look at the whole thing before you take a step. Where does it have to end?','A floe with only one way on is a place you can only finish at.'],['A drift\u2019s a wall. A wall\u2019s shelter. Dig it out and you\u2019ve nothing to hide behind.','You don\u2019t have to dig every one. Some of those bridges go nowhere useful.'],['All of it at once. Take your time. They waited twelve years, they can wait while you think.','The wind out there comes from any side. Watch the snow, and turn your shield to meet it.']][s.i][(this.hn=(this.hn||0)+1)%2]}};
