
/* ===================== the Watchtower =====================
   The war map, drawn like a hand-inked map on parchment: shaded hills, contour lines, mountains, forests, marsh,
   coastlines and roads, with each territory washed in the colour of whoever holds it (clean for the Wardens, amber
   for contested land, red hatching for G.P.T.'s) and the front line inked in red. Villages, strongholds, the spire,
   Waystones and the camp have their own symbols; names appear as you zoom in, never on top of each other.
   Hover (or tap) anything to read it. The panel beside the map has two tabs: Orders (what to do next) and Party.
   Open with M, from the pause menu, or by climbing the tower at the Warden Camp.
   The land is painted once per world (in slices, so nothing freezes); the ownership wash is repainted when the
   front moves; lines, symbols and labels are drawn fresh at every zoom so they stay sharp. */
const TW_N=560,TW_PAPER=[234,222,188],TW_BIOME={orchard:[226,196,112],pine:[142,170,122],marsh:[164,184,150],desert:[232,164,112],snow:[236,242,246]},TW_BIOMES=Object.keys(TW_BIOME);
const TW_KIND={fire:['#c9302a','Village attack'],hunt:['#5f7f3a','Hunt'],aid:['#3e6f9a','Distress'],spy:['#6b4f8f','Spy op'],lib:['#2d7a8c','Liberate'],defend:['#a8322a','Defend'],raid:['#c9302a','Under attack'],story:['#c98f1e','The story'],five:['#c98f1e','The story'],four:['#c98f1e','The story'],battle:['#b08a2e','Battle'],rebuild:['#8a6a3a','Rebuild'],stand:['#a8322a','Last Stand'],tyrant:['#222','The spire']};
const TW_HELP={fire:'Beat the torch crew before the timer runs out, or the village burns down.',hunt:'Clear out the threat on the road. XP and a weapon.',aid:'Raiders at a village. Drive them off.',spy:'Grab their orders at a camp, then strike the officer they name. Moves the front one step.',lib:'A village G.P.T. holds. Walk in, beat three waves of his horde, then raise the flag by the well to free it and push the front back.',
  defend:'G.P.T. attacks our land. Beat both waves or lose ground.',battle:'Four or more Wardens. Push the front line north.',rebuild:'Raise the burned houses again.',stand:'Hold the Warden Camp against the last army.',tyrant:'The Grand Plague Tyrant. The end of the war.'};
