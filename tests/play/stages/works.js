/* title: The Hearthworks
   intro: Pick a level, then jump anywhere, or start at the top and play it through. All three powers are in your lantern: N changes, Z uses. This is a copy, so it can’t touch your real save.
   about: A playable test build of a browser fantasy action game in low-poly 3D. A start list jumps to any part of one stronghold: a forge in red cliffs where fire is sent through floor pipes by turning wheels, a dragon that flies overhead, and a boss fight with her in her nest.
   colour: #ffb066 */
// J: one row per jump: [name, what it is, the party's progress at that point, how to get there].
// Helpers from jumplist.js: at(x,z,lookX,lookZ) puts you somewhere, wait(ms), R (extra progress). ready() runs before each jump
const ready=()=>{Works.told=0};
const door=async()=>{const s=Heralds.site('ash');at(s.x+4,s.z+34,s.x,s.z-10)},go2=v=>async()=>{const s=Heralds.site('ash');at(s.x,s.z-3,s.x,s.z-10);await wait(300);for(let k=0;k<80&&!Works.in;k++){if(!Works.moving)Works.enter();await wait(150)}await wait(700);if(v)Works.put(...v)},W0={oda:5,tam:5,nan:5};
const J=[
  ['The gates','Walk up and go in',W0,door],
  ['The Furnace Yard','Send the fire to the machine',W0,go2()],
  ['The Chain Bridges','Two machines at once',{...W0,works:1},go2()],
  ['The Great Bellows','The furnace is out. She could light it',{...W0,works:2},go2()],
  ['The Nest','Light the old hearth',{...W0,works:3},go2()],
  ['The Herald of Ash','Straight into the fight',{...W0,works:5},go2([0,150])],
  ['After she has gone','What it used to be',{...W0,works:5},async()=>{Party.act({k:'herald',key:'ash'});await go2()()}]];
