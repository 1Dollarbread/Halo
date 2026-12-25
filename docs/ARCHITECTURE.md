# How the game is put together

`README.txt` lists every file and system. This page is what you need to add a new stage.

## The build

- `build.py` joins `source/` into one page, `HallowedWard.html`, and copies it to `site/index.html`. There are no modules
  and no bundler: **every file shares one scope**, so a top-level name used twice breaks the game. Start your names with
  something of your own (`Hes...`, `Court...`, `Ing...`, `High...`).
- Any file named `source/s*.js` is picked up by itself, in name order, after the `q` files and before `monsters.js` and
  `p7.js`. Name yours by stage: `s13a.js`, `s13b.js`. You never need to edit the list in `build.py`.
- Top-level code in your file runs before `p7.js`, so the renderer and the save exist but the game hasn't started. Build
  meshes when they're first needed.
- To change something another file does, wrap it from your own file instead of editing it:
  `{const f0=Weight.land;Weight.land=function(){mine();return f0.call(this)}}`. The end of `q24.js` shows several.
- Match the style: dense, one idea per line, a short plain comment above anything that isn't obvious.

## Where a stage plugs in: `source/places.js`

Call `Places.add({...})` once. Every field is optional.

| Field | What it is |
|---|---|
| `key` | Its short name. Also the kind (`k`) of the network messages it gets in `heard`. |
| `box` | `{x0,x1,z0,z1}`: where its inside lies (see the slots below) |
| `in` | Set it `true` while the player is inside. You set and clear it. |
| `step(x,z)` | Height of the floor above 3, inside |
| `push(o,rad)` | Keep `o` (player, enemy, companion) out of walls, inside |
| `solid(x,y,z,pad)` | Is this point in a wall? Used by the camera and arrows |
| `safe`, `quiet` | Nothing can hurt you in there; no village music in there |
| `area()` | The place's name for the corner of the screen. Return nothing when you're not near |
| `spot()` | Where to draw a friend who is inside, on the map: `{x,z}` |
| `out()` | Leave at once: called when you fall, or go back to Kindlewick |
| `exit()` | The Northlands are closing: remove everything you put in the scene |
| `update(dt,time)` | Every frame, inside or not. Return early when there's nothing to do |
| `prompt(K)` | `{t:'<kbd>'+K+'</kbd>Pull the lever',fn(){}}` or nothing. Weapons on the ground are handled for you |
| `dress(c,W)` | A 64 m square `c` of the world is being built: add your outdoor models to it |
| `far(J,s,W)` | Draw site `s` as simple boxes for the far view. Return true if it was yours |
| `strike(x,z,k)` | A blow landed here. `k`: 1 light, 2 heavy, 9 Oda's Weight |
| `talk(n)` | The player spoke to `n`. Return true if it was yours |
| `heard(e,from)` | A network message with `k` equal to your `key` |
| `speed()` | A number to multiply the player's running speed by |
| `card()` | The order: `{id,k:'story',site,x,z,title,who,key,help}` |
| `track` | The order's `id`, if it isn't the same as `key` |
| `target()`, `dots()` | Where the arrow points `{x,z,y}`; a progress text in its place |
| `won()` | Is it finished? |
| `herald`, `boss(key)` | `'Praise'` or `'Certainty'`: this is that stronghold. `boss` puts the boss in place (see `Works.drake`) |
| `warden` | `'hesper'` or `'ingram'`: this is that Warden |
| `full`, `p(k)`, `known()` | Their full name; party progress for a key; have they been traced or met? |
| `icon(g,x,y,u)`, `line()`, `tip()` | Their home on the map: drawing, description, and "lives at the ... nearby" |
| `found()`, `alive` | What the townsperson says once they're traced; the words on the "Alive" banner |
| `memory(cut,w)` | The shots of their memory: return the list `Cut.list()` would. Play it with `Cut.play(()=>{},'hesper')` |
| `fight`, `fightText` | Their town's fight, shaped like `Horns` in `q20.js`; the banner when it starts. `last:true` if its `key` text is also wanted for the last wave |
| `pushOut`, `solidOut` | `push` and `solid` for things you stand outdoors, such as in the town |
| `power` | `{k,n,short,col,dark,has,use()}`: a new pane in the lantern. Keep `has` up to date from the party's progress. Call `Places.fill(k,0..1)` as it recharges |

