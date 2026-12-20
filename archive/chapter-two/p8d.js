
/* ===================== the vision: where the other eight fell =====================
   Touching the Prodrome's shard shows the Warden what the other lights became. The vision is its own
   scene: a sky dome, a ground plane, a key light and drifting particles, all re-dressed per Symptom.
   Each vignette: the light streaks down, lands, the Symptom assembles from its fragments, idles, then
   performs its signature attack. A shard prologue and epilogue frame the eight. */
const ORD=['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth'];
const BEARINGS=SYM_BEAR;
const VOID_ENV={top:[.004,.012,.016],hor:[.02,.055,.064],bot:[.006,.014,.016],fog:[.012,.034,.04],fd:.02,g1:'#0d1517',g2:'#06090a',key:[.45,1,.92],ki:1.4,kd:[-.3,.8,.5],hs:[.2,.45,.42],hg:[.02,.04,.04],hi:.6,ex:.95,water:true,stars:1,amb:{c:[.4,2.2,1.9],dir:1,rate:10}};
const VSKY_VS=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const VSKY_FS=`uniform vec3 uTop,uHor,uBot,uSun,uKD;uniform float uT,uStar;varying vec3 vD;
  float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.?mix(uHor,uTop,pow(clamp(y,0.,1.),.55)):mix(uHor,uBot,pow(clamp(-y*3.,0.,1.),.6));
    float s=max(dot(d,normalize(uKD)),0.);c+=uSun*(pow(s,6.)*.22+pow(s,70.)*.9);
    if(uStar>0.&&y>0.){vec3 q=d*230.;vec3 i=floor(q);float r=h3(i);float st=step(.9935,r)*smoothstep(.42,.0,length(fract(q)-.5));c+=vec3(.9,.97,1.)*st*uStar*1.6*(.6+.4*sin(uT*2.+r*90.))*smoothstep(0.,.2,y);}
    gl_FragColor=vec4(c,1.);}`;
