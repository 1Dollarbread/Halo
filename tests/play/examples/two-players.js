const H=require('../h.js'),path=require('path');const out=(...a)=>console.log(...a);
const S=(n,seed)=>({made:true,name:n,level:14,settings:{q:0,sens:1,vol:0,inv:false,shake:true},ch1:{intro:true,tut:10,done:true,reward:true},nl:{seed,inv:[],cur:0,given:0}});
const patch=async t=>{await t.pg.addScriptTag({path:path.join(__dirname,'..','node_modules/peerjs/dist/peerjs.min.js')});await t.ev(()=>{const R=window.Peer,o={host:'127.0.0.1',port:9000,path:'/',secure:false};window.Peer=class extends R{constructor(id){typeof id==='string'?super(id,o):super(o)}}})};
const X=(t,s)=>t.ev(s=>__EV(s),s),V={w:640,h:360};
(async()=>{const h=await H('test_slow.html',{save:S('Hosty',0),...V}),g=await H('test_slow.html',{save:S('Guesto',777),...V});for(const t of[h,g])await patch(t);
 const code=await X(h,'Party.rec.code');await h.ev(()=>document.getElementById('mCoop').click());await h.sleep(800);await h.ev(()=>document.getElementById('hostBtn').click());await h.sleep(3000);
 await g.ev(()=>document.getElementById('mCoop').click());await g.sleep(800);await g.ev(c=>{document.getElementById('codeInput').value=c;document.getElementById('joinBtn').click()},code);for(let i=0;i<30&&!(await X(g,'Net.lobby'));i++)await g.sleep(1000);await h.sleep(5000);
 for(const t of[h,g])for(let i=0;i<8&&await t.ev(()=>__T.Dlg.on);i++){await t.ev(()=>__T.Dlg.advance());await t.sleep(200)}
 for(const t of[h,g]){await X(t,'composer.render=()=>{};openLevelUp=()=>{};window.__hp=setInterval(()=>{P.hp=stats().hp},50);NL.doEnter()');await t.sleep(4000)}
 const both=async s=>[await X(h,s),await X(g,s)],nap=n=>g.sleep(n);



 await both(`Works.enter();0`);await nap(6500);await both('Works.nx=1e15;0');const W=`Works.Y.map(Y=>Y.rot.join('')+':'+Y.seg).join(' ')`;const same=async()=>new Set(await both(W)).size===1;out('in',await both('Works.in'),await same());
 await X(g,'Works.turn(0,Works.Y[0].turn[0]);0');await nap(1600);out('guest turns: same',await same(),await both('Works.v'));await X(h,'Works.turn(0,Works.Y[0].turn[1]);0');await nap(1600);out('host turns: same',await same(),await both('Works.v'));
 await X(h,'Works.send(0,20,.4);0');await nap(1800);out('both see her',await both('!!Works.fly&&Works.fly.t.toFixed(1)'));
 await X(g,'Works.put(...Works.start(1));0');await nap(2500);out('guest crosses',await both(`Works.ph()+' '+Works.up(0)`));await both('Works.put(...Works.start(2));Works.fly=null;0');await nap(2500);
 await X(g,'Works.gong();0');for(let q=0;q<30&&!(await both('Works.fire(Works.Y[2])')).every(v=>v);q++)await nap(600);out('gong lights it for both',await both('((Works.lit-performance.now())/1000).toFixed(0)'),await same());
 await both('Works.put(0,150);0');await nap(2500);await X(g,`Works.act('works',5);0`);await nap(6000);out('she is there',await both('(f=>f?(f.remote?"copy":"own")+" "+f.max:"none")(Works.foe())'));
for(let q=0;q<8;q++){await nap(2500);out(...await both(`JSON.stringify({m:Drake.mv&&[Drake.mv.m,Drake.mv.id,+Drake.mv.t.toFixed(1)],dn:Drake.dn&&Drake.dn.k,x:Math.round(Drake.h.x-HW.x),v:Math.round(HW.z-Drake.h.z)})`))}
 await both('Drake.wise=0;Drake.dn=null;0');const o=await X(h,'Works.foe()&&!Works.foe().remote')?g:h;await X(o,'Works.foe().hp0=Works.foe().hp;Drake.fell("counter",true);0');await nap(900);out('copy downs her',await both('Drake.dn&&Drake.dn.k+Drake.dn.x.toFixed(0)'));await X(o,`{const f=Works.foe();P.x=f.x+2;P.z=f.z;f.hit(50,false,P.x,P.z,true)};0`);await nap(1500);out('hp',await both('(Works.foe().hp/Works.foe().max).toFixed(2)'));
 await both('Drake.wise=0;Drake.dn=null;Hush.cd=Ear.cd=0;0');await X(g,'Hush.has=true;Hush.use();0');await nap(900);out('hush',await both('Drake.dn&&Drake.dn.k'));
 await both('Drake.wise=0;Drake.dn=null;Works.tank=[0,0,0,0];0');await X(g,'{const q=Works.tankAt(1);Drake.h.x=Works.X(q[0]);Drake.h.z=Works.Z(q[1]);Works.tell({w:1});Works.steam(1,true)};0');await nap(900);out('tank',await both('Works.tank[1]>performance.now()'),await both('Drake.dn&&Drake.dn.k'));
 for(let q=0;q<12&&!(await both('Works.won()')).every(v=>v);q++){await both(`(f=>{if(f&&!f.remote)f.hit(1e6,true,P.x,P.z,true)})(Works.foe());0`);await nap(1200)}out('won for both',await both('Works.won()'));
 out('errs',JSON.stringify([h,g].map(t=>t.errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3))));process.exit(0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});