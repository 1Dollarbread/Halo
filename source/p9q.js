
/* ===================== pictures, help and the bestiary =====================
   Pics draws a 3D model (an enemy, a weapon, a potion) into a small picture, once, for the bag and the bestiary.
   HudHelp explains the screen: hover or tap a piece of the HUD for one line about it, or press ? (or "Explain the
   screen" in the pause menu) to label every piece at once.
   The bestiary (B, or the pause menu) is a book of every enemy you have met: what it is based on, how it fights and
   how to beat it, with its picture. Enemies you haven't met yet are shown as shadows. */
const Pics={cache:new Map(),scene:null,cam:null,
  setup(){if(this.scene)return;const s=new THREE.Scene();s.background=new THREE.Color(0x17120d);s.add(new THREE.HemisphereLight(0xfff2dc,0x3a2c1c,1.4));
    const d=new THREE.DirectionalLight(0xffffff,2.4);d.position.set(2,4,3);s.add(d);const d2=new THREE.DirectionalLight(0xffc890,.9);d2.position.set(-3,1.5,-2);s.add(d2);
    this.scene=s;this.cam=new THREE.PerspectiveCamera(28,1,.05,500)},
  // draw obj (not in any other scene) seen from dir; returns a data URL
  shot(obj,size=128,dir,zoom=1){this.setup();const s=this.scene;if(scene.environment)s.environment=scene.environment;s.add(obj);obj.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(obj),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),r=Math.max(.05,Math.hypot(sz.x,sz.y,sz.z)*.5);
    const v=(dir||new THREE.Vector3(.5,.25,1)).clone().normalize(),dist=r/Math.sin(THREE.MathUtils.degToRad(14))/zoom;this.cam.position.copy(c).addScaledVector(v,dist);this.cam.lookAt(c);
    this.cam.near=dist/30;this.cam.far=dist*4;this.cam.updateProjectionMatrix();
    const R=renderer,dpr=R.getPixelRatio(),px=Math.round(size*dpr),ch=R.domElement.height,vp=new THREE.Vector4(),sc=R.getScissorTest(),old=R.getRenderTarget();R.getViewport(vp);
    let url='';try{R.setRenderTarget(null);R.setViewport(0,0,size,size);R.setScissor(0,0,size,size);R.setScissorTest(true);R.render(s,this.cam);
      const cv=document.createElement('canvas');cv.width=cv.height=px;cv.getContext('2d').drawImage(R.domElement,0,ch-px,px,px,0,0,px,px);url=cv.toDataURL('image/jpeg',.88)}
    catch(e){console.error(e)}finally{R.setScissorTest(sc);R.setViewport(vp);R.setRenderTarget(old);s.remove(obj)}return url},
  // a weapon, shield, potion, arrows or flask
  item(t){const k='i:'+t;if(this.cache.has(k))return this.cache.get(k);let o,dir;
    if(t==='arrows')o=arrowBundle();else if(t==='flask')o=flaskMesh();else if(t.startsWith('pot:'))o=potMesh(t.slice(4));
    else o=wpnMesh(t);
    const W=WPN[t];const g=new THREE.Group();g.add(o);let zoom=1;
    if(W&&W.shield){o.rotation.set(0,0,0);dir=new THREE.Vector3(.35,.15,1)}
    else if(W){o.rotation.set(0,0,-Math.PI/4);if(W.bow)o.rotation.set(0,Math.PI/2,-Math.PI/4);dir=new THREE.Vector3(.6,.15,1);zoom=1.32}
    else{o.rotation.set(0,0,t==='arrows'?Math.PI/4:0);dir=new THREE.Vector3(.4,.35,1)}
    const url=this.shot(g,128,dir,zoom);this.cache.set(k,url);return url},
  // an enemy, built the way the game builds it and stood in its first pose
  foe(type){const k='f:'+type;if(this.cache.has(k))return this.cache.get(k);let url='';
    try{const f=new Foe(type,0,-9000,null,0);f.pose&&f.pose(1/30,0);const root=f.rig&&f.rig.root;if(root){root.parent&&root.parent.remove(root);root.position.set(0,0,0);root.rotation.set(0,.5,0);
        url=this.shot(root,160,new THREE.Vector3(.15,.12,1),1.25);scene.add(root)}f.dispose()}catch(e){console.error(e)}
    this.cache.set(k,url);return url}};
