Hallowed Ward
=============

HallowedWard.html
  The whole game in one file. Double-click to open it in Chrome, Edge, Firefox or Safari.
  It needs an internet connection the first time it loads (it pulls Three.js and Tailwind from a CDN).
  Your Pillfront soldier model is already built into this file.
  Saves are kept in the browser (localStorage), separately from the claude.ai version.
  Outside claude.ai, online co-op connects through PeerJS instead of a claude.ai room.

models/pillfront_parts.glb
  The game's copy of your Pillfront soldier, split into named parts:
  Body, Gear (belt and boots), Helmet, HelmetTrim, Visor, Pack, PackRoll.
  Turned to face +Z, triangle winding corrected, rifle left out.

source/
  The game's code in the order it is joined into one file:
  p1.html p2.js p3.js p4.js p5.js p6.js p6c.js p9a.js p9d.js p9c.js p9b.js p9e.js p7.js
  p9a-p9e are Phase Two, Stage 0, the Northlands behind Kindlewick's north gate:
    p9a  world generator: one seed builds the same map on every computer
    p9d  weapons (they wear out and break) and status effects (burn, bleed, drowsy)
    p9c  enemies: Yesman squads, captains, wolves, boars, sleepwalkers, bandits
    p9b  the Northlands: entering and leaving, streaming the land in 64 m squares, sites, loot
    p9e  the Northlands in co-op: one shared world per session, each Warden runs the enemies nearest them
  The model sits in the empty <script id="pillModelData"> tag in p1.html as base64 when built.

build.py
  Rebuilds HallowedWard.html from source/ and models/: python3 build.py
  python3 build.py --check tells you whether HallowedWard.html is out of date.

archive/chapter-two/
  The removed second half, The Night of Falling Lights (p8a-p8d: night sky, launch cutscene,
  Prodrome fight, the Eight Symptoms and the shard vision). Not part of the game or the build.
  hooks-removed.diff shows every line taken out of source/ to unplug it, for reuse later.

tests/gen.test.js
  Checks the world generator: the same seed always builds the same world, and every world is
  complete (spire, villages, Waystones, roads reaching everything). Run: node tests/gen.test.js

Playing Stage 0
  Finish the Trial of the Lantern, then walk to the north gate and press E. Works solo or in co-op; in co-op the whole party shares the host's world.
  Keys: 1-5 pick a weapon, X swaps, E picks up weapons dropped by enemies. F diagnoses enemies.