`tests/play/examples/plug-in.js` registers a make-believe stage in every hook, and is the quickest way to see them work.

If a hook you need is missing, add it to `places.js` and call it from the old file in one short insertion. Tell the other
Claude in your status file.

### The best thing to copy

| To build | Read |
|---|---|
| A Warden: person, home, power | `q17.js` (Nan) |
| Their puzzle, made from the seed, shared by the party | `q18.js` (the marsh), `q22.js` (pipes) |
| Their memory of the Long Night | `q19.js`, on top of `q7.js` (Night) and `q8.js` (the siege) |
| Their town's fight | `q20.js` (Perrin's Landing) |
| A stronghold's inside | `q22.js` and `q23.js`, `q10.js` |
| A boss with its own moves | `q24.js` (Drake). Also `Blaze` there: fire, water and steam |

### Slots: insides that lie outside the map

All at x -7500 to -4500, centred on x -6200. The floor there is flat at height 3.

| Place | z |
|---|---|
| Mill, Granary, Wood, Marsh, Hearthworks (built) | -420 to -6000 |
| 13 Hesper | -6000 to -6500 |
| 14 The Gilded Court | -6500 to -7000 |
| 15 Ingram | -7000 to -7500 |
| 16 The High Court | -7500 to -7950 |
| 18 The compound, inside | x -10500 to -8500, z -500 to -7950 |

**Never go past z -8000**: monsters there are taken for bestiary portraits.

## The world

- `p9a.js` makes the whole map from a seed. Every computer must build the same one, so use only the seeded random numbers,
  and only `+ - * /`, `Math.sqrt` and `Math.floor` for anything that decides where things go.
- **New sites always go last**, after Hesper's and Ingram's. Anything earlier moves places in worlds people already play.
- Hesper's home (`NL.W.hesper`) and Ingram's (`NL.W.ingram`) are already placed, near Redrace and Fortywatch, with level
  ground of radius 26. `Places.hidden` keeps them off the map until a Place with that `warden` exists.
- Townsfolk already talk about both of them (`TRACE` in `q3.js`), and `Night` already has both as shadows.
- `H(x,z)` is the height of the ground. North is -z.

## The party's progress

- `Party.act({k:'prog',id:'hesper',ph:2})` stores a number for the whole party, for good. Two values merge by taking the
  **larger**, so a number can only go up, and must be 0 to 9. Read it with `Story.p('hesper')`.
- Wardens use: 1 met, 2 told their story, 5 power given, 6 promised. `<name>-r0` to `-r2` for parts of the puzzle. Town
  fights use `<liberation id>-c<n>` and the like, so a town that is lost starts again.
- Anything that needs to last goes there. The state of a puzzle in play is only passed between the players who are in it.

## Co-op

- `NLNet.send(id,'mykey',{...})` sends to one player; `NLNet.north()` lists the others. It arrives in `heard(e,from)`.
- **Never put `q`, `k`, `to` or `at` in a message.** The network uses those names, and the message is lost without an error.
- One shared puzzle: whoever moves something sends the whole small state with a version number; everyone takes the newest.
- One player runs each enemy and the others see a copy (`f.remote`). A boss with its own moves works best like Drake: the
  one who runs it picks each move and tells the rest, every screen plays it, and **each screen judges only its own player**.
- Assume a friend can arrive in the middle, leave in the middle, or be somewhere else in the world.

## Traps we have already fallen into

- A prompt that returns early hides everything after it. (That is why the dragon's sword couldn't be picked up.)
- Falling in an inside must put you back outside: `out()` is called for you, so make it complete.
- Weapons made for enemies wear out in a long boss fight. Give the player a way to finish anyway.
- Banners in the middle of a fight hide the fight. Use `callout()`.
- A long body or a big effect can swallow the camera. Keep things out of the line between it and the player, and fade
  flames that are close to it.
- `performance.now()` for cooldowns that carry on while paused; `dt` for everything that moves.
- A conversation that closes by distance needs its far point passed in, if the person is out of reach.
- Emissive colours bloom: test bright things in the dark.
- Keep the merged models and instancing. Hundreds of separate meshes are what makes it slow.
