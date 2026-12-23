
/* ===================== big battles =====================
   The big moves in the war, for 4 to 8 real Wardens (companions sit these out). One battle order is on the board
   each 2-hour block, against a territory on G.P.T.'s side of the front. Everyone musters at the rally point at its
   south edge; when at least four Wardens stand there (the host among them, whose computer runs the battle) a horn
   sounds and G.P.T.'s waves march down the field from his banner at the north edge.
   The front is a tug-of-war from -1 (G.P.T.'s banner reached the rally point) to +1 (the Wardens reached his
   banner): every enemy killed pushes it north, G.P.T.'s pressure pushes it back, harder for every Warden who goes
   down. Win: the territory is taken and its neighbours pushed. Lose: G.P.T. takes ground behind you. Anyone can call
   a retreat with V: a majority ends the battle where the line stands and the front freezes there (control moves by
   how far the line got). After 15 minutes the battle ends the same way. */
const BATTLE_MIN=4,BATTLE_LEN=15*60,BATTLE_RALLY=25;
const Battle={st:null,view:null,votes:new Set(),myVote:false,paid:new Set(),props:[],propsFor:'',tickT:0,lastKills:0,downs:new Map(),
  // the battle order for this 2-hour block (added to the board by Missions.list)
  order(W,E,R){if(Endgame.won()||Endgame.lastStand())return null;if(W.ru===2){// new worlds: a siege on one of the big towns he still holds, fought on the field south of its wall
      const L=W.terr.filter(t=>W.sites[t.site].k==='town'&&t.owner!=='party').sort((a,b)=>b.z-a.z);if(!L.length)return null;const t=L[Math.floor(R()*Math.min(3,L.length))],a=Missions.spot(W,t.x,t.z+225,R,16),b=Missions.spot(W,t.x,t.z+104,R,8);
      return{id:`battle-${E}-${t.id}`,k:'battle',t:t.id,x:a.x,z:a.z,ex:b.x,ez:b.z,lvl:W.north(t.z)+.2,title:`Siege of ${t.name}`,who:`${BATTLE_MIN} to 8 Wardens (or free it yourself)`}}
    const fr=Ctrl.enemyFront(W).sort((a,b)=>b.z-a.z);if(!fr.length)return null;const t=fr[Math.floor(R()*Math.min(3,fr.length))];
    const a=Missions.spot(W,t.x,t.z+85,R,20),b=Missions.spot(W,t.x,t.z-85,R,20);
    return{id:`battle-${E}-${t.id}`,k:'battle',t:t.id,x:a.x,z:a.z,ex:b.x,ez:b.z,lvl:W.north(t.z)+.2,title:`Big battle: ${t.name}`,who:`${BATTLE_MIN} to 8 Wardens`}},
  session(){return Net.mode==='solo'?1:1+remotes.size},
  // a point on the field: f=-1 is the rally point, f=+1 is G.P.T.'s banner
  at(m,f,lane){const k=(f+1)/2,x=lerp(m.x,m.ex,k),z=lerp(m.z,m.ez,k),dx=m.ez-m.z,dz=-(m.ex-m.x),l=Math.hypot(dx,dz)||1;return{x:x+dx/l*(lane||0),z:z+dz/l*(lane||0)}},
  mid(m){return{x:(m.x+m.ex)/2,z:(m.z+m.ez)/2}},
  cur(){return Missions.list().find(q=>q.k==='battle')||null},
  // Wardens in the session with their positions (this one first)
  wardens(){const L=[];if(NLH.on&&G.mode==='play')L.push({id:Net.mode==='solo'?'me':Net.me,x:P.x,z:P.z,down:P.act==='down'||P.act==='dead'});for(const[id,a]of NLNet.north())L.push({id,x:a.x,z:a.z,down:a.act==='down'||a.act==='dead'});return L},
  // the host runs it: muster, the countdown, waves, the front, votes and the outcome; the state goes out to everyone
  update(dt){const now=performance.now();if(now-this.tickT<500)return;const step=Math.min(2,(now-(this.tickT||now))/1000);this.tickT=now;
    const lead=Net.mode!=='solo'&&Net.host;if(!lead){this.st=null;this.props_();return}const m=this.cur(),W=NL.W;let s=this.st;
    // the order changed under a battle: one being fought ends as a retreat; one still mustering just lapses
    if(s&&(!m||m.id!==s.id)&&s.ph!=='end'){if(s.ph==='on')this.finish(s,'retreat');else this.st=null;s=this.st}
    if(!m&&!s){this.props_();return}
    if(!s){s=this.st={id:m.id,tid:m.t,ph:'muster',f:0,n:0,ps:[],v:[],cd:0,left:BATTLE_LEN,kills:0,spawnT:0,res:''}}
    const mm=m||this.mm;this.mm=mm;const ws=this.wardens();
    if(s.ph==='muster'){const at=ws.filter(w=>Math.hypot(w.x-mm.x,w.z-mm.z)<BATTLE_RALLY);s.ps=at.map(w=>w.id);
      if(at.length>=BATTLE_MIN&&at.some(w=>w.id===Net.me)){s.ph='count';s.cd=10;Snd.bell()}}
    else if(s.ph==='count'){s.cd-=step;s.ps=ws.filter(w=>Math.hypot(w.x-mm.x,w.z-mm.z)<BATTLE_RALLY+10).map(w=>w.id);if(s.cd<=0){s.ph='on';s.left=BATTLE_LEN;this.votes.clear();s.kills=0;this.lastKills=0;this.wave(mm,s,ws.length);this.wave(mm,s,ws.length)}}
    else if(s.ph==='on'){const c=this.mid(mm),inF=ws.filter(w=>Math.hypot(w.x-c.x,w.z-c.z)<180);s.ps=inF.map(w=>w.id);const n=Math.max(1,inF.length);
      s.left-=step;const mine=FOES.filter(f=>f.battle===s.id&&!f.dead);s.n=mine.length;
      // waves: more Wardens, more Yesmen; later waves are tougher
      s.spawnT-=step;const cap=Math.min(36,8+4*n);if(s.spawnT<=0&&mine.length<cap){this.wave(mm,s,n);s.spawnT=7}
      // the front: kills push it north, pressure pushes it back, a Warden going down pushes it back hard
      const goal=24+8*n,k=s.kills-this.lastKills;this.lastKills=s.kills;let df=k*2/goal-step*(.0035+.004*Math.min(1,mine.length/(6*n)));
      for(const w of inF){const was=this.downs.get(w.id);if(w.down&&!was)df-=.06;this.downs.set(w.id,w.down)}
      s.f=clamp(s.f+df,-1,1);
      // enemies not fighting march to the front line
      const fp=s.f;for(const f of mine)if(f.state!=='fight'&&f.state!=='flee'){const h=this.at(mm,fp,f.lane||0);f.home=h;if(Math.hypot(f.x-h.x,f.z-h.z)>4&&f.state!=='alert')f.state='return'}
      // votes to retreat (from Wardens still on the field)
      for(const id of[...this.votes])if(!s.ps.includes(id))this.votes.delete(id);s.v=[...this.votes];
      if(s.f>=1)this.finish(s,'win');else if(s.f<=-1)this.finish(s,'lose');else if(s.ps.length&&this.votes.size*2>s.ps.length)this.finish(s,'retreat');else if(s.left<=0)this.finish(s,'retreat')}
    else if(s.ph==='end'){s.endT-=step;if(s.endT<=0)this.st=null}
    this.props_()},
  wave(m,s,n){const R=Math.random,W=NL.W,lane=(R()-.5)*50,p=this.at(m,1,lane),lvl=m.lvl+Math.min(.45,(BATTLE_LEN-s.left)/BATTLE_LEN*.45);
    const sq=spawnSquad(p.x,p.z,lvl,R,4+Math.floor(R()*3));for(const f of sq.m){f.battle=s.id;f.lane=lane+(R()-.5)*10;f.state='return';f.home=this.at(m,s.f,f.lane)}},
  kill(f){if(this.st&&f.battle===this.st.id)this.st.kills++},
  finish(s,res){const W=NL.W,t=W.terr[s.tid],m=this.mm||{};s.ph='end';s.res=res;s.endT=14;
    for(const f of FOES.slice())if(f.battle===s.id&&!f.dead)f.dispose();
    if(W.ru===2){// a won siege opens the town; a lost one costs nothing but pride
      if(res==='win'){Ctrl.push(t,100-Ctrl.value(t));const p=this.mm||t;Camp.bundle({coins:[30,45],iron:[8,14],wood:[10,16]},p.x,p.z)}else if(res==='retreat'&&s.f>.2&&Ctrl.value(t)<50)Ctrl.push(t,50-Ctrl.value(t));Party.note(res==='win'?`won the siege of ${t.name}`:`fell back from ${t.name}`)}
    else if(res==='win'){Ctrl.push(t,100);for(const nb of W.nb[t.id]){const q=W.terr[nb];if(q.owner!=='party')Ctrl.push(q,25)}Party.note(`won the battle of ${t.name} and took it`)}
    else if(res==='lose'){const back=[...W.nb[t.id]].map(i=>W.terr[i]).filter(q=>q.owner==='party').sort((a,b)=>a.z-b.z)[0];if(back)Ctrl.push(back,-40);Party.note(`lost the battle of ${t.name}`)}
    else{const dv=Math.round(s.f*50);if(dv)Ctrl.push(t,dv);Party.note(`fell back from ${t.name}; the front ${dv>0?`moved ${dv} north`:dv<0?`gave ${-dv}`:'held'}`)}
    Party.act({k:'done',id:s.id});s.dv=res==='retreat'?Math.round(s.f*50):0;this.votes.clear();this.downs.clear()},
  // ----- network: the host's battle goes out with its state; votes come in as events -----
  out(s){if(this.st&&this.st.ph)s.bt={id:this.st.id,tid:this.st.tid,ph:this.st.ph,f:rnd1(this.st.f,3),n:this.st.n,ps:this.st.ps,v:this.st.v,cd:Math.ceil(this.st.cd),left:Math.ceil(this.st.left),res:this.st.res,dv:this.st.dv||0}},
  in(peers){if(Net.mode==='solo'){this.view=null;return}if(Net.host){this.view=this.st;return}let v=null;for(const p of peers)if(p.s&&p.s.h===1&&p.s.bt&&typeof p.s.bt==='object')v=p.s.bt;this.view=v},
  vote(){const v=this.view||this.st;if(!v||v.ph!=='on')return;const me=Net.me;if(!v.ps.includes(me)){toast('Only Wardens on the field can vote.');return}this.myVote=!(v.v||[]).includes(me);
    if(Net.host){this.myVote?this.votes.add(me):this.votes.delete(me)}else NLNet.send(Net.hostId,'vote',{b:v.id,y:this.myVote?1:0});toast(this.myVote?'You vote to retreat.':'You take back your vote.')},
  takeVote(e,from){if(!this.st||this.st.ph!=='on'||e.b!==this.st.id)return;e.y?this.votes.add(from):this.votes.delete(from)},
  // is this Warden on a battlefield right now? (companions wait at the rally point)
  onField(){const v=this.view||this.st;return!!(v&&(v.ph==='on'||v.ph==='count')&&v.ps.includes(Net.mode==='solo'?'me':Net.me))},
  rally(){const m=this.cur();return m?{x:m.x,z:m.z}:null},
  // no ordinary spawns on a battlefield while it is being fought over
  blocks(c){const v=this.view||this.st,m=this.cur();if(!v||v.ph!=='on'||!m)return false;const p=this.mid(m);return Math.hypot(c.x0+32-p.x,c.z0+32-p.z)<200},
  // ----- what everyone sees: banners, the front line in the field, the HUD bar, and rewards -----
  // a finished battle leaves the orders board at once, so the last one is kept until its end screen is over
  props_(){const v=this.view||this.st,c=NLH.on?this.cur():null;if(c)this.last=c;const m=c||(NLH.on&&v&&v.ph==='end'&&this.last&&this.last.id===v.id?this.last:null),key=m?m.id:'';
    if(this.propsFor!==key){for(const p of this.props)scene.remove(p);this.props=[];this.propsFor=key;
      if(m){const mk=(x,z,col)=>{const g=propMesh([part(cyl(.08,.1,6,6),PAL.timber,{p:[0,3,0]}),part(box(1.6,2.2,.05),col,{p:[.82,4.7,0]}),part(box(.3,2.2,.06),'#2a211c',{p:[.82,4.7,.02]})]);g.position.set(x,H(x,z),z);scene.add(g);this.props.push(g)};
        mk(m.x,m.z,'#c9a45c');mk(m.ex,m.ez,'#efe9dc');this.line=[];for(let i=0;i<7;i++){const g=propMesh([part(cyl(.07,.07,3.2,6),'#ffd27a',{p:[0,1.6,0]}),part(new THREE.SphereGeometry(.25,8,6),HC(3,2,.6),{p:[0,3.3,0]})]);scene.add(g);this.props.push(g);this.line.push(g)}}}
    if(m&&this.line){const f=v&&v.ph!=='muster'?v.f:0,show=!!(v&&(v.ph==='on'||v.ph==='count'));this.line.forEach((g,i)=>{const p=this.at(m,f,(i-3)*9);g.position.set(p.x,H(p.x,p.z),p.z);g.visible=show})}
    this.hud(m,v)},
  hud(m,v){const el=$('battle');if(!m||!NLH.on){if(!el.classList.contains('hidden'))show('battle',false);return}const p=this.mid(m),near=Math.hypot(P.x-p.x,P.z-p.z)<260;
    if(!near&&!(v&&v.ph==='end')){show('battle',false);return}show('battle',true);const name=NL.W.terr[m.t].name;let line='',f=v?v.f:0;
    if(!v||v.ph==='muster'){const n=v?v.ps.length:this.wardens().filter(w=>Math.hypot(w.x-m.x,w.z-m.z)<BATTLE_RALLY).length;line=this.session()<BATTLE_MIN?`Needs ${BATTLE_MIN} Wardens in the session (you have ${this.session()})`:`Muster at the gold banner: ${n} of ${BATTLE_MIN} Wardens${Net.mode!=='solo'&&!Net.host?' (the host leads)':''}`}
    else if(v.ph==='count')line=`The horn sounds in ${v.cd}\u2026`;
    else if(v.ph==='on'){const lf=Math.ceil(v.left),mm=Math.floor(lf/60),ss=String(lf%60).padStart(2,'0');line=`Wardens ${v.ps.length} \u00b7 Yesmen ${v.n} \u00b7 ${mm}:${ss} \u00b7 retreat votes ${v.v.length} of ${Math.floor(v.ps.length/2)+1}`}
    else{line=rules2()?(v.res==='win'?`Victory! ${name} is free.`:'The Wardens fell back. The town is still his.'):v.res==='win'?'Victory! The territory is ours.':v.res==='lose'?'Defeat. G.P.T. takes ground behind us.':`The Wardens fell back. ${v.dv>0?`The front moved ${v.dv} north.`:v.dv<0?`The front gave ${-v.dv}.`:'The front held.'}`;
      const me=Net.mode==='solo'?'me':Net.me;if(!this.paid.has(v.id)&&v.ps.includes(me)){this.paid.add(v.id);const lv=1+NL.W.north(m.z);gainXP((v.res==='win'?800:v.res==='lose'?150:300)*lv,P.x,P.y+2.6,P.z);
        showBanner(name,v.res==='win'?'The battle is won.':v.res==='lose'?'The battle is lost.':'The line holds where it stands.',4200,v.res==='lose'?'#ff9a7a':'#ffd27a')}}
    const t=`${rules2()?'Siege':'Big battle'} \u00b7 ${name}`;if($('btName').textContent!==t)$('btName').textContent=t;if($('btLine').textContent!==line)$('btLine').textContent=line;
    $('btMark').style.left=((f+1)/2*100).toFixed(1)+'%';$('btGold').style.width=((f+1)/2*100).toFixed(1)+'%';
    const can=!!(v&&v.ph==='on');show('btVote',can);if(can)$('btVote').textContent=(v.v||[]).includes(Net.me)?'Take back vote (V)':'Vote to retreat (V)'}};
$('btVote').onclick=()=>Battle.vote();
