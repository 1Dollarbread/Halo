"""The kit behind the biome models: shapes, palette, baked soft shadows and the compact game file.
Everything is authored in GAME coordinates (x right, y up, z forward: a house's door faces +z), in metres."""
import bpy, bmesh, math, random, json, gzip, struct
import numpy as np
from mathutils import Vector, Matrix, Euler, noise as mnoise
from mathutils.bvhtree import BVHTree
TAU = math.tau; pi = math.pi
sin, cos = math.sin, math.cos
def V(*a): return Vector(a)

# name: (colour, kind). kind: flat (still), leaf (sways in the wind), glow (lit by itself)
PAL = {
 # wood, stone, metal
 'wood': '#6f5138', 'woodD': '#4a3526', 'woodL': '#94724c', 'woodG': '#7b7466', 'bark': '#54402f', 'barkD': '#3e3026', 'barkG': '#6d675c', 'log': '#775737', 'logend': '#b8935f', 'plank': '#7f6243',
 'stone': '#7d776d', 'stoneL': '#a29a8c', 'stoneD': '#5b574f', 'iron': '#3b3a3d', 'brass': '#b38b45', 'rope': '#b09a6c', 'bone': '#ddd3ba', 'cloth': '#d8ccb0', 'canvas': '#c2b08c',
 'red': '#8f3a2c', 'redD': '#6b2b22', 'blue': '#3f7480', 'blueD': '#2c5560', 'teal': '#2f7f7c', 'gold': '#c99a3c', 'black': '#1d1b1c', 'white': '#ece7db', 'cream': '#dfd2b2',
 # orchard
 'straw': '#c9a550', 'thatch': '#ad8644', 'apple': '#b8362b', 'pumpkin': '#d07a26', 'petalY': '#e0b53c', 'petalW': '#ece2cc', 'petalP': '#a35c8c', 'sail': '#e3d8bd',
 'leafA': ('#c07a2c', 'leaf'), 'leafB': ('#d59c3b', 'leaf'), 'leafC': ('#a85a2a', 'leaf'), 'leafG': ('#8d8b3c', 'leaf'), 'stem': ('#75803a', 'leaf'), 'wheat': ('#d1ad55', 'leaf'),
 # pine
 'fir': ('#2f5140', 'leaf'), 'firL': ('#416750', 'leaf'), 'firD': ('#24402f', 'leaf'), 'moss': '#66783a', 'mossD': '#4c5e30', 'fern': ('#567a3a', 'leaf'), 'shake': '#5d4a3a', 'shakeL': '#74604b', 'capR': '#b0402e', 'capB': '#9c7148', 'capS': '#e9dfc8',
 # marsh
 'reed': ('#8f8b4c', 'leaf'), 'reedL': ('#a9a05c', 'leaf'), 'cattail': '#5b3a24', 'willow': ('#7d8a48', 'leaf'), 'willowL': ('#98a25a', 'leaf'), 'hangmoss': ('#8d9670', 'leaf'), 'lily': '#5d8646', 'lilyP': '#e6c3cf', 'reedroof': '#8a7c50', 'reedroofD': '#6c6242', 'wattle': '#8b8061', 'wattleD': '#6a6350', 'net': '#a8a184', 'fishb': '#8fa3a6',
 # desert
 'adobe': '#c98d60', 'adobeL': '#dba878', 'adobeD': '#a86f49', 'plaster': '#ead4ad', 'sandst': '#c77b4e', 'sandstL': '#dc9d6c', 'sandstD': '#a35c3a', 'cactus': '#5f7f49', 'cactusD': '#4a6a3c', 'cflower': '#d95a7c', 'palm': ('#7d9148', 'leaf'), 'palmD': ('#5f7639', 'leaf'), 'scrub': ('#a89a5c', 'leaf'), 'pot': '#b0623c', 'potD': '#854628', 'stripeA': '#b5472f', 'stripeB': '#ecdcb8', 'indigo': '#34507c',
 # snow
 'snow': '#e8eef4', 'snowS': '#cdd9e6', 'ice': '#a9d2e4', 'iceL': '#d3ecf5', 'iceD': '#6ea6c4', 'stave': '#4b3a30', 'staveL': '#654d3c', 'turf': '#6f7650', 'fur': '#a48d72', 'furL': '#c9b699', 'hull': '#5a4232', 'hullL': '#775a42', 'sailT': '#b9b2a2',
 # light
 'win': ('#ffb45e', 'glow'), 'lamp': ('#ffc070', 'glow'), 'emb': ('#ff7a30', 'glow'), 'winC': ('#8fd8ff', 'glow'),
 # animals
 'deer': '#a5713f', 'deerL': '#d9bd92', 'deerD': '#6d4a2c', 'antler': '#cdb68e', 'fox': '#c7622b', 'foxW': '#efe4d2', 'foxD': '#33251e', 'hare': '#a08561', 'hareL': '#d5c3a2', 'eye': '#15100e', 'nose': '#2a1f1c', 'frog': '#6f9a3d', 'frogL': '#c9cf8a', 'heron': '#8d9aa3', 'heronL': '#dfe2e0', 'heronD': '#3b444c', 'beak': '#d29b3f', 'liz': '#b88a4a', 'lizD': '#7c5a30', 'gaz': '#c9935a', 'gazL': '#f0e2c6', 'gazD': '#6a4326', 'bird': '#5a5048', 'birdL': '#b99c74', 'hoof': '#2c241f',
}
PAL = {k: (v if isinstance(v, tuple) else (v, 'flat')) for k, v in PAL.items()}
PIDX = {k: i for i, k in enumerate(PAL)}

