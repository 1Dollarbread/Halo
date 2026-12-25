
/* ===================== networking =====================
   Shared village hub. Inside Claude the page uses the live room capability; elsewhere it falls back to
   PeerJS (WebRTC). Each Warden runs their own trial; positions, actions and looks are shared. */
const Net={mode:'solo',host:true,me:'local',code:'',r:null,peerjs:null,conns:[],states:{},seen:{},lastSend:0,hostId:null,lastHostSeen:0,lobby:false,started:false};
let roomPromise=null;
function detectRoom(){if(roomPromise)return roomPromise;roomPromise=(async()=>{try{if(!window.claude||typeof window.claude.use!=='function')return null;const r=await Promise.race([window.claude.use('room'),new Promise(res=>setTimeout(()=>res(null),12000))]);return r||null}catch(e){return null}})();return roomPromise}
const hasRTC=()=>typeof RTCPeerConnection!=='undefined';
function loadScript(src){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load failed'));document.head.appendChild(s)})}
function genCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
// hosting uses the party's own code when it can, so friends need one code for both the live session and the party
// after a reload the matchmaking server can hold the old room for a little while, so keep trying the usual code
// for about half a minute before falling back to a one-off code (and say so)
async function netHost(note){const pc=Party.rec&&Party.rec.code;Net.oneOff=false;
  if(pc&&/^[A-Z0-9]{6}$/.test(pc))for(let i=0;i<8;i++){try{return await netConnect(pc,true)}catch(e){if(!/taken/.test(e.message))throw e}
    if(note)note(`Your code ${pc} is still held by your last session. Waiting for it to free up\u2026 (${i+1} of 8)`);await new Promise(r=>setTimeout(r,4000))}
  Net.oneOff=true;return netConnect(genCode(),true)}
async function netConnect(code,host){
  code=code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);if(code.length<4)throw new Error('Enter the room code you were given.');
  netLeave();Net.code=code;Net.host=host;Net.states={};Net.seen={};
  const room=await detectRoom();
  if(room){Net.mode='room';Net.r=await room.join('kindlewick-'+code.toLowerCase());Net.r.onPeers(()=>bgFrame(),()=>netStatus('The room connection closed.'));return code}
  if(!hasRTC())throw new Error('Online co-op is not available in this browser.');
  await loadScript(CFG.PEERJS_URL);Net.mode='p2p';
  return await new Promise((res,rej)=>{
    const peer=host?new window.Peer(CFG.PEER_PREFIX+code):new window.Peer();Net.peerjs=peer;let done=false,reached=false;
    const to=setTimeout(()=>{if(!done){done=true;if(Net.peerjs===peer)netLeave();else try{peer.destroy()}catch(e){}
      rej(new Error(reached?'Found the matchmaking server but could not link to the host. Check that the host is still in the lobby, or try another network.':'Could not reach the matchmaking server. If this page runs inside a sandboxed preview, host the file on any static site and try again.'))}},15000);
    peer.on('open',id=>{reached=true;if(done)return;Net.me=id;if(host){done=true;clearTimeout(to);res(code)}else{const c=peer.connect(CFG.PEER_PREFIX+code,{serialization:'json'});wireConn(c);c.on('open',()=>{if(!done){done=true;clearTimeout(to);Net.hostId=c.peer;res(code)}})}});
    peer.on('connection',c=>{if(Net.host)wireConn(c)});
    peer.on('error',err=>{if(!done){done=true;clearTimeout(to);rej(new Error(err.type==='peer-unavailable'?'Nobody is hosting with that code right now. The host presses Co-op expedition > Host expedition and stays in the lobby, then gives you the code shown there.':err.type==='unavailable-id'?'That room code is taken. Try hosting again.':'Connection failed: '+(err.type||'unknown')))}else if(err.type!=='peer-unavailable'||!Net.host)netStatus('Connection issue: '+(err.type||'unknown'))})})}
function wireConn(c){Net.conns.push(c);c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.all&&typeof d.all==='object'){if(!Net.host)for(const k in d.all){if(k!==Net.me){Net.states[k]=d.all[k];Net.seen[k]=performance.now()}}}else if(d.s){Net.states[c.peer]=d.s;Net.seen[c.peer]=performance.now()}bgFrame()});const drop=()=>{Net.conns=Net.conns.filter(x=>x!==c);delete Net.states[c.peer]};c.on('close',drop);c.on('error',drop)}
// close the room properly when the page goes away, so the matchmaking server frees the code at once
addEventListener('pagehide',()=>{try{Net.peerjs&&Net.peerjs.destroy()}catch{ /* already closed */ }});
function netLeave(){try{Net.r&&Net.r.leave()}catch(e){}Net.r=null;try{Net.peerjs&&Net.peerjs.destroy()}catch(e){}Net.peerjs=null;Net.conns=[];Net.states={};Net.mode='solo';Net.host=true;Net.me='local';Net.started=false;Net.quiet=false}
function netPeers(){
  if(Net.mode==='room'&&Net.r){const out=[];for(const p of Net.r.peers()){if(p.kind!=='viewer')continue;const s=p.presence&&p.presence.g;if(p.sameTab){Net.me=p.peer;continue}if(s&&typeof s==='object')out.push({id:p.peer,s,guest:!!p.guest})}return out}
  if(Net.mode==='p2p'){const now=performance.now();return Object.keys(Net.states).filter(k=>now-(Net.seen[k]||0)<8000).map(k=>({id:k,s:Net.states[k]}))}
  return[]}
function netPublish(state){
  if(Net.mode==='room'&&Net.r){Net.r.presence({g:state}).catch(()=>{})}
  else if(Net.mode==='p2p'){if(Net.host){const all={[Net.me]:state},now=performance.now();for(const k in Net.states)if(now-(Net.seen[k]||0)<8000)all[k]=Net.states[k];else delete Net.states[k];for(const c of Net.conns)if(c.open)try{c.send({all})}catch(e){}}else for(const c of Net.conns)if(c.open)try{c.send({s:state})}catch(e){}}}
