
/* ===================== saves online =====================
   Sign in with Google and the save (the Warden and the party record) is also kept in Firebase, under that account, so
   it is there on any computer, browser or web address. Without signing in, everything stays in this browser as before.
   - It goes up about once a minute while playing if anything changed, when the tab is hidden and back at the title.
   - It comes down only at the title screen. Each copy has a revision number: if only the online one moved on, it is
     taken; if this browser was played as well, the player picks. Whichever copy loses is kept as a spare.
   - The rules (firestore.rules) let an account read and write its own save and nobody else's. */
const CLOUD_KEY='hallowed-ward.cloud.v1',CLOUD_BAK='hallowed-ward.save.bak.v1';
const Cloud={fb:null,user:null,state:'off',checked:false,busy:false,note:'',ask:null,at:0,
  meta(){const m=readKey(CLOUD_KEY);return m&&typeof m==='object'?m:{}},
  setMeta(m){try{localStorage.setItem(CLOUD_KEY,JSON.stringify(m))}catch(e){}},
  now(){let a=null,b=null;try{a=localStorage.getItem(SAVE_KEY);b=localStorage.getItem(PARTY_KEY)}catch(e){}return{save:a||'',party:b||''}},
  hash(o){const s=o.save+'|'+o.party;let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)+s.length},
  // Firebase is up (called by the party): is somebody already signed in here?
  start(fb){this.fb=fb;this.user=this.google(fb.auth.currentUser);if(!this.user&&this.meta().uid)this.setMeta({});this.state=this.user?'ok':'out';this.draw();if(this.user)this.sync();this.loaded()},
  // a save file was just loaded: the next step is signing in, so it never needs a file again
  loaded(){let f=null;try{f=sessionStorage.getItem('hw-loaded');sessionStorage.removeItem('hw-loaded')}catch(e){}if(!f||this.user||G.mode!=='title')return;$('ldT').textContent=`${safeName(save.name)||'Warden'}, level ${save.level|0}, loaded from your file. Sign in once and it stays online: it will be there on any website, browser or computer you sign in on.`;$('ldN').textContent='';show('loadedWrap',true)},
  // no connection: play goes on with the save in this browser, and goes up another time
  fail(){this.state=this.meta().uid?'offline':'off';this.checked=true;this.draw()},
  google(u){return u&&!u.isAnonymous&&(u.providerData||[]).some(p=>p&&p.providerId==='google.com')?u:null},
  who(){const u=this.user;return u?String(u.displayName||u.email||'your account').slice(0,40):''},
  ref(){return this.fb.F.doc(this.fb.db,'saves',this.user.uid)},
  async signIn(){if(!this.fb||this.busy)return;const{U,auth}=this.fb;this.note='';this.busy=true;this.draw();
    try{const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});const r=await U.signInWithPopup(auth,p);this.user=this.google(r.user)||r.user;this.state='ok'}
    catch(e){const c=String(e&&e.code||'');this.note=/popup-closed|cancelled-popup/.test(c)?'':/operation-not-allowed|configuration-not-found/.test(c)?"Google sign-in isn't switched on for this game yet.":/unauthorized-domain/.test(c)?"This web address isn't on the game's sign-in list yet.":/popup-blocked/.test(c)?'The browser blocked the sign-in window. Allow pop-ups here and try again.':/operation-not-supported/.test(c)?'Signing in only works on the website, not from a file.':"Couldn't sign in. Try again in a moment.";if(this.note)console.warn('sign-in',e)}
    this.busy=false;this.draw();if(this.user)await this.sync()},
  async signOut(){if(!this.user||this.busy)return;await this.push();const{U,auth}=this.fb;this.busy=true;try{await U.signOut(auth);await U.signInAnonymously(auth)}catch(e){}this.user=null;this.setMeta({});this.state='out';this.note='Signed out. Your save is still in this browser.';this.busy=false;this.draw()},
  // the title screen: which copy is the newer one?
  async sync(){if(!this.user||this.busy)return;if(G.mode!=='title'){this.checked=true;return}
    this.busy=true;this.draw();let next=null;
    try{const s=await this.fb.F.getDoc(this.ref()),m=this.meta(),mine=m.uid===this.user.uid,c=s.exists()?s.data():null,here=save.made||save.ch1.intro;
      if(!c)next=here?'push':null;
      else if(mine&&c.rev===m.rev)next=m.played?'push':null;
      else if(G.mode!=='title')next=null;
      else if(mine?!m.played:!here)next='take';else next='ask';
      if(!c&&!here)this.setMeta({uid:this.user.uid,rev:0,h:''});
      this.state='ok';this.busy=false;
      if(next==='push')await this.push(c?null:0);else if(next==='take'){if(this.take(c))return}else if(next==='ask'){this.ask=c;this.askUI(c)}}
    catch(e){console.warn('save online',e);this.fail2(e)}
    this.busy=false;this.checked=true;this.draw()},
  fail2(e){const denied=/permission-denied/.test(String(e&&e.code||e));this.state=denied?'rules':'offline'},
  // send this browser's save up. base: the revision it builds on (null: the one we last saw); force: it wins, the other is kept as a spare
  async push(base=null,force=null){if(!this.user||this.busy||this.ask||this.state==='clash'&&!force)return false;const m=this.meta(),o=this.now();if(!o.save)return false;const h=this.hash(o);if(!force&&base==null&&m.uid===this.user.uid&&(!m.played||m.h===h))return true;
    if(o.save.length>450000||o.party.length>450000){this.state='big';this.draw();return false}
    const from=force?force.rev:base!=null?base:m.uid===this.user.uid?m.rev|0:-1;if(from<0)return false;this.busy=true;
    try{const uid=this.user.uid;await this.fb.F.runTransaction(this.fb.db,async tx=>{const s=await tx.get(this.ref()),rev=s.exists()?s.data().rev|0:0;if(rev!==from){const e=new Error('clash');e.code='clash';throw e}
        const d={rev:rev+1,at:Date.now(),name:safeName(save.name)||'Warden',level:save.level|0,save:o.save,party:o.party};const old=force?{at:force.at||0,save:force.save,party:force.party}:s.exists()&&s.data().spare||null;if(old&&JSON.stringify(old).length+o.save.length+o.party.length<950000)d.spare=old;tx.set(this.ref(),d)});
      this.setMeta({uid,rev:from+1,h,played:false});this.state='ok';this.at=Date.now();this.busy=false;this.draw();return true}
    catch(e){this.busy=false;if(e&&e.code==='clash'){this.state='clash';if(G.mode==='play')toast('This save was also played somewhere else. Go back to the title to pick which one to keep.')}else{console.warn('save online',e);this.fail2(e)}this.draw();return false}},
  // put the online save into this browser and start the page again with it
  take(c){let s=null;try{s=JSON.parse(c.save)}catch(e){}if(!s||typeof s!=='object'){this.note='The online save could not be read. Nothing was changed.';return false}
    const o=this.now();SAVE_LOCK=true;try{if(save.made)localStorage.setItem(CLOUD_BAK,JSON.stringify({at:Date.now(),save:o.save,party:o.party}));
      if(o.save)s.settings=Object.assign({},s.settings,{q:save.settings.q});// how good the graphics are belongs to the computer
      localStorage.setItem(SAVE_KEY,JSON.stringify(s));if(c.party)localStorage.setItem(PARTY_KEY,c.party)}catch(e){SAVE_LOCK=false;this.note="This browser wouldn't store the save.";return false}
    this.setMeta({uid:this.user.uid,rev:c.rev|0,h:this.hash(this.now()),played:false});location.reload();return true},
  // Begin was pressed before we knew which save is the newest: wait a few seconds for the answer
  wait(fn){if(this.ask){this.askUI(this.ask);return}if(!this.meta().uid||this.checked)return fn();const t0=performance.now(),el=$('mSolo'),old=el.textContent;if(this.waiting)return;this.waiting=true;el.textContent='Fetching your save\u2026';const go=()=>{if(!this.checked&&performance.now()-t0<6000)return setTimeout(go,120);this.waiting=false;this.checked=true;el.textContent=old;if(this.ask)this.askUI(this.ask);else if(!SAVE_LOCK)fn()};go()},
  // something worth keeping happened in this browser (playing, or a new look at the wardrobe)
  touch(){const m=this.meta();if(m.uid&&!m.played){m.played=true;this.setMeta(m)}},
  tick(){if(!this.user)return;if(G.mode==='play')this.touch();
    if(G.mode==='play'&&Date.now()-this.at>55000){this.at=Date.now();persist();this.push()}},
  // back at the title: send the last of it, or settle which copy to keep
  title(){if(!this.user)return;const go=async()=>{if(this.state==='clash')this.state='ok';else await this.push();await this.sync()};go()},
  askUI(c){const L=(o)=>`<b>${esc(o.name)}</b>, level ${o.level}<br><small>${o.when}</small>`;$('cdNet').innerHTML=L({name:safeName(c.name)||'Warden',level:c.level|0,when:'saved online '+fmtAgo(+c.at||0)});$('cdHere').innerHTML=L({name:safeName(save.name)||'Warden',level:save.level|0,when:'in this browser'});show('cloudWrap',true)},
  async pick(net){const c=this.ask;if(!c)return;show('cloudWrap',false);this.ask=null;this.checked=true;if(net){if(!this.take(c))this.draw()}else{const ok=await this.push(null,c);if(!ok&&this.state==='clash'){this.state='ok';await this.sync()}}},
  draw(){const el=$('cloudNote'),b=$('cloudBtn'),t=$('cloudChip');if(!el)return;const w=this.who(),T={off:'Saves stay in this browser.',out:'Sign in and your save follows you to any computer, browser or address.',ok:`Saved online as ${w}.`,offline:'No connection to the online saves right now. Your save is safe in this browser and goes up later.',rules:"The online saves aren't set up yet. Your save is safe in this browser.",clash:'This save was also played somewhere else. Go to the title screen to pick one.',big:'This save is too big to keep online. It is safe in this browser.'};
    el.textContent=this.note||(this.busy?'One moment\u2026':T[this.state]||'');b.textContent=this.user?'Sign out':'Sign in with Google';b.disabled=!this.fb||this.busy||(!!this.user&&G.mode!=='title');b.classList.toggle('pri',!this.user);
    t.textContent=this.user?(this.state==='ok'?`Saved online \u00b7 ${w}`:'Not saved online right now'):this.fb?'Sign in to keep your save online':'';t.disabled=!!this.user&&this.state==='ok'}};