class Part:
    """one model: faces with a palette colour each. meta goes to the game (size, smoke and lamp points, pivot)"""
    ALL = {}
    def __init__(s, name, group='', **meta):
        s.name, s.group, s.meta, s.V, s.F, s.M, s.X = name, group, meta, [], [], [], Matrix.Identity(4); s.rnd = random.Random(name); s.pts = {}; Part.ALL[name] = s
    def add(s, VF, mat, two=False):
        v, f = VF; o = len(s.V); s.V += [s.X @ Vector(p) for p in v]
        flip = s.X.determinant() < 0
        for q in f:
            q = tuple(i + o for i in q); s.F.append(q[::-1] if flip else q); s.M.append(mat)
            if two: s.F.append(s.F[-1][::-1]); s.M.append(mat)
        return s
    def at(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1.):
        return Sub(s, Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz), 'YXZ').to_matrix().to_4x4() @ Matrix.Diagonal((k, k, k, 1) if not isinstance(k, tuple) else (*k, 1)))
    def point(s, kind, p): s.pts.setdefault(kind, []).append([round(c, 3) for c in s.X @ Vector(p)])
class Sub:
    def __init__(s, p, X): s.p, s.x = p, X
    def __enter__(s): s.o = s.p.X.copy(); s.p.X = s.p.X @ s.x; return s.p
    def __exit__(s, *a): s.p.X = s.o

# ---------- shapes: each returns (vertices, faces wound outward) ----------
def box(c, d, r=(0, 0, 0), taper=1., wob=0, seed=0):
    x, y, z = d[0] / 2, d[1] / 2, d[2] / 2; E = Euler(r, 'YXZ').to_matrix(); R = random.Random(seed); v = []
    for sy in (-1, 1):
        k = taper if sy > 0 else 1
        for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            p = E @ V(sx * x * k, sy * y, sz * z * k) + V(*c)
            if wob: p += V(R.uniform(-wob, wob), R.uniform(-wob, wob), R.uniform(-wob, wob))
            v.append(p)
    return v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