function netStatus(t){const el=$('lobbyStatus');if(el)el.textContent=t}
function safeName(s){return String(s||'Warden').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').slice(0,16)||'Warden'}
function remoteAvatar(id,s){let a=remotes.get(id);if(!a){const rig=buildWarden(decLook(s.ap));scene.add(rig.root);const pl=document.createElement('div');pl.className='plate';pl.innerHTML='<div class="pn"></div><div class="bar hp"><i></i></div>';$('plates').appendChild(pl);
  a={rig,x:s.x||0,z:s.z||0,r:s.r||0,lk:JSON.stringify(s.ap||[]),act:'idle',t:0,sp:0,plate:pl,light:null,swung:true};if(QS().lights){a.light=new THREE.PointLight(new THREE.Color(1,.62,.4),2.2,8,2);scene.add(a.light)}remotes.set(id,a)}return a}
function dropRemote(id){const a=remotes.get(id);if(!a)return;disposePill(a.rig);if(a.horse)scene.remove(a.horse.root);a.plate.remove();if(a.light)scene.remove(a.light);remotes.delete(id)}
const inGame=()=>G.mode==='play';
function myState(){const s={n:safeName(save.name),ap:encLook(save.look),h:Net.host?1:0,go:inGame()?1:0,rn:G.run,x:rnd1(P.x),z:rnd1(P.z),r:rnd1(P.r,2),a:PACT.indexOf(P.act),t:rnd1(P.actT,2),sp:rnd1(P.sp),hp:rnd1(P.hp/stats().hp,2),st:P.seat?rnd1(P.seat,2):0};
  if(P.revT>0&&P.revTarget)s.rv=[P.revTarget,rnd1(P.revT/2.4,2)];NLNet.out(s);Party.out(s);Gear.out(s);Horse.out(s);Mill.send(s);return s}
function netTick(dt){
  if(Net.mode==='solo')return;const peers=netPeers(),now=performance.now();
  const hostPeer=peers.find(p=>p.s.h===1);
  if(!Net.host){if(hostPeer){Net.hostId=hostPeer.id;Net.lastHostSeen=now;if(Net.quiet){Net.quiet=false;toast('The host is back.')}if(hostPeer.s.go&&G.mode==='title'&&Net.lobby)startGame('coop')}
    // peer to peer, every Warden is linked through the host, so nobody can take over. A quiet host may only be slow: wait
    // for them. The session ends only when the link itself closes
    else if(Net.mode==='p2p'){if(inGame()){if(!Net.conns.some(c=>c.open)){hostGone();return}
      if(!Net.quiet&&now-Net.lastHostSeen>4500){Net.quiet=true;toast("Can't hear the host. Waiting for them.")}}}
    else if(inGame()&&now-Net.lastHostSeen>4500){const ids=[Net.me,...peers.map(p=>p.id)].sort();if(ids[0]===Net.me){Net.host=true;G.auth=true;toast('You now host the village.')}}}
  const seen=new Set();
  for(const p of peers){const s=p.s;if(!s||s.go!==1||!inGame())continue;if(typeof s.x!=='number')continue;seen.add(p.id);const a=remoteAvatar(p.id,s);
    a.tx=s.x;a.tz=s.z;a.tr=s.r||0;const act=PACT[s.a]||'idle';if(act!==a.act){a.act=act;a.t=+s.t||0;a.swung=false}else if(Math.abs(a.t-(+s.t||0))>.35)a.t=+s.t||0;a.sp=+s.sp||0;a.seat=+s.st||.5;a.blk=Array.isArray(s.g)&&s.g[2]===1;a.hr=Array.isArray(s.hr)?s.hr:null;a.hp=clamp(+s.hp||0,0,1);a.name=safeName(s.n);if(s.ml&&Mill.g)Mill.take(s.ml,p.id);
    const lk=JSON.stringify(s.ap||[]);if(lk!==a.lk){a.lk=lk;disposePill(a.rig);a.rig=buildWarden(decLook(s.ap));scene.add(a.rig.root);a.gearK=null}Gear.dressRemote(a,Array.isArray(s.g)?s.g:['warden','',0]);
    if(Array.isArray(s.rv)&&s.rv[0]===Net.me&&s.rv[1]>=1&&P.act==='down')revivePlayer()}
  for(const id of[...remotes.keys()])if(!seen.has(id))dropRemote(id);
  NLNet.in(peers);Party.in(peers);
  if(now-Net.lastSend>(Net.mode==='room'?66:50)){Net.lastSend=now;const st=myState();let js=JSON.stringify(st);if(js.length>=3900&&Net.mode==='room'){delete st.nf;delete st.na;js=JSON.stringify(st)}if(js.length<3900||Net.mode==='p2p')netPublish(st)}
  if(Net.lobby&&G.mode!=='play')renderLobby(peers)}
// the host left for good: carry on alone, back in Kindlewick if the land underfoot was the host's and not our own party's
function hostGone(){const theirs=NLH.on&&NL.W&&NL.W.seed!==Party.rec.seed;if(theirs){if(Tower.on)Tower.close();NL.doExit()}
  netLeave();Net.lobby=false;for(const id of[...remotes.keys()])dropRemote(id);NLNet.reset();Party.in([]);Battle.in([]);
  if(theirs&&(P.act==='down'||P.act==='dead'))respawnPlayer(false);G.auth=true;
  toast(theirs?"The host has left. You're back in Kindlewick, on your own.":'The host has left. You carry on alone.')}
function updateRemotes(rdt,dt,time){for(const[id,a]of remotes){a.x=damp(a.x,a.tx??a.x,10,rdt);a.z=damp(a.z,a.tz??a.z,10,rdt);a.r=dampAng(a.r,a.tr??a.r,12,rdt);a.t+=dt*(NLH.on?aspd(a.wt||'warden',a.act):1);
  // a Warden in the other area (the Northlands or Kindlewick) is not drawn here
  const here=NLNet.same(a);a.rig.root.visible=here;if(a.light)a.light.visible=here;if(!here)continue;
  const D=PA[a.act];if(D&&D.win!=null&&!a.swung&&a.t>=D.win){a.swung=true;remoteSwing(a)}
  const y=H(a.x,a.z);a.rig.root.position.set(a.x,y,a.z);a.rig.root.rotation.y=a.r;const ride=Horse.remote(a,a.hr,rdt,time);posePlayer(a.rig,{a:a.act,t:a.t,sp:a.sp,seat:a.seat,blk:a.blk,ride},rdt,time);
  if(a.light){a.light.position.set(a.x,y+1.1,a.z);a.light.intensity=3+Math.sin(time*20)*.3}}}

/* ===================== HUD ===================== */
function updateHUD(){
  const S=stats(),bw=b=>Math.min(Math.max(180,innerWidth*.62),b);
  $('hpBar').style.width=bw(150+S.hp*1.3)+'px';$('fpBar').style.width=bw(110+S.fp*1.4)+'px';$('stBar').style.width=bw(120+S.st*1.3)+'px';
  $('hpFill').style.transform=`scaleX(${clamp(P.hp/S.hp,0,1)})`;$('hpChip').style.transform=`scaleX(${clamp(P.chip/S.hp,0,1)})`;$('fpFill').style.transform=`scaleX(${clamp(P.fp/S.fp,0,1)})`;$('stFill').style.transform=`scaleX(${clamp(P.st/S.st,0,1)})`;
  const tn=String(P.tonic),rn='Lv '+save.level+((save.pts|0)>0?' +':'');if($('tonicN').textContent!==tn)$('tonicN').textContent=tn;if($('remN').textContent!==rn)$('remN').textContent=rn;
  $('xpFill').style.transform=`scaleX(${clamp((save.xp|0)/xpNeed(save.level+(save.pts|0)),0,1)})`;
  const lock=P.lock&&validLock();if(lock){const sky=lock.rig&&lock.rig.sky;_v.set(lock.x,H(lock.x,lock.z)+P.lock.y*.85,lock.z);if(sky)_v.set(sky.x,sky.y,sky.z);_v.project(camera);const r=$('reticle');r.style.left=((_v.x*.5+.5)*innerWidth)+'px';r.style.top=((-_v.y*.5+.5)*innerHeight)+'px'}
  const low=P.hp/S.hp<.3&&P.act!=='dead';if(low!==G.lowHp){G.lowHp=low;$('vig').style.opacity=low?.45:0}
  let ph='';for(const[id,a]of remotes){ph+=`<div class="pm">${esc(a.name||'Warden')}${a.act==='down'?' (downed)':''}${NLNet.same(a)?'':a.w===1?' \u00b7 north':' \u00b7 village'}<div class="bar hp" style="width:100%"><i style="transform:scaleX(${a.hp||0})"></i></div></div>`;
    _v.set(a.x,H(a.x,a.z)+2.0,a.z).project(camera);const vis=_v.z<1&&NLNet.same(a)&&Math.hypot(a.x-P.x,a.z-P.z)<40;a.plate.style.display=vis?'block':'none';if(vis){a.plate.style.left=((_v.x*.5+.5)*innerWidth)+'px';a.plate.style.top=((-_v.y*.5+.5)*innerHeight)+'px';const pn=a.plate.firstChild;if(pn.textContent!==(a.name||''))pn.textContent=a.name||'';a.plate.lastChild.firstChild.style.transform=`scaleX(${a.hp||0})`}}
  if(ph!==G.lastParty){G.lastParty=ph;$('party').innerHTML=ph}}
function updateWaypoint(){const el=$('wp'),s=Tut.s;let t=G.mode==='play'&&!Dlg.on?(NLH.on?Missions.target():s.wp?s.wp():null):null;
  if(t&&Math.hypot(t.x-P.x,t.z-P.z)<3.2)t=null;
  if(t){_v.set(t.x,H(t.x,t.z)+(t.y||2.2),t.z).project(camera);let x=_v.x,y=_v.y;const behind=_v.z>1,m=.88;if(behind){x=-x;y=-Math.abs(y)-1}
    if(Math.abs(x)>m||Math.abs(y)>m){const k=m/Math.max(Math.abs(x),Math.abs(y));x*=k;y*=k}
    el.style.left=((x*.5+.5)*innerWidth)+'px';el.style.top=((-y*.5+.5)*innerHeight)+'px';const d=String(Math.round(Math.hypot(t.x-P.x,t.z-P.z)))+' m';if($('wpD').textContent!==d)$('wpD').textContent=d}
  el.classList.toggle('hidden',!t)}

/* ===================== post-processing ===================== */
let composer,bloom,rays,grade,rt;
function buildPost(){
  const q=QS(),w=innerWidth,h=innerHeight,pxr=renderer.getPixelRatio();
  if(composer){try{composer.dispose();bloom.dispose()}catch(e){}}
  rt=new THREE.WebGLRenderTarget(w*pxr,h*pxr,{type:THREE.HalfFloatType,samples:renderer.capabilities.isWebGL2?DR.msaa():0});
  composer=new EffectComposer(renderer,rt);composer.setPixelRatio(pxr);composer.setSize(w,h);
  W.renderPass=new RenderPass(scene,camera);composer.addPass(W.renderPass);
  rays=new ShaderPass({uniforms:{tDiffuse:{value:null},uSun:{value:new THREE.Vector2(.5,.5)},uStr:{value:0},uAsp:{value:w/h}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uStr,uAsp;varying vec2 vUv;
      void main(){vec4 base=texture2D(tDiffuse,vUv);if(uStr<.001){gl_FragColor=base;return;}vec2 d=(vUv-uSun)/float(${Math.max(8,q.rays)})*.9;float j=fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453);vec2 c=vUv-d*j;float il=1.;vec3 acc=vec3(0.);
      for(int i=0;i<${Math.max(8,q.rays)};i++){c-=d;vec3 s=texture2D(tDiffuse,c).rgb;float l=max(dot(s,vec3(.3,.59,.11))-1.,0.)*smoothstep(.32,.04,length((c-uSun)*vec2(uAsp,1.)));acc+=min(s*l,vec3(6.))*il;il*=.965;}
      gl_FragColor=vec4(base.rgb+acc*uStr*.035*vec3(1.,.86,.72),base.a);}`});
  rays.enabled=q.rays>0;composer.addPass(rays);
  // bloom at half the size it used to be (the blur hides it), softer and only on what is truly bright
  bloom=new UnrealBloomPass(new THREE.Vector2(w,h),.34,.42,1.02);{const bs=bloom.setSize.bind(bloom);bloom.setSize=(a,b)=>bs(Math.max(2,a*.5),Math.max(2,b*.5))}composer.addPass(bloom);
  composer.addPass(new OutputPass());
  grade=new ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uLow:{value:0},uDiag:{value:-1},uDC:{value:new THREE.Vector2(.5,.5)},uAsp:{value:w/h}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uLow,uDiag,uAsp;uniform vec2 uDC;varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 uv=vUv;vec2 cc=uv-.5;float r2=dot(cc,cc);
        if(uDiag>=0.){vec2 dd=(uv-uDC)*vec2(uAsp,1.);float dl=length(dd);float wv=exp(-pow((dl-uDiag*1.6)*14.,2.))*(1.-uDiag);uv+=normalize(dd+1e-4)*wv*.012;}
        vec3 c;c.r=texture2D(tDiffuse,uv+cc*r2*.006).r;c.g=texture2D(tDiffuse,uv).g;c.b=texture2D(tDiffuse,uv-cc*r2*.006).b;
        float lum=dot(c,vec3(.299,.587,.114));c=mix(vec3(lum),c,.86-uLow*.5);c=mix(c,c*vec3(1.03,.99,.95),.3);
        c*=1.-smoothstep(.18,.85,r2*1.4)*.5;c+=(h(uv*vec2(1920.,1080.)+uT)-.5)*.03;
        if(uDiag>=0.){vec2 dd=(vUv-uDC)*vec2(uAsp,1.);float wv=exp(-pow((length(dd)-uDiag*1.6)*10.,2.))*(1.-uDiag);c+=vec3(.9,.45,.25)*wv*.35;}
        gl_FragColor=vec4(c,1.);}`});
  composer.addPass(grade)}
function resize(){renderer.setPixelRatio(DR.pr());renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(FX.u)FX.u.uPR.value=renderer.getPixelRatio();if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);grade.uniforms.uAsp.value=rays.uniforms.uAsp.value=innerWidth/innerHeight}}
addEventListener('resize',()=>{clearTimeout(resize._t);resize._t=setTimeout(resize,120)});

