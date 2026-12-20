
/* ===================== the Watchtower and the party screen =====================
   The Watchtower is the war map: the whole generated world, split into territories coloured by who holds them, with
   the front line, roads, villages, Waystones, Herald strongholds, the spire and every Warden in the Northlands.
   Open it with M anywhere, from the pause menu, or by climbing the tower at the Warden Camp.
   Drag to pan, scroll or use the buttons to zoom, click a territory to read it. */
const TOWER_OWN={party:[201,164,92],contested:[224,122,82],gpt:[120,30,36]},TOWER_N=200;
const Tower={on:false,base:null,seed:0,building:false,zoom:1,cx:0,cz:-2000,sel:null,drag:null,
  open(){if(!NL.canEnter()){callout('Finish the Trial of the Lantern to climb the Watchtower.');return}
    const W=NL.world();if(this.sig!==Ctrl.sig()){this.base=null;this.sig=Ctrl.sig()}if(this.seed!==W.seed){this.base=null;this.seed=W.seed;this.zoom=1;this.cx=(W.X0+W.X1)/2;this.cz=(W.Z0+W.Z1)/2;this.sel=null}
    if(NLH.on&&this.zoom===1){this.zoom=2.5;this.cx=P.x;this.cz=P.z}
    this.on=true;show('towerWrap',true);G.towerOpen=true;releasePointer();this.fit();if(!this.base)this.build();this.draw();this.side()},
  close(){this.on=false;G.towerOpen=false;show('towerWrap',false);canvas.focus()},
  toggle(){this.on?this.close():this.open()},
  // the land itself, drawn once per world in small slices so the page never freezes
  build(){const W=NL.W||NL.world(),N=TOWER_N,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),img=g.createImageData(N,N),own=new Int16Array(N*N);
    const C={tundra:[150,154,140],mount:[120,112,100],marsh:[86,98,74],orchard:[96,112,66],heath:[132,126,86]};this.building=true;this.own=own;let row=0;
    const step=()=>{if(this.seed!==W.seed){this.building=false;return}const t0=performance.now();
      for(;row<N&&performance.now()-t0<12;row++)for(let i=0;i<N;i++){const x=W.X0+(i+.5)/N*(W.X1-W.X0),z=W.Z0+(row+.5)/N*(W.Z1-W.Z0),h=W.h(x,z),k=(row*N+i)*4,t=W.terrAt(x,z);own[row*N+i]=t.id;
        let c=h<W.WATER?[44,58,66]:C[W.biome(x,z)]||[110,110,100];const sh=h<W.WATER?1:clamp(.78+h/60,.6,1.25);
        const o=TOWER_OWN[t.owner]||TOWER_OWN.gpt,a=t.owner==='gpt'?.42:.3;for(let q=0;q<3;q++)img.data[k+q]=clamp((c[q]*sh)*(1-a)+o[q]*a,0,255);img.data[k+3]=255}
      if(row<N)return requestAnimationFrame(step);
      // borders: dark between territories, bright gold where the party's land meets the rest (the front line)
      for(let j=1;j<N;j++)for(let i=1;i<N;i++){const a=own[j*N+i],l=own[j*N+i-1],u=own[(j-1)*N+i];if(a===l&&a===u)continue;const ta=W.terr[a],tb=W.terr[a!==l?l:u],k=(j*N+i)*4;
        const front=(ta.owner==='party')!==(tb.owner==='party');const c=front?[255,214,120]:[24,18,14],m=front?.95:.5;for(let q=0;q<3;q++)img.data[k+q]=img.data[k+q]*(1-m)+c[q]*m}
      g.putImageData(img,0,0);this.base=cv;this.building=false;if(this.on)this.draw()};
    step()},
  // clientWidth ignores the panel's opening animation (a transform), so the size is right from the first frame
  fit(){const cv=$('towerMap'),d=Math.min(2,devicePixelRatio||1),w=Math.max(10,Math.round(cv.clientWidth*d)),h=Math.max(10,Math.round(cv.clientHeight*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}this.dpr=d},
  // world metres per canvas pixel and the mapping both ways
  mpp(){const W=NL.W,cv=$('towerMap');return Math.max(W.X1-W.X0,W.Z1-W.Z0)/Math.min(cv.width,cv.height)/this.zoom},
  toS(x,z){const cv=$('towerMap'),m=this.mpp();return[cv.width/2+(x-this.cx)/m,cv.height/2+(z-this.cz)/m]},
  toW(sx,sy){const cv=$('towerMap'),m=this.mpp();return[this.cx+(sx-cv.width/2)*m,this.cz+(sy-cv.height/2)*m]},
  // keep the view on the map: at full zoom-out the whole world is centred, closer in it can be dragged edge to edge
  clampView(){const W=NL.W,cv=$('towerMap');this.zoom=clamp(this.zoom,1,12);const m=this.mpp(),hw=cv.width*m/2,hh=cv.height*m/2,mx=(W.X0+W.X1)/2,mz=(W.Z0+W.Z1)/2;
    this.cx=hw*2>=W.X1-W.X0?mx:clamp(this.cx,W.X0+hw,W.X1-hw);this.cz=hh*2>=W.Z1-W.Z0?mz:clamp(this.cz,W.Z0+hh,W.Z1-hh)},
  draw(){if(!this.on)return;this.fit();this.clampView();const W=NL.W,cv=$('towerMap'),g=cv.getContext('2d'),d=this.dpr||1;g.setTransform(1,0,0,1,0,0);g.fillStyle='#120e0b';g.fillRect(0,0,cv.width,cv.height);
    const[x0,y0]=this.toS(W.X0,W.Z0),[x1,y1]=this.toS(W.X1,W.Z1);
    if(this.base){g.imageSmoothingEnabled=this.zoom<3;g.drawImage(this.base,x0,y0,x1-x0,y1-y0)}
    else{g.fillStyle='#c9a45c';g.font=`${14*d}px Cinzel,serif`;g.textAlign='center';g.fillText('Charting the land\u2026',cv.width/2,cv.height/2)}
    // roads
    g.strokeStyle='rgba(222,200,150,.55)';g.lineWidth=Math.max(1,.8*d*Math.sqrt(this.zoom));g.beginPath();for(const r of W.roads){r.pts.forEach((p,i)=>{const[sx,sy]=this.toS(p[0],p[1]);i?g.lineTo(sx,sy):g.moveTo(sx,sy)})}g.stroke();
    // the selected territory
    if(this.sel){const t=this.sel,[sx,sy]=this.toS(t.x,t.z);g.strokeStyle='#fff3d6';g.lineWidth=2*d;g.beginPath();g.arc(sx,sy,9*d,0,TAU);g.stroke()}
    // sites
    const lbl=this.zoom>=2.2;g.textAlign='center';g.font=`${11*d}px Cinzel,serif`;
    for(const s of W.sites){const[sx,sy]=this.toS(s.x,s.z);if(sx<-20||sy<-20||sx>cv.width+20||sy>cv.height+20)continue;const r=d*(s.k==='spire'?7:s.k==='village'||s.k==='stronghold'||s.k==='waystone'||s.k==='home'?4.5:2.4);
      g.lineWidth=1.2*d;g.strokeStyle='#120e0b';
      if(s.k==='spire'){g.fillStyle='#f4f1ea';g.beginPath();g.moveTo(sx,sy-r*1.8);g.lineTo(sx+r*.7,sy+r);g.lineTo(sx-r*.7,sy+r);g.closePath();g.fill();g.stroke()}
      else if(s.k==='waystone'){g.fillStyle='#5fd4c4';g.beginPath();g.moveTo(sx,sy-r);g.lineTo(sx+r,sy);g.lineTo(sx,sy+r);g.lineTo(sx-r,sy);g.closePath();g.fill();g.stroke()}
      else if(s.k==='stronghold'){g.fillStyle='#c23b3b';g.fillRect(sx-r,sy-r,r*2,r*2);g.strokeRect(sx-r,sy-r,r*2,r*2)}
      else if(s.k==='home'||s.k==='gate'){g.fillStyle='#ffd27a';g.beginPath();g.arc(sx,sy,r,0,TAU);g.fill();g.stroke()}
      else if(s.k==='village'){const bs=Burn.state(s);g.fillStyle=bs==='burning'?'#ff7a3a':bs==='ash'?'#57524c':bs==='saved'?'#ffd27a':'#efe3c4';if(bs==='threatened'||bs==='burning'){g.strokeStyle=bs==='burning'?'#ffd0a0':'#e07a52';g.lineWidth=2.2*d}g.beginPath();g.moveTo(sx,sy-r);g.lineTo(sx+r,sy);g.lineTo(sx+r,sy+r);g.lineTo(sx-r,sy+r);g.lineTo(sx-r,sy);g.closePath();g.fill();g.stroke()}
      else{if(this.zoom<1.8)continue;g.fillStyle='rgba(30,24,20,.85)';g.beginPath();g.arc(sx,sy,r,0,TAU);g.fill()}
      if(lbl&&(s.k==='village'||s.k==='stronghold'||s.k==='waystone'||s.k==='spire'||s.k==='home')){g.fillStyle='#f3e6c8';g.shadowColor='#000';g.shadowBlur=4*d;g.fillText(s.name,sx,sy-r-5*d);g.shadowBlur=0}}
    // Wardens: this one as an arrow, friends as dots
    const dot=(x,z,col,name)=>{const[sx,sy]=this.toS(x,z);g.fillStyle=col;g.strokeStyle='#120e0b';g.lineWidth=1.5*d;g.beginPath();g.arc(sx,sy,4.5*d,0,TAU);g.fill();g.stroke();if(name){g.fillStyle='#bff3ea';g.fillText(name,sx,sy+15*d)}};
    for(const a of remotes.values())if(a.w===1)dot(a.x,a.z,'#5fd4c4',lbl?a.name:'');
    if(NLH.on){const[sx,sy]=this.toS(P.x,P.z),fx=Math.sin(P.r),fz=Math.cos(P.r),s=9*d;g.fillStyle='#ffd27a';g.strokeStyle='#120e0b';g.lineWidth=1.5*d;g.beginPath();g.moveTo(sx+fx*s,sy+fz*s);g.lineTo(sx-fz*s*.6-fx*s*.5,sy+fx*s*.6-fz*s*.5);g.lineTo(sx+fz*s*.6-fx*s*.5,sy-fx*s*.6-fz*s*.5);g.closePath();g.fill();g.stroke()}
    // orders on the board, and the one being tracked
    for(const m of Missions.list()){const sp=m.k==='spy'&&Missions.phase(m.id)>0,[sx,sy]=this.toS(sp?m.sx:m.x,sp?m.sz:m.z),col={hunt:'#9fd36a',aid:'#8fc7ff',spy:'#c9a0ff',defend:'#ff5a4a',battle:'#ffd27a',rebuild:'#ffe6a0',stand:'#ff5a4a',tyrant:'#f4f1ea'}[m.k],r=6*d;
      if(m.k==='battle'){const[ex,ey]=this.toS(m.ex,m.ez);g.strokeStyle='rgba(255,210,122,.8)';g.lineWidth=2.5*d;g.setLineDash([6*d,4*d]);g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();g.setLineDash([])}
      g.fillStyle=col;g.strokeStyle='#120e0b';g.lineWidth=1.5*d;g.beginPath();g.moveTo(sx,sy-r);g.lineTo(sx+r*.8,sy);g.lineTo(sx,sy+r);g.lineTo(sx-r*.8,sy);g.closePath();g.fill();g.stroke();
      if(Missions.track===m.id){g.strokeStyle='#fff3d6';g.lineWidth=2*d;g.beginPath();g.arc(sx,sy,r*1.9,0,TAU);g.stroke()}}
    // compass
    g.fillStyle='#c9a45c';g.font=`600 ${13*d}px Cinzel,serif`;g.textAlign='left';g.fillText('N \u2191',10*d,20*d)},
  // the side column: the party, the clock, members and what happened lately
  side(){const c=Party.cur(),r=Party.rec,vis=Party.visiting(),left=CLOCK_MAX-c.clock;const el=$('towerSide');
    const online=new Map();for(const a of remotes.values())online.set(a.name,a.w===1?'in the Northlands':'in Kindlewick');
    if(c.won!=null){const R=Endgame.ruins(),d=R.filter(q=>q.done>=q.n).length;let h=`<div class="tw-h">${esc(c.name)}</div><div class="tw-clock">The war is won</div><div class="note">${R.length?(d<R.length?`${d} of ${R.length} burned villages raised again. Every house raised is XP.`:'Every village stands again. The north is yours.'):'No village burned. The north is yours.'}</div>`;
      const L=Missions.list();h+=`<div class="rule"></div><div class="tw-k">Orders</div>`+(L.length?L.map(m=>`<div class="tw-o${Missions.track===m.id?' on':''}"><div><b class="tw-${m.k}">${esc(m.title)}</b><small>${m.who}</small></div><button class="btn ghost tw-tr" data-m="${m.id}">${Missions.track===m.id?'Tracking':'Track'}</button></div>`).join(''):'<p class="note">Nothing left to do but explore.</p>');
      if(el.innerHTML!==h){el.innerHTML=h;el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{Missions.track=Missions.track===b.dataset.m?null:b.dataset.m;Missions.hud();this.side();this.draw()})}return}
    let h=`<div class="tw-h">${esc(c.name)}</div><div class="tw-clock ${left<=0?'out':''}">${left<=0?'0h 00m':fmtClock(left)}</div><!--o--><div class="note">${left<=0?'The Last Stand is coming. It arrives in a later update; until then the war carries on.':Party.on?'The clock is running: someone is in the Northlands.':NLH.on&&Net.mode==='solo'?'Paused while you read the map.':'Paused: nobody is in the Northlands.'}</div>`;
    {const L=Missions.list(),hh=Burn.hours();h+=`<div class="rule"></div><div class="tw-k">Orders</div>`+(L.length?L.map(m=>`<div class="tw-o${Missions.track===m.id?' on':''}"><div><b class="tw-${m.k}">${esc(m.title)}</b><small>${m.who}${m.k==='spy'&&Missions.phase(m.id)?' \u00b7 dispatches taken':''}${m.k==='defend'?(m.warn?' \u00b7 lands in '+Math.max(1,Math.ceil((m.start-hh)*60))+' min':' \u00b7 '+Math.max(1,Math.ceil((m.start+CA_LEN-hh)*60))+' min left'):''}</small></div><button class="btn ghost tw-tr" data-m="${m.id}">${Missions.track===m.id?'Tracking':'Track'}</button></div>`).join(''):'<p class="note">No orders right now.</p>')}
    {const W=NL.W,v=W.sites.filter(s=>s.k==='village'),burn=v.filter(s=>Burn.state(s)==='burning'),nx=v.filter(s=>Burn.state(s)==='threatened').sort((a,b)=>Burn.when(a)-Burn.when(b))[0],ash=v.filter(s=>Burn.state(s)==='ash').length,sv=v.filter(s=>Burn.state(s)==='saved').length;
      h+=`<div class="rule"></div><div class="tw-k">The burning</div>`;
      for(const s of burn)h+=`<div class="tw-m tw-fire"><span>${esc(s.name)} is burning</span><small>${Math.ceil(Burn.left(s)*60)} min left</small></div>`;
      if(nx)h+=`<div class="tw-m"><span>Scouts at ${esc(nx.name)}</span><small>fire in ${fmtClock((Burn.when(nx)-Burn.hours())*3600)}</small></div>`;
      h+=`<div class="tw-m"><span>Burned</span><small>${ash} of ${v.length}</small></div>`+(sv?`<div class="tw-m"><span>Saved</span><small>${sv}</small></div>`:'')}
    if(this.sel){const t=this.sel,o=t.owner==='party'?'Held by the Wardens':t.owner==='contested'?'Contested':"G.P.T.'s land";h+=`<div class="rule"></div><div class="tw-sel"><b>${esc(t.name)}</b><br>${o} \u00b7 control ${Math.round(Ctrl.value(t))} of 100${NLH.on?` \u00b7 ${Math.round(Math.hypot(t.x-P.x,t.z-P.z))} m away`:''}</div>`}
    if(vis)h+=`<div class="rule"></div><p class="note">You are fighting in the war of <b>${esc(c.name)}</b>. Your own party, ${esc(r.name)}, is untouched.</p><button class="btn pri" id="twJoin">Join this party</button>`;
    else{const ms=Object.entries(c.members).sort((a,b)=>b[1].last-a[1].last);h+=`<div class="rule"></div><div class="tw-k">Members</div>`+ms.map(([k,m])=>`<div class="tw-m"><span>${esc(m.n)}${k===Party.pid()?' (you)':''}</span><small>${k===Party.pid()?(NLH.on?'in the Northlands':'in Kindlewick'):online.get(m.n)||fmtAgo(m.last)}</small></div>`).join('')}
    const lg=(vis?c.log:r.log).slice(-6).reverse();if(lg.length)h+=`<div class="rule"></div><div class="tw-k">Lately</div>`+lg.map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('');
    if(el.innerHTML!==h){el.innerHTML=h;el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{Missions.track=Missions.track===b.dataset.m?null:b.dataset.m;Missions.hud();this.side();this.draw()})}const j=$('twJoin');if(j)j.onclick=()=>{const name=c.name;Party.joinRec(c);toast(`You joined ${name}.`);this.side()}},
  pick(sx,sy){const W=NL.W,[x,z]=this.toW(sx,sy);if(x<W.X0||x>W.X1||z<W.Z0||z>W.Z1){this.sel=null}else this.sel=W.terrAt(x,z);this.draw();this.side()},
  tick(){if(!this.on)return;if(this.sig!==Ctrl.sig()){this.sig=Ctrl.sig();this.base=null}if(!this.base&&!this.building)this.build();this.t=(this.t||0)+1;if(this.t%6===0){this.draw()}if(this.t%30===0)this.side()}};
