
/* ===================== the creator =====================
   Shape your Warden before the prologue: race roller, shell colours and the cosmetics catalogue.
   The preview is the real player pill standing in Lantern Square; thumbnails are rendered once per item
   with the main renderer into a corner of the canvas, then copied out before the frame is composed. */
const CR_STAGE={x:2.6,z:6.6,yaw:.55};
const CR_TABS=[{k:'race',n:'Race'},{k:'shell',n:'Shell'},{k:'head',n:'Hats'},{k:'eyew',n:'Glasses'},{k:'beard',n:'Beards'},{k:'extra',n:'Extras'}];
function rebuildPlayer(){const old=pr;pr=buildWarden(save.look);scene.add(pr.root);if(old)disposePill(old);trailHist.length=0}
const rand01=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296}catch(e){return Math.random()}};
function rollRace(){const tot=RACES.reduce((a,r)=>a+r.w,0);let x=rand01()*tot;for(let i=0;i<RACES.length;i++){x-=RACES[i].w;if(x<0)return i}return 0}
const hexRGB=(h,k=1)=>{const c=new THREE.Color(h);return[c.r*k,c.g*k,c.b*k]};
const Thumb={S:84,urls:{},queue:[],
  init(){if(this.scene)return;this.scene=new THREE.Scene();this.scene.environment=scene.environment;this.scene.add(new THREE.HemisphereLight(0xfff0dc,0x40302a,1.5));const d=new THREE.DirectionalLight(0xffe4c4,2.4);d.position.set(1.8,2.6,3.2);this.scene.add(d);
    const f=new THREE.DirectionalLight(0x9fd8ff,.7);f.position.set(-2,1,-1.5);this.scene.add(f);this.cam=new THREE.PerspectiveCamera(30,1,.05,30);this.cv=document.createElement('canvas');this.cv.width=this.cv.height=this.S*2;this.ctx=this.cv.getContext('2d')},
  key(id){return id+(CAT[id].hair?':'+save.look.hair:'')},
  want(id){const k=this.key(id);if(this.urls[k]||this.queue.includes(id))return;this.queue.push(id)},
  pump(n){if(!this.queue.length)return;this.init();const cc=new THREE.Color(),ca=renderer.getClearAlpha();renderer.getClearColor(cc);
    try{for(let i=0;i<n&&this.queue.length;i++){const id=this.queue.shift(),k=this.key(id);if(this.urls[k])continue;this.urls[k]=this.one(id);document.querySelectorAll(`#crBody [data-id="${id}"] img`).forEach(im=>im.src=this.urls[k])}}
    finally{renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setClearColor(cc,ca)}},
  one(id){const it=CAT[id],c=it.c,sp0={race:0,top:'#f2ede2',bot:'#5f7f9a',hair:HAIRC[save.look.hair].c,head:'none',eyew:'none',beard:'none',extra:'none'};if(id!=='none')sp0[c]=id;
    const r=buildPill(sp0);this.scene.add(r.root);r.root.rotation.y=(it.slot==='up'&&(id==='cape'||id==='wings'||id==='pfpack'))?Math.PI-.7:id==='plaster'?-.5:.42;pillSync(r,0,0);r.root.updateMatrixWorld(true);
    const face=c==='eyew'||(c==='extra'&&!it.slot),low=id==='sage'||id==='braided',ty=c==='head'?1.44:face?1.14:c==='beard'?(low?.94:1.08):.86,dist=c==='head'?1.62:face?1.0:c==='beard'?(low?1.55:1.2):2.15;
    this.cam.position.set(0,ty+.08,dist);this.cam.lookAt(0,ty,0);const S=this.S,px=renderer.getPixelRatio(),bh=renderer.domElement.height;
    renderer.setScissorTest(true);renderer.setScissor(0,0,S,S);renderer.setViewport(0,0,S,S);renderer.setClearColor(0x1c1712,1);renderer.clear();renderer.render(this.scene,this.cam);
    this.ctx.clearRect(0,0,this.cv.width,this.cv.height);this.ctx.drawImage(renderer.domElement,0,bh-S*px,S*px,S*px,0,0,this.cv.width,this.cv.height);
    disposePill(r);return this.cv.toDataURL('image/jpeg',.86)}};
