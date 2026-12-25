/* title: The forty lamps
   intro: Pick a level, then jump anywhere, or start at the ship and play it through. The first three powers are in your lantern: N changes, Z uses. This is a copy, so it can’t touch your real save.
   about: A playable test build of a browser fantasy action game in low-poly 3D. A start list jumps to any part of one place: an old man living in an upturned boat on a frozen lake, a path of lamps across the ice in a hard wind, floes and bridges that break behind you, and a new power that lets you stand your ground.
   colour: #bcd4e6 */
// J: one row per jump: [name, what it is, the party's progress at that point, how to get there].
const ready=()=>{Ingram.told=0};
const ship=async()=>{const w=NL.W.ingram;at(w.x+5,w.z+16,w.x,w.z)},W0={oda:5,tam:5,nan:5,works:5},
  ice=i=>async()=>{const w=NL.W.ingram;at(w.x,w.z-15,w.x,w.z-30);await wait(400);for(let k=0;k<60&&!Ice.in;k++){if(!Ice.moving)Ice.enter();await wait(150)}await wait(800);if(i>0){const s=Ice.S[i];Ice.put(s.entry.u,s.entry.v)}},
  R2={'ingram-r0':1,'ingram-r1':1,'ingram-r2':1};
const J=[
  ['The ship in the ice','Walk up and say hello',W0,ship],
  ['His memory','What he remembers',{...W0,ingram:1},async()=>{await ship();await wait(400);Cut.play(()=>{},'ingram')}],
  ['The first stretch','Out onto the ice, in the wind',{...W0,ingram:2},ice(0)],
  ['The thin ice','Bridges that break behind you',{...W0,ingram:2,'ingram-r0':1},ice(1)],
  ['The drifts','Snow in the way',{...W0,ingram:2,'ingram-r0':1,'ingram-r1':1},ice(2)],
  ['The forty','All of it at once',{...W0,ingram:2,...R2},ice(3)],
  ['The letters','Take them back to him',{...W0,ingram:3,...R2},ship],
  ['Try the Stand','Some soldiers to hold off. Z with the new power',{...W0,ingram:5,...R2},async()=>{await ship();await wait(500);const w=NL.W.ingram;for(let k=0;k<3;k++){const f=new Foe(k<2?'yes_blade':'yes_spear',w.x+14+k*2,w.z+20,null,14);f.alert(true)}Pane.cur='ingram'}]];
