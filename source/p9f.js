
/* ===================== the party and its clock =====================
   Two sets of rules (rec.ru). Worlds founded before 0.12 keep theirs: the front line and the 50-hour clock (1). Worlds
   founded since are played by "land you claim" (2): no clock to beat, every settlement owns the land around it, and any
   of them can be freed in any order. Such a world still counts its hours of play (rec.clock, for new orders and to tell
   which of two copies is newer), but nothing ends when they pass; the party server gets them as "time", and its own
   "clock" stays at 0, so the rules already published there need no change.
   Every Warden belongs to one party. A party is a code, a name, a world seed, a 50-hour clock, its members and a short
   log of what happened. It is kept in two places:
   - on this computer (always), and merged with friends' copies whenever you play together;
   - in Firebase (only if CFG.FIREBASE is filled in), so the party is shared even when members play on different nights.
   The clock ticks while anyone in the session is in the Northlands and playing; time in Kindlewick or the menus is free.
   With Firebase, each Warden adds the minutes they spent north, but a minute counts once however many were playing. */
const VILLAGE_TOP=['level','xp','pts','attrs','remedy'],VILLAGES_MAX=12;
const PARTY_KEY='hallowed-ward.party.v1',CLOCK_MAX=50*3600,FB_URL='https://www.gstatic.com/firebasejs/10.14.1/';
function partyCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
const clockMax=r=>r&&r.ru===2?3.6e6:CLOCK_MAX,rules2=()=>{const c=Party.cur();return!!c&&c.ru===2};
function fmtClock(s){s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h+'h '+String(m).padStart(2,'0')+'m'}
function fmtAgo(t){const d=(Date.now()-t)/1000;return d<90?'just now':d<5400?Math.round(d/60)+' min ago':d<129600?Math.round(d/3600)+' h ago':Math.round(d/86400)+' days ago'}
// orders in the party record: index -> [kind 0 hunt / 1 distress (no longer made) / 2 spy, territory or village id, clock second it came in]
const DONE_KEEP=1000,ordOk=(i,e)=>Number.isInteger(i)&&i>=0&&i<3000&&Array.isArray(e)&&e.length===3&&[0,1,2].includes(+e[0])&&e.every(v=>isFinite(v)),
  // what goes to friends: the orders not yet done, and the newest few
  ordOut=r=>{const o={},d=new Set(r.done),K=Object.keys(r.ord||{}).map(Number),top=K.length?Math.max(...K):0;for(const k of K)if(k>top-40||!d.has('o-'+k))o[k]=r.ord[k];return o};