// in new worlds there is no front to push
const TW_HELP2={raid:'Beat his raiders before they pull down the flag. If nobody comes, he takes the place back.',spy:'Grab their orders at a camp, then strike the officer they name. The town or village there will be easier to free.',lib:'G.P.T. holds it. Walk in, beat three waves, then raise the flag by the well. Its land is yours.',battle:'Four or more Wardens. Win it and the town is free, with the best loot there is.'};
function twHelp(m){if(m.help)return m.help;return m.big&&m.k==='lib'?`A big town. Fight through the gate, the streets and the square (${m.waves} waves), then raise the flag. You get a shop and a place to travel to.`:(NL.W&&NL.W.ru===2&&TW_HELP2[m.k])||TW_HELP[m.k]||''}
const Tower={on:false,base:null,wash:null,seed:0,sig:'',building:false,zoom:1,cx:0,cz:-2000,drag:null,tab:'orders',tip:null,
  open(){if(!NL.canEnter()){callout('Finish the Trial of the Lantern to climb the Watchtower.');return}
    const W=NL.world();if(this.seed!==W.seed||this.ru!==W.ru){this.base=this.wash=this.glyphs=this.lines=this.siteNames=null;this.seed=W.seed;this.ru=W.ru;this.zoom=1;this.cx=(W.X0+W.X1)/2;this.cz=(W.Z0+W.Z1)/2}
    if(NLH.on&&this.zoom===1){this.zoom=2.5;this.cx=P.x;this.cz=P.z}
    this.sel=null;this.on=true;show('towerWrap',true);G.towerOpen=true;releasePointer();this.fit();if(!this.base&&!this.building)this.build();this.draw();this.side()},
  close(){this.on=false;G.towerOpen=false;show('towerWrap',false);this.hideTip();
    // the map pauses a solo game; closing it (any way) lets the world move again
    if(Net.mode==='solo'&&!anyPanel())G.paused=false;canvas.focus()},
  toggle(){if(!this.on&&Ins()){callout('Step outside to read the map.');return}this.on?this.close():this.open()},
  // ----- painting the land (once per world) -----
  build(){const W=NL.W||NL.world(),N=TW_N,Hh=new Float32Array(N*N),B=new Uint8Array(N*N),T=new Int16Array(N*N);this.building=true;let row=0;const seed=W.seed;
    const step=()=>{if(this.seed!==seed){this.building=false;return}const t0=performance.now();
      for(;row<N&&performance.now()-t0<14;row++)for(let i=0;i<N;i++){const x=W.X0+(i+.5)/N*(W.X1-W.X0),z=W.Z0+(row+.5)/N*(W.Z1-W.Z0),k=row*N+i;Hh[k]=W.h(x,z);B[k]=TW_BIOMES.indexOf(W.biome(x,z));T[k]=W.terrAt(x,z).id}
      this.progress=row/N;if(this.on&&row%40===0)this.draw();if(row<N)return requestAnimationFrame(step);
      this.H=Hh;this.B=B;this.T=T;this.base=this.paint(W);this.glyphs=this.makeGlyphs(W);this.building=false;this.wash=null;if(this.on)this.draw()};step()},
  paint(W){const N=TW_N,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),img=g.createImageData(N,N),d=img.data,Hh=this.H,B=this.B,m=(W.X1-W.X0)/N;
    const grain=(i,j)=>((Math.imul(i*73856093^j*19349663,2654435761)>>>24)/255-.5);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,h=Hh[k],o=k*4,wet=h<W.WATER;let c;
      if(wet){const shore=(i>0&&Hh[k-1]>=W.WATER)||(i<N-1&&Hh[k+1]>=W.WATER)||(j>0&&Hh[k-N]>=W.WATER)||(j<N-1&&Hh[k+N]>=W.WATER);
        const near=!shore&&((i>2&&Hh[k-3]>=W.WATER)||(i<N-3&&Hh[k+3]>=W.WATER)||(j>2&&Hh[k-3*N]>=W.WATER)||(j<N-3&&Hh[k+3*N]>=W.WATER));
        c=shore?[96,88,70]:near?[196,208,200]:[180,198,196];if(!shore&&j%8===0&&grain(i>>2,j)>.3)c=[204,214,206]}
      else{const bt=TW_BIOME[TW_BIOMES[B[k]]]||TW_PAPER;c=[0,1,2].map(q=>TW_PAPER[q]*.36+bt[q]*.64);
        // hill shading, lit from the north-west
        const dx=(Hh[Math.min(k+1,N*N-1)]-Hh[Math.max(k-1,0)])/(2*m),dz=(Hh[Math.min(k+N,N*N-1)]-Hh[Math.max(k-N,0)])/(2*m),sh=clamp(1-(dx+dz)*.55,.8,1.1);c=c.map(v=>v*sh);
        // contour lines every 8 metres of height
        const band=Math.floor(h/8);if(i<N-1&&j<N-1&&(Math.floor(Hh[k+1]/8)!==band||Math.floor(Hh[k+N]/8)!==band))c=c.map(v=>v*.9)}
      const gr=grain(i,j)*10,ed=Math.min(i,j,N-1-i,N-1-j),vig=ed<24?.78+ed/24*.22:1;d[o]=clamp((c[0]+gr)*vig,0,255);d[o+1]=clamp((c[1]+gr)*vig,0,255);d[o+2]=clamp((c[2]+gr*.8)*vig,0,255);d[o+3]=255}
    g.putImageData(img,0,0);return cv},
  // who holds what: a wash over the land, repainted when the front moves; plus the border and front lines as vectors
  makeWash(W){const N=TW_N,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),img=g.createImageData(N,N),d=img.data,T=this.T,own=W.terr.map(t=>t.owner);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,o=own[T[k]],p=k*4;if(this.H[k]<W.WATER)continue;
      if(o==='party'&&W.ru===2){d[p]=38;d[p+1]=140;d[p+2]=130;d[p+3]=(i+j)%7===0?92:58}
      else if(o==='gpt'){const hatch=(i+j)%6<1;d[p]=150;d[p+1]=40;d[p+2]=32;d[p+3]=hatch?120:46}else if(o==='contested'){const hatch=(i-j+700)%9===0;d[p]=196;d[p+1]=122;d[p+2]=50;d[p+3]=hatch?70:30}}
    g.putImageData(img,0,0);
    // borders: runs of pixel edges where the territory changes; the front where the owner changes to or from the Wardens
    const bord=[],front=[],sx=(W.X1-W.X0)/N,sz=(W.Z1-W.Z0)/N;
    for(let j=0;j<N;j++)for(let i=0;i<N-1;i++){const a=T[j*N+i],b=T[j*N+i+1];if(a===b)continue;const e=(own[a]==='party')!==(own[b]==='party')?2:1;(e===2?front:bord).push([W.X0+(i+1)*sx,W.Z0+j*sz,W.X0+(i+1)*sx,W.Z0+(j+1)*sz])}
    for(let j=0;j<N-1;j++)for(let i=0;i<N;i++){const a=T[j*N+i],b=T[(j+1)*N+i];if(a===b)continue;const e=(own[a]==='party')!==(own[b]==='party')?2:1;(e===2?front:bord).push([W.X0+i*sx,W.Z0+(j+1)*sz,W.X0+(i+1)*sx,W.Z0+(j+1)*sz])}
    this.lines={bord:joinSegs(bord),front:joinSegs(front)};return cv},
  // little inked symbols for forests, mountains, mesas and marsh, each with a level of detail so zoomed-out maps stay calm
  makeGlyphs(W){const N=TW_N,L=[],Hh=this.H,B=this.B,sx=(W.X1-W.X0)/N,sz=(W.Z1-W.Z0)/N;
    for(let j=4;j<N-4;j+=5)for(let i=4;i<N-4;i+=5){const jx=i+((NLGen.hash(i,j,W.seed,5)*4)|0)-2,jz=j+((NLGen.hash(j,i,W.seed,6)*4)|0)-2,k=jz*N+jx,b=TW_BIOMES[B[k]],h=Hh[k];if(h<W.WATER+.6)continue;
      const x=W.X0+(jx+.5)*sx,z=W.Z0+(jz+.5)*sz;if(W.siteAt(x,z,10)||W.roadDist(x,z)<14)continue;const r=NLGen.hash(jx,jz,W.seed,7),lod=((i-4)/5)%3===0&&((j-4)/5)%3===0?0:((i-4)/5)%2===0&&((j-4)/5)%2===0?1:2;
      if((b==='pine'||b==='snow'||(Giant.on(W,x,z)&&W.giant.kind!=='table'))&&h>26&&r<.45&&((i-4)/5)%2===0)L.push({t:'peak',x,z,lod:lod?lod-1:0,s:.8+r*.6});
      else if(b==='desert'){if(h>19&&r<.35)L.push({t:'mesa',x,z,lod,s:.8+r*.5});else if(r>.72)L.push({t:'cactus',x,z,lod,s:.8+r*.3})}
      else if(b==='orchard'&&r<.42)L.push({t:'tree',x,z,lod,s:.8+r*.4});
      else if((b==='snow'&&r<.24)||(b==='pine'&&r<.66))L.push({t:'pine',x,z,lod,s:.8+r*.4});
      else if(b==='marsh'&&r<.35)L.push({t:'tuft',x,z,lod,s:1})}
    return L},
  fit(){const cv=$('towerMap'),d=Math.min(2,devicePixelRatio||1),w=Math.max(10,Math.round(cv.clientWidth*d)),h=Math.max(10,Math.round(cv.clientHeight*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}this.dpr=d},
  mpp(){const W=NL.W,cv=$('towerMap');return Math.max(W.X1-W.X0,W.Z1-W.Z0)/Math.min(cv.width,cv.height)/this.zoom},
  toS(x,z){const cv=$('towerMap'),m=this.mpp();return[cv.width/2+(x-this.cx)/m,cv.height/2+(z-this.cz)/m]},
  toW(sx,sy){const cv=$('towerMap'),m=this.mpp();return[this.cx+(sx-cv.width/2)*m,this.cz+(sy-cv.height/2)*m]},
  clampView(){const W=NL.W,cv=$('towerMap');this.zoom=clamp(this.zoom,1,14);const m=this.mpp(),hw=cv.width*m/2,hh=cv.height*m/2,mx=(W.X0+W.X1)/2,mz=(W.Z0+W.Z1)/2;
    this.cx=hw*2>=W.X1-W.X0?mx:clamp(this.cx,W.X0+hw,W.X1-hw);this.cz=hh*2>=W.Z1-W.Z0?mz:clamp(this.cz,W.Z0+hh,W.Z1-hh)},
  // ----- drawing -----
  draw(){if(!this.on)return;this.fit();this.clampView();const W=NL.W,cv=$('towerMap'),g=cv.getContext('2d'),d=this.dpr||1,z=this.zoom;g.setTransform(1,0,0,1,0,0);
    g.fillStyle='#2a2119';g.fillRect(0,0,cv.width,cv.height);const[x0,y0]=this.toS(W.X0,W.Z0),[x1,y1]=this.toS(W.X1,W.Z1);
    if(!this.base){g.fillStyle='#e9dcb8';g.fillRect(x0,y0,x1-x0,y1-y0);g.fillStyle='#5a4630';g.font=`italic ${16*d}px Georgia,serif`;g.textAlign='center';g.fillText(`Inking the map\u2026 ${Math.round((this.progress||0)*100)}%`,cv.width/2,cv.height/2);return}
    if(this.sig!==Ctrl.sig()||!this.wash){this.sig=Ctrl.sig();this.wash=this.makeWash(W)}
    g.imageSmoothingEnabled=true;g.drawImage(this.base,x0,y0,x1-x0,y1-y0);g.drawImage(this.wash,x0,y0,x1-x0,y1-y0);
    const vis=(x,z,p)=>{const[sx,sy]=this.toS(x,z);return sx>-p&&sy>-p&&sx<cv.width+p&&sy<cv.height+p};const ink='#3b2c1c';
    // glyphs
    const gs=d*Math.min(2.4,.9+z*.18),maxLod=z<2?0:z<4?1:2;g.lineWidth=Math.max(1,d*.9);
    for(const q of this.glyphs){if(q.lod>maxLod||!vis(q.x,q.z,20))continue;const[sx,sy]=this.toS(q.x,q.z),s=gs*q.s;
      if(q.t==='peak'){g.fillStyle='#e8dcbc';g.beginPath();g.moveTo(sx-7*s,sy+4*s);g.lineTo(sx,sy-7*s);g.lineTo(sx+7*s,sy+4*s);g.closePath();g.fill();g.fillStyle='rgba(80,62,40,.45)';g.beginPath();g.moveTo(sx,sy-7*s);g.lineTo(sx+7*s,sy+4*s);g.lineTo(sx+1*s,sy+4*s);g.closePath();g.fill();g.strokeStyle=ink;g.beginPath();g.moveTo(sx-7*s,sy+4*s);g.lineTo(sx,sy-7*s);g.lineTo(sx+7*s,sy+4*s);g.stroke()}
      else if(q.t==='tree'){g.strokeStyle=ink;g.beginPath();g.moveTo(sx,sy+3.5*s);g.lineTo(sx,sy+1*s);g.stroke();g.fillStyle='#c08a3a';g.beginPath();g.arc(sx,sy-1*s,2.8*s,0,TAU);g.fill();g.stroke()}
      else if(q.t==='mesa'){g.fillStyle='#d79a68';g.strokeStyle=ink;g.beginPath();g.moveTo(sx-6*s,sy+3*s);g.lineTo(sx-4*s,sy-3*s);g.lineTo(sx+4*s,sy-3*s);g.lineTo(sx+6*s,sy+3*s);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(sx-5*s,sy);g.lineTo(sx+5*s,sy);g.stroke()}
      else if(q.t==='cactus'){g.strokeStyle='#5c7a45';g.lineWidth=Math.max(1.4,d*1.5);g.beginPath();g.moveTo(sx,sy+3*s);g.lineTo(sx,sy-4*s);g.moveTo(sx-2.4*s,sy-2*s);g.lineTo(sx-2.4*s,sy);g.lineTo(sx,sy);g.moveTo(sx+2.4*s,sy-3*s);g.lineTo(sx+2.4*s,sy-1*s);g.lineTo(sx,sy-1*s);g.stroke();g.lineWidth=Math.max(1,d*.9)}
      else if(q.t==='pine'){g.fillStyle='#5f7d5a';g.strokeStyle=ink;g.beginPath();g.moveTo(sx,sy-5*s);g.lineTo(sx+3*s,sy+2.5*s);g.lineTo(sx-3*s,sy+2.5*s);g.closePath();g.fill();g.stroke()}
      else{g.strokeStyle='#4f6a4a';g.beginPath();for(const a of[-1,0,1]){g.moveTo(sx+a*1.6*s,sy+2*s);g.lineTo(sx+a*2.6*s,sy-2.5*s)}g.stroke()}}
    // territory borders (dotted) and the front line (bold red)
    const seg=(L)=>{g.beginPath();for(const s of L){const[a,b]=this.toS(s[0],s[1]),[c,e]=this.toS(s[2],s[3]);g.moveTo(a,b);g.lineTo(c,e)}g.stroke()};
    g.strokeStyle='rgba(70,52,32,.55)';g.lineWidth=d*Math.min(1.6,.7+z*.1);g.setLineDash([2*d,3*d]);seg(this.lines.bord);g.setLineDash([]);
    g.strokeStyle=W.ru===2?'rgba(24,104,98,.95)':'rgba(170,36,28,.9)';g.lineWidth=d*Math.min(4,2+z*.2);seg(this.lines.front);
    // roads
    g.strokeStyle='rgba(110,76,44,.85)';g.lineWidth=d*Math.min(3,1.2+z*.2);g.setLineDash([5*d,3*d]);g.beginPath();for(const r of W.roads)r.pts.forEach((p,i)=>{const[sx,sy]=this.toS(p[0],p[1]);i?g.lineTo(sx,sy):g.moveTo(sx,sy)});g.stroke();
    // the way up the giant
    if(W.giant){g.strokeStyle='rgba(150,60,30,.95)';g.lineWidth=d*Math.min(3,1.3+z*.2);g.setLineDash([2.5*d,2.5*d]);g.beginPath();W.giant.path.forEach((p,i)=>{const[sx,sy]=this.toS(p[0],p[1]);i?g.lineTo(sx,sy):g.moveTo(sx,sy)});g.stroke()}g.setLineDash([]);
    // labels never overlap: each claims a box, later ones that would collide are skipped
    const boxes=[],claim=(x,y,w,h)=>{for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
    const label=(txt,sx,sy,size,style,col,force)=>{g.font=`${style} ${size*d}px Georgia,serif`;const w=g.measureText(txt).width+6*d,h=size*d*1.25;if(!force&&!claim(sx-w/2,sy-h,w,h))return;if(force)claim(sx-w/2,sy-h,w,h);
      g.textAlign='center';g.lineJoin='round';g.lineWidth=3.2*d;g.strokeStyle='rgba(240,230,200,.92)';g.strokeText(txt,sx,sy-h*.22);g.fillStyle=col;g.fillText(txt,sx,sy-h*.22)};
    // sites, most important first so their names win the space
    const order={oda:1.6,tam:1.6,nan:1.6,spire:0,home:1,town:1.5,stronghold:2,village:3,waystone:4,outpost:4.2,landmark:4.5,gate:5},sites=W.sites.filter(s=>!Places.hidden(s)&&(order[s.k]!=null||z>=3||Places.w(s.k))).sort((a,b)=>(order[a.k]??(a.reserved?1.6:9))-(order[b.k]??(b.reserved?1.6:9)));
    if(W.giant){const[gx,gy]=this.toS(W.giant.top.x,W.giant.top.z),u=5*d;g.fillStyle=save.nl.top?'#d9a441':'#f6eed8';g.strokeStyle=ink;g.lineWidth=1.3*d;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx,gy-u*2.3);g.lineTo(gx+u*1.7,gy-u*1.7);g.lineTo(gx,gy-u*1.1);g.closePath();g.fill();g.stroke();label(W.giant.name,gx,gy-u*2.6,13.5,'italic bold','#4a2f1a',true)}
    for(const s of sites){if(!vis(s.x,s.z,30))continue;const[sx,sy]=this.toS(s.x,s.z);this.ring(g,s,d);this.icon(g,s,sx,sy,d);
      const big=s.k==='spire'||s.k==='home'||s.k==='stronghold'||s.k==='town';if(big||(s.k==='village'&&z>=1.8)||((s.k==='waystone'||s.k==='landmark'||s.k==='outpost')&&z>=2.5)||z>=4)label(s.k==='landmark'&&!Giant.knows(s)?'?':s.name,sx,sy-(big?13:9)*d,big?13:11.5,s.k==='spire'?'bold':'',s.k==='stronghold'?'#7a1e18':'#3b2c1c',big)}
    Camp.mapDraw(g,this,d,vis);
    // territory names, faint and spaced, once there is room for them
    const siteNames=this.siteNames||(this.siteNames=new Set(W.sites.map(s=>s.name)));
    if(z>=1.4)for(const t of W.terr){if(siteNames.has(t.name))continue;if(!vis(t.x,t.z,0))continue;const[sx,sy]=this.toS(t.x,t.z);g.save();label(t.name.toUpperCase().split('').join('\u200a'),sx,sy+8*d,10,'italic','rgba(70,52,32,.62)');g.restore()}
    // orders
    for(const{m,x:sx,y:sy}of this.pins()){const c=(TW_KIND[m.k]||['#333'])[0],tr=Missions.track===m.id;
      if(m.k==='battle'){const[ex,ey]=this.toS(m.ex,m.ez);g.strokeStyle='rgba(176,138,46,.85)';g.lineWidth=2.5*d;g.setLineDash([6*d,4*d]);g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();g.setLineDash([])}
      g.fillStyle=c;g.strokeStyle='#f6eed8';g.lineWidth=2*d;g.beginPath();g.arc(sx,sy-10*d,(tr?8:6.5)*d,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(sx-3*d,sy-5*d);g.lineTo(sx,sy);g.lineTo(sx+3*d,sy-5*d);g.fill();
      if(tr){g.strokeStyle=c;g.lineWidth=2*d;g.beginPath();g.arc(sx,sy-10*d,13*d+Math.sin(performance.now()/250)*2*d,0,TAU);g.stroke()}}
    // Wardens
    for(const a of remotes.values())if(a.w===1){const[sx,sy]=this.toS(...(a.x<-4500&&NL.W.oda?(s=>[s.x,s.z])(Places.at(a.x,a.z)&&Places.at(a.x,a.z).spot&&Places.at(a.x,a.z).spot()||inGran(a.x,a.z)&&Heralds.site('hunger')||inWood(a.x,a.z)&&NL.W.tam||inMarsh(a.x,a.z)&&NL.W.nan||inWorks(a.x,a.z)&&Heralds.site('ash')||NL.W.oda):[a.x,a.z]));g.fillStyle='#2f8f86';g.strokeStyle='#f6eed8';g.lineWidth=2*d;g.beginPath();g.arc(sx,sy,5*d,0,TAU);g.fill();g.stroke();label(a.name||'Warden',sx,sy-7*d,11,'bold','#1f5f59',true)}
    if(NLH.on){const[sx,sy]=this.toS(P.x,P.z),fx=Math.sin(P.r),fz=Math.cos(P.r),s=10*d;g.fillStyle='#c9302a';g.strokeStyle='#f6eed8';g.lineWidth=2.2*d;g.beginPath();g.moveTo(sx+fx*s,sy+fz*s);g.lineTo(sx-fz*s*.62-fx*s*.55,sy+fx*s*.62-fz*s*.55);g.lineTo(sx-fx*s*.2,sy-fz*s*.2);g.lineTo(sx+fz*s*.62-fx*s*.55,sy-fx*s*.62-fz*s*.55);g.closePath();g.stroke();g.fill();claim(sx-12*d,sy-12*d,24*d,24*d)}
    this.compass(g,d);this.scale(g,d)},
  icon(g,s,x,y,d){const ink='#3b2c1c';if(Story.marked(s)){const q=9*d,yy=y-3*d,xx=x+(s.k==='town'?21:17)*d;g.save();g.shadowColor='rgba(255,214,120,.9)';g.shadowBlur=8*d;g.fillStyle='#f5b72e';g.strokeStyle='#5a3208';g.lineWidth=1.4*d;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=i%2?q*.4:q;g.lineTo(xx+Math.sin(a)*r,yy-Math.cos(a)*r)}g.closePath();g.fill();g.stroke();g.restore()}if(Raid.on(s)){const k=.5+.5*Math.sin(performance.now()/260);g.fillStyle=`rgba(226,120,58,${.25+.25*k})`;g.strokeStyle=`rgba(200,40,30,${.5+.4*k})`;g.lineWidth=2.4*d;g.beginPath();g.arc(x,y-2*d,(15+k*3)*d,0,TAU);g.fill();g.stroke()}g.lineWidth=1.4*d;g.strokeStyle=ink;
    if(s.k==='village'){const st=Burn.state(s),u=5*d;g.fillStyle=st==='ash'?'#8d857a':st==='burning'?'#e2783a':st==='saved'?'#f0cf72':'#f6eed8';
      g.beginPath();g.moveTo(x-u,y+u*.8);g.lineTo(x-u,y-u*.2);g.lineTo(x,y-u*1.1);g.lineTo(x+u,y-u*.2);g.lineTo(x+u,y+u*.8);g.closePath();g.fill();g.stroke();
      if(st==='burning'){g.fillStyle='#ffb347';g.beginPath();g.moveTo(x,y-u*2.4+Math.sin(performance.now()/120)*d);g.quadraticCurveTo(x+u*.8,y-u*1.2,x,y-u*.9);g.quadraticCurveTo(x-u*.8,y-u*1.2,x,y-u*2.4);g.fill()}
      // under attack: a red ring that pulses, and the minutes left under the house
      if(st==='burning'){const k=.5+.5*Math.sin(performance.now()/260);g.save();g.strokeStyle=`rgba(200,40,30,${.5+.4*k})`;g.lineWidth=2.4*d;g.beginPath();g.arc(x,y-u*.3,u*2.2+k*2*d,0,TAU);g.stroke();
        g.font=`bold ${10*d}px Georgia`;g.textAlign='center';g.lineWidth=3*d;g.strokeStyle='rgba(246,238,216,.9)';const tl=Burn.timeLeft(s);g.strokeText(tl,x,y+u*2.6);g.fillStyle='#a8322a';g.fillText(tl,x,y+u*2.6);g.restore()}
      if(st==='ash'){g.strokeStyle='#3b2c1c';g.beginPath();g.moveTo(x-u*.6,y-u*.4);g.lineTo(x+u*.6,y+u*.5);g.stroke()}}
    else if(s.k==='town'){// a walled town: three roofs behind a wall
      const own=NL.W.terrAt(s.x,s.z).owner,u=5*d,c=own==='party'?'#f0cf72':own==='contested'?'#eab676':'#e8dcc4';g.fillStyle=c;for(const[o,h]of[[-1.15,1.2],[1.15,1.2],[0,1.75]]){g.beginPath();g.moveTo(x+(o-.62)*u,y+u*.4);g.lineTo(x+(o-.62)*u,y-u*(h-.75));g.lineTo(x+o*u,y-u*h);g.lineTo(x+(o+.62)*u,y-u*(h-.75));g.lineTo(x+(o+.62)*u,y+u*.4);g.closePath();g.fill();g.stroke()}
      g.beginPath();g.rect(x-u*2,y+u*.1,u*4,u*.85);g.fill();g.stroke();g.fillStyle=ink;g.beginPath();g.rect(x-u*.3,y+u*.35,u*.6,u*.6);g.fill();if(own==='party'){g.fillStyle='#1f7f73';g.beginPath();g.moveTo(x,y-u*1.75);g.lineTo(x,y-u*2.9);g.lineTo(x+u,y-u*2.5);g.lineTo(x,y-u*2.15);g.fill();g.stroke()}}
    else if(s.k==='stronghold'){const dead=Heralds.dead(Heralds.key(s)),u=5.5*d;g.fillStyle=dead?'#9c9284':'#8a2a22';g.beginPath();g.rect(x-u,y-u*.6,u*2,u*1.4);g.fill();g.stroke();
      for(const o of[-u,u-u*.7]){g.beginPath();g.rect(x+o,y-u*1.5,u*.7,u*1);g.fill();g.stroke()}if(dead){g.strokeStyle='#f6eed8';g.lineWidth=2*d;g.beginPath();g.moveTo(x-u,y-u);g.lineTo(x+u,y+u*.8);g.moveTo(x+u,y-u);g.lineTo(x-u,y+u*.8);g.stroke()}}
    else if(s.k==='spire'){const u=7*d,won=Endgame.won();g.fillStyle=won?'#6b625a':'#1b1820';g.beginPath();g.moveTo(x-u*.8,y+u);g.lineTo(x-u*.2,won?y-u*.4:y-u*2.6);g.lineTo(x+u*.2,won?y-u*.1:y-u*2.6);g.lineTo(x+u*.8,y+u);g.closePath();g.fill();g.stroke();
      if(!won){g.fillStyle='rgba(255,230,160,.9)';g.beginPath();g.arc(x,y-u*1.2,1.6*d,0,TAU);g.fill()}}
    else if(s.k==='home'){const u=6*d;g.fillStyle='#f0cf72';g.beginPath();g.moveTo(x-u,y+u*.7);g.lineTo(x,y-u*.8);g.lineTo(x+u,y+u*.7);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(x,y-u*.8);g.lineTo(x,y-u*2);g.stroke();g.fillStyle='#c9302a';g.beginPath();g.moveTo(x,y-u*2);g.lineTo(x+u*.9,y-u*1.65);g.lineTo(x,y-u*1.3);g.fill()}
    else if(s.k==='tam'){const u=5*d;for(const[a,b]of[[-.9,.5],[.9,.5],[0,0]]){g.fillStyle=a?'#4f6b44':'#5f8050';g.beginPath();g.moveTo(x+a*u,y+b*u-u*1.7);g.lineTo(x+a*u+u*.85,y+b*u+u*.6);g.lineTo(x+a*u-u*.85,y+b*u+u*.6);g.closePath();g.fill();g.stroke()}}
    else if(Places.w(s.k)&&Places.w(s.k).icon)Places.w(s.k).icon(g,x,y,5*d);
    else if(s.k==='nan'){const u=5*d;g.fillStyle='#6f93a4';g.beginPath();g.ellipse(x,y+u*.7,u*1.7,u*.7,0,0,TAU);g.fill();g.stroke();g.fillStyle='#c79a4a';g.beginPath();g.moveTo(x-u*.8,y+u*.3);g.quadraticCurveTo(x-u*.5,y-u*1.5,x,y-u*1.5);g.quadraticCurveTo(x+u*.5,y-u*1.5,x+u*.8,y+u*.3);g.closePath();g.fill();g.stroke()}
    else if(s.k==='oda'){const u=5*d;g.fillStyle='#e9c98a';g.beginPath();g.moveTo(x-u*1.1,y+u);g.lineTo(x-u*1.1,y-u*.4);g.lineTo(x-u*.1,y-u*1.4);g.lineTo(x+u*.9,y-u*.4);g.lineTo(x+u*.9,y+u);g.closePath();g.fill();g.stroke();g.fillStyle='#8fb9c4';g.beginPath();g.arc(x+u*1.2,y+u*.3,u*.85,0,TAU);g.fill();g.stroke();g.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/4;g.moveTo(x+u*1.2+Math.cos(a)*u*.85,y+u*.3+Math.sin(a)*u*.85);g.lineTo(x+u*1.2-Math.cos(a)*u*.85,y+u*.3-Math.sin(a)*u*.85)}g.stroke()}
    else if(s.k==='landmark'){const u=5.4*d;g.fillStyle=Marks.seen().includes(s.mark)?'#d9a441':'#b9b09a';g.beginPath();for(let i=0;i<10;i++){const q=i/10*TAU,r=i%2?u*.48:u*1.15;g.lineTo(x+Math.sin(q)*r,y-Math.cos(q)*r)}g.closePath();g.fill();g.stroke()}
    else if(s.k==='outpost'){const u=4.6*d,own=Posts.mine(s);if(own){g.fillStyle='rgba(95,212,196,.35)';g.beginPath();g.arc(x,y-u*.2,u*1.9,0,TAU);g.fill()}g.fillStyle=own?'#f0cf72':'#efe6d2';g.beginPath();g.moveTo(x-u,y+u*.8);g.lineTo(x,y-u*.7);g.lineTo(x+u,y+u*.8);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(x,y-u*.7);g.lineTo(x,y-u*2);g.stroke();g.fillStyle=own?'#1f7f73':'#8a2a22';g.beginPath();g.rect(x,y-u*2,u*1.1,u*.7);g.fill();g.stroke()}
    else if(s.k==='waystone'){const u=5*d,lit=Ways.isLit(s);if(lit){g.fillStyle='rgba(95,212,196,.35)';g.beginPath();g.arc(x,y-u*.2,u*1.9,0,TAU);g.fill()}g.fillStyle=lit?'#3fb5a5':'#a39d90';g.beginPath();g.moveTo(x-u*.6,y+u);g.lineTo(x-u*.4,y-u*1.3);g.lineTo(x+u*.4,y-u*1.5);g.lineTo(x+u*.6,y+u);g.closePath();g.fill();g.stroke()}
    else if(s.k==='gate'){const u=4.5*d;g.fillStyle='#d8c79e';g.beginPath();g.rect(x-u,y-u,u*2,u*1.8);g.fill();g.stroke()}
    else{g.fillStyle='rgba(59,44,28,.75)';g.beginPath();g.arc(x,y,2.4*d,0,TAU);g.fill()}},
  compass(g,d){const x=34*d,y=40*d,r=20*d;g.save();g.translate(x,y);g.fillStyle='rgba(246,238,216,.85)';g.beginPath();g.arc(0,0,r*1.15,0,TAU);g.fill();g.strokeStyle='#3b2c1c';g.lineWidth=1.2*d;g.stroke();
    for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle=i===3?'#a8322a':'#3b2c1c';g.beginPath();g.moveTo(0,-r);g.lineTo(r*.22,0);g.lineTo(-r*.22,0);g.closePath();g.fill()}
    g.restore();g.fillStyle='#a8322a';g.font=`bold ${12*d}px Georgia`;g.textAlign='center';g.fillText('N',x,y-r*1.25-2*d)},
  scale(g,d){const cv=$('towerMap'),m=this.mpp(),want=110*d*m,opts=[50,100,250,500,1000,2000],len=opts.reduce((a,b)=>Math.abs(b-want)<Math.abs(a-want)?b:a),px=len/m,x=14*d,y=cv.height-18*d;
    g.fillStyle='rgba(246,238,216,.85)';g.fillRect(x-6*d,y-16*d,px+40*d,24*d);g.strokeStyle='#3b2c1c';g.lineWidth=2*d;g.beginPath();g.moveTo(x,y);g.lineTo(x+px,y);g.moveTo(x,y-5*d);g.lineTo(x,y+3*d);g.moveTo(x+px,y-5*d);g.lineTo(x+px,y+3*d);g.stroke();
    g.fillStyle='#3b2c1c';g.font=`${11*d}px Georgia`;g.textAlign='left';g.fillText(len>=1000?(len/1000)+' km':len+' m',x+px+5*d,y+4*d)},
  // ----- reading the map: what is under the pointer -----
  // where each order's pin stands on screen; orders at the same place fan out side by side so each can be tapped
  pins(){const d=this.dpr||1,out=[],seen=[];for(const m of Missions.list()){if(m.k==='lib'&&!Missions.libShow(m))continue;const sp=m.k==='spy'&&Missions.phase(m.id)>0,wx=sp?m.sx:m.x,wz=sp?m.sz:m.z;
      const n=seen.filter(q=>Math.hypot(q[0]-wx,q[1]-wz)<25).length;seen.push([wx,wz]);const[x,y]=this.toS(wx,wz);out.push({m,x:x+(n?(n%2?1:-1)*Math.ceil(n/2)*17*d:0),y})}return out},
  under(sx,sy){const W=NL.W,d=this.dpr||1;let best=null,bd=16*d;for(const s of W.sites){if(s.k!=='village'&&s.k!=='town'&&s.k!=='stronghold'&&s.k!=='spire'&&s.k!=='home'&&s.k!=='waystone'&&s.k!=='outpost'&&s.k!=='landmark'&&this.zoom<3)continue;const[x,y]=this.toS(s.x,s.z),dd=Math.hypot(x-sx,y-sy);if(dd<bd){bd=dd;best={s}}}
    for(const p of this.pins()){const dd=Math.hypot(p.x-sx,p.y-10*d-sy);if(dd<bd){bd=dd;best={m:p.m}}}
    if(best)return best;const[x,z]=this.toW(sx,sy);if(x<W.X0||x>W.X1||z<W.Z0||z>W.Z1)return null;return{t:W.terrAt(x,z),b:W.biome(x,z),g:Giant.on(W,x,z)}},
  // the place picked for travel: a ring around it
  ring(g,s,d){if(this.sel!==s)return;const[x,y]=this.toS(s.x,s.z);g.save();g.strokeStyle='#1f7f73';g.lineWidth=2.4*d;g.setLineDash([5*d,3*d]);g.beginPath();g.arc(x,y-2*d,13*d,0,TAU);g.stroke();g.restore()},
  describe(u){const W=NL.W,own=t=>t.owner==='party'?"the Wardens' land":t.owner==='contested'?'contested land':"G.P.T.'s land";
    if(u.m){const m=u.m;return`<b>${esc(m.title)}</b><br>${twHelp(m)}`}
    if(u.s&&W.ru===2&&(u.s.k==='village'||u.s.k==='town')){const s=u.s,o=W.terrAt(s.x,s.z).owner,big=s.k==='town';return`<b>${esc(s.name)}</b><br>${Raid.on(s)?`Under attack! ${Missions.phase(Raid.now().id)?'The fight is on':Raid.clock(Raid.now())+' left to get there'}`:o==='party'?(big?'Free. It has a shop, and you can travel here':'Free'):o==='contested'?`Still fighting back. Go in and help them`:`G.P.T. holds it. ${big?'Go in through a gate':'Walk in'} to free it`} \u00b7 ${big?'Big town':'Village'} \u00b7 ${BIO_NAME[W.biome(s.x,s.z)]}${Story.tip(s)}`}
    if(u.s){const s=u.s,t=W.terrAt(s.x,s.z);let line='';if(s.k==='village'){const st=Burn.state(s);line={burning:`Under attack! ${Burn.timeLeft(s)} left to beat the torch crew`,ash:Endgame.won()?'Burned down. It can be raised again.':'Burned down',saved:'Saved for good',rebuilt:'Raised again',untouched:'G.P.T. will attack it one day',safe:'Safe on our land'}[st]||'A village';if(t.owner==='contested'&&st!=='burning'&&!Endgame.won())line+='. Walk in and beat the horde to liberate it'}
      else if(s.k==='tam')line=Tam.p('tam')?'Tam Larkspur carves whistles here':'Somebody whistles in here at night';else if(s.k==='nan')line=Nan.p('nan')?'Nan Teasel runs the ferry here':'Somebody rings one bell here, once a night';else if(Places.w(s.k))line=Places.w(s.k).line?Places.w(s.k).line():'';else if(s.k==='oda')line=Oda.p('oda')?'Dame Oda Quince bakes here':'Somebody here bakes a lot of bread';else if(s.k==='stronghold')line=Heralds.dead(Heralds.key(s))?'Its Herald has fallen':'A Herald holds it';else if(s.k==='spire')line=Endgame.won()?'Fallen':'The Grand Plague Tyrant';else if(s.k==='home')line='The Warden Camp: you start here. You can travel here';else if(s.k==='outpost')line=Posts.line(s);else if(s.k==='waystone')line=Ways.isLit(s)?'Lit. You can travel here':'Not lit yet: walk up to it and press E';
      if(s.k==='landmark'){const f=Giant.knows(s),v=Marks.seen().includes(s.mark);return`<b>${f?esc(s.name):'Something stands here'}</b><br>${v?'A landmark you have found':f?'Seen from the telescope. Nobody has been there yet':'A landmark nobody in your boots has seen yet'} \u00b7 ${BIO_NAME[W.biome(s.x,s.z)]}`}
      if(!line&&s.k!=='village')line=BIO_NAME[W.biome(s.x,s.z)];else line+=` \u00b7 ${BIO_NAME[W.biome(s.x,s.z)]}`;
      return`<b>${esc(s.name)}</b><br>${line?line+' \u00b7 ':''}${own(t)}`}
    if(u.g)return`<b>${esc(W.giant.name)}</b><br>A ${GIANT_WHAT[W.giant.kind]}. ${save.nl.top?'You have stood at the top':'The dotted path goes to the top'} \u00b7 ${BIO_NAME[u.b]}`;
    return`<b>${esc(u.t.name)}</b><br>${BIO_NAME[u.b]} \u00b7 ${own(u.t)}`},
  showTip(sx,sy,u){const el=$('twTip');if(!u){this.hideTip();return}const k=$('towerMap').width/($('towerMap').getBoundingClientRect().width||1);el.innerHTML=this.describe(u);el.style.left=(sx/k+14)+'px';el.style.top=(sy/k+10)+'px';el.classList.remove('hidden')},
  hideTip(){const el=$('twTip');if(el)el.classList.add('hidden')},
  // a tap on the map: show what is there, and track it if it is an order
  pick(sx,sy){if(!this.base)return null;const u=this.under(sx,sy);this.showTip(sx,sy,u);if(u&&u.m){Missions.track=u.m.id;Missions.off=false;Missions.manual=true;Missions.hud();this.side()}
    // a lit waystone or the camp: offer to travel there (anything else clears the offer)
    const tp=u&&u.s&&(u.s.k==='home'||u.s.k==='waystone'||u.s.k==='outpost'||u.s.k==='town')&&Ways.isLit(u.s)?u.s:null;if(tp!==this.sel){this.sel=tp;this.side();this.draw()}return u},
  // ----- the side panel: Orders and Party -----
  side(){const c=Party.cur(),r=Party.rec,vis=Party.visiting(),el=$('towerSide');let h=`<div class="tw-tabs"><button data-tab="orders" class="${this.tab==='orders'?'on':''}">Orders</button><button data-tab="party" class="${this.tab==='party'?'on':''}">Party</button></div>`;
    // visiting a friend's war: the offer to join stays in view, whichever tab is open
    if(vis)h+=`<div class="tw-visit"><span>You are a guest in <b>${esc(c.name)}</b>.</span><button class="btn pri" id="twJoin">Join this party</button></div>`;
    if(this.sel){const s=this.sel,why=Ways.why(),dd=NLH.on?Math.round(Math.hypot(s.x-P.x,s.z-P.z)):null;
      h+=`<div class="tw-travel"><span><b>${esc(s.k==='home'?'Warden Camp':s.name)}</b><small>${why?esc(why):dd!=null?(dd>999?(dd/1000).toFixed(1)+' km':dd+' m')+' away':'Fast travel'}</small></span><button class="btn pri" id="twGo"${why?' disabled':''}>Travel here</button></div>`}
    const left=CLOCK_MAX-c.clock,won=c.won!=null;
    {const lf=$('lgFront');if(lf)lf.lastChild.nodeValue=NL.W&&NL.W.ru===2?'Edge of our land':'Front line';if(lf)lf.firstChild.style.setProperty('background',NL.W&&NL.W.ru===2?'#186862':'#aa241c','important');const lo=$('lgOurs');if(lo)lo.style.background=NL.W&&NL.W.ru===2?'#8fc4b8':''}
    if(c.ru===2&&!won)h+=`<div class="tw-clockline">${Towns.count()}<small>${Towns.count2()}</small></div>`;
    else h+=`<div class="tw-clockline">${won?'The war is won':left<=0?'The Last Stand':fmtClock(left)+' left'}<small>${won?'':Party.on?'the clock is running':'paused'}</small></div>`;
    if(this.tab==='orders'){const L0=Missions.list(),far=m=>{const sp=m.k==='spy'&&Missions.phase(m.id)>0;return Math.hypot((sp?m.sx:m.x)-P.x,(sp?m.sz:m.z)-P.z)},rg=L0.filter(m=>m.ord!=null||(m.k==='lib'&&Missions.libShow(m)));if(NLH.on)rg.sort((a,b)=>far(a)-far(b));const L=L0.filter(m=>m.ord==null&&m.k!=='lib').concat(rg); // the war's big orders first, then the nearestif(!L.length)h+='<p class="note">No orders right now. Explore.</p>';
      for(const m of L){const[c2,k]=TW_KIND[m.k]||['#333',''],dist=NLH.on?Math.round(Math.hypot(m.x-P.x,m.z-P.z)):null,tr=Missions.track===m.id;
        h+=`<div class="tw-card${tr?' on':''}" data-m="${m.id}"><i style="background:${c2}"></i><div><b>${esc(m.title)}</b><small>${m.k==='raid'&&Raid.now()?`<span class="tw-time">${Missions.phase(m.id)?'Being fought over':Raid.clock(Raid.now())+' left'}</span> \u00b7 `:''}${m.k==='fire'?`<span class="tw-time">${Burn.timeLeft(NL.W.sites.find(q=>q.id===m.site))} left</span> \u00b7 `:''}${m.k==='lib'&&Missions.phase(m.id)?`<span class="tw-time">${Missions.phase(m.id)>m.waves?'Raise the flag':`Wave ${Math.min(m.waves,Missions.phase(m.id))} of ${m.waves}`}</span> \u00b7 `:''}${twHelp(m)}${dist!=null?` \u00b7 ${dist>999?(dist/1000).toFixed(1)+' km':dist+' m'}`:''}</small></div><span>${tr?'Tracking':'Track'}</span></div>`}
      const burn=Burn.burningNow();if(burn.length)h+=`<p class="tw-warn">${burn.map(s=>`${esc(s.name)} is under attack: ${Burn.timeLeft(s)} left`).join('<br>')}</p>`}
    else{
      h+=`<div class="tw-k">${esc(c.name)}</div>`;const online=new Map();for(const a of remotes.values())online.set(a.name,a.w===1?'in the north':'in Kindlewick');
      h+=Object.entries(c.members).sort((a,b)=>b[1].last-a[1].last).map(([k,m])=>`<div class="tw-m"><span>${esc(m.n)}${k===Party.pid()?' (you)':''}</span><small>${k===Party.pid()?'here':online.get(m.n)||fmtAgo(m.last)}</small></div>`).join('');
      const lg=(vis?c.log:r.log).slice(-6).reverse();if(lg.length)h+=`<div class="tw-k">Lately</div>`+lg.map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('')}
    if(el.innerHTML!==h){el.innerHTML=h;el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.tab;this.side()});
      el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{Missions.track=Missions.track===b.dataset.m?null:b.dataset.m;Missions.off=!Missions.track;Missions.manual=true;Missions.hud();this.side();this.draw()});
      const go=$('twGo');if(go)go.onclick=()=>{const s=this.sel;this.sel=null;Ways.go(s)};
      const j=$('twJoin');if(j)j.onclick=()=>{const name=c.name;Party.joinRec(c);toast(`You joined ${name}.${Party.fresh?" You start here at level 1 with the Warden's blade.":''}`);this.side()}}},
  tick(){if(!this.on)return;this.t=(this.t||0)+1;if(this.t%6===0)this.draw();if(this.t%30===0)this.side()}};