def cbox(c, d, b=.05, r=(0, 0, 0), taper=1.):
    """a box with its upright edges cut: reads as solid and worn"""
    x, y, z = d[0] / 2, d[1] / 2, d[2] / 2; E = Euler(r, 'YXZ').to_matrix(); v = []
    ring = [(-x + b, -z), (x - b, -z), (x, -z + b), (x, z - b), (x - b, z), (-x + b, z), (-x, z - b), (-x, -z + b)]
    for sy, k in ((-1, 1), (1, taper)):
        for px, pz in ring: v.append(E @ V(px * k, sy * y, pz * k) + V(*c))
    n = 8; return v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
def lathe(prof, seg=8, c=(0, 0, 0), fn=None, sx=1, sz=1, rot=0, wob=0, seed=0, a0=0, a1=TAU):
    """prof [(radius, y)] from bottom to top; fn(angle, j) scales the radius"""
    R = random.Random(seed); v, f = [], []; n = len(prof); full = abs(a1 - a0 - TAU) < 1e-6; m = seg if full else seg + 1
    for j, (r, y) in enumerate(prof):
        for i in range(m):
            a = a0 + (a1 - a0) * i / seg + rot; k = fn(a, j) if fn else 1
            v.append(V(c[0] + sin(a) * r * k * sx + (R.uniform(-wob, wob) if r > .01 else 0), c[1] + y + (R.uniform(-wob, wob) * .6 if 0 < j < n - 1 else 0), c[2] + cos(a) * r * k * sz + (R.uniform(-wob, wob) if r > .01 else 0)))
    for j in range(n - 1):
        for i in range(seg): a, b = j * m + i, j * m + (i + 1) % m; f.append((a, b, b + m, a + m))
    if full:
        if prof[0][0] > .001: f.append(tuple(range(seg))[::-1])
        if prof[-1][0] > .001: f.append(tuple((n - 1) * m + i for i in range(seg)))
    return v, f
def tube(pts, rad, seg=6, flat=1., cap=True, up=None, twist=0):
    """a rod through points; rad one number, one per point, or (across, updown) pairs"""
    pts = [Vector(p) for p in pts]; n = len(pts); rad = rad if isinstance(rad, (list,)) else [rad] * n; v, f = [], []; last = None
    for k, p in enumerate(pts):
        d = (pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]).normalized(); u = Vector(up) if up else (V(0, 1, 0) if abs(d.y) < .92 else V(0, 0, 1))
        if last is not None and not up: u = last
        a = d.cross(u).normalized(); b = a.cross(d).normalized(); last = b
        ra, rb = rad[k] if isinstance(rad[k], tuple) else (rad[k], rad[k] * flat)
        for i in range(seg): t = TAU * i / seg + twist * k; v.append(p + a * cos(t) * ra + b * sin(t) * rb)
    for k in range(n - 1):
        for i in range(seg): a, b = k * seg + i, k * seg + (i + 1) % seg; f.append((a, a + seg, b + seg, b))
    if cap: f.append(tuple(range(seg))); f.append(tuple((n - 1) * seg + i for i in range(seg))[::-1])
    return v, f
def rod(a, b, r0, r1=None, seg=6): return tube([a, b], [r0, r0 if r1 is None else r1], seg)
def bez(p0, p1, p2, n=6): p0, p1, p2 = Vector(p0), Vector(p1), Vector(p2); return [p0 * (1 - t) ** 2 + p1 * 2 * t * (1 - t) + p2 * t * t for t in (i / (n - 1) for i in range(n))]
def crv(P, n):
    P = [Vector(p) for p in P]; m = len(P); out = []
    for s in range(n):
        u = s / (n - 1) * (m - 1); i = min(int(u), m - 2); t = u - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, m - 1)]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out
