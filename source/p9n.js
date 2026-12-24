/* ===================== the faces of the enemy =====================
   Every enemy has a real body now: legs that walk, a torso that leans into its swings, and a costume you can name
   at a glance. Bold, chunky shapes, a tight palette per faction, smooth shading on cloth and skin, shine on metal.
     The Yesmen wear porcelain masks with a fixed, happy smile (they agree with everything) and cream tabards with a
     gold sun. Footman (hood), pikeman (kettle hat), shieldbearer (nasal helm, kite shield), archer (deep hood,
     quiver and bow), torchbearer (monk's robe), drummer (tall shako), captain (plumed helm, red cape),
     brute (an ogre in an iron bucket helm), pale knight (plate, a pig-faced visor, a tower shield).
     Bandits look like highwaymen. Not everything in G.P.T.'s service is a man: the brute is a minotaur, the pale knight
     a crow in plate, and the sleepwalkers are moth-men whose dusty wings lull you to sleep.
     Beasts: a dire wolf with a ruff and amber eyes, a bristle-backed tusked boar, and the gaunt hound:
     hairless, ribs showing, long-legged, white eyes.
     The Heralds: Praise is a bishop in a mitre with a smiling gold mask and a halo; Ash is a charred knight with
     ram's horns and embers in the cracks of his armour (in the modelled bodies: a burning ash-tree giant); Hunger is a wendigo, a starved giant with a deer skull and
     antlers; Certainty is blind Justice in plate, faceless, with a tower shield.
     The Grand Plague Tyrant: a colossal robed king in crimson and ermine, a cracked smiling mask, a gold crown.
   A body is built once per enemy type and shared by every copy (cheap to spawn); poses reuse the player's attack
   animations for the arms and add the legs, so every existing move works unchanged. */
const FM={};
function foeMats(){if(!FM.cloth){FM.cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.42});
  FM.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.78,envMapIntensity:.9})}return FM}
// a smooth part: like part(), but keeps the geometry's own normals so round things look round
function fsp(geo,col,o={}){let g=geo.index?geo.toNonIndexed():geo;for(const k of['uv','uv1'])if(g.attributes[k])g.deleteAttribute(k);g.clearGroups();place(g,o.p,o.r,o.s);if(o.flat)g.computeVertexNormals();paint(g,col,o.v??.025,o.seed||0);return g}
const fsph=(r,w=14,h=10,...a)=>new THREE.SphereGeometry(r,w,h,...a),fbox=(a,b,c)=>new THREE.BoxGeometry(a,b,c),fcyl=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),fcone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s),fcap=(r,l,s=10)=>new THREE.CapsuleGeometry(r,l,4,s),
  flathe=(pts,s=14)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),s),
  farc=(r,t,a=Math.PI,s=14)=>new THREE.TorusGeometry(r,t,6,s,a),
  fext=(shape,d,bev=.01)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:8});g.translate(0,0,-d/2);return g};
const FC={porc:'#e6dfcf',ink:'#16151a',gold:'#c39a45',cream:'#cfc6b0',tab:'#ddd5c2',slate:'#474c59',slate2:'#30333c',leather:'#5c412d',leather2:'#3d2b20',
  steel:'#b2b6be',steel2:'#80858e',iron:'#55585f',red:'#9a2b24',crimson:'#6c1a20',bone:'#e4dac0',skin:'#b99a84',char:'#252020',fur:'#6b5a45'};
const glowC=(r,g,b)=>HC(r,g,b);

/* ----- the kit: generic body, then costume pieces ----- */
const HUM_D={hip:.93,th:.45,sn:.43,hx:.115,shx:.25,w:1,armK:1,robe:0,hunch:0,crouch:0};
function kitBody(B,d,o){const w=d.w;
  // legs: thigh, shin, boot
  for(const s of['L','R']){B.c('th'+s,fcap(.1*w,d.th-.14),o.leg,{p:[0,-d.th/2,0]});B.c('kn'+s,fcap(.082*w,d.sn-.15),o.leg,{p:[0,-d.sn/2+.02,0]});
    B[o.bootM?'m':'c']('kn'+s,fcap(.09*w,.16),o.boot,{p:[0,-d.sn+.12,0]});B[o.bootM?'m':'c']('kn'+s,fsph(.1*w,12,8),o.boot,{p:[0,-d.sn+.01,.06],s:[1,.62,1.55]})}
  // pelvis and torso
  B.c('hips',flathe([[0,-.14],[.17,-.13],[.195,-.04],[.19,.06],[0,.07]]),o.hip||o.leg,{s:[w,1,.74*w]});
  B.c('hips',farc(.192*w,.03,TAU,20),o.belt||FC.leather2,{p:[0,.02,0],r:[Math.PI/2,0,0],s:[1,.74,1]});
  B.c('chest',flathe([[0,-.4],[.18,-.39],[.2,-.28],[.2,-.14],[.22,0],[.245,.08],[.2,.15],[.08,.2],[0,.21]]),o.torso,{s:[w,1,.72*w]});
  B.c('head',cyl(.055*w,.065*w,.16,10),o.neck||o.skin||FC.skin,{p:[0,-.08,0]});
  // arms: shoulder ball, upper arm, forearm, hand
  for(const s of['L','R']){B.c('sh'+s,fsph(.095*w,12,9),o.sleeve,{});B.c('sh'+s,fcap(.078*w,.14),o.sleeve,{p:[0,-.14,0]});
    B.c('el'+s,fcap(.07*w,.13),o.fore||o.sleeve,{p:[0,-.12,0]});B[o.gloveM?'m':'c']('hd'+s,fsph(.072*w,12,8),o.glove||FC.leather,{p:[0,-.015,0],s:[1,1.12,1]})}}
// the Yesman mask: porcelain, eyes closed in two happy arcs, and a wide fixed smile
function kitMask(B,z=.13,y=.09,o={}){const c=o.col||FC.porc;B.c('head',fsph(.12,14,10),c,{p:[0,y,z],s:[.86,1.06,.42]});
  for(const s of[-1,1])B.c('head',farc(.03,.01,Math.PI,8),FC.ink,{p:[s*.045,y+.035,z+.049]});
  B.c('head',farc(.055,.012,Math.PI,12),FC.ink,{p:[0,y-.02,z+.047],r:[0,0,Math.PI]});
  if(o.gold)for(const s of[-1,1])B.m('head',box(.012,.07,.01),FC.gold,{p:[s*.045,y-.03,z+.05]});
  if(o.crack)B.c('head',box(.008,.12,.01),FC.ink,{p:[.03,y+.01,z+.05],r:[0,0,.35]})}
function kitHood(B,col,o={}){B.c('head',fsph(.16,14,10),col,{p:[0,.1,-.02],s:[1,1.06,1.04]});
  if(o.point)B.c('head',cone(.1,.24,10),col,{p:[0,.17,-.14],r:[-1.15,0,0]});
  B.c('chest',farc(.17,.06,TAU,18),col,{p:[0,.2,-.01],r:[Math.PI/2,0,0],s:[1,.8,1]})}
function kitTabard(B,col,trim,o={}){const w=o.w||1,z=.158*w;B.c('chest',box(.3*w,.48,.025),col,{p:[0,-.13,z]});B.m('chest',box(.28*w,.025,.03),trim,{p:[0,.1,z+.004]});
  B.c('hips',box(.26*w,o.long||.32,.025),col,{p:[0,-.12-(o.long?o.long/2-.16:0),.15*w]});B.m('hips',box(.27*w,.022,.03),trim,{p:[0,-.12-(o.long||.32)/2,.15*w+.004]});
  if(o.sun!==false)kitSun(B,'chest',0,-.08,z+.015,o.sunCol||FC.gold,o.sunS||1)}
function kitSun(B,bone,x,y,z,col,k=1){B.m(bone,cyl(.055*k,.055*k,.012,14),col,{p:[x,y,z],r:[Math.PI/2,0,0]});
  for(let i=0;i<8;i++){const a=i/8*TAU;B.m(bone,cone(.018*k,.05*k,4),col,{p:[x+Math.sin(a)*.078*k,y+Math.cos(a)*.078*k,z],r:[0,0,-a]})}}