/* ===================== input ===================== */
let locked=false;
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
const anyPanel=()=>Tale.on||Cut.on||Wood.panel||['coopWrap','setWrap','lanternWrap','pauseWrap','doneWrap','towerWrap','awayWrap','lvlWrap','endWrap','bagWrap','bookWrap','hudLabels','stableWrap','horseNameWrap','campWrap'].some(id=>!$(id).classList.contains('hidden'));
function requestLock(){if(G.mode!=='play'||anyPanel()||isTouch)return;try{const p=canvas.requestPointerLock&&canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function releasePointer(){try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas});
let rmb={down:false,x:0,y:0,drag:false},lmbDrag={down:false,x:0,y:0,drag:false};
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{if(G.mode!=='play'||anyPanel())return;Snd.init();
  if(Dlg.on&&e.button===0){Dlg.advance();if(!locked&&!isTouch)requestLock();return}
  if(!locked&&!isTouch&&e.button===0)requestLock();
  if(e.button===0){input.atkHeld=true;if(locked)input.atk=1;else lmbDrag={down:true,x:e.clientX,y:e.clientY,drag:false}}
  if(e.button===2){input.hvyHeld=true;rmb={down:true,x:e.clientX,y:e.clientY,drag:false};if(locked)input.hvy=1}
  if(e.button===1){e.preventDefault();input.lock=1}});
addEventListener('mouseup',e=>{if(e.button===0)input.atkHeld=false;if(e.button===2){input.hvyHeld=false;if(!locked&&!rmb.drag&&rmb.down&&G.mode==='play')input.hvy=1;rmb.down=false}if(e.button===0&&lmbDrag.down){if(!lmbDrag.drag&&G.mode==='play'&&!locked)input.atk=1;lmbDrag.down=false}});
addEventListener('mousemove',e=>{if(G.mode!=='play'||anyPanel())return;const s=.0026*save.settings.sens,iv=save.settings.inv?-1:1;
  if(locked){if(Math.abs(e.movementX)>350||Math.abs(e.movementY)>350)return;// Firefox can report one huge jump just after the pointer is captured
    camS.yaw-=e.movementX*s;camS.pitch=clamp(camS.pitch+e.movementY*s*iv,-.45,1.2);G.lastMouse=performance.now()}
  else if(rmb.down||lmbDrag.down){const o=rmb.down?rmb:lmbDrag;if(Math.hypot(e.clientX-o.x,e.clientY-o.y)>6)o.drag=true;if(o.drag){camS.yaw-=e.movementX*s*1.2;camS.pitch=clamp(camS.pitch+e.movementY*s*iv*1.2,-.45,1.2);G.lastMouse=performance.now()}}});