_ico = {}
def ico(sub):
    if sub not in _ico:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.verts.index_update(); _ico[sub] = ([v.co.copy() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
    return _ico[sub]
def blob(c, r, sub=2, wob=.12, seed=0, flat=None, f=1.6):
    """a lumpy ball; r one radius or three; flat: nothing lower than this share of its height"""
    r = r if isinstance(r, tuple) else (r, r, r); v0, f0 = ico(sub); v = []; o = V(seed * 7.31, seed * 3.17, seed * 5.7)
    for p in v0:
        k = 1 + mnoise.noise(p * f + o) * wob * 2; q = p * k
        if flat is not None and q.y < flat: q.y = flat + (q.y - flat) * .15
        v.append(V(c[0] + q.x * r[0], c[1] + q.y * r[1], c[2] + q.z * r[2]))
    return v, f0
def rock(c, r, seed=0, sub=2, cut=6):
    """a boulder: a ball with flat faces knocked off it"""
    r = r if isinstance(r, tuple) else (r, r, r); R = random.Random(seed); v0, f0 = ico(sub); pl = []
    for _ in range(cut):
        d = V(R.uniform(-1, 1), R.uniform(-.5, 1), R.uniform(-1, 1)).normalized(); pl.append((d, R.uniform(.55, .85)))
    v = []
    for p in v0:
        q = p.copy()
        for d, k in pl:
            h = q.dot(d)
            if h > k: q -= d * (h - k)
        q *= 1 + mnoise.noise(p * 2.1 + V(seed, 0, 0)) * .12; v.append(V(c[0] + q.x * r[0], c[1] + q.y * r[1], c[2] + q.z * r[2]))
    return v, f0
def strip(pts, w, up=(0, 1, 0), fold=0, taper=True):
    """a leaf or ribbon along points (one-sided: add it with two=True); fold lifts its edges into a V"""
    pts = [Vector(p) for p in pts]; n = len(pts); v, f = [], []; m = 3 if fold else 2
    for k, p in enumerate(pts):
        d = (pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]).normalized(); a = d.cross(Vector(up)); a = a.normalized() if a.length > 1e-5 else V(1, 0, 0); t = k / (n - 1); ww = (w[k] if isinstance(w, list) else w * ((sin(pi * (.18 + .82 * t)) if taper else 1)))
        if fold: v += [p - a * ww + V(0, fold * ww, 0), p, p + a * ww + V(0, fold * ww, 0)]
        else: v += [p - a * ww, p + a * ww]
    for k in range(n - 1):
        for i in range(m - 1): a = k * m + i; f.append((a, a + 1, a + m + 1, a + m))
    return v, f
def slab(poly, t):
    """a flat shape (points in the x-y plane) t thick along z, centred"""
    n = len(poly); v = [V(x, y, -t / 2) for x, y in poly] + [V(x, y, t / 2) for x, y in poly]
    return v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
def disc(c, r, seg=8, h=.03): return lathe([(r, 0), (r * .96, h)], seg, c)

# ---------- finishing: clean, soft shadows, file ----------
def finish(p, rays=28, reach=2.2):
    """turn a part into a clean triangle mesh with one shade per face, baked from how open the sky is above it"""
    me = bpy.data.meshes.new(p.name); me.from_pydata(p.V, [], p.F)
    bm = bmesh.new(); bm.from_mesh(me); lay = bm.faces.layers.int.new('pal'); bm.faces.ensure_lookup_table()
    for f, m in zip(bm.faces, p.M): f[lay] = PIDX[m]
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-7], context='FACES_ONLY')
    bm.faces.ensure_lookup_table(); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    vs = [v.co.copy() for v in bm.verts]; fs = [tuple(v.index for v in f.verts) for f in bm.faces]; tree = BVHTree.FromPolygons(vs, fs)
    size = max((max(v[i] for v in vs) - min(v[i] for v in vs)) for i in range(3)); reach = min(reach, max(.25, size * .45)); y0 = min(v.y for v in vs)
    dirs = []
    for i in range(rays):
        z = 1 - (i + .5) / rays; a = i * 2.39996; r = math.sqrt(1 - z * z); dirs.append(V(r * cos(a), r * sin(a), z))
    shade = []
    for f in bm.faces:
        n = f.normal; c = f.calc_center_median() + n * .012; q = n.to_track_quat('Z', 'Y'); s = w = 0
        for d in dirs:
            dd = q @ d; k = d.z; w += k; hit = tree.ray_cast(c, dd, reach)
            if hit[0] is not None: s += k * (1 - hit[3] / reach) ** .6 * .95
            elif dd.y < -.05 and p.meta.get('ground', True) and (c.y - max(0, y0)) / -dd.y < reach: s += k * .45 * (1 - (c.y - max(0, y0)) / -dd.y / reach)
        shade.append(max(.42, 1 - s / w * .75))
    # leave unused vertices out
    pal = [f[lay] for f in bm.faces]; bm.free(); bpy.data.meshes.remove(me)
    if not p.pts.get('_keep'): pass
    v, inv = np.unique(np.round(np.array([tuple(x) for x in vs]), 4), axis=0, return_inverse=True); inv = inv.reshape(-1); fs = inv[np.array(fs)]
    p.v, p.f, p.pal, p.sh = v, fs, np.array(pal, np.uint8), np.array(np.clip(np.array(shade) * 255, 0, 255), np.uint8); return p