const Creator={tab:'race',then:'title',rot:0,drag:null,spinning:false,confirm:false,cam:{d:3.0,y:.82},
  open(then){this.then=then||'title';G.mode='create';show('title',false);show('hud',false);show('creator',true);releasePointer();this.rot=0;this.spinning=false;this.confirm=false;
    P.x=CR_STAGE.x;P.z=CR_STAGE.z;P.r=CR_STAGE.yaw;P.act='idle';P.actT=0;P.sp=0;$('crDone').textContent=this.then==='intro'?'Begin the prologue':'Save and return';
    if(!save.made)$('crSub').textContent='Before the story begins, shape the Warden who wakes in Kindlewick. Roll a race, then dress your pill.';else $('crSub').textContent='Change your look any time. Your race and spins are saved on this device.';
    this.setTab(this.tab);camS.init=false},
  close(){show('creator',false);save.made=true;persist();const t=this.then;if(t==='intro'){Intro.start()}else{G.mode='title';show('title',true);updateSaveLine()}},
  setTab(k){this.tab=k;$('crTabs').innerHTML=CR_TABS.map(t=>`<button role="tab" class="crTab" data-t="${t.k}" aria-selected="${t.k===k}">${t.n}</button>`).join('');this.render()},
  render(){const L=save.look,el=$('crBody');
    if(this.tab==='race'){const R0=RACES[L.race],rc=RARITY[R0.r];
      el.innerHTML=`<div class="reel" id="reel"><div class="strip" id="strip"><div class="ri" style="--rc:${rc.c}"><b>${esc(R0.n)}</b><small>${rc.n}</small></div></div><div class="reelMark"></div></div>
        <div class="raceCard" style="--rc:${rc.c}"><div class="rcTop"><b>${esc(R0.n)}</b><span>${rc.n}</span></div><div class="rcPerk">${esc(R0.perk)}</div><p>${esc(R0.d)}</p></div>
        <div class="row"><button class="btn pri" id="spinBtn"></button><span class="note" id="spinNote"></span></div>
        <details class="odds"><summary>Races and odds</summary><table>${RACES.map((r,i)=>`<tr style="--rc:${RARITY[r.r].c}"${i===L.race?' class="cur"':''}><td><b>${esc(r.n)}</b><small>${esc(r.perk)}</small></td><td>${RARITY[r.r].n}</td><td>${r.w}%</td></tr>`).join('')}</table></details>`;
      this.reelOff();this.spinUI()}
    else if(this.tab==='shell'){const sw=(key,list)=>list.map((c,i)=>`<button class="dye" style="background:${c.c}" data-sw="${key}" data-i="${i}" aria-pressed="${L[key]===i}" aria-label="${c.n}" title="${c.n}"></button>`).join('');
      el.innerHTML=`<div class="crLab">Upper half</div><div class="dyes">${sw('top',SHELLS)}</div><div class="crLab">Lower half</div><div class="dyes">${sw('bot',SHELLS)}</div><div class="crLab">Hair and beard</div><div class="dyes">${sw('hair',HAIRC)}</div><p class="note" id="crNote">Hair colour also tints hair-coloured hats and beards.</p>`}
    else{const ids=CATS[this.tab].filter(id=>!CAT[id].pm||PMOD.on);el.innerHTML=`<div class="grid">${ids.map(id=>{const it=CAT[id],u=Thumb.urls[Thumb.key(id)];return`<button class="itm" data-id="${id}" aria-pressed="${L[this.tab]===id}">${id==='none'?'<i></i>':`<img alt="" src="${u||''}">`}<span>${esc(it.n)}</span></button>`}).join('')}</div><p class="note" id="crNote">${ids.length-1} to choose from. Every piece mixes freely.</p>`;
      for(const id of ids)if(id!=='none')Thumb.want(id)}},
  reelOff(){const rl=$('reel'),st=$('strip');if(!rl||!st)return 64;const o=Math.round((rl.clientHeight-64)/2);if(!this.spinning){st.style.transition='none';st.style.transform=`translateY(${o}px)`}return o},
  spinUI(){const b=$('spinBtn');if(!b)return;const R0=RACES[save.look.race];b.disabled=this.spinning||save.spins<=0;b.textContent=this.spinning?'Rolling':this.confirm?`Replace your ${RARITY[R0.r].n}? Spin`:`Spin race (${save.spins} left)`;
    $('spinNote').textContent=save.spins>0?(save.spinGift?'':'Finish the Trial of the Lantern for 3 more spins.'):save.spinGift?'No spins left. Your race is yours.':'No spins left. Finish the Trial of the Lantern for 3 more.'},
  spin(){if(this.spinning||save.spins<=0)return;const cur=RACES[save.look.race];
    if(cur.r>=3&&!this.confirm){this.confirm=true;this.spinUI();clearTimeout(this._cf);this._cf=setTimeout(()=>{this.confirm=false;this.spinUI()},4000);return}
    this.confirm=false;this.spinning=true;save.spins--;persist();Snd.init();const res=rollRace(),items=[];for(let i=0;i<30;i++)items.push(RACES[Math.floor(rand01()*RACES.length)]);items.push(RACES[res],RACES[Math.floor(rand01()*RACES.length)]);
    const st=$('strip'),H0=64,off=this.reelOff();st.innerHTML=items.map(r=>`<div class="ri" style="--rc:${RARITY[r.r].c}"><b>${esc(r.n)}</b><small>${RARITY[r.r].n}</small></div>`).join('');st.style.transition='none';st.style.transform=`translateY(${off}px)`;st.offsetHeight;
    st.style.transition='transform 3.2s cubic-bezier(.08,.72,.1,1)';st.style.transform=`translateY(${-(30*H0)+off}px)`;this.spinUI();
    let t=0,d=.035;while(t<3){Snd.pluck(520+Math.random()*80,t,.025);t+=d;d*=1.09}
    setTimeout(()=>this.reveal(res),3300)},
  reveal(i){this.spinning=false;save.look.race=i;persist();rebuildPlayer();const R0=RACES[i],rc=RARITY[R0.r];startAct('hop');
    const c=hexRGB(rc.c,2.6);emit(P.x,H(P.x,P.z)+1.1,P.z,{n:20+R0.r*14,c,sp:2.6+R0.r*.6,up:1.6,life:1.1,size:.18,grav:1.2,spread:.5});
    if(R0.r>=4)setTimeout(()=>emit(P.x,H(P.x,P.z)+1.6,P.z,{n:60,c:hexRGB(rc.c,3.2),sp:5,up:2.5,life:1.4,size:.22,grav:1.5,spread:.4}),250);
    if(R0.r<=1)Snd.chime();else if(R0.r===2){Snd.chime();Snd.pluck(1047,.25,.06)}else{Snd.bell();Snd.cure();if(R0.r>=4)[784,988,1175,1568,1976].forEach((f,k)=>Snd.pluck(f,.3+k*.09,.07))}
    callout(`${rc.n}: ${R0.n}`);if(this.tab==='race')this.render();const rl=$('reel');if(rl){rl.classList.remove('flash');rl.offsetHeight;rl.style.setProperty('--rc',rc.c);rl.classList.add('flash')}},
  pick(cat,id){if(!CAT[id])return;
    save.look[cat]=id;persist();rebuildPlayer();startAct('hop');Snd.pluck(660+Math.random()*120,0,.05);this.render()},
  swatch(key,i){
    save.look[key]=i;persist();rebuildPlayer();Snd.pluck(520+i*20,0,.04);if(key==='hair')for(const k in Thumb.urls)if(k.includes(':'))delete Thumb.urls[k];this.render()},
  randomize(){const L=save.look,pickA=a=>a[Math.floor(rand01()*a.length)];
    const pal=SHELLS.map((c,i)=>i);L.top=pickA(pal);do{L.bot=pickA(pal)}while(L.bot===L.top);L.hair=Math.floor(rand01()*HAIRC.length);
    for(const k of LOOK_KEYS){const a=CATS[k];L[k]=rand01()<(k==='head'?.85:k==='beard'?.35:k==='eyew'?.5:.5)?pickA(a.filter(x=>x!=='none'&&(!CAT[x].pm||PMOD.on))):'none'}
    persist();rebuildPlayer();startAct('hop');Snd.chime();this.render()},
  update(dt){P.x=CR_STAGE.x;P.z=CR_STAGE.z;P.r=CR_STAGE.yaw+this.rot;P.sp=0;P.y=H(P.x,P.z);P.actT+=dt;if(P.act!=='idle'&&P.act!=='hop')P.act='idle';if(P.act==='hop'&&P.actT>PA.hop.dur){P.act='idle';P.actT=0}
    if(!this.drag)this.rot=damp(this.rot,0,.35,dt)},
  camera(dt,time){const face=['head','eyew','beard'].includes(this.tab),c=this.cam,port0=innerWidth<innerHeight*.9,zk=port0?1.55:1;c.d=damp(c.d,(face?2.1:3.0)*zk,4,dt);c.y=damp(c.y,face?1.22:.82,4,dt);
    const port=innerWidth<innerHeight*.9,yaw=CR_STAGE.yaw,gy=H(CR_STAGE.x,CR_STAGE.z),fx=Math.sin(yaw),fz=Math.cos(yaw);
    camera.position.set(CR_STAGE.x+fx*c.d,gy+c.y+.12+(face?.02:.1),CR_STAGE.z+fz*c.d);
    const side=port?0:c.d*.27,down=port?c.d*.22:0;lookAt.set(CR_STAGE.x+fz*side,gy+c.y-down,CR_STAGE.z-fx*side);camera.lookAt(lookAt)}};
$('crTabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){Creator.setTab(b.dataset.t);Snd.pluck(440,0,.03)}});
$('crBody').addEventListener('click',e=>{const it=e.target.closest('[data-id]');if(it)return Creator.pick(Creator.tab,it.dataset.id);const sw=e.target.closest('[data-sw]');if(sw)return Creator.swatch(sw.dataset.sw,+sw.dataset.i);if(e.target.id==='spinBtn')Creator.spin()});
$('crDone').onclick=()=>{Snd.init();Creator.close()};
$('crRandom').onclick=()=>{Snd.init();Creator.randomize()};
canvas.addEventListener('pointerdown',e=>{if(G.mode!=='create')return;Creator.drag={x:e.clientX,id:e.pointerId};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{const d=Creator.drag;if(G.mode!=='create'||!d||d.id!==e.pointerId)return;Creator.rot+=(e.clientX-d.x)*.012;d.x=e.clientX});
const crEnd=e=>{if(Creator.drag&&Creator.drag.id===e.pointerId)Creator.drag=null};canvas.addEventListener('pointerup',crEnd);canvas.addEventListener('pointercancel',crEnd);