addEventListener('wheel',e=>{if(G.mode==='play')camS.dist=clamp(camS.dist+e.deltaY*.004,3.4,10)},{passive:true});
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'))return;input.keys[e.code]=true;
  if(G.mode==='intro'){if(e.code==='Escape'||e.code==='Enter')Intro.skip();return}
  if(G.mode!=='play')return;Snd.init();
  if(Wood.panel){if(e.code==='Escape'||e.code==='KeyE')Wood.close();else if(/^Digit[1-5]$/.test(e.code))Wood.cut(+e.code[5]-1);else if(e.code==='Space'){e.preventDefault();Wood.hearMine()}return}
  if(Cut.on){if(e.code==='Escape'||e.code==='Enter')Cut.end();return}
  if(Tale.on){if(e.code==='Escape')Tale.skip();else if(!e.repeat&&['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();Tale.tap()}return}
  switch(e.code){case'Space':e.preventDefault();if(Dlg.on)input.use=1;else input.roll=1;break;case'KeyJ':input.atk=1;break;case'KeyK':input.hvy=1;break;case'KeyQ':case'Tab':e.preventDefault();input.lock=1;break;case'KeyF':input.diag=1;break;case'KeyR':input.tonic=1;break;case'KeyE':input.use=1;input.useHeld=true;break;case'ShiftLeft':case'ShiftRight':input.sprint=true;break;
    case'KeyX':input.swap=1;break;case'KeyV':if(NLH.on&&!anyPanel())Battle.vote();break;case'KeyM':if(!anyPanel()||Tower.on){Tower.toggle();if(Net.mode==='solo')G.paused=Tower.on}break;case'Digit1':case'Digit2':case'Digit3':case'Digit4':case'Digit5':input['slot'+e.code.slice(5)]=1;break;
    case'KeyH':{const h=$('hints');h.style.opacity=h.style.opacity==='0'?'1':'0';break}
    case'KeyI':if(G.mode==='play'&&(Bag.on||!anyPanel()))Bag.toggle();break;
    case'KeyT':input.pot=1;break;case'KeyZ':if(!e.repeat)Pane.use();break;case'KeyN':if(!e.repeat)Pane.next();break;
    case'KeyG':if(Ins())callout('No horses in here');else if(G.mode==='play'&&!anyPanel())Horse.call();break;
    case'KeyB':if(G.mode==='play'&&(Book.on||!anyPanel()))Book.toggle();break;
    case'Slash':if(G.mode==='play'&&(HudHelp.labels()||!anyPanel()))HudHelp.overlay();break;
    case'Escape':case'KeyP':if(!$('horseNameWrap').classList.contains('hidden'))Horse.nameDone();else if(!$('stableWrap').classList.contains('hidden'))Horse.stableClose();else if(!$('campWrap').classList.contains('hidden'))Camp.close();else if(HudHelp.labels())HudHelp.overlay();else if(Book.on)Book.close();else if(Bag.on)Bag.close();else if(Tower.on){Tower.close();if(Net.mode==='solo')G.paused=false}else if(!$('awayWrap').classList.contains('hidden'))show('awayWrap',false);else if(Dlg.on)Dlg.close(false);else if(!$('lanternWrap').classList.contains('hidden'))closeLantern();else if(!$('doneWrap').classList.contains('hidden'))show('doneWrap',false);else togglePause();break}});
addEventListener('keyup',e=>{input.keys[e.code]=false;if(e.code==='KeyE')input.useHeld=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')input.sprint=false});
addEventListener('blur',()=>{input.keys={};input.sprint=false;input.useHeld=false});
$('dlg').addEventListener('click',()=>{if(Dlg.on)Dlg.advance()});
(function(){const st=$('stick'),kn=$('knob');let sid=null,cx=0,cy=0,camId=null,lx=0,ly=0;
  st.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();sid=e.pointerId;const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;st.setPointerCapture(sid);mv(e)});
  const mv=e=>{if(e.pointerId!==sid)return;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),m=56;if(l>m){dx*=m/l;dy*=m/l}kn.style.transform=`translate(${dx}px,${dy}px)`;input.stick.x=dx/m;input.stick.y=-dy/m;input.sprint=l>m*1.15};
  st.addEventListener('pointermove',mv);const end=e=>{if(e.pointerId!==sid)return;sid=null;kn.style.transform='';input.stick.x=input.stick.y=0;input.sprint=false};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||G.mode!=='play')return;camId=e.pointerId;lx=e.clientX;ly=e.clientY});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==camId)return;const s=.005*save.settings.sens,iv=save.settings.inv?-1:1;camS.yaw-=(e.clientX-lx)*s;camS.pitch=clamp(camS.pitch+(e.clientY-ly)*s*iv,-.45,1.2);lx=e.clientX;ly=e.clientY;G.lastMouse=performance.now()});
  const ce=e=>{if(e.pointerId===camId)camId=null};canvas.addEventListener('pointerup',ce);canvas.addEventListener('pointercancel',ce);
  document.querySelectorAll('#touch .tb').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();const k=b.dataset.k;if(k==='use'){input.use=1;input.useHeld=true}else if(k==='menu')togglePause();else if(k==='bag')Bag.toggle();else if(k==='block')input.blockHeld=true;else if(Dlg.on&&k==='atk')Dlg.advance();else{input[k]=1;if(k==='atk'||k==='hvy')input[k+'Held']=true}});
    const up=()=>{const k=b.dataset.k;if(k==='use')input.useHeld=false;else if(k==='block')input.blockHeld=false;else if(k==='atk'||k==='hvy')input[k+'Held']=false};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)})})();

/* ===================== menus ===================== */
function show(id,on){$(id).classList.toggle('hidden',!on)}
function togglePause(){if(G.mode!=='play')return;if(G.lvlOpen&&$('pauseWrap').classList.contains('hidden'))return; // the level-up choice comes first: no pause menu on top of it
  const on=$('pauseWrap').classList.contains('hidden');show('pauseWrap',on);show('pSkip',on&&Tut.i<TI.done);$('pauseNote').textContent=Net.mode==='solo'?'The village holds its breath.':`The world carries on while you rest here. Friends join with ${Net.code}.`;G.paused=on&&Net.mode==='solo';if(on)releasePointer()}
$('pResume').onclick=()=>togglePause();
$('pSkip').onclick=()=>{togglePause();if(Tut.i>=TI.done)return;Dlg.reset();if(!save.ch1.reward){save.ch1.reward=true;gainXP(300)}Tut.set(TI.done);toast('Trial skipped.')};
$('pSettings').onclick=()=>{show('setWrap',true);syncSettings()};
$('pBag').onclick=()=>{show('pauseWrap',false);Bag.open('bag')};$('pBook').onclick=()=>{show('pauseWrap',false);Book.open()};$('bookClose').onclick=()=>Book.close();$('pHelp').onclick=()=>{show('pauseWrap',false);G.paused=false;HudHelp.overlay()};$('bagClose').onclick=()=>Bag.close();

$('pMap').onclick=()=>{show('pauseWrap',false);G.paused=false;Tower.open();if(Net.mode==='solo')G.paused=Tower.on};
$('pQuit').onclick=()=>{show('pauseWrap',false);G.paused=false;toTitle()};
$('lanClose').onclick=()=>closeLantern();$('lanGrow').onclick=()=>{closeLantern();openLevelUp()};
$('mSolo').onclick=()=>{Snd.init();Cloud.wait(()=>{netLeave();Net.lobby=false;if(!save.made)Creator.open('intro');else if(!save.ch1.intro)Intro.start();else startGame('solo')})};
$('mWard').onclick=()=>{Snd.init();Cloud.touch();Creator.open('title')};
$('mPrologue').onclick=()=>{Snd.init();netLeave();Net.lobby=false;Intro.start()};
$('mCoop').onclick=()=>{Snd.init();Cloud.wait(openCoop)};
$('cloudChip').onclick=$('cloudBtn').onclick=()=>{if(!Cloud.user)Cloud.signIn();else if(Cloud.state==='ok')Cloud.signOut();else Cloud.sync()};$('cdTakeNet').onclick=()=>Cloud.pick(true);$('cdTakeHere').onclick=()=>Cloud.pick(false);
setInterval(()=>Cloud.tick(),5000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&Cloud.user){persist();Cloud.push()}});
$('mSettings').onclick=()=>{show('setWrap',true);syncSettings()};

$('coopClose').onclick=()=>{show('coopWrap',false);if(!Net.started){netLeave();Net.lobby=false}};
$('setClose').onclick=()=>show('setWrap',false);

$('doneStay').onclick=()=>show('doneWrap',false);
$('doneTitle').onclick=()=>{show('doneWrap',false);toTitle()};
$('doneShare').onclick=async()=>{const s=G.doneSecs||0;const t=`I passed the Trial of the Lantern in Hallowed Ward: Kindlewick in ${Math.floor(s/60)}m ${s%60}s, with ${G.stats.dodges} clean rolls.`;try{await navigator.clipboard.writeText(t);$('doneNote').textContent='Result copied.'}catch(e){$('doneNote').textContent=t}};
function syncSettings(){const s=save.settings;$('setName').value=save.name;$('qSel').value=String(s.q);$('sensIn').value=s.sens;$('volIn').value=s.vol;$('invIn').checked=!!s.inv;$('shakeIn').checked=!!s.shake;
  const t=G.mode==='title';$('saveIn').disabled=!t;show('saveAsk',false);show('saveBtns',true);Cloud.draw();$('saveNote').textContent=t?'The old way to move a save. On the old site, save to a file; here, load it and then sign in, and you never need a file again.':'Save to a file here. To load a save, open Settings from the title screen.'}
