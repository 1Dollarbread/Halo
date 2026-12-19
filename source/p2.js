/* =====================================================================
   HALLOWED WARD · CHAPTER ONE: KINDLEWICK
   One self-contained file. Sections, in order:
   CONFIG · CORE (math, save, audio) · RENDER (renderer, sky, light)
   KIT (low-poly geometry) · TERRAIN · WORLD (Kindlewick) · CHARACTERS
   PLAY (player, dummies, villagers, trial, dialogue) · NET · UI · FLOW
   LOOP · BOOT. A later chapter adds a region builder next to
   buildKindlewick(), its villagers to NPC_DEFS and its quests next to TRIAL.
   ===================================================================== */
/* =====================================================================
   CONFIGURATION: edit these before deploying
   ===================================================================== */
const CFG={
  PEER_PREFIX:'hallowed-ward-v1-',
  PEERJS_URL:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
};

const $=id=>document.getElementById(id);
const bootMsg=(t,p)=>{$('bootText').textContent=t;if(p!=null)$('bootBar').style.width=Math.round(p*100)+'%'};
const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
addEventListener('error',e=>{if(!$('boot').classList.contains('gone'))bootMsg('Something went wrong: '+(e.message||'unknown error'))});

/* ===================== math, noise ===================== */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const angD=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const dampAng=(a,b,l,dt)=>a+angD(a,b)*(1-Math.exp(-l*dt));
const easeOut=t=>1-(1-t)**3, easeIn=t=>t*t*t, easeIO=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2;
const rnd1=(v,d=1)=>{const m=10**d;return Math.round(v*m)/m};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function simplex(seed){
  const R=mulberry(seed),p=new Uint8Array(512),perm=[...Array(256).keys()];
  for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
  for(let i=0;i<512;i++)p[i]=perm[i&255];
  const G=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],F2=.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6;
  return(x,y)=>{
    const s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),t=(i+j)*G2,x0=x-(i-t),y0=y-(j-t);
    const i1=x0>y0?1:0,j1=1-i1,x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;let n=0;
    let t0=.5-x0*x0-y0*y0;if(t0>0){const g=G[p[ii+p[jj]]&7];t0*=t0;n+=t0*t0*(g[0]*x0+g[1]*y0)}
    let t1=.5-x1*x1-y1*y1;if(t1>0){const g=G[p[ii+i1+p[jj+j1]]&7];t1*=t1;n+=t1*t1*(g[0]*x1+g[1]*y1)}
    let t2=.5-x2*x2-y2*y2;if(t2>0){const g=G[p[ii+1+p[jj+1]]&7];t2*=t2;n+=t2*t2*(g[0]*x2+g[1]*y2)}
    return 70*n};
}
const fbm=(n,x,y,o)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*n(x*f,y*f);f*=2.03;a*=.5}return s};
const NA=simplex(11),NB=simplex(23),NC=simplex(41);
function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-ax-dx*t,pz-az-dz*t)}
function polyDist(x,z,L){let m=1e9;for(let i=0;i<L.length-1;i++){const d=segDist(x,z,L[i][0],L[i][1],L[i+1][0],L[i+1][1]);if(d<m)m=d}return m}

/* ===================== save ===================== */
// Key and fields are unchanged from the first release, so earlier saves load as they are.
const SAVE_KEY='hallowed-ward.save.v1';
const QUAL_DEF=(matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<560)?0:1;
const defCh1=()=>({tut:0,intro:false,reward:false,done:false,hits:0,dodges:0,t0:0});
const defCh2=()=>({stage:-1,tries:0,wins:0,ledger:false,mt:{}});
const defSave=()=>({name:'Warden',made:false,spins:5,spinGift:false,attrs:{vit:0,end:0,ins:0,pre:0},level:1,remedy:0,cleared:0,best:0,settings:{q:QUAL_DEF,sens:1,vol:.8,inv:false,shake:true},ch1:defCh1(),ch2:defCh2()});
let save=defSave();
function mergeSave(s){const d=defSave();return Object.assign(d,s,{attrs:Object.assign(d.attrs,s.attrs||{}),settings:Object.assign(d.settings,s.settings||{}),ch1:Object.assign(defCh1(),s.ch1||{}),ch2:Object.assign(defCh2(),s.ch2||{})})}
function loadSave(extra){
  try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&typeof s==='object')save=mergeSave(s)}catch(e){}
  if(extra&&extra.save&&typeof extra.save==='object'){try{save=mergeSave(extra.save)}catch(e){}}
  save.look=fixLook(save.look);save.spins=clamp(save.spins|0,0,99)
}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}