// join pixel-edge segments that continue each other into longer lines (far fewer to draw)
function joinSegs(S){const out=[];S.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const byStart=new Map();for(const s of S)byStart.set(s[0]+','+s[1],s);const used=new Set();
  for(const s of S){if(used.has(s))continue;used.add(s);let cur=[...s];for(;;){const n=byStart.get(cur[2]+','+cur[3]);if(!n||used.has(n))break;const sameDir=(n[2]-n[0])*(cur[3]-cur[1])===(n[3]-n[1])*(cur[2]-cur[0]);if(!sameDir)break;used.add(n);cur[2]=n[2];cur[3]=n[3]}out.push(cur)}return out}
// pointer and wheel control of the map, and the hover tooltip
(function(){const cv=$('towerMap');let moved=0;const px=e=>{const r=cv.getBoundingClientRect(),k=cv.width/(r.width||1);return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  // one finger (or the mouse) drags; two fingers pinch to zoom around their midpoint; a tap or click picks
  const pts=new Map();let pinch=null;const mid=()=>{const a=[...pts.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1}};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){/* a pointer already gone */}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){Tower.drag={x:e.clientX,y:e.clientY};moved=0;pinch=null}
    else if(pts.size===2){const m=mid(),[sx,sy]=px({clientX:m.x,clientY:m.y});pinch={d:m.d,zoom:Tower.zoom,w:Tower.toW(sx,sy)};Tower.drag=null;moved=99;Tower.hideTip()}});
  cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pts.size>=2){const m=mid(),[sx,sy]=px({clientX:m.x,clientY:m.y});Tower.zoom=pinch.zoom*m.d/pinch.d;Tower.clampView();const[nx,nz]=Tower.toW(sx,sy);Tower.cx+=pinch.w[0]-nx;Tower.cz+=pinch.w[1]-nz;Tower.clampView();Tower.draw();return}
    const d=Tower.drag;if(!d){if(e.pointerType==='mouse'&&Tower.base){const[sx,sy]=px(e);Tower.showTip(sx,sy,Tower.under(sx,sy))}return}
    const k=cv.width/(cv.getBoundingClientRect().width||1),m=Tower.mpp();Tower.cx-=(e.clientX-d.x)*k*m;Tower.cz-=(e.clientY-d.y)*k*m;moved+=Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;Tower.hideTip();Tower.clampView();Tower.draw()});
  const lift=(e,tap)=>{pts.delete(e.pointerId);if(tap&&Tower.drag&&moved<6&&!pinch){const[sx,sy]=px(e);Tower.pick(sx,sy)}
    if(pts.size===1){const p=[...pts.values()][0];pinch=null;Tower.drag={x:p.x,y:p.y}}else if(!pts.size){Tower.drag=null;pinch=null}};
  cv.addEventListener('pointerup',e=>lift(e,true));cv.addEventListener('pointercancel',e=>lift(e,false));
  cv.addEventListener('pointerleave',()=>Tower.hideTip());
  cv.addEventListener('wheel',e=>{e.preventDefault();const[sx,sy]=px(e),[wx,wz]=Tower.toW(sx,sy);Tower.zoom*=e.deltaY<0?1.2:1/1.2;Tower.clampView();const[nx,nz]=Tower.toW(sx,sy);Tower.cx+=wx-nx;Tower.cz+=wz-nz;Tower.hideTip();Tower.draw()},{passive:false});
  $('twIn').onclick=()=>{Tower.zoom*=1.5;Tower.draw()};$('twOut').onclick=()=>{Tower.zoom/=1.5;Tower.draw()};
  $('twMe').onclick=()=>{if(NLH.on){Tower.cx=P.x;Tower.cz=P.z;Tower.zoom=Math.max(Tower.zoom,3)}else{const h=NL.W.sites.find(s=>s.k==='home');Tower.cx=h.x;Tower.cz=h.z;Tower.zoom=3}Tower.draw()};
  $('twClose').onclick=()=>Tower.close();addEventListener('resize',()=>{if(Tower.on)Tower.draw()})})();

