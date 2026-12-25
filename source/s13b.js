
/* ===================== the canyon: her course, and three courts of mirrors =====================
   A racing course that winds north through red rock (HZ, far outside the map). Three times it swings out in a wide loop, and
   three times an old walled court cuts straight across the neck of the loop: in at the south arch, out through a sun gate in
   the north wall. The gates only open to light. With all three shut Hesper can't be beaten; with all three open she can.
     the first court    one beam, and hoops it has to pass through on its way to the lock
     the second court   the sun moves: the beam comes in through one slot after another, and a lock only glows for a while
     the third court    glass that splits the beam, a mirror that can be carried, and a sun that will not hold still
   u is east and v is north. A court is 5 cells by 6. A gate once opened stays open for the party (hesper-r0 to -r2). */
const HZ={x:-6200,z:-6020},CC=5,CR=6,CS=7,CV=[64,194,324],CB=[30,160,290],CEND=416,CSIDE=[-1,1,-1],CHOLD=[1.2,21,15],CDAY=[1e9,8,10];
const Canyon={in:false,g:null,seed:null,moving:false,Q:null,v:0,day:0,race:null,carry:null,last:null,hint:0,part:-1,
  X:u=>HZ.x+u,Z:v=>HZ.z-v,p(k){return Hes.p(k)},open(k){return this.p('hesper-r'+k)>0},
  mu:i=>(i-2)*CS,mv(k,j){return CV[k]+CS/2+j*CS},
  // ----- the course: a line down the middle of it, a point every two metres -----
  path(){if(this.pt)return this.pt;const K=[[0,-6],[0,12],[0,CB[0]]];for(let k=0;k<3;k++){const s=CSIDE[k],b=CB[k];K.push([s*24,b+13],[s*43,b+36],[s*45,b+56],[s*43,b+76],[s*24,b+97],[0,b+110]);if(k<2)K.push([0,CB[k+1]])}K.push([0,CEND],[0,CEND+10]);
    const C=new THREE.CatmullRomCurve3(K.map(([u,v])=>new THREE.Vector3(u,0,v)),false,'catmullrom',.5),n=Math.round(C.getLength()/2),L=C.getSpacedPoints(n).map(p=>[p.x,p.z]);this.len=n*2;
    // how far along each point is, in the straight-line measure both riders share
    const at=v=>{let b=0,bd=1e9;L.forEach((p,i)=>{const d=Math.hypot(p[0],p[1]-v);if(d<bd){bd=d;b=i}});return b};this.ix=CB.map(b=>[at(b),at(b+110)]);this.pt=L;return L},
  // v, or as good as: round a loop it is shared out along the loop
  prog(i){for(let k=0;k<3;k++){const[a,b]=this.ix[k];if(i>=a&&i<=b)return CB[k]+110*(i-a)/(b-a)}return this.pt[clamp(i,0,this.pt.length-1)][1]},
  near(u,v){const L=this.path();let b=0,bd=1e9;for(let i=0;i<L.length;i++){const du=u-L[i][0],dv=v-L[i][1],d=du*du+dv*dv;if(d<bd){bd=d;b=i}}return[b,Math.sqrt(bd)]},
  court(u,v){for(let k=0;k<3;k++)if(v>CB[k]+8&&v<CB[k]+102&&Math.abs(u)<18.5&&!(Math.abs(u)>9&&(v<CV[k]-1||v>CV[k]+43)))return k;return-1},
  // ----- the ground: the open places, each with its nearest point -----
  zones(){const Z=[{c:[0,4],r:12},{c:[0,CEND+6],r:13}];for(let k=0;k<3;k++){const o=this.open(k);Z.push({b:[-17,17,CV[k]+.2,CV[k]+41.8]},{b:[-4.6,4.6,CB[k]-2,CV[k]+2]},{b:[-4.2,4.2,CV[k]+(o?40:43.6),CB[k]+112]})}return Z},
  push(o,rad){if(!this.Q)return;let u=o.x-HZ.x,v=HZ.z-o.z;const Z=this.zones(),[i]=this.near(u,v),q=this.pt[i];let best=null;const take=(d,nu,nv)=>{if(!best||d<best[0])best=[d,nu,nv]};
    {const du=u-q[0],dv=v-q[1],d=Math.hypot(du,dv),m=6-rad;d<=m?take(0,u,v):take(d-m,q[0]+du/d*m,q[1]+dv/d*m)}
    for(const z of Z){if(z.c){const du=u-z.c[0],dv=v-z.c[1],d=Math.hypot(du,dv),m=z.r-rad;d<=m?take(0,u,v):take(d-m,z.c[0]+du/d*m,z.c[1]+dv/d*m)}else{const a=clamp(u,z.b[0]+rad,z.b[1]-rad),b=clamp(v,z.b[2]+rad*.4,z.b[3]-rad*.4),d=Math.hypot(a-u,b-v);take(d,a,b)}}
    if(best[0]>0){u=best[1];v=best[2]}
    for(const b of this.ob){if(Math.abs(b[1]-v)>4)continue;const du=u-b[0],dv=v-b[1],d=Math.hypot(du,dv),m=b[2]+rad;if(d<m&&d>1e-3){u=b[0]+du/d*m;v=b[1]+dv/d*m;if(o===P&&this.race&&!this.race.done&&P.sp>1.6){P.vx*=.55;P.vz*=.55;Snd.straw(true,.5);G.trauma=Math.max(G.trauma||0,.25)}}}
    o.x=HZ.x+u;o.z=HZ.z-v},
  // ----- light: where each beam goes. Directions 0 east, 1 north, 2 west, 3 south -----
  DU:[1,0,-1,0],DV:[0,1,0,-1],
  // a mirror standing "/" (0) or "\" (1)
  turnD:(d,o)=>o?[3,2,1,0][d]:[1,0,3,2][d],
  thing(Q,s,i,j){const c=i+j*CC;const m=Q.mir.indexOf(c);if(m>=0)return['m',s>>m&1,m];const g=Q.glass.indexOf(c);if(g>=0)return['g',Q.go[g],g];if(Q.stand&&Q.stand[s>>(Q.mir.length+1)&3]===c)return['m',s>>Q.mir.length&1,Q.mir.length];if(Q.rock.includes(c))return['r'];const h=Q.hoop.indexOf(c);if(h>=0)return['h',0,h];return null},
  // which locks and hoops are lit (as bits), and the pieces of beam to draw
  trace(Q,s,sun,draw){let bits=0;const S=Q.src[sun%Q.src.length],st=[[S[0],S[1],S[2]]],seen=new Set(),seg=draw?[]:null;while(st.length){let[i,j,d]=st.pop(),i0=i,j0=j;for(let n=0;n<40;n++){i+=this.DU[d];j+=this.DV[d];if(i<0||j<0||i>=CC||j>=CR){if(seg)seg.push([i0,j0,i,j,d,1]);const k=Q.lock.findIndex(l=>l[0]===i&&l[1]===j);if(k>=0)bits|=1<<k;break}const key=(i+j*CC)*4+d;if(seen.has(key)){if(seg)seg.push([i0,j0,i,j,d]);break}seen.add(key);const t=this.thing(Q,s,i,j);if(!t)continue;if(t[0]==='r'){if(seg)seg.push([i0,j0,i,j,d,2]);break}if(t[0]==='h'){bits|=1<<(3+t[2]);continue}if(seg)seg.push([i0,j0,i,j,d]);if(t[0]==='g')st.push([i,j,d]);i0=i;j0=j;d=this.turnD(d,t[1])}}return seg?{bits,seg}:bits},
  // is this setting an answer?
  good(Q,s){if(Q.k===0)return this.trace(Q,s,0)===Q.all;const L=Q.src.map((_,i)=>this.trace(Q,s,i));if(Q.k===2)return(L[0]|L[1])===Q.all;for(let i=0;i<4;i++)if((L[i]|L[(i+1)%4]|L[(i+2)%4])===Q.all)return true;return false},
  states(Q){return 1<<(Q.mir.length+(Q.stand?3:0))},ok(Q,s){return!Q.stand||(s>>(Q.mir.length+1)&3)<3},
  cost(Q,a,b){const n=Q.mir.length;let c=0,x=(a^b)&((1<<n)-1);while(x){c+=x&1;x>>=1}if(Q.stand){if((a>>(n+1)&3)!==(b>>(n+1)&3))c+=2;if((a>>n&1)!==(b>>n&1))c++}return c},
  make(seed){const R=NLGen.rng(Math.floor(NLGen.hash(seed&65535,seed>>>16,97,6133)*4294967296)),pick=L=>L[Math.floor(R()*L.length)],int=n=>Math.floor(R()*n);
    // sun, walls: a place on the west or east wall, and which way it shines
    const wall=(side,j)=>side?[CC,j,2]:[-1,j,0],edge=()=>{const L=[];for(let j=0;j<CR;j++)L.push([-1,j],[CC,j]);for(let i=0;i<CC;i++)if(i!==2)L.push([i,CR],[i,-1]);return L};
    this.Q=[0,1,2].map(k=>{let best=null;for(let t=0;t<900;t++){const Q={k,hoop:[],glass:[],go:[],rock:[],stand:null},side=int(2),free=[...Array(CC*CR).keys()].filter(c=>!(c%CC===2&&(c<CC||c>=CC*(CR-1)))),take=()=>free.splice(int(free.length),1)[0];
        if(k===0)Q.src=[wall(side,1+int(CR-2))];else if(k===1){const j0=int(3);Q.src=[0,1,2,3].map(i=>wall(side,j0+i))}else{const a=int(CR),b=(a+2+int(3))%CR;Q.src=[wall(side,a),wall(side,b)]}
        const nm=[8,7,6][k];Q.mir=[];for(let i=0;i<nm;i++)Q.mir.push(take());if(k===0)Q.hoop=[take(),take()];if(k===2){Q.glass=[take()];Q.go=[int(2)];Q.stand=[take(),take(),take()]}const nr=[2,1,1][k];for(let i=0;i<nr;i++){const c=take();if(c%CC!==2)Q.rock.push(c)}
        // locks only where light could come out at all
        const E=edge().filter(e=>!Q.src.some(s=>s[0]===e[0]&&s[1]===e[1])),nl=k?3:1,hit=new Map(),N=this.states(Q);Q.lock=[];Q.all=0;for(let q=0;q<60;q++){const s=int(N);if(!this.ok(Q,s))continue;for(let i=0;i<Q.src.length;i++)for(const g of this.trace(Q,s,i,true).seg)if(g[5]===1){const e=g[2]+','+g[3];hit.set(e,(hit.get(e)||0)+1)}}
        const H=E.filter(e=>hit.has(e.join()));if(H.length<nl)continue;for(let i=0;i<nl;i++)Q.lock.push(H.splice(int(H.length),1)[0]);Q.all=(1<<nl)-1|(k===0?24:0);
        const sol=[];let n=0;for(let s=0;s<N;s++)if(this.ok(Q,s)){n++;if(this.good(Q,s))sol.push(s)}if(!sol.length)continue;const f=sol.length/n;
        // start as far from every answer as it will go, with nothing lit
        let s0=-1,sd=-1;for(let q=0;q<80;q++){const s=int(N);if(!this.ok(Q,s))continue;const dark=Q.src.every((_,i)=>!(this.trace(Q,s,i)&7));let d=99;for(const b of sol)d=Math.min(d,this.cost(Q,s,b));const sc=d+(dark?1.5:0);if(d<90&&sc>sd){sd=sc;s0=s;Q.far=d}}
        if(s0<0)continue;const want=[4,4,5][k],sc=Math.min(Q.far,want)*4-Math.max(0,f-.02)*150+(f<.05?4:0)+Math.min(3,sol.length);if(!best||sc>best.sc)best=Object.assign(Q,{sc,s0,sol,f});if(best.sc>=want*4+4.5&&t>40)break}
      best.s=best.s0;best.glow=[0,0,0];best.bits=0;return best});return this},
  sun(k){return k?Math.floor(this.day/CDAY[k])%this.Q[k].src.length:0},
  // ----- shared by everyone in here -----
  crowd(){return NLNet.north().filter(([,a])=>this.box(a.x,a.z))},box:(x,z)=>x<-4500&&z<=-6000&&z>-6500,lead(){return this.crowd().every(([id])=>id>(Net.me||''))},
  pack(){return{v:this.v,s:this.Q.map(q=>q.s),h:rnd1(this.day)}},
  tell(o,to){for(const[id]of this.crowd())if(!to||to===id)NLNet.send(id,'hesper',o||this.pack())},
  heard(e,from){if(!this.in||!this.Q)return;if(e.ask){this.tell(null,from);return}if(e.go!=null){this.start(!!e.go,true);return}if(e.sun!=null){if(!this.lead()&&Math.abs(+e.sun-this.day)>.4)this.day=+e.sun||0;return}
    if(!Array.isArray(e.s)||e.s.length!==3)return;const v=+e.v||0;if(v<this.v||(v===this.v&&this.v))return;this.v=v;this.Q.forEach((q,k)=>{const s=e.s[k]|0;if(s>=0&&s<this.states(q)&&this.ok(q,s))q.s=s});if(isFinite(+e.h))this.day=+e.h},
  set(k,s,quiet){this.Q[k].s=s;this.v++;this.hint=0;this.tell();if(!quiet){Snd.creak();Snd.clang(.25)}},
  // ----- in and out -----
  fade(fn,quick){Works.fade.call(this,fn,quick)},
  put(u,v,r=Math.PI){P.x=this.X(u);P.z=this.Z(v);P.vx=P.vz=0;P.y=3;P.r=r;P.lock=null;P.act='idle';this.last=[P.x,P.z];camS.yaw=r-Math.PI;camS.pitch=.3;camS.init=false},
  enter(){if(this.moving)return;if(Horse.riding)Horse.dismount();Snd.creak();this.fade(()=>{if(!Hes.is())return;if(this.seed!==NL.W.seed||!this.g){this.drop();this.seed=NL.W.seed;this.path();this.make(this.seed);this.build()}this.in=true;this.race=null;this.carry=null;if(!this.crowd().length){for(const q of this.Q)q.s=q.s0;this.v=0;this.day=0}else this.tell({ask:1});for(const q of this.Q)q.glow=[0,0,0];this.g.visible=true;this.put(-3,2);this.part=-1;this.hint=0;this.post(true);Missions.cacheKey='';this.light();const s=Hes.step();showBanner('The Long Way Round',s<2?'Nobody has ever come in ahead of her.':s===2?'Light opens the sun gates. Three short cuts, if you can find the way.':'Three gates open, and a straight run.',5200,HESC)})},
  leave(){Snd.creak();this.fade(()=>{if(!this.in)return;this.out();P.x=HGR.x+HDOOR[0];P.z=HGR.z+HDOOR[1]+4;P.r=0;camS.yaw=Math.PI;camS.pitch=.2;camS.init=false;NL.stream(true);P.y=H(P.x,P.z);Hes.home()})},
  out(){if(!this.in)return;if(this.cd0!=null){camS.dist=this.cd0;this.cd0=null}this.endLoan();this.in=false;this.race=null;this.carry=null;this.show('');if(this.g)this.g.visible=false;SKY.sun.setRGB(1.4,1,.68);Missions.cacheKey='';if(Hes.n)Hes.home()},
  drop(){if(!this.g)return;scene.remove(this.g);this.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()});this.g=null;this.seed=null},wipe(){if(this.in)this.out();this.drop();this.Q=null;this.v=0},
  area(){const k=this.court(P.x-HZ.x,HZ.z-P.z);return k>=0?['The Court of Hoops','The Court of Hours','The Glass Court'][k]:'The Long Way Round'},
  todo(){const s=Hes.step(),k=this.court(P.x-HZ.x,HZ.z-P.z);if(this.race&&!this.race.done)return'Get to the end before she does';if(s<2)return'Race her. E to talk to her';if(s===2)return k>=0?this.open(k)?'This gate is open. On to the next':['Send the light through both hoops, and into the lock','A lock glows for a while after the light has gone. Get all three glowing at once','Glass splits the light. One mirror can be carried']
[k]:'Find the courts that cut across the loops, and open their gates';if(s===3)return'Race her again. E to talk to her';return Hes.won()?'Race her again, or go back out':'Go back out to the yard'},
  aim(){const s=Hes.step();if(this.race&&!this.race.done)return{x:this.X(0),z:this.Z(CEND),y:5};if(s===2){let b=-1,bd=1e9;const v=HZ.z-P.z;for(let k=0;k<3;k++)if(!this.open(k)){const d=Math.abs(CV[k]+10-v);if(d<bd){bd=d;b=k}}if(b>=0)return{x:this.X(0),z:this.Z(CV[b]+4),y:4}}if(s>=4&&!Hes.won())return{x:this.X(0),z:this.Z(-6),y:3.4};const n=Hes.n;return n?{x:n.x,z:n.z,y:4.6}:null},
  // ----- the race -----
  // where Hesper waits: beside the start line
  post(now){const n=Hes.n;if(!n)return;n.run=0;const u=5.6,v=7;if(now){n.x=this.X(u);n.z=this.Z(v);n.ry=.9;n.r.root.visible=true}},
  talk(n){const s=Hes.s=Hes.step();if(this.race&&!this.race.done)return;const go=()=>{this.start(s>=3,false)};
    if(s===1){Dlg.open(n,['It\u2019s simple. Start here, finish at the far arch. Follow the ribbons. Shift to gallop, and don\u2019t run him out of breath.','Cinder and I will take the long way round, the whole long way round, because that is the course.','That one\u2019s yours. He\u2019s called Biscuit. He\u2019s better than you are, so let him do the thinking.'],go);return}
    if(s===2){if(!this.lostTip){this.lostTip=1;Dlg.open(n,['Those walls across the loops? The old racing masters kept sun gates in there. Straight through, and out the other side. You\u2019d save half the canyon.','They open for light. There\u2019s mirrors in there, and that\u2019s all I know, because I never sat still long enough to look.']);return}Dlg.open(n,['Again? With the gates shut? Oh, I like you.'],go);return}
    if(s===3){Dlg.open(n,['You got them open. All three. I can hear the wind coming through.','I\u2019m still going the long way. I always go the long way. If I took the short cuts, what would beating me even mean?','Ride through the light when you see it. Puts the wind back in them. Ready?'],go);return}
    if(s===4){Dlg.open(n,['Outside. I\u2019m not having that conversation where Biscuit can hear.']);return}
    Dlg.open(n,['Again? Good. I\u2019ve been thinking about that second corner.'],go)},
  start(full,net){if(this.race&&!this.race.done||this.moving)return;if(!net)this.tell({go:full?1:0});if(this.carry)this.carry=null;const n=Hes.n;this.fade(()=>{if(!this.in||!Hes.n)return;this.put(-2.4,8);Hes.loan={name:'Biscuit',coat:4,hp:HORSE_HP};if(Horse.mine)Horse.drop(Horse.mine);const h=Horse.mine=Horse.make(Hes.loan,P.x,P.z,false);h.r=Math.PI;Horse.riding=true;h.state='ridden';h.st=HORSE_ST;const i0=this.near(0,8)[0];this.race={t:-3.6,full,i:i0,s:i0*2,sp:0,you:0,hit:{},done:false,lit:{},n:4};n.x=this.X(2.4);n.z=this.Z(8);n.ry=Math.PI;n.run=0},true)},
  quit(){const r=this.race;if(!r)return;r.done=true;this.endLoan();callout('You pull up.');this.race=null;this.show('');this.fade(()=>{if(this.in){this.put(-3,2);this.post(true)}},true)},
  endLoan(){if(!Hes.loan)return;Hes.loan=null;if(Horse.riding)Horse.riding=false;if(Horse.mine)Horse.drop(Horse.mine);P.vx=P.vz=0},
  // the borrowed horse: quicker than yours, slower in the deep sand at the edges, and held until the bell
  drive(o,dt,mv){const r=this.race;if(!r||r.done||r.t<0)return{tx:0,tz:0,face:null};const u=P.x-HZ.x,v=HZ.z-P.z,[,d]=this.near(u,v),cut=this.court(u,v)>=0,deep=!cut&&d>4.1&&v>12&&v<CEND-6,k=(o.gallop?1.06:1.32)*(deep?.72:1);if(deep&&P.sp>1&&Math.random()<dt*30)emit(P.x,3.2,P.z,{n:1,c:[.82,.6,.4],sp:1.6,up:1.4,life:.8,size:.5,grav:2});return{tx:o.tx*k,tz:o.tz*k,face:o.face,gallop:o.gallop}},
  run(dt){const r=this.race,n=Hes.n;if(!r||!n)return;setPrompt(r.t<4?`<kbd>${isTouch?'Use':'E'}</kbd>Give up`:'');const t0=r.t;r.t+=dt;if(r.t<0){const q=Math.ceil(-r.t);if(q!==r.n&&q<=3){r.n=q;Snd.tone('triangle',392,390,.2,.2,.4);this.show(String(q),1)}n.run=0;return}if(t0<0){Snd.bell();Snd.crack();this.show('Go!',1);emit(this.X(0),6,this.Z(12),{n:60,c:[2.4,1.6,.7],sp:7,up:2,life:1,size:.2,grav:3,spread:4})}
    // you
    const u=P.x-HZ.x,v=HZ.z-P.z,[i,d]=this.near(u,v),c=this.court(u,v);r.you=c>=0||d>8?clamp(v,0,CEND):Math.min(CEND,this.prog(i));
    // her: always the long way, a little faster if you are ahead and a little kinder if you are not
    const her=this.prog(r.i),gap=r.you-her,V=r.full?13.3:12.7,k=r.full?clamp(gap*.003,-.07,.035):Math.max(0,gap*.02);r.sp=damp(r.sp,V*(1+k),1.6,dt);if(!r.hd){r.s+=r.sp*dt;r.i=Math.min(this.pt.length-1,Math.floor(r.s/2))}const a=this.pt[r.i],b=this.pt[Math.min(this.pt.length-1,r.i+1)],f=(r.s/2)%1,b2=this.pt[Math.min(this.pt.length-1,r.i+3)];const side=clamp((r.t-.5)/3,0,1);n.x=this.X(lerp(a[0],b[0],f)+2.4*(1-side));n.z=this.Z(lerp(a[1],b[1],f));n.ry=dampAng(n.ry,Math.atan2(b2[0]-a[0],-(b2[1]-a[1])),7,dt);n.run=r.sp;n.lk=clamp(angD(n.ry,Math.atan2(P.x-n.x,P.z-n.z)),-1.1,1.1)*(Math.hypot(P.x-n.x,P.z-n.z)<14?.8:.1);if(Math.random()<dt*16)emit(n.x,3.2,n.z,{n:1,c:[.82,.62,.42],sp:1.2,up:1.2,life:.9,size:.5,grav:1.4});
    // beams across your path put the wind back in your horse
    for(const q of this.str){const id=q.id;if(!r.lit[id]&&q.on&&Math.abs(q.v-v)<1.3&&u>q.u0&&u<q.u1){r.lit[id]=1;const h=Horse.mine;if(h){h.st=Math.min(HORSE_ST,h.st+45);h.blown=false}Snd.chime();emit(P.x,P.y+1.6,P.z,{n:24,c:[2.8,2.1,.9],sp:3,up:1.4,life:.7,size:.18,grav:0})}}
    if((r.ht=(r.ht||0)-dt)<0){r.ht=.12;const m=Math.round(Math.abs(gap));this.show(Math.abs(gap)<1.5?'Neck and neck':gap>0?`${m} m ahead`:`${m} m behind`)}
    if(!r.bk&&r.full&&v>CB[0]+60){r.bk=1;Hes.say(gap>0?'Oh, that\u2019s HORRIBLE! Do it again!':'Is that all he\u2019s got? Is that all YOU\u2019VE got?',3)}if(r.bk===1&&her>CB[2]+20){r.bk=2;Hes.say(gap>0?'Cinder! Did you SEE that? Move!':'I can hear you breathing!',3)}
    const me=v>=CEND&&Math.abs(u)<14,she=her>=CEND-.5;if(me||she)this.finish(me&&!(she&&her>r.you),gap)},
  finish(won,gap){const r=this.race;if(r.done)return;r.done=true;this.show('');const n=Hes.n,s=Hes.step();Snd.bell();if(won){Snd.cure();emit(P.x,P.y+2,P.z,{n:90,c:[2.8,1.7,.7],sp:7,up:4,life:1.6,size:.2,grav:3})}
    showBanner(won?'You beat her':'Second',won?(s===3?'Nobody has done that in eleven years.':'She wants to go again.'):gap<-60?'She was already eating an apple.':`By ${Math.max(1,Math.round(-gap))} metres. ${r.full?'Save his wind for the straights, and cut close.':'She knows every stone of it.'}`,4200,won?'#ffe2a0':HESC);const txt=this;
    setTimeout(()=>{if(!this.in)return;this.fade(()=>{if(!this.in||!Hes.n)return;this.endLoan();this.race=null;this.put(-2.6,CEND+3,0);P.r=Math.PI;n.x=this.X(1.6);n.z=this.Z(CEND+4.4);n.ry=-Math.PI/2-.3;n.run=0;
      if(s===1){Hes.act('hesper',2);Dlg.open(n,['Ha! You held on to the end. Most people don\u2019t. Most people are in the cactus by now.','You\u2019ll never do it the long way. Nobody could. I\u2019m not boasting, it\u2019s only arithmetic.','But I\u2019ll tell you something for nothing. See those walls, cutting across the loops? Those used to be short cuts. Old sun gates. Get those open, and it might even be a race.'],()=>this.back())}
      else if(won&&s===3){Hes.act('hesper',3);gainXP(700,P.x,P.y+2.5,P.z);News.send('beat Hesper Vane in a race',0,true);Dlg.open(n,['...','You WON. You actually... Cinder, they won! Somebody WON!','Oh, that\u2019s wonderful. I\u2019d forgotten what it looks like from behind.','Come up to the yard. I\u2019ve got a rule to keep.'],()=>this.back())}
      else Dlg.open(n,[won?'Twice! No. No, I\u2019m not tired. You\u2019re tired. Again some time.':r.full?'So close! You let him blow himself out before the last straight. I heard it. Go again?':'Every single time. I never get bored of it.'],()=>this.back())},true)},2600)},
  // back to the start, together
  back(){this.fade(()=>{if(!this.in)return;this.put(-3,2);this.post(true)},true)},
  show(t,big){let e=$('hesHud');if(!e){e=document.createElement('div');e.id='hesHud';e.style.cssText='position:fixed;left:50%;top:17%;transform:translateX(-50%);font:600 24px Cinzel,serif;color:#ffe2c4;text-shadow:0 2px 8px #000,0 0 2px #000;z-index:20;pointer-events:none;text-align:center';document.body.appendChild(e)}if(e.textContent!==t)e.textContent=t;e.style.fontSize=big?'64px':'24px'},
  // ----- things to use -----
  prompt(K){if(this.moving||this.race)return{t:'',fn:()=>{}};const k=t=>`<kbd>${K}</kbd>${t}`,u=P.x-HZ.x,v=HZ.z-P.z;if(v<-4.6&&Math.abs(u)<4)return{t:k('Go back outside'),fn:()=>this.leave()};if(v>CEND+13)return{t:k('Go back to the start'),fn:()=>this.back()};
    const c=this.court(u,v);if(c<0)return null;const Q=this.Q[c],n=Q.mir.length,at=q=>Math.hypot(u-this.mu(q%CC),v-this.mv(c,q/CC|0));let b=-1,bd=2.3;Q.mir.forEach((q,i)=>{const d=at(q);if(d<bd){bd=d;b=i}});if(b>=0)return{t:k('Turn the mirror'),fn:()=>this.set(c,Q.s^(1<<b))};
    if(Q.stand){const w=Q.s>>(n+1)&3;for(let i=0;i<3;i++)if(at(Q.stand[i])<2.3){if(this.carry===c)return i===w||true?{t:k('Stand the mirror here'),fn:()=>{this.carry=null;this.set(c,Q.s&~(3<<(n+1))|i<<(n+1))}}:null;if(i===w)return{t:k('Turn the mirror')+` <kbd>${isTouch?'Hold':'Hold E'}</kbd>Lift it`,fn:()=>{this.hold={c,t:0}}};return{t:'An empty stand',fn:()=>{}}}}
    return null},
  // ----- each frame -----
  light(){const s=.5+.5*Math.sin(this.day*.05);SKY.sun.setRGB(1.6,1.1,.6);W_.sun.color.setRGB(1,.86,.66);W_.sun.intensity=2.9;W_.hemi.color.setRGB(.98,.92,.9);W_.hemi.groundColor.setRGB(.78,.5,.32);scene.fog.color.setRGB(.7,.47,.32);SKY.fog.setRGB(.7,.47,.32);SKY.hor.setRGB(.8,.56,.38);SKY.zen.setRGB(.24,.4,.62);scene.fog.density=.0042;if(Air.mesh)Air.mesh.visible=false},
  update(dt,time){if(!this.in||!this.g)return;if(!this.box(P.x,P.z)){this.out();return}const play=G.mode==='play'&&!Dlg.on,u=P.x-HZ.x,v=HZ.z-P.z;if(G.mode==='play')this.light();if(!G.paused)this.day+=dt;
    // whoever has the lowest name keeps the time
    if((this.st=(this.st||0)-dt)<0){this.st=3;if(this.crowd().length&&this.lead())this.tell({sun:rnd1(this.day)})}
    if(this.race&&!this.race.done&&!G.paused)this.run(dt);else if(Hes.n&&!this.race)Hes.n.run=0;
    if(this.hold){const q=this.hold,Q=this.Q[q.c],n=Q.mir.length;if(input.useHeld){q.t+=dt;if(q.t>.38){this.carry=q.c;this.hold=null;Snd.creak();callout('Set it on another stand')}}else{this.hold=null;this.set(q.c,Q.s^(1<<n))}}
    if(this.carry!=null&&this.court(u,v)!==this.carry){this.carry=null;callout('It stays in its court.')}
    const c=this.court(u,v);
    // in a court the camera climbs, so the whole floor can be read
    {const up=c>=0&&!this.race;if(up&&this.cd0==null)this.cd0=camS.dist;if(this.cd0!=null){const w=up?Math.max(this.cd0,11.5):this.cd0;camS.dist=damp(camS.dist,w,3,dt);if(up&&c!==this.part)this.tilt=1.1;if(!up&&Math.abs(camS.dist-w)<.05){camS.dist=w;this.cd0=null}}if(this.tilt>0){this.tilt-=dt;camS.pitch=damp(camS.pitch,.72,3.4,dt)}}
    if(c!==this.part){this.part=c;this.hint=0;Missions.cacheKey=''}{const q=this.todo();if(q!==this._td){this._td=q;Missions.cacheKey=''}}
    this.Q.forEach((Q,k)=>{const sun=this.sun(k),s=this.carry===k?Q.s|3<<(Q.mir.length+1):Q.s,key=s+':'+sun;if(Q.key!==key){if(Q.key&&Q.sn!==sun&&k===c&&!this.open(k))Snd.tone('sine',523,520,.5,.05,.7);Q.sn=sun;Q.key=key;const T=this.trace(Q,s,sun,true);Q.bits=T.bits;this.beams(k,T.seg)}
      const op=this.open(k),nl=Q.lock.length;for(let i=0;i<nl;i++){const on=Q.bits>>i&1,was=Q.glow[i];Q.glow[i]=on?CHOLD[k]:Math.max(0,Q.glow[i]-dt);if(on&&was<=0&&k===c&&!op){Snd.pluck([261.6,329.6,392][i],0,.16);Snd.chime()}if(!on&&was>0&&Q.glow[i]<=0&&k===c&&!op)Snd.tone('sine',220,150,.4,.08,.4)}
      const all=k?Q.glow.slice(0,nl).every(g=>g>0):Q.bits===Q.all;Q.steady=all?(Q.steady||0)+dt:0;if(!op&&Q.steady>(k?.5:1.1)&&c===k){Hes.act('hesper-r'+k,1);gainXP(350,P.x,P.y+2.5,P.z)}
      if(Q.op!==op){if(Q.op===false&&op){Snd.boom();Snd.rumble();Snd.bell();G.trauma=Math.max(G.trauma||0,.4);const left=[0,1,2].filter(i=>!this.open(i)).length;showBanner(left?'The sun gate opens':'All three gates are open',left?`${left===2?'Two':'One'} to go.`:'Go and tell her.',4000,'#ffe2a0');Missions.cacheKey=''}Q.op=op}
      this.show2(k,Q,dt,time)});
    this.beamU.uT.value=time;
    // stuck: your lantern leans towards a mirror that has to turn
    if(play&&c>=0&&!this.open(c)&&!this.race){this.hint+=dt;if(this.hint>170&&(this.hn=(this.hn||0)-dt)<0){this.hn=2.6;const Q=this.Q[c];let b=null,bd=99;for(const s of Q.sol){const d=this.cost(Q,Q.s,s);if(d<bd){bd=d;b=s}}if(b!=null&&bd>0){const n=Q.mir.length;let q=-1;for(let i=0;i<n;i++)if((b^Q.s)>>i&1){q=Q.mir[i];break}if(q<0&&Q.stand)q=Q.stand[b>>(n+1)&3];emit(this.X(this.mu(q%CC)),5.4,this.Z(this.mv(c,q/CC|0)),{n:12,c:[.6,2.2,1.8],sp:.6,up:.6,life:2,size:.15,grav:-.1});if(!this.hsd){this.hsd=1;callout('Your lantern leans towards one of the mirrors.')}}}}
    if(play&&Math.random()<dt*7){const a=Math.random()*TAU,r=Math.random()*24;emit(P.x+Math.sin(a)*r,3.3+Math.random()*3,P.z+Math.cos(a)*r,{n:1,c:[1.1,.8,.5],sp:.4,up:.1,life:3.4,size:.09,grav:0})}}};