const Party={sv:new Set(),rec:null,fb:null,fbState:'off',mins:new Set(),flushT:0,saveT:0,dirty:false,host:null,pfT:0,trip:null,seenAt:0,
  pid(){if(!save.pid){save.pid=Math.random().toString(36).slice(2,12);persist()}return save.pid},
  // ----- the record -----
  blank(seed,ru){return{ru:ru===1?1:2,code:partyCode(),name:(safeName(save.name)||'Warden')+"'s party",seed:(seed>>>0)||((Math.floor(Math.random()*4294967295)>>>0)||1),clock:0,made:Date.now(),members:{},log:[],saved:[],ctrl:{},done:[],prog:{},ca:{},ord:{},heralds:{},won:null,reb:[],res:{},used:{},camp:{},up:0}},
  clean(r){const ru=r.ru===2?2:1,o={ru,code:String(r.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6),name:String(r.name||'A party').slice(0,32),seed:(+r.seed>>>0)||1,clock:clamp(ru===2?Math.max(+r.time||0,+r.clock||0):+r.clock||0,0,clockMax({ru})),
      made:+r.made||Date.now(),members:{},log:[],up:r.up?1:0,lastMin:+r.lastMin||0,saved:Array.isArray(r.saved)?r.saved.filter(n=>Number.isInteger(n)&&n>=0&&n<500).slice(0,64):[],ctrl:{},done:[],prog:{},ca:{},ord:{},heralds:{},won:isFinite(r.won)&&r.won!=null?+r.won:null,reb:Array.isArray(r.reb)?r.reb.filter(x=>typeof x==='string'&&x.length<16).slice(-400):[],res:{},used:{},camp:{}};
    if(r.heralds&&typeof r.heralds==='object')for(const k of HERALD_KEYS)if(isFinite(r.heralds[k]))o.heralds[k]=+r.heralds[k];
    if(r.ctrl&&typeof r.ctrl==='object')for(const k in r.ctrl){const e=r.ctrl[k];if(Array.isArray(e)&&isFinite(e[0])&&isFinite(e[1])&&+k>=0&&+k<200)o.ctrl[+k]=[clamp(+e[0],0,100),+e[1]]}
    if(Array.isArray(r.done))o.done=r.done.filter(x=>typeof x==='string'&&x.length<40).slice(-DONE_KEEP);
    if(r.prog&&typeof r.prog==='object')for(const k in r.prog)if(k.length<40)o.prog[k]=clamp(r.prog[k]|0,0,9);
    if(r.ca&&typeof r.ca==='object')for(const k in r.ca)if(+k>=0&&+k<(ru===2?3000:100)&&Number.isInteger(r.ca[k]))o.ca[+k]=r.ca[k];
    if(r.ord&&typeof r.ord==='object')for(const k in r.ord)if(ordOk(+k,r.ord[k]))o.ord[+k]=r.ord[k].map(Number);
    // the camp's stores: each Warden's tallies (gathered, spent) and the buildings' levels
    for(const f of['res','used'])if(r[f]&&typeof r[f]==='object')for(const k in r[f]){const a=r[f][k];if(Array.isArray(a)&&k.length<=16)o[f][k]=a.slice(0,5).map(v=>clamp(Math.floor(+v||0),0,1e6))}
    if(r.camp&&typeof r.camp==='object')for(const k of CAMP_KEYS)if(r.camp[k]!=null)o.camp[k]=clamp(r.camp[k]|0,0,CAMP_UP[k].lv.length);
    if(r.members&&typeof r.members==='object')for(const k in r.members){const m=r.members[k];if(m&&typeof m==='object')o.members[String(k).slice(0,16)]={n:safeName(m.n),last:+m.last||0,north:+m.north||0}}
    if(Array.isArray(r.log))o.log=r.log.filter(e=>e&&e.id&&e.t).slice(-40).map(e=>({id:String(e.id).slice(0,24),t:+e.t,who:safeName(e.who),txt:String(e.txt||'').slice(0,140)}));
    return o},
  load(){let r=null;try{r=JSON.parse(localStorage.getItem(PARTY_KEY)||'null')}catch(e){}
    if(r&&r.code&&r.seed)this.rec=this.clean(r);
    else{// Stage 0 worlds carry over: the seed you already have becomes your own party
      this.rec=this.blank(save.nl&&save.nl.seed,save.nl&&save.nl.seed?1:2);this.note(save.nl&&save.nl.seed?'kept their Northlands world and founded the party':'founded the party');this.store()}
    save.nl.seed=this.rec.seed;this.seenAt=(this.rec.members[this.pid()]||{}).last||0;this.member()},
  store(){if(SAVE_LOCK)return;try{localStorage.setItem(PARTY_KEY,JSON.stringify(this.rec))}catch(e){}this.dirty=false},
  member(){const m=this.rec.members[this.pid()]||{north:0};m.n=safeName(save.name);m.last=Date.now();this.rec.members[this.pid()]=m;return m},
  // o.id gives an event a fixed id so the same event logged by two Wardens shows once; o.who names someone else
  note(txt,o){o=o||{};const e={id:o.id||this.pid()+'-'+Date.now().toString(36),t:Date.now(),who:o.who||safeName(save.name),txt};if(this.rec.log.some(x=>x.id===e.id))return e;this.rec.log.push(e);if(this.rec.log.length>40)this.rec.log.splice(0,this.rec.log.length-40);this.store();if(this.fb)this.fbLog(e);return e},
  // the party this session plays in: a guest uses the host's; everyone else their own
  cur(){if(Net.mode!=='solo'&&!Net.host&&this.host)return this.host;return this.rec},
  visiting(){const c=this.cur();return c!==this.rec&&c.code!==this.rec.code},
  left(){return rules2()?Infinity:CLOCK_MAX-this.cur().clock},
  // copy another member's record into ours (both are the same party)
  merge(o){if(!o||o.code!==this.rec.code)return false;const r=this.rec;let ch=false;if(o.ru===2&&r.ru!==2){r.ru=2;ch=true}
    if(o.clock>r.clock){r.clock=Math.min(clockMax(r),o.clock);ch=true}
    for(const k in o.members||{}){const a=o.members[k],b=r.members[k];if(k===this.pid())continue;if(!b||a.last>b.last){r.members[k]=a;ch=true}}
    const ids=new Set(r.log.map(e=>e.id));for(const e of o.log||[])if(!ids.has(e.id)){r.log.push(e);ch=true}
    for(const id of o.saved||[])if(!r.saved.includes(id)){r.saved.push(id);ch=true}
    if(this.mergeWar(r,o))ch=true;
    if(ch){r.log.sort((a,b)=>a.t-b.t);if(r.log.length>40)r.log.splice(0,r.log.length-40);this.store()}return ch},
  // ----- what goes over the network to friends -----
  out(s){const c=this.cur();s.pt=[c.code,c.name,Math.floor(c.clock)];
    const now=performance.now();if(now-this.pfT>2000){this.pfT=now;const r=this.rec;s.pf={ru:r.ru,code:r.code,name:r.name,seed:r.seed,clock:Math.floor(r.clock),made:r.made,members:r.members,log:r.log.slice(-12),saved:r.saved,ctrl:r.ctrl,done:r.done.slice(-400),prog:r.prog,ca:r.ca,ord:ordOut(r),heralds:r.heralds,won:r.won,reb:r.reb,res:r.res,used:r.used,camp:r.camp}}
    if(this.sv.size)s.sv=[...this.sv]},
  in(peers){if(Net.mode==='solo'){this.host=null;return}
    for(const p of peers){const s=p.s;if(!s)continue;
      if(s.pf&&typeof s.pf==='object'){const f=this.clean(s.pf);if(s.h===1&&!Net.host){this.host=f;
        // joining a friend makes their world yours (kept in your worlds list; your own stays there too)
        if(Net.adopt){Net.adopt=false;if(f.code&&f.code!==this.rec.code){this.tripEnd();this.joinRec(f);if(this.fb)this.fbOpen().catch(()=>{});if(G.mode==='play'||G.mode==='title')toast(`You are now part of ${f.name}.${this.fresh?" You start here at level 1 with the Warden's blade.":''}`)}}}else if(s.h===1&&this.host&&this.host.code===f.code)Object.assign(this.host,f);this.merge(f)}
      if(Array.isArray(s.pt)&&s.h===1&&!Net.host&&this.host&&this.host.code===s.pt[0])this.host.clock=Math.max(this.host.clock,+s.pt[2]||0);
      // a guest saved a village in this (the host's) war
      if(Net.host&&Array.isArray(s.sv)){const W=NL.W||NL.world();for(const id of s.sv)if(Number.isInteger(id)&&!this.rec.saved.includes(id)&&W&&W.sites[id]&&W.sites[id].k==='village'){this.rec.saved.push(id);this.note(`saved ${W.sites[id].name} from the flames`,{who:safeName(s.n)});if(this.fb)this.fbSaved(this.rec.code,id)}}}
    if(this.sv.size&&this.host)for(const id of[...this.sv])if(this.host.saved.includes(id))this.sv.delete(id)},
  // ----- the clock -----
  running(peers){if(this.cur().won!=null)return false;if(G.mode==='play'&&NLH.on&&!(G.paused&&Net.mode==='solo'))return true;
    if(Net.mode!=='solo')for(const p of peers||[])if(p.s&&p.s.go===1&&p.s.w===1)return true;return false},
  update(rdt){const peers=Net.mode==='solo'?[]:netPeers(),run=this.running(peers),c=this.cur();this.on=run;
    if(run&&c.clock<clockMax(c)){
      // only the Warden who keeps this session's clock adds time: the host in co-op (for everyone north), or a solo Warden
      const keeper=Net.mode==='solo'||Net.host;if(keeper||this.fb){c.clock=Math.min(clockMax(c),c.clock+rdt);this.dirty=true}
      if(G.mode==='play'&&NLH.on){const m=this.member();m.north=(m.north||0)+rdt;this.mins.add(Math.floor(Date.now()/60000))}
      if(this.trip)this.trip.t+=rdt}
    // saving and sending run on real seconds, so a slow computer saves just as often as a fast one
    const now=performance.now();if(c===this.rec&&this.dirty&&now-this.saveT>10000){this.saveT=now;this.member();this.store()}
    if(this.fb&&now-this.flushT>20000){this.flushT=now;this.fbFlush()}
    this.hud()},
  hud(){const el=$('clock');if(!el)return;const c=this.cur(),left=c.ru===2?Infinity:CLOCK_MAX-c.clock;
    let t=c.ru===2?Towns.tally():left<=0?'The Last Stand':`${fmtClock(left)} left`+(this.on?'':' \u00b7 paused');
    if(c.won!=null){const R=NL.W?Endgame.ruins():[],d=R.filter(q=>q.done>=q.n).length;t='The war is won'+(R.length?` \u00b7 ${d} of ${R.length} villages raised`:'')}
    if(el.dataset.t!==t){el.dataset.t=t;el.textContent=t;el.classList.toggle('run',!!this.on);el.classList.toggle('out',left<=0)}},
  // ----- trips north, for the log -----
  tripStart(){this.trip={t:0,kills:0,squads:0}},
  tripEnd(){const t=this.trip;this.trip=null;if(!t||t.t<60)return;let s=`spent ${fmtClock(t.t).replace(/^0h /,'')} in the Northlands`;
    if(t.squads)s+=`, broke ${t.squads} ${t.squads===1?'squad':'squads'}`;else if(t.kills)s+=`, felled ${t.kills} ${t.kills===1?'enemy':'enemies'}`;this.note(s)},
  // ----- leaving and joining -----
  // a village saved from the flames, for the party whose war this is
  saveVillage(s){const c=this.cur();if(c===this.rec||c.code===this.rec.code){if(!this.rec.saved.includes(s.id))this.rec.saved.push(s.id);this.note(`saved ${s.name} from the flames`)}if(c!==this.rec)this.sv.add(s.id);if(this.fb)this.fbSaved(c.code,s.id)},
  // ----- the war's shared state: control bars, finished orders, spy-op progress, counterattack targets -----
  // two copies of the same party merge: the later change to a control bar wins, orders done and targets only add up
  mergeWar(r,o){let ch=false;for(const k in o.ctrl||{}){const a=o.ctrl[k],b=r.ctrl[k];if(!b||a[1]>b[1]){r.ctrl[k]=a;ch=true}}
    for(const id of o.done||[])if(!r.done.includes(id)){r.done.push(id);ch=true}if(r.done.length>DONE_KEEP)r.done.splice(0,r.done.length-DONE_KEEP);
    for(const k in o.prog||{})if((o.prog[k]|0)>(r.prog[k]|0)){r.prog[k]=o.prog[k];ch=true}
    for(const k in o.ca||{})if(r.ca[k]==null){r.ca[k]=o.ca[k];ch=true}
    if(!r.ord)r.ord={};for(const k in o.ord||{})if(r.ord[k]==null&&ordOk(+k,o.ord[k])){r.ord[k]=o.ord[k];ch=true}
    for(const k in o.heralds||{})if(r.heralds[k]==null||o.heralds[k]<r.heralds[k]){r.heralds[k]=o.heralds[k];ch=true}
    if(o.won!=null&&(r.won==null||o.won<r.won)){r.won=o.won;ch=true}for(const id of o.reb||[])if(!r.reb.includes(id)){r.reb.push(id);ch=true}
    if(this.mergeCamp(r,o))ch=true;return ch},
  // the camp's stores only ever count up, so two copies merge by taking the larger of each number
  mergeCamp(r,o){let ch=false;for(const f of['res','used']){if(!r[f])r[f]={};for(const k in o[f]||{}){const a=o[f][k],b=r[f][k]||(r[f][k]=[0,0,0,0,0]);for(let i=0;i<5;i++)if((a[i]|0)>(b[i]|0)){b[i]=a[i]|0;ch=true}}}
    if(!r.camp)r.camp={};for(const k in o.camp||{})if((o.camp[k]|0)>(r.camp[k]|0)){r.camp[k]=o.camp[k]|0;ch=true}return ch},
  // apply one change to a record
  apply(r,a){if(a.k==='ctrl'){const cur=r.ctrl[a.tid],gen=NL.W&&NL.W.terr[a.tid]?CTRL_START[NL.W.terr[a.tid].gen]:50,v=cur?cur[0]:gen;r.ctrl[a.tid]=[clamp(v+a.dv,0,100),Math.max(Math.floor(r.clock),cur?cur[1]+1:0)]}
    else if(a.k==='done'){if(!r.done.includes(a.id))r.done.push(a.id)}else if(a.k==='prog'){r.prog[a.id]=Math.max(r.prog[a.id]|0,a.ph|0)}else if(a.k==='ca'){if(r.ca[a.i]==null)r.ca[a.i]=a.tid}else if(a.k==='ord'){if(!r.ord)r.ord={};if(r.ord[a.i]==null&&ordOk(a.i,a.o))r.ord[a.i]=a.o.map(Number)}else if(a.k==='herald'&&HERALD_KEYS.includes(a.key)){if(r.heralds[a.key]==null)r.heralds[a.key]=Math.floor(r.clock)}else if(a.k==='won'){if(r.won==null)r.won=Math.floor(r.clock)}else if(a.k==='reb'&&typeof a.id==='string'){if(!r.reb.includes(a.id))r.reb.push(a.id)}
    else if(a.k==='res'&&typeof a.pid==='string'&&a.pid.length<=16){const o={res:{},used:{}};if(Array.isArray(a.g))o.res[a.pid]=a.g.slice(0,5).map(v=>clamp(Math.floor(+v||0),0,1e6));if(Array.isArray(a.u))o.used[a.pid]=a.u.slice(0,5).map(v=>clamp(Math.floor(+v||0),0,1e6));this.mergeCamp(r,o)}
    else if(a.k==='camp'&&CAMP_UP[a.up]){if(!r.camp)r.camp={};r.camp[a.up]=Math.max(r.camp[a.up]|0,clamp(a.lv|0,0,CAMP_UP[a.up].lv.length))}},
  // a change to the war: made in our own record, or (when visiting someone else's war) sent to its host, who also passes it
  // on to Firebase (sending it from here too would push the same control bar twice)
  act(a){const c=this.cur(),own=c===this.rec||c.code===this.rec.code,viaHost=Net.mode!=='solo'&&!Net.host&&!!Net.hostId;if(own){this.apply(this.rec,a);this.store()}if(c!==this.rec)this.apply(c,a);
    if(viaHost)NLNet.send(Net.hostId,'pact',{a});else if(this.fb&&own)this.fbAct(c.code,a);Missions.cacheKey='';if(a.k==='ctrl'){Tower.wash=null}},
  async fbAct(code,a){try{await this.fb.F.runTransaction(this.fb.db,async tx=>{const ref=this.ref(code),s=await tx.get(ref);if(!s.exists())return;const d=this.clean(Object.assign({},s.data(),{code}));this.apply(d,a);
      tx.update(ref,a.k==='ctrl'?{ctrl:d.ctrl}:a.k==='done'?{done:d.done}:a.k==='prog'?{prog:d.prog}:a.k==='herald'?{heralds:d.heralds}:a.k==='won'?{won:d.won}:a.k==='reb'?{reb:d.reb}:a.k==='ord'?{ord:d.ord}:a.k==='res'?{res:d.res,used:d.used}:a.k==='camp'?{camp:d.camp}:{ca:d.ca})})}catch(e){}},
  leave(){this.tripEnd();const old=this.rec.name;this.keep();this.rec=this.blank(0);this.wear(this.rec.code,this.rec.seed);this.member();this.note('founded the party');save.nl.seed=this.rec.seed;persist();this.store();if(this.fb)this.fbCreate();return old},
  joinRec(r,back){const other=!this.rec||String(r.code||'').toUpperCase()!==this.rec.code;if(other)this.keep();this.rec=this.clean(r);this.rec.up=r.up?1:0;if(other)this.wear(this.rec.code,this.rec.seed);
    this.member();this.note(back?'came back to the party':'joined the party');save.nl.seed=this.rec.seed;persist();this.store()},
  // ----- your parties: each keeps its own level, XP and gear; your name, race and clothes are the same in all of them -----
  villages(){if(!save.villages||typeof save.villages!=='object'||Array.isArray(save.villages))save.villages={};return save.villages},
  // put away the current party's progress (and a copy of its record, so it can be rejoined even offline)
  keep(){const r=this.rec;if(!r||!r.code)return;const v=this.villages(),top={},cp=o=>JSON.parse(JSON.stringify(o==null?null:o));for(const k of VILLAGE_TOP)top[k]=cp(save[k]);
    v[r.code]={name:r.name,t:Date.now(),top,nl:cp(save.nl),rec:cp(r)};for(const k of Object.keys(v).sort((a,b)=>v[b].t-v[a].t).slice(VILLAGES_MAX))delete v[k]},
  // take up the progress kept for this party, or start fresh in it: level 1, the Warden's blade
  wear(code,seed){const v=this.villages()[code],d=defSave();this.fresh=!v;for(const k of VILLAGE_TOP)save[k]=v&&v.top&&v.top[k]!=null?v.top[k]:d[k];
    save.nl=Object.assign(d.nl,v&&v.nl&&typeof v.nl==='object'?v.nl:{});save.nl.seed=seed;delete this.villages()[code];
    if(NLH.on)Comp.exit();const S=stats();P.hp=Math.min(P.hp,S.hp);P.st=Math.min(P.st,S.st);P.fp=Math.min(P.fp,S.fp);P.tonic=Math.min(P.tonic,maxTonic());
    Wpn.dress();Wpn.hud(true);Gear.hud(true)},
  // every party this Warden has been in, the current one first
  list(){const L=[{code:this.rec.code,name:this.rec.name,lv:save.level,t:Date.now(),now:true}];const v=this.villages();
    for(const k of Object.keys(v).sort((a,b)=>v[b].t-v[a].t))if(k!==this.rec.code)L.push({code:k,name:v[k].name,lv:(v[k].top&&v[k].top.level)||1,t:v[k].t});return L},
  // back to a party from the list: its kept record, brought up to date from the party server when there is one
  async rejoin(code){const v=this.villages()[code];if(!v||!v.rec){if(this.fb)return this.fbJoin(code);throw new Error('That party is no longer on this computer.')}
    this.tripEnd();this.joinRec(Object.assign({},v.rec,{code}),true);if(this.fb){try{await this.fbOpen()}catch{ /* the kept copy is used until the server answers */ }}return this.rec.name},
  rename(n){n=String(n||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,32);if(!n)return;this.rec.name=n;this.store();if(this.fb)this.fbSet({name:n})},
  // ----- "while you were away" -----
  away(){const me=this.pid(),since=this.seenAt;if(!since)return null;const ev=this.rec.log.filter(e=>e.t>since&&!e.id.startsWith(me+'-'));if(!ev.length)return null;return ev.slice(-6)},
  // ----- Firebase (optional) -----
  async fbStart(){const C=CFG.FIREBASE;if(!C||!C.projectId){this.fbState='off';Cloud.fail();return}this.fbState='connecting';
    try{const[A,U,F]=await Promise.all([import(FB_URL+'firebase-app.js'),import(FB_URL+'firebase-auth.js'),import(FB_URL+'firebase-firestore.js')]);
      const app=A.initializeApp(C),auth=U.getAuth(app);await auth.authStateReady();if(!auth.currentUser)await U.signInAnonymously(auth);const db=F.getFirestore(app);this.fb={F,db};this.fbState='on';Cloud.start({U,auth,F,db});
      await this.fbOpen()}catch(e){console.warn('Firebase unavailable',e);this.fb=null;this.fbState='failed';if(!Cloud.fb)Cloud.fail()}
    partyUI.render()},
  ref(code){return this.fb.F.doc(this.fb.db,'parties',code||this.rec.code)},
  // a party only on this computer goes up the first time Firebase is reachable
  async fbOpen(){const{F}=this.fb;const snap=await F.getDoc(this.ref());if(!snap.exists())await this.fbCreate();else{this.fbTake(snap.data());this.rec.up=1;this.store()}
    await this.fbMember();this.fbWatch()},
  async fbCreate(){const{F}=this.fb,r=this.rec;await F.setDoc(this.ref(),{ru:r.ru,code:r.code,name:r.name,seed:r.seed,clock:r.ru===2?0:Math.floor(r.clock),time:r.ru===2?Math.floor(r.clock):0,lastMin:0,made:r.made,members:r.members,log:r.log.slice(-40),saved:r.saved,ctrl:r.ctrl,done:r.done,prog:r.prog,ca:r.ca,ord:r.ord,heralds:r.heralds,won:r.won,reb:r.reb,res:r.res||{},used:r.used||{},camp:r.camp||{}});r.up=1;this.store();this.fbWatch()},
  fbWatch(){const{F}=this.fb;if(this.unsub)this.unsub();const code=this.rec.code;this.unsub=F.onSnapshot(this.ref(),s=>{if(s.exists()&&code===this.rec.code){this.fbTake(s.data());partyUI.render()}},()=>{})},
  // the server's copy wins for the clock, members and log; our own unsent minutes are added on the next flush
  fbTake(d){const r=this.rec,o=this.clean(Object.assign({},d,{code:r.code}));if(o.ru===2)r.ru=2;r.clock=Math.max(r.clock,o.clock);r.lastMin=o.lastMin;r.name=o.name;for(const k in o.members)if(k!==this.pid())r.members[k]=o.members[k];
    const ids=new Set(r.log.map(e=>e.id));for(const e of o.log)if(!ids.has(e.id))r.log.push(e);r.log.sort((a,b)=>a.t-b.t);if(r.log.length>40)r.log.splice(0,r.log.length-40);
    for(const id of o.saved)if(!r.saved.includes(id))r.saved.push(id);if(r.ru===2)Object.assign(r.ca,o.ca);this.mergeWar(r,o);this.store()},
  async fbSaved(code,id){try{await this.fb.F.runTransaction(this.fb.db,async tx=>{const ref=this.ref(code),s=await tx.get(ref);if(!s.exists())return;const v=s.data().saved||[];if(!v.includes(id))tx.update(ref,{saved:v.concat([id]).slice(-64)})})}catch(e){}},
  async fbMember(){const{F}=this.fb,m=this.member();try{await F.updateDoc(this.ref(),{['members.'+this.pid()]:{n:m.n,last:m.last,north:Math.floor(m.north||0)}})}catch(e){}},
  async fbSet(o){try{await this.fb.F.updateDoc(this.ref(),o)}catch(e){}},
  async fbLog(e){const{F}=this.fb;try{await F.runTransaction(this.fb.db,async tx=>{const s=await tx.get(this.ref());if(!s.exists())return;const log=(s.data().log||[]).filter(x=>x.id!==e.id);log.push(e);tx.update(this.ref(),{log:log.slice(-40)})})}catch(x){}},
  // add the minutes this Warden spent north; a minute someone else already counted is skipped
  async fbFlush(){if(!this.fb||this.flushing)return;const code=this.cur().code,mins=[...this.mins].sort((a,b)=>a-b);this.flushing=true;
    try{if(mins.length){await this.fb.F.runTransaction(this.fb.db,async tx=>{const ref=this.ref(code),s=await tx.get(ref);if(!s.exists())return;const d=s.data(),last=+d.lastMin||0,fresh=mins.filter(m=>m>last);
        if(fresh.length)tx.update(ref,d.ru===2?{time:(+d.time||0)+fresh.length*60,lastMin:fresh[fresh.length-1]}:{clock:Math.min(CLOCK_MAX,(+d.clock||0)+fresh.length*60),lastMin:fresh[fresh.length-1]})});for(const m of mins)this.mins.delete(m)}
      if(code===this.rec.code&&Date.now()-(this.memT||0)>120000){this.memT=Date.now();await this.fbMember()}}catch(e){}this.flushing=false},
  async fbJoin(code){if(!this.fb)throw new Error('Joining by code needs Firebase. Without it, play co-op with them and choose Join this party in the Watchtower.');
    code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length===5)throw new Error('That is a co-op room code: use Co-op expedition > Join on the title screen to play together.');if(code.length!==6)throw new Error('Party codes are 6 letters and numbers.');
    const s=await this.fb.F.getDoc(this.ref(code));if(!s.exists())throw new Error('No party found with that code. To play together right now, use Co-op expedition > Join instead.');
    this.tripEnd();this.joinRec(Object.assign({},s.data(),{code,up:1}),!!this.villages()[code]);await this.fbMember();this.fbWatch();return this.rec.name}};