/* the party screen on the title menu */
const partyUI={
  open(){Party.member();show('partyWrap',true);this.armed=false;this.render()},
  close(){show('partyWrap',false)},
  render(){if($('partyWrap').classList.contains('hidden'))return;const r=Party.rec,left=CLOCK_MAX-r.clock;
    $('pyName').value=document.activeElement===$('pyName')?$('pyName').value:r.name;$('pyCode').textContent=r.code;const v2=r.ru===2;$('pyClockL').textContent=v2?'Played':'Time left';$('pyClock').textContent=v2?fmtClock(r.clock):left<=0?'0h 00m':fmtClock(left);
    $('pyAbout').textContent=v2?'One map, shared by everyone in this world. Free its towns and villages in any order. There is no time limit.':'One map and one 50-hour clock, shared by everyone in this world. The clock only runs while someone is in the Northlands. This is an older world, so it keeps its own rules: found a new world to play with seven big towns, land you claim in any order, and no clock.';
    const st={off:'Kept on this computer. Friends join it with the code while you play it.',connecting:'Connecting to the party server\u2026',
      on:'Shared online: everyone in this world sees the same map, clock and log, even on different nights.',failed:'The party server could not be reached, so this computer\u2019s copy is used for now.'}[Party.fbState];
    $('pyState').textContent=st;
    const ms=Object.entries(r.members).sort((a,b)=>b[1].last-a[1].last);
    $('pyMembers').innerHTML=ms.map(([k,m])=>`<div><span>${esc(m.n)}${k===Party.pid()?' (you)':''}</span><small style="margin-left:auto">${k===Party.pid()?'here now':fmtAgo(m.last)} \u00b7 ${fmtClock(m.north||0)} north</small></div>`).join('');
    $('pyLog').innerHTML=r.log.slice(-6).reverse().map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('')||'<p class="note">Nothing yet.</p>';
    show('pyEnd',r.won!=null);
    $('pyLeave').textContent=this.armed?'Sure? You start it at level 1 (this world stays in your list)':'Found a new world'}};