const Vision={on:false,VS:null,seq:null,k:0,i:0,t:0,dur:1,S:null,cur:null,former:null,orb:null,orbs:null,fl:0,ex:1,cb:null,ending:false,trans:false,props:null,
  build(){if(this.VS)return;const VS=this.VS=new THREE.Scene();VS.fog=new THREE.FogExp2(0,.03);
    const U=this.skyU={uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uBot:{value:new THREE.Color()},uSun:{value:new THREE.Color()},uKD:{value:new THREE.Vector3(0,1,0)},uT:{value:0},uStar:{value:0}};
    const sm=new THREE.ShaderMaterial({uniforms:U,vertexShader:VSKY_VS,fragmentShader:VSKY_FS,side:THREE.BackSide,depthWrite:false,fog:false});
    const sky=new THREE.Mesh(new THREE.SphereGeometry(320,32,16),sm);sky.renderOrder=-10;sky.frustumCulled=false;VS.add(sky);
    this.envScene=new THREE.Scene();this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40,32,16),sm));
    const g=new THREE.PlaneGeometry(260,260,90,90);g.rotateX(-Math.PI/2);this.gBase=Float32Array.from(g.attributes.position.array);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
    this.gMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,flatShading:true});
    this.wMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:.4,envMapIntensity:1.5});
    this.ground=new THREE.Mesh(g,this.gMat);this.ground.receiveShadow=true;VS.add(this.ground);
    this.hemi=new THREE.HemisphereLight(0xffffff,0x333333,.8);VS.add(this.hemi);
    const k=this.key=new THREE.DirectionalLight(0xffffff,2);k.castShadow=true;const sz=Math.min(2048,QS().shadow||1024);k.shadow.mapSize.set(sz,sz);
    const c=k.shadow.camera;c.left=c.bottom=-20;c.right=c.top=20;c.near=1;c.far=140;k.shadow.bias=-.0004;k.shadow.normalBias=.04;VS.add(k,k.target);
    this.amb=this.buildAmb();VS.add(this.amb.pts,this.amb.rain);
    this.keep=new Set([sky,this.ground,this.hemi,k,k.target,this.amb.pts,this.amb.rain])},
  // drifting motes, snow or rain around the stage
  buildAmb(){const N=1500,g=new THREE.BufferGeometry(),p=new Float32Array(N*3),s=new Float32Array(N*3),R=mulberry(41);
    for(let i=0;i<N;i++){p[i*3]=(R()-.5)*46;p[i*3+1]=R()*16;p[i*3+2]=(R()-.5)*46;s[i*3]=R();s[i*3+1]=R();s[i*3+2]=R()}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('seed',new THREE.BufferAttribute(s,3));
    const U={uT:{value:0},uC:{value:new THREE.Color()},uDir:{value:1},uSpd:{value:.4},uSnow:{value:0},uPR:FX.u.uPR};
    const pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`attribute vec3 seed;uniform float uT,uDir,uSpd,uSnow,uPR;varying float vA;void main(){vec3 p=position;float s=uSpd*(.45+seed.x*.9);p.y=mod(p.y+uDir*uT*s,16.);
        p.x+=sin(uT*(.4+seed.z*.5)+seed.y*6.28)*(.5+uSnow*1.1);p.z+=cos(uT*(.3+seed.x*.4)+seed.z*6.28)*.6;
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=smoothstep(0.,1.2,p.y)*smoothstep(16.,12.,p.y)*mix(.35+.65*sin(uT*2.2+seed.x*40.),1.,uSnow)*smoothstep(1.,3.,-mv.z);
        gl_PointSize=min(14.*uPR,(.5+seed.z*1.1+uSnow*.9)*uPR*(40./max(.5,-mv.z)));}`,
      fragmentShader:`uniform vec3 uC;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uC*smoothstep(.5,0.,d)*vA,1.);}`}));
    pts.frustumCulled=false;
    const RN=1100,rg=new THREE.BufferGeometry(),rp=new Float32Array(RN*6),re=new Float32Array(RN*2),rs=new Float32Array(RN*2);
    for(let i=0;i<RN;i++){const x=(R()-.5)*40,y=R()*18,z=(R()-.5)*40,sd=R();for(let j=0;j<2;j++){rp[i*6+j*3]=x;rp[i*6+j*3+1]=y;rp[i*6+j*3+2]=z;re[i*2+j]=j;rs[i*2+j]=sd}}
    rg.setAttribute('position',new THREE.BufferAttribute(rp,3));rg.setAttribute('aE',new THREE.BufferAttribute(re,1));rg.setAttribute('aS',new THREE.BufferAttribute(rs,1));
    const rain=new THREE.LineSegments(rg,new THREE.ShaderMaterial({uniforms:{uT:U.uT},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`attribute float aE,aS;uniform float uT;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*(17.+aS*8.),18.)+aE*.8;p.x+=aE*.14;vA=.25+aE*.75;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(vec3(.42,.46,.7)*vA*.55,1.);}`}));rain.frustumCulled=false;rain.visible=false;
    return{pts,rain,U}},
  applyEnv(e){const U=this.skyU,C=(c,a)=>c.setRGB(a[0],a[1],a[2]);C(U.uTop.value,e.top);C(U.uHor.value,e.hor);C(U.uBot.value,e.bot);
    U.uSun.value.setRGB(e.key[0]*e.ki*.5,e.key[1]*e.ki*.5,e.key[2]*e.ki*.5);U.uKD.value.set(e.kd[0],e.kd[1],e.kd[2]).normalize();U.uStar.value=e.stars||0;
    C(this.VS.fog.color,e.fog);this.VS.fog.density=e.fd;C(this.hemi.color,e.hs);C(this.hemi.groundColor,e.hg);this.hemi.intensity=e.hi;C(this.key.color,e.key);this.key.intensity=e.ki;this.key.position.copy(U.uKD.value).multiplyScalar(50);
    this.ex=e.ex;renderer.toneMappingExposure=e.ex;
    const g=this.ground.geometry,Pp=g.attributes.position,Cl=g.attributes.color,n=simplex((e.g1.charCodeAt(1)*7+e.g2.charCodeAt(2))|0),c1=new THREE.Color(e.g1),c2=new THREE.Color(e.g2),c=new THREE.Color();
    for(let i=0;i<Pp.count;i++){const x=this.gBase[i*3],z=this.gBase[i*3+2],r=Math.hypot(x,z);
      const h=e.water?0:(n(x*.035,z*.035)*2.8+n(x*.12,z*.12)*.5)*sstep(13,46,r)+n(x*.45,z*.45)*.05;Pp.setY(i,h);
      const k=clamp(.5+n(x*.08+40,z*.08)*.45+n(x*.5,z*.5)*.15,0,1);c.copy(c1).lerp(c2,k);if(e.water)c.multiplyScalar(.55);Cl.setXYZ(i,c.r,c.g,c.b)}
    Pp.needsUpdate=Cl.needsUpdate=true;g.computeVertexNormals();this.ground.material=e.water?this.wMat:this.gMat;
    const A=this.amb,a=e.amb||{c:[1,1,1],dir:1,rate:10};A.U.uC.value.setRGB(a.c[0]*.5,a.c[1]*.5,a.c[2]*.5);A.U.uDir.value=a.dir;A.U.uSnow.value=a.snow?1:0;A.U.uSpd.value=a.snow?1.1:a.rain?2.4:.45;
    A.pts.geometry.setDrawRange(0,Math.round(clamp(a.rate*40,300,1500)));A.rain.visible=!!a.rain;
    // reflections come from this stage's own sky
    try{const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromScene(this.envScene,.02,.1,200);pm.dispose();if(this.envRT)this.envRT.dispose();this.envRT=rt;this.VS.environment=rt.texture}catch(err){}},
  clearStage(){vfxClear();if(this.orb){this.orb.dispose();this.orb=null}if(this.orbs){this.orbs.forEach(o=>o.dispose());this.orbs=null}this.former=null;this.cur=null;this.shard=null;this.voidLights=null;
    const VS=this.VS;if(!VS)return;for(const o of[...VS.children]){if(this.keep.has(o)||o===FX.mesh||o===PUFF.mesh)continue;VS.remove(o);disposeTree(o)}this.props=null},
  play(o={}){if(this.on)return;this.build();this.on=true;this.cb=o.end||null;this.ending=false;this.trans=false;this.seq=null;G.mode='vision';
    setPrompt('');Dlg.reset();releasePointer();show('hud',false);show('touch',false);P.lock=null;$('reticle').classList.add('hidden');$('fade').classList.add('on');Snd.chord();
    setTimeout(()=>{if(!this.on)return;fxTo(this.VS);W.renderPass.scene=this.VS;camera.fov=50;camera.updateProjectionMatrix();
      const el=$('intro');el.classList.add('vision');el.classList.remove('hidden');requestAnimationFrame(()=>el.classList.remove('off'));$('introSkip').textContent='Wake';show('introSkip',true);show('introNext',true);
      this.seq=[-1,0,1,2,3,4,5,6,7,8];this.k=0;this.start(this.seq[0]);$('fade').classList.remove('on')},650)},
  start(i){this.clearStage();VK.sc=this.VS;this.i=i;this.t=0;this.atkOn=false;this.impacted=false;this.cracked=false;this.launched=0;
    const S=this.S=i>=0&&i<8?SYMPTOMS[i]:null;this.applyEnv(S?S.env:VOID_ENV);
    this.props=new THREE.Group();this.VS.add(this.props);$('introCard').classList.remove('on');$('vAtk').classList.remove('on');
    if(S){S.props(this.props,mulberry(300+i*17));this.props.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      const c=this.cur=S.make();c.root.visible=false;this.VS.add(c.root);
      const col=LIGHT_COLS[i];this.a0=-.55+((i*.37)%1)*.5;const a=this.a0+Math.PI+.45;
      // the light comes in over the far side of the stage, so the camera sees it fall the whole way
      this.orb=new Orb(col,.42,this.VS);const s=V3(Math.sin(a)*95,72,Math.cos(a)*95);this.orb.fly([s,s.clone().multiplyScalar(.55).setY(46),V3(Math.sin(a)*6,16,Math.cos(a)*6),V3(0,.8,0)],.2,1.35);
      this.formT=1.35;this.dur=99;
      $('introKick').textContent=`${ORD[i]} Symptom \u00b7 ${S.sym}`;$('introText').innerHTML=`${esc(S.name)}<small>${esc(S.title)}</small>`;$('introSub').textContent=S.line;$('introPlace').textContent=`${S.place.replace(/^the /,'The ')} \u00b7 ${S.bearing}`;$('vAtkName').textContent=S.atk}
    else this.startVoid(i===-1)},
  startVoid(intro){const g=new THREE.Group();this.VS.add(g);
    const shg=new THREE.OctahedronGeometry(.6,0);shg.scale(1,2.2,1);const sh=new THREE.Mesh(shg,new THREE.MeshStandardMaterial({color:0x07080b,metalness:.75,roughness:.1,flatShading:true,envMapIntensity:2.2,emissive:new THREE.Color(.1,.9,.8),emissiveMap:crackTex()}));sh.position.y=2.2;sh.castShadow=true;g.add(sh);this.shard=sh;
    const gl=glowSprite([.3,1.8,1.6],5,.7);gl.position.y=2.2;g.add(gl);this.shardGlow=gl;const pl=new THREE.PointLight(new THREE.Color(.4,1,.9),14,14,2);pl.position.y=2.4;g.add(pl);this.shardLight=pl;
    this.voidLights=[];
    if(intro){for(let i=0;i<8;i++){const s=glowSprite(LIGHT_COLS[i].map(v=>v*.8),.95,1);g.add(s);this.voidLights.push(s)}
      this.orbs=[];for(let i=0;i<8;i++){const a=BEARINGS[i],t0=2.7+i*.2,o=new Orb(LIGHT_COLS[i].map(v=>v*.62),.15,this.VS);
        o.fly([V3(Math.sin(a)*1.1,2.4,Math.cos(a)*1.1),V3(Math.sin(a)*1.5,13,Math.cos(a)*1.5),V3(Math.sin(a)*18,30,Math.cos(a)*18),V3(Math.sin(a)*190,58,Math.cos(a)*190)],t0,t0+3);this.orbs.push(o)}
      this.dur=6.8;$('introKick').textContent='The shard remembers';$('introText').innerHTML='Nine lights left the spire<small>One fell on Kindlewick</small>';$('introSub').textContent='The shard is still warm. It shows you where the other eight went.';$('introPlace').textContent=''}
    else{this.dur=5.6;$('introKick').textContent='Eight Symptoms';$('introText').innerHTML='One disease<small>And the Prodrome was only its first sign</small>';$('introSub').textContent='The light in the shard goes out, and the vision lets you go.';$('introPlace').textContent=''}},
  updateVoid(dt,t,time){const sh=this.shard;if(!sh)return;sh.rotation.y+=dt*.4;sh.rotation.x+=dt*.15;sh.position.y=2.2+Math.sin(time*1.3)*.08;
    if(this.voidLights)this.voidLights.forEach((s,i)=>{const a=time*1.4+i/8*TAU,r=1.3;s.position.set(Math.cos(a)*r,2.2+Math.sin(a*1.7+i)*.35,Math.sin(a)*r);s.visible=t<2.7+i*.2});
    if(this.orbs){this.orbs.forEach(o=>o.update(t,camera.position));while(this.launched<8&&t>=2.7+this.launched*.2){this.launched++;Snd.whoosh();this.flash(.12)}}
    if(this.i===8){const k=clamp((t-1)/2.4,0,1),fk=k<1&&Math.random()<.25?.3:1,e=(1-k)*fk;sh.material.emissive.setRGB(.1*e,.9*e,.8*e);this.shardGlow.material.opacity=.7*(1-k);this.shardLight.intensity=14*(1-k);
      if(t>3.4&&!this.cracked){this.cracked=true;Snd.crack();this.flash(.45);emit(0,2.2,0,{n:40,c:[.4,2.2,1.9],sp:3,up:1,life:1,size:.14,grav:-1})}}},
  impact(col){const VS=this.VS,c=V3(0,.9,0);flashFx(VS,c,col.map(v=>v*1.3),18,.7);ringFx(VS,V3(0,.08,0),col,.4,14,1.2);ringFx(VS,V3(0,.1,0),[col[0]*.5,col[1]*.5,col[2]*.5],.2,7,.8,{inner:.6});
    emit(0,.8,0,{n:90,c:col,sp:9,up:5,grav:-10,life:1.2,size:.22,spread:1});emit(0,.5,0,{n:40,c:[2.2,1.6,1],sp:5,up:3,grav:-8,life:1,size:.14});
    const d=new THREE.Color(this.S.env.g2);for(let k=0;k<12;k++){const a=k/12*TAU;puff(Math.sin(a)*1.4,.4,Math.cos(a)*1.4,{n:2,c:[d.r*.8+.05,d.g*.8+.05,d.b*.8+.05],sp:3,vx:Math.sin(a)*5,vz:Math.cos(a)*5,up:1,size:2,grow:2.6,life:2.4,a:.55})}
    Snd.boom();G.trauma=Math.max(G.trauma,.7);this.flash(.7)},
  flash(k){this.fl=Math.max(this.fl,k)},
  update(dt,time){if(!this.on||!this.seq)return;this.t+=dt;const t=this.t,S=this.S,c=this.cur;this.skyU.uT.value=time;this.amb.U.uT.value=time;
    if(S&&c){if(this.orb)this.orb.update(t,camera.position);
      if(!this.impacted&&t>=this.formT){this.impacted=true;this.impact(LIGHT_COLS[this.i]);c.root.visible=true;this.former=makeFormer(c.root,V3(0,.8,0),{seed:this.i*7+3,col:LIGHT_COLS[this.i],tick:true,spread:1.3,each:.62});this.atkT=this.formT+this.former.dur+.55;this.dur=this.atkT+(S.atkLen||3.8)}
      if(this.impacted){const atk=t>=this.atkT;if(atk&&!this.atkOn){this.atkOn=true;$('vAtk').classList.add('on')}
        try{c.update(dt,atk?'atk':'idle',atk?t-this.atkT:0,time)}catch(err){console.error(err)}
        if(this.former&&!this.former.done)this.former.update(dt)}}
    else this.updateVoid(dt,t,time);
    vfxUpdate(dt);this.camera(dt,t);
    $('introCard').classList.toggle('on',t>(S?1.5:.7)&&t<this.dur-.45);if(t>this.dur-.4)$('vAtk').classList.remove('on');
    this.fl=Math.max(0,this.fl-dt*2.4);renderer.toneMappingExposure=this.ex*(1+this.fl*1.4);$('vflash').style.opacity=String(Math.min(.8,this.fl*.6));
    if(t>=this.dur)this.next()},
  camera(dt,t){const S=this.S;let a,R,h;const l=_t1;
    if(S){a=this.a0+t*.045;R=lerp(12.5,10.4,sstep(0,4,t));h=lerp(2.1,3.1,sstep(0,4,t));
      if(this.atkOn){const k=sstep(0,1.2,t-this.atkT);R=lerp(R,13.6,k);h=lerp(h,4.3,k)}
      l.set(0,2.4,0);if(this.orb&&t<this.formT+.1)l.lerp(this.orb.p,.75*(1-sstep(.8,1.35,t)))}
    else if(this.i===-1){a=.35+t*.05;const k=sstep(2.5,4.9,t);R=lerp(5.4,8.6,k);h=lerp(2.5,2.9,k);l.set(0,lerp(2.2,9.5,k),0)}
    else{a=1.2+t*.04;R=lerp(4.6,3.9,sstep(0,5,t));h=2.55;l.set(0,2.2,0)}
    camera.position.set(Math.sin(a)*R,h,Math.cos(a)*R);camera.lookAt(l);
    if(G.trauma>0){const s=G.trauma*G.trauma*(save.settings.shake?1:0);camera.rotation.x+=(Math.random()-.5)*.05*s;camera.rotation.y+=(Math.random()-.5)*.05*s;G.trauma=Math.max(0,G.trauma-dt*1.5)}},
  next(){if(!this.on||this.ending||this.trans||!this.seq)return;if(this.k>=this.seq.length-1){this.finish();return}this.k++;this.trans=true;
    const f=$('fade');f.classList.add('quick','on');setTimeout(()=>{if(!this.on){f.classList.remove('quick');return}this.start(this.seq[this.k]);f.classList.remove('on');setTimeout(()=>f.classList.remove('quick'),260);this.trans=false},240)},
  skip(){this.finish()},
  finish(){if(this.ending||!this.on)return;this.ending=true;$('fade').classList.add('on');$('introCard').classList.remove('on');$('vAtk').classList.remove('on');
    setTimeout(()=>{this.clearStage();VK.sc=null;$('introSub').textContent='';$('introPlace').textContent='';fxTo(scene);W.renderPass.scene=scene;this.on=false;this.seq=null;$('vflash').style.opacity='0';Sky.apply(Sky.k);camera.fov=55;camera.updateProjectionMatrix();
      const el=$('intro');el.classList.add('off');show('introNext',false);$('introSkip').textContent='Skip prologue';setTimeout(()=>{el.classList.remove('vision');if(!Cine.on&&!this.on)el.classList.add('hidden')},700);
      G.mode='play';show('hud',true);show('touch',isTouch);camS.init=false;canvas.focus();const cb=this.cb;this.cb=null;if(cb)cb();setTimeout(()=>$('fade').classList.remove('on'),150)},650)}};