function kitPauldrons(B,col,k=1,M='m'){for(const s of['L','R']){const sx=s==='L'?1:-1;B[M]('sh'+s,fsph(.115*k,12,8,0,TAU,0,Math.PI/1.6),col,{p:[sx*.015,.02,0],s:[1.05,.9,1]});
  B[M]('sh'+s,farc(.105*k,.018,TAU,14),col,{p:[sx*.015,-.03,0],r:[Math.PI/2,0,0]})}}
function kitBracers(B,col,M='m'){for(const s of['L','R'])B[M]('el'+s,cyl(.07,.064,.13,10),col,{p:[0,-.14,0]})}
function kitRobe(B,col,len,flare=.42,trim){B.c('hips',flathe([[0,-len],[flare,-len],[flare*.7,-len*.6],[.22,-.15],[.18,.06],[0,.06]],16),col,{s:[1,1,.85]});
  if(trim)B.m('hips',farc(flare*.98,.02,TAU,20),trim,{p:[0,-len+.02,0],r:[Math.PI/2,0,0],s:[1,.85,1]})}
function kitCape(B,col,len,w=.42,tatter){const g=new THREE.PlaneGeometry(w,len,4,6);g.translate(0,-len/2,0);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),t=-y/len;p.setZ(i,-Math.cos(x/w*Math.PI)*.05-t*.06);p.setX(i,x*(1+t*.35));if(tatter&&t>.9)p.setY(i,y+((i*37)%5-2)*.03)}
  g.computeVertexNormals();B.c('cape',g,col,{});const g2=g.clone();g2.scale(1,1,-1);g2.translate(0,0,-.012);g2.computeVertexNormals();B.c('cape',g2,col,{})}
function kitShield(B,kind,col,rim,emb){const S=new THREE.Shape();
  if(kind==='kite'){S.moveTo(0,.32);S.quadraticCurveTo(.25,.3,.24,.08);S.quadraticCurveTo(.2,-.22,0,-.42);S.quadraticCurveTo(-.2,-.22,-.24,.08);S.quadraticCurveTo(-.25,.3,0,.32)}
  else{S.moveTo(-.26,.5);S.lineTo(.26,.5);S.lineTo(.26,-.42);S.quadraticCurveTo(0,-.56,-.26,-.42);S.lineTo(-.26,.5)}
  B.c('shield',fext(S,.04,.012),col,{});const R=new THREE.Shape(S.getPoints(24)),H=new THREE.Path(S.getPoints(24).map(v=>v.clone().multiplyScalar(.88)));R.holes.push(H);B.m('shield',fext(R,.055,0),rim,{});
  if(emb==='sun')kitSun(B,'shield',0,kind==='kite'?.06:.08,.035,FC.gold,1.5);
  else if(emb==='scales'){B.m('shield',box(.025,.36,.02),FC.gold,{p:[0,.06,.035]});B.m('shield',box(.32,.025,.02),FC.gold,{p:[0,.2,.035]});for(const s of[-1,1])B.m('shield',cone(.07,.06,10),FC.gold,{p:[s*.15,.12,.035],r:[Math.PI,0,0]})}}

