
/* ===================== the story: the two first towns =====================
   New worlds only. Fairwater and Stonecross are still fighting back when the party arrives. Whoever hears a story first
   hears about the five great Wardens, from an old woman; the other town has a deserter who tells what the four Heralds
   used to be. Each is a shadow play on a cloth in the square (q2), about 50 seconds, captioned, and can be skipped or
   watched again. After that, "Find the five" marks five towns and "Break the four" marks the strongholds.
   Kept in the party record's "prog", so it counts for everyone and survives: tale5 / tale4 -> the town's site id,
   trace-<site id> -> 1 once somebody in that Warden's town has told you they were seen. */
const TALE={
  five:{who:['Mother Sorrel','Keeps the old songs'],q:'Find the five',L:[
    ['wide','Sit, sit. You\u2019ve earned a story.'],
    ['in','Twelve years ago he was only a physician, with an answer for everything.'],
    ['cloth','Then he had an army, and a spire, and the whole north holding its breath.'],
    ['cloth','Five Wardens went up to stop him. The greatest we ever had.'],
    ['cloth','One with a hammer. One with a bow. One with a bell.'],
    ['cloth','One who rode like the wind. And one who stood in front.'],
    ['low','They fought him until morning. We call it the Long Night.'],
    ['cloth','And one by one, their lights went out.'],
    ['low','By dawn there was only him.'],
    ['face','Everyone says they died up there.'],
    ['face','But I still feel them. Like a lamp left on in another room.'],
    ['cloth','All five of them. Go and look, Warden.']]},
  four:{who:['Wil Harrow','Used to carry his banner'],q:'Break the four',L:[
    ['wide','I carried his banner for six years. I\u2019m not proud of it.'],
    ['in','You\u2019ve heard of the Heralds. Everybody\u2019s frightened of them. So was I.'],
    ['cloth','But they weren\u2019t always his.'],
    ['cloth','The peacock was the pride of a garden city. Shy, if you\u2019ll believe it. It asked him: am I good enough?'],
    ['cloth','The dragon kept the hearth fires in the mountains. It asked: what is worth saving?'],
    ['cloth','The bull ploughed for a whole valley. It asked: how much is enough?'],
    ['cloth','And people climbed the steps to ask the statue\u2019s advice. It asked: what if I\u2019m wrong?'],
    ['low','He had an answer for every one of them. He always does.'],
    ['cloth','They believed him. That\u2019s all it took.'],
    ['face','I\u2019ve seen the peacock look at itself in a puddle, when it thinks nobody\u2019s there.'],
    ['cloth','Break them, if you can. I think they\u2019d thank you.']]}};
// what the lantern-keepers of rumour have to say in each Warden's town, and how each Warden is spoken of
const TRACE={oda:['the one with the hammer',['The one with the hammer? Somebody leaves bread on every step in this town, before dawn. Still warm.','It comes from the old watermill across the orchard. None of us has liked to go and ask. You might, though.']],
  tam:['the one with the bow',['The one with the bow? There\u2019s a whistling in the wood at night. The same tune, every time.','Lost folk follow it home. Not one of them has ever caught up with it.']],
  nan:['the one with the bell',['The one with the bell? Listen at midnight. One ring, out on the marsh. Just the one.','We never talk about it. We all stay up for it, though.']],
  hesper:['the one who rode',['The one who rode? Every race day a stranger comes in first, and is gone before the prize.','There\u2019s a shelf in the inn with eleven cups on it. We keep them polished.']],
  ingram:['the one who stood in front',['The one who stood in front? There are lamps burning out on the ice, where nobody lives.','I counted them once. I went home and I didn\u2019t say anything for a day.']]};
