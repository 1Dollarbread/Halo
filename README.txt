Hallowed Ward
=============

HallowedWard.html
  The whole game in one file. Double-click to open it in Chrome, Edge, Firefox or Safari.
  It needs an internet connection the first time it loads (it pulls Three.js and Tailwind from a CDN).
  Your Pillfront soldier model is already built into this file.
  Saves are kept in the browser (localStorage), separately from the claude.ai version, and online too for players
  who sign in with Google (see Saves online).
  Outside claude.ai, online co-op connects through PeerJS instead of a claude.ai room.

models/pillfront_parts.glb
  The game's copy of your Pillfront soldier, split into named parts:
  Body, Gear (belt and boots), Helmet, HelmetTrim, Visor, Pack, PackRoll.
  Turned to face +Z, triangle winding corrected, rifle left out.

source/
  The game's code in the order it is joined into one file:
  p1.html p2.js p3.js p4.js p5.js p6.js p6c.js places.js p9a.js p9d.js p9c.js p9l.js p9m.js p9b.js p9e.js p9f.js p9g.js p9h.js p9i.js p9j.js p9k.js p9n.js p9o.js p9p.js p9q.js p9r.js p9s.js p9t.js p9u.js p9v.js p9w.js p9x.js p9y.js monsters.js p7.js
  s*.js    stage 13 onwards: picked up by build.py by itself, in name order, before monsters.js and p7.js
  places.js  where those stages plug in, so nobody has to edit the older files (docs/ARCHITECTURE.md)
  p9a-p9g are Phase Two, the Northlands behind Kindlewick's north gate:
    p9a  world generator: one seed builds the same map on every computer
    p9d  weapons (found ones wear out and break; the Warden's blade never does) and status effects (burn, bleed, drowsy slows you)
    p9c  enemies: Yesman squads, captains, wolves, boars, sleepwalkers, bandits
    p9b  the Northlands: entering and leaving, streaming the land in 64 m squares, sites, loot
    p9e  the Northlands in co-op: one shared world per session, each Warden runs the enemies nearest them
    p9f  the party: its code, world seed, 50-hour clock, members and log, kept on this computer and (optionally) in Firebase
    p9g  the Watchtower: an illustrated parchment war map (hover or tap anything to read it) with two tabs,
         Orders and Party; the party screen and the "while you were away" card
    p9h  the burning world: villages attacked one at a time (beat the torch crew in 15 minutes), the fallen, smoke, wrecks
    p9i  the territory war: control bars, the orders board (hunts, spy ops, villages under attack, liberating
         villages and their flags) and counterattacks
    p9j  companions: recruits who follow you in the Northlands (hunter, smith, nurse)
    p9k  big battles: muster, waves, the front as a tug-of-war, the vote to retreat, outcomes
    p9n  the legged rig and its poses, and the older hand-built enemy bodies (now only a fallback)
    monsters.js  every enemy's body (models/monsters.glb.gz, made in Blender: see art/monsters/README.txt) and how it moves:
         tails and jaws, the beasts, the Heralds' footsteps, auras and title cards, the sky dragon, the bull and the peacock
         (rule for new ones: animals are animals, on their own legs; anything on two legs is a goblin, an ogre or
         a god, and gods are built like statues)
    p9o  waystones (light, rest, fast travel, waking after a fall) and the compass across the top of the screen
    p9p  gear: shields (hold C), bows and arrows, potions, the bag (I), anvils and the weapon rack at the camp
    p9q  pictures of the 3D models (for the bag and the bestiary), the HUD explained (? or hover/tap), the bestiary (B)
    p9s  the Warden Camp: materials and the party's shared stores, camp upgrades (the camp board), party news
    p9t  the biome models: unpacks models/biomes.bin.gz and puts its trees, houses, props and landmarks in the world
    p9u  the five biomes: ground colours, plants, villages, signposts, the ten landmarks and finding them
    p9v  the far view (hills, trees, roofs and landmarks out to 420-1000 m, by quality setting) and the northern grass
    p9w  each biome's light, haze, weather and sounds, and the wildlife
    p9x  the giant: colours, lamps, signpost, the lookout and its telescope, the silhouette, the climbing rule
    p9y  saves online: Google sign-in, keeping the save in Firebase, choosing between two copies
    p9z  the big towns: walls, gates, streets, townsfolk, shops (new worlds only)
    q1   G.P.T.'s attacks on places the party holds (new worlds only)
    q2   the shadow play: draws the paper figures for the two stories
    q3   the story: the two first towns, the tellings, the quests Find the five and Break the four (new worlds only)
  models/biomes.bin.gz  the 160 biome models, made by scripts in Blender: see art/biomes/README.txt
  models/foes.glb  (no longer in the page: monsters.js replaced it) every enemy's first body, modelled in Blender (source: art/foes.blend, which holds every enemy and
         the Tyrant; art/previews/ holds test renders). build.py bakes it into HallowedWard.html. It is one mesh with three materials (cloth,
         metal, glow); colours are per vertex and each vertex carries its part number (_PART); the part names, in
         the node's "parts" extra, are <type>_<bone>__<part>. The humanoids share one body (type "base") whose
         marker colours (0,1,k/8) each enemy repaints from HUM_PAL in p9n.js. To remake it: in Blender run the
         art_export.py text (export_all) to write art/all.glb, then shrink it with gltf-transform (dedup, weld,
         simplify ratio 0.5 error 0.01, prune, meshopt high) into models/foes.glb. If it fails to load, the
         hand-built bodies stand in.
    p9l  the four Heralds (bosses), their unique weapons, and the deep north's cyclopes, ogre knights and gaunt hounds
    p9m  the end of the war: the Grand Plague Tyrant, the Last Stand, victory, and raising the burned villages
  The model sits in the empty <script id="pillModelData"> tag in p1.html as base64 when built.