def write(parts, path):
    """models/biomes.bin.gz: a JSON header (length first), then per part: vertices as 16-bit steps of its box, faces, palette numbers, shades"""
    head = {'pal': [[k, c, kd] for k, (c, kd) in PAL.items()], 'parts': []}; body = b''
    for p in parts:
        lo, hi = p.v.min(0), p.v.max(0); sp = np.maximum(hi - lo, 1e-6); q = np.round((p.v - lo) / sp * 65535).astype('<u2')
        o = np.lexsort((p.f[:, 0], p.pal)); F = p.f[o].astype('<u2')
        head['parts'].append({'n': p.name, 'g': p.group, 'v': len(q), 'f': len(F), 'lo': [round(float(x), 4) for x in lo], 'sp': [round(float(x), 5) for x in sp], 'm': {k: v for k, v in p.meta.items() if k != 'ground'}, 'p': p.pts})
        body += q.T.tobytes() + F.T.tobytes() + p.pal[o].tobytes() + p.sh[o].tobytes()
        if (len(q.T.tobytes() + F.T.tobytes()) + 2 * len(F)) % 2: body += b'\0'
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4)
    raw = struct.pack('<I', len(h)) + h + body; open(path, 'wb').write(gzip.compress(raw, 9, mtime=0)); return len(raw)
def to_scene(parts):
    """lay every model out in Blender, one collection per group, coloured by material"""
    mats = {}
    for k, (c, kd) in PAL.items():
        m = bpy.data.materials.new(k); rgb = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; lin = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in rgb]; m.diffuse_color = (*lin, 1); m.use_nodes = True
        b = m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = .9
        if kd == 'glow': b.inputs['Emission Color'].default_value = (*lin, 1); b.inputs['Emission Strength'].default_value = 3
        mats[k] = m
    names = list(PAL); rows = {}; sc = bpy.context.scene
    for p in parts: rows.setdefault(p.group, []).append(p)
    y = 0
    for g, L in rows.items():
        c = bpy.data.collections.new(g); sc.collection.children.link(c); x = 0; deep = 0
        for p in L:
            me = bpy.data.meshes.new(p.name); me.from_pydata([(a, -b_, h) for a, h, b_ in p.v], [], p.f.tolist()); used = sorted(set(p.pal.tolist())); ix = {u: i for i, u in enumerate(used)}
            for u in used: me.materials.append(mats[names[u]])
            me.polygons.foreach_set('material_index', [ix[u] for u in p.pal.tolist()]); ca = me.color_attributes.new('shade', 'BYTE_COLOR', 'CORNER'); ca.data.foreach_set('color', np.repeat(np.stack([p.sh / 255.] * 3 + [np.ones(len(p.sh))], 1), 3, 0).ravel())
            o = bpy.data.objects.new(p.name, me); c.objects.link(o); w = float(p.v[:, 0].max() - p.v[:, 0].min()); o.location = (x - float(p.v[:, 0].min()), y, 0); x += w + 1.2; deep = max(deep, float(p.v[:, 2].max() - p.v[:, 2].min()))
        y -= deep + 6