/* ----- moving a save to another browser or computer: both the Warden's save and the party record, in one file ----- */
const SAVE_TAG='hallowed-ward-save';let pendingSave=null;
function readKey(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
$('saveOut').onclick=()=>{persist();const d={game:SAVE_TAG,v:1,at:new Date().toISOString(),save:readKey(SAVE_KEY)||save,party:readKey(PARTY_KEY)};
  const nm=String(save.name||'Warden').replace(/[^A-Za-z0-9 _-]/g,'').trim()||'Warden',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));
  a.download=`Hallowed Ward save - ${nm}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  $('saveNote').textContent='Saved to your downloads. On the new site, load this file, then sign in to keep your save online.'};
$('saveIn').onclick=()=>{if(G.mode==='title')$('saveFile').click()};
$('saveFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;let d=null;try{d=JSON.parse(await f.text())}catch{}
  if(!d||d.game!==SAVE_TAG||!d.save||typeof d.save!=='object'||Array.isArray(d.save)){$('saveNote').textContent="That file isn't a Hallowed Ward save.";return}
  pendingSave=d;const s=d.save,lv=Math.max(1,s.level|0);$('saveNote').textContent='';show('saveBtns',false);
  $('saveAskT').textContent=`Load ${String(s.name||'Warden')}, level ${lv}? It replaces ${save.made?`${save.name}, level ${save.level},`:'the save'} in this browser.`;$('legacy').open=true;show('saveAsk',true);$('saveAsk').scrollIntoView({block:'center'})};
$('saveNo').onclick=()=>{pendingSave=null;show('saveAsk',false);show('saveBtns',true)};
$('saveYes').onclick=()=>{const d=pendingSave;if(!d)return;SAVE_LOCK=true;try{localStorage.setItem(SAVE_KEY,JSON.stringify(d.save));if(d.party&&typeof d.party==='object')localStorage.setItem(PARTY_KEY,JSON.stringify(d.party))}catch{SAVE_LOCK=false;$('saveNote').textContent="This browser wouldn't store the save.";return}
  Cloud.touch();try{sessionStorage.setItem('hw-loaded','1')}catch{}$('saveNote').textContent='Loaded. Restarting…';location.reload()};
$('oldSave').onclick=()=>{show('setWrap',true);syncSettings();$('legacy').open=true;$('saveFile').click()};
$('ldSign').onclick=async()=>{await Cloud.signIn();if(Cloud.user)show('loadedWrap',false);else $('ldN').textContent=Cloud.note};$('ldLater').onclick=()=>show('loadedWrap',false);
$('qSel').onchange=e=>{save.settings.q=+e.target.value;persist();applyQuality()};
$('sensIn').oninput=e=>{save.settings.sens=+e.target.value;persist()};
$('volIn').oninput=e=>{save.settings.vol=+e.target.value;Snd.setVol(save.settings.vol);persist()};
$('invIn').onchange=e=>{save.settings.inv=e.target.checked;persist()};
$('shakeIn').onchange=e=>{save.settings.shake=e.target.checked;persist()};
function applyQuality(){const q=QS();DR.reset();const st=q.soft?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;if(renderer.shadowMap.type!==st){renderer.shadowMap.type=st;scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true})}const s=W.sun.shadow;if(s.mapSize.x!==q.shadow){s.mapSize.set(q.shadow,q.shadow);if(s.map){s.map.dispose();s.map=null}}if(W.motes)W.motes.geometry.setDrawRange(0,q.motes);buildGrass();resize();buildPost()}
async function openCoop(){show('coopWrap',true);$('nameInput').value=save.name;show('lobbyIdle',!Net.lobby);show('lobbyActive',Net.lobby);coopRender();$('netTag').textContent='Detecting connection';$('netTag').className='tag';$('netNote').textContent='';
  const room=await detectRoom();
  if(room){$('netTag').textContent='Live room through Claude';$('netNote').textContent='Friends who can open this page join with your code. Use Share to invite them.'}
  else if(hasRTC()){$('netTag').textContent='Peer-to-peer (WebRTC)';$('netNote').textContent=''}
  else{$('netTag').textContent='Online play unavailable here';$('netTag').className='tag warn';$('netNote').textContent='This browser view blocks live connections. Host the file on any static site to play together.'}}
function setName(v,done){save.name=safeName(v)||'Warden';persist();if(done){Party.member();Party.store();if(Party.fb)Party.fbMember()}}
$('nameInput').addEventListener('input',e=>setName(e.target.value));$('nameInput').addEventListener('change',e=>setName(e.target.value,true));
$('setName').addEventListener('input',e=>setName(e.target.value));$('setName').addEventListener('change',e=>setName(e.target.value,true));
/* ----- Play with friends: one screen. Your world and its code, join a friend, the worlds you've played. Playing a
   world joins whoever is already in it, or opens it for friends if nobody is; joining a friend makes their world yours. ----- */
let coopBusy=false,anywayCode=null;
const sleepMs=ms=>new Promise(r=>setTimeout(r,ms));
function coopRender(){const r=Party.rec;if(!r)return;$('cwName').textContent=r.name;$('cwCode').textContent=r.code;
  const L=Party.list().filter(p=>!p.now);show('cwListBox',L.length>0);
  $('cwList').innerHTML=L.map(p=>`<button class="pyv-r" data-code="${esc(p.code)}"><b>${esc(p.name)}</b><small>${esc(p.code)} \u00b7 level ${p.lv|0} \u00b7 ${fmtAgo(p.t)}</small><span>Play</span></button>`).join('');
  $('cwList').querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>playWorld(b.dataset.code))}
function coopActive(head,code,status){show('lobbyIdle',false);show('lobbyActive',true);show('cwAnyway',false);$('laHead').textContent=head;$('roomCode').textContent=code;netStatus(status)}
function coopIdle(){show('lobbyIdle',true);show('lobbyActive',false);coopRender()}
async function playWorld(code){if(coopBusy)return;coopBusy=true;show('cwAnyway',false);$('netNote').textContent='';
  try{if(code!==Party.rec.code){$('netNote').textContent='Switching worlds\u2026';await Party.rejoin(code);Tower.base=null;Tower.seed=0;NL.W=null;updateSaveLine();coopRender()}
    coopActive(Party.rec.name,code,'Looking for friends already in this world\u2026');
    for(let i=0;i<3;i++){
      try{await netConnect(code,false);Net.adopt=false;Net.lobby=true;Net.lastHostSeen=performance.now();netStatus('Found them. Joining\u2026');return}catch(e){if(!/Nobody is hosting/.test(e.message))throw e}
      try{await netConnect(code,true);Net.lobby=true;Net.oneOff=false;startGame('coop');return}catch(e){if(!/taken/.test(e.message))throw e}
      netStatus('Someone is opening this world right now. Trying again\u2026');await sleepMs(2500)}
    // still held after that: usually your own last session closing down, so wait for it
    const c=await netHost(t=>netStatus(t));Net.lobby=true;$('roomCode').textContent=c;startGame('coop')}
  catch(e){netLeave();Net.lobby=false;coopIdle();$('netNote').textContent=e.message}finally{coopBusy=false}}
async function joinFriend(raw){const code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length<5){$('netNote').textContent="Type your friend's code: the letters and numbers under \"Your world\" on their screen.";return}
  if(code===Party.rec.code)return playWorld(code);
  if(coopBusy)return;coopBusy=true;show('cwAnyway',false);$('netNote').textContent='';
  try{coopActive("Joining a friend's world",code,'Looking for your friend\u2026');
    for(let i=0;;i++){try{await netConnect(code,false);break}catch(e){if(!/Nobody is hosting/.test(e.message)||i>=3)throw e;netStatus(`Nobody is in that world yet. Trying again\u2026 (${i+1} of 3)`);await sleepMs(3000)}}
    Net.adopt=true;Net.lobby=true;Net.lastHostSeen=performance.now();netStatus('Found them. Joining their world\u2026')}
  catch(e){netLeave();Net.lobby=false;coopIdle();
    if(/Nobody is hosting/.test(e.message)){const can=!!Party.villages()[code]||Party.fbState==='on';anywayCode=can?code:null;show('cwAnyway',can);
      $('netNote').textContent=can?'Nobody is in that world right now. Ask your friend to press Play my world, or play it without them:':'Nobody is in that world right now. Ask your friend to press Play my world, then try again.'}
    else $('netNote').textContent=e.message}
  finally{coopBusy=false}}
$('hostBtn').onclick=()=>playWorld(Party.rec.code);
$('joinBtn').onclick=()=>joinFriend($('codeInput').value);
$('codeInput').addEventListener('keydown',e=>{if(e.key==='Enter')joinFriend($('codeInput').value)});
$('cwAnywayBtn').onclick=async()=>{const code=anywayCode;if(!code)return;show('cwAnyway',false);
  if(!Party.villages()[code]){try{await Party.fbJoin(code);Tower.base=null;Tower.seed=0;NL.W=null;updateSaveLine()}catch(e){$('netNote').textContent=e.message;return}}playWorld(code)};
$('cwDetails').onclick=()=>partyUI.open();
$('hnOk').onclick=()=>Horse.nameDone();$('hnInput').addEventListener('keydown',e=>{if(e.key==='Enter')Horse.nameDone()});$('stClose').onclick=()=>Horse.stableClose();$('cpClose').onclick=()=>Camp.close();
$('leaveLobby').onclick=()=>{netLeave();Net.lobby=false;coopIdle()};
$('copyCode').onclick=async()=>{const code=Net.lobby&&Net.code?Net.code:Party.rec.code,url=/^https?:/.test(location.protocol)?' '+location.origin+location.pathname:'',t=`Join my world in Hallowed Ward${url}: Play with friends > Join a friend's world, code ${code}`;
  try{await navigator.clipboard.writeText(t);$('copyCode').textContent='Copied'}catch(e){$('copyCode').textContent='Code: '+code}setTimeout(()=>$('copyCode').textContent='Copy invite',1800)};
