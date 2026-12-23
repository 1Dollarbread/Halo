
/* ===================== Quincemill =====================
   The five waves of an ordinary town are not for Quincemill (Oda's town). Its gates are barred, and its square is shut in
   by a ring of stolen carts and doors, held by three chains. Each chain runs to a post in a different part of the town with
   trouble of its own: bakers' stores on fire, a wall of shields, and a drum that keeps calling more. Break all three and
   the square is open, with the captain in it; after that it goes on like any other town (Missions, p9i.js).
   Oda's Weight breaks a gate or a post in one blow. Without it they give way too, only slowly.
   What has been done is in the party record's "prog", under the liberation's own id: -g<n> a gate, -d<n> a post's guards
   beaten, -f<n> a fire out, -c<n> a chain broken. A town lost and freed again gets a new id, so it all starts over. */
const QRING=20.5,QNAME=['the bakers\u2019 stores','the coopers\u2019 yard','the drum yard'];
const Quince={g:null,id:null,was:null,hp:{},water:false,t:0,
  site(){const W=NL.W;return W&&W.ru===2&&W.towns?W.towns.find(t=>t.warden==='oda'):null},
  is(m){const s=m&&m.big&&m.k==='lib'&&this.site();return!!s&&s.id===m.site},
  order(){const s=this.site();return s?Missions.list().find(m=>m.k==='lib'&&m.site===s.id):null},
  p(k){return Missions.phase(this.id+'-'+k)},
  // the three posts, the fires and the water: on open ground, well apart, and off the streets
  plan(W){const s=this.site();if(W._qp)return W._qp;const T=townPlan(s,W),R=W.chunkRng(s.x,s.z,s.id+909),road=(x,z)=>{let m=99;for(const g of T.gates){const u=(x-s.x)*Math.sin(g)+(z-s.z)*Math.cos(g),v=Math.abs((x-s.x)*Math.cos(g)-(z-s.z)*Math.sin(g));if(u>0)m=Math.min(m,v)}return m},
      room=(x,z)=>{let m=road(x,z)-1;for(const h of T.L)m=Math.min(m,Math.hypot(h.x-x,h.z-z)-4.1);for(const b of T.bits)m=Math.min(m,Math.hypot(b[1]-x,b[2]-z)-(b[4]||.5));return m},A=[],C=[];
    for(let i=0;i<140;i++)for(const r of[31,34,37,47,50]){const a=i/140*TAU,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,m=room(x,z);if(m>1.2)C.push({x,z,a,r,m:Math.min(m,3.4)+R()*.4})}
    for(const sep of[1.7,1.35,1,.6,0]){while(A.length<3){let b=null;for(const c of C)if(A.every(q=>Math.abs(angD(q.a,c.a))>sep)&&(!b||c.m>b.m))b=c;if(!b)break;A.push(b)}if(A.length===3)break}
    while(A.length<3){const a=A.length*2.1+.5;A.push({x:s.x+Math.sin(a)*34,z:s.z+Math.cos(a)*34,a,r:34,m:1})}
    const spot=(c,r0,r1,min,L)=>{let b=null;for(let i=0;i<60;i++){const a=R()*TAU,r=lerp(r0,r1,R()),x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r,m=Math.min(room(x,z),...L.map(q=>Math.hypot(q.x-x,q.z-z)-min),Math.hypot(x-s.x,z-s.z)-QRING-2.4,TOWN_R-3-Math.hypot(x-s.x,z-s.z));if(!b||m>b.m)b={x,z,m}}return b};
    const F=[];for(let i=0;i<4;i++)F.push(spot(A[0],2.6,6.5,2.4,F));const tr=spot(A[0],8,14,3,F);
    return W._qp={s,A,F,tr,gates:T.gates.map(a=>({a,x:s.x+Math.sin(a)*TOWN_R,z:s.z+Math.cos(a)*TOWN_R}))}},
  // ----- the enemies: each lot is spawned by whoever is nearest, like every order's -----
  need(m,W,grp,ph){const Q=this.plan(W),lv=m.lvl;this.id=m.id;if(ph>=m.waves){if(Missions.near(m.x,m.z,190)){const p=townWave(W,m,ph),R=W.chunkRng((m.x|0)+ph*13,m.z|0,57+ph);grp('wave'+ph,()=>Missions.siege(m,ph,p,R),p.x,p.z)}return}
    const at=(c,L)=>{const sq={m:[]};for(const[t,u,v,l]of L){const a=c.f||0,f=new Foe(t,c.x+Math.cos(a)*u+Math.sin(a)*v,c.z-Math.sin(a)*u+Math.cos(a)*v,sq,lv+(l||0));f.r=a;sq.m.push(f)}sq.lead=sq.m[0];return sq};
    let g=Q.gates[0],bd=1e9;for(const q of Q.gates){const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<bd){bd=d;g=q}}
    if(!this.p('d3')&&Missions.near(g.x,g.z,60)){const c={x:m.x+Math.sin(g.a)*(TOWN_R-13),z:m.z+Math.cos(g.a)*(TOWN_R-13),f:g.a};grp('qd3',()=>at(c,[['yes_blade',-3,-1],['yes_blade',3,-1],['yes_shield',-1.6,2],['yes_shield',1.6,2],['yes_archer',-3.4,-5],['yes_archer',3.4,-5],['yes_spear',0,-2]]),c.x,c.z)}
    const K=[[['yes_torch',2.4,1],['yes_torch',-2.4,1],['yes_torch',0,3.4],['yes_blade',3.6,-2],['yes_spear',-3.6,-2]],[['yes_shield',-2.7,3.4],['yes_shield',-.9,3.8],['yes_shield',.9,3.8],['yes_shield',2.7,3.4],['yes_archer',-2.2,-1.4],['yes_archer',2.2,-1.4],['yes_spear',0,1.6]],[['yes_drum',0,-1.8],['yes_shield',-2,2.4],['yes_shield',2,2.4],['yes_archer',2.8,-1.4]]];
    Q.A.forEach((c,i)=>{if(this.p('d'+i)||!Missions.near(c.x,c.z,46))return;grp('qd'+i,()=>at({x:c.x,z:c.z,f:c.a+Math.PI},K[i]),c.x,c.z)});
    // the drum: more of them every so often, for as long as he can beat it
    const d=Missions.spawned.get(m.id+':qd2');if(d){const dr=d.m.find(f=>f.type==='yes_drum'&&!f.dead),hot=d.m.some(f=>!f.dead&&f.state==='fight');if(dr&&hot){d.t=(d.t||0)+1;if(d.t>=11&&d.m.filter(f=>!f.dead).length<9){d.t=0;const c=Q.A[2];for(const s of[-1,1]){const f=new Foe(s>0?'yes_blade':'yes_spear',c.x+Math.sin(c.a+s*.12)*7,c.z+Math.cos(c.a+s*.12)*7,d,lv-.05);f.group=d;f.alert(true);d.m.push(f)}if(Math.hypot(P.x-c.x,P.z-c.z)<60){Snd.horn(1);callout('The drum calls more of them. Silence it!')}}}}},
  cleared(g){Party.act({k:'prog',id:g.mission+'-'+g.role.slice(1),ph:1});Missions.cacheKey=''},
  fires(){return[0,1,2,3].filter(i=>!this.p('f'+i)).length},
  chains(){return[0,1,2].filter(i=>this.p('c'+i)).length},
  ready(i){return this.p('d'+i)>0&&(i!==0||!this.fires())},
  // ----- blows on wood and iron. k: 1 for a blow, 2 for a heavy one, 9 for Oda's Weight -----
  strike(x,z,k){if(!this.g||!this.on())return false;const Q=this.plan(NL.W),near=(a,b,r)=>Math.hypot(a-x,b-z)<r+(k>8?2.4:0),dent=(key,max,px,pz)=>{const v=this.hp[key]=(this.hp[key]||0)+(k>8?999:k>1?2.2:1);Snd.clang(k>1?1:.5);emit(px,H(px,pz)+1.3,pz,{n:k>1?14:7,c:[.42,.33,.24],sp:3,up:1.5,life:.7,size:.16,grav:8});G.trauma=Math.max(G.trauma||0,k>1?.25:.12);if(v<max&&!this.told){this.told=true;callout(Weight.has?'It gives a little. Oda\u2019s Weight would do it in one.':'It gives a little. Keep going, or bring something much heavier.')}return v>=max};
    for(let i=0;i<Q.gates.length;i++){const g=Q.gates[i];if(this.p('g'+i))continue;const a=Math.abs((x-g.x)*Math.sin(g.a)+(z-g.z)*Math.cos(g.a)),b=Math.abs((x-g.x)*Math.cos(g.a)-(z-g.z)*Math.sin(g.a));if(a>1.7+(k>8?2:0)||b>3.6+(k>8?1.5:0))continue;
      if(dent('g'+i,26,g.x,g.z)){Party.act({k:'prog',id:this.id+'-g'+i,ph:1});if(!Missions.phase(this.id))Party.act({k:'prog',id:this.id,ph:1});Missions.cacheKey='';News.send('broke down a gate of '+Q.s.name,0,true)}return true}
    for(let i=0;i<3;i++){const c=Q.A[i];if(this.p('c'+i)||!near(c.x,c.z,1.9))continue;if(!this.ready(i)){if(performance.now()-this.t>2500){this.t=performance.now();callout(!this.p('d'+i)?'Not with that lot at your back.':'The fires first, or there\u2019ll be no bread.')}Snd.clang(.4);return true}
      if(dent('c'+i,16,c.x,c.z)){Party.act({k:'prog',id:this.id+'-c'+i,ph:1});Missions.cacheKey='';if(this.chains()>=3){const m=this.order();Party.act({k:'prog',id:this.id,ph:m?m.waves:5})}}return true}
    return false},
  on(){const s=this.site();return!!s&&NLH.on&&NL.W.terrAt(s.x,s.z).owner!=='party'},
  shut(){const m=this.order();return!!m&&Missions.phase(m.id)<m.waves&&this.chains()<3},
  // ----- what stands in the way of people and enemies -----
  push(o,rad){if(!this.g)return;const Q=this.q,dx=o.x-Q.s.x,dz=o.z-Q.s.z,d=Math.hypot(dx,dz);if(d>TOWN_R+4)return;
    if(this.bar.visible&&Math.abs(d-QRING)<.85+rad){const r=d<QRING?QRING-.85-rad:QRING+.85+rad;o.x=Q.s.x+dx/(d||1)*r;o.z=Q.s.z+dz/(d||1)*r}
    Q.gates.forEach((g,i)=>{if(!this.doors[i].visible)return;const u=(o.x-g.x)*Math.sin(g.a)+(o.z-g.z)*Math.cos(g.a),v=(o.x-g.x)*Math.cos(g.a)-(o.z-g.z)*Math.sin(g.a);if(Math.abs(v)>3.6||Math.abs(u)>.4+rad)return;const w=(u<0?-1:1)*(.4+rad)-u;o.x+=Math.sin(g.a)*w;o.z+=Math.cos(g.a)*w});
    const c=(x,z,r)=>{const ex=o.x-x,ez=o.z-z,e=Math.hypot(ex,ez),m=r+rad;if(e<m&&e>1e-3){o.x=x+ex/e*m;o.z=z+ez/e*m}};
    Q.A.forEach((a,i)=>{if(this.an[i].visible)c(a.x,a.z,.6)});Q.F.forEach((f,i)=>{if(this.fm[i].visible)c(f.x,f.z,.85)});c(Q.tr.x,Q.tr.z,.95)},
  solid(x,y,z,pad){if(!this.g)return false;const Q=this.q,gy=H(x,z);if(this.bar.visible&&y<gy+2.6&&Math.abs(Math.hypot(x-Q.s.x,z-Q.s.z)-QRING)<.8+pad)return true;return y<gy+4.6&&Q.gates.some((g,i)=>this.doors[i].visible&&Math.abs((x-g.x)*Math.sin(g.a)+(z-g.z)*Math.cos(g.a))<.35+pad&&Math.abs((x-g.x)*Math.cos(g.a)-(z-g.z)*Math.sin(g.a))<3.4)},
  build(W){const Q=this.q=this.plan(W),g=this.g=new THREE.Group(),s=Q.s,R=mulberry(s.id*31+7);scene.add(g);const at=(L,x,z,ry=0,y=H(x,z))=>{const m=propMesh(L);m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m},WD=['#5e3c27','#7a5a3a','#6b4b33','#8d6c48','#4d6f86','#7d2c2a'];
    // barred doors, one pair to a gate
    this.doors=Q.gates.map(a=>{const L=[];for(let i=0;i<10;i++)L.push(part(box(.66,4.6,.24),WD[i%3],{p:[-2.97+i*.66,2.2,0],v:.08,seed:i}));for(const y of[.9,2.3,3.7])for(const f of[-1,1])L.push(part(box(6.5,.26,.1),'#35302c',{p:[0,y,f*.16]}));for(const y of[1.6,3])L.push(part(box(7,.36,.34),'#4a3422',{p:[0,y,-.34],r:[0,0,.02]}));for(let i=0;i<8;i++)L.push(part(cone(.09,.34,5),'#80858e',{p:[-2.6+i*.74,2.3,.32],r:[Math.PI/2,0,0]}));return at(L,a.x,a.z,a.a)});
    // the ring round the square: doors, carts and tables out of people's houses
    {const L=[],y0=H(s.x,s.z),n=44;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.sin(a)*QRING,z=Math.cos(a)*QRING,y=H(s.x+x,s.z+z)-y0,o=(c,w,h,d,py,off,rz)=>L.push(part(box(w,h,d),c,{p:[x+Math.sin(a)*off,y+py,z+Math.cos(a)*off],r:[0,a,rz],v:.08,seed:i*7+py*9|0}));
        o('#3b2a1f',3,1.5,.4,.6,-.1,0);o(WD[R()*6|0],2+R(),1+R()*.7,.2,1.5+R()*.4,.18,(R()-.5)*.5);o(WD[R()*6|0],1.6+R(),.9+R()*.6,.18,1.9+R()*.5,-.24,(R()-.5)*.9);o(WD[R()*6|0],1+R(),.5+R()*.4,.6,.5,.45,(R()-.5)*.3);if(i%3===0)L.push(part(cyl(.36,.36,.95,9),'#775637',{p:[x+Math.sin(a)*.8,y+.45,z+Math.cos(a)*.8]}));if(i%2)L.push(part(cone(.08,1.9,5),'#8d6c48',{p:[x+Math.sin(a)*.9,y+1.4,z+Math.cos(a)*.9],r:[Math.cos(a)*1,0,-Math.sin(a)*1]}))}this.bar=at(L,s.x,s.z,0,y0)}
    // each post and the chain that runs from it to the ring
    this.an=Q.A.map((c,i)=>{const L=[part(cyl(.5,.68,.55,9),'#6d655b',{p:[0,.25,0],j:.04}),part(cyl(.2,.26,1.9,8),'#4b4744',{p:[0,1.3,0]}),part(ico(.3,1),'#c9452f',{p:[0,2.3,0]})],e=c.r-QRING,ey=H(s.x+Math.sin(c.a)*QRING,s.z+Math.cos(c.a)*QRING)-H(c.x,c.z)+2.2,n=Math.round(e/.36);for(let q=0;q<=n;q++){const k=q/n,d=k*e;L.push(part(new THREE.TorusGeometry(.17,.05,4,7),'#8b909a',{p:[-Math.sin(c.a)*d,lerp(1.9,ey,k)-Math.sin(k*Math.PI)*.35,-Math.cos(c.a)*d],r:[q%2?Math.PI/2:0,c.a+Math.PI/2,0]}))}return at(L,c.x,c.z)});
    // the fires, and a trough of water to put them out with
    this.fm=Q.F.map((f,i)=>{const L=[];for(let q=0;q<9;q++)L.push(part(box(.9+R()*.7,.15,.18+R()*.2),['#2a211b','#3b2a1f','#1d1815'][q%3],{p:[(R()-.5)*.8,.2+q*.08,(R()-.5)*.8],r:[(R()-.5)*.7,R()*3,(R()-.5)*.7]}));const m=at(L,f.x,f.z),gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(3,1.2,.35),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6}));gl.position.y=1.2;gl.scale.setScalar(4.4);m.add(gl);return m});
    {const L=[part(box(2,.6,.9),'#6b4b33',{p:[0,.35,0]}),part(box(1.8,.04,.7),'#4a8a9a',{p:[0,.63,0]})];for(const q of[-1,1])L.push(part(box(.12,.75,1),'#35302c',{p:[q*.8,.36,0]}));this.trough=at(L,Q.tr.x,Q.tr.z,1)}
    const bk=()=>[part(cyl(.22,.17,.36,9),'#6f5337',{p:[0,.18,0]}),part(cyl(.19,.19,.03,9),'#4a8a9a',{p:[0,.33,0]}),part(new THREE.TorusGeometry(.2,.014,4,10,Math.PI),'#35302c',{p:[0,.36,0]})];this.bk=at(bk(),Q.tr.x+1.5,Q.tr.z+.4);this.hand=at(bk(),0,0,0,0);this.hand.visible=false;
    this.was=null},
  drop(){if(!this.g)return;scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.g=null;this.water=false},
  chips(x,z,n){const y=H(x,z);emit(x,y+1.4,z,{n,c:[.42,.33,.24],sp:6,up:3,life:1.2,size:.32,grav:8,spread:1.6});emit(x,y+1,z,{n:n>>1,c:[.55,.5,.44],sp:3,up:1.5,life:1.6,size:.7,grav:.5,spread:2})},
  update(dt,time){const s=this.site(),near=s&&NLH.on&&!Ins()&&!Cut.on&&Math.hypot(P.x-s.x,P.z-s.z)<150;if(!near||!this.on()||(this.g&&this.wk!==NL.W)){this.drop();if(!near)return;if(!this.on())return}const m=this.order();if(!m)return;if(this.id!==m.id){this.id=m.id;this.hp={};this.was=null}if(!this.g){this.wk=NL.W;this.build(NL.W)}
    const Q=this.q,st=Q.gates.map((g,i)=>this.p('g'+i)?1:0).concat([0,1,2].map(i=>this.p('c'+i)?1:0),[0,1,2,3].map(i=>this.p('f'+i)?1:0)).join(''),shut=this.shut();
    if(st!==this.was||shut!==this.bar.visible){const w=this.was,n=Q.gates.length,live=w!=null;this.was=st;
      Q.gates.forEach((g,i)=>{const v=!this.p('g'+i)&&Missions.phase(m.id)<=m.waves;if(live&&this.doors[i].visible&&!v&&w[i]==='0'){Snd.crack();Snd.boom();this.chips(g.x,g.z,50);G.trauma=Math.max(G.trauma||0,.5);callout('The gate is down!')}this.doors[i].visible=v});
      for(let i=0;i<3;i++){const v=!this.p('c'+i)&&shut;if(live&&w[n+i]==='0'&&this.p('c'+i)){const c=Q.A[i],k=this.chains();Snd.crack();Snd.clang(1);Snd.bell();this.chips(c.x,c.z,24);if(k<3)showBanner(k===1?'One chain broken':'Two chains broken',`${QNAME[i][0].toUpperCase()+QNAME[i].slice(1)}, done. ${k===1?'Two more hold':'One more holds'} the square.`,3600,'#ffd27a')}this.an[i].visible=v}
      for(let i=0;i<4;i++){const v=!this.p('f'+i)&&shut;if(live&&this.fm[i].visible&&!v){const f=Q.F[i],y=H(f.x,f.z);Snd.noise(.9,3000,600,1,.3,'highpass',.3);emit(f.x,y+1,f.z,{n:40,c:[.8,.82,.85],sp:1.6,up:2.4,life:1.8,size:.8,grav:-.6,spread:.8})}this.fm[i].visible=v}
      if(live&&this.bar.visible&&!shut){for(let i=0;i<14;i++){const a=i/14*TAU;this.chips(s.x+Math.sin(a)*QRING,s.z+Math.cos(a)*QRING,16)}Snd.boom();Snd.horn();G.trauma=.8;showBanner('The square is open','Their captain is in there, and he has run out of furniture.',4600,'#ffd27a')}this.bar.visible=shut}
    if(shut)for(let i=0;i<4;i++)if(this.fm[i].visible){const f=Q.F[i],y=H(f.x,f.z),d=Math.hypot(P.x-f.x,P.z-f.z);if(d<60&&Math.random()<dt*22)emit(f.x+(Math.random()-.5)*1.1,y+.6+Math.random()*.5,f.z+(Math.random()-.5)*1.1,{n:1,c:[3.6,1.4,.35],sp:.3,up:2,grav:-1.8,life:.8,size:.34});if(d<60&&Math.random()<dt*4)emit(f.x,y+2,f.z,{n:1,c:[.2,.19,.18],sp:.4,up:1.6,grav:-.6,life:2.6,size:1.1});this.fm[i].children[0].material.opacity=.5+Math.sin(time*11+i)*.12;if(d<1.75&&P.act!=='roll'&&G.mode==='play'&&!this.water&&P.act!=='dead'&&P.act!=='down')applyStatus('burn',1)}
    this.trough.visible=this.bk.visible=shut&&this.fires()>0;if(this.water&&!this.fires())this.water=false;this.hand.visible=this.water;if(this.water)this.hand.position.set(P.x+Math.sin(P.r)*.45-Math.cos(P.r)*.2,P.y+.55,P.z+Math.cos(P.r)*.45+Math.sin(P.r)*.2)},
  prompt(K){if(!this.g||!this.shut())return null;const Q=this.q,D=(a)=>Math.hypot(P.x-a.x,P.z-a.z);
    if(this.fires()){if(!this.water&&D(Q.tr)<2.4)return{t:`<kbd>${K}</kbd>Fill a bucket`,fn:()=>{this.water=true;Snd.noise(.5,900,300,1,.3,'lowpass',.2)}};
      if(this.water)for(let i=0;i<4;i++)if(this.fm[i].visible&&D(Q.F[i])<3.2)return{t:`<kbd>${K}</kbd>Throw the water`,fn:()=>{this.water=false;Party.act({k:'prog',id:this.id+'-f'+i,ph:1});Missions.cacheKey='';const n=this.fires();if(n)callout(`${n} ${n===1?'fire':'fires'} left`);else callout(this.p('d0')?'The fires are out. Now break the post.':'The fires are out. Now that lot.')}}}
    return null},
  // ----- the quest card -----
  key(m){this.id=m.id;const n=this.chains(),Q=this.plan(NL.W),out=Math.hypot(P.x-m.x,P.z-m.z)>TOWN_R-1&&!Q.gates.some((g,i)=>this.p('g'+i));if(out)return Weight.has?'Break down a gate with Oda\u2019s Weight':'Break down a barred gate';const i=this.next();return`Chains ${n} of 3`+(i<0?'':` \u00b7 ${!this.p('d'+i)?['Drive them off the bakers\u2019 stores','Break the wall of shields','Silence the drum'][i]:i===0&&this.fires()?`Put out ${this.fires()} ${this.fires()===1?'fire':'fires'}`:'Break the post'}`)},
  next(){const Q=this.plan(NL.W);let b=-1,bd=1e9;Q.A.forEach((c,i)=>{if(this.p('c'+i))return;const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<bd){bd=d;b=i}});return b},
  target(m){this.id=m.id;const Q=this.plan(NL.W);if(Math.hypot(P.x-m.x,P.z-m.z)>TOWN_R-1){let b=null,bd=1e9;Q.gates.forEach((g,i)=>{const d=Math.hypot(g.x-P.x,g.z-P.z)-(this.p('g'+i)?40:0);if(d<bd){bd=d;b=g}});return{x:b.x,z:b.z,y:2.6}}const i=this.next();if(i<0)return{x:m.x,z:m.z,y:2.4};if(i===0&&this.p('d0')&&this.fires()){if(!this.water)return{x:Q.tr.x,z:Q.tr.z,y:1.6};const f=Q.F.find((f,j)=>!this.p('f'+j));return{x:f.x,z:f.z,y:2}}return{x:Q.A[i].x,z:Q.A[i].z,y:3}}};