const QUAL=[
  {pr:1,shadow:1024,grass:9000,tile:36,rays:0,msaa:0,motes:400,lights:false},
  {pr:1.5,shadow:2048,grass:26000,tile:50,rays:36,msaa:4,motes:900,lights:true},
  {pr:2,shadow:4096,grass:48000,tile:62,rays:52,msaa:4,motes:1500,lights:true}];
const QS=()=>QUAL[clamp(save.settings.q|0,0,2)];

/* ===================== audio ===================== */
const CHORDS=[[146.83,174.61,220,293.66],[116.54,146.83,174.61,233.08],[174.61,220,261.63,349.23],[130.81,164.81,196,261.63]];
const ARP=[0,1,2,3,2,1,2,3],PENTA=[293.66,349.23,392,440,523.25,587.33,698.46];
// night: low and open; the fight: D minor pulse; the vision: glassy and high
const NCH=[[73.42,110,146.83,174.61],[65.41,98,130.81,155.56],[58.27,87.31,116.54,146.83],[61.74,92.5,123.47,146.83]],NPENTA=[220,261.63,293.66,349.23,392,440];
const BCH=[[146.83,174.61,220,261.63],[138.59,164.81,207.65,246.94],[116.54,146.83,174.61,220],[130.81,155.56,196,233.08]],VPENTA=[880,987.77,1174.66,1318.51,1567.98,1760];
const Snd={ctx:null,mMode:null,
  init(){
    if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{const c=this.ctx=new C();this.master=c.createGain();this.master.gain.value=save.settings.vol;this.master.connect(c.destination);
    const len=c.sampleRate*2.6|0,ir=c.createBuffer(2,len,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8)}
    this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.5;this.rev.connect(rg);rg.connect(this.master);
    const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;this.nb=nb;
    this.ambient();this.nextBeat=0;this.beat=0}catch(e){this.ctx=null}
  },
  setVol(v){if(this.master)this.master.gain.value=v},
  out(g,wet){g.connect(this.master);if(wet>0){const w=this.ctx.createGain();w.gain.value=wet;g.connect(w);w.connect(this.rev)}},
  noise(dur,f0,f1,q,vol,type='bandpass',wet=.25,delay=0){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,s=c.createBufferSource();s.buffer=this.nb;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);this.out(g,wet);s.start(t,Math.random());s.stop(t+dur+.05)},
  tone(type,f0,f1,dur,vol,wet=.25,delay=0){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);this.out(g,wet);o.start(t);o.stop(t+dur+.05)},
  swell(f,delay,d,v){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.45);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);this.out(g,.85);o.start(t);o.stop(t+d+.05)},
  swing(h){this.noise(h?.34:.22,h?900:1600,h?260:520,1.1,h?.45:.3,'bandpass',.15)},
  straw(h,v=1){this.noise(h?.24:.15,1100,260,.7,(h?.5:.34)*v,'lowpass',.1);this.tone('sine',h?105:150,48,.2,(h?.55:.35)*v,.06)},
  clang(v=1){this.tone('triangle',1400,1300,.35,.12*v,.3);this.tone('sine',2100,2000,.3,.08*v,.3)},
  roll(){this.noise(.38,700,180,.7,.22,'lowpass',.08)},
  step(){this.noise(.07,500,200,.8,.05,'lowpass',0)},
  heal(){[880,1320,1760].forEach((f,i)=>this.tone('sine',f,f*1.01,1.2,.1,.6,i*.07))},
  diag(){this.tone('sine',280,1300,.65,.22,.7);this.tone('triangle',420,1900,.75,.1,.7,.05)},
  cure(){[523,659,784,1047].forEach((f,i)=>this.tone('sine',f,f,1.6,.07,.8,i*.09))},
  hurt(){this.tone('sawtooth',230,90,.25,.2,.2);this.noise(.16,1300,400,1,.3)},
  whoosh(){this.noise(.48,380,1900,1.3,.32,'bandpass',.2)},
  creak(){this.tone('sawtooth',90,70,.5,.05,.2);this.noise(.5,300,200,4,.08,'bandpass',.1)},
  chime(){[784,988,1319].forEach((f,i)=>this.tone('sine',f,f,1.5,.08,.8,i*.09))},
  talk(){this.tone('sine',540,500,.09,.05,.25)},
  death(){this.tone('sine',110,38,2.8,.6,.7);this.tone('triangle',220,70,2.4,.15,.7)},
  bell(){[392,587,784].forEach((f,i)=>this.tone('sine',f,f,2.4,.09,.9,i*.12))},
  // phase two: the night, the Prodrome, the Symptoms
  boom(){this.tone('sine',92,26,2.4,.7,.5);this.noise(1.8,900,60,.6,.6,'lowpass',.5);this.noise(.5,3200,400,.8,.25,'bandpass',.4)},
  rumble(){this.tone('sine',46,36,4.2,.32,.6);this.noise(4,180,90,.7,.2,'lowpass',.5)},
  launch(i=0){const f=180+i*22;this.tone('sine',72,38,.9,.32,.4);this.noise(1.4,400,3200,2,.1,'bandpass',.5,.05);this.tone('triangle',f*4,f*8,1.4,.025,.7,.1)},
  seal(){this.tone('sawtooth',110,55,1.2,.1,.5);this.noise(1,2400,300,3,.14,'bandpass',.5);[523,622,740].forEach((f,i)=>this.tone('sine',f,f*.98,1.6,.045,.8,i*.05))},
  screech(){this.tone('sawtooth',1300,620,.35,.06,.3);this.noise(.3,4200,1600,6,.12,'bandpass',.2)},
  chargeUp(){this.tone('sine',180,720,.9,.12,.6);this.tone('triangle',360,1440,.9,.05,.6);this.noise(.9,300,2600,4,.08,'bandpass',.4)},
  roar(){this.tone('sawtooth',140,68,1.8,.2,.5);this.tone('sawtooth',212,96,1.7,.11,.5);this.noise(1.8,700,180,1.2,.3,'bandpass',.5);this.tone('sine',1800,900,1.2,.03,.8)},
  crack(){this.noise(.25,5000,1800,1.5,.35,'highpass',.3);this.tone('square',90,40,.3,.1,.2)},
  shardFly(){this.noise(.3,2400,5200,4,.07,'bandpass',.15)},
  slam(){this.tone('sine',110,30,1,.65,.4);this.noise(.8,1200,80,.7,.55,'lowpass',.4)},
  glyphArm(){this.tone('sine',660,990,.5,.06,.7);this.tone('sine',1320,1980,.5,.03,.7)},
  zap(){this.noise(.22,6000,900,1,.3,'highpass',.3);this.tone('sawtooth',900,90,.25,.1,.3)},
  glass(h){this.noise(h?.32:.2,h?3200:4200,h?1200:2200,2,h?.36:.24,'bandpass',.25);this.tone('triangle',h?1800:2400,h?1500:2100,.4,.05,.5)},
  shatter(){for(let i=0;i<6;i++)this.noise(.4+Math.random()*.4,3000+Math.random()*3000,900,2,.2,'bandpass',.5,i*.06);this.tone('sine',220,55,1.6,.38,.6)},
  tick(){this.tone('triangle',2600+Math.random()*900,2400,.07,.03,.2)},
  chord(){[392,494,587,740].forEach((f,i)=>{this.tone('sine',f,f,1.8,.05,.85,i*.03);this.tone('sine',f*1.006,f*1.006,1.8,.04,.85,i*.03)})},
  beam(){this.tone('sawtooth',220,440,1,.05,.5);this.tone('sine',880,1760,1,.05,.6);this.noise(1,1000,4000,3,.08,'bandpass',.5)},
  horn(k=0){const f=[196,233.08,261.63][k%3];this.tone('sawtooth',f,f*.97,1.1,.16,.6);this.tone('square',f*1.5,f*1.45,1,.04,.6);this.noise(.9,800,400,2,.12,'bandpass',.5)},
  frost(){this.noise(1.2,7000,2500,3,.18,'bandpass',.6);[1568,2093,2637].forEach((f,i)=>this.tone('sine',f,f,1,.03,.8,i*.08))},
  pop(){this.tone('sine',300+Math.random()*200,90,.18,.1,.3);this.noise(.12,1600,500,1.5,.12,'bandpass',.2)},
  thunder(){this.noise(2.6,1400,60,.5,.6,'lowpass',.6);this.noise(.2,6000,2000,1,.4,'highpass',.3);this.tone('sine',60,30,2,.4,.5)},
  forget(){this.tone('sine',440,110,2.2,.12,.9);this.tone('sine',443,112,2.2,.1,.9);this.noise(2,3000,200,1,.06,'lowpass',.8)},
  thud(){this.tone('sine',80,36,.6,.5,.3);this.noise(.3,600,120,.8,.25,'lowpass',.2)},
  crystal(){[1760,2217.46,2637,3520].forEach((f,i)=>this.tone('sine',f,f*.995,1.1,.04,.7,i*.04));this.noise(.6,5000,2000,4,.1,'bandpass',.4)},
  gpt(){const f=[620,740,880][(Math.random()*3)|0];this.tone('square',f,f,.05,.022,.15);this.tone('sine',f*2,f*2,.05,.018,.15)},
  ambient(){const c=this.ctx;const s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=480;const g=c.createGain();g.gain.value=.05;const l=c.createOscillator();l.frequency.value=.06;const lg=c.createGain();lg.gain.value=240;l.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(this.master);s.start();l.start();
    const dg=c.createGain();dg.gain.value=.012;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=240;df.connect(dg);dg.connect(this.master);const w=c.createGain();w.gain.value=.4;dg.connect(w);w.connect(this.rev);
    [73.4,110,146.8].forEach(fr=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fr;o.detune.value=(Math.random()-.5)*14;o.connect(df);o.start()});this.drone=dg},
  pluck(f,t,v){this.tone('triangle',f,f*.997,1.9,v,.75,t);this.tone('sine',f*2,f*2,1.1,v*.32,.75,t)},
  // music beds: 'intro' (prologue arpeggio), 'village' (sparse plucks), null (silence)
  music(mode){const c=this.ctx;if(!c)return;if(mode!==this.mMode){this.mMode=mode;this.nextBeat=0;this.beat=0}if(!mode)return;
    if(!this.nextBeat||this.nextBeat<c.currentTime)this.nextBeat=c.currentTime+.1;
    while(this.nextBeat<c.currentTime+.25){const t=this.nextBeat-c.currentTime,b=this.beat++;
      if(mode==='intro'){const ch=CHORDS[Math.floor(b/8)%4];this.pluck(ch[ARP[b%8]]*(b%16>=8?2:1),t,.06);if(b%8===0){ch.slice(0,3).forEach(f=>this.swell(f,t,4.6,.028));this.tone('triangle',ch[0]/2,ch[0]/2,4.2,.08,.5,t)}this.nextBeat+=.56}
      else if(mode==='night'){if(Math.random()<.2)this.pluck(NPENTA[Math.floor(Math.random()*NPENTA.length)],t,.022);if(b%16===0)NCH[Math.floor(b/16)%4].slice(0,3).forEach(f=>this.swell(f,t,13,.016));if(Math.random()<.14)this.tone('sine',3900+Math.random()*500,3800,.05,.005,.1,t);this.nextBeat+=.95}
      else if(mode==='boss'){const ch=BCH[Math.floor(b/32)%4];if(b%4===0)this.tone('sine',82,36,.32,.34,.12,t);if(b%8===6)this.tone('sine',82,40,.2,.2,.12,t);if(b%4===2)this.noise(.1,2600,1300,1.2,.05,'bandpass',.2,t);
        if(b%2===0)this.pluck(ch[(b/2)%4]*(b%16>=8?2:1),t,.03);if(b%32===0){this.tone('sawtooth',ch[0]/2,ch[0]/2,7,.045,.4,t);ch.slice(0,3).forEach(f=>this.swell(f*2,t,7,.01))}this.nextBeat+=.21}
      else if(mode==='vision'){if(Math.random()<.4)this.pluck(VPENTA[Math.floor(Math.random()*VPENTA.length)],t,.018);if(b%10===0)NCH[Math.floor(b/10)%4].forEach(f=>this.swell(f*4,t,9,.009));this.nextBeat+=.6}
      else{if(Math.random()<.32)this.pluck(PENTA[Math.floor(Math.random()*PENTA.length)],t,.03);if(b%20===0)CHORDS[Math.floor(b/20)%4].slice(0,3).forEach(f=>this.swell(f,t,8,.012));this.nextBeat+=.92}}}
};
