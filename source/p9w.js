
/* ===================== air and weather =====================
   Each biome has its own light, haze and something in the air: falling leaves, pine needles, blown sand, snow, or
   marsh mist with fireflies. Crossing a border blends one into the other over a few seconds. Weather comes and goes:
   every few minutes the air thickens into a snowstorm, a sandstorm or marsh rain, at the same moment for everyone
   in the party (it is worked out from the time of day). Leaving the Northlands gives the old sky back. */
const AIR={ // fog colour + thickness, horizon, zenith, sun colour + strength, sky light, ground light, water
  orchard:{fog:[.62,.53,.42],d:.00165,hor:[.86,.64,.44],zen:[.16,.21,.34],sun:[1,.84,.67],si:2.8,sk:[.58,.62,.74],gr:[.36,.3,.22],wa:'#1f4a55'},
  pine:{fog:[.45,.52,.5],d:.0023,hor:[.64,.65,.55],zen:[.15,.23,.31],sun:[1,.88,.72],si:2.35,sk:[.52,.64,.68],gr:[.24,.29,.21],wa:'#1c464c'},
  marsh:{fog:[.5,.54,.45],d:.0048,hor:[.58,.58,.45],zen:[.2,.25,.27],sun:[.97,.89,.7],si:1.9,sk:[.56,.62,.58],gr:[.28,.3,.2],wa:'#2f4434'},
  desert:{fog:[.8,.62,.45],d:.0014,hor:[.92,.66,.43],zen:[.2,.31,.48],sun:[1,.87,.68],si:3.1,sk:[.64,.66,.76],gr:[.5,.35,.24],wa:'#2b6f70'},
  snow:{fog:[.68,.74,.82],d:.0021,hor:[.66,.69,.76],zen:[.2,.28,.43],sun:[1,.93,.84],si:2.0,sk:[.6,.68,.82],gr:[.44,.48,.54],wa:'#38647a'}};
const FALL={ // what drifts by: colours, fall speed, wind, sway, size, how much on a calm day, in a storm; line: streaks
  orchard:{a:'#c4702a',b:'#dba23c',f:.85,w:[1.2,.4],sw:1.3,s:.11,n:.1,st:.3},pine:{a:'#6f7f45',b:'#93855a',f:.55,w:[.6,.2],sw:.9,s:.055,n:.12,st:.35},marsh:{a:'#aebcba',b:'#c5d0cc',f:15,w:[1.4,.3],sw:0,s:.42,n:0,st:.75,line:1},
  desert:{a:'#dcb07c',b:'#c98f5c',f:.35,w:[8.5,2.2],sw:.7,s:.055,n:.1,st:1},snow:{a:'#f2f6fa',b:'#dbe6f0',f:1.5,w:[1.3,.6],sw:.8,s:.085,n:.3,st:1}};