/* ----- the designs ----- */
const HUM={
  yes_blade:{make(B,d){kitBody(B,d,{leg:FC.slate,boot:FC.leather2,torso:FC.cream,sleeve:FC.cream,fore:FC.slate,glove:FC.leather});kitTabard(B,FC.tab,FC.gold);kitBracers(B,FC.leather,'c');kitHood(B,FC.cream);kitMask(B)}},
  yes_spear:{make(B,d){kitBody(B,d,{leg:FC.slate,boot:FC.leather2,torso:'#d9d2bf',sleeve:'#d9d2bf',fore:FC.slate});kitTabard(B,FC.tab,FC.gold);
    B.c('head',fsph(.135,14,10),FC.slate,{p:[0,.1,-.01]});kitMask(B,.105,.08);
    B.m('head',fsph(.15,16,8,0,TAU,0,Math.PI/2),FC.steel2,{p:[0,.14,0]});B.m('head',cyl(.27,.27,.018,20),FC.steel2,{p:[0,.14,0]});B.m('head',farc(.27,.012,TAU,22),FC.steel,{p:[0,.13,0],r:[Math.PI/2,0,0]})}},
  yes_shield:{d:{w:1.08},make(B,d){kitBody(B,d,{leg:FC.slate2,boot:FC.leather2,torso:FC.iron,sleeve:FC.iron,fore:FC.slate,gloveM:1,glove:FC.steel2});
    // mail coif and shirt, tabard over the top
    B.c('chest',flathe([[0,-.4],[.17,-.39],[.2,-.1],[.22,.08],[.19,.15],[0,.2]]),'#6f737b',{s:[1.08,1,.74*1.08]});kitTabard(B,FC.tab,FC.gold,{w:1.08});
    B.c('head',fsph(.15,14,10),'#6f737b',{p:[0,.09,-.01],s:[1,1.05,1]});kitMask(B,.12,.07);
    B.m('head',fsph(.145,16,8,0,TAU,0,Math.PI/2),FC.steel,{p:[0,.12,0],s:[1,1.25,1]});B.m('head',box(.03,.13,.03),FC.steel,{p:[0,.1,.168]});kitPauldrons(B,FC.steel2,.95);
    kitShield(B,'kite','#e9e3d3',FC.steel2,'sun')}},
  yes_archer:{make(B,d){kitBody(B,d,{leg:'#5b5f4a',boot:FC.leather2,torso:'#6c6a4f',sleeve:FC.cream,fore:FC.leather});
    B.c('chest',flathe([[0,-.4],[.17,-.39],[.19,-.14],[.205,0],[.22,.08],[0,.12]]),FC.leather,{s:[1,1,.72]});kitTabard(B,FC.tab,FC.gold,{sunS:.8});
    kitHood(B,'#4f5240',{point:1});kitMask(B);
    // quiver with fletching, and a bow across the back
    B.c('chest',cyl(.06,.05,.42,10),FC.leather2,{p:[.1,-.02,-.17],r:[.2,0,-.35]});for(let i=0;i<5;i++)B.c('chest',cone(.025,.08,4),i%2?FC.cream:FC.red,{p:[.18+i*.012-.02,.2,-.2+i*.008],r:[.2,0,-.35]});
    B.c('chest',farc(.45,.016,2.3,16),FC.leather,{p:[-.03,-.08,-.19],r:[0,0,Math.PI/2+1.15]});B.c('chest',box(.006,.86,.006),FC.cream,{p:[-.2,-.08,-.19],r:[0,0,.35]})}},
  yes_torch:{d:{robe:1},make(B,d){kitBody(B,d,{leg:FC.leather2,boot:FC.leather2,torso:'#e5d9c2',sleeve:'#e5d9c2',fore:'#e5d9c2'});
    kitRobe(B,'#e5d9c2',.62,.36);B.c('hips',farc(.18,.025,TAU,16),'#9b7a4c',{p:[0,0,0],r:[Math.PI/2,0,0],s:[1,.75,1]});B.c('hips',cyl(.015,.015,.34,6),'#9b7a4c',{p:[.07,-.19,.13]});
    for(const s of['L','R'])B.c('el'+s,cone(.1,.2,12),'#e5d9c2',{p:[0,-.17,0],r:[Math.PI,0,0]});
    kitHood(B,'#d6c8ae',{point:1});kitMask(B,.13,.09,{});kitSun(B,'chest',0,-.04,.15,'#b8862f',.9)}},
  yes_drum:{make(B,d){kitBody(B,d,{leg:FC.slate,boot:FC.ink,torso:'#8d2b26',sleeve:'#8d2b26',fore:'#8d2b26',glove:FC.cream});
    for(const s of[-1,1])B.c('chest',box(.04,.62,.03),FC.cream,{p:[0,-.12,.0],r:[0,0,s*.62],s:[1,1,1]}),B.c('chest',box(.045,.6,.02),FC.cream,{p:[0,-.12,.142],r:[0,0,s*.6]});
    B.c('head',fsph(.13,14,10),FC.slate,{p:[0,.09,0]});kitMask(B,.105,.08);B.c('head',cyl(.13,.12,.3,14),'#2b2a33',{p:[0,.3,0]});B.m('head',cyl(.135,.135,.03,14),FC.gold,{p:[0,.17,0]});
    B.c('head',fsph(.05,10,8),FC.red,{p:[0,.48,.04],s:[1,1.6,1]});kitSun(B,'head',0,.3,.13,FC.gold,.7);
    B.c('drum',cyl(.2,.2,.26,16),'#8d2b26',{r:[0,0,Math.PI/2]});for(const s of[-1,1])B.c('drum',cyl(.21,.21,.03,16),FC.cream,{p:[s*.13,0,0],r:[0,0,Math.PI/2]});B.m('drum',farc(.2,.012,TAU,16),FC.gold,{r:[0,Math.PI/2,0]})}},
  yes_captain:{d:{w:1.1},make(B,d){kitBody(B,d,{leg:FC.slate2,boot:FC.ink,bootM:0,torso:FC.slate,sleeve:FC.slate,fore:FC.slate2,gloveM:1,glove:FC.steel2});
    B.m('chest',flathe([[0,-.3],[.17,-.29],[.2,-.12],[.21,.02],[.22,.09],[.17,.15],[0,.2]]),FC.steel,{s:[1.1,1,.76*1.1]});kitSun(B,'chest',0,-.05,.165,FC.gold,1.2);
    B.c('hips',box(.3,.34,.025),FC.tab,{p:[0,-.14,.14]});B.m('hips',box(.31,.025,.03),FC.gold,{p:[0,-.31,.144]});kitPauldrons(B,FC.steel,1.15);
    B.m('head',fsph(.15,16,12),FC.steel,{p:[0,.1,0],s:[1,1.12,1.05]});kitMask(B,.15,.07,{gold:1});B.m('head',farc(.15,.014,Math.PI,14),FC.gold,{p:[0,.12,0],r:[0,Math.PI/2,0]});
    for(let i=0;i<5;i++)B.c('head',fsph(.06,10,7),i%2?'#b3322a':'#e0d4b8',{p:[0,.3+i*.02,-.06-i*.07],s:[.55,.8,1.9],r:[-.4-i*.18,0,0]});
    kitCape(B,'#9a2b24',.95,.5)}},
  bandit:{make(B,d){kitBody(B,d,{leg:'#4a4237',boot:FC.leather2,torso:'#7a6a52',sleeve:'#8c7f68',fore:'#8c7f68',glove:FC.leather2});
    B.c('chest',flathe([[0,-.38],[.185,-.37],[.2,-.1],[.215,.06],[.19,.13],[0,.16]]),FC.leather,{s:[1,1,.73]});B.c('chest',box(.025,.4,.01),FC.leather2,{p:[0,-.12,.15]});
    B.c('head',fsph(.125,14,10),FC.skin,{p:[0,.09,.01]});B.c('head',fsph(.13,14,8,0,TAU,Math.PI/2,Math.PI/2),'#8e2d26',{p:[0,.07,.015],s:[1,1.05,1.06]});
    for(const s of[-1,1])B.c('head',fsph(.018,8,6),FC.ink,{p:[s*.045,.12,.122]});B.c('head',box(.1,.012,.01),'#3a2a20',{p:[0,.155,.12]});
    B.c('head',cyl(.08,.12,.12,14),'#3e3226',{p:[0,.24,0]});B.c('head',cyl(.25,.25,.02,20),'#3e3226',{p:[0,.19,0],r:[.08,0,0]});B.c('chest',farc(.15,.05,TAU,14),'#8e2d26',{p:[0,.19,0],r:[Math.PI/2,0,0]});
    B.c('hips',box(.1,.1,.08),FC.leather2,{p:[.15,-.04,.06]})}},
  sleeper:{d:{robe:1},make(B,d){kitBody(B,d,{leg:FC.skin,boot:FC.skin,torso:'#cfc9da',sleeve:'#cfc9da',fore:'#cfc9da',glove:FC.skin});
    kitRobe(B,'#cfc9da',.7,.3);B.c('head',fsph(.125,14,10),'#c7b7a6',{p:[0,.09,.01]});
    for(const s of[-1,1])B.c('head',farc(.025,.007,Math.PI,8),FC.ink,{p:[s*.045,.1,.125],r:[0,0,Math.PI]});B.c('head',fsph(.02,8,6),'#3a2420',{p:[0,.03,.12],s:[1,1.3,.6]});
    B.c('head',cone(.13,.36,12),'#7f78a0',{p:[0,.24,-.05],r:[-.6,0,0]});B.c('head',fsph(.04,8,6),FC.cream,{p:[0,.32,-.22]});B.c('head',farc(.13,.03,TAU,14),FC.cream,{p:[0,.16,0],r:[Math.PI/2+.1,0,0]})}},
  yes_brute:{d:{w:1.42,hip:.98,th:.47,sn:.45,shx:.3,armK:1.22,hunch:.22},make(B,d){kitBody(B,d,{leg:FC.slate2,boot:FC.iron,bootM:1,torso:'#8a7660',sleeve:'#a3876f',fore:'#a3876f',gloveM:1,glove:FC.iron});
    B.m('chest',flathe([[0,-.42],[.18,-.4],[.21,-.2],[.2,0],[.13,.08],[0,.09]]),FC.iron,{s:[1.42,1,.78*1.42]});kitSun(B,'chest',0,-.12,.2,FC.gold,1.3);
    B.c('chest',fsph(.26,14,9),FC.fur,{p:[0,.12,-.02],s:[1.55,.62,1.05]});kitBracers(B,FC.iron);kitPauldrons(B,FC.iron,1.25);
    B.m('head',cyl(.14,.15,.26,14),FC.iron,{p:[0,.1,.01]});B.m('head',cyl(.15,.15,.03,14),FC.steel2,{p:[0,.23,.01]});B.c('head',box(.17,.028,.02),FC.ink,{p:[0,.13,.155]});
    B.c('head',box(.03,.13,.02),FC.ink,{p:[0,.06,.155]});for(const s of[-1,1])B.m('head',fsph(.016,6,4),FC.steel,{p:[s*.1,.04,.15]});B.c('head',farc(.05,.012,Math.PI,10),FC.porc,{p:[0,.0,.155],r:[0,0,Math.PI]});
    B.c('hips',box(.34,.3,.03),FC.tab,{p:[0,-.12,.18]})}},
  pale_knight:{d:{w:1.06,hip:.97,th:.47,sn:.45},make(B,d){kitBody(B,d,{leg:'#b0b5bd',boot:'#b0b5bd',bootM:1,torso:'#d6d1c4',sleeve:'#c4c8cf',fore:'#c4c8cf',gloveM:1,glove:'#c4c8cf'});
    for(const s of['L','R'])B.m('th'+s,fcap(.095,d.th-.14),'#b9bec6',{p:[0,-d.th/2,.01]}),B.m('kn'+s,fsph(.07,10,8),'#c8ccd2',{p:[0,0,.05]});
    B.m('chest',flathe([[0,-.32],[.17,-.31],[.2,-.12],[.21,.02],[.22,.09],[.17,.15],[0,.2]]),'#c0c4cb',{s:[1.06,1,.76*1.06]});kitTabard(B,'#efeae0','#8d9094',{w:1.06,sun:false});
    kitPauldrons(B,'#b9bec6',1.15);kitBracers(B,'#b9bec6');
    // the pig-faced bascinet: a pointed skull and a snouted visor full of breaths
    B.m('head',fsph(.15,16,12),'#c0c4cb',{p:[0,.12,0],s:[1,1.2,1.05]});B.m('head',cone(.08,.12,12),'#c0c4cb',{p:[0,.32,-.03]});
    B.m('head',cone(.11,.2,12),'#c8ccd2',{p:[0,.07,.19],r:[Math.PI/2,0,0]});B.c('head',box(.19,.02,.02),FC.ink,{p:[0,.14,.135]});
    for(let i=0;i<6;i++)B.c('head',fsph(.009,5,4),FC.ink,{p:[(i%3-1)*.035,.05+(i>2?.03:0),.25-(i>2?.02:0)]});B.c('head',farc(.16,.025,TAU,16),'#8d9094',{p:[0,-.02,0],r:[Math.PI/2,0,0]});
    kitShield(B,'tower','#d6d0c2','#b5b9c1',null);B.m('shield',box(.06,.7,.02),'#8d9094',{p:[0,.03,.035]});B.m('shield',box(.4,.06,.02),'#8d9094',{p:[0,.18,.035]})}},
  herald_praise:{d:{robe:1,w:1.05},make(B,d){kitBody(B,d,{leg:FC.cream,boot:FC.cream,torso:'#ddd3be',sleeve:'#ddd3be',fore:'#ddd3be',glove:'#ddd3be'});
    kitRobe(B,'#ddd3be',.92,.48,FC.gold);for(const s of[-1,1])B.m('chest',box(.06,.58,.02),FC.gold,{p:[s*.07,-.12,.145]}),B.m('hips',box(.06,.86,.02),FC.gold,{p:[s*.07,-.45,.2],r:[-.14,0,0]});
    for(const s of['L','R'])B.c('el'+s,cone(.12,.24,14),'#ddd3be',{p:[0,-.17,0],r:[Math.PI,0,0]}),B.m('el'+s,farc(.115,.012,TAU,14),FC.gold,{p:[0,-.29,0],r:[Math.PI/2,0,0]});
    B.c('chest',farc(.19,.06,TAU,18),FC.gold,{p:[0,.18,0],r:[Math.PI/2,0,0],s:[1,.8,1]});
    B.c('head',fsph(.14,14,10),'#ddd3be',{p:[0,.09,-.02]});kitMask(B,.12,.09,{gold:1,col:'#e7d39e'});
    // the mitre: tall, split, banded in gold
    B.c('head',flathe([[.135,.16],[.15,.3],[.12,.46],[.05,.58],[0,.61]],14),'#ddd3be',{s:[1,1,.7]});B.m('head',box(.035,.44,.24),FC.gold,{p:[0,.38,0],s:[1,1,.5]});B.m('head',cyl(.138,.14,.04,14),FC.gold,{p:[0,.18,0],s:[1,1,.72]});
    B.g('crown',farc(.36,.022,TAU,32),glowC(2.3,1.75,.8),{});for(let i=0;i<12;i++){const a=i/12*TAU;B.g('crown',cone(.025,.12,4),glowC(2.1,1.6,.75),{p:[Math.sin(a)*.44,Math.cos(a)*.44,0],r:[0,0,-a]})}}},
  herald_ash:{d:{w:1.12},make(B,d){const ch='#2a2421',em=glowC(4,1.3,.3);kitBody(B,d,{leg:ch,boot:ch,bootM:1,torso:ch,sleeve:ch,fore:ch,gloveM:1,glove:'#3a322e'});
    B.m('chest',flathe([[0,-.32],[.17,-.31],[.2,-.12],[.21,.02],[.23,.09],[.18,.15],[0,.2]]),'#3a322e',{s:[1.12,1,.8]});kitPauldrons(B,'#3a322e',1.3);kitBracers(B,'#3a322e');
    for(const[b,x,y,z,r]of[['chest',.05,-.05,.17,.5],['chest',-.08,-.18,.165,-.7],['chest',.02,-.26,.165,1.2],['shL',.07,-.05,.09,.4],['shR',-.07,-.05,.09,-.4],['thL',0,-.2,.09,.3],['thR',0,-.25,.09,-.2]])B.g(b,box(.012,.12,.01),em,{p:[x,y,z],r:[0,0,r]});
    B.m('head',fsph(.155,16,12),'#3a322e',{p:[0,.1,0],s:[1,1.15,1.05]});B.g('head',box(.16,.022,.02),glowC(5,1.8,.4),{p:[0,.11,.155]});
    for(const s of[-1,1]){B.m('crown',farc(.11,.035,Math.PI*1.4,16),'#4a3e33',{p:[s*.15,.16,-.02],r:[0,s*Math.PI/2,.4*s]});B.m('crown',cone(.035,.12,8),'#5a4c3e',{p:[s*.2,.02,.06],r:[1.2,0,0]})}
    kitCape(B,'#3a1512',1.2,.6,true)}},
  herald_hunger:{d:{hip:1.12,th:.56,sn:.56,w:.8,shx:.26,armK:1.6,hunch:.55,crouch:.32},make(B,d){const hide='#4b4239',fur='#241d18',bone='#ddd2b6',ant='#b9aa86';
    kitBody(B,d,{leg:fur,boot:'#15110e',torso:hide,sleeve:hide,fore:'#3d352e',glove:'#3d352e',neck:hide});
    // a starved chest: the ribs stand out like a cage, a ridge of spine down the back
    B.c('chest',fbox(.02,.34,.03),bone,{p:[0,-.1,.12]});for(let i=0;i<5;i++)for(const s of[-1,1])B.c('chest',farc(.14-i*.008,.02,1.7,12),bone,{p:[s*.01,.0-i*.075,.0],r:[0,s>0?-.35:Math.PI+.35,0],s:[1,.55,1.05]});
    for(let i=0;i<7;i++)B.c('chest',fcone(.032,.1,5),bone,{p:[0,.12-i*.075,-.14],r:[-1.9,0,0]});
    // a ragged fur mantle hanging off the shoulders and back
    B.c('chest',fsph(.26,16,10),fur,{p:[0,.12,-.03],s:[1.75,.7,1.2]});for(let i=0;i<14;i++){const a=(i/13-.5)*3.6;B.c('chest',fcone(.07,.42,5),fur,{p:[Math.sin(a)*.34,-.06,Math.cos(a)*.2-.06],r:[Math.cos(a)*.25,0,Math.PI-Math.sin(a)*.25]})}
    for(const s of['L','R'])for(let i=0;i<4;i++)B.c('hd'+s,fcone(.017,.26,5),bone,{p:[(i-1.5)*.03,-.15,.03],r:[.15,0,(i-1.5)*.1+Math.PI]});
    for(const s of['L','R'])B.c('kn'+s,fcyl(.06,.07,.07,8),'#15110e',{p:[0,-d.sn+.03,.04]});
    // the deer skull: long snout, black sockets with red embers, a row of teeth
    B.c('head',fsph(.14,14,10),bone,{p:[0,.12,0],s:[.88,.92,1.1]});B.c('head',fcyl(.04,.085,.3,10),bone,{p:[0,.06,.2],r:[Math.PI/2-.35,0,0]});
    B.c('head',fbox(.07,.03,.2),'#bfb49a',{p:[0,-.02,.16],r:[-.35,0,0]});for(let i=0;i<5;i++)for(const s of[-1,1])B.c('head',fcone(.01,.04,4),'#f2ead6',{p:[s*.025,.0-i*.015,.25-i*.035],r:[Math.PI-.35,0,0]});
    for(const s of[-1,1])B.c('head',fsph(.045,8,6),FC.ink,{p:[s*.055,.14,.1]}),B.g('head',fsph(.02,8,6),glowC(5,.55,.25),{p:[s*.055,.14,.13]});
    // antlers, wide and branching
    for(const s of[-1,1]){const S=x=>s*x;
      B.c('crown',fcyl(.024,.034,.5,7),ant,{p:[S(.16),.38,-.03],r:[0,0,-s*.62]});B.c('crown',fcyl(.02,.026,.36,6),ant,{p:[S(.36),.62,-.02],r:[.1,0,-s*.2]});
      B.c('crown',fcyl(.016,.02,.24,6),ant,{p:[S(.27),.6,.08],r:[.7,0,s*.15]});B.c('crown',fcyl(.015,.019,.26,6),ant,{p:[S(.46),.52,-.06],r:[-.3,0,-s*1.05]});
      B.c('crown',fcyl(.013,.016,.2,6),ant,{p:[S(.4),.8,.02],r:[.35,0,s*.35]});B.c('crown',fcyl(.012,.015,.18,6),ant,{p:[S(.13),.3,.09],r:[.9,0,-s*.35]})}}},
  herald_certainty:{d:{w:1.1,hip:.98,th:.47,sn:.45,robe:1},make(B,d){const pl='#a8adb6';kitBody(B,d,{leg:pl,boot:pl,bootM:1,torso:pl,sleeve:pl,fore:pl,gloveM:1,glove:pl});
    B.m('chest',flathe([[0,-.32],[.17,-.31],[.2,-.12],[.21,.02],[.22,.09],[.17,.15],[0,.2]]),'#b8bcc4',{s:[1.1,1,.8]});kitPauldrons(B,'#b8bcc4',1.3);kitBracers(B,'#b8bcc4');
    kitRobe(B,'#1f1f26',.78,.4,FC.gold);B.c('chest',box(.3,.52,.025),'#d9d2c2',{p:[0,-.12,.17]});B.m('chest',box(.02,.22,.01),FC.ink,{p:[0,-.06,.185]});B.m('chest',box(.16,.016,.01),FC.ink,{p:[0,.03,.185]});
    for(const s of[-1,1])B.m('chest',cone(.035,.03,10),FC.ink,{p:[s*.075,-.01,.185],r:[Math.PI,0,0]});
    // faceless: a smooth mirrored helm, a gold blindfold, a spiked circlet
    B.m('head',fsph(.155,18,14),'#c3c7ce',{p:[0,.1,.01],s:[.95,1.2,1.02]});B.c('head',farc(.15,.026,TAU,20),FC.gold,{p:[0,.13,.01],r:[Math.PI/2,0,0],s:[.98,1,1]});
    B.c('head',box(.03,.14,.01),FC.gold,{p:[.09,.06,-.13],r:[.2,0,.2]});
    B.m('crown',farc(.14,.014,TAU,18),FC.gold,{r:[Math.PI/2,0,0]});for(let i=0;i<9;i++){const a=i/9*TAU;B.m('crown',cone(.016,.1,4),FC.gold,{p:[Math.sin(a)*.14,.05,Math.cos(a)*.14]})}
    kitShield(B,'tower','#d9d2c2','#c9a24c','scales');kitCape(B,'#d9d2c2',1.05,.55)}},
  tyrant:{d:{robe:1,w:1.18,hunch:.08},make(B,d){const cr='#7a1b23',erm='#efe9dc';kitBody(B,d,{leg:cr,boot:FC.ink,torso:cr,sleeve:cr,fore:cr,gloveM:1,glove:FC.gold});
    kitRobe(B,cr,.92,.6,FC.gold);B.m('hips',box(.07,.86,.02),FC.gold,{p:[0,-.45,.24],r:[-.2,0,0]});
    // the ermine mantle: white fur, black tails
    B.c('chest',fsph(.3,16,10),erm,{p:[0,.09,0],s:[1.35,.55,1.05]});for(let i=0;i<14;i++){const a=i/14*TAU;B.c('chest',fsph(.016,6,4),FC.ink,{p:[Math.sin(a)*.34,.02+(i%2)*.04,Math.cos(a)*.27],s:[1,2,1]})}
    for(const s of['L','R'])B.c('el'+s,cone(.15,.28,14),cr,{p:[0,-.18,0],r:[Math.PI,0,0]}),B.c('el'+s,farc(.145,.03,TAU,14),erm,{p:[0,-.31,0],r:[Math.PI/2,0,0]});
    B.c('head',fsph(.145,14,10),FC.crimson,{p:[0,.09,-.02]});kitMask(B,.125,.09,{crack:1,gold:1});
    B.m('crown',cyl(.15,.14,.1,16),FC.gold,{});for(let i=0;i<8;i++){const a=i/8*TAU;B.m('crown',cone(.035,.14,4),FC.gold,{p:[Math.sin(a)*.15,.11,Math.cos(a)*.15]});
      B.g('crown',fsph(.018,6,4),i%2?glowC(3,.4,.4):glowC(.5,1.6,3),{p:[Math.sin(a)*.152,.0,Math.cos(a)*.152]})}
    for(let i=0;i<9;i++){const a=(i/8-.5)*2.4;B.m('chest',fcone(.04,.42-Math.abs(i-4)*.04,5),FC.gold,{p:[Math.sin(a)*.2,.36-Math.abs(i-4)*.02,-.12],r:[-.3,0,-a*.7]})}
    B.c('chest',fsph(.27,14,8,0,TAU,0,Math.PI/2),FC.crimson,{p:[0,.17,-.1],s:[1.1,1.4,.3]});
    kitCape(B,cr,1.25,.7)}}};