build.py
  Rebuilds HallowedWard.html from source/ and models/: python3 build.py
  python3 build.py --check tells you whether HallowedWard.html is out of date.

archive/chapter-two/
  The removed second half, The Night of Falling Lights (p8a-p8d: night sky, launch cutscene,
  Prodrome fight, the Eight Symptoms and the shard vision). Not part of the game or the build.
  hooks-removed.diff shows every line taken out of source/ to unplug it, for reuse later.

CLAUDE.md and docs/
  How two Claudes build this game side by side: the rules, the plan (with spoilers), the code, the tests, who does what.
  docs/START-PROMPT.md is what to paste into a new chat.

tests/play/
  Plays the built game in headless Chrome, and makes the pages the owner tests on. See docs/TESTING.md.

tests/gen.test.js
  Checks the world generator: the same seed always builds the same world, and every world is
  complete (spire, villages, Waystones, roads reaching everything). Run: node tests/gen.test.js

site/
  What gets published: build.py writes the game here as index.html, with _headers (browsers check for a newer
  version each time the page loads). Don't edit it by hand; rebuild and commit it with HallowedWard.html.
wrangler.jsonc
  How Cloudflare publishes the playtest site at halo.stone-sparrow.win: with the repo connected in Cloudflare,
  every push to main serves site/. No zips needed. Set up once, by whoever has the Cloudflare account that holds
  stone-sparrow.win: Workers & Pages > Create > Import a repository > pick this repo, keep the project name halo
  (it must match wrangler.jsonc) and the default deploy command (npx wrangler deploy), leave the build command
  empty, Save and Deploy. The first deploy also sets up the halo.stone-sparrow.win address. Cloudflare connects
  through the GitHub account that owns the repo, so whoever imports it needs that GitHub login.
netlify.toml
  The old Netlify site (halo.digitalstronghold.com) publishes the same site/ folder, if the repo is still linked.