const Air={cur:null,old:null,kind:null,amt:0,storm:0,
  enter(){if(!this.old)this.old={fog:SKY.fog.clone(),hor:SKY.hor.clone(),zen:SKY.zen.clone(),d:scene.fog.density,sun:W_.sun.color.clone(),si:W_.sun.intensity,sk:W_.hemi.color.clone(),gr:W_.hemi.groundColor.clone(),wa:M.water.color.clone(),en:M.water.envMapIntensity};M.water.envMapIntensity=.2;this.cur=null;this.points();this.mesh.visible=true},
  exit(){const o=this.old;if(!o)return;SKY.fog.copy(o.fog);SKY.hor.copy(o.hor);SKY.zen.copy(o.zen);scene.fog.color.copy(o.fog);scene.fog.density=o.d;W_.sun.color.copy(o.sun);W_.sun.intensity=o.si;W_.hemi.color.copy(o.sk);W_.hemi.groundColor.copy(o.gr);M.water.color.copy(o.wa);M.water.envMapIntensity=o.en;this.old=null;if(this.mesh)this.mesh.visible=false;if(W_.motes)W_.motes.visible=true},
  // 0 calm .. 1 a full storm; the same on every computer in the party
  weather(){const t=Date.now()/1000,s=Math.sin(t/97)+Math.sin(t/61+2)+Math.sin(t/37+5);return this.force!=null?this.force:sstep(.95,1.9,s)},
  mix(){const S=NL.W.shares(P.x,P.z),B=NL.W.BIOMES,o={fog:[0,0,0],d:0,hor:[0,0,0],zen:[0,0,0],sun:[0,0,0],si:0,sk:[0,0,0],gr:[0,0,0],wa:[0,0,0]};for(let i=0;i<5;i++){const w=S[i];if(!w)continue;const A=AIR[B[i]];for(const k in o){if(k==='wa'){const c=A.wc||(A.wc=(c=>[c.r,c.g,c.b])(new THREE.Color(A.wa)));for(let q=0;q<3;q++)o.wa[q]+=c[q]*w}else if(typeof o[k]==='number')o[k]+=A[k]*w;else for(let q=0;q<3;q++)o[k][q]+=A[k][q]*w}}return o},
  update(rdt,time){if(!this.old)return;const T=this.mix(),first=!this.cur,k=first?1:1-Math.exp(-rdt*.9);if(first)this.cur=JSON.parse(JSON.stringify(T));const C=this.cur;for(const q in T)if(typeof T[q]==='number')C[q]+=(T[q]-C[q])*k;else for(let i=0;i<3;i++)C[q][i]+=(T[q][i]-C[q][i])*k;
    const b=NL.W.biome(P.x,P.z),wx=this.weather();this.storm=first?wx:damp(this.storm,wx,.35,rdt);const st=this.storm,thick={orchard:.5,pine:1,marsh:.7,desert:4.2,snow:4.4}[b];this.thk=first?thick:damp(this.thk,thick,.6,rdt);
    const dim=1-st*.42;SKY.fog.setRGB(...C.fog);SKY.hor.setRGB(...C.hor).lerp(SKY.fog,st*.6);SKY.zen.setRGB(...C.zen).lerp(SKY.fog,st*.45);scene.fog.color.copy(SKY.fog);scene.fog.density=C.d*(1+st*this.thk)/(1+.4*Giant.high());Far.cap.value=.7+.3*Math.min(1,st*1.3);W_.sun.color.setRGB(...C.sun);W_.sun.intensity=C.si*dim;W_.hemi.color.setRGB(...C.sk);W_.hemi.groundColor.setRGB(...C.gr);M.water.color.setRGB(...C.wa);
    // the Spire is never fogged, so it shows from anywhere: it pales with distance instead, and a storm hides it
    const sp=NL.spire;if(sp&&sp.userData.fade){const q=clamp(Math.hypot(sp.position.x-P.x,sp.position.z-P.z)/4200,0,.6),f=q+(1-q)*Math.min(1,st*1.15)*clamp(q*9,0,1);for(const[m,c]of sp.userData.fade)m.color.copy(c).lerp(SKY.fog,f)}
    if(W_.motes)W_.motes.visible=b==='marsh'||b==='orchard';
    // the particles fade out before they change into something else
    const F=FALL[b],want=F.n+(F.st-F.n)*st,U=this.U;if(this.kind!==b){this.amt=Math.max(0,this.amt-rdt*.8);if(this.amt<=.01){this.kind=b;U.uA.value.set(F.a);U.uB.value.set(F.b);U.uF.value=F.f;U.uSw.value=F.sw;U.uS.value=F.s;U.uLn.value=F.line||0}}else this.amt=damp(this.amt,want,.8,rdt);
    const Q=FALL[this.kind||b],g=1+st*1.1;this.wx=(this.wx||0)+Q.w[0]*g*rdt;this.wz=(this.wz||0)+Q.w[1]*g*rdt;this.fy=(this.fy||0)+Q.f*(1+st*.35)*rdt;U.uW.value.set(this.wx%30,this.fy%16,this.wz%30);U.uAmt.value=this.amt;U.uC.value.copy(camera.position);U.uT.value=time;U.uH.value=renderer.domElement.height;this.mesh.visible=this.amt>.01},
  points(){if(this.mesh)return;const n=[600,1500,2400][save.settings.q]||1500,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n*3),R=mulberry(31);for(let i=0;i<n;i++){p[i*3]=R()*30;p[i*3+1]=R()*16;p[i*3+2]=R()*30;s[i*3]=R();s[i*3+1]=R();s[i*3+2]=i/n}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('seed',new THREE.BufferAttribute(s,3));this.U={uC:{value:new THREE.Vector3()},uW:{value:new THREE.Vector3()},uT:{value:0},uF:{value:1},uSw:{value:1},uS:{value:.1},uH:{value:720},uAmt:{value:0},uLn:{value:0},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()}};
    this.mesh=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,
      vertexShader:`attribute vec3 seed;uniform vec3 uC,uW,uA,uB;uniform float uT,uSw,uS,uH,uAmt,uF;varying float vA,vR;varying vec3 vC;void main(){vec3 p=position+vec3(uW.x,-uW.y,uW.z);p.x+=sin(uT*(.6+seed.x)+seed.y*6.28)*uSw;p.z+=cos(uT*(.5+seed.y)+seed.x*6.28)*uSw;
        vec3 o=uC-vec3(15.,6.,15.);p=o+mod(p-o,vec3(30.,16.,30.));vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=step(seed.z,uAmt)*smoothstep(.8,2.6,d)*smoothstep(15.5,10.,d);vC=mix(uA,uB,seed.x);vR=uT*(1.+seed.y*2.)+seed.x*6.28;gl_PointSize=vA>0.?max(1.5,uS*(.6+seed.y*.8)*uH*.96/max(.5,d)):0.;}`,
      fragmentShader:`uniform float uLn,uSw;varying float vA,vR;varying vec3 vC;void main(){vec2 c=gl_PointCoord-.5;float a;if(uLn>.5){a=smoothstep(.045,.0,abs(c.x+c.y*.08))*smoothstep(.5,.2,abs(c.y))*.5;}else{float s=sin(vR),k=cos(vR);c=vec2(c.x*k-c.y*s,c.x*s+c.y*k);c.y*=1.+.9*abs(sin(vR*.7))*step(1.,uSw);a=smoothstep(.5,.32,length(c));}a*=vA;if(a<.02)discard;gl_FragColor=vec4(vC*.82,a*.92);}`}));
    this.mesh.frustumCulled=false;this.mesh.renderOrder=4;scene.add(this.mesh)}};