// where each bone's extra pieces hang: capes from the shoulders, crowns on the head, shields and drums in the left hand
const HUM_SLOT={cape:['chest',0,.14,-.15],crown:['head',0,.3,0],shield:['hdL',.05,-.05,.13],drum:['hdL',0,-.1,.15]};
const HUM_CROWN={herald_praise:[0,.1,-.2],herald_ash:[0,0,0],herald_hunger:[0,0,0],herald_certainty:[0,.22,0],tyrant:[0,.27,0]};
/* ----- modelled bodies -----
   The enemies are modelled in Blender (sources in art/; the game copy is models/foes.glb, baked into the page).
   To keep the file small everything is one mesh with three materials (cloth, metal, glow): colours live in the
   vertices, and every vertex carries the number of the part it belongs to. Part names are <type>_<bone>__<part>.
   The humanoids share one body ("base"): its colours are markers that each enemy repaints with its own palette, and
   it is stretched to each enemy's build. Each enemy adds only its costume. The beasts and the Tyrant are complete.
   Everything hangs on the same bones as the hand-built bodies, so every animation works; until the models have
   decoded (a moment at start-up) or if they fail to, the hand-built bodies stand in. */
const ART={ready:false,types:{},base:{}},ART_SLOTS=['leg','boot','torso','sleeve','fore','glove','skin','belt'],ART_NOBASE={tyrant:1,wolf:1,boar:1,gaunt:1};
const ARTM={};
function artMats(){if(!ARTM.cloth){ARTM.cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,envMapIntensity:.55,side:THREE.DoubleSide});
  ARTM.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.8,envMapIntensity:1.05,side:THREE.DoubleSide});
  ARTM.glow=new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(2,2,2)})}return ARTM}