VERSION
  The game's version number. build.py shows it in the corner of the title screen and in the pause menu, with a
  short fingerprint of the build (so every build's label is different). Raise it for each update you publish.
firestore.rules
  The security rules for the optional Firebase party server (see "Sharing parties online" below).

Playing Stage 0
  Finish the Trial of the Lantern, then walk to the north gate and press E. Works solo or in co-op; in co-op the whole party shares the host's world.
  Keys: 1-5 pick a weapon, X swaps, E picks up weapons dropped by enemies. F diagnoses enemies.
  C (held) raises your shield, I opens the bag, T drinks the chosen potion.
  B opens the bestiary, ? labels everything on the screen (hover over or tap a piece of the HUD for one line on it).
  Playing with friends (title > Play with friends): one screen with your name, your world and its code (it never
  changes), Join a friend's world, and the worlds you've played. Play on a world joins whoever is already in it, or
  opens it for friends if nobody is. Joining a friend makes their world yours (your own stays in the list). Each world
  keeps its own level, XP and gear; a world you're new to starts you at level 1 with the Warden's blade. Your name,
  race, clothes and bestiary are the same everywhere. Members and log, renaming the world and founding a new one are
  under Members and log.
  Graphics: Settings > Graphics quality (Swift, Hallowed, Radiant). When frames get slow the game draws at fewer
  pixels by itself (85%, 72%, then without edge smoothing, then 60%) and climbs back once it runs smoothly; after
  stepping down it waits a minute before trying again. Retina screens skip edge smoothing below Radiant (their
  extra pixels already hide jagged edges), and the light rays only run while the sun is in view.
  Moving to another browser or computer: sign in (Saves online, below). The old way is still there
  as a legacy feature: Settings > Save files (legacy) > Save to a file on the old site, then on the new one load it
  (there is a link on the title screen for newcomers) and sign in; from then on no file is needed.

Saves online
  Updates never touch saves, but a browser keeps them per web address, so a new address, browser or computer starts
  empty. Sign in with Google (title screen or Settings) and the save is also kept in Firebase under that account:
  sign in anywhere else and it comes down. It goes up about once a minute while playing, when the tab is hidden and
  back at the title. If two computers both played since the last save, the game asks which to keep; the other stays
  as a spare. Players who don't sign in keep playing exactly as before.
  To switch it on, once, at console.firebase.google.com in the project from source/p2.js (halo-ce420):
  1. Authentication > Sign-in method > Add new provider > Google > Enable, pick a support email, Save.
  2. Authentication > Settings > Authorized domains: add every address the game is served from
     (halo.stone-sparrow.win, and halo.digitalstronghold.com while old saves are still being moved).
  3. Firestore Database > Rules: paste in firestore.rules from this folder and Publish.

Land you claim (0.12, worlds founded from now on)
  A party's record carries its rules (rec.ru). Worlds founded before 0.12 are 1 and keep everything below exactly as it
  was: the front line, burning villages, the 50-hour clock and the Last Stand. New worlds are 2:
  - 7 big towns, 24 villages, 4 strongholds and the spire, each owning the patch of land around it (NLGen.make(seed, 2)).
  - No clock to beat. Hours of play are still counted (Firebase field "time"; its "clock" stays 0, so the rules in
    firestore.rules need no change).
  - Villages: three waves, then the flag. Towns: the gate, the streets, the market, the square (5 waves, or 4 when
    contested), then the flag. Any order. Freeing one claims only its own patch.
  - A free town has a shop, townsfolk, and is a place to travel to. Spy ops weaken a place before you attack it.
  - Big battles are sieges on the towns: a win frees the town, a loss costs nothing.
  - G.P.T. hits back (0.13, source/q1.js): one attack at a time, about every 40 to 75 minutes of play, only on a place
    held for 24 minutes or more and never while someone is freeing a place. 15 minutes of play to get there. Turning up
    starts it: two waves at a village, three at a town, heading for the flag. The flag takes 95 seconds to pull down with
    no Warden within 11 m. A place that falls can be freed again. Ash's fall makes attacks rarer, Certainty's makes them
    weaker and leaves a fallen place contested. Kept in the party record's "ca". For testing: Raid.start(territory).
  - Dame Oda Quince (0.15, source/q4.js to q8.js): a watermill near Quincemill in every new world (site kind "oda").
    q5 her yard, her story and her power; q4 the inside of the mill, one puzzle shared by everyone in it (Mill.pack and
    Mill.take pass it round with the players' states); q6 to q8 the memory of the Long Night. What lasts is in the party
    record's "prog": oda (1 fed, 2 told, 5 power won), oda-r0 to oda-r2 (the three rooms) and oda-s (lifts done).
    The mill's inside is at x -6200 and the old Ward of the memory at x 6200, both far outside the map.
  - Quincemill's fight (0.16, source/q9.js): barred gates, a barricade round the square held by three chains, and a
    different kind of trouble at each chain. In "prog" under the liberation's id: -g<n> gates, -d<n> guards, -f<n> fires,
    -c<n> chains. The captain and the flag are the same as any town's.
  - The Long Granary (0.16, source/q10.js): the Herald of Hunger's stronghold in new worlds. The barn stands at the
    stronghold; the labyrinth inside is made from the world's seed (Gran.make) and lies at x -6200, z -2600. "prog": gran
    (1 lever, 2 plate, 3 timed door, 4 last lever, 5 bell) and gran-c0 to gran-c3 (stores opened). Older worlds keep the
    old camp and the bull in the open.
  - Tam Larkspur (0.17, source/q11.js to q14.js): a grove near Larkwood in every new world (site kind "tam", put last).
    q11 him, his power (Ear), the sound that has a direction (Ear3) and which power is lit (Pane: Z uses, N changes);
    q12 the Whistling Wood, made from the world's seed (Wood.make), at x -6200, z -4300; q13 his memory (Night.TAM);
    q14 Larkwood's fight: three fog kettles, archers hidden in the fog (f.cloak) and a captain with copies (f.fake).
    "prog": tam (1 met, 2 told, 5 power won, 6 promise), tam-r0 to tam-r2 (parts of the wood), tam-b0 and tam-b1 (boxes),
    and under the liberation's id -d<n> guards and -c<n> kettles. With the volume at 0 the notes show as sparks.
  - Enemies and weapons that grow with you (0.17, source/q15.js): an enemy takes its level from the Wardens near it when it
    appears (foeLevel; the number beside its health bar), and its health and blows from that (foeHp, foeDmg). Weapons and
    shields come in five grades, found from levels 1, 6, 12, 20 and 30 (TIER_LV, TIER_K; keys "axe" to "axe_5"), and drops
    are graded by the enemy's level (wpnRoll). The Warden's blade and the Heralds' weapons grow with their owner (wGrow).
    In the hollow of the Whistling Wood the sleepwalkers (Drift, q12.js) walk to a whistle; a fall or a hand on the sleeve
    puts you back at the last of Tam's posts.
  - Also in 0.17 (source/q16.js): every kind of weapon has its own swings (STYLES, a wind-up and a blow for each move; ASPD is
    how fast), for Wardens and enemies. An enemy's weapon is chosen when he appears and is what he holds and what he drops
    (foeKit). Archers shoot one at a time at each Warden (Volley), a blow gives half a second's grace (Grace), and squads are
    smaller when there is one Warden (crewN). Fourteen camps (Posts, site kind "outpost", "prog" op-<site id>) are held by five
    of G.P.T.'s soldiers each; beaten, they are places to rest and travel to. Eight more waystones stand by the roads. The
    shop (Shop) shows a card for each thing with its price. All of it is in old worlds too.
  - Nan Teasel (0.18, source/q17.js to q20.js): a ferry landing near Perrin's Landing in every new world (site kind "nan",
    put last). q17 her, her landing and her power (Hush); q18 the marsh (Marsh), made from the world's seed, at x -6200,
    z -4960 and north: every bell moves the water with its ribbon, low water is walked and high water sailed. Marsh.walkA and
    walkC find the fewest moves (they check each marsh, and give Nan her last hint); Marsh.timed picks the timed parts. What
    the bells have done travels as "marsh" messages and is not saved. q19 her memory (Night.NAN); q20 Perrin's Landing:
    three horns that call soldiers, and a captain with a horn of his own. "prog": nan (1 met, 2 told, 5 power won, 6 promise),
    nan-r0 to nan-r2, and under the liberation's id -d<n> crews and -c<n> horns.
  - The powers away from their towns (0.18): Tam's Ear gives everything heard a weak spot (f.diag), halves its shield, turns
    its mark red as it winds up, bends your arrows towards it, and finds up to three things worth walking to (Far3, q21.js).
    Nan's Hush walks with whoever used it: no calls, horns, spells or arrows, nobody notices you, a first blow lands far
    harder (UNHEARD), those not on top of you lose you, and horses and animals stay calm. Each kill takes 2 s off both waits.
  - The Hearthworks (0.19, source/q22.js to q24.js): the Herald of Ash's stronghold in new worlds. Three yards of pipes and
    wheels (Works.flow works out where the fire goes; Works.make builds a different one for each world), then the nest.
    Party progress is kept under "works" (1 to 3 yards crossed, 5 hearth lit) and works-c0 to c2 (stores opened).
    q22 is the rules, q23 the building, q24 the dragon's fight and the fire.
  - The dragon's fight (0.19, source/q24.js, Drake): six moves (snap, sweep, crash, strafe, coil, rain). The screen that
    runs her picks each move and tells the others; every screen plays it and judges only its own Warden. Drake.soft() is
    how much a blow is worth: little while she flies (HARD), full while her head is down (teal ring), more once she is
    felled. Drake.FELL lists what brings her down (water, a well-timed blow, each Warden's power) and for how long.
    Blaze draws all the fire, water and steam. Never put q, k, to or at in a message: the network uses those names.
  - The two first towns (0.14, source/q2.js and q3.js): the first story heard is the five Wardens (Mother Sorrel), the
    other the four Heralds (Wil Harrow). It plays for everyone near the cloth; the rest get the quest. In the party
    record's "prog": tale5, tale4 (the town's site id) and trace-<site id>. Two of the five Wardens are not in the game
    yet: for now, asking around in a freed Warden's town finds a trace of them. (Oda, Tam and Nan are in: see above.)

Parties and the clock (Stage 1)
  Every Warden is in a party: one world seed, one 50-hour clock, a member list and a short log.
  The clock only runs while someone in the session is in the Northlands and playing. Kindlewick,
  menus, the map and Chapter One are free. At zero it holds there until the Last Stand is built.
  M (or Watchtower map in the pause menu, or the tower at the Warden Camp) opens the war map.
  Title screen > Party shows the party code, time left, members and recent events, and lets you
  rename it or leave and found a new one (a new world).
  Without Firebase the party lives on each computer. Friends join it by playing co-op with you and
  choosing "Join this party" in the Watchtower; your copies merge whenever you play together.

Sharing parties online (optional, free)
  With Firebase, everyone in the party shares the same world, clock and log even on different
  nights, and friends can join with the 6-letter party code. The game is set to use the Firebase project
  halo-ce420 (FIREBASE in source/p2.js); steps 2 and 3 have to be done there once for it to work. Title
  screen > Party says "Shared online" when it does. To use another project (about 10 minutes, no card needed):
  1. Go to console.firebase.google.com, choose Create a project, name it (e.g. hallowed-ward).
     Google Analytics can be turned off.
  2. Build > Firestore Database > Create database. Pick a location near you, start in
     production mode. Then open its Rules tab, paste in firestore.rules from this folder, Publish.
  3. Build > Authentication > Get started > Sign-in method > Anonymous > Enable > Save.
  4. Authentication > Settings > Authorized domains: add the domain the game is served from
     (for example halo.stone-sparrow.win, and the workers.dev address). localhost is already there.
  5. Project settings (the gear) > General > Your apps > the </> (Web) button. Register an app
     (no Hosting needed) and copy the firebaseConfig values it shows.
  6. In source/p2.js put those values in FIREBASE (or null to turn it off), for example:
       FIREBASE:{apiKey:'AIza...',authDomain:'hallowed-ward.firebaseapp.com',projectId:'hallowed-ward',appId:'1:...'}
     then run  python3 build.py  and commit. These values are meant to be public; the rules are
     what protect the data. If Firebase can't be reached, the game quietly uses the local copy.
  The free plan allows 20,000 writes a day; even a busy evening for a party of 8 uses about a thousand.

Playing together: the host
  Everyone in a session is linked through the host. If the host's tab is hidden or minimized the game keeps
  running there without drawing, so the session goes on and the host's Warden simply stands still. If the host
  goes quiet, the others wait for them. If the host leaves, the session ends: each Warden carries on alone,
  back in Kindlewick if the world was the host's and not their own party's. The host can open a new room.

The burning world and XP (Stage 2)
  One rule: G.P.T. attacks the villages one at a time. A banner says "<village> is under attack" and
  the attack goes to the top of the Orders list with a 15-minute countdown (minutes of play), on the
  map and on the compass. Beat the torch crew there in time and the village is saved for good, for
  the whole party. Run out of time and it burns down: burnt shells, crows, and the fallen, who can be
  buried (E) for XP and whatever they carried. Villages near the front are attacked first.
  (Distress calls are gone: the village attacks are the distress calls now.)
  The Herald of Hunger fells the woods around his stronghold wider every hour, and wrecks gather on
  G.P.T.'s roads. The Watchtower shows which village is under attack, which were saved and which were lost.
  Remedy is gone: everything you do gives XP, and each level opens a screen to choose what to raise.
  Old saves turn unspent remedy into XP. The Triage Lantern is now for resting, healing and respawning.

Knowing what to do next
  The HUD explains itself: hover over (or tap) any piece, like the bars, the compass, the order or the weapon,
  for one line on what it is; press ? (or "Explain the screen" in the pause menu) to label every piece at once.
  The bestiary (B, or the pause menu) fills in as you meet enemies up close: a picture of each, what it is based
  on, how it fights, how to beat it, and how many you have defeated. Enemies not yet met are question marks.
  It is kept with your save.

Gear: shields, bows, potions, the bag, anvils
  Shields: shieldbearers and bandits drop kite shields and bucklers; you carry two, one on the arm. Hold C and
  hits from the front are stopped for stamina (the kite shield stops all of a blow, the buckler three quarters).
  With no stamina left a blow breaks your guard. Not with the pike or a bow. Shields wear down as they block.
  Bows: the hunting bow (hunts, bandits) and the Yesman longbow (archers). Hold attack to draw, let go to shoot;
  heavy attack is a slow, strong shot. Arrows fly at your lock-on target, or where the camera points. Each shot
  uses an arrow (you carry up to 40); archers, captains and hunts give them, and you pick them up by walking over.
  Potions: Swiftness (faster), Fury (harder blows), Ironbark (less damage taken) and Fortune (more loot). Rare
  drops from enemies, never from the Lantern; walk over to pick up, up to 5 of each. T drinks the one chosen in the
  bag; each lasts a minute.
  The bag (I, the pause menu or the Bag button) is a grid of pictures: weapons, shields, then supplies (flasks,
  arrows, potions). A gold dot marks what you hold, a bar under each picture shows its wear, +N its strength.
  Click one and the side panel shows its stats (damage is compared with what you hold) and what you can do:
  Equip, Unequip, Drop, Drink, Put on T. Double-click does the main one. The anvil and the rack use the same grid.
  Anvils stand at every waystone (once it is lit) and at the Warden Camp. Pick a weapon to keep and one to give
  up: two of the same kind mend it, two different kinds make it a level stronger (+10% damage, up to +5). The
  Warden's blade can be strengthened but never given up. The weapon rack at the camp holds 20 spares.
  Picking up a weapon compares it with what you hold; a weapon about to break cracks and warns you.

The Warden Camp: stores and upgrades
  Wood, flesh, grass, coins and iron drop from enemies (soldiers carry coins and iron, torch crews kindling and
  thatch, beasts flesh, Heralds a lot of everything) and come with every finished order and freed village. Walk
  over a bundle and it goes into the party's stores at the camp: everyone in the party shares them, whoever
  picked them up. Your bag shows what the stores hold.
  The camp board, by the fire (E), builds and upgrades: the forge (weapons wear slower, then hit harder), the
  healer's tent (more tonic flasks, healing by the camp fire, stronger tonics), the stable (horses gallop longer
  and come back sooner when hurt), the lookout (the Watchtower's map shows wild herds near you, then enemies near
  every Warden), the kitchen (a stew from 3 flesh and 2 grass: 15% more health for 20 minutes, longer and
  stronger at level 2) and the trader's stall (potions and arrows for the camp's coins; at level 2 better prices
  and a weapon that changes every hour of the clock). Each building appears at the camp once built.
  The stores merge safely however the party plays: each Warden's own tally only counts up, building levels only
  go up, and the stores are everything gathered, less every level built and everything spent.