// a tonic flask, for the bag
function flaskMesh(){const g=new THREE.Group();g.add(propMesh([part(ico(.12,1),'#e07a52',{s:[1,1.1,1],v:.04}),part(cyl(.04,.046,.12,6),'#3b1a12',{p:[0,.16,0]}),part(cyl(.05,.05,.04,6),'#c9a45c',{p:[0,.235,0]})]));return g}

/* ----- the HUD, explained ----- */
const HUD_HELP=[
  ['#hpBar','Health','Health. At zero you fall. R drinks a tonic flask to heal.'],
  ['#fpBar','Focus','Focus. F (diagnose) spends it to find an enemy\'s weak point; it comes back slowly.'],
  ['#stBar','Stamina','Stamina. Attacks, rolls, sprinting and blocking use it; it comes back when you ease off.'],
  ['.tl .xpb','XP','Experience. Fill it to go up a level and raise an attribute.'],
  ['.tl .items>span:first-child','Tonic flasks','Tonic flasks left. R drinks one; they refill at the Lantern and at lit waystones.'],
  ['.tl .items>span:nth-child(2)','Level','Your level.'],
  ['#raceTag','Your people','Your people, and the gift they give you.'],
  ['#sts','Effects','What is affecting you: burning (roll to put it out), bleeding, or drowsy (it slows you).'],
  ['#odaPanes','Powers of the five','Each great Warden can lend the party a power. The gold one is Oda\'s Weight, one great blow that breaks any guard. The green one is Tam\'s Ear, which shows every real enemy near you and where it is weak, guides your arrows, and hears far-off things worth finding. The blue one is Nan\'s Hush: a quiet that walks with you for eight seconds. No horns, no calls, no arrows, and nobody notices you. Z uses the lit one, and N changes which is lit.'],
  ['#clock','Your land','How many towns and villages are free. In a world from before 0.12: the war clock, the time left before the Last Stand.'],
  ['#compass','Compass','Which way you face. Gold diamond: your order. Flame: a village under attack. House: the camp. Teal: a lit waystone. Red: the spire. Blue: a friend.','big'],
  ['#obj','Your order','The order you are following, and how far away it is. M opens the map to pick another.','big'],
  ['#party','Your party','The other Wardens with you, and their health.','big'],
  ['#boss','Boss','A boss, and how much health it has left.','big'],
  ['#battle','Battle','A big battle: gold is our side of the front. Push the line north to win.','big'],
  ['#wpn','Weapon','What you hold, and how worn it is. 1 to 5 or X switch weapons; I opens the bag.'],
  ['#gearHud .gs','Shield','Your shield and how worn it is. Hold C to block.'],
  ['#gearHud .gp','Potion','The potion T drinks, and how many you have.'],
  ['#gearHud .gfx','Potion at work','A potion working on you, and the seconds it has left.'],
  ['#horseHud','Your horse',"The horse you're riding: its health (red) and wind (gold). Shift gallops until the wind runs out; E gets off."],['#mealHud','Well fed','A stew from the camp kitchen: more health while it lasts.'],['#newsFeed','Party news','What the rest of your party is doing. When anyone finishes an order, everyone playing gets its XP.']];