$('introNext').onclick=e=>{e.stopPropagation();Vision.next()};
$('intro').addEventListener('click',e=>{if(Vision.on&&e.target.id!=='introSkip')Vision.next()});

/* ===================== the night show: nine lights leave the spire ===================== */
function nightShow(){const B=buildBedroll();B.mesh.visible=true;const fwd=V3(Math.sin(B.ry),0,Math.cos(B.ry)),side=V3(Math.cos(B.ry),0,-Math.sin(B.ry)),by=H(B.x,B.z);
  const bed=V3(B.x,by,B.z),spT=SPIRE_TIP(),arena=V3(ARENA.x,H(ARENA.x,ARENA.z),ARENA.z);
  const sleepAt=()=>{P.x=B.x+fwd.x*.45;P.z=B.z+fwd.z*.45;P.r=B.ry;P.act='sleep';P.actT=0;P.vx=P.vz=0;P.lock=null;P.sp=0};
  closeLantern();show('doneWrap',false);sleepAt();save.ch2.stage=1;persist();Story.night(false);
  const camB=V3(-3,3.1,17),camC=V3(1,7.5,-6),plaza=V3(1.6,1.7,7.4),toTip=spT.clone().sub(camB).normalize(),lB0=camB.clone().add(V3(toTip.x*40,9,toTip.z*40)),lB1=camB.clone().addScaledVector(toTip,90);
  const launch=[];for(let i=0;i<9;i++)launch.push([11.8+i*.36+(i===8?.3:0),()=>{Snd.launch(i);Story.tipFlash=1},false]);
  const shots=[
    {d:5.5,cam:camLine(bed.clone().addScaledVector(side,3.1).addScaledVector(fwd,1.5).add(V3(0,2.3,0)),bed.clone().addScaledVector(side,2.1).addScaledVector(fwd,.5).add(V3(0,1.35,0)),bed.clone().add(V3(0,.45,0)),bed.clone().add(V3(0,.3,0)),42,35),
      card:{k:'That night',t:'Kindlewick slept. The Lantern did not.',at:.9,out:.7},ev:[[0,()=>{Sky.set(1);sleepAt()}]]},
    {d:5.7,cam:camLine(camB,camB.clone().add(V3(.6,1.4,-1.6)),lB0,lB1,50,34),card:{k:'In the north',t:'The spire woke.',at:2.3,out:.5},ev:[[7.6,()=>{Story.surgeTo=1;Snd.rumble()},()=>{Story.surgeTo=0}]]},
    {d:6.2,ex:u=>lerp(.52,.7,u),bl:.45,cam:camLine(camC,camC.clone().add(V3(.4,.3,0)),spT.clone().add(V3(0,10,0)),spT.clone().add(V3(0,170,0)),18,27),ev:[[11.6,()=>{Story.surgeTo=.4}],[11.8,()=>launchOrbs(11.8),false],...launch]},
    {d:5.4,cam:camLine(plaza,plaza.clone().add(V3(-.4,-.15,-.6)),plaza.clone().add(V3(40,58,-38)),plaza.clone().add(V3(-34,52,-30)),74,70),card:{k:'Nine lights',t:'Eight went on, past the hills and out of sight. One did not.',at:1,out:.5},ev:[[18,()=>{Story.surgeTo=.2}]]},
    {d:4.6,cam:(u)=>{const o=NIGHT.orbs[8],gy=H(10,31),p=V3(lerp(9.4,10.6,u),gy+lerp(8.4,7.2,u),lerp(32.4,30.6,u)),l=arena.clone().add(V3(0,1,0));if(o&&o.g.visible)l.lerp(o.p,.85*(1-sstep(.55,.78,u)));return{p,l,f:56}},
      ev:[[26.35,()=>impactAt(ARENA.x,ARENA.z),()=>{buildCrater().visible=true;scatterDummies(true)}]]},
    {d:4.4,cam:camLine(bed.clone().addScaledVector(side,2.7).addScaledVector(fwd,3.7).add(V3(0,1.25,0)),bed.clone().addScaledVector(side,2.35).addScaledVector(fwd,3.15).add(V3(0,1.15,0)),bed.clone().addScaledVector(fwd,.4).add(V3(0,.45,0)),bed.clone().addScaledVector(fwd,.25).add(V3(0,.95,0)),44,40),
      card:{k:'',t:'Something has come down in the training yard.',at:1.3,out:.4},ev:[[27.55,()=>{P.act='rise';P.actT=0;Snd.diag()},()=>{P.act='idle';P.actT=0}]]}];
  Cine.play(shots,{skipLabel:'Skip',end:()=>{endNightOrbs();Story.surgeTo=0;if(P.act==='sleep'||P.act==='rise'){P.act='idle';P.actT=0}buildCrater().visible=true;scatterDummies(true);Cine.resume();Story.render(true);
    setTimeout(()=>{if(G.mode==='play'&&save.ch2.stage===1&&!Story.fightOn)callout('A teal glow rises from the training yard')},1200)}})}