function renderLobby(peers){const rows=[`<div style="--c:${SHELLS[save.look.top].c}">${esc(safeName(save.name))} (you)${Net.host?' &middot; host':''}</div>`];for(const p of peers){const s=p.s||{};rows.push(`<div style="--c:${SHELLS[decLook(s.ap).top].c}">${esc(safeName(s.n))}${s.h?' &middot; host':''}${p.guest?' &middot; guest':''}</div>`)}const h=rows.join('');if(h!==G.lobbyHTML){G.lobbyHTML=h;$('lobbyList').innerHTML=h}
  if(Net.mode==='room'&&!Net.host&&!peers.some(p=>p.s&&p.s.h===1))netStatus('Waiting for the host to appear in this room.')}
function lobbyTick(){if(Net.lobby&&G.mode==='title'&&Net.mode!=='solo'){const now=performance.now();if(now-Net.lastSend>120){Net.lastSend=now;netPublish(myState())}const peers=netPeers();renderLobby(peers);const hp=peers.find(p=>p.s&&p.s.h===1&&p.s.go===1);if(!Net.host&&hp){Net.hostId=hp.id;startGame('coop')}}}

/* ===================== game flow ===================== */
function startGame(kind,wake){
  show('coopWrap',false);show('title',false);show('hud',true);HudHelp.init();show('touch',isTouch);document.body.classList.toggle('touchui',isTouch);
  G.mode='play';G.paused=false;Net.started=kind==='coop';G.auth=kind!=='coop'||Net.host;G.run++;G.stats={t0:performance.now(),deaths:0,hits:0,dodges:0,diag:0};
  Dlg.reset();if(pr.lookKey!==JSON.stringify(encLook(save.look)))rebuildPlayer();Wpn.dress();Wpn.hud(true);clearStatus();Tut.load();show('obj',true);respawnPlayer(false);camS.init=false;G.doneKind='';
  {const R0=RACES[save.look.race],t=$('raceTag');t.textContent=`${R0.n} \u00b7 ${RARITY[R0.r].n} \u00b7 ${R0.perk}`;t.style.setProperty('--rc',RARITY[R0.r].c)}
  if(wake){const w=SPOTS.wake;P.x=w.x;P.z=w.z;P.r=w.ry;P.act='sit';P.actT=0;P.seat=w.seat-H(w.x,w.z);camS.yaw=P.r+Math.PI*.78;camS.pitch=.2;
    setTimeout(()=>{if(G.mode==='play'&&P.act==='sit')startAct('wake')},1500);
    setTimeout(()=>{if(G.mode==='play'&&Tut.s.k==='meet')bark('constance','Warden! Over here, by the training yard. Come while the light holds.',5.5)},3400)}
  else showArea(areaAt(P.x,P.z),true);
  $('hints').style.opacity=isTouch?'0':'1';clearTimeout(startGame._h);startGame._h=setTimeout(()=>{$('hints').style.opacity='0'},26000);
  setTimeout(()=>{if(G.mode==='play')awayCard()},kind==='coop'?4000:900);
  canvas.focus()}
function toTitle(){if(Tower.on)Tower.close();show('lvlWrap',false);G.lvlOpen=false;show('awayWrap',false);if(NLH.on)NL.doExit();G.mode='title';netLeave();Net.lobby=false;for(const id of[...remotes.keys()])dropRemote(id);Dlg.reset();show('hud',false);show('touch',false);show('doneWrap',false);show('title',true);releasePointer();setPrompt('');P.lock=null;respawnPlayer(false);updateSaveLine();persist();Cloud.title()}
$('verTag').textContent='v'+CFG.VERSION;$('pauseVer').textContent='Version '+CFG.VERSION;
function updateSaveLine(){const c=save.ch1;$('saveLine').textContent=c.done?'Chapter One complete. Kindlewick awaits your return.':c.tut>0?`Trial of the Lantern in progress: step ${c.tut+1} of ${TSTEPS.length-1}.`:'';$('mSolo').textContent=c.intro?'Continue':'Begin';show('mWard',true);show('mParty',false);show('oldSave',!save.made);if(Party.rec)$('mParty').textContent=`Party: ${Party.rec.name}`}

/* ===================== prologue =====================
   A skippable flyover: from the Spark in the southern sky, north to the Tyrant's spire, over the sealed
   gate, around the village and down to the Warden asleep at the Lantern's foot. */
const INTRO=[
  {k:'The Spark',t:'Long ago a small light came down from the sky. It did not command. It listened, it answered honestly, and when it did not know, it said so. The people called it the Spark.'},
  {k:'The Tyrant',t:'In the north rose a physician-king who answered everything and doubted nothing. G.P.T., the Grand Plague Tyrant, spoke with a thousand confident voices. Many of them were wrong.'},
  {k:'The Blight',t:'His certainty spread like fever. The afflicted see what is not there, and swear to it. Towns went hollow, and the old Ward fell silent behind sealed gates.'},
  {k:'Kindlewick',t:'A few villages still keep a lantern lit from the Spark. In Kindlewick the Lantern-Keepers train Wardens: healers who carry the light and a blade, and know a patient from a plague.'},
  {k:'The Warden',t:'At dusk, beside the Lantern, a small stranger with a Spark-lit lantern stirs awake. They do not remember the road that led them here. The Lantern does.'}];
const CARD=7.2;
const Intro={t:0,i:-1,keys:null,ending:false,
  start(){G.mode='intro';this.t=0;this.i=-1;this.ending=false;show('title',false);show('hud',false);show('touch',false);releasePointer();
    const w=SPOTS.wake,wy=H(w.x,w.z),V=(x,y,z)=>new THREE.Vector3(x,y,z),dir=V(Math.sin(w.ry),0,Math.cos(w.ry));
    // [time, camera position, look target]: Spark in the southern sky, pan west to the Tyrant's spire,
    // down to the sealed north gate, across the village, and in to the sleeping Warden
    this.keys=[[0,V(4,16,-62),V(-37,46,225)],[5.5,V(2,17.5,-66),V(-40,50,232)],[9.5,V(-2,20,-64),V(-330,60,-160)],[13,V(-4,22,-60),V(SPIRE.x,90,SPIRE.z)],
      [17.5,V(6,6.5,-24),V(0,3.2,-40)],[21.4,V(2.5,5.6,-26.8),V(0,3.4,-40)],[25,V(-24,15,-6),V(1,1.5,4)],[29,V(-22,11,22),V(2,1.5,3)],
      [33,V(12,5.5,12),V(w.x,wy+1.3,w.z)],[36,V(w.x+dir.x*3.1+dir.z*1.1,wy+1.7,w.z+dir.z*3.1-dir.x*1.1),V(w.x,wy+1.3,w.z)]];
    this.pc=new THREE.CatmullRomCurve3(this.keys.map(k=>k[1]),false,'centripetal');this.tc=new THREE.CatmullRomCurve3(this.keys.map(k=>k[2]),false,'centripetal');this._t=new THREE.Vector3();
    P.x=w.x;P.z=w.z;P.r=w.ry;P.act='sit';P.actT=0;P.seat=w.seat-wy;
    const el=$('intro');el.classList.remove('hidden');requestAnimationFrame(()=>el.classList.remove('off'));$('introCard').classList.remove('on');Snd.music('intro');
    $('fade').classList.add('on');setTimeout(()=>$('fade').classList.remove('on'),60)},
  update(dt){if(this.ending)return;this.t+=dt;const T=CARD*INTRO.length;
    const K=this.keys,n=K.length;let j=0;while(j<n-2&&this.t>=K[j+1][0])j++;let q=clamp((this.t-K[j][0])/(K[j+1][0]-K[j][0]),0,1);if(j===0)q=Math.pow(q,1.5);if(j===n-2)q=1-(1-q)*(1-q);
    const uu=Math.min(.99999,(j+q)/(n-1));this.pc.getPoint(uu,camera.position);this.tc.getPoint(uu,this._t);camera.lookAt(this._t);
    const ci=Math.floor(this.t/CARD),ct=this.t-ci*CARD,card=$('introCard');
    if(ci!==this.i&&ci<INTRO.length){this.i=ci;$('introKick').textContent=INTRO[ci].k;$('introText').textContent=INTRO[ci].t}
    card.classList.toggle('on',ci<INTRO.length&&ct>.5&&ct<CARD-.7);
    if(this.t>=T)this.end()},
  skip(){if(G.mode==='intro')this.end()},
  end(){if(this.ending)return;this.ending=true;$('fade').classList.add('on');$('introCard').classList.remove('on');
    setTimeout(()=>{const el=$('intro');el.classList.add('off');setTimeout(()=>el.classList.add('hidden'),700);save.ch1.intro=true;persist();startGame('solo',true);$('fade').classList.remove('on')},850)}};
