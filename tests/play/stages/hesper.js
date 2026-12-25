/* title: The racing yard
   intro: Pick a level, then jump anywhere, or start at the top and play it through. All your powers are in your lantern: N changes, Z uses. This is a copy, so it can’t touch your real save.
   about: A playable test build of a browser fantasy action game in low-poly 3D. A start list jumps to any part of one visit: a racing yard in the desert, a horse race through a red canyon, three walled courts where mirrors steer a beam of sunlight, and a town to set free.
   colour: #ff9a78 */
const ready=()=>{Canyon.wipe();Hes.pc=null;Stride.cd=0;Stride.n=0};
const O0={oda:5,tam:5,nan:5},yard=async()=>{hesSet(NL.W);at(HGR.x+1,HGR.z+15,HGR.x+1,HGR.z)},can=v=>async()=>{await yard();for(let k=0;k<60&&!Hes.n;k++)await wait(100);await wait(300);for(let k=0;k<80&&!Canyon.in;k++){if(!Canyon.moving)Canyon.enter();await wait(150)}await wait(900);if(v!=null)Canyon.put(0,v)},town=async()=>{const s=NL.W.towns.find(t=>t.warden==='hesper'),g=townPlan(s,NL.W).gates[0];at(s.x+Math.sin(g)*84,s.z+Math.cos(g)*84,s.x,s.z)};
const J=[
  ['The yard','Walk up and say hello',O0,yard],
  ['The first race','Talk to her to start',{...O0,hesper:1},can()],
  ['The Court of Hoops','The first sun gate',{...O0,hesper:2},can(56)],
  ['The Court of Hours','The second',{...O0,hesper:2,'hesper-r0':1},can(186)],
  ['The Glass Court','The third',{...O0,hesper:2,'hesper-r0':1,'hesper-r1':1},can(316)],
  ['The second race','All three gates open. Talk to her to start',{...O0,hesper:3-1,'hesper-r0':1,'hesper-r1':1,'hesper-r2':1},can()],
  ['After the race','Talk to her in the yard',{...O0,hesper:3},yard],
  ['Redrace','Free her town with her power',{...O0,hesper:5},town],
  ['The new power, anywhere','A camp to try it on',{...O0,hesper:5},async()=>{const o=Posts.all().filter(s=>!Posts.mine(s)).sort((a,b)=>Math.hypot(a.x-NL.W.spawn.x,a.z-NL.W.spawn.z)-Math.hypot(b.x-NL.W.spawn.x,b.z-NL.W.spawn.z))[0];at(o.x,o.z+34,o.x,o.z)}],
  ['The new power, on the dragon','Straight into that fight',{...O0,hesper:5,works:5},async()=>{const s=Heralds.site('ash');at(s.x,s.z-3,s.x,s.z-10);await wait(300);for(let k=0;k<80&&!Works.in;k++){if(!Works.moving)Works.enter();await wait(150)}await wait(700);Works.put(0,150)}]
];