/* ===================== the sound of each biome =====================
   One soft wind that changes pitch and strength, and small voices now and then: birds, frogs, crickets, owls, a
   creaking pine, a hawk. All made on the spot, like the rest of the game's sounds. */
const Amb={g:null,next:3,
  WIND:{orchard:[420,.5,.03],pine:[620,1.4,.05],marsh:[260,.6,.022],desert:[900,2.2,.045],snow:[760,2.8,.055]},
  setup(){const c=Snd.ctx;if(!c||this.g)return;const s=c.createBufferSource();s.buffer=Snd.nb;s.loop=true;this.f=c.createBiquadFilter();this.f.type='bandpass';this.g=c.createGain();this.g.gain.value=0;s.connect(this.f);this.f.connect(this.g);this.g.connect(Snd.master);s.start()},
  exit(){if(this.g)this.g.gain.setTargetAtTime(0,Snd.ctx.currentTime,.5)},
  update(rdt){const c=Snd.ctx;if(!c)return;this.setup();const b=NL.W.biome(P.x,P.z),W=this.WIND[b],t=c.currentTime,st=Air.storm;this.wt=(this.wt||0)-rdt;if(this.wt<=0){this.wt=.8+Math.random()*1.4;const gust=.6+Math.random()*.8;this.f.frequency.setTargetAtTime(W[0]*(.8+Math.random()*.5)*(1+st*.5),t,1.2);this.f.Q.setTargetAtTime(W[1],t,1);this.g.gain.setTargetAtTime(W[2]*gust*(1+st*2.6),t,1.1)}
    this.next-=rdt;if(this.next>0||G.paused)return;this.next=2.2+Math.random()*5.5;this.voice(b,Math.random(),st)},
  chirp(f,n,v,gap=.11){for(let i=0;i<n;i++)Snd.tone('sine',f*(1+Math.random()*.12),f*(.82+Math.random()*.4),.07+Math.random()*.05,v*(.7+Math.random()*.5),.5,i*gap)},
  voice(b,r,st){const v=.016*(1-st*.7);
    if(b==='orchard'){if(r<.55)this.chirp(2600+Math.random()*900,2+(Math.random()*4|0),v);else if(r<.8)this.chirp(1700,2,v*1.1,.2);else for(let i=0;i<10;i++)Snd.tone('triangle',4300,4250,.03,v*.35,.1,i*.06)}
    else if(b==='pine'){if(r<.35)this.chirp(3300,5,v*.8,.07);else if(r<.6){Snd.tone('sine',420,390,.35,v*1.6,.8);Snd.tone('sine',400,350,.6,v*1.6,.8,.5)}else if(r<.8)for(let i=0;i<7;i++)Snd.noise(.03,1500,900,3,v*2.4,'bandpass',.5,i*.055);else Snd.noise(.7,260,190,9,v*2.2,'bandpass',.4)}
    else if(b==='marsh'){if(r<.7){const n=2+(Math.random()*4|0),f=170+Math.random()*160;for(let i=0;i<n;i++){Snd.tone('sawtooth',f,f*1.35,.09,v*.9,.25,i*.24);Snd.tone('sine',f*2,f*2.6,.08,v*.6,.25,i*.24)}}else if(r<.85)for(let i=0;i<14;i++)Snd.tone('triangle',3900,3850,.025,v*.4,.1,i*.05);else Snd.tone('sine',240,120,.12,v*2,.4)}
    else if(b==='desert'){if(r<.35){Snd.tone('sawtooth',2300,1500,.7,v*.35,.9);Snd.tone('sine',2350,1520,.7,v*.8,.9)}else if(r<.6)for(let i=0;i<9;i++)Snd.noise(.025,5200,4800,6,v*1.4,'bandpass',.1,i*.045);else Snd.noise(1.8,500,1400,2,v*2,'bandpass',.5)}
    else{if(r<.55)Snd.noise(2.4,420,980,7,v*3,'bandpass',.7);else if(r<.75)this.chirp(2100,2,v*.6,.3);else Snd.noise(.12,2600,1200,3,v*1.6,'bandpass',.6)}}};