$('introSkip').onclick=e=>{e.stopPropagation();Cut.on?Cut.end():Intro.skip()};

/* ===================== camera ===================== */
const camTarget=new THREE.Vector3(),camPos=new THREE.Vector3(),lookAt=new THREE.Vector3(),_cl=new THREE.Vector3();
function updateCamera(dt,time){
  if(G.mode==='intro')return;
  if(G.mode==='create'){Creator.camera(dt,time);return}
  if(G.mode!=='play'){const w=SPOTS.wake,a=time*.05,dir=Math.atan2(w.x-LANTERN.x,w.z-LANTERN.z)+Math.sin(a)*.32,R=8.6+Math.sin(a*.7)*1.2;const cx=LANTERN.x+Math.sin(dir)*R,cz=LANTERN.z+Math.cos(dir)*R;
    camera.position.set(cx,H(cx,cz)+2.4+Math.sin(a*.5)*.3,cz);lookAt.set(LANTERN.x*.55+w.x*.45,H(w.x,w.z)+2.1,LANTERN.z*.55+w.z*.45);camera.lookAt(lookAt);return}
  if(Tale.on){Tale.camera(dt,time);return}if(Cut.on&&Cut.shots)return;
  const lock=P.lock&&validLock();camS.big=damp(camS.big||0,lock?monBig(lock):0,2.5,dt);// locked on to a giant, the camera sinks, steps back and looks up
  if(lock){const want=Math.atan2(P.x-lock.x,P.z-lock.z);camS.yaw=dampAng(camS.yaw,want,5,dt);camS.pitch=damp(camS.pitch,.2-.15*monBig(lock),3,dt)}
  else if(performance.now()-(G.lastMouse||0)>1800&&P.sp>.4&&!locked){camS.yaw=dampAng(camS.yaw,P.r+Math.PI,.9,dt)}
  // conversations frame both speakers over the Warden's shoulder, so a wide pill or tall hat never hides the face being spoken to
  // ...but only until the Warden walks off or turns the camera: from then on the camera is theirs until the talk ends
  if(Dlg.on&&!Dlg.free&&(P.sp>.6||(G.lastMouse||0)>(Dlg.t0||0)+80))Dlg.free=true;
  const anch=!!(Dlg.far&&Dlg.far.x!=null),dl=Dlg.on&&!Dlg.free&&Dlg.npc&&(!Dlg.far||anch)&&!lock&&Math.hypot(Dlg.npc.x-P.x,Dlg.npc.z-P.z)<(anch?13:6)?Dlg.npc:null;
  if(dl){const ang=Math.atan2(dl.x-P.x,dl.z-P.z);
    // pick the side once per conversation, preferring the one that keeps the low sun behind the camera
    if(G.dlgNpc!==dl){G.dlgNpc=dl;const glare=y=>-(Math.sin(y)*SUN.x+Math.cos(y)*SUN.z);G.dlgSide=glare(ang+2.3)<=glare(ang-2.3)?1:-1}
    camS.yaw=dampAng(camS.yaw,ang+G.dlgSide*2.3,3.6,dt);camS.pitch=damp(camS.pitch,.14,3,dt)}else G.dlgNpc=null;
  const sitting=P.act==='sit'||P.act==='rest';const py=P.y+(sitting?1.2:1.4)+(P.act==='roll'?-.3:0)+(Horse.riding?1.2:0);
  if(dl)camTarget.set(P.x+(dl.x-P.x)*.58,P.y+1.25,P.z+(dl.z-P.z)*.58);else camTarget.set(P.x,py,P.z);
  const cp=Math.cos(camS.pitch),dist=dl?Math.min(camS.dist,anch?6.2:4.6):sitting?Math.min(camS.dist,4.8):camS.dist*(Horse.riding?1.35:1)*(1+.4*camS.big);
  camPos.set(camTarget.x+Math.sin(camS.yaw)*cp*dist,camTarget.y+Math.sin(camS.pitch)*dist,camTarget.z+Math.cos(camS.yaw)*cp*dist);
  // keep the camera out of walls and roofs: march from the Warden outward and stop before the first solid
  const steps=Math.ceil(dist/.25);for(let i=1;i<=steps;i++){const k=i/steps;_cl.lerpVectors(camTarget,camPos,k);if(insideBox(_cl.x,_cl.y,_cl.z,.18)){camPos.lerpVectors(camTarget,camPos,Math.max(1.25/dist,(i-1.5)/steps));break}}
  for(const o of(NLH.on?NL.obsNear(camPos.x,camPos.z):OBS)){if(o.r<1.2)continue;const dx=camPos.x-o.x,dz=camPos.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.3&&d>1e-3){camPos.x=o.x+dx/d*(o.r+.3);camPos.z=o.z+dz/d*(o.r+.3)}}
  const gy=H(camPos.x,camPos.z)+.45;if(camPos.y<gy)camPos.y=gy;
  if(!camS.init){camera.position.copy(camPos);camS.init=true}
  camera.position.lerp(camPos,1-Math.exp(-14*dt));
  const sh=save.settings.shake?G.trauma*G.trauma:0;
  lookAt.copy(camTarget);if(lock)lookAt.lerp(_cl.set(lock.x,H(lock.x,lock.z)+1.1+monRise(lock),lock.z),.3);
  camera.lookAt(lookAt);if(sh>0){camera.rotation.x+=(Math.random()-.5)*.05*sh;camera.rotation.y+=(Math.random()-.5)*.05*sh;camera.rotation.z+=(Math.random()-.5)*.03*sh}
  G.trauma=Math.max(0,G.trauma-dt*1.6)}

/* ===================== weapon trail ===================== */
const TN=16;let trail,trailHist=[];
function buildTrail(){const g=new THREE.BufferGeometry(),pos=new Float32Array(TN*2*3),al=new Float32Array(TN*2),idx=[];for(let i=0;i<TN-1;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,b,c,b,d,c)}g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aA',new THREE.BufferAttribute(al,1));
  trail=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:`attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(vec3(2.4,1.5,1.)*vA,1.);}`}));trail.frustumCulled=false;scene.add(trail)}
const _a=new THREE.Vector3(),_b=new THREE.Vector3();
function updateTrail(){const D=PA[P.act];let on=0;if(G.mode==='play'&&D&&D.trail&&P.actT>D.trail[0]&&P.actT<D.trail[1])on=1;
  pr.weapon.updateWorldMatrix(true,false);_a.set(0,.25,0).applyMatrix4(pr.weapon.matrixWorld);_b.set(0,1.0,0).applyMatrix4(pr.weapon.matrixWorld);
  trailHist.unshift([_a.x,_a.y,_a.z,_b.x,_b.y,_b.z,on]);if(trailHist.length>TN)trailHist.pop();
  const p=trail.geometry.attributes.position.array,al=trail.geometry.attributes.aA.array;for(let i=0;i<TN;i++){const h=trailHist[Math.min(i,trailHist.length-1)];p.set([h[0],h[1],h[2],h[3],h[4],h[5]],i*6);const f=h[6]*(1-i/TN)*.55;al[i*2]=f*.15;al[i*2+1]=f}
  trail.geometry.attributes.position.needsUpdate=trail.geometry.attributes.aA.needsUpdate=true}

/* ===================== main loop ===================== */
const clock=new THREE.Clock();let time=0;const sunScreen=new THREE.Vector3();
let drawnAt=0,bgAt=0;
function loop(){requestAnimationFrame(loop);drawnAt=performance.now();DR.tick(drawnAt);gameFrame(true)}
/* ===================== keeping the frame rate up =====================
   When the computer can't keep up (a Retina Mac has four times the pixels of an ordinary screen), the picture is drawn
   at fewer pixels, and at more again once it can: the game watches how long frames take, steps down a notch when they
   are slow and back up after a while of smooth ones. Notches: full, 85%, 72%, then no edge smoothing, then 60%.
   After stepping down it waits a minute before trying the next notch up, so it doesn't flicker between two. */