// pointer and wheel control of the map
(function(){const cv=$('towerMap');let moved=0;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);Tower.drag={x:e.clientX,y:e.clientY};moved=0});
  cv.addEventListener('pointermove',e=>{const d=Tower.drag;if(!d)return;const k=Tower.dpr||1,m=Tower.mpp();Tower.cx-=(e.clientX-d.x)*k*m;Tower.cz-=(e.clientY-d.y)*k*m;moved+=Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;Tower.clampView();Tower.draw()});
  cv.addEventListener('pointerup',e=>{if(Tower.drag&&moved<6){const r=cv.getBoundingClientRect(),k=cv.width/(r.width||1);Tower.pick((e.clientX-r.left)*k,(e.clientY-r.top)*k)}Tower.drag=null});
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),k=cv.width/(r.width||1),sx=(e.clientX-r.left)*k,sy=(e.clientY-r.top)*k,[wx,wz]=Tower.toW(sx,sy);
    Tower.zoom*=e.deltaY<0?1.2:1/1.2;Tower.clampView();const[nx,nz]=Tower.toW(sx,sy);Tower.cx+=wx-nx;Tower.cz+=wz-nz;Tower.clampView();Tower.draw()},{passive:false});
  $('twIn').onclick=()=>{Tower.zoom*=1.5;Tower.clampView();Tower.draw()};$('twOut').onclick=()=>{Tower.zoom/=1.5;Tower.clampView();Tower.draw()};
  $('twMe').onclick=()=>{if(NLH.on){Tower.cx=P.x;Tower.cz=P.z;Tower.zoom=Math.max(Tower.zoom,3)}else{const h=NL.W.sites.find(s=>s.k==='home');Tower.cx=h.x;Tower.cz=h.z;Tower.zoom=3}Tower.clampView();Tower.draw()};
  $('twClose').onclick=()=>Tower.close();addEventListener('resize',()=>{if(Tower.on){Tower.fit();Tower.draw()}})})();