/* ===================== wildlife =====================
   Animals that belong to each biome. They graze and wander, look up, and run from anyone who comes close or fights
   nearby. They are only scenery: nothing hunts them, they drop nothing, and each player sees their own.
   One animal is one draw call: its pieces share a skeleton of stiff joints. */
const WILD={orchard:[['doe',3,[2,4]],['deer',2,[1,2]],['hare',4,[1,3]],['bird',4,[4,8]]],pine:[['deer',3,[1,3]],['doe',2,[2,3]],['fox',2,[1,1]],['hare',2,[1,2]],['bird',2,[3,6]]],marsh:[['frog',5,[2,5]],['heron',4,[1,3]],['bird',2,[3,6]]],
  desert:[['gaz',4,[3,6]],['lizard',5,[1,3]],['hawk',2,[1,2]]],snow:[['reindeer',4,[3,6]],['share',3,[1,3]],['afox',2,[1,1]],['gull',1,[2,4]]]};
const KIND={doe:{v:8.5,w:1.1,see:15,sz:1},deer:{v:9,w:1.1,see:16,sz:1.08},reindeer:{v:8,w:1.2,see:13,sz:1.05},gaz:{v:11,w:1.3,see:20,sz:.88},fox:{v:7.5,w:1.4,see:12,sz:1.1},afox:{v:7.5,w:1.4,see:12,sz:1},hare:{v:8.5,w:1.5,see:9,sz:1.15,hop:1},share:{v:8.5,w:1.5,see:9,sz:1.15,hop:1},frog:{v:3,w:.6,see:3.5,sz:1.3,hop:1},heron:{v:6,w:.5,see:13,sz:1.15,fly:1},lizard:{v:5,w:.7,see:5,sz:1.3},bird:{v:7,w:.5,see:10,sz:1.25,fly:1},gull:{v:7,w:.5,see:11,sz:1,fly:1},hawk:{v:9,w:0,see:0,sz:1,soar:1}};
const Wild={L:[],geo:{},t:0,
  cap(){return[7,14,20][save.settings.q]||14},
  // the skinned body of one kind, built once from its pieces
  body(n){if(this.geo[n])return this.geo[n];const B=MDL.parts[n+'_body'].m,J=[[0,0,0]],par=[-1],G=[],add=(piece,at,p,mir)=>{const i=J.length;J.push(at);par.push(p);const P=MDL.parts[`${n}_${piece}`],m=new THREE.Matrix4().makeTranslation(at[0],at[1],at[2]);if(mir)m.multiply(new THREE.Matrix4().makeScale(-1,1,1));for(const kd in P.G){const g=MDL.geo(P,kd,m,{seed:i});g.userData.b=i;G.push(g)}return i},R={};
    {const P=MDL.parts[n+'_body'];for(const kd in P.G){const g=MDL.geo(P,kd,new THREE.Matrix4(),{});g.userData.b=0;G.push(g)}}
    if(B.head)R.head=add('head',B.head,0);if(B.tail)R.tail=add('tail',B.tail,0);if(B.kind==='lizard')R.tail=add('tail',[0,.03,-.09],0);
    R.legs=[];if(B.fleg)for(const[u,l,q,k]of[['fu','fl',B.fleg,0],['hu','hl',B.hleg,1]])for(const s of[1,-1]){const a=add(u,[q[0]*s,q[1],q[2]],0,s<0),b=add(l,[q[0]*s,q[1]+B.shin[k],q[2]+(k?B.hz:0)],a,s<0);R.legs.push([a,b,k,s])}
    if(B.kind==='frog')for(const s of[1,-1])R.legs.push([add('leg',[B.hleg[0]*s,B.hleg[1],B.hleg[2]],0,s<0),0,1,s]);if(B.leg)for(const s of[1,-1])R.legs.push([add('leg',[B.leg[0]*s,B.leg[1],B.leg[2]],0,s<0),0,0,s]);if(B.legs)for(const q of B.legs)for(const s of[1,-1])R.legs.push([add('leg',[q[0]*s,q[1],q[2]],0,s<0),0,q[2]<0?1:0,s]);
    R.wings=[];if(B.wing)for(const s of[1,-1])R.wings.push([add('wing',[B.wing[0]*s,B.wing[1],B.wing[2]],0,s<0),s]);
    for(const g of G){const c=g.attributes.position.count,si=new Uint8Array(c*4),sw=new Float32Array(c*4);for(let i=0;i<c;i++){si[i*4]=g.userData.b;sw[i*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}
    const g=mergeGeometries(G);return this.geo[n]={g,J,par,R,kind:B.kind,inv:J.map(j=>new THREE.Matrix4().makeTranslation(-j[0],-j[1],-j[2]))}},
  make(n,x,z,fl){const A=this.body(n),K=KIND[n],root=new THREE.Group(),b=A.J.map(j=>{const o=new THREE.Bone();o.userData.p=j;return o});A.J.forEach((j,i)=>{const p=A.par[i];(p<0?root:b[p]).add(b[i]);const q=p<0?[0,0,0]:A.J[p];b[i].position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2])});root.updateMatrixWorld(true);
    const m=new THREE.SkinnedMesh(A.g,M.flat);m.bind(new THREE.Skeleton(b,A.inv),new THREE.Matrix4());m.castShadow=!K.soar;m.receiveShadow=true;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.6,0),2);root.add(m);const s=K.sz*(.9+Math.random()*.2);root.scale.setScalar(s);scene.add(root);
    const a={n,K,A,b,root,m,x,z,y:0,r:Math.random()*TAU,sp:0,ph:Math.random()*9,st:'graze',t:Math.random()*4,tx:x,tz:z,fl,alt:0,hx:x,hz:z,seed:Math.random()*9};if(K.soar){a.st='soar';a.alt=16+Math.random()*12}this.L.push(a);return a},
  drop(a){scene.remove(a.root);a.m.skeleton.dispose();this.L.splice(this.L.indexOf(a),1)},
  exit(){for(const a of this.L.slice())this.drop(a)},
  spawn(){const W=NL.W,b=W.biome(P.x,P.z);if(!MDL.ready||this.L.length>=this.cap())return;const vx=-Math.sin(camS.yaw),vz=-Math.cos(camS.yaw);
    for(let t=0;t<8;t++){const a=Math.random()*TAU,d=38+Math.random()*30,dx=Math.sin(a),dz=Math.cos(a);if(this.L.length>5&&dx*vx+dz*vz>.55)continue;const x=P.x+dx*d,z=P.z+dz*d,bb=W.biome(x,z);if(x<W.X0+80||x>W.X1-80||z>-90||z<W.Z0+80)continue;const up=Giant.on(W,x,z)&&(W.giant.kind!=='table'||Math.abs(W.h(x+3,z)-W.h(x-3,z))>2),n=up?'hawk':pickW(WILD[bb],Math.random()),K=KIND[n],h=W.h(x,z),wet=n==='frog'||n==='heron';
      if(W.siteAt(x,z,wet?0:4)||W.roadDist(x,z)<4)continue;if(wet?(h<W.WATER-.35||h>W.WATER+.6):h<W.WATER+.3)continue;if(FOES.some(f=>!f.dead&&Math.hypot(f.x-x,f.z-z)<18))continue;
      const q=up?[1,2]:WILD[bb].find(k=>k[0]===n)[2],c=Math.min(q[0]+Math.floor(Math.random()*(q[1]-q[0]+1)),this.cap()-this.L.length),fl={};for(let i=0;i<c;i++){const px=x+(Math.random()-.5)*(n==='bird'?5:10),pz=z+(Math.random()-.5)*(n==='bird'?5:10);if(W.h(px,pz)<W.WATER-(wet?.4:-.2))continue;this.make(n,px,pz,fl)}return}},
  update(rdt,dt,time){const now=performance.now();if(now-this.t>1300){this.t=now;this.spawn();for(const a of this.L.slice())if(Math.hypot(a.x-P.x,a.z-P.z)>(a.K.soar?170:105)||a.alt>34)this.drop(a)}
    if(dt<=0)return;const loud=Hush.hides(P)?.3:(Horse.riding&&P.sp>.9)||P.act==='atk'||P.act==='heavy'?1.7:P.sp>1.25?1.35:P.sp<.6?.7:1;
    for(const a of this.L){const K=a.K,dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);a.t-=dt;
      if(K.soar){a.r+=dt*.32;a.x=a.hx+Math.sin(a.r)*22;a.z=a.hz+Math.cos(a.r)*22;this.pose(a,dt,time);a.root.position.set(a.x,W_h(a.x,a.z)+a.alt+Math.sin(time*.4+a.seed)*2,a.z);a.root.rotation.set(0,a.r+Math.PI/2,0);a.b[0].rotation.z=-.35;continue}
      // who frightens it: the Warden, or an enemy
      let fx=0,fz=0,scared=d<K.see*loud;if(scared){fx=dx;fz=dz}else if(((time*3+a.seed*7)|0)%4===0)for(const f of FOES)if(!f.dead&&Math.abs(f.x-a.x)<9&&Math.abs(f.z-a.z)<9){scared=true;fx=a.x-f.x;fz=a.z-f.z;break}
      if(!scared&&a.fl.run>time&&a.st!=='flee'){scared=true;fx=a.fl.x;fz=a.fl.z}
      if(scared&&(a.st!=='flee'||d<K.see*.8)){if(a.st!=='flee')a.t=2.4+Math.random()*2;a.st='flee';if(!(a.fl.run>time)&&d<K.see*loud){a.fl.run=time+.7;a.fl.x=fx;a.fl.z=fz}a.want=Math.atan2(fx,fz)+Math.sin(a.seed*5)*.45}
      let spd=0;if(a.st==='flee'){spd=K.v;if(K.fly)a.alt=Math.max(a.alt,.01);if(a.t<=0&&d>K.see*1.6){a.st='walk';a.t=3;a.tx=a.x;a.tz=a.z}}
      else if(a.st==='walk'){const ex=a.tx-a.x,ez=a.tz-a.z,e=Math.hypot(ex,ez);if(e<.6||a.t<=0){a.st=Math.random()<.3?'look':'graze';a.t=2+Math.random()*6}else{a.want=Math.atan2(ex,ez);spd=K.w}}
      else if(a.t<=0){if(a.st==='graze'&&Math.random()<.4){a.st='look';a.t=1.5+Math.random()*2}else{const q=Math.random()*TAU,r=2+Math.random()*7;a.tx=a.x+Math.sin(q)*r;a.tz=a.z+Math.cos(q)*r;a.st='walk';a.t=8}}
      if(K.fly&&a.alt>0){if(a.st==='flee')a.alt+=dt*(2.6+Math.min(3,a.alt*.4));else{a.alt-=dt*3;if(a.alt<=0)a.alt=0}}
      a.sp=damp(a.sp,spd,spd>a.sp?5:3,dt);if(a.sp>.05&&a.want!=null){
        // around water and steep ground rather than through them
        if(a.alt<=0){const W=NL.W,wet=a.n==='frog'||a.n==='heron'?-.45:.15,bad=r=>{const h=H(a.x+Math.sin(r)*2.4,a.z+Math.cos(r)*2.4);return h<W.WATER+wet||Math.abs(h-a.y)>2.6};if(bad(a.want))for(const q of[.7,-.7,1.4,-1.4,2.2,-2.2])if(!bad(a.want+q)){a.want+=q;if(a.st==='walk')a.t=Math.min(a.t,.4);break}}
        a.r=dampAng(a.r,a.want,a.st==='flee'?7:3.5,dt);a.x+=Math.sin(a.r)*a.sp*dt;a.z+=Math.cos(a.r)*a.sp*dt;if(a.alt<=0)NL.collide(a,.35)}
      a.y=damp(a.y||H(a.x,a.z),H(a.x,a.z),14,dt);this.pose(a,dt,time);a.root.position.set(a.x,(a.n==='frog'||a.n==='heron'?Math.max(a.y,a.n==='frog'?NL.W.WATER-.03:-9):a.y)+a.alt+(a.lift||0),a.z);a.root.rotation.set(a.tilt||0,a.r,0)}},
  pose(a,dt,time){const b=a.b,R=a.A.R,K=a.K,run=a.sp/K.v,go=Math.min(1,a.sp/1.2);a.lift=0;a.tilt=0;
    if(R.wings.length){const fly=a.alt>0||K.soar,f=K.soar?Math.sin(time*2+a.seed)*.08+(Math.sin(time*.7+a.seed)>.8?Math.sin(time*9)*.35:0)+.12:fly?Math.sin(time*(a.n==='heron'?9:19)+a.seed)*.95:0;for(const[i,s]of R.wings){b[i].rotation.set(0,fly?0:s*1.35,fly?s*f:-s*.12);b[i].scale.setScalar(fly?1:.72)}
      if(a.n!=='heron'){if(!fly){a.lift=.05+(a.st==='walk'?Math.abs(Math.sin(time*11+a.seed))*.07:0);b[0].rotation.x=a.st==='graze'&&Math.sin(time*5+a.seed)>.4?.55:0}else b[0].rotation.x=-.12;return}
      a.ph+=dt*(3+a.sp*3);if(fly){for(const l of R.legs)b[l[0]].rotation.x=1.35;b[R.head].rotation.x=.45;b[0].rotation.x=0}else{for(const[i,,,s]of R.legs)b[i].rotation.x=Math.sin(a.ph+(s>0?0:Math.PI))*.4*go;b[R.head].rotation.x=a.st==='graze'&&Math.sin(time*.6+a.seed)>.55?1.5:Math.sin(a.ph)*.08*go}return}
    if(K.hop){a.ph+=dt*(a.sp>.1?6+run*9:0);const h=Math.max(0,Math.sin(a.ph))*go,big=a.n==='frog'?.22:.3;a.lift=h*big*(.4+run);a.tilt=-Math.cos(a.ph)*.3*go*(h>0?1:.3);if(a.n==='frog'){for(const[i,,,s]of R.legs)b[i].rotation.set(h*1.1,s*-h*.4,0);b[0].scale.y=1+Math.sin(time*7+a.seed)*.03*(1-go)}
      else{for(const[u,l,hind]of R.legs){b[u].rotation.x=hind?-.2+h*1.1:-h*.9;b[l].rotation.x=hind?h*.7:h*.5}b[R.head].rotation.x=a.st==='graze'?.35+Math.sin(time*8)*.03:-.05+a.tilt*-.6}return}
    if(a.n==='lizard'){a.ph+=dt*(a.sp*9);const w=Math.sin(a.ph);b[0].rotation.y=w*.18*go;b[R.tail].rotation.y=-w*.5*go+Math.sin(time*1.3+a.seed)*.1;R.legs.forEach(([i,,k,s])=>{b[i].rotation.y=w*(k?-1:1)*s*.6*go});return}
    // four long legs: a walk, a trot, then a bound with the back arching
    a.ph+=dt*(2.6*go+a.sp*1.15);const p=a.ph,bd=sstep(.45,.85,run),amp=(.42+.38*run)*go;for(const[u,l,hind,s]of R.legs){const ph=p+(hind?Math.PI*(1-.15*bd):0)+(s>0?0:Math.PI*(1-bd*.85)),q=Math.sin(ph),f=Math.max(0,Math.cos(ph));b[u].rotation.x=-q*amp;b[l].rotation.x=(hind?-.36:.75)*f*amp*1.4}
    a.lift=bd*Math.max(0,Math.sin(p*1+.6))*.22;b[0].rotation.x=bd*Math.sin(p+1.1)*.1;const down=a.st==='graze'?1:0;a.hd=damp(a.hd||0,down,2.2,dt);b[R.head].rotation.x=a.hd*(1.75+Math.sin(time*2.6+a.seed)*.06)+bd*.35-Math.sin(p)*.05*go;b[R.head].rotation.y=a.st==='look'?Math.sin(time*.9+a.seed)*.7:0;b[R.tail].rotation.x=run>.4?.9:Math.sin(time*3+a.seed)>.85?Math.sin(time*22)*.3:0}};
function W_h(x,z){return NL.W.h(x,z)}