const HudHelp={els:[],
  find(el){for(const h of HUD_HELP){const m=el&&el.closest&&el.closest(h[0]);if(m&&$('hud').contains(m))return{el:m,h}}return null},
  tip(hit,ms){const t=$('hudTip');if(!t)return;clearTimeout(this.tm);if(!hit){t.classList.add('hidden');return}t.textContent=hit.h[2];t.classList.remove('hidden');
    const r=hit.el.getBoundingClientRect(),W=innerWidth,H=innerHeight;t.style.maxWidth=Math.min(300,W-24)+'px';t.style.left='0px';t.style.top='0px';
    const tr=t.getBoundingClientRect(),x=clamp(r.left+r.width/2-tr.width/2,12,W-tr.width-12),below=r.bottom+tr.height+10<H*.8;
    t.style.left=Math.round(x)+'px';t.style.top=Math.round(below?r.bottom+8:Math.max(8,r.top-tr.height-8))+'px';if(ms)this.tm=setTimeout(()=>t.classList.add('hidden'),ms)},
  init(){const hud=$('hud');if(!hud||this.ok)return;this.ok=true;
    // only these small pieces take the pointer; everything else on the HUD stays click-through (on a touch screen the
    // big panels stay click-through too, so a swipe that starts on them still turns the camera; ? labels them)
    const st=document.createElement('style');st.textContent=HUD_HELP.filter(h=>!(isTouch&&h[3])).map(h=>'#hud '+h[0]).join(',')+'{pointer-events:auto;cursor:help}';document.head.appendChild(st);
    hud.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!document.pointerLockElement)this.tip(this.find(e.target))});
    hud.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!this.find(e.relatedTarget))this.tip(null)});
    hud.addEventListener('pointerdown',e=>{const h=this.find(e.target);if(h){e.stopPropagation();this.tip(h,4000)}});
    const box=$('hudLabels');box.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const l=e.target.closest('[data-i]');if(l)this.tip(this.els[+l.dataset.i])});
    box.addEventListener('pointerdown',e=>{const l=e.target.closest('[data-i]');if(l){e.preventDefault();this.tip(this.els[+l.dataset.i],4000)}});
    box.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest('[data-i]'))this.tip(null)});$('hudLabelsOk').onclick=()=>this.overlay()},
  labels(){const b=$('hudLabels');return b&&!b.classList.contains('hidden')},
  // every piece on screen labelled at once (? or the pause menu); the game waits while it is up
  overlay(){this.init();const box=$('hudLabels');if(this.labels()){box.classList.add('hidden');this.tip(null);if(Net.mode==='solo'&&!anyPanel())G.paused=false;return}
    const W=innerWidth,Hh=innerHeight,list=$('hudLabelsList');this.els=[];list.innerHTML='';box.classList.remove('hidden');
    for(const hh of HUD_HELP){for(const el of document.querySelectorAll('#hud '+hh[0])){const r=el.getBoundingClientRect();if(!r.width||!r.height||el.closest('.hidden')||getComputedStyle(el).visibility==='hidden'||+getComputedStyle(el).opacity===0)continue;this.els.push({el,h:hh,r});break}}
    // place each label beside its piece, on whichever side covers the fewest other labels and pieces
    const bar=box.querySelector('.hl-bar').getBoundingClientRect(),placed=[{l:bar.left,t:bar.top,r:bar.right,b:bar.bottom}],hit=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
    const rects=this.els.map(e=>({l:e.r.left,t:e.r.top,r:e.r.right,b:e.r.bottom}));
    this.els.forEach((e,i)=>{const sp=document.createElement('span');sp.className='hl';sp.dataset.i=i;sp.textContent=e.h[1];list.appendChild(sp);const w=sp.offsetWidth,h=sp.offsetHeight,r=e.r,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
      const C={l:[r.right+10,cy-h/2],r:[r.left-10-w,cy-h/2],b:[cx-w/2,r.bottom+8],t:[cx-w/2,r.top-8-h]};
      const order=cx<W*.36?['l','b','t','r']:cx>W*.64?['r','b','t','l']:['b','t','l','r'];let best=null;
      order.forEach((k,j)=>{let[x,y]=C[k];x=clamp(x,6,W-w-6);y=clamp(y,6,Hh-h-6);const q={l:x,t:y,r:x+w,b:y+h};let sc=j*40;
        for(const o of placed)sc+=hit(q,o)*300;rects.forEach((o,m)=>{sc+=hit(q,o)*(m===i?30:12)});if(!best||sc<best.sc)best={sc,k,x,y,q}});
      placed.push(best.q);sp.classList.add('hl-'+best.k);sp.style.left=Math.round(best.x)+'px';sp.style.top=Math.round(best.y)+'px'});
    if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock()}};