// each enemy's colours for the shared body (sRGB); `metal` lists the slots that are armour
const HUM_PAL={
  yes_blade:{leg:'#454a57',boot:'#3d2b20',torso:'#cfc6b0',sleeve:'#cfc6b0',fore:'#454a57',glove:'#5c412d'},
  yes_spear:{leg:'#454a57',boot:'#3d2b20',torso:'#c7c0ae',sleeve:'#c7c0ae',fore:'#454a57',glove:'#5c412d'},
  yes_shield:{leg:'#30333c',boot:'#3d2b20',torso:'#55585f',sleeve:'#55585f',fore:'#454a57',glove:'#80858e',metal:['glove']},
  yes_archer:{leg:'#5b5f4a',boot:'#3d2b20',torso:'#6c6a4f',sleeve:'#cfc6b0',fore:'#5c412d',glove:'#5c412d'},
  yes_torch:{leg:'#3d2b20',boot:'#3d2b20',torso:'#d6c9ad',sleeve:'#d6c9ad',fore:'#d6c9ad',glove:'#5c412d'},
  yes_drum:{leg:'#454a57',boot:'#16151a',torso:'#8d2b26',sleeve:'#8d2b26',fore:'#8d2b26',glove:'#ddd5c2'},
  yes_captain:{leg:'#30333c',boot:'#16151a',torso:'#474c59',sleeve:'#474c59',fore:'#30333c',glove:'#80858e',metal:['glove']},
  bandit:{leg:'#4a4237',boot:'#3d2b20',torso:'#7a6a52',sleeve:'#8c7f68',fore:'#8c7f68',glove:'#3d2b20'},
  sleeper:{leg:'#5a5346',boot:'#3b362e',torso:'#6e6656',sleeve:'#6e6656',fore:'#5a5346',glove:'#3b362e',skin:'#6e6656',belt:'#3b362e'},
  yes_brute:{leg:'#1e1612',boot:'#1e1612',torso:'#3b2a20',sleeve:'#3b2a20',fore:'#3b2a20',glove:'#1e1612',skin:'#3b2a20'},
  pale_knight:{leg:'#b9bec6',boot:'#b9bec6',torso:'#d6d1c4',sleeve:'#c4c8cf',fore:'#c4c8cf',glove:'#c4c8cf',metal:['leg','boot','sleeve','fore','glove']},
  herald_praise:{leg:'#ddd3be',boot:'#ddd3be',torso:'#ddd3be',sleeve:'#ddd3be',fore:'#ddd3be',glove:'#ddd3be'},
  herald_ash:{leg:'#3a2c22',boot:'#241a14',torso:'#3a2c22',sleeve:'#3a2c22',fore:'#3a2c22',glove:'#241a14',skin:'#3a2c22',belt:'#241a14'},
  herald_hunger:{leg:'#241d18',boot:'#241d18',torso:'#4b4239',sleeve:'#4b4239',fore:'#3d352e',glove:'#3d352e',skin:'#4b4239',belt:'#241d18'},
  herald_certainty:{leg:'#a8adb6',boot:'#a8adb6',torso:'#a8adb6',sleeve:'#a8adb6',fore:'#a8adb6',glove:'#a8adb6',metal:['leg','boot','torso','sleeve','fore','glove']}};
