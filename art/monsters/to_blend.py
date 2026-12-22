# puts every monster into a .blend: one mesh and one posable armature each, in rows, with the scripts that made them
import sys, os, pickle, math; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import bpy, hw_lib, monsters
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.name = 'Hallowed Monsters'
def group(n): c = bpy.data.collections.new(n); sc.collection.children.link(c); return c
rows = [('Yesmen', ['yes_blade', 'yes_spear', 'yes_shield', 'yes_archer', 'yes_torch', 'yes_drum', 'yes_captain', 'yes_brute', 'pale_knight']), ('Wild', ['bandit', 'sleeper', 'wolf', 'boar', 'gaunt']), ('Bosses', ['herald_praise', 'herald_ash', 'herald_hunger', 'herald_certainty', 'tyrant'])]
for r, (g, L) in enumerate(rows):
    c = group(g); w = (2.0, 2.4, 4.6)[r]
    for i, n in enumerate(L): M = pickle.load(open(f'{H}/cache/{n}.pkl', 'rb')); M.to_blender(c, ((i-(len(L)-1)/2)*w, (-1.5, 2.6, 8.5)[r], 0))
for f in ('README.txt', 'hw_lib.py', 'hw_parts.py', 'monsters.py', 'make.py'):
    if os.path.exists(f'{H}/{f}'): t = bpy.data.texts.new(f); t.write(open(f'{H}/{f}', encoding='utf-8').read())
wd = bpy.data.worlds.new('sky'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.42, .5, .55, 1); bg.inputs[1].default_value = .7
s = bpy.data.lights.new('sun', 'SUN'); s.energy = 3.4; s.angle = .1; s.color = (1, .9, .76); so = bpy.data.objects.new('sun', s); so.rotation_euler = (.85, .15, .5); sc.collection.objects.link(so)
cam = bpy.data.cameras.new('cam'); cam.lens = 40; co = bpy.data.objects.new('cam', cam); co.location = (0, -17, 5.2); co.rotation_euler = (math.radians(79), 0, 0); sc.collection.objects.link(co); sc.camera = co; sc.view_settings.view_transform = 'AgX'
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1], compress=True); print('saved', os.path.getsize(sys.argv[-1]), len(bpy.data.objects), 'objects')
