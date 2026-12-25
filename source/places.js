
/* ===================== Places: where a new stage plugs in =====================
   Everything from stage 13 on registers itself here, in its own files (s13*.js, s14*.js and so on), instead of being written
   into the shared lines of the older files. That is what lets two people build two stages at once without treading on each
   other. Places.add({...}); every field is optional, and docs/ARCHITECTURE.md explains each one:
     an inside    key, box {x0,x1,z0,z1}, in, step(x,z), push(o,rad), solid(x,y,z,pad), safe, quiet, area(), spot(), out()
     every frame  update(dt,time), exit(), prompt(K), dress(c,W), far(J,s,W), strike(x,z,k), talk(n), heard(e,from), speed()
     an order     track, card(), target(), dots(), won()
     a stronghold herald ('Praise', 'Certainty'), boss(key)
     a Warden     warden ('hesper', 'ingram'), full, p(k), known(), icon(g,x,y,u), line(), tip(), found(), alive, memory(cut,w)
     their town   fight {is(m), need, target, key, ...}, fightText, pushOut(o,rad), solidOut(x,y,z,pad)
     their power  power {k, n, short, col, dark, has, use()} */
const Places={L:[],
  add(o){this.L.push(o);if(o.power)this.pane(o.power);return o},
  each(f,...a){for(const o of this.L)if(o[f])o[f](...a)},
  any(f,...a){for(const o of this.L)if(o[f]){const r=o[f](...a);if(r)return r}return null},
  now(){for(const o of this.L)if(o.in)return o;return null},
  at(x,z){if(x>=-4500)return null;for(const o of this.L){const b=o.box;if(b&&x>=b.x0&&x<b.x1&&z>=b.z0&&z<b.z1)return o}return null},
  by(k){return this.L.find(o=>o.key===k)||null},
  w(k){return k?this.L.find(o=>o.warden===k&&NL.W&&NL.W[k])||null:null},
  wardens(){return this.L.filter(o=>o.warden&&NL.W&&NL.W[o.warden])},
  herald(n){return n?this.L.find(o=>o.herald&&(o.herald===n||o.herald.toLowerCase()===n))||null:null},
  // does this stronghold have an inside of its own (so nothing camps in its yard)?
  own(h){return h==='Hunger'||h==='Ash'||!!this.herald(h)},
  floor(x,z){const o=this.at(x,z);return 3+(o.in&&o.step?o.step(x,z):0)},
  safe(){const o=this.now();return!!(o&&o.safe)},quiet(){const o=this.now();return!!(o&&o.quiet)},
  out(){for(const o of this.L)if(o.in&&o.out)o.out()},
  prompt(K){const n=this.now();if(n)return NL.lying(K,1.7)||(n.prompt&&n.prompt(K))||NL.lying(K);return this.any('prompt',K)},
  heard(e,from){const o=this.by(e.k);if(!o||!o.heard)return false;o.heard(e,from);return true},
  cards(out){for(const o of this.L)if(o.card&&!(o.won&&o.won())&&(o.in||(o.warden&&o.known&&o.known()))){const c=o.card();if(c)out.push(Object.assign({place:o.key},c))}},
  fight(m){for(const o of this.L)if(o.fight&&o.fight.is(m))return o.fight;return null},
  fightText(m){const o=this.L.find(o=>o.fight&&o.fight.is(m));return o?o.fightText:null},
  speed(){let k=1;for(const o of this.L)if(o.speed)k*=o.speed();return k},
  // a Warden's place that is on the map already but not built yet stays a secret
  hidden(s){return!!s.reserved&&!this.w(s.k)},
  // ----- powers: one more pane in the lantern -----
  pw:{},pane(p){this.pw[p.k]=p;if(!this.css){this.css=document.createElement('style');this.css.textContent='.pane.pw{position:relative;width:38px;height:52px;clip-path:polygon(50% 0,100% 24%,100% 76%,50% 100%,0 76%,0 24%);background:linear-gradient(to top,var(--c) var(--k,100%),var(--d) var(--k,100%));display:grid;place-items:center;font:700 17px Cinzel,serif;color:#0b0d12}.pane.pw.rdy{background:var(--c)}';document.head.appendChild(this.css)}
    const slot=$('odaPanes').querySelector('i'),e=document.createElement('div');e.id=p.k+'Pane';e.className='pane pw rdy dark';e.style.setProperty('--c',p.col||'#d9c48a');e.style.setProperty('--d',p.dark||'#33302a');if(slot)slot.replaceWith(e);else $('odaPanes').appendChild(e)},
  // call from a power's update: fills its pane as it recharges (0 to 1)
  fill(k,f){const e=$(k+'Pane'),v=Math.round(f*100);if(e&&e._k!==v){e._k=v;e.style.setProperty('--k',v+'%');e.classList.toggle('rdy',v>=100)}}};