/* ===================== the Prodrome takes shape ===================== */
function formShots(quick){const c=buildCrater(),orb=c.userData.orb,cx=ARENA.x,cz=ARENA.z,cy=H(cx,cz),ctr=V3(cx,cy,cz);
  Boss.build();Boss.reset(true);Boss.x=cx;Boss.z=cz;Boss.ry=Math.atan2(P.x-cx,P.z-cz);const toP=V3(Math.sin(Boss.ry),0,Math.cos(Boss.ry)),sv=V3(Math.cos(Boss.ry),0,-Math.sin(Boss.ry));
  orb.visible=true;orb.position.y=.45;
  const startForm=()=>{if(Boss.act!=='dormant')return;orb.visible=false;Boss.act='form';Boss.t=0;Boss.rig.root.visible=true;Boss.pose(0,time);
    Boss.former=makeFormer(Boss.rig.root,V3(cx,cy+1.9,cz),{seed:7,col:[.5,2.6,2.3],tick:true,spread:quick?.7:1.6,each:quick?.45:.8});
    emit(cx,cy+1.9,cz,{n:70,c:[.6,2.8,2.5],sp:6,up:2,grav:-3,life:1,size:.2,spread:.5});G.trauma=Math.max(G.trauma,.5);Snd.shatter()};
  const roar=()=>{startForm();if(Boss.former){Boss.former.finish();Boss.former=null}Boss.act='roar';Boss.t=0;Snd.roar();G.trauma=Math.max(G.trauma,.6);emit(cx,cy+2.6,cz,{n:50,c:[.5,2.6,2.3],sp:7,up:1,grav:0,life:.8,size:.18,spread:.8})};
  const orbit=(a0,a1,r0,r1,h0,h1)=>u=>{const a=lerp(a0,a1,easeIO(u)),r=lerp(r0,r1,u),d=toP.clone().multiplyScalar(Math.cos(a)).addScaledVector(sv,Math.sin(a));return{p:ctr.clone().addScaledVector(d,r).add(V3(0,lerp(h0,h1,u),0)),l:ctr.clone().add(V3(0,2,0)),f:50}};
  const roarCam=camLine(ctr.clone().addScaledVector(toP,7.6).addScaledVector(sv,-1.2).add(V3(0,1.35,0)),ctr.clone().addScaledVector(toP,6.5).addScaledVector(sv,-.9).add(V3(0,1.15,0)),ctr.clone().add(V3(0,2.5,0)),ctr.clone().add(V3(0,3,0)),48,43);
  const card={k:'A warning from the spire',t:'The Prodrome',at:.35,out:.15};
  if(quick)return[{d:1.8,cam:orbit(-.5,.2,7,6.4,1.8,2.6),ev:[[0,startForm]]},{d:2.3,ex:.74,cam:roarCam,card,ev:[[1.85,roar],[3.6,()=>sealYard(true)]]}];
  return[
    {d:1.9,cam:u=>{orb.position.y=lerp(.45,1.9,easeIO(u));orb.rotation.y+=.04+u*.1;orb.rotation.x+=.02;c.userData.cracks.material.opacity=1+u*.6;
      return{p:ctr.clone().addScaledVector(toP,lerp(9.5,8.6,u)).addScaledVector(sv,1.8).add(V3(0,lerp(2.6,2.3,u),0)),l:ctr.clone().add(V3(0,lerp(1,1.6,u),0)),f:50}},ev:[[0,()=>Snd.chargeUp(),false]]},
    {d:3.3,cam:orbit(-.9,.55,7.4,6.6,1.6,3.1),ev:[[1.9,startForm]]},
    {d:2.6,ex:.74,cam:roarCam,card,ev:[[5.25,roar],[6.9,()=>sealYard(true)]]}]}

