The monsters of Hallowed Ward
=============================
../monsters.blend   every monster, each one mesh ("yes_blade") on its own armature ("yes_blade_rig"). Select the armature, go to Pose
                 mode and turn the bones to see it move. The colours are vertex colours (Vertex Paint mode to change them).
this folder      the scripts that sculpt them (the same text is inside monsters.blend, in the Text editor):
  hw_lib.py      the kit: blended shapes turned into one smooth low-poly skin, hard parts, bone weights, baked shadows, the game file
  hw_parts.py    shared pieces: G.P.T.'s smile, hands, feet, eyes, ears, belts, cloth, armour
  monsters.py    one function per monster. Colours and sizes are at the top of each
  make.py        builds them and writes raw.glb
  to_blend.py    writes monsters.blend
  pack.mjs       compresses raw.glb into models/monsters.glb.gz

To change a monster and put it in the game:
  1. edit its function in monsters.py
  2. in this folder:
     python3 make.py                                   (once: pip install bpy numpy, with a Python version bpy supports)
       or: blender --background --python make.py       (Blender 5.3 itself, nothing to install; on a Mac the program is
           Blender.app/Contents/MacOS/Blender)
     to rebuild only one: python3 make.py yes_blade     (blender: add -- yes_blade at the end)
  3. npm install @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer   (once)
     node pack.mjs raw.glb ../../models/monsters.glb.gz
  4. python3 build.py in the main folder
  5. to refresh monsters.blend too: python3 to_blend.py ../monsters.blend  (or blender --background --python to_blend.py -- ../monsters.blend)
