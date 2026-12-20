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
  p1.html p2.js p3.js p4.js p5.js p6.js p6c.js p7.js
  The model sits in the empty <script id="pillModelData"> tag in p1.html as base64 when built.

build.py
  Rebuilds HallowedWard.html from source/ and models/: python3 build.py
  python3 build.py --check tells you whether HallowedWard.html is out of date.

archive/chapter-two/
  The removed second half, The Night of Falling Lights (p8a-p8d: night sky, launch cutscene,
  Prodrome fight, the Eight Symptoms and the shard vision). Not part of the game or the build.
  hooks-removed.diff shows every line taken out of source/ to unplug it, for reuse later.