// where the shared body's bones stand in its own (default) build
const ART_BASE_AT={hips:[0,.93,0],chest:[0,1.29,0],head:[0,1.59,0],shL:[.25,1.39,0],elL:[.25,1.11,0],shR:[-.25,1.39,0],elR:[-.25,1.11,0],thL:[.115,.93,0],knL:[.115,.48,0],thR:[-.115,.93,0],knR:[-.115,.48,0]};
async function loadArt(){const el=document.getElementById('artModels'),b64=(el?.textContent||'').replace(/\s+/g,'');if(!b64)return;
  try{const[{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js')]);
    const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),gltf=await L.parseAsync(bin.buffer,'');
    gltf.scene.updateMatrixWorld(true);let names=null;gltf.scene.traverse(o=>{if(!names&&o.userData&&o.userData.parts)names=JSON.parse(o.userData.parts)});if(!names)throw new Error('no part list');
    const nm=new THREE.Matrix3(),pv=new THREE.Vector3(),buckets=new Map();
    gltf.scene.traverse(o=>{if(!o.isMesh)return;const cat=/metal/.test(o.material.name)?'metal':/glow/.test(o.material.name)?'glow':'cloth',G=o.geometry,A=G.attributes,ix=G.index;
      const pos=A.position,nor=A.normal,col=A.color,pid=A._part;if(!pid)return;nm.getNormalMatrix(o.matrixWorld);
      const n=ix?ix.count:pos.count;
      for(let t=0;t<n;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2,p=Math.round(pid.getX(a));
        // the shared body's marker colours (0, 1, k/8) say which palette slot a triangle takes
        let slot=-1;if(col&&col.getX(a)<.05&&col.getY(a)>.9)slot=Math.round(col.getZ(a)*8);
        const key=p+'|'+cat+'|'+slot;let B=buckets.get(key);if(!B){B={p,cat,slot,map:new Map(),pos:[],nor:[],col:[],idx:[]};buckets.set(key,B)}
        for(const v of[a,b,c]){let k=B.map.get(v);if(k==null){k=B.pos.length/3;B.map.set(v,k);pv.fromBufferAttribute(pos,v).applyMatrix4(o.matrixWorld);B.pos.push(pv.x,pv.y,pv.z);
            if(nor){pv.fromBufferAttribute(nor,v).applyMatrix3(nm).normalize();B.nor.push(pv.x,pv.y,pv.z)}if(col)B.col.push(col.getX(v),col.getY(v),col.getZ(v));else B.col.push(1,1,1)}
          B.idx.push(k)}}});
    for(const B of buckets.values()){const name=names[B.p]||'',pre=name.split('__')[0],bone=pre.split('_').pop(),type=pre.slice(0,pre.length-bone.length-1);if(!bone||!type)continue;
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.col,3));
      if(B.nor.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(B.nor,3));g.setIndex(B.idx);if(!B.nor.length)g.computeVertexNormals();
      const e={g,cat:B.cat,slot:B.slot};if(type==='base')(ART.base[bone]||(ART.base[bone]=[])).push(e);else{const T=ART.types[type]||(ART.types[type]={});(T[bone]||(T[bone]=[])).push(e)}}
    ART.ready=true}catch(e){console.warn('enemy models failed to load; using the hand-built bodies',e)}}
loadArt();
// one enemy type's meshes, per bone, ready to hang (built once per type, shared by every copy)
const artCache={};
function artBuild(type,bones,root,d){root.updateMatrixWorld(true);const per={},put=(b,g,cat)=>{const P=per[b]||(per[b]={});(P[cat]||(P[cat]=[])).push(g)};
  if(!ART_NOBASE[type]){const pal=HUM_PAL[type]||{},metal=new Set(pal.metal||[]),cols=ART_SLOTS.map(s=>new THREE.Color(pal[s]||({skin:'#b99a84',belt:'#3d2b20'})[s]||'#777777'));
    for(const b in ART.base){if(!bones[b])continue;const at=ART_BASE_AT[b],girth=/^(hips|chest|sh|el|th|kn)/.test(b)?d.w:1,ky=/^th/.test(b)?d.th/.45:/^kn/.test(b)?d.sn/.43:1;
      for(const e of ART.base[b]){const g=e.g.clone().translate(-at[0],-at[1],-at[2]);g.scale(girth,ky,girth);
        if(e.slot>=0){const c=cols[e.slot],C=g.attributes.color;for(let i=0;i<C.count;i++)C.setXYZ(i,c.r,c.g,c.b)}
        put(b,g,e.slot>=0&&metal.has(ART_SLOTS[e.slot])?'metal':e.cat)}}}
  const T=ART.types[type]||{},inv=new THREE.Matrix4();
  for(const b in T){const host=bones[b];if(!host)continue;inv.copy(host.matrixWorld).invert();for(const e of T[b])put(b,e.g.clone().applyMatrix4(inv),e.cat)}
  const out={};for(const b in per){out[b]=[];for(const cat in per[b]){const L=per[b][cat],g=L.length>1?mergeGeometries(L):L[0];g.userData.shared=true;g.computeBoundingSphere();out[b].push([g,cat])}}
  return out}
const humCache={};
function humGeos(type){if(humCache[type])return humCache[type];const def=HUM[type],d=Object.assign({},HUM_D,def.d||{}),P={};
  const add=(bone,mat,g)=>{const e=P[bone]||(P[bone]={cloth:[],metal:[],glow:[]});e[mat].push(g)};
  const B={c:(b,geo,col,o={})=>add(b,'cloth',fsp(geo,col,o)),m:(b,geo,col,o={})=>add(b,'metal',fsp(geo,col,o)),g:(b,geo,col,o={})=>add(b,'glow',fsp(geo,col,Object.assign({v:0},o)))};
  def.make(B,d);
  // hands ride on the forearm (the hand bone only bobs a centimetre), so they share its mesh: fewer draw calls
  for(const k of['L','R'])if(P['hd'+k]){const e=P['el'+k]||(P['el'+k]={cloth:[],metal:[],glow:[]});for(const m of['cloth','metal','glow'])for(const g of P['hd'+k][m])e[m].push(g.translate(0,-.26,0));delete P['hd'+k]}
  const G={};for(const b in P){G[b]={};for(const k of['cloth','metal','glow'])if(P[b][k].length){const g=mergeGeometries(P[b][k]);g.userData.shared=true;g.computeBoundingSphere();G[b][k]=g}}
  return humCache[type]={d,G}}
