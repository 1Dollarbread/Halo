Biome models
============

Every tree, house, prop, landmark and animal of the five biomes, built by scripts in Blender (5.x).

  bl_lib.py     shared tools: the palette, shapes, soft shading baked into the colours, and the file writer
  plants.py     trees, bushes, rocks and other small finds
  houses.py     three houses and a well for each biome, and what stands around them
  landmarks.py  the ten landmarks
  animals.py    the wildlife, in pieces (body, head, legs, wings, tail) so the game can move them
  make.py       builds everything and writes models/biomes.bin.gz

To change something: edit a script, run   python3 art/biomes/make.py   (needs the bpy package: pip install bpy),
then   python3 build.py   in the main folder. Add the word  blend  after make.py to save art/biomes.blend as well.

art/biomes.blend holds the finished models laid out in rows, to look at. Changes made there by hand do not reach
the game; change the scripts instead.