/* ----- the bestiary ----- */
// for every enemy: what it is based on, how it fights, and how to beat it
const BOOK=[
  ['yes_blade','A goblin footman. The porcelain mask smiles because a Yesman agrees with everything; he wears it on his forehead, where it does the least work.','Two quick cuts, one after the other.','Step back after the second cut and strike while he recovers.'],
  ['yes_spear','A goblin who grew upwards and never stopped. He ties his hair up so that he looks taller still.','A long thrust from three metres away that makes you bleed.','Get inside his reach: up close the pike is slow.'],
  ['yes_shield','A keg of a goblin in mail, with tusks like coat hooks and a kite shield. The smile is painted on the shield.','Slow axe cuts from behind his shield.','His shield stops most blows from the front. Get behind him, or break through with a heavy blow from a mace.'],
  ['yes_archer','A goblin in a deep hood, with a quiver on his back. The eyes of his mask are lit.','Keeps nine to seventeen metres away and shoots.','Close the distance fast: up close he only has a knife. Roll through his arrows, or block them.'],
  ['yes_torch','A scorched goblin in a monk\'s robe with a candle stuck to his hood: the ones who set the villages alight. That glow behind the mask is him.','Swings his torch and sets you burning.','If you catch fire, roll to put it out. Beat a torch crew in time and its village is saved.'],
  ['yes_drum','An ogre in a drummer\'s red coat and a shako three sizes too small. The drum smiles too.','Hardly fights; his drum makes the Yesmen around him stronger.','Take him out first and the squad loses its beat.'],
  ['yes_captain','A hobgoblin warlord in a plumed helm and a red cape. The mask is his visor; the tusks are his own.','Heavy mace swings, and an overhead slam.','Roll the slam, then punish. When the captain falls, most of his squad runs.'],
  ['bandit','A goblin highwayman, the robber of the old roads. He works for himself, so he wears no smile.','Fast knife cuts that make you bleed.','He has little health: a few clean hits finish him.'],
  ['sleeper','A goblin who sleepwalks. He is out cold behind that mask, nightcap and all, and he is still coming this way.','Slow, but the smoke from the censer round his neck makes you drowsy, and drowsy slows you down.','Keep moving and don\'t let two of them catch you at once. He is frail.'],
  ['wolf','A dire wolf with a ruff and amber eyes, sickened by G.P.T.\'s blight.','Hunts in packs; bites make you bleed.','Wounded wolves run. Keep something at your back so the pack can\'t circle you.'],
  ['boar','A bristle-backed tusked boar, like the boars of old hunting tales.','Charges in a straight line from up to seven metres away.','Roll aside from the charge and hit it as it thunders past.'],
  ['gaunt','A starving hound from the deep north, ribs showing, with the smile strapped over its face.','Very fast; its bites make you bleed.','It can\'t turn quickly after a lunge: sidestep and strike.'],
  ['yes_brute','The Cyclops of Greek myth: a one-eyed giant. The mask has two eyeholes, so he wears it as a hat.','Huge overhead slams, and one that hits all around him.','Every swing has a long wind-up. Roll away, then strike his back.'],
  ['pale_knight','An ogre in white steel, broad as a door, with a tower shield and a great helm that knows one expression.','A long spear thrust that makes you bleed, and quick jabs.','His shield stops nearly everything from the front: circle round it, or break through with a heavy blow from a mace.'],
  ['herald_praise','A peacock taller than a house. Half the eyes in his tail are watching you; the other half are smiling, and so are the six masks that circle him.','Pecks from the full height of his neck, leaps to rake you with both feet, and shrieks with his tail thrown wide. He calls a chorus of Yesmen who fight harder while he sings.','Cut down the chorus quickly, then turn on him.'],
  ['herald_ash','A dragon of the old eastern tales, as long as a street and burnt black: horns like burning branches, a furnace behind its ribs, and the smile strapped over its face.','It circles overhead, rears back, then dives to bite and breathe fire. When it climbs high, get clear: it is coming straight down.','Strike when it dives; arrows reach it in the air, anywhere along its body. Roll out of the fire rings, and roll again to put the flames out. In the Hearthworks: let it commit, dodge, and hit it while the teal ring is under its head. The tanks, and any Warden’s power, bring it down.'],
  ['herald_hunger','A bull the size of a barn, starved. The smile is strapped to his forehead; the fire behind his ribs is what he is really like.','Hooks left and right with his horns, which bleeds you and feeds him. When he drops his head and paws the ground, a long charge is coming. He calls wolves when hurt.','Sidestep the charge: he overshoots and has to turn.'],
  ['herald_certainty','The god of being right, carved in marble by someone who only ever carved muscle. The stone has split over his heart, and there is light in the crack.','Hurls bolts from afar. A ward rises that stops everything but heavy blows.','When the ward is up, a heavy attack shatters it.'],
  ['tyrant','A rotting giant in a king\'s crimson and ermine: G.P.T. himself. Half the smile has broken off, and the plague is looking out.','Three phases, each angrier than the last.','Bring down the Heralds first: every Herald still standing makes him stronger.']];