function humRig(type){const{d,G}=humGeos(type),F=foeMats(),mk=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);if(p)p.add(o);return o};
  const root=new THREE.Group(),body=mk(root,0,0,0),pelvis=mk(body,0,d.hip-.67,0),hips=mk(pelvis,0,.67,0),spine=mk(hips,0,.06,0),chest=mk(spine,0,.3,0),neck=mk(chest,0,.2,0),head=mk(neck,0,.1,0);
  const bones={hips,chest,head},arm=s=>{const sx=s==='L'?1:-1,sh=mk(chest,sx*d.shx*Math.max(1,d.w*.92),.1,0);sh.scale.setScalar(d.armK);const el=mk(sh,0,-.28,0),hd=mk(el,0,-.26,0);bones['sh'+s]=sh;bones['el'+s]=el;bones['hd'+s]=hd;return{sh,el,hand:hd}};
  const L=arm('L'),R=arm('R'),leg=s=>{const sx=s==='L'?1:-1,th=mk(body,sx*d.hx*d.w,d.hip,0),kn=mk(th,0,-d.th,0);bones['th'+s]=th;bones['kn'+s]=kn;return[th,kn]};
  const legs={L:leg('L'),R:leg('R')};
  const A=ART.ready&&ART.types[type];
  for(const k in HUM_SLOT){if(!G[k]&&!(A&&A[k]))continue;const[b,x,y,z]=HUM_SLOT[k],c=HUM_CROWN[type]&&k==='crown'?HUM_CROWN[type]:null;bones[k]=mk(bones[b],c?c[0]:x,c?c[1]:y,c?c[2]:z)}
  if(A){const F2=artMats(),C=artCache[type]||(artCache[type]=artBuild(type,bones,root,d));
    for(const b in C)for(const[g,cat]of C[b]){const me=new THREE.Mesh(g,F2[cat]);me.castShadow=cat!=='glow';bones[b].add(me)}}
  else for(const b in G){const host=bones[b];if(!host)continue;for(const k in G[b]){const m=new THREE.Mesh(G[b][k],k==='glow'?M.glow:F[k]);m.castShadow=k!=='glow';host.add(m)}}
  const r={type,root,body,pelvis,hips,spine,chest,neck,head,L,R,legs,hum:true,robe:d.robe,hunch:d.hunch,crouch:d.crouch,by:d.hip,upper:chest,face:head,anim:[],pill:false,
    phase:Math.random()*6,seed:Math.random()*9,t:0,amp:0,_rx:0,_rz:0,_ry:0,_lift:0,_sq:0,_sy:0,_dz:0,_free:false,cape:bones.cape,shield:bones.shield,drum:bones.drum,ownCrown:bones.crown};
  return r}
// the legs and lean on top of the player's arm animation
function poseHum(r,s,dt,time){posePlayer(r,s,dt,time);const A=r.amp||0,ph=r.phase,a=s.a,T=s.t||0;r.body.rotation.set(0,0,0);r.body.scale.set(1,1,1);
  let lT=0,lK=.06,rT=0,rK=.06,y=0;const atk=a==='l1'||a==='l2'||a==='l3'||a==='hv';
  if(a==='dead'||a==='down'){r.body.rotation.set(-Math.PI/2+.06,0,.12);r.body.position.set(0,.17,0);sr(r.spine,0,0,0);sr(r.chest,0,0,0);lT=-.1;rT=.15;lK=.2;rK=.05}
  else{const sw=Math.sin(ph)*.62*A*(r.robe?.55:1),bend=A*.85;lT=-sw;rT=sw;lK=.06+Math.max(0,-Math.cos(ph))*bend;rK=.06+Math.max(0,Math.cos(ph))*bend;y=Math.abs(Math.sin(ph))*.035*A;
    if(atk){const k=a==='hv'?clamp(T/.5,0,1):1;lT=lerp(lT,-.38,k);lK=lerp(lK,.4,k);rT=lerp(rT,.32,k);rK=lerp(rK,.18,k);y-=.06*k+(a==='hv'?Math.max(0,r._sq)*.4:0)}
    else if(a==='hurt'){const k=Math.sin(Math.PI*clamp(T/.38,0,1));lK+=.35*k;rK+=.35*k;lT-=.15*k;rT-=.15*k;y-=.06*k}
    if(r.crouch){lT-=r.crouch*.55;rT-=r.crouch*.55;lK+=r.crouch;rK+=r.crouch;y-=r.crouch*.16}
    // the monsters keep their feet on the ground: the hips sink as far as the bent legs let them
    if(r.skel){const q=(h,k)=>r.legs[h][0].userData.l*Math.cos(k?lT:rT)+r.legs[h][1].userData.l*Math.cos(k?lT+lK:rT+rK);y=Math.max(q('L',1),q('R',0))-r.by+Math.abs(Math.sin(ph))*.02*A}
    r.body.position.set(0,y+r._lift*.55,r._dz);r.body.rotation.y=r._spin||0;
    r.spine.rotation.x+=r._rx*.75+(r.hunch||0);r.spine.rotation.y+=r._ry;r.spine.rotation.z+=r._rz*.55;if(r.hunch)r.neck.rotation.x-=r.hunch*.8}
  const[tl,kl]=r.legs.L,[tr,kr]=r.legs.R;tl.rotation.set(lT,0,.03);kl.rotation.set(lK,0,0);tr.rotation.set(rT,0,-.03);kr.rotation.set(rK,0,0);
  if(r.cape)r.cape.rotation.x=.08+A*.4+Math.sin(time*2.2+r.seed)*.05+(atk?.15:0);
  if(r.ownCrown&&HUM_CROWN_SPIN[r.type])r.ownCrown.rotation.z+=dt*.25;aimWeapon(r)}
const HUM_CROWN_SPIN={herald_praise:1};
// small signs of life, run every frame on every screen (proxies included): sleep-dust drifts round the sleepwalker
// (thicker while he swings), the brute's heavy blow throws up dust where it lands (and, in the older bodies only,
// the crow knight bursts into black feathers when he falls)
const FEATHER={};
const FOE_FX={
  sleeper(f,dt,time){const g=f.rig;if(g.hum&&g.cape&&!g.skel)g.cape.scale.x=f.dead?1:1-.3*Math.abs(Math.sin(time*6+f.id));
    if(!f.dead&&Math.random()<dt*(f.atk?16:2.5))emit(f.x+(Math.random()-.5)*.9,f.y+1.1+Math.random()*.7,f.z+(Math.random()-.5)*.9,{n:1,c:[1.25,1.2,1],sp:.3,up:.25,grav:-.05,life:1.6,size:.06,spread:.3})},
  pale_knight(f,dt){if(!f.dead||f.rig.skel)return;
    if(!f._fx){f._fx=[];const geo=FEATHER.geo||(FEATHER.geo=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,.09,0, .025,0,0, 0,-.09,0, -.025,0,0],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g})()),
        mat=FEATHER.mat||(FEATHER.mat=new THREE.MeshBasicMaterial({color:0x0c0c10,side:THREE.DoubleSide})),k=f.D.scale||1;
      for(let i=0;i<22;i++){const m=new THREE.Mesh(geo,mat),a=Math.random()*TAU,sp=1.5+Math.random()*2.5;m.position.set(f.x,f.y+1.6*k,f.z);m.scale.setScalar(k*(1+Math.random()*.6));scene.add(m);
        f._fx.push({m,vx:Math.sin(a)*sp,vy:2+Math.random()*2.5,vz:Math.cos(a)*sp,s:Math.random()*6})}}
    // the feathers: thrown out, then drifting down, see-sawing as they fall, gone after three seconds
    for(const q of f._fx){if(!q.m.parent)continue;q.vy=Math.max(q.vy-6*dt,-.9);q.vx*=1-2*dt;q.vz*=1-2*dt;q.m.position.x+=q.vx*dt+Math.sin(f.deadT*5+q.s)*.012;q.m.position.y=Math.max(f.y+.03,q.m.position.y+q.vy*dt);q.m.position.z+=q.vz*dt;
      q.m.rotation.set(Math.sin(f.deadT*6+q.s)*.9,q.s+f.deadT,Math.cos(f.deadT*4+q.s)*.6);if(f.deadT>3)scene.remove(q.m)}},
  yes_brute(f){if(f.atk&&f.atk.a==='hv'){if(!f._stomp&&f.actT>=foeTiming(f.atk).wind){f._stomp=1;const k=(f.D.scale||1)*1.1;
      emit(f.x+Math.sin(f.r)*k,f.y+.15,f.z+Math.cos(f.r)*k,{n:28,c:[.6,.5,.36],sp:3.2,up:.9,life:.8,size:.17,grav:3,spread:.5})}}else f._stomp=0}};