// plain eyes for the people of the north (kept out of the wardrobe's lists)
Object.defineProperty(CAT,'dots',{value:{n:'Eyes',c:'eyew',b:()=>AM(D2(s=>part(ico(.034,2),'#1d1512',{p:[s*EX,.004,.286],s:[.78,1.3,.5]})),pm().metal)}});
const TALE_CLOTH=[6.4,3.6];
const Story={props:null,chk:0,hello:false,
  is(){return!!NL.W&&NL.W.ru===2&&rules2()},
  p(k){return(Party.cur().prog||{})[k]|0},
  firsts(){return NL.W.towns.filter(t=>t.first)},ours(s){return NL.W.terrAt(s.x,s.z).owner==='party'},
  // which story a first town tells: the one told there, else the next one nobody has heard
  kind(s){if(!s||!s.first)return null;const a=this.p('tale5'),b=this.p('tale4');return a===s.id?'five':b===s.id?'four':!a?'five':!b?'four':null},
  told(k){return this.p(k==='five'?'tale5':'tale4')>0},
  key(s){return'trace-'+s.id},found(s){return this.p(this.key(s))>0},
  wardens(){return NL.W.towns.filter(t=>t.warden)},
  // where the cloth hangs: beside the square, clear of the roads, stalls and houses
  place(s){const W=NL.W;if(!W._cl)W._cl=new Map();if(W._cl.has(s.id))return W._cl.get(s.id);const T=townPlan(s,W);let best=null,bs=-1e9;for(let i=0;i<72;i++){const a=i/72*TAU;for(const r of[17.4,18.6]){const x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;let m=9;const near=(q,w)=>{m=Math.min(m,q-w)};for(const g of T.gates){const u=(x-s.x)*Math.sin(g)+(z-s.z)*Math.cos(g),v=Math.abs((x-s.x)*Math.cos(g)-(z-s.z)*Math.sin(g));if(u>0)near(v,6)}for(const h of T.L)near(Math.hypot(h.x-x,h.z-z),6.4);
      for(let j=-1;j<=1;j++){const ex=x+Math.cos(a)*j*3.4,ez=z-Math.sin(a)*j*3.4;for(const b of T.bits)near(Math.hypot(b[1]-ex,b[2]-ez),b[0]==='stall'?2.6:1.4);for(let q=0;q<4;q++){const c=q*TAU/4+.78;near(Math.hypot(s.x+Math.sin(c)*17.5-ex,s.z+Math.cos(c)*17.5-ez),1)}}
      // nothing tall between the cloth and the people watching it
      for(const b of T.bits){const u=(b[1]-s.x)*Math.sin(a)+(b[2]-s.z)*Math.cos(a),v=Math.abs((b[1]-s.x)*Math.cos(a)-(b[2]-s.z)*Math.sin(a));if(u>5&&u<r)near(v,b[0]==='stall'?4.6:3)}if(m>bs){bs=m;best={x,z,a,r,m}}}}
    // f: the way it faces (towards the well); at(u,v): u to its right, v out in front of it
    best.f=best.a+Math.PI;best.at=(u,v)=>({x:best.x+Math.sin(best.f)*v+Math.cos(best.f)*u,z:best.z+Math.cos(best.f)*v-Math.sin(best.f)*u});
    // the opening view comes from whichever side has nothing standing in the way
    let wb=-1;for(const u of[5.8,-5.8,3.6,-3.6,1.6,-1.6]){let m=9;for(let i=0;i<=24;i++){const k=i/24,p=best.at(lerp(u,-.3,k),lerp(14.6,1,k));for(const b of T.bits)if(b[0]==='lamp'||b[0]==='stall'||/tree|palm/.test(b[0]))m=Math.min(m,Math.hypot(b[1]-p.x,b[2]-p.z)-(b[0]==='stall'?1.8:.5));m=Math.min(m,Math.hypot(s.x-p.x,s.z-p.z)-1.9)}if(m>wb+.15){wb=m;best.wu=u}}
    W._cl.set(s.id,best);return best},
  // the ground kept clear in front of the cloth
  stage(s,x,z){const c=this.place(s),dx=x-c.x,dz=z-c.z,v=dx*Math.sin(c.f)+dz*Math.cos(c.f),u=dx*Math.cos(c.f)-dz*Math.sin(c.f);return v>-2.5&&v<11&&Math.abs(u)<6.5},
  // ----- the orders board, the map and the arrow -----
  step(){if(!this.is()||Endgame.won())return null;const F=this.firsts(),t5=this.told('five'),t4=this.told('four');if(t5&&t4)return null;
    const hear=F.filter(s=>this.ours(s)&&!Raid.on(s)&&this.kind(s)&&!this.told(this.kind(s))),by=L=>L.sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
    if(hear.length){const s=by(hear),k=this.kind(s),c=this.place(s),q=c.at(-4.3,1.2);return{id:'story',k:'story',sub:'hear',site:s.id,x:q.x,z:q.z,title:k==='five'?`Hear ${TALE.five.who[0]} out`:`Hear ${TALE.four.who[0]} out`,who:'Anyone',key:`By the lit cloth in ${s.name}'s square`,help:`Somebody in ${s.name} has a story to tell you.`}}
    const L=F.filter(s=>!this.ours(s)&&s.id!==this.p('tale5')&&s.id!==this.p('tale4'));if(!L.length)return null;const s=by(L);
    return{id:'story',k:'story',sub:'free',site:s.id,x:s.x,z:s.z,title:t5||t4?`Free ${s.name} too`:'Help the towns still fighting back',who:'Anyone',key:L.length>1?`Free ${F.map(q=>q.name).join(' or ')}`:`Go in through a gate of ${s.name}`,help:t5||t4?`Its people know something about the ${t5?'Heralds':'Wardens'}.`:`${F.map(q=>q.name).join(' and ')} have not given in to G.P.T. yet. They are the best place to start.`}},
  orders(){const out=[],m=this.step();if(Gran.in&&!Gran.won())out.push(Gran.card());if(Works.in&&!Works.won())out.push(Works.card());if(m)out.push(m);if(!this.is()||Endgame.won())return out;const by=(a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z);
    if(this.told('five')){const A=this.wardens(),L=A.filter(s=>s.warden==='oda'?!Oda.won():s.warden==='tam'?!Tam.won():s.warden==='nan'&&NL.W.nan?!Nan.won():Places.w(s.warden)?!Places.w(s.warden).won():!this.found(s)),left=L.length,q=Oda.known()&&!Oda.won(),q2=Tam.known()&&!Tam.won();if(q)out.push(Oda.card());if(q2)out.push(Tam.card());const q3=Nan.known()&&!Nan.won();if(q3)out.push(Nan.card());Places.cards(out);const M=L.filter(s=>!(q&&s.warden==='oda')&&!(q2&&s.warden==='tam')&&!(q3&&s.warden==='nan')&&!(Places.w(s.warden)&&Places.w(s.warden).known())).sort(by);if(M.length){const s=M[0];out.push({id:'five',k:'five',site:s.id,x:s.x,z:s.z,title:'Find the five',who:'Anyone',key:`${s.name}: ${this.ours(s)?'ask in the square':'free it, then ask around'}`,help:`${A.length-left} of 5 found. Free a marked town and ask about its Warden. ${TRACE[s.warden][0][0].toUpperCase()+TRACE[s.warden][0].slice(1)} was last seen in ${s.name}.`})}}
    else{const c=Oda.known()&&Oda.card();if(c)out.push(c);const d=Tam.known()&&Tam.card();if(d)out.push(d);const e=Nan.known()&&Nan.card();if(e)out.push(e);Places.cards(out)}
    if(this.told('four')){const L=HERALD_KEYS.filter(k=>!Heralds.dead(k)).map(k=>Heralds.site(k)).filter(Boolean).sort(by);if(L.length)out.push({id:'four',k:'four',site:L[0].id,x:L[0].x,z:L[0].z,title:'Break the four',who:'Better with friends',key:`Nearest: ${L[0].name}`,help:`${4-L.length} of 4 Heralds broken. Each one alive will stand by him at the end. The nearest is the ${L[0].name}.`})}
    return out},
  // is this place marked on the map by one of the quests?
  marked(s){if(!this.is()||Endgame.won())return false;if(s.k==='oda')return Oda.known()&&!Oda.won();if(s.k==='tam')return Tam.known()&&!Tam.won();if(s.k==='nan')return Nan.known()&&!Nan.won();{const o=Places.w(s.k);if(o)return o.known()&&!o.won()}return s.k==='town'?(s.warden&&this.told('five')&&!this.found(s)&&!(s.warden==='oda'&&Oda.p('oda'))&&!(s.warden==='tam'&&Tam.p('tam'))&&!(s.warden==='nan'&&Nan.p('nan'))&&!(Places.w(s.warden)&&Places.w(s.warden).p(s.warden)))||(s.first&&!this.told('five')&&!this.told('four'))||(s.first&&this.step()&&this.step().site===s.id):s.k==='stronghold'?this.told('four')&&!Heralds.dead(Heralds.key(s)):false},
  tip(s){if(!this.is()||s.k!=='town'||!s.warden||!this.told('five'))return'';const w=TRACE[s.warden][0];if(s.warden==='oda'&&(Oda.p('oda')||this.found(s)))return`<br>${Oda.p('oda')?'Dame Oda Quince':w[0].toUpperCase()+w.slice(1)} lives at the watermill nearby`;if(s.warden==='tam'&&(Tam.p('tam')||this.found(s)))return`<br>${Tam.p('tam')?'Tam Larkspur':w[0].toUpperCase()+w.slice(1)} lives in the wood nearby`;if(s.warden==='nan'&&NL.W.nan&&(Nan.p('nan')||this.found(s)))return`<br>${Nan.p('nan')?'Nan Teasel':w[0].toUpperCase()+w.slice(1)} runs the ferry nearby`;{const o=Places.w(s.warden);if(o&&o.tip&&(o.p(s.warden)||this.found(s)))return`<br>${o.p(s.warden)?o.full:w[0].toUpperCase()+w.slice(1)} ${o.tip()}`}return`<br>${this.found(s)?`Traced: ${w} is alive, and near here. Not ready to be found yet`:`${w[0].toUpperCase()+w.slice(1)} was last seen here`}`},
  // ----- people -----
  person(s,id,name,role,x,z,ry,look,base){const r=buildPill(Object.assign({eyew:'dots',beard:'none',extra:'none'},look));scene.add(r.root);const tag=document.createElement('div');tag.className='npct';tag.innerHTML=esc(name)+`<small>${esc(role)}</small>`;tag.style.display='none';$('tags').appendChild(tag);
    const n={id,name,role,r,base:base||'idle',mode:'idle',sp:0,look:0,talk:0,ry,x,z,lineI:0,ambT:-60,seat:null,turn:base==='sit'?0:7,tag};NPCS.push(n);return n},
  drop(n){const i=NPCS.indexOf(n);if(i>=0)NPCS.splice(i,1);scene.remove(n.r.root);n.r.root.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose()});n.tag.remove();if(Dlg.npc===n)Dlg.reset()},
  // the cloth on its frame, a lantern behind it, benches in front, and whoever tells the story
  set(s,k){this.clear();const c=this.place(s),g=new THREE.Group(),y=NL.W.h(c.x,c.z),[w,h]=TALE_CLOTH,L=[],pole='#5a412c';
    for(const q of[-1,1]){L.push(part(cyl(.09,.12,h+2,7),pole,{p:[q*(w/2+.22),(h+2)/2-.3,0]}),part(cyl(.05,.06,2.4,5),pole,{p:[q*(w/2+.22),1,-.62],r:[.52,0,0]}),part(ico(.14,1),'#c9a45c',{p:[q*(w/2+.22),h+1.75,0]}))}
    L.push(part(cyl(.07,.07,w+.9,6),pole,{p:[0,h+1.35,0],r:[0,0,Math.PI/2]}),part(cyl(.05,.05,w+.5,6),pole,{p:[0,1.02,0],r:[0,0,Math.PI/2]}));for(let i=0;i<9;i++)L.push(part(tor(.07,.018,4,8),'#d9c48e',{p:[-w/2+.2+i*(w-.4)/8,h+1.3,0]}));
    // a swag of cloth over the top, a crate and a lantern behind
    for(let i=0;i<6;i++)L.push(part(cone(.62,.6,4),i%2?'#8c3b30':'#2d6a7a',{p:[-w/2+.55+i*(w-1.1)/5,h+.98,.07],r:[Math.PI,Math.PI/4,0],s:[1,1,.12]}));L.push(part(box(.8,.7,.7),'#8a6a45',{p:[0,.35,-1.7]}),part(cyl(.14,.16,.34,8),'#3a3230',{p:[0,.87,-1.7]}));
    g.add(propMesh(L));const cv=document.createElement('canvas');cv.width=Shade.W;cv.height=Shade.H;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,1),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide,color:new THREE.Color(1.12,1.08,1.02),fog:false}));m.position.set(0,h/2+1.08,0);g.add(m);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.5,.86,.36),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.34}));gl.scale.set(12,8,1);gl.position.set(0,h/2+1,-.5);g.add(gl);
    g.position.set(c.x,y,c.z);g.rotation.y=c.f;scene.add(g);
    // benches for the audience
    const B=new THREE.Group();for(const[u,v]of[[-2.1,6.2],[2.1,6.2],[-2.5,8.6],[2.5,8.6]]){const p=c.at(u,v),b=propMesh([part(box(2.5,.12,.42),'#7a5a3c',{p:[0,.44,0],v:.06}),part(box(.14,.44,.36),'#5a412c',{p:[-1,.2,0]}),part(box(.14,.44,.36),'#5a412c',{p:[1,.2,0]})]);b.position.set(p.x,NL.W.h(p.x,p.z),p.z);b.rotation.y=c.f;B.add(b)}scene.add(B);
    const T=TALE[k],q=c.at(-4.3,1.2),n=this.person(s,'teller',T.who[0],T.who[1],q.x,q.z,c.f,k==='five'?{race:0,top:'#6b5a7a',bot:'#4a4048',hair:'#e4e0d6',head:'bun',extra:'scarf',scale:.92}:{race:0,top:'#8d8f8a',bot:'#4a4a44',hair:'#5a4030',head:'bandana',beard:'goatee',scale:1.04},k==='five'?'elder':'idle');n.tale=k;
    const lamp=propMesh([part(cyl(.05,.06,1.9,6),pole,{p:[0,.95,0]}),part(box(.3,.05,.05),pole,{p:[.12,1.86,0]}),part(box(.2,.28,.2),HC(2.6,1.38,.52),{p:[.24,1.62,0]}),part(cone(.19,.16,4),'#35302c',{p:[.24,1.84,0],r:[0,Math.PI/4,0]})]);const lp=c.at(-5.1,.7);lamp.position.set(lp.x,NL.W.h(lp.x,lp.z),lp.z);scene.add(lamp);
    this.props={s,k,g,B,lamp,cv,tx,n,c,m,gl};this.paint(0)},
  clear(){const o=this.props;if(!o)return;if(Tale.on)Tale.end(true);this.drop(o.n);scene.remove(o.g);scene.remove(o.B);scene.remove(o.lamp);o.tx.dispose();o.m.material.dispose();this.props=null},
  // between tellings the cloth shows the first picture, lit and waiting
  paint(time){const o=this.props;Shade.draw(o.cv.getContext('2d'),o.k,o.k==='five'?3:2,9,1,time);o.tx.needsUpdate=true},
  update(rdt,time){if(!this.is()){if(this.props)this.clear();return}const now=performance.now();
    if(this.props&&!Tale.on&&now-(this.pt||0)>125&&Math.hypot(P.x-this.props.c.x,P.z-this.props.c.z)<42){this.pt=now;this.paint(time)}
    if(now-this.chk<800)return;this.chk=now;const play=G.mode==='play'&&NLH.on;
    const s=play&&Towns.at&&Towns.at.first?Towns.at:null,k=s&&this.kind(s);if(!Tale.on){if(this.props&&(!s||this.props.s!==s||this.props.k!==k))this.clear();if(s&&k&&!this.props)this.set(s,k)}
    // someone who knows, in the square of each Warden's town
    const w=play&&Towns.at&&Towns.at.warden?Towns.at:null;if(w&&Towns.folk[0]){const n=Towns.folk[0];n.trace=this.told('five')?w:null;const role=n.trace&&!this.found(w)?'Knows something':n.role;if(n._role!==role){n._role=role;n.tag.innerHTML=esc(n.name)+`<small>${esc(role)}</small>`}}
    // a story that starts nearby starts for everyone who is there; further off, they hear that it was told
    for(const[q,kd]of[['tale5','five'],['tale4','four']]){const v=this.p(q),id=Party.cur().code+q,was=this.saw&&this.saw[id];if(!this.saw)this.saw={};if(was===undefined){this.saw[id]=v;continue}if(v&&!was){this.saw[id]=v;if(!play)continue;if(this.props&&this.props.s.id===v&&this.props.k===kd&&Math.hypot(P.x-this.props.c.x,P.z-this.props.c.z)<45&&!Raid.now()){if(!Tale.on){Tale.first=true;Tale.start(this.props)}}else this.news(kd)}}
    // the first thing anyone hears in a new world
    if(play&&!this.hello&&P.act!=='dead'&&!anyPanel()&&!Dlg.on){this.hello=true;const m=this.step();if(m&&m.sub==='free'&&!this.told('five')&&!this.told('four')){const F=this.firsts();setTimeout(()=>{if(NLH.on&&G.mode==='play'){showBanner('The north is his',`Two towns are still fighting back: ${F.map(q=>q.name).join(' and ')}. Help them first. They are marked on your map.`,6500,'#ffd27a')}},3400)}}},
  news(k){const five=k==='five';showBanner(TALE[k].q,five?'Five towns are marked on your map. Each is where one of the great Wardens was last seen.':'Four strongholds are marked on your map. Every Herald you break is one fewer at his side.',6000,'#ffd27a');Snd.horn();Missions.cacheKey=''},
  // ----- talking -----
  talk(n){if(n.tale){const k=n.tale,o=this.props;if(!o)return true;if(Raid.now()&&Raid.now().s===o.s)return true;
      if(!this.told(k))Dlg.open(n,k==='five'?['You\u2019re the one who rang the flag up. Good. We don\u2019t get many of those.','Come and sit by the light. There\u2019s something you should know before you go north.']:['Don\u2019t hit me. I took the mask off. I\u2019m one of the ones who took it off.','I know what the Heralds are. What they were, I mean. Let me show you.'],()=>this.begin(o));
      else Dlg.open(n,[this.hint(k,n)]);return true}
    if(n.trace){const s=n.trace,T=TRACE[s.warden];if(this.found(s)&&s.warden==='tam'){Dlg.open(n,[Tam.won()?'He walked straight in, Warden. Said my gate wanted oiling, and he was right.':'Out past the wall, where the big old tree came down. Stand still a minute and you\u2019ll hear him.']);return true}if(this.found(s)&&s.warden==='nan'&&NL.W.nan){Dlg.open(n,[Nan.won()?'She came in for lamp oil. She said two whole words to me. I\u2019m having them framed.':'Follow the reeds till you find a jetty. She\u2019ll hear you. She won\u2019t say so.']);return true}if(this.found(s)&&s.warden==='oda'){Dlg.open(n,[Oda.won()?'She sold me a loaf last spring. I haggled! With HER!':'The watermill, across the orchard. Knock loudly. Then stand back.']);return true}{const o=Places.w(s.warden);if(o&&o.found&&this.found(s)){Dlg.open(n,[o.found()]);return true}}if(this.found(s)){Dlg.open(n,['Alive, then. I always said so. Won\u2019t see anyone yet, mind. Give it time.']);return true}
      Dlg.open(n,T[1],()=>{if(this.found(s))return;Party.act({k:'prog',id:this.key(s),ph:1});Missions.cacheKey='';const left=this.wardens().filter(q=>q!==s&&!this.found(q)).length,txt=`found a trace of ${T[0]} in ${s.name}`;Party.note(txt);gainXP(300,P.x,P.y+2.6,P.z);News.send(txt,300);News.feed(`You ${txt}`);if(Missions.track==='five')Missions.track=null;showBanner('Alive',Places.w(s.warden)&&Places.w(s.warden).alive?Places.w(s.warden).alive:s.warden==='tam'?'There is whistling in the wood nearby, and it is no bird. It is marked on your map.':s.warden==='nan'&&NL.W.nan?'Somebody still runs the ferry out on the marsh, and rings one bell a night. It is marked on your map.':s.warden==='oda'?'Somebody at the old watermill is baking for the whole town. Go and see who. It is marked on your map.':left?`${T[0][0].toUpperCase()+T[0].slice(1)} is out there somewhere. ${left} more to find.`:'All five of them. Every one is out there somewhere.',5200,'#ffd27a');Snd.bell()});return true}
    return false},
  dir(s){const a=Math.atan2(s.x-P.x,s.z-P.z),N=['south','south-east','east','north-east','north','north-west','west','south-west'];return N[((Math.round(a/(TAU/8))%8)+8)%8]},
  hint(k,n){if(k==='five'){const L=this.wardens().filter(s=>!this.found(s));if(!L.length)return'All five. I knew it. I knew it, and nobody would listen to me.';const s=L[n.lineI++%L.length];return`${TRACE[s.warden][0][0].toUpperCase()+TRACE[s.warden][0].slice(1)} was last seen in ${s.name}. That\u2019s ${this.dir(s)} of here.`}
    const L=HERALD_KEYS.filter(q=>!Heralds.dead(q)).map(q=>Heralds.site(q)).filter(Boolean);if(!L.length)return'All four. I hope it was quick. I hope they knew.';const s=L[n.lineI++%L.length];return`${s.name} is ${this.dir(s)} of here. Take friends, if you\u2019ve got any.`},
  begin(o){const id=o.k==='five'?'tale5':'tale4';if(!this.told(o.k)){Party.act({k:'prog',id,ph:o.s.id});Missions.cacheKey='';if(!this.saw)this.saw={};this.saw[Party.cur().code+id]=o.s.id;const txt=`heard ${o.k==='five'?'the story of the five Wardens':'what the Heralds used to be'} in ${o.s.name}`;Party.note(txt);gainXP(200,P.x,P.y+2.6,P.z);News.send(txt,200);if(Missions.track==='story')Missions.track=null;Tale.first=true}Tale.start(o)},
  prompt(K){const o=this.props;if(!o||Tale.on||!this.told(o.k)||Raid.on(o.s))return null;const p=o.c.at(0,2.6);return Math.hypot(P.x-p.x,P.z-p.z)<2.6?{t:`<kbd>${K}</kbd>Watch the story again`,fn:()=>{Tale.first=false;Tale.start(o)}}:null},
  exit(){this.clear();this.hello=false}};