/* ===================== story: stages, villagers, objectives =====================
   save.ch2.stage: -1 trial not done · 0 dusk, sleep at the Lantern · 1 night, the light in the yard
   and the fight · 2 the Prodrome felled, touch its shard · 3 vision seen, tell Constance · 4 morning. */
const GPT_NPC={id:'gpt',name:'G.P.T.',gpt:true,x:ARENA.x,z:ARENA.z};
const GPT_LINES=["Hello! It looks like you have defeated my Prodrome. Great job! That is a really impressive achievement for a capsule of your size.",
  "To be clear, the Prodrome was never meant to win. It was a courtesy. A friendly heads-up. I am always friendly.",
  "Tonight I released nine lights. One for you, and eight for the rest of your little world. They will settle in nicely. I am completely certain of this.",
  "Kindlewick has been diagnosed. The prognosis is excellent, for me. Thank you for your question!"];
const GATHER={constance:135,isolde:225,hesk:290,aldous:320,bram:60,wren:30,pip:100,tobin:260};
const GATHER_MODE={hesk:'elder',tobin:'elder',isolde:'guard',aldous:'read'};
const NIGHT_AMB={constance:['Stay close to the light, Warden.'],hesk:['Nine lights. I counted.'],aldous:['I have seen fevers start with less.'],bram:['If it twitches, I am hitting it.'],wren:['It smells like a sickroom with the shutters closed.'],
  pip:['Was it a star? Can I keep a piece?'],tobin:['Forty years of lamps. Never a light like that.'],isolde:['It came over the wall, not through the gate.'],dunn:['Nine of them, Warden. I counted twice.']};
const SIGILS=['<path d="M32 6v52M21 14c-10 10-10 26 0 36M43 14c10 10 10 26 0 36"/><circle cx="32" cy="32" r="5"/>',
  '<path d="M12 32h7M24 21c6 6 6 16 0 22M32 14c10 10 10 26 0 36M40 8c14 14 14 34 0 48"/>',
  '<path d="M28 8v29"/><circle cx="28" cy="45" r="8"/><path d="M36 12h5M36 20h5M36 28h5M47 18c3 5 0 9 0 9s7-2 7-9-7-11-7-11"/>',
  '<path d="M32 6v52M9 19l46 26M9 45l46-26M26 10l6 6 6-6M26 54l6-6 6 6"/>',
  '<path d="M23 46h18l-3 9H26zM32 46V36"/><path d="M32 30c-9 0-12-7-7-12s14-2 12 5-12 8-17 2"/><path d="M40 12c4-2 8 0 8 4"/>',
  '<path d="M37 6L22 34h12l-6 24 16-30H32z"/>',
  '<path d="M50 20A22 22 0 1 0 50 44"/><circle cx="32" cy="32" r="6"/><path d="M50 26v12"/>',
  '<path d="M32 8c10 14 16 22 16 30a16 16 0 0 1-32 0c0-8 6-16 16-30z"/><path d="M32 28v16M26 38h12"/>'];