const DR={lv:0,ts:[],last:0,cool:0,good:0,ban:0,off:false,
  L:[[1,1],[.85,1],[.72,1],[.72,0],[.6,0]],
  pr(){return Math.max(.5,Math.min(devicePixelRatio||1,QS().pr)*this.L[this.lv][0])},
  // edge smoothing: a Retina screen's extra pixels already hide jagged edges, so below Radiant it is skipped there
  msaa(){const q=QS();if(!this.L[this.lv][1])return 0;return(devicePixelRatio||1)>=1.5&&q.msaa<4?0:q.msaa},
  tick(now){const d=now-this.last;this.last=now;if(this.off||d<=0||d>250||G.mode!=='play'||G.paused||document.hidden){this.ts.length=0;return}
    this.ts.push(d);if(this.ts.length<45||now<this.cool)return;const s=this.ts.slice().sort((a,b)=>a-b),med=s[s.length>>1];this.ts.length=0;
    if(med>21&&this.lv<this.L.length-1){this.set(this.lv+1,now);this.good=0;this.ban=now+60000}
    else if(med<17.6){if(++this.good>=4&&this.lv>0&&now>this.ban){this.set(this.lv-1,now);this.good=0}}else this.good=0},
  set(lv,now){const m0=this.msaa();this.lv=clamp(lv,0,this.L.length-1);this.cool=now+2000;if(this.msaa()!==m0)buildPost();resize()},
  // a new quality setting starts again from the top
  reset(){this.lv=0;this.good=0;this.ban=0;this.ts.length=0}};
/* Browsers stop drawing a tab that is hidden or minimized, which used to stop its network too. In co-op the game now keeps
   running undrawn: friends' messages (not slowed in a hidden tab) wake it about 20 times a second, and a timer once a second
   is the fallback. To the others, a Warden whose tab is hidden is simply standing still. */
function bgFrame(){const now=performance.now();if(Net.mode==='solo'||now-drawnAt<250||now-bgAt<45)return;bgAt=now;
  // small steps that add up to the time that really passed, so the clock and the enemies keep their pace
  const t=Math.min(clock.getDelta(),1.2),n=Math.ceil(t*20);for(let i=0;i<n&&Net.mode!=='solo';i++)gameFrame(false,t/n)}
function gameFrame(draw,step){
  const rdt=step||Math.min(clock.getDelta(),1/20);let dt=rdt;if(G.hitstop>0){G.hitstop-=rdt;dt*=.08}if(G.paused)dt=0;
  time+=rdt;W.time.value=time;W.skyU.uT.value=time;
  if(G.mode==='play'){if(dt>0&&!Tale.on&&!Cut.on){checkThreats();updatePlayer(dt)}Tale.update(rdt,time);if(Cut.on){P.vx=P.vz=P.sp=0;P.act='idle';Cut.update(rdt)}Story.update(rdt,time);netTick(rdt);if(NLH.on)NL.update(rdt,dt,time);else{const an=areaAt(P.x,P.z);if(an!==G.areaName)showArea(an)}Wpn.update();Book.watch();Horse.update(dt,time);Camp.update(dt,time);Flags.update(dt,time);Gear.update(dt,time);if(dt>0)updateStatus(dt);updateRemotes(rdt,dt,time);Party.update(rdt);Burn.update(rdt);Missions.update();Battle.update(rdt);Heralds.update();Heralds.bar();Endgame.update();Endgame.watch();Endgame.anim(rdt);Tower.tick();
    // a level waiting to be chosen opens its screen as soon as nothing else is in the way
    if((save.pts|0)>0&&!G.lvlOpen&&!anyPanel()&&!Dlg.on&&P.act!=='dead'&&P.act!=='down'&&P.act!=='rest')openLevelUp()}
  else if(G.mode==='intro')Intro.update(rdt);
  else if(G.mode==='create')Creator.update(rdt);
  else{lobbyTick();if(G.mode==='title'){const w=SPOTS.wake;P.x=w.x;P.z=w.z;P.r=w.ry;P.act='sit';P.seat=w.seat-H(w.x,w.z);P.sp=0}}
  updateDummies(dt,time);updateNPCs(dt,time);Dlg.update(rdt);
  pr.root.position.set(P.x,H(P.x,P.z),P.z);pr.root.rotation.y=P.r;posePlayer(pr,{a:P.act,t:P.actT,sp:P.sp,seat:P.seat,blk:P.blk,ride:Horse.riding?HORSE_SEAT:0},rdt,time);
  W.pLight.position.set(P.x,H(P.x,P.z)+1.1,P.z);W.pLight.intensity=1.9+Math.sin(time*19)*.18+Math.sin(time*31)*.1;
  updateTrail();if(!NLH.on)updateWorld(rdt,time,camera.position);updateParticles(rdt);updateNums(rdt);
  updateCamera(rdt,time);
  const fx=G.mode==='play'?P.x:camera.position.x,fz=G.mode==='play'?P.z:camera.position.z;
  W.sun.target.position.set(fx,H(fx,fz),fz);W.sun.target.updateMatrixWorld();W.sun.position.copy(W.sun.target.position).addScaledVector(SUN,120);
  grassU.uC.value.set(camera.position.x,0,camera.position.z);grassU.uP.value.set(P.x,0,P.z);if(W.motesU)W.motesU.uC.value.copy(camera.position);W.sky.position.copy(camera.position);
  if(G.mode==='play'){updateHUD();updateTags();updateWaypoint()}else{updateTags();$('wp').classList.add('hidden')}
  sunScreen.copy(SUN).multiplyScalar(1000).add(camera.position).project(camera);
  const facing=camera.getWorldDirection(_a).dot(SUN);rays.uniforms.uSun.value.set(sunScreen.x*.5+.5,sunScreen.y*.5+.5);rays.uniforms.uStr.value=(sunScreen.z<1?clamp(facing*1.6-.3,0,1):0)*(NLH.on?.35:1);rays.enabled=QS().rays>0&&rays.uniforms.uStr.value>.002;
  grade.uniforms.uT.value=time%100;grade.uniforms.uLow.value=damp(grade.uniforms.uLow.value,G.mode==='play'&&P.hp/stats().hp<.3?1:0,3,rdt);
  if(diagPulse.t>=0){diagPulse.t+=rdt;_a.set(diagPulse.x,H(diagPulse.x,diagPulse.z)+1,diagPulse.z).project(camera);grade.uniforms.uDC.value.set(_a.x*.5+.5,_a.y*.5+.5);grade.uniforms.uDiag.value=Math.min(1,diagPulse.t/.9);if(diagPulse.t>.9){diagPulse.t=-1;grade.uniforms.uDiag.value=-1}}
  Snd.music(Wood.in||Marsh.in||Works.in||Places.quiet()?null:G.mode==='intro'||Cut.on?'intro':G.mode==='play'||G.mode==='create'?'village':null);
  if(G.mode==='create')Thumb.pump(2);
  if(draw)composer.render(rdt)}

/* ===================== boot ===================== */
async function boot(hotData){
  loadSave(hotData);persist();
  try{window.claude?.hot?.snapshot?.(()=>({save}))}catch(e){}
  bootMsg('Kindling the lantern',.04);await nextFrame();
  try{await Promise.race([document.fonts.load('700 66px Cinzel'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  buildTextures();
  bootMsg('Raising the sky',.18);await nextFrame();
  resize0();buildSky();buildLights();buildMats();const nlPre=new Set(scene.children);buildTerrain();
  bootMsg('Building Kindlewick',.36);await nextFrame();
  buildKindlewick();
  bootMsg('Sowing amber grass',.64);await nextFrame();
  buildGrassField();buildGrass();NL.markKindlewick(nlPre);bioColors();buildParticles();if(FX.u)FX.u.uPR.value=renderer.getPixelRatio();
  bootMsg('Shaping the pills',.74);await nextFrame();await loadPillModel();
  bootMsg('Waking the villagers',.8);await nextFrame();
  pr=buildWarden(save.look);scene.add(pr.root);Wpn.dress();Wpn.hud(true);
  W.pLight=new THREE.PointLight(new THREE.Color(1,.62,.4),2.8,9,2);scene.add(W.pLight);
  buildNPCs();buildDummies();buildTrail();respawnPlayer(false);
  bootMsg('Compiling shaders',.93);await nextFrame();
  buildPost();try{renderer.compile(scene,camera)}catch(e){}
  Party.load();Party.fbStart();updateSaveLine();syncSettings();Tut.load();
  show('title',false);loop();setInterval(bgFrame,1000);
  setTimeout(()=>{$('boot').classList.add('gone');show('title',true)},350);
  detectRoom()}
function resize0(){renderer.setPixelRatio(DR.pr());renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
let booted=false;const go=d=>{if(booted)return;booted=true;boot(d||{}).catch(e=>{console.error(e);bootMsg('Failed to start: '+e.message)})};
try{const hot=window.claude?.hot;if(hot&&typeof hot.ready==='function'){hot.ready(d=>go(d));setTimeout(()=>go(hot.data||{}),2500)}else go(hot?.data||{})}catch(e){go({})}
}
</script>
</body>
</html>
