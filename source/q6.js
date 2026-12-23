

/* ===================== FIGHTS IN THE MEMORIES =====================
   A fight is written on its own clock. Tables of keys say where each fighter stands and how they hold themselves; the
   hammer is posed on its own, with both hands kept on the handle. Hits stop the clock for a moment, big moments run
   slow, and the camera is a list of cuts on the same clock. Everything that matters is worked out from the time alone,
   so any instant can be shown on its own (Fight.at), which is how the shots were set up. */
const Fight={F:0,END:13.32,on:false,stop:0,white:0,ev:0,
  RAMP:{x:-4.2,z0:20.8,z1:24.4,h:2.3},
  // Oda: x, z, height, facing, lean, roll, squash
  O:[[0,[0,7,0,0,.1,0,0]],[.75,[0,10.9,0,-.3,.26,0,.04]],[1.05,[0,12.1,0,-1.1,.1,.05,.12]],[1.68,[0,12.6,0,TAU+.35,.16,-.06,-.04]],[1.95,[0,12.9,0,TAU,.16,0,.05]],[2.95,[0,17,0,TAU,.24,0,0]],[3.15,[0,17.2,0,TAU,-.06,0,.04]],[3.34,[0,17.2,0,TAU,-.06,0,.02]],[3.44,[0,17.1,0,TAU,.02,0,.3],'o'],[4.5,[0,16.6,0,TAU,.06,.03,.33]],[4.74,[0,16.6,0,TAU,.12,0,.38]],[4.95,[0,17.3,0,TAU,-.12,0,-.14],'o'],[5.2,[0,18.4,0,TAU-.8,.02,.06,.1]],[5.4,[0,19.4,0,TAU+.35,.2,-.05,-.04],'i'],[5.7,[.1,19.6,0,TAU+.8,.1,-.08,.08],'o'],[5.93,[0,19.9,0,TAU-.25,.06,.06,-.08],'i'],[6.2,[0,19.9,0,TAU-.7,-.05,.08,0],'o'],[6.9,[0,19.6,0,TAU-.1,.14,0,.1]],[7.15,[-.2,19.4,0,TAU-1.3,.2,0,.06]],[7.62,[-4,20.4,0,TAU-.8,.22,0,0]],[8.35,[-4.1,24.3,0,TAU+.6,.24,0,.06]],[9.05,[-1,25.1,0,TAU+.35,.36,0,-.06]],[9.46,[-.8,24.8,0,TAU,.3,0,.34],'i'],[9.75,[-.8,24.8,0,TAU,.2,0,.12],'o'],[10.8,[-.7,24.7,0,TAU,.14,0,.08]],[11.9,[-.3,24.6,0,TAU-.5,.04,.04,.12]],[12.9,[-.3,24.5,0,TAU-1,-.06,.1,.26]],[13.3,[-.1,25.3,0,TAU+.3,.16,-.05,-.12],'i']],
  // the hammer: where her hands are (in her own measure), how far the head tips from straight up, which way, and its roll
  H:[[0,[-.3,.72,.12,1.85,-2.5,0]],[.7,[-.3,.72,.12,1.85,-2.5,0]],[1.05,[-.36,.86,.08,1.62,-2.3,0]],[1.25,[0,.86,.5,1.5,-.25,0],'i'],[1.68,[.1,.86,.5,1.5,.5,0]],[1.98,[-.12,.86,.42,1.0,-.7,0]],[2.95,[-.12,.86,.42,1.0,-.7,0]],[3.16,[-.1,1.84,.2,1.57,1.57,0],'o'],[3.34,[-.1,1.88,.2,1.57,1.57,0]],[3.44,[-.1,1.72,.2,1.57,1.57,0],'o'],[4.5,[-.1,1.68,.2,1.57,1.5,0]],[4.74,[-.1,1.62,.2,1.57,1.5,0]],[4.95,[-.05,2.0,.3,1.3,1.4,0],'o'],[5.2,[-.36,.95,.1,1.5,-2.3,0]],[5.4,[.05,1.0,.52,1.12,.1,0],'i'],[5.62,[.36,1.1,.25,1.15,1.9,0],'o'],[5.72,[.36,1.1,.25,1.2,1.95,0]],[5.93,[0,1.12,.52,.9,-.1,0],'i'],[6.2,[-.36,1.25,.15,.95,-1.9,0],'o'],[6.9,[-.3,.74,.12,1.85,-2.5,0]],[8.1,[-.3,.74,.12,1.85,-2.5,0]],[8.38,[-.08,1.3,-.1,1.7,-Math.PI,Math.PI/2]],[8.78,[0,1.42,-.2,2.25,-Math.PI,Math.PI/2]],[9.05,[0,1.1,.5,-.98,-Math.PI,Math.PI/2],'i'],[9.46,[0,.62,.5,-1.95,-Math.PI,Math.PI/2]],[10.8,[0,.62,.5,-1.95,-Math.PI,Math.PI/2]],[11.7,[-.3,.72,.1,1.95,-2.6,0]],[12.9,[-.36,.62,-.05,2.12,-2.85,0]],[13.02,[-.36,.66,-.05,2.05,-2.75,0]],[13.3,[0,1.05,.52,.85,-.1,0],'i']],
  // G.P.T.: z, height, lean, twist, staff arm (raise, out, elbow), other arm (the same), head (nod, turn), jaw
  G:[[0,[22,0,.03,0,-.35,-.2,-.5,-.1,.3,-.4,.12,0,0]],[2.1,[22,0,.03,0,-.35,-.2,-.5,-.1,.3,-.4,.12,.1,0]],[2.9,[22,.05,-.24,.3,-2.45,-.25,-.7,-.6,.5,-.7,.2,0,.12]],[3.02,[22,.05,-.27,.32,-2.55,-.25,-.75,-.6,.5,-.7,.2,0,.12]],[3.35,[21.6,-.05,.52,-.12,-.72,-.1,0,-.4,.7,-.5,-.3,0,.25],'i'],[4.5,[21.3,-.15,.62,-.12,-.8,-.1,0,-1.0,.45,-.6,-.42,.1,0]],[4.74,[21.3,-.15,.64,-.12,-.8,-.1,0,-1.0,.45,-.6,-.42,.1,0]],[4.98,[22,.05,-.22,.1,-2.3,-.6,-.4,-.3,.9,-.3,-.1,0,.25],'o'],[5.39,[22,.05,-.2,.1,-2.2,-.7,-.4,-.4,.9,-.4,.1,0,.25]],[5.48,[22.4,-.05,.12,.45,-1.8,-1,-.5,-.6,1.1,-.6,.25,.75,.4],'o'],[5.92,[22.5,-.05,.1,.35,-1.6,-1,-.5,-.6,1.1,-.6,.2,.5,.4]],[6.02,[23,-.1,-.12,-.55,-1.1,-1.2,-.4,-.3,1.2,-.6,-.1,-1.05,.55],'o'],[6.9,[27.4,-.4,.36,-.3,-.35,-.55,-.3,-.5,.7,-.7,.3,-.95,.6],'o'],[7.05,[27.4,-.36,.32,-.2,-.35,-.55,-.3,-.5,.7,-.7,.2,-.9,.6]],[7.42,[27.4,-.2,.22,-.08,-.4,-.5,-.4,-.4,.6,-.7,.05,.05,.5]],[8.5,[27.4,-.05,.1,0,-.8,-.4,-.6,-.1,.35,-.6,-.1,.1,.4]],[9.03,[27.4,0,-.08,0,-1.5,-.5,-.6,.35,.3,-.5,-.4,.05,.5]],[9.13,[28,-.35,-.4,0,-.9,-1.1,-.4,.1,.7,-.5,-.5,.1,.7],'o'],[9.65,[28.4,-1.05,.42,0,-.25,-.5,-.2,-.25,.5,-.3,.42,0,.5]],[10.8,[28.4,-1.0,.4,0,-.25,-.5,-.2,-.25,.5,-.3,.4,0,.4]],[11.75,[28.2,.05,-.05,0,-.45,-.35,-.6,-.4,.5,-.7,.12,.12,0]],[13.3,[28.2,.05,-.06,0,-.45,-.45,-.6,-.4,.7,-.7,.16,.16,0]]],
  // the split in his armour: opens on the third blow, and closes again
  crackK(F){return F<9.05?0:F<9.2?(F-9.05)/.15:F<10.35?1:clamp(1-(F-10.35)/.85,0,1)},
  RATE:[[8.42,8.52,1,.32],[8.52,8.8,.32,.32],[8.8,8.92,.32,1],[9.08,9.3,.35,1]],
  rate(F){for(const[a,b,x,y]of this.RATE)if(F>=a&&F<b)return lerp(x,y,(F-a)/(b-a));return 1},
  w(x,y,z){return V3(WARD.x+x,3+y,WARD.z+z)},
  ody(F){const q=key(F,this.O);let y=q[2];const R=this.RAMP;if(F>7.6&&F<=8.35)y=clamp((q[1]-R.z0)/(R.z1-R.z0),0,1)*R.h;else if(F>8.35&&F<9.46){const u=(F-8.35)/(9.46-8.35);y=R.h*(1-u)+4*2.35*u*(1-u)}return[q,y]},
  // ---------- the camera: from when, where it stands, what it looks at, how wide ----------
  CAMS:[
    [0,(F,o)=>[[5.7,.95,o.z+3.5],[-.4,1.8,o.z+.7],46]],
    [1.02,(F,o,g,k)=>[[-8,3.0-k*.5,8.6],[.6,2.2,14.2],54]],
    [1.93,(F,o,g,k)=>[[1.5,.7,o.z-3.5],[-.1,3.5,20.4],56]],
    [3.0,(F,o,g,k)=>[[-7.4+k*.7,1.3,15.4],[.3,3.0,18.9],50]],
    [3.86,(F,o,g,k)=>[[-2.3,1.05,o.z+3.3-k*.35],[.1,1.75,o.z],46]],
    [4.52,(F,o,g,k)=>[[-8.2,1.5,16.6+k*1.2],[.3,3.0,19.9+k*.9],52]],
    [6.0,(F,o,g,k)=>[[2.5,1.5,16.2],[-.3,2.4,g.z],44]],
    [6.86,(F,o,g,k)=>[[-1.55+k*.2,4.35,g.z-4.5],[0,4.75,g.z-.6],33]],
    [7.5,(F,o,g,k)=>[[-10.4,1.4,22.4],[o.x*.7,1.6+o.y,o.z+.8],50]],
    [8.34,(F,o,g,k)=>[[-7.6,.7,26.6],[lerp(o.x,0,.4)+.4,o.y+1.75,lerp(o.z,g.z,.38)],52]],
    [9.05,(F,o,g,k)=>[[-8.6+k*.5,1.5,23.6],[0,2.7,26.6],48]],
    [9.78,(F,o,g,k)=>[[-2.1,2.4,g.z-5.8+k*.5],[0,2.9,g.z-.7],33]],
    [11.0,(F,o,g,k)=>[[-1.3,2.5+k*.3,g.z-5.2],[0,3.6+easeIO(clamp(k*1.6,0,1))*1.3,g.z-.6],34]],
    [11.96,(F,o,g,k)=>[[-3.1+k*.3,.75,o.z+3.7-k*.5],[-.25,1.55,o.z],46]],
    [12.92,(F,o,g,k)=>[[-9+k*.9,1.5,24.5],[.3,3,26.5],50]]],
  view(F,o,g){const C=this.CAMS;let i=C.length-1;while(i>0&&F<C[i][0])i--;const b=i+1<C.length?C[i+1][0]:this.END,k=clamp((F-C[i][0])/(b-C[i][0]),0,1),[p,l,f]=C[i][1](F,o,g,k);camera.position.copy(this.w(...p));_cl.copy(this.w(...l));if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}return i},
  // ---------- setting up ----------
  build(){if(this.ham)return;const a=Cut.a,g=this.ham=new THREE.Group();const m=MDL.mesh('oda_hammerH');m.scale.setScalar(.72);g.add(m);const G0=pillGeos();this.mit=[['L',-.02],['R',-.4]].map(([c,s])=>{const q=new THREE.Mesh(G0['mitt'+c],pm().glove);q.castShadow=true;q.position.set(0,s,0);q.rotation.set(0,0,Math.PI/2);g.add(q);return q});a.oda.inner.add(g);
    // the light in the hammer for the last blow
    this.au=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.8,.95,.25),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));this.au.position.y=.97;this.au.scale.setScalar(2.6);g.add(this.au);
    // the split in his armour: a jagged line of light with branches, on his chest
    {const rig=a.gpt.rig,ci=rig.skel.bones.indexOf(rig.b.chest),c0=new THREE.Vector3().setFromMatrixPosition(rig.skel.boneInverses[ci].clone().invert()),ms=[],rc=new THREE.Raycaster();rig.root.traverse(m=>{if(m.isSkinnedMesh){const q=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));q.updateMatrixWorld();ms.push(q)}});
      // each line is laid on the chest in short pieces: a ray finds how far forward the cloth, fur or stone is there
      const zAt=(x,y)=>{rc.set(new THREE.Vector3(x+c0.x,y+c0.y,2),new THREE.Vector3(0,0,-1));const h=ms.flatMap(m=>rc.intersectObject(m,false)).filter(h=>h.point.z<.42).sort((p,q)=>q.point.z-p.point.z)[0];return(h&&h.point.z>.05?h.point.z:.24)-c0.z+.012};
      const pos=[],Q=[[-.02,.3],[.045,.2],[-.05,.12],[.05,.02],[-.04,-.09],[.035,-.2],[-.01,-.33]],seg=(p,q,w0,w1)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,n=6;let A=null;for(let i=0;i<=n;i++){const k=i/n,x=p[0]+dx*k,y=p[1]+dy*k,w=lerp(w0,w1,k),B=[[x+nx*w,y+ny*w],[x-nx*w,y-ny*w]].map(v=>[v[0],v[1],Math.max(zAt(x,y),zAt(v[0],v[1]))]);if(A)pos.push(...A[0],...A[1],...B[0],...A[1],...B[1],...B[0]);A=B}};
      for(let i=0;i<6;i++)seg(Q[i],Q[i+1],[.006,.017,.021,.022,.018,.012][i],[.017,.021,.022,.018,.012,.003][i]);for(const[i,x,y,w]of[[1,.17,.27,.01],[1,.21,.13,.008],[2,-.19,.17,.011],[2,-.15,.06,.006],[3,.2,-.03,.011],[4,-.19,-.03,.009],[4,-.15,-.2,.009],[5,.14,-.27,.007]])seg(Q[i],[x,y],w,.001);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));this.split=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false}));a.gpt.rig.chest.add(this.split);this.split.visible=false}
    this.sl=new THREE.PointLight(new THREE.Color(.4,1,.7),0,14,1.7);scene.add(this.sl);this.hl=new THREE.PointLight(new THREE.Color(1,.8,.5),0,24,1.5);scene.add(this.hl);
    // the front rank, and stage dressing: the fallen door she runs up, stones, a broken cart wheel of shields
    this.front=[-1.05,-.62,-.2,.22,.64,1.05].map((b,i)=>{const f=new Foe(i%3===1?'yes_spear':i===4?'yes_shield':'yes_blade',WARD.x,WARD.z,null,0);FOES.splice(FOES.indexOf(f),1);f.bar.style.display='none';f.state='fight';return{f,b,r:3.1+(i%2)*.35,s:i}});
    const s=this.set=new THREE.Group(),R=this.RAMP,L=[],len=Math.hypot(R.z1-R.z0,R.h),rx=-Math.atan2(R.h,R.z1-R.z0);for(let i=0;i<5;i++)L.push(part(box(.62,.16,len+.7+(i%2)*.5),['#4b3524','#5a4030'][i%2],{p:[(i-2)*.64,R.h/2-.1,(R.z0+R.z1)/2],r:[rx,0,0],v:.06}));for(const k of[.25,.75])L.push(part(box(3.3,.1,.3),'#2f2e30',{p:[0,R.h*k+.0,lerp(R.z0,R.z1,k)],r:[rx,0,0]}));
    for(const[x,y,z,q]of[[-.9,.5,24.2,1.1],[.9,.6,24.0,1.2],[0,.9,24.5,1.0],[1.5,.2,23,.7],[-1.6,.25,23.3,.8]])L.push(part(dod(q),'#5b554d',{p:[x,y,z],j:.2,v:.08}));const door=propMesh(L);door.position.set(R.x,0,0);door.receiveShadow=true;s.add(door);this.door=door;
    const J=[],Rn=mulberry(77);for(let i=0;i<46;i++){const x=(Rn()-.5)*30,z=9+Rn()*26;if(Math.abs(x)<2.6||(x<-1&&x>-7&&z>19&&z<26))continue;const q=.12+Rn()*.38;J.push(part(dod(q),['#5b554d','#6d665c','#48433d'][i%3],{p:[x,q*.4,z],r:[Rn()*3,Rn()*3,0],v:.08}))}for(let i=0;i<9;i++){const x=(Rn()<.5?-1:1)*(4+Rn()*8),z=10+Rn()*18;J.push(part(cyl(.42,.42,.07,9),'#5e5248',{p:[x,.12,z],r:[.2*Rn(),0,.25]}),part(cyl(.03,.03,2.1,5),'#6b4b33',{p:[x+.7,.08,z+.3],r:[Math.PI/2,0,Rn()*3]}))}s.add(propMesh(J));s.position.set(WARD.x,3,WARD.z);scene.add(s);
    this.fires=[[8.5,24],[-9.5,28.5],[7.5,14]].map(([x,z])=>{const l=new THREE.PointLight(new THREE.Color(1,.5,.2),0,30,1.6);l.position.set(WARD.x+x,5.2,WARD.z+z);scene.add(l);return{x,z,l}});{const B=[];for(const q of this.fires)for(let i=0;i<5;i++)B.push(part(cyl(.1,.12,1.5,5),'#33261c',{p:[q.x+Math.sin(i*1.26)*.3,.4,q.z+Math.cos(i*1.26)*.3],r:[Math.cos(i*1.26)*.6,0,-Math.sin(i*1.26)*.6]}));s.add(propMesh(B))}
    // chips of stone thrown up by blows, and the streak behind the hammer
    this.chips=[];const cg=new THREE.DodecahedronGeometry(1,0),cm=new THREE.MeshLambertMaterial({color:'#6f675c',flatShading:true});for(let i=0;i<70;i++){const m=new THREE.Mesh(cg,cm);m.visible=false;m.castShadow=true;scene.add(m);this.chips.push({m,t:9})}this.ci=0;
    const N=this.TN=22,tg=new THREE.BufferGeometry(),ix=[];for(let i=0;i<N-1;i++){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}tg.setIndex(ix);tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));tg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*6),3));
    this.tr=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));this.tr.frustumCulled=false;scene.add(this.tr);this.th=[];
    // when the turning hammer reaches each of the front rank
    for(const q of this.front){q.t=1.45;for(let F=1.1;F<1.7;F+=.005){const o=key(F,this.O),h=key(F,this.H);if(o[3]+h[4]>=q.b){q.t=F;break}}}},
  start(){this.build();this.F=0;this.stop=0;this.white=0;this.ev=0;this.on=true;this.th.length=0;this.beat=0;this.show(true);const a=Cut.a;a.ham.visible=false;for(const h of[a.oda.L,a.oda.R])h.sh.visible=false;this.ham.visible=true;for(const f of a.yes)f.z=Math.max(f.z,WARD.z+34)},
  show(v){if(!this.ham)return;for(const q of this.front)q.f.rig.root.visible=v;this.set.visible=v;for(const q of this.fires)q.l.visible=v;this.sl.visible=this.hl.visible=v;this.tr.visible=v;if(!v){this.split.visible=false;for(const c of this.chips){c.m.visible=false;c.t=9}}},
  finish(){this.on=false;const a=Cut.a;this.ham.visible=false;a.oda.L.sh.visible=true;this.split.visible=false;this.tr.visible=false;for(const q of this.front)q.f.rig.root.visible=false;this.hl.intensity=0;this.sl.intensity=0;camera.fov=55;camera.updateProjectionMatrix()},
  close(){if(this.ham){this.finish();this.show(false)}if(Snd.master){Snd.master.gain.cancelScheduledValues(Snd.ctx.currentTime);Snd.setVol(save.settings.vol)}camera.fov=55;camera.updateProjectionMatrix()},
  // ---------- one instant ----------
  pose(F,dt){this.body(F,dt);this.door.visible=F<9.04;return this.view(F,this.o,this.g)},
  body(F,dt){const[o,oy]=this.ody(F),q=key(Math.max(0,F-.03),this.O),sp=clamp(Math.hypot(o[0]-q[0],o[1]-q[1])/.03/4.3,0,1.6),air=oy>.05&&F>8.35;
    this.her(o,key(F,this.H),dt,{y:oy,sp:air||F>12?0:sp,air,sh:F>3.4&&F<4.72?1:F>12?.6*(F-12):0,glow:F>12?clamp((F-12)/.9,0,1):0});
    this.him(key(F,this.G),dt,{crack:this.crackK(F),tilt:F>11?.1:0});this.rank(F,dt)},
  her(o,h,dt,q={}){const r=Cut.a.oda,sp=q.sp||0,sh=q.sh||0,air=q.air,y=q.y||0;this.o={x:o[0],z:o[1],y};r.root.visible=true;this.ham.visible=true;r.root.position.set(WARD.x+o[0],3+y,WARD.z+o[1]);r.root.rotation.set(0,o[3],0);posePlayer(r,{a:'idle',sp},dt,time);
    const tr=Math.sin(time*47)*.018*sh;r._rx=o[4]+tr;r._rz=o[5]+Math.sin(time*39)*.012*sh+(sp>.3&&!air?r._rz*.5:0);r._sq=o[6]+r._sq*.4;r._ry=0;r._lift*=air?0:.8;sr(r.neck,-.1-o[4]*.4,q.look||0,0);sr(r.chest,0,clamp(h[4]*.12,-.3,.3),0);bodyApply(r);pillSync(r,dt,time);
    // the hammer and the two hands on it
    const[gx,gy,gz,hp,hy,ro]=h,d=V3(Math.sin(hy)*Math.sin(hp),Math.cos(hp),Math.cos(hy)*Math.sin(hp)),tH=V3(Math.cos(hy),0,-Math.sin(hy)),tP=V3(Math.sin(hy)*Math.cos(hp),-Math.sin(hp),Math.cos(hy)*Math.cos(hp)),x=tH.multiplyScalar(Math.cos(ro)).addScaledVector(tP,Math.sin(ro)).normalize(),z=new THREE.Vector3().crossVectors(x,d).normalize();
    this.ham.position.set(gx,gy+tr,gz);this.ham.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,d,z));this.au.material.opacity=(q.glow||0)*.45},
  him(G,dt,q={}){const g=Cut.a.gpt,R=g.rig;R.root.visible=true;g.x=WARD.x+(q.x||0);g.z=WARD.z+G[0];g.y=3+G[1];g.r=q.r===undefined?Math.PI:q.r;g.act='idle';g.atk=null;g.sp=q.sp||0;g.pose(dt,time);g.bar.style.display='none';this.g={z:G[0]};R.root.rotation.set(0,g.r,0);
    const br=Math.sin(time*1.7)*.02;R.spine.rotation.set(G[2]*.5+br,G[3]*.5,0);R.chest.rotation.set(G[2]*.5,G[3]*.5,0);sr(R.R.sh,G[4],0,G[5]);sr(R.R.el,G[6],0,0);sr(R.L.sh,G[7],0,G[8]);sr(R.L.el,G[9],0,0);R.neck.rotation.set(G[10]*.5-G[2]*.35,G[11]*.5,0);R.head.rotation.set(G[10]*.5-G[2]*.35,G[11]*.5,q.tilt||0);if(R.b.jaw)R.b.jaw.rotation.set(G[12],0,0);
    const c=q.crack||0;this.split.visible=c>.01;if(c>.01){this.split.scale.set(.15+.85*c,.5+.5*c,1);const p=.8+Math.sin(time*21)*.12+Math.sin(time*57)*.08;this.split.material.color.setRGB(1*p,2.7*p,1.8*p)}this.sl.intensity=c*7;this.sl.position.set(g.x-.2,6.2+G[1],g.z-1.9)},
  // the front rank run in, and are thrown
  rank(F,dt){for(const s of this.front){const f=s.f;f.rig.root.visible=true;const t=F-s.t,tx=Math.sin(s.b)*s.r,tz=12.45+Math.cos(s.b)*s.r;f.act='idle';f.actT=0;f.atk=null;f.dead=false;let rx=0,rz=0;if(t<0){const k=Math.max(0,1.12-F)*2.7;f.x=WARD.x+tx*(1+k*.16);f.z=WARD.z+tz+k;f.y=3;f.r=Math.atan2(-f.x+WARD.x,WARD.z+12.2-f.z);f.sp=F<1.12?1.1:0}
      else{const an=s.b+.75,v=6.5+s.s%3*1.6,vy=6.2+(s.s*7%5)*.55,T=2*vy/15,u=Math.min(t,T);f.x=WARD.x+tx+Math.sin(an)*v*u;f.z=WARD.z+tz+Math.cos(an)*v*u;f.y=3+Math.max(0,vy*u-7.5*u*u);f.sp=0;f.r=an+Math.PI;if(t<T){rx=-u*(7+s.s%2*3);rz=u*2;f.act='hurt';f.actT=.2;f.y+=.4}else{f.dead=true;f.deadT=2;f.y=3}}
      f.pose(dt,time);f.bar.style.display='none';f.rig.root.rotation.x=rx;f.rig.root.rotation.z=rz;f.rig.root.position.y=f.y}},
  // ---------- what a blow does ----------
  hit(x,y,z,p,c){Snd.clang(1.1*p);Snd.slam();if(p>.9)Snd.crack();this.stop=.07+.06*p;Cut.shake=Math.max(Cut.shake||0,.55+.4*p);this.hl.position.copy(this.w(x,y,z));this.hi=p;const q=this.w(x,y,z);emit(q.x,q.y,q.z,{n:Math.round(50*p),c:c||[3.6,2.3,.9],sp:9*p,up:1.5,life:.7,size:.12,grav:8,spread:.3});emit(q.x,q.y,q.z,{n:8,c:[2.6,1.9,1],sp:2,up:.3,life:.22,size:1.5*p,grav:0,spread:.2})},
  dust(x,z,n,s){const q=this.w(x,.25,z);emit(q.x,q.y,q.z,{n,c:[.2,.15,.12],sp:s,up:1.6,life:1.3,size:.8,grav:1.5,spread:1})},
  throwChips(x,z,n,s){for(let i=0;i<n;i++){const c=this.chips[this.ci++%this.chips.length],a=Math.random()*TAU,v=s*(.4+Math.random());c.t=0;c.m.visible=true;c.m.position.copy(this.w(x+Math.sin(a)*.6,.2,z+Math.cos(a)*.6));c.m.scale.setScalar(.05+Math.random()*.17);c.v=V3(Math.sin(a)*v,3+Math.random()*s,Math.cos(a)*v);c.r=V3(Math.random()*9,Math.random()*9,0)}},
  say(k,t){const s=$('introCard');s.classList.remove('on');setTimeout(()=>{if(Cut.on&&!Cut.ending){$('introKick').textContent=k;$('introText').textContent=t;s.classList.add('on')}},260)},
  hush(){$('introCard').classList.remove('on')},
  EV:[[.02,f=>f.hush()],[1.02,f=>Snd.whoosh()],[1.22,f=>{Snd.swing(true)}],[1.3,f=>{f.hit(1,1.6,15.2,.7);Snd.straw(true,1)}],[1.45,f=>{Snd.straw(true,1);Snd.clang(.6);f.dust(0,14,14,4)}],
    [2.2,f=>{Snd.tone('sawtooth',62,96,.9,.13,.5)}],[3.02,f=>Snd.whoosh()],[3.35,f=>{f.hit(0,3.0,17.4,1.15);Snd.boom();f.throwChips(0,17,26,5);f.dust(0,17,30,6);Weight.crack(WARD.x,3,WARD.z+16.4,0);Weight.crack(WARD.x,3,WARD.z+17.6,Math.PI)}],
    [3.8,f=>{Snd.creak();Snd.tone('sawtooth',70,118,1,.1,.4)}],[4.2,f=>f.throwChips(0,16.8,6,2.2)],[4.8,f=>{Snd.clang(.9);Snd.swing(true);f.stop=.03;Cut.shake=.5}],[5.05,f=>f.say('Oda','She hit him three times. Nobody had ever hit him once.')],[5.22,f=>Snd.swing(true)],[5.4,f=>{f.hit(0,2.7,21,.95);f.dust(0,20.8,8,3)}],[5.74,f=>Snd.swing(true)],
    [5.93,f=>{f.hit(0,3.4,21.4,1.1);Snd.boom()}],[6.15,f=>{Snd.noise(1.1,500,120,.8,.4,'lowpass',.3)}],[6.9,f=>{Snd.tone('sine',210,150,.6,.05,.8)}],[7.6,f=>{f.hush();Snd.step()}],[8.34,f=>{Snd.whoosh();f.throwChips(-4.1,24.3,5,2)}],[8.5,f=>{Snd.tone('sine',120,420,.95,.1,.7)}],
    [9.05,f=>{f.hit(0,3.7,26.9,1.45,[2.6,3.4,2.2]);Snd.boom();Snd.glass(1);f.dust(0,27,26,7);f.throwChips(0,26.6,18,6);f.stop=.17;Cut.shake=1.15}],[9.46,f=>{Snd.slam();f.dust(-.5,25.6,16,4);f.throwChips(-.4,25.8,10,3)}],[9.8,f=>{Snd.tone('sine',880,860,1.2,.035,.9)}],
    [10.36,f=>{for(let i=0;i<9;i++)Snd.tone('triangle',500+i*90,520+i*92,.12,.05,.6,i*.085)}],[11.25,f=>{Snd.clang(.35)}],[11.5,f=>{[190,170,150,132].forEach((q,i)=>Snd.tone('sawtooth',q,q*.86,.16,.09,.7,i*.17))}],[11.95,f=>f.say('Oda','On the fourth, it was not the armour that broke.')],[12.05,f=>{Snd.chargeUp();Snd.tone('sine',48,96,1.2,.28,.4)}],[12.96,f=>Snd.swing(true)],
    [13.3,f=>{Snd.boom();Snd.glass(1);Cut.shake=1.2;f.white=.001;$('odaWhite').classList.add('on');f.hush();const M=Snd.master;if(M){const t=Snd.ctx.currentTime;M.gain.cancelScheduledValues(t);M.gain.setValueAtTime(M.gain.value,t);M.gain.linearRampToValueAtTime(.0001,t+.16)}}]],
  update(dt){if(this.white){this.white+=dt;this.pose(this.END,0);if(this.white>1.5){this.finish();const M=Snd.master;if(M){const t=Snd.ctx.currentTime;M.gain.cancelScheduledValues(t);M.gain.setValueAtTime(.0001,t);M.gain.linearRampToValueAtTime(save.settings.vol,t+2.2)}return true}return false}
    let k=this.rate(this.F);if(this.stop>0){this.stop-=dt;k=.02}this.F=Math.min(this.END,this.F+dt*k);while(this.ev<this.EV.length&&this.F>=this.EV[this.ev][0]){this.EV[this.ev][1](this);this.ev++}
    const F=this.F;this.pose(F,dt*k);
    // a drum under it all, quicker as it goes
    this.beat-=dt;if(this.beat<=0&&F<9||(this.beat<=0&&F>12)){this.beat=F<3?.5:F<7?.42:.36;Snd.tone('sine',88,38,.3,.34,.3);Snd.noise(.08,300,90,1,.18,'lowpass',.2)}
    if(F>6&&F<6.8&&Math.random()<.8)this.dust((Math.random()-.5)*1.8,this.g.z-.8,3,2);if(F>12&&Math.random()<.7){const p=this.w((Math.random()-.5)*3.4,.1,this.o.z+(Math.random()-.5)*3.4);emit(p.x,p.y,p.z,{n:1,c:[2.4,1.3,.35],sp:.1,up:2.6,grav:-2.4,life:.9,size:.1,spread:.1})}
    this.streak(dt*k,F>12?1:.42);this.tick(dt*Math.max(k,.12));return false},
  streak(dt,hot){if(!this.th.length&&this.stop>0)return;
    this.ham.updateWorldMatrix(true,false);_a.set(0,.55,0).applyMatrix4(this.ham.matrixWorld);_b.set(0,1.2,0).applyMatrix4(this.ham.matrixWorld);if(this.stop<=0)this.th.unshift([_a.x,_a.y,_a.z,_b.x,_b.y,_b.z]);if(this.th.length>this.TN)this.th.pop();const T=this.th,p=this.tr.geometry.attributes.position.array,c=this.tr.geometry.attributes.color.array;
    let v=0;if(T.length>3)v=clamp((Math.hypot(T[0][3]-T[2][3],T[0][4]-T[2][4],T[0][5]-T[2][5])/Math.max(dt*2,1e-3)-7)/14,0,1);this.tv=damp(this.tv||0,v,18,dt);
    for(let i=0;i<this.TN;i++){const h=T[Math.min(i,T.length-1)],f=Math.pow(1-i/this.TN,1.6)*this.tv*hot;p.set(h,i*6);for(let j=0;j<2;j++){const e=f*(j?1:.12);c[i*6+j*3]=1.5*e;c[i*6+j*3+1]=.95*e;c[i*6+j*3+2]=.45*e}}this.tr.geometry.attributes.position.needsUpdate=this.tr.geometry.attributes.color.needsUpdate=true},
  // chips, lights and fires, which go on after the fight
  tick(dt){for(const c of this.chips){if(c.t>5)continue;c.t+=dt;c.v.y-=15*dt;c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=c.r.x*dt;c.m.rotation.y+=c.r.y*dt;if(c.m.position.y<3.06){c.m.position.y=3.06;if(c.v.y<-2){c.v.y*=-.32;c.v.x*=.6;c.v.z*=.6}else{c.t=9}}}
    this.hi=Math.max(0,(this.hi||0)-dt*7);this.hl.intensity=this.hi*(this.soft?55:150);this.fires.forEach((q,i)=>{q.l.intensity=46*(this.fk===undefined?1:this.fk)*(1+Math.sin(time*(12+i*3))*.16+Math.sin(time*27+i)*.08);if(this.fk!==0&&Math.random()<.5)emit(WARD.x+q.x,3.7,WARD.z+q.z,{n:1,c:[3.4,1.3,.35],sp:.4,up:2.6,grav:-1,life:1,size:.42,spread:.3})})},
  at(F){this.build();this.show(true);const i=this.pose(F,1/60);this.fires.forEach(q=>q.l.intensity=46);camera.lookAt(_cl);return i}};
