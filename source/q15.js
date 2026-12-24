
/* ===================== weapons and enemies that grow with you =====================
   Enemies are as strong as the Wardens who meet them. When one appears it takes a level from the Wardens nearby (their
   average, a little more the further north it is): foeLevel. Its health and blows follow from that level: foeHp, foeDmg.
   A new Warden meets soft enemies, and nobody can outgrow the war.

   To keep up, a Warden needs better weapons. Every kind comes in five grades (WPN[t].tier; the first grade keeps its old
   key, "axe", and the others are "axe_2" to "axe_5"), and what a fallen enemy leaves is graded by its level: wpnRoll.
   Five new kinds join the old ones: sabre, greatsword, war hammer, scythe and halberd sit beside sword, pike and mace.
   The Warden's blade and the Heralds' weapons have no grades; they grow with their owner instead (wGrow). */
const foeHp=l=>.6+.092*(l-1)+.0037*(l-1)*(l-1),foeDmg=l=>.42+.054*(l-1);
function foeLevel(x,z,k){let s=0,n=0;const add=(l,d)=>{if(d<150&&l>0){s+=l;n++}};add(save.level,Math.hypot(P.x-x,P.z-z));for(const[,a]of NLNet.north())add(a.lv|0,Math.hypot(a.x-x,a.z-z));return clamp(Math.round((n?s/n:save.level)-1+(k||0)*3.4),1,48)}

Object.assign(WPN,{
  sabre:{n:'Rider sabre',dmg:.9,reach:.1,arc:1.15,st:.72,dur:42},
  great:{n:'Old greatsword',dmg:1.45,heavy:1.15,reach:.5,arc:1.25,st:1.5,dur:46,twoH:true},
  hammer:{n:'Mason hammer',dmg:1.35,heavy:1.6,reach:-.05,arc:1,st:1.45,dur:50,shieldBreak:true},
  scythe:{n:'Field scythe',dmg:1.1,reach:.5,arc:1.5,st:1.2,dur:36,bleed:.25,twoH:true},
  halberd:{n:'Old halberd',dmg:1.1,heavy:1.3,reach:.85,arc:.95,st:1.25,dur:42,twoH:true}});
WPN.spear.twoH=true;
const TIER_LV=[0,1,6,12,20,30],TIER_K=[0,1,1.28,1.62,2.05,2.6],TIER_C=['','#c9c0ac','#8fd58a','#7fb8ff','#ffcf6a','#e08cff'],TIER_N=['','Plain','Good','Fine','Gilded','Masterwork'];
const FAMS={blade:['Officer sword','Northern steel sword','Gilded sword','Nightglass sword'],sabre:['Steel sabre','Northern sabre','Gilded sabre','Nightglass sabre'],great:['Steel greatsword','Northern greatsword','Gilded greatsword','Nightglass greatsword'],
  spear:['Steel pike','Winged spear','Gilded spear','Nightglass spear'],halberd:['Steel halberd','Gate halberd','Gilded halberd','Nightglass halberd'],scythe:['Steel scythe','Long scythe','Gilded scythe','Nightglass scythe'],
  axe:['Bearded axe','War axe','Gilded axe','Nightglass axe'],mace:['Flanged mace','Morning star','Gilded mace','Nightglass mace'],hammer:['Steel hammer','War hammer','Gilded hammer','Nightglass hammer'],
  dagger:['Steel knife','Stiletto','Gilded dirk','Nightglass knife'],cleaver:['Steel cleaver','Great cleaver','Gilded cleaver','Nightglass cleaver'],
  bow:['Ash bow','Horn bow','Gilded bow','Nightglass bow'],longbow:['Yew longbow','War longbow','Gilded longbow','Nightglass longbow'],
  kite:['Steel kite shield','Gate shield','Gilded kite shield','Nightglass shield'],buckler:['Steel buckler','Northern buckler','Gilded buckler','Nightglass buckler']};