/* ----- beasts ----- */
const beastCache={};
function beastGeos(kind){if(beastCache[kind])return beastCache[kind];const P={},add=(b,mat,g)=>{const e=P[b]||(P[b]={cloth:[],glow:[]});e[mat].push(g)},c=(b,geo,col,o={})=>add(b,'cloth',fsp(geo,col,o)),gl=(b,geo,col,o={})=>add(b,'glow',fsp(geo,col,Object.assign({v:0},o)));
  let L;
  if(kind==='wolf'){const coat='#5d5853',dark='#38352f',belly='#8f877a';
    c('body',fcap(.22,.62),coat,{p:[0,.74,-.05],r:[Math.PI/2,0,0],s:[.92,1,1]});c('body',fsph(.29,14,10),coat,{p:[0,.8,.28],s:[.95,1.02,1.08]});
    c('body',fsph(.3,14,10),dark,{p:[0,.9,.36],s:[1.08,.92,.75]});c('body',fsph(.22,12,8),belly,{p:[0,.64,.18],s:[.8,.7,1.4]});for(let i=0;i<6;i++)c('body',cone(.05,.14,5),dark,{p:[0,1.0-i*.02,.2-i*.11],r:[-.5,0,0]});
    c('head',fsph(.15,14,10),coat,{p:[0,0,0],s:[1,.9,1.1]});c('head',cyl(.06,.1,.26,10),coat,{p:[0,-.04,.2],r:[Math.PI/2,0,0]});c('head',fsph(.035,8,6),FC.ink,{p:[0,-.02,.34]});
    c('head',box(.12,.04,.2),'#2b2826',{p:[0,-.1,.17]});for(let i=0;i<3;i++)for(const s of[-1,1])c('head',cone(.012,.04,4),'#efe8d8',{p:[s*(.02+i*.018),-.075,.27-i*.02],r:[Math.PI,0,0]});
    for(const s of[-1,1])c('head',cone(.055,.16,5),dark,{p:[s*.08,.14,-.03],r:[-.2,0,s*.25]}),gl('head',fsph(.024,8,6),glowC(3.4,2.1,.5),{p:[s*.07,.04,.11]});
    c('tail',fcap(.06,.36),dark,{p:[0,-.2,0]});c('tail',fsph(.07,10,8),coat,{p:[0,-.38,0],s:[1,1.4,1]});
    L={y:.62,x:.15,z:.34,up:fcap(.088,.18),low:cyl(.045,.055,.3,8),paw:fsph(.062,10,8),col:coat,col2:dark,head:[0,.98,.66],tail:[0,.86,-.42,1.1]}}
  else if(kind==='boar'){const hide='#4f3a2c',dark='#2f231b',snout='#9a6c5c';
    c('body',fcap(.36,.5),hide,{p:[0,.7,-.02],r:[Math.PI/2,0,0],s:[.92,1,1]});c('body',fsph(.36,14,10),dark,{p:[0,.95,.22],s:[1,.6,1.1]});
    for(let i=0;i<10;i++)c('body',cone(.045,.2,4),dark,{p:[0,1.12-Math.abs(i-3)*.03,.42-i*.1],r:[-.35,0,0]});
    c('head',cyl(.13,.24,.42,12),hide,{p:[0,0,.12],r:[-Math.PI/2,0,0]});c('head',cyl(.115,.12,.06,12),snout,{p:[0,0,.35],r:[Math.PI/2,0,0]});for(const s of[-1,1])c('head',fsph(.022,6,4),FC.ink,{p:[s*.04,0,.38]});
    for(const s of[-1,1]){c('head',farc(.11,.022,1.6,10),'#efe6cf',{p:[s*.12,-.02,.26],r:[0,s*Math.PI/2,Math.PI*.15]});c('head',cone(.07,.14,5),dark,{p:[s*.13,.18,-.04],r:[-.3,0,s*.5]});c('head',fsph(.02,6,4),'#1a0e0a',{p:[s*.12,.09,.1]})}
    c('tail',cyl(.015,.01,.2,5),dark,{p:[0,-.1,0]});
    L={y:.5,x:.22,z:.32,up:fcap(.09,.14),low:cyl(.05,.055,.22,8),paw:cyl(.06,.06,.06,8),col:hide,col2:dark,head:[0,.78,.6],tail:[0,.82,-.5,.9]}}
  else{const skin='#a29e90',bone='#ece4cf',dk='#5f5c55';
    c('body',fcap(.15,.72),skin,{p:[0,.86,-.05],r:[Math.PI/2,0,0],s:[.85,1,1]});c('body',fsph(.22,14,10),skin,{p:[0,.9,.32],s:[.8,1.05,1.05]});
    for(let i=0;i<5;i++)for(const s of[-1,1])c('body',farc(.17,.013,1.4,10),bone,{p:[s*.02,.9,.34-i*.07],r:[0,s>0?-.25:Math.PI+.25,Math.PI/2],s:[1,1,1.1]});
    for(let i=0;i<9;i++)c('body',cone(.03,.09,4),bone,{p:[0,1.03-Math.abs(i-2)*.012,.42-i*.1]});
    c('head',fsph(.13,14,10),skin,{p:[0,0,0],s:[.9,.85,1.2]});c('head',cyl(.05,.09,.3,10),skin,{p:[0,-.03,.22],r:[Math.PI/2,0,0]});
    for(let i=0;i<5;i++)for(const s of[-1,1])c('head',cone(.012,.06,4),bone,{p:[s*(.03+i*.012),-.08,.33-i*.04],r:[Math.PI,0,0]});
    for(const s of[-1,1])c('head',fsph(.04,8,6),FC.ink,{p:[s*.065,.04,.11]}),gl('head',fsph(.022,8,6),glowC(2.4,2.8,3.2),{p:[s*.065,.04,.135]});
    c('tail',cyl(.03,.01,.55,6),skin,{p:[0,-.27,0]});
    L={y:.78,x:.13,z:.36,up:fcap(.072,.26),low:cyl(.032,.042,.44,7),paw:fsph(.05,8,6),col:skin,col2:dk,head:[0,1.06,.72],tail:[0,.9,-.48,1.35],long:1}}
  c('leg',L.up,L.col,{p:[0,-(L.long?.2:.13),0]});c('leg',L.low,L.col2,{p:[0,-(L.long?.56:L.y*.6),-.03]});c('leg',L.paw,L.col2,{p:[0,-L.y+.04,.03],s:[1,.6,1.3]});
  const G={};for(const b in P){G[b]={};for(const k of['cloth','glow'])if(P[b][k].length){const g=mergeGeometries(P[b][k]);g.userData.shared=true;g.computeBoundingSphere();G[b][k]=g}}
  return beastCache[kind]={G,L}}
function beastRig(kind){const{G,L}=beastGeos(kind),F=foeMats(),root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const A=ART.ready&&ART.types[kind];
  const hosts={},put=(host,b)=>{hosts[b]=host;if(A||!G[b])return;for(const k in G[b]){const m=new THREE.Mesh(G[b][k],k==='glow'?M.glow:F.cloth);m.castShadow=k!=='glow';host.add(m)}};put(body,'body');
  const head=new THREE.Group();head.position.set(...L.head);body.add(head);put(head,'head');const tail=new THREE.Group();tail.position.set(L.tail[0],L.tail[1],L.tail[2]);tail.rotation.x=L.tail[3];body.add(tail);put(tail,'tail');
  const legs=[];for(const[sx,sz]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const g=new THREE.Group();g.position.set(sx*L.x,L.y,sz*L.z);put(g,'leg');body.add(g);legs.push(g)}
  if(A){hosts.leg=legs[1];const F2=artMats(),C=artCache[kind]||(artCache[kind]=artBuild(kind,hosts,root,{}));
    for(const b in C){const targets=b==='leg'?legs:[hosts[b]];for(const t of targets)for(const[g,cat]of C[b]){const me=new THREE.Mesh(g,F2[cat]);me.castShadow=cat!=='glow';t.add(me)}}}
  return{root,body,legs,head,tail,beast:kind,mat:F.cloth,phase:0}}