The five biomes
  Orchards, pine woods, marsh, desert and snowfields each cover about a fifth of the Northlands. Their places are
  drawn from the world's seed: snow leans north, desert leans south, and the Warden Camp is always in the orchards.
  Worlds made before 0.10.0 get them too, with every village, road, name and bit of progress where it was.
  Each has its own ground, trees and small finds, its own houses (timber frames and barns; log cabins; stilt huts;
  flat mud-brick houses with market stalls; snowy longhouses), its own light and sounds, and its own weather:
  falling leaves, pine needles, marsh rain, sandstorms and snowstorms. Weather rolls in every few minutes at the
  same moment for the whole party.
  Animals live in each: deer, hares, foxes, herons, frogs, gazelles, lizards, hawks, reindeer, arctic foxes and
  more. They graze, wander and run or fly off when you come close. They are only scenery: they cannot be hurt, and
  each player sees their own.
  Ten landmarks wait to be found, two in each biome. The first visit gives XP (more further north), tells the
  party, and writes the landmark's name on the Watchtower's map; until then the map shows a grey star.
  Signposts outside villages (E) say where the roads lead.

The giant
  Every world has one enormous piece of nature, picked and shaped by its seed: a mountain range, a lone peak, a
  tableland or an old volcano with a lake in its bowl. It stands in the widest empty land there is, clear of roads
  and villages, is named on the war map, and shows on the horizon from far beyond the usual view.
  The sides are too steep to walk up (sliding down is fine), but a path is cut into them: a signpost marks where it
  leaves the road, cairns lead to the foot and lamps line the climb, about two to four minutes on foot. Horses can
  go up too. At the top is a lookout. Reaching it gives XP (more further north) and tells the party; its telescope
  (E) puts the names of landmarks within 1.6 km on your map. The higher you go, the further you see.