for(const f in FAMS){const B=WPN[f];B.fam=f;B.tier=1;FAMS[f].forEach((n,i)=>{const t=i+2,W=WPN[f+'_'+t]=Object.assign({},B,{n,tier:t,dur:Math.round(B.dur*(1+.14*(t-1)))});if(B.shield){W.guard=Math.min(1,Math.round((B.guard+.06*(t-1))*100)/100);W.cost=Math.round(B.cost*(1-.1*(t-1)))}else W.dmg=Math.round(B.dmg*TIER_K[t]*100)/100})}
const wFam=t=>WPN[t]&&WPN[t].fam||t,wTier=t=>WPN[t]&&WPN[t].tier||0,wCol=t=>WPN[t].unique?'#ffe08a':TIER_C[wTier(t)]||TIER_C[1];
// the Warden's blade grows slowly, a Herald's weapon as fast as the best of the rest
const wGrow=t=>{const n=Math.max(0,save.level-1);return t==='warden'?1+.018*n:WPN[t]&&WPN[t].unique?1+.04*n:1},wPow=w=>WPN[w.t].dmg*(1+UPG_STEP*(w.u|0))*wGrow(w.t);
const tierAt=l=>{let t=1;for(let i=2;i<=5;i++)if(l>=TIER_LV[i])t=i;return t};
// the grade a find comes in: mostly the grade for that level, now and then one below, and once in a while one above
function wpnRoll(t,l,lucky){const f=wFam(t);if(!FAMS[f])return t;const T=tierAt(l),r=Math.random(),up=lucky?.16:.07;let n=r<up&&l>=3?T+1:r>.8?T-1:T;n=clamp(n,1,5);return n>1?f+'_'+n:f}
// what a fallen enemy was carrying, or something else his kind might carry
const KIN={blade:['blade','blade','blade','sabre','great'],spear:['spear','spear','halberd','scythe'],axe:['axe','axe','cleaver'],mace:['mace','mace','hammer','great'],dagger:['dagger','dagger','sabre'],torch:['torch','blade','axe']};
function foeWpn(f){const t=f.D.wpn;if(WPN[t].unique)return t;const K=KIN[t]||[t],l=f.pl||save.level;let q=K[Math.random()*K.length|0];if(l<3&&!['blade','spear','axe','mace','dagger','torch','cleaver'].includes(q))q=t;return wpnRoll(q,l,f.D.captain)}
const LOOT_W=['blade','sabre','spear','halberd','axe','cleaver','mace','hammer','scythe','great','dagger','bow','longbow','kite','buckler'];
const wpnFind=lucky=>wpnRoll(LOOT_W[Math.random()*LOOT_W.length|0],save.level+(lucky?2:0),true);