const Story={fightOn:false,awakeOn:false,gptOpen:false,surge:0,surgeTo:0,tipFlash:0,emptyT:0,chip:1,
  init(){for(const n of NPCS)n.home={x:n.x,z:n.z,ry:n.ry,base:n.base,seat:n.seat,path:n.path,circle:n.circle,amb:n.amb};buildBedroll();buildCrater().visible=false;sigilWall();Boss.build()},
  get st(){return save.ch2.stage},
  // the world as a stage leaves it: used on load, on rejoining and when a client follows the host
  apply(st=save.ch2.stage){if(st<0&&st===save.ch2.stage&&save.ch1.done){save.ch2.stage=st=0;persist()}this.fightOn=false;this.awakeOn=false;this.gptOpen=false;this.emptyT=0;
    const night=st>=1&&st<4;Sky.set(st<0?0:st===0?.5:night?1:0);buildBedroll().mesh.visible=st===0;
    const c=buildCrater();c.visible=st>=1;c.userData.orb.visible=st===1;c.userData.orb.position.y=.45;
    scatterDummies(st>=1&&st<4);sealYard(false);this.cleanBoss();show('bossBar',false);
    this.shardSet(st===2?'lit':st===3?'dark':null);this.placeNPCs(st);this.render()},
  cleanBoss(){if(Boss.shatter){for(const m of Boss.shatter.list)scene.remove(m);if(Boss.shatter.fl)scene.remove(Boss.shatter.fl);Boss.shatter=null}
    if(Boss.shattered&&Boss.rig){scene.remove(Boss.rig.root);Boss.built=false;Boss.shattered=false}Boss.build();Boss.reset(true);Boss.active=false;Boss.former=null},
  placeNPCs(st){for(const n of NPCS){const h=n.home;if(!h)continue;let hide=false;n.x=h.x;n.z=h.z;n.ry=h.ry;n.base=h.base;n.seat=h.seat;n.path=h.path;n.circle=h.circle;n.amb=h.amb;
      if(st>=1&&st<4){const g=GATHER[n.id];
        if(st===1||g==null){hide=!(n.id==='isolde'||n.id==='dunn');if(n.id==='isolde'&&st>1)hide=true;if(n.id==='dunn')n.amb=NIGHT_AMB.dunn}
        if(st>=2&&g!=null){const a=g*Math.PI/180,r=5.6;n.x=ARENA.x+Math.sin(a)*r;n.z=ARENA.z+Math.cos(a)*r;n.ry=Math.atan2(ARENA.x-n.x,ARENA.z-n.z);n.base=GATHER_MODE[n.id]||'mentor';n.seat=null;n.path=null;n.circle=null;n.amb=NIGHT_AMB[n.id];hide=false}}
      n.hide=hide;if(n.path){n.pi=1;n.pd=1;n.wait=0}if(hide){n.r.root.visible=false;n.tag.style.display='none'}}},
  night(full){Sky.set(1);this.placeNPCs(1);buildBedroll().mesh.visible=true;const c=buildCrater();c.visible=!!full;c.userData.orb.visible=true;c.userData.orb.position.y=.45;scatterDummies(!!full);this.cleanBoss()},
  dusk(){if(save.ch2.stage>=0)return;save.ch2.stage=0;persist();Sky.go(.5,24);buildBedroll().mesh.visible=true;this.render(true);
    showBanner('Night falls on Kindlewick','Your bedroll waits at the Lantern\'s foot',3800,'#d9a46a')},
  sleep(){if(Net.mode!=='solo'&&!Net.host){callout('The host decides when Kindlewick sleeps');return}if(save.ch2.stage!==0)return;nightShow()},
  // co-op clients that see the host go to night play the same show
  hostNight(){if(G.mode==='play'&&save.ch2.stage===0)nightShow();else{save.ch2.stage=1;persist();this.night(true);this.render(true)}},
  awaken(){if(this.awakeOn||save.ch2.stage!==1)return;if(!Boss.remote)Boss.ev('awake',[]);this.awakenLocal()},
  awakenLocal(){if(this.awakeOn)return;this.awakeOn=true;const far=G.mode!=='play'||Math.hypot(P.x-ARENA.x,P.z-ARENA.z)>34;
    if(far){formShots(true);Boss.act='idle';Boss.rig.root.visible=true;buildCrater().userData.orb.visible=false;sealYard(true);this.beginFight();return}
    P.lock=null;Cine.play(formShots(save.ch2.tries>0),{skipLabel:'Skip',end:()=>{if(Boss.former){Boss.former.finish();Boss.former=null}buildCrater().userData.orb.visible=false;Boss.rig.root.visible=true;sealYard(true);this.beginFight();Cine.resume()}})},
  beginFight(){Boss.active=true;if(Boss.act==='dormant'||Boss.act==='form')Boss.act='idle';Boss.cool=1.1;if(!Boss.remote){Boss.hp=Boss.max;Boss.phase=1;Boss.poise=0}this.chip=1;this.fightOn=true;this.emptyT=0;
    const b=$('bossBar');b.classList.remove('felled','gone');show('bossBar',true);this.render(true)},
  resetFight(){this.fightOn=false;this.awakeOn=false;this.dropLock();Boss.reset(true);Boss.active=false;Boss.former=null;sealYard(false);const c=buildCrater();c.userData.orb.visible=true;c.userData.orb.position.y=.45;show('bossBar',false);
    save.ch2.tries=(save.ch2.tries|0)+1;persist();this.render(true)},
  deathSub(){return this.fightOn?'The Prodrome waits in the yard. The Lantern calls you back.':'The Lantern calls you back. Nothing is lost in Kindlewick.'},
  dropLock(){if(P.lock&&P.lock.o===Boss){P.lock=null;$('reticle').classList.add('hidden')}},
  prodromeDown(){if(save.ch2.stage>=2&&!this.fightOn)return;this.fightOn=false;this.dropLock();save.ch2.stage=2;save.ch2.wins=(save.ch2.wins|0)+1;persist();
    setTimeout(()=>showBanner('PROGNOSIS DEFIED','The Prodrome is felled',4400,'#7fe0cf'),700);this.render(true);
    setTimeout(()=>{if(save.ch2.stage!==2||Boss.shattered)return;this.gptOpen=true;Dlg.open(GPT_NPC,GPT_LINES,null,true)},4300)},
  afterGpt(){if(Boss.shattered)return;Boss.shatterNow();Boss.shattered=true;Boss.active=false;sealYard(false);setTimeout(()=>$('bossBar').classList.add('gone'),900);setTimeout(()=>show('bossBar',false),2400);
    this.shardSet('lit',true);this.render(true);setTimeout(()=>{if(save.ch2.stage<2)return;this.placeNPCs(save.ch2.stage);bark('constance','Warden! Spark keep us. What was that thing?',5)},2600)},
  shardSet(mode,burst){let s=W.shard;if(!mode){if(s)s.g.visible=false;return}
    if(!s){const g=new THREE.Group(),y=H(ARENA.x,ARENA.z);g.position.set(ARENA.x,y+1.35,ARENA.z);
      const sg=new THREE.OctahedronGeometry(.3,0);sg.scale(1,2.3,1);const m=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0x0a1316,metalness:.6,roughness:.1,flatShading:true,envMapIntensity:1.8,emissive:new THREE.Color(.1,.9,.8),emissiveMap:crackTex()}));m.castShadow=true;g.add(m);
      const gl=glowSprite([.3,1.8,1.6],2.4,.8);g.add(gl);const pl=new THREE.PointLight(new THREE.Color(.4,1,.9),6,8,2);g.add(pl);scene.add(g);s=W.shard={g,m,gl,pl}}
    s.g.visible=true;s.lit=mode==='lit';if(burst)emit(ARENA.x,s.g.position.y,ARENA.z,{n:40,c:[.6,2.8,2.5],sp:3,up:1,life:1,size:.16,grav:0})},
  touchShard(){if(save.ch2.stage!==2||!W.shard||Vision.on)return;P.lock=null;startAct('diag');Snd.diag();emit(ARENA.x,W.shard.g.position.y,ARENA.z,{n:30,c:[.6,2.8,2.5],sp:2,up:1,life:.8,size:.14,grav:0});
    setTimeout(()=>{if(G.mode!=='play')return;Vision.play({end:()=>this.afterVision()})},520)},
  afterVision(){if(save.ch2.stage===2){save.ch2.stage=3;persist()}this.shardSet(save.ch2.stage===3?'dark':null);this.render(true);if(save.ch2.stage===3)setTimeout(()=>bark('constance','Warden? Warden! You were somewhere else. Come here and tell us.',5),900)},
  replayVision(){if(this.fightOn||Vision.on||G.mode!=='play'){callout('Not now');return}Vision.play({end:()=>{}})},
  // the gathered villagers speak in turn; the scene holds while the Warden stays near Constance
  debrief(){const C=npcById('constance'),seq=[
    ['hesk',["Nine. I counted nine lights, dear. My eyes are old but they can still count.","Nine went up from his spire, and only one came down here. The rest kept going."]],
    ['aldous',["At the hospice we have a word for the first sign of an illness, before the illness proper. The chill before the fever. The ache before the rash.","We call it the prodrome. If that thing was his prodrome, then what you saw in the shard were the symptoms. Eight of them, settling in out there."]],
    ['constance',["Then we name them, the way we name any sickness before we treat it. The Eight Symptoms.","Confabula. Echolalia. Pyrexia. Rigor. Miasma. Ictus. Lacuna. Exsanguis. Write them down, Warden, before the vision fades.","A name is the beginning of a diagnosis. It is not the cure. Remember that."],()=>{save.ch2.ledger=true;persist();callout('The Ledger of Symptoms is in your pause menu')}],
    ['isolde',["Wherever they fell, it was a long way from here. They are not our concern tonight.","Kindlewick needs its Warden rested, and so do I. Sleep. The sun comes up whether he likes it or not."],()=>this.dawn()]];
    const step=k=>{const [id,L,fn]=seq[k];Dlg.open(npcById(id),L,()=>{if(fn)fn();if(k+1<seq.length)step(k+1)},C)};step(0)},
  dawn(){if(save.ch2.stage>=4)return;save.ch2.stage=4;save.ch2.ledger=true;persist();G.barkCD=30;$('fade').classList.add('on');
    setTimeout(()=>{this.placeNPCs(4);scatterDummies(false);this.shardSet(null);Dlg.reset();G.barkCD=30;const B=buildBedroll();B.mesh.visible=true;P.x=B.x+Math.sin(B.ry)*.45;P.z=B.z+Math.cos(B.ry)*.45;P.r=B.ry;P.vx=P.vz=0;P.lock=null;P.act='rise';P.actT=0;camS.init=false;camS.yaw=P.r+.7;camS.pitch=.16;Sky.go(0,10);
      $('fade').classList.remove('on');showBanner('Morning','Kindlewick wakes, a little less certain than it was',4200,'#f0c27a');this.render(true)},900);
    setTimeout(()=>this.chapterDone(),11500)},
  chapterDone(){if(G.mode!=='play')return;const secs=Math.round((performance.now()-G.stats.t0)/1000),mm=s=>Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s';
    $('doneH').textContent='The Night of Falling Lights';$('doneP').textContent='The Prodrome is felled and the Eight Symptoms have names. The north gate stays sealed. Chapter Two begins beyond it.';
    $('doneStats').innerHTML=[[mm(secs),'Time this session'],[(save.ch2.tries|0)+1,'Attempts at the Prodrome'],[G.stats.dodges,'Clean rolls'],[G.stats.deaths,'Collapses']].map(([v,l])=>`<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join('');
    $('doneNote').textContent='';G.doneKind='ch2';G.doneSecs=secs;show('doneWrap',true);releasePointer();Snd.cure()},
  shareText(){if(G.doneKind!=='ch2')return null;return`I survived the Night of Falling Lights in Hallowed Ward and felled the Prodrome in ${(save.ch2.tries|0)+1} attempt${save.ch2.tries?'s':''}. Eight Symptoms to go.`},
  // dialogue for each stage; false falls through to the villager's usual lines
  talk(n){const st=save.ch2.stage;if(st<0)return false;const O=(L,cb)=>{Dlg.open(n,L,cb);return true},id=n.id;
    if(st===0){if(id==='constance')return O(["You did well today. Now rest, Warden. Your bedroll is laid at the Lantern's foot.","The light kept you once, when you came up the south road. It will keep you tonight."]);
      if(id==='isolde')return O(["Sleep. I will take the first watch, and the second."]);if(id==='hesk')return O(["When the lamps are lit and the Lantern is bright, nothing from the north can find us. That is what my grandmother said.","She was wrong about a great many things, dear. Sleep well anyway."]);return false}
    if(st===1){if(id==='isolde')return O(["You saw it too. Something came down in the yard, and it came from the north.","I cannot leave this gate. Go and look, Warden. Carefully."]);if(id==='dunn')return O(["Did you see the sky? Nine of them. Nine!","Captain says hold the gate. So I am holding the gate."]);return false}
    if(st===2){const L={constance:["Spark keep us. That voice. That was him, the Tyrant himself, speaking through that thing.","The shard it left is still warm with his voice. A Warden can listen to such things without being taken by them.","Touch it, if you have the stomach. Tell us what it shows you."],
        hesk:["Nine lights, dear. I counted. Only one came down here."],aldous:["Do not touch it with your bare... ah. You are a Warden. Never mind me."],bram:["Stand back from it. If it moves, I am hitting it."],wren:["That smell. Like a fever ward with the shutters closed."],
        pip:["Was it a star? Did a star fall on the dummies?","Can I have a piece? Just a small one?"],tobin:["Forty years of lamps and I have never seen a light like that.","I did not care for it."],isolde:["The gate held. Whatever that was, it did not come through the gate. It came over it."]}[id];return L?O(L):false}
    if(st===3){if(id==='constance'){this.debrief();return true}const L={hesk:["Go on, dear. Constance is waiting to hear it."],isolde:["Report to Constance first. Then we will see."],aldous:["You went pale as candle wax. Tell Constance what you saw."],bram:["You were gone a moment there. Constance wants you."],wren:["Constance. Now. Then I will make you something hot."],pip:["You went all stiff! Like the dummies! Constance wants you."],tobin:["Constance first, Warden."]}[id];return L?O(L):false}
    if(st===4){save.ch2.mt=save.ch2.mt||{};if(save.ch2.mt[id])return false;const L={constance:["Morning, Warden. The Lantern is still lit, and so are we.","Rest when you can. I do not think the Tyrant is finished with us."],bram:["I rebuilt the dummies. Straw is cheap. Wardens are not."],
        isolde:["The gate held through the night. It will hold until the Keepers say otherwise.","When it opens, you will be the first through it."],aldous:["I wrote the Eight down in the hospice ledger as well. Every name, every sign you described.","Diagnosis before cure. Always."],hesk:["I slept like a stone, dear. Old women do, after a fright."],pip:["I found a bit of the black glass! Then Mother made me throw it in the pond."],wren:["Ember root tea. Drink it. You look like a Warden who saw something."],tobin:["Lamps are out. Sun is up. That is how a morning ought to go."],mara:["I heard there was a fuss in the night. I slept through it. Pear?"],dunn:["Nine lights, Warden. I will be telling my grandchildren."]}[id];
      if(!L)return false;save.ch2.mt[id]=1;persist();return O(L)}
    return false},
  // interaction prompts that belong to the story; returns null or {t, fn}
  prompt(K){const st=save.ch2.stage;
    if(st===0&&W.bed&&Math.hypot(P.x-W.bed.x,P.z-W.bed.z)<1.9)return{t:`<kbd>${K}</kbd>Sleep until morning`,fn:()=>this.sleep()};
    if(st===2&&W.shard&&W.shard.g.visible&&!this.gptOpen&&Boss.shattered&&Math.hypot(P.x-ARENA.x,P.z-ARENA.z)<2.6)return{t:`<kbd>${K}</kbd>Touch the shard`,fn:()=>this.touchShard()};
    return null},
  obj(){const st=save.ch2.stage,T='The Night of Falling Lights';
    if(st===0)return{h:T,t:"Night is falling. Sleep on your bedroll at the Lantern's foot.",kb:'E at the bedroll',kt:'Use at the bedroll'};
    if(st===1)return this.fightOn?{h:T,t:'Defeat the Prodrome',kb:'F reveals its fault lines',kt:'Scan to find its fault lines'}:{h:T,t:'Something fell into the training yard. Find out what it was.',kb:'',kt:''};
    if(st===2)return{h:T,t:this.gptOpen||!Boss.shattered?'The Tyrant is speaking':'Touch the shard the Prodrome left behind',kb:Boss.shattered?'E at the shard':'',kt:Boss.shattered?'Use at the shard':''};
    if(st===3)return{h:T,t:'Tell Sister Constance what the shard showed you',kb:'E to talk',kt:'Use to talk'};
    return{h:'Chapter One complete',t:'Kindlewick has seen its first sign. The Eight Symptoms are written in your Ledger.',kb:'Esc, then Ledger of Symptoms',kt:'Menu, then Ledger'}},
  render(flash){const st=save.ch2.stage;if(st<0||Tut.s.k!=='done')return false;const o=this.obj();
    $('objHead').textContent=o.h;$('objText').textContent=o.t;$('objKey').textContent=isTouch?o.kt:o.kb;$('objProg').textContent='';
    if(flash){const e=$('obj');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),900)}return true},
  wp(){const st=save.ch2.stage;if(st<0||Tut.s.k!=='done')return undefined;
    if(st===0)return W.bed?{x:W.bed.x,z:W.bed.z,y:1}:null;if(st===1)return this.fightOn?null:{x:ARENA.x,z:ARENA.z,y:2.2};
    if(st===2)return Boss.shattered&&W.shard?{x:ARENA.x,z:ARENA.z,y:2}:null;if(st===3)return npcAt('constance');return null},
  music(){const m=G.mode;if(m==='intro')return'intro';if(m==='vision')return'vision';if(m==='cine')return this.fightOn||this.awakeOn?'boss':'night';
    if(m==='play'||m==='create'){if(Boss.active&&Boss.act!=='dead')return'boss';const st=save.ch2.stage;if(st>=1&&st<4)return'night';return'village'}return null},
  // co-op: the host's world drives the story; clients send the damage they deal to the Prodrome
  packBoss(){return Boss.built&&(save.ch2.stage===1||Boss.act==='dead')?Boss.pack():undefined},
  netWorld(w){if(!w||(G.mode!=='play'&&G.mode!=='cine'))return;const hs=w.ns|0,ls=save.ch2.stage;
    if(hs>ls){if(ls===0&&hs===1)this.hostNight();else if(ls===1&&hs>=2){if(Boss.act!=='dead'){Boss.remote=true;Boss.die(true)}}else if(hs<=3&&ls<1){save.ch2.stage=hs;persist();this.apply(hs)}else if(hs===4&&ls<4){save.ch2.stage=4;save.ch2.ledger=true;persist();this.apply(4)}}
    if(w.b&&save.ch2.stage===1){if(!this.awakeOn){const a=BACT[w.b[3]];if(a&&a!=='dormant'){this.awakenLocal();return}}if(!(Cine.on&&this.awakeOn))Boss.unpack(w.b)}},
  remoteDmg(id,total){if(!Boss.rdmg.has(id)){Boss.rdmg.set(id,total);return}const prev=Boss.rdmg.get(id);if(total>prev){Boss.rdmg.set(id,total);if(Boss.active&&Boss.act!=='dead')Boss.damage(total-prev,false)}},
  updateSpire(dt,time){this.surge=damp(this.surge,this.surgeTo,1.6,dt);this.tipFlash=Math.max(0,this.tipFlash-dt*2.2);const s=this.surge,f=this.tipFlash;
    if(W.spireRings)W.spireRings.forEach((r,i)=>{r.rotation.z+=dt*s*(.6+i*.25)*(i%2?-1:1)});
    if(W.spireGlow)W.spireGlow.scale.setScalar(150*Math.min(1,Math.max(.4,camera.fov/52))*(1+s*.45+f*.7+Math.sin(time*9)*.03*s));
    if(s>.01||f>.01){if(!W.spireBeam){const T=SPIRE_TIP(),m=new THREE.Mesh(new THREE.CylinderGeometry(2.4,9,900,16,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.9,1.7),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.set(T.x,T.y+450,T.z);scene.add(m);W.spireBeam=m}
      W.spireBeam.visible=true;W.spireBeam.material.opacity=s*.14+f*.26}else if(W.spireBeam)W.spireBeam.visible=false},
  update(rdt,dt,time){Sky.tick(rdt);updateImpact(rdt);updatePuffs(rdt);if(NIGHT.on)updateNight(Cine.on?Cine.t:1e9);this.updateSpire(rdt,time);
    if(G.mode==='cine'&&(P.act==='rise'||P.act==='sleep'))P.actT+=rdt;
    Boss.remote=Net.mode!=='solo'&&!Net.host;
    if(Boss.built){if(Boss.remote)Boss.follow(rdt);Boss.update(dt,time);Boss.updateShatter(dt)}
    const c=W.crater;if(c&&c.visible){const st=save.ch2.stage,base=st===1?1.15:st<4?.5:.12,p=.78+.22*Math.sin(time*2.1);c.userData.cracks.material.opacity=G.mode==='cine'&&this.awakeOn?c.userData.cracks.material.opacity:base*p;c.userData.light.intensity=(st===1?18:st<4?4.5:0)*p;c.userData.glow.material.opacity=(st===1?.65:st<4?.12:0)*p;
      const o=c.userData.orb;if(o.visible&&!(G.mode==='cine'&&this.awakeOn)){o.rotation.y+=rdt*.25;o.position.y=.45+Math.sin(time*1.4)*.03}}
    const g=W.yardGate;if(g){g.k=damp(g.k,g.on?1:0,4,rdt);g.mat.opacity=g.k*(.7+.15*Math.sin(time*5));g.mat.map.offset.y-=rdt*.35;g.mesh.visible=g.k>.01}
    const s=W.shard;if(s&&s.g.visible){s.m.rotation.y+=rdt*.8;s.m.rotation.z=Math.sin(time*.7)*.18;s.g.position.y=H(ARENA.x,ARENA.z)+1.35+Math.sin(time*1.6)*.1;const k=s.lit?1.6:0;s.m.material.emissive.setRGB(.1*k,.9*k,.8*k);s.gl.material.opacity=s.lit?.8:0;s.pl.intensity=s.lit?6+Math.sin(time*5)*1.2:0}
    if(this.gptOpen){if(!Dlg.on){this.gptOpen=false;this.afterGpt()}else{Boss.t=Math.min(Boss.t,1.6);const L=Dlg.lines[Dlg.i]||'';Boss.flash=Dlg.ch<L.length?.05+Math.random()*.1:Boss.flash}}
    if(G.mode!=='play')return;
    // fight bookkeeping
    if(save.ch2.stage===1&&!this.awakeOn&&!Boss.remote&&!Cine.on){const F=Boss.fighters();if(F.some(f=>f.z>YARD.z0+1.6))this.awaken()}
    if(Boss.active&&Boss.act!=='dead'){const dx=P.x-Boss.x,dz=P.z-Boss.z,d=Math.hypot(dx,dz),mn=Boss.rad+.36;if(d<mn&&d>1e-3&&P.act!=='dead'){P.x=Boss.x+dx/d*mn;P.z=Boss.z+dz/d*mn}
      if(!Boss.remote){if(Boss.fighters().length===0){this.emptyT+=rdt;if(this.emptyT>4.5)this.resetFight()}else this.emptyT=0}}
    if(Boss.remote&&this.fightOn&&Boss.act==='dormant')this.resetFight();
    if(this.fightOn||Boss.act==='dead'){const f=clamp(Boss.hp/Boss.max,0,1);this.chip=this.chip>f?damp(this.chip,f,2.4,rdt):f;$('bossFill').style.transform=`scaleX(${f})`;$('bossChip').style.transform=`scaleX(${this.chip})`;$('bossBar').classList.toggle('p2',Boss.phase===2)}}};

/* ===================== the Ledger of Symptoms ===================== */
const symCss=c=>{const m=Math.max(c[0],c[1],c[2]);return`rgb(${Math.round(c[0]/m*235)},${Math.round(c[1]/m*235)},${Math.round(c[2]/m*235)})`};
function renderLedger(){$('ledgerList').innerHTML=SYMPTOMS.map((S,i)=>`<article class="lcard" style="--c:${symCss(LIGHT_COLS[i])}"><svg viewBox="0 0 64 64" aria-hidden="true">${SIGILS[i]}</svg><div><small>${ORD[i]} Symptom \u00b7 ${esc(S.sym)}</small><b>${esc(S.name)}</b><i>${esc(S.title)}</i><p>${esc(S.note)}</p><em>${esc(S.place.replace(/^the /,'The '))} \u00b7 ${esc(S.bearing)}</em></div></article>`).join('')}
$('pLedger').onclick=()=>{renderLedger();show('ledgerWrap',true)};
$('ledClose').onclick=()=>show('ledgerWrap',false);
$('ledRecall').onclick=()=>{show('ledgerWrap',false);if(!$('pauseWrap').classList.contains('hidden'))togglePause();Story.replayVision()};
$('lanSleep').onclick=()=>{closeLantern();Story.sleep()};