// ----- a telling: the camera, the captions and the crowd. The Warden sits still and cannot be hurt until it ends -----
const Tale={on:false,o:null,i:0,t:0,crowd:[],first:false,
  len(L){return 1.5+L[1].length*.052},
  start(o){if(this.on||!o||G.mode!=='play'||P.act==='dead'||P.act==='down')return;if(Horse.riding)Horse.dismount();if(Tower.on)Tower.close();Dlg.reset();this.on=true;this.o=o;this.i=-1;this.told=0;this.ending=false;const c=o.c,s=o.s;
    // people come and sit down
    const R=NL.W.chunkRng(s.x,s.z,s.id+91),tops=['#b0563f','#4f7f8c','#c9b57a','#8f8aa6','#5c9a48','#7a5638'];[[-2.8,6.2],[-1.6,6.2],[1.4,6.2],[2.7,6.2],[-3.1,8.6],[-1.9,8.6],[2,8.6],[3.2,8.6]].forEach(([u,v],i)=>{const p=c.at(u,v),kid=i===2||i===5,n=Story.person(s,'crowd'+i,'','',p.x,p.z,c.a,{race:Math.floor(R()*6),top:tops[i%6],bot:'#4d5a3a',hair:['#3a2418','#8c6a3c','#d9d5cc'][i%3],head:['straw','bun','beanie','none','brim','hood'][Math.floor(R()*6)],scale:kid?.7:.94+R()*.1},'sit');n.seat=.5;n.hush=true;n.r.root.position.set(p.x,NL.W.h(p.x,p.z),p.z);this.crowd.push(n)});
    const q=c.at(.15,8.7);P.x=q.x;P.z=q.z;P.r=c.a;P.vx=P.vz=P.sp=0;P.act='idle';P.lock=null;for(const n of Towns.folk)n.hide=true;this.n0={turn:o.n.turn,base:o.n.base};o.n.turn=0;o.n.base='mentor';o.n.ry=c.f+.5;
    document.body.classList.add('tale');const el=$('tale');el.classList.remove('hidden');requestAnimationFrame(()=>el.classList.remove('off'));$('taleHint').textContent=isTouch?'Tap: next line':'E: next line \u00b7 Esc: skip';$('fade').classList.add('on');setTimeout(()=>$('fade').classList.remove('on'),380);releasePointer();this.next()},
  next(){const L=TALE[this.o.k].L;this.i++;this.t=0;if(this.i>=L.length){this.end();return}const el=$('taleText');el.classList.remove('on');setTimeout(()=>{if(!this.on||!L[this.i])return;el.textContent=L[this.i][1];el.classList.add('on')},this.i?170:650);this.cam0=true;this.sfx(this.i)},
  // five notes for five Wardens: they come in one at a time, and stop one at a time
  NOTE:[196,246.9,293.7,370,440],
  sfx(i){const T=(f,d,v,at=0)=>Snd.tone('sine',f,f*.998,d,v,.8,at),k=this.o.k;if(k==='five'){if(i===3)[0,1,2,3,4].forEach(n=>{T(this.NOTE[n],3.4-n*.3,.07,.5+n*.62);T(this.NOTE[n]*2,1.6,.018,.5+n*.62)});else if(i===6)for(let n=0;n<7;n++)Snd.tone('triangle',150-n*6,60,.3,.1,.5,.4+n*.42);else if(i===7)FALLT.forEach((q,n)=>{T([196,370,293.7,246.9,440][n],q+.5,.045);Snd.tone('sine',90,40,.6,.16,.6,q+.7)});else if(i===8)Snd.tone('sawtooth',55,52,3.4,.035,.9);else if(i===10)this.NOTE.forEach((f,n)=>T(f,3,.03,.5+n*.5));else if(i===11)this.NOTE.forEach((f,n)=>{T(f,4,.05,.1);T(f*2,3,.014,.4+n*.12)});else if(i===2)Snd.tone('sine',62,46,2.6,.16,.6)}
    else{if(i>=3&&i<=6){const f=[[523,659,784],[165,220,247],[98,131,147],[262,330,392]][i-3];f.forEach((q,n)=>T(q,2,.05,.2+n*.22));Snd.tone('sawtooth',58,56,1.8,.03,.9,this.len(TALE.four.L[i])*.46)}else if(i===7)Snd.tone('sawtooth',55,52,3,.04,.9);else if(i===8)[0,1,2,3].forEach(n=>Snd.tone('triangle',420-n*50,190,.2,.09,.4,.3+n*.35));else if(i===10)[262,330,392,523].forEach((f,n)=>T(f,3.4,.05,.2+n*.35));else if(i===2)[262,330,392].forEach((f,n)=>T(f,2.4,.04,.4+n*.2))}},
  tap(){if(!this.on||this.ending||this.t<.35)return;this.next()},
  skip(){if(this.on&&!this.ending)this.end()},
  end(now){if(!this.on||this.ending)return;this.ending=true;const o=this.o,k=o.k,first=this.first;$('taleText').classList.remove('on');const fin=()=>{this.on=false;this.ending=false;this.o=null;for(const n of this.crowd)Story.drop(n);this.crowd=[];for(const n of Towns.folk)n.hide=false;if(o.n)Object.assign(o.n,{turn:this.n0.turn,base:this.n0.base,talk:0});document.body.classList.remove('tale');const el=$('tale');el.classList.add('off');setTimeout(()=>{if(!this.on)el.classList.add('hidden')},600);$('fade').classList.remove('on');camS.yaw=o.c.f;camS.pitch=.18;camS.init=false;for(const q in input)if(typeof input[q]==='number')input[q]=0;input.atkHeld=input.hvyHeld=input.useHeld=false;this.first=false;Missions.cacheKey='';if(G.mode==='play'){canvas.focus();requestLock()}if(first&&G.mode==='play')Story.news(k)};
    if(now){fin();return}$('fade').classList.add('on');setTimeout(()=>{if(this.on)fin()},420)},
  update(rdt,time){if(!this.on)return;P.vx=P.vz=P.sp=0;if(P.act!=='idle'){P.act='idle';P.actT=0}if(G.mode!=='play'||!NLH.on){this.end(true);return}
    const L=TALE[this.o.k].L,l=L[Math.min(this.i,L.length-1)],d=this.len(l);if(!this.ending){this.t+=rdt;if(this.t>=d){this.next();if(!this.on||this.ending)return}}
    // a puppet show runs at a puppet show's pace: 30 pictures a second at most
    const now=performance.now();if(now-(this.dt||0)>31){this.dt=now;Shade.draw(this.o.cv.getContext('2d'),this.o.k,Math.min(this.i,L.length-1),this.t,clamp(this.t/this.len(L[Math.min(this.i,L.length-1)]),0,1),time);this.o.tx.needsUpdate=true}
    this.o.n.talk=.8+.2*Math.sin(time*3);this.o.gl.material.opacity=.3+.03*Math.sin(time*9)},
  camera(rdt,time){const o=this.o,c=o.c,L=TALE[o.k].L,sh=L[clamp(this.i,0,L.length-1)][0],k=clamp(this.t/this.len(L[clamp(this.i,0,L.length-1)]),0,1),W=NL.W,Y=o.g.position.y,cy=Y+TALE_CLOTH[1]/2+1.08,e=easeIO(k);
    // [right of the cloth, out from it, height] for the eye, then for what it looks at
    const S={wide:[[c.wu*(1-e*.28),14.6-e*1.6,3.9-e*.6],[-.7,1.5,2.1]],in:[[1.5-e*1.2,11.6-e*3.2,2.6],[0,0,2.75]],cloth:[[-.5+e*.7,6.5-e*.7,2.86],[0,0,2.86]],low:[[-1.9+e*.6,6.1-e*.5,1.75],[.1,0,3.05]],face:[[-2.9+e*.15,3.75-e*.3,1.12],[-4.2,1.2,1.12]]}[sh],p=c.at(S[0][0],S[0][1]),q=c.at(S[1][0],S[1][1]);
    camera.position.set(p.x,Math.max(Y+S[0][2],W.h(p.x,p.z)+.5),p.z);_cl.set(q.x,Y+S[1][2],q.z);camera.position.y+=Math.sin(time*.8)*.015;camera.lookAt(_cl);
    // a narrow screen steps back until the whole cloth fits
    if(sh==='cloth'||sh==='low'){const need=TALE_CLOTH[0]/2/Math.tan(camera.fov*Math.PI/360)/camera.aspect*1.04,d=camera.position.distanceTo(_cl);if(need>d)camera.position.sub(_cl).multiplyScalar(need/d).add(_cl)}}};
$('tale').addEventListener('pointerdown',e=>{if(e.target.id==='taleSkip')return;e.preventDefault();Tale.tap()});$('taleSkip').onclick=e=>{e.stopPropagation();Tale.skip()};