/* the party screen on the title menu */
const partyUI={
  open(){Party.member();show('partyWrap',true);this.armed=false;this.render()},
  close(){show('partyWrap',false)},
  render(){if($('partyWrap').classList.contains('hidden'))return;const r=Party.rec,left=CLOCK_MAX-r.clock;
    $('pyName').value=document.activeElement===$('pyName')?$('pyName').value:r.name;$('pyCode').textContent=r.code;$('pyClock').textContent=left<=0?'0h 00m':fmtClock(left);
    const st={off:'Kept on this computer. Friends join it by playing co-op with you and choosing Join this party in the Watchtower.',connecting:'Connecting to the party server\u2026',
      on:'Shared online: everyone in the party sees the same world, clock and log, even on different nights.',failed:'The party server could not be reached, so this computer\u2019s copy is used for now.'}[Party.fbState];
    $('pyState').textContent=st;show('pyJoinRow',Party.fbState==='on');
    const ms=Object.entries(r.members).sort((a,b)=>b[1].last-a[1].last);
    $('pyMembers').innerHTML=ms.map(([k,m])=>`<div><span>${esc(m.n)}${k===Party.pid()?' (you)':''}</span><small style="margin-left:auto">${k===Party.pid()?'here now':fmtAgo(m.last)} \u00b7 ${fmtClock(m.north||0)} north</small></div>`).join('');
    $('pyLog').innerHTML=r.log.slice(-6).reverse().map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('')||'<p class="note">Nothing yet.</p>';
    show('pyEnd',r.won!=null);
    $('pyLeave').textContent=this.armed?'Really leave? Tap again to found a new party':'Leave and found a new party'}};