Horses
  Wild herds graze in the orchards and the desert of the Northlands. They bolt if you sprint at them, gallop
  near them or fight close by. Walk up slowly, stand still beside one and hold E until the meter fills (about 3
  seconds); let go early and it runs off. A tamed horse asks for a name and is yours in that world; up to 6.
  E rides and gets off. Riding walks at about one and a half times running speed; hold sprint to gallop (it
  uses the horse's wind, shown under its name with its health). You can swing and block from the saddle, but
  not roll. Your horse takes about a third of the blows aimed at you; a hard hit knocks you off, and a badly
  hurt horse bolts and is away for two minutes. G whistles: your horse comes to you (from far away it appears
  nearby). The hitching post beside the Warden Camp (E) lists your horses: pick which one rides out with you,
  rename one or let one go. Friends in co-op see you riding. Horses are kept with each world's progress.

The territory war, part 1 (Stage 3)
  Every territory has a control bar from G.P.T.'s (0) to the Wardens' (100); in between is contested.
  The bars live in the party record, so the front is the same for everyone, and everything that asks
  who holds a place (enemies, burning, the map, banners) follows it. Land the party takes back before
  its village burns out stays standing.
  The Watchtower's Orders list (new orders come in every few minutes of play and stay until done, the same
  for the whole party; the nearest are listed first):
    Hunt: bring down wolves, a great boar or bandits. XP and a weapon.
    Village under attack: beat the torch crew before the 15-minute countdown runs out (always at the top).
    Spy op: take the dispatches from an enemy camp on the front, then strike the officer they name.
      Each one moves the front one step: contested land becomes ours, G.P.T.'s land becomes contested.
    Liberate a village: any village G.P.T. holds (contested or his own land) can be freed; no order to track.
      Walk into it and his horde comes in three waves (soldiers; wolves or gaunt hounds with a sleepwalker; a
      captain's squad with a cyclops), tougher the deeper it lies in his land. Beat all three, then raise the
      Wardens' flag by the well (E, and stay beside it for a few seconds): the village's land is ours, and his
      land around it becomes contested. The flag stays up while the land is ours. Leave half-way and the
      survivors wait for you. Land lost to a counterattack can be freed again. The board and the map list the
      liberations under way, the contested villages and the three nearest others; these don't count toward
      the board's limit.
  Party news: when anyone starts or finishes an order (or saves a village, or builds at the camp), everyone
  playing hears it in the feed at the top left, and everyone playing gets the XP of a finished order. The
  party's log (Watchtower > Party) keeps it all for whoever is away.
  Track an order and it shows on the HUD and as a waypoint. With nothing tracked, the nearest sensible order is
  tracked for you (defences and the Last Stand count as closer than they are).
  Waystones: walk up to one and press E to light it (it stays lit in your save). At a lit waystone, E rests:
  health, focus, stamina and flasks come back. On the Watchtower map, tap a lit waystone or the Warden Camp
  and choose Travel here; it works from anywhere, Kindlewick included, unless an enemy is fighting you.
  Fall in the north and you wake at the nearest lit waystone, or the Warden Camp if that is nearer.
  The compass across the top of the screen shows where you face, the tracked order (with its distance),
  the camp, lit waystones, the spire and the other Wardens.
  Counterattacks: G.P.T. marches on the party's front, more often as the clock runs, with a warning
  15 minutes ahead. Beat both waves to hold it; if nobody does, the bar there drops by 40.
  Companions: Brann the hunter waits at the Warden Camp; every village saved from the flames offers
  one more (a hunter, a smith or a nurse). Up to 3 follow you north, fight what is near you, grow with
  kills, and when they fall they are carried back to camp and return a minute later.

Big battles (Stage 3, part 2)
  One battle order is on the board each 2-hour block, against a territory on G.P.T.'s side of the
  front. It needs 4 to 8 real Wardens in a co-op session (companions sit it out and wait at the rally
  point). Gather at the gold banner at the field's south end; once 4 are there, the host among them,
  a horn sounds and G.P.T.'s waves march down from his white banner, more of them for more Wardens.
  The bar at the top is the front: kills push it north, his pressure pushes it back, and every Warden
  who goes down pushes it back hard. Reach his banner and the territory is taken (its neighbours are
  pushed 25 too); let him reach the rally point and he takes ground behind you. Anyone on the field can
  vote to retreat with V (or the button): a majority ends the battle where the line stands, and
  control moves by how far it got (up to 50 either way). After 15 minutes it ends the same way.
  The host's computer runs the battle, so the host has to be one of the Wardens at the rally point.

The Heralds and the deep north (Stage 4)
  Each of G.P.T.'s four strongholds holds a Herald, a boss who grows tougher for every Warden who
  comes to fight and rages at half health:
    Praise     a giant peacock: pecks, rakes with his feet, calls a chorus of Yesmen; once wounded, shrieks at all near.
    Ash        a long dragon in the sky: it dives to bite and burn, and fire rings out where it lands.
    Hunger     a starved giant bull: charges across the field, heals from every wound he gives, calls wolves when hurt.
    Certainty  a marble god: raises a ward that turns aside all but heavy blows (a heavy blow breaks it), and
               throws spears from range.
  A fallen Herald stays fallen for the whole party, pushes his stronghold's land 50 toward the
  Wardens, drops a weapon nobody else carries (Chorus blade, Ashbrand, Hungerfang, Spear of
  Certainty), and weakens G.P.T. for the rest of the war:
    Praise: smaller squads, no drummers.   Ash: villages not yet burning get six more hours.
    Hunger: the felling of the woods stops.   Certainty: counterattacks weaker, losses smaller.
  Past roughly half way to the spire, squads bring cyclopes (huge, slow, ground slams) and ogre
  knights (shields, long spears), and gaunt hounds hunt where wolves did.

The end of the war (Stage 5)
  The Grand Plague Tyrant waits at the foot of his spire ("Strike at the spire" on the Watchtower).
  He can be fought any time, but every Herald still standing lends him strength, so the sensible road
  runs through the strongholds first. He fights in three moods as his health falls: agreeable (a
  chorus of Yesmen), certain (a ward only heavy blows break, and spear volleys) and hungry (fire,
  feeding lunges, gaunt hounds). He also has a lot to say, all of it very helpful.
  If the clock runs out first, the Last Stand begins at the Warden Camp: five waves (the Heralds still
  alive join from the third), each to be beaten within five minutes or the camp is overrun and the
  stand starts again, and then the Tyrant comes himself.
  Beat him either way and the war is won: his spire comes down, every territory is the Wardens', the
  Yesmen are gone (wild beasts remain), the clock stops, and a card sums up the war (Party > The war
  shows it again). Then the epilogue: the burned villages can be raised again house by house (E at a
  ruin), each one XP, until every village stands. After that the north is yours to explore.