$('mParty').onclick=()=>{Snd.init();partyUI.open()};$('pyClose').onclick=()=>{partyUI.close();if(typeof coopRender==='function')coopRender()};$('pyEnd').onclick=()=>{partyUI.close();endCard()};
$('pyName').onchange=()=>{Party.rename($('pyName').value);partyUI.render();updateSaveLine()};
$('pyCopy').onclick=()=>{try{navigator.clipboard.writeText(Party.rec.code);$('pyCopy').textContent='Copied'}catch(e){}};
$('pyLeave').onclick=()=>{if(!partyUI.armed){partyUI.armed=true;partyUI.render();return}partyUI.armed=false;const old=Party.leave();Tower.base=null;Tower.seed=0;NL.W=null;toast(`You founded a new world. ${old} stays in your list.`);partyUI.render();updateSaveLine()};

/* "while you were away": shown once when you start playing, if friends did things since you were last here */
function awayCard(){const ev=Party.away();Party.seenAt=Date.now();if(!ev)return;
  $('awayList').innerHTML=ev.reverse().map(e=>`<div class="tw-l"><b>${esc(e.who)}</b> ${esc(e.txt)} <small>${fmtAgo(e.t)}</small></div>`).join('');
  $('awayClock').textContent=Party.rec.ru===2?'':fmtClock(CLOCK_MAX-Party.rec.clock)+' left on the clock';show('awayWrap',true)}
$('awayClose').onclick=()=>{show('awayWrap',false);canvas.focus()};