$('mParty').onclick=()=>{Snd.init();partyUI.open()};$('pyClose').onclick=()=>partyUI.close();$('pyEnd').onclick=()=>{partyUI.close();endCard()};
$('pyName').onchange=()=>{Party.rename($('pyName').value);partyUI.render();updateSaveLine()};
$('pyCopy').onclick=()=>{try{navigator.clipboard.writeText(Party.rec.code);$('pyCopy').textContent='Copied'}catch(e){}};
$('pyLeave').onclick=()=>{if(!partyUI.armed){partyUI.armed=true;partyUI.render();return}partyUI.armed=false;const old=Party.leave();Tower.base=null;Tower.seed=0;NL.W=null;toast(`You left ${old}. A new world waits beyond the gate.`);partyUI.render();updateSaveLine()};
$('pyJoin').onclick=async()=>{const b=$('pyJoin');b.disabled=true;$('pyMsg').textContent='Looking for the party\u2026';
  try{const n=await Party.fbJoin($('pyCodeIn').value);Tower.base=null;Tower.seed=0;NL.W=null;$('pyMsg').textContent=`You joined ${n}.`}catch(e){$('pyMsg').textContent=e.message}b.disabled=false;partyUI.render();updateSaveLine()};

/* "while you were away": shown once when you start playing, if friends did things since you were last here */
function awayCard(){const ev=Party.away();Party.seenAt=Date.now();if(!ev)return;
  $('awayList').innerHTML=ev.reverse().map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('');
  $('awayClock').textContent=fmtClock(CLOCK_MAX-Party.rec.clock)+' left on the clock';show('awayWrap',true)}
$('awayClose').onclick=()=>{show('awayWrap',false);canvas.focus()};