const Book={on:false,sel:null,
  met(){if(!save.book||typeof save.book!=='object')save.book={};return save.book},
  seen(type){if(!BOOK.some(b=>b[0]===type))return;const m=this.met();if(m[type]==null){m[type]=0;persist();if(G.mode==='play'&&NLH.on)toast(`New in the bestiary: ${FOE_DEF[type].n}${isTouch?' (pause menu)':' (B)'}`)}},
  kill(f){if(!f||!BOOK.some(b=>b[0]===f.type)||Math.hypot(f.x-P.x,f.z-P.z)>60)return;const m=this.met();if(m[f.type]==null)this.seen(f.type);m[f.type]=(m[f.type]|0)+1;persist()},
  // enemies close by count as met
  watch(){const now=performance.now();if(now-(this.wt||0)<1000)return;this.wt=now;for(const f of FOES)if(!f.dead&&Math.hypot(f.x-P.x,f.z-P.z)<26&&this.met()[f.type]==null)this.seen(f.type)},
  open(){this.on=true;show('bookWrap',true);if(Net.mode==='solo')G.paused=true;if(document.pointerLockElement)document.exitPointerLock();
    const m=this.met();if(!this.sel||m[this.sel]==null)this.sel=BOOK.map(b=>b[0]).find(t=>m[t]!=null)||null;this.draw()},
  close(){if(!this.on)return;this.on=false;show('bookWrap',false);if(Net.mode==='solo'&&!anyPanel())G.paused=false},
  toggle(){if(this.on)this.close();else if(G.mode==='play'&&!anyPanel())this.open()},
  draw(){const m=this.met(),n=BOOK.filter(b=>m[b[0]]!=null).length;$('bookCount').textContent=`${n} of ${BOOK.length} met`;
    $('bookGrid').innerHTML=BOOK.map(([t])=>{const k=m[t]!=null;return`<button class="bk-tile${t===this.sel?' sel':''}${k?'':' unk'}" data-t="${t}" title="${k?esc(FOE_DEF[t].n):'Not met yet'}">${k?`<img alt="" src="${Pics.foe(t)}">`:'<span>?</span>'}<b>${k?esc(FOE_DEF[t].n):'???'}</b></button>`}).join('');
    $('bookGrid').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(m[b.dataset.t]==null)return;Snd.tick();this.sel=b.dataset.t;this.draw()});
    const e=BOOK.find(b=>b[0]===this.sel),side=$('bookSide');
    if(!e){side.innerHTML='<p class="bg-note">You haven\'t met any enemies yet. They appear here once you see them up close.</p>';return}
    side.innerHTML=`<img class="bk-big" alt="" src="${Pics.foe(e[0])}"><h3>${esc(FOE_DEF[e[0]].n)}</h3><p class="bk-from">${esc(e[1])}</p><h4>How it fights</h4><p>${esc(e[2])}</p><h4>How to beat it</h4><p>${esc(e[3])}</p><p class="bk-kills">Defeated: ${m[e[0]]|0}</p>`}};