/* ----- how they look: one shape for each kind, and metals for each grade ----- */
const ARM_PAL=[null,{m:'#b9bbb6',g:'#4a4a4c',h:'#5d4330'},{m:'#ccd3d6',g:'#6a6f76',h:'#4a3426'},{m:'#8fa9c0',g:'#39485a',h:'#26303c'},{m:'#f3ead2',g:'#d9a944',h:'#5a2a24'},{m:'#2c2740',g:'#8a86a8',h:'#171422',e:1}];
function armsMesh(t,g){const W=WPN[t];if(!W||!W.fam||W.bow||W.shield||t==='blade'||t==='spear'||t==='axe'||t==='mace'||t==='dagger'||t==='cleaver')return null;
  const T=W.tier,p=ARM_PAL[T],f=W.fam,L=[],E=HC(1.5,.75,3),add=(geo,c,o)=>L.push(part(geo,c,o)),k=1+.035*(T-1);
  const sword=(w,l,gw,y=.1)=>{add(cyl(.023,.027,y*2+.02,6),p.h,{p:[0,0,0]});add(box(gw,.04,.055),p.g,{p:[0,y,0]});add(ico(.036+.004*T,0),p.g,{p:[0,-y-.02,0]});add(box(w,l,.014),p.m,{p:[0,y+l/2,0]});add(cone(w*.52,w*1.9,4),p.m,{p:[0,y+l+w*.9,0],s:[1,1,.28]});if(T>=3)for(const s of[-1,1])add(cone(.026,.09,4),p.g,{p:[s*(gw/2+.02),y+.015,0],r:[0,0,-s*1.3]});if(T>=2&&T<5)add(box(w*.22,l*.8,.02),p.g,{p:[0,y+l*.42,0]});if(p.e)add(box(w*.2,l*.92,.022),E,{p:[0,y+l*.48,0]})};
  const haft=(l,y)=>{add(cyl(.02,.025,l,6),p.h,{p:[0,y,0]});if(T>=3)for(const q of[-.42,.2])add(cyl(.03,.03,.05,6),p.g,{p:[0,y+q*l,0]})};
  if(f==='blade')sword(.062*k,.8,.22);
  else if(f==='great')sword(.1*k,1.12,.34,.15);
  else if(f==='dagger')sword(.045,.34*k,.11,.07);
  else if(f==='sabre'){add(cyl(.02,.024,.18,6),p.h,{p:[0,0,0]});add(new THREE.TorusGeometry(.075,.012,4,10,Math.PI),p.g,{p:[0,.01,.02],r:[0,Math.PI/2,-Math.PI/2]});add(box(.13,.03,.05),p.g,{p:[0,.09,0]});for(let i=0;i<6;i++){const a=i*.075,z=.02+i*i*.0085;add(box(.014,.16,.06-.004*i),p.m,{p:[0,.17+i*.135,z],r:[a,0,0]});if(p.e)add(box(.02,.15,.012),E,{p:[0,.17+i*.135,z+.024-.002*i],r:[a,0,0]})}add(cone(.024,.13,4),p.m,{p:[0,.96,.3],r:[.55,0,0],s:[.4,1,1]})}
  else if(f==='spear'){haft(1.9,.55);add(cone(.055*k,.34*k,4),p.m,{p:[0,1.66,0],s:[1,1,.4]});add(box(.1,.05,.05),p.g,{p:[0,1.48,0]});if(T>=3)for(const s of[-1,1])add(cone(.028,.2,4),p.g,{p:[s*.1,1.52,0],r:[0,0,-s*.9]});if(p.e)add(cone(.018,.3,4),E,{p:[0,1.67,.012]})}
  else if(f==='halberd'){haft(1.75,.5);add(cone(.04,.3,4),p.m,{p:[0,1.52,0],s:[1,1,.4]});add(box(.028,.3*k,.2),p.m,{p:[0,1.22,.13]});add(box(.024,.36*k,.05),p.e?E:p.g,{p:[0,1.22,.25]});add(cone(.035,.2,4),p.m,{p:[0,1.22,-.13],r:[-Math.PI/2,0,0]});add(cyl(.034,.034,.2,6),p.g,{p:[0,1.22,0]})}
  else if(f==='scythe'){haft(1.7,.5);add(cyl(.035,.035,.1,6),p.g,{p:[0,1.32,0]});for(let i=0;i<6;i++){const a=.15+i*.17;add(box(.016,.13-.017*i,.18),p.m,{p:[0,1.33-i*i*.018,.1+i*.15],r:[a,0,0]});if(p.e)add(box(.022,.016,.18),E,{p:[0,1.27-i*i*.018+i*.008,.1+i*.15],r:[a,0,0]})}add(cyl(.014,.014,.16,5),p.h,{p:[0,.55,.08],r:[Math.PI/2,0,0]})}
  else if(f==='axe'){haft(.9,.32);add(box(.034,.24*k,.18),p.m,{p:[0,.7,.11]});add(box(.026,.33*k,.05),p.e?E:p.m,{p:[0,.7,.22]});add(box(.045,.1,.09),p.g,{p:[0,.7,0]});if(T>=3)add(box(.03,.26,.1),p.m,{p:[0,.7,-.12]});else add(box(.04,.07,.07),p.g,{p:[0,.7,-.06]})}
  else if(f==='mace'){haft(.74,.26);add(ico(.1*k,0),p.m,{p:[0,.7,0]});for(let i=0;i<8;i++){const a=i/8*TAU;if(T===2)add(box(.014,.2,.07),p.g,{p:[Math.sin(a)*.1,.7,Math.cos(a)*.1],r:[0,a,0]});else add(cone(.026,.12,4),p.e&&i%2?E:p.g,{p:[Math.sin(a)*.12,.7+(i%2-.5)*.06,Math.cos(a)*.12],r:[Math.cos(a)*1.57,0,-Math.sin(a)*1.57]})}add(cone(.028,.12,4),p.g,{p:[0,.84,0]})}
  else if(f==='hammer'){haft(.95,.34);add(box(.17*k,.19*k,.34*k),T===1?'#8a8478':p.m,{p:[0,.8,.02],v:.05});for(const z of[-.17,.21])add(box(.2*k,.22*k,.04),p.g,{p:[0,.8,z]});if(p.e)add(box(.18*k,.03,.3),E,{p:[0,.8,.02]});if(T>=4)add(cone(.04,.14,4),p.g,{p:[0,.96,.02]})}
  else if(f==='cleaver'){add(cyl(.022,.026,.3,6),p.h,{p:[0,.06,0]});add(box(.03,.46*k,.19),p.m,{p:[0,.44,.06]});add(box(.034,.46*k,.03),p.e?E:p.g,{p:[0,.44,-.035]});add(box(.022,.44*k,.03),p.m,{p:[0,.44,.165],r:[0,.7,0]});add(box(.06,.03,.08),p.g,{p:[0,.2,.02]})}
  else return null;g.add(propMesh(L));return g}
