# Hallowed Ward: the horses (pony, courser, draft horse), modelled for the game.
# Run inside art/horse.blend (it needs the foe_lib.py and art_export.py texts):
#   exec(compile(open(bpy.path.abspath('//horse_build.py')).read(), 'horse_build.py', 'exec'))
# Then build_all() makes the objects, preview() renders art/previews/horse_*.png and
# export() writes art/horse_all.glb (shrink it into models/horse.glb with gltf-transform, as for foes.glb).
#
# Everything is authored in GAME coordinates (y up, z forward; emit() turns them into Blender's).
# Object names are <type>_<bone>__<part>. Types: <breed> (the horse), <breed>_tack (saddle, bridle,
# reins, bedroll), <breed>_star / _blaze / _snip (face markings), <breed>_sock (white socks).
# Bones, as the game builds them: body, neck (at the base of the neck), head (at the poll), tail, and one
# front leg (upF at the elbow, lowF at the knee) and one hind leg (upH at the stifle, lowH at the hock); the
# game hangs the leg on all four corners. Coat colours are markers the game repaints per horse:
# hslot_0 coat, hslot_1 mane and tail, hslot_2 lower legs, hslot_3 muzzle.
import bpy, math, json, random
from mathutils import Vector

NS = {}
exec(bpy.data.texts['foe_lib.py'].as_string(), NS)
TAU = 2 * math.pi
Part, ell, lathe, tube, cone, arcpts = NS['Part'], NS['ell'], NS['lathe'], NS['tube'], NS['cone'], NS['arcpts']
MT, mat = NS['MT'], NS['mat']

def mats():
    D = {'hslot_0': ('#7a4a2a', .85), 'hslot_1': ('#24170f', .9), 'hslot_2': ('#2b1d14', .85), 'hslot_3': ('#2a201a', .6),
         'cloth_hoof': ('#2b241f', .5), 'cloth_eye': ('#100d0c', .2), 'cloth_nose': ('#171210', .6), 'cloth_mark': ('#f1ede3', .8),
         'cloth_tack': ('#4a3324', .6), 'cloth_tack2': ('#6b4a30', .65), 'cloth_felt': ('#3a3631', .95),
         'cloth_roll': ('#8a6d4b', .95), 'cloth_roll2': ('#5b4632', .95),
         'metal_bit': ('#b6bac2', .3, 1.), 'metal_brass': ('#b08d45', .35, 1.)}
    for k, v in D.items():
        MT[k] = mat(k, v[0], v[1], v[2] if len(v) > 2 else 0.)

def coll(name, parent=None):
    sc = bpy.data.scenes.get('Hallowed Horses') or bpy.data.scenes.new('Hallowed Horses')
    root = bpy.data.collections.get('Horses') or bpy.data.collections.new('Horses')
    if root.name not in sc.collection.children: sc.collection.children.link(root)
    c = bpy.data.collections.get('H_' + name)
    if c:
        for o in list(c.objects): bpy.data.objects.remove(o)
    else:
        c = bpy.data.collections.new('H_' + name)
        (parent or root).children.link(c)
    NS['COLL'] = c
    return c

def compact(V, F):
    used = sorted({i for f in F for i in f}); m = {o: n for n, o in enumerate(used)}
    return [V[i] for i in used], [tuple(m[i] for i in f) for f in F]

def crs(ctrl, n):
    """Catmull-Rom through control tuples (all fields interpolated), n samples."""
    out = []; m = len(ctrl)
    for s in range(n):
        u = s / (n - 1) * (m - 1); i = min(int(u), m - 2); t = u - i
        p0, p1, p2, p3 = ctrl[max(i - 1, 0)], ctrl[i], ctrl[i + 1], ctrl[min(i + 2, m - 1)]
        out.append(tuple(.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
                         for a, b, c, d in zip(p0, p1, p2, p3)))
    return out

def wrap(th):
    return (th + math.pi) % TAU - math.pi

class Loft:
    """A smooth body swept through control sections (x, y, z, h, w): h is the half-depth in the y-z plane
    (th=0 is +a: the top of the body, the crest of the neck, the front of the face and of a leg), w the half-width."""
    def __init__(s, ctrl, n, segs):
        S = crs(ctrl, n); s.n, s.segs = n, segs; s.P, s.A, s.B, s.H, s.W = [], [], [], [], []
        for k, (x, y, z, h, w) in enumerate(S):
            p = Vector((x, y, z)); d = (Vector(S[min(k + 1, n - 1)][:3]) - Vector(S[max(k - 1, 0)][:3])).normalized()
            a = d.cross(Vector((1, 0, 0)))
            if a.length < 1e-6: a = Vector((0, 1, 0))
            a.normalize(); b = a.cross(d).normalized()
            s.P.append(p); s.A.append(a); s.B.append(b); s.H.append(max(h, .004)); s.W.append(max(w, .004))
    def pt(s, k, th, add=0.):
        k0 = max(0, min(s.n - 2, int(k))); t = min(1., max(0., k - k0)); k1 = k0 + 1
        L = lambda A: A[k0] * (1 - t) + A[k1] * t
        return L(s.P) + L(s.A).normalized() * math.cos(th) * (L(s.H) + add) + L(s.B).normalized() * math.sin(th) * (L(s.W) + add)
    def k_at(s, z=None, y=None):
        best, bk = 1e9, 0
        for k, p in enumerate(s.P):
            dd = abs(p.z - z) if z is not None else abs(p.y - y)
            if dd < best: best, bk = dd, k
        return bk
    def mesh(s, add=0., keep=None, caps=True):
        V, F = [], []; n, sg = s.n, s.segs
        for k in range(n):
            for i in range(sg):
                th = TAU * i / sg
                V.append(tuple(s.P[k] + s.A[k] * math.cos(th) * (s.H[k] + add) + s.B[k] * math.sin(th) * (s.W[k] + add)))
        for k in range(n - 1):
            for i in range(sg):
                if keep and not keep(k + .5, wrap(TAU * (i + .5) / sg), (s.P[k] + s.P[k + 1]) / 2): continue
                a_, b_, c_, d_ = k * sg + i, k * sg + (i + 1) % sg, (k + 1) * sg + (i + 1) % sg, (k + 1) * sg + i
                F.append((a_, d_, c_, b_))
        if caps and not keep:
            V.append(tuple(s.P[0])); c0 = len(V) - 1
            for i in range(sg): F.append((c0, i, (i + 1) % sg))
            V.append(tuple(s.P[-1])); c1 = len(V) - 1; base = (n - 1) * sg
            for i in range(sg): F.append((c1, base + (i + 1) % sg, base + i))
        return compact(V, F)

def V3(*a): return Vector(a)

# ---------------------------------------------------------------- the breeds
# body: rump -> chest (z, y, h, w); neck: base -> poll (y, z, h, w); head: poll -> nose (y, z, h, w);
# tail: (y, z, r) dock then hair; legs: hip/elbow (x, y, z), upper length, hock offset; zs: the saddle's centre
BREEDS = {
 'courser': dict(
   zs=.2,
   body=[(-.90, 1.28, .03, .03), (-.86, 1.285, .11, .11), (-.78, 1.29, .19, .2), (-.66, 1.28, .245, .25), (-.5, 1.26, .27, .27),
         (-.3, 1.225, .295, .275), (-.08, 1.205, .315, .28), (.15, 1.195, .325, .282), (.38, 1.205, .325, .27), (.56, 1.22, .315, .25),
         (.70, 1.215, .285, .225), (.80, 1.21, .23, .18), (.87, 1.215, .14, .12), (.90, 1.22, .04, .04)],
   withers=(1.5, .55, .07, .075, .2),
   legF=dict(x=.145, y=1.02, z=.5, up=.52, r=1.18), legH=dict(x=.15, y=1.06, z=-.5, up=.46, kz=-.12, r=1.18),
   neck=[(1.2, .58, .25, .2), (1.38, .7, .245, .17), (1.56, .82, .2, .14), (1.73, .93, .155, .115), (1.88, 1.02, .12, .095),
         (1.98, 1.08, .095, .085), (2.02, 1.1, .06, .07)],
   neckPiv=(1.36, .64), headPiv=(1.98, 1.09),
   head=[(2.04, 1.03, .05, .06), (2.02, 1.08, .1, .085), (1.95, 1.14, .125, .095), (1.85, 1.21, .115, .09), (1.74, 1.29, .095, .078),
         (1.63, 1.36, .08, .07), (1.55, 1.42, .072, .066), (1.5, 1.455, .06, .058), (1.48, 1.47, .025, .025)],
   tailPiv=(1.44, -.86),
   dock=[(1.46, -.84, .06), (1.4, -.93, .055), (1.3, -.99, .045)],
   hair=[(1.38, -.93, .05), (1.25, -1.0, .075), (1.05, -1.05, .09), (.85, -1.07, .085), (.65, -1.06, .065), (.5, -1.04, .03), (.44, -1.03, .006)],
   ear=.13, mane=dict(n=11, L=.16, r=.058, both=.15, ridge=.05), forelock=.11, hoof=(.05, .062), feather=False, cannon=1.),
 'pony': dict(
   zs=.14,
   body=[(-.74, 1.02, .03, .03), (-.7, 1.025, .1, .11), (-.63, 1.03, .18, .2), (-.52, 1.02, .24, .26), (-.38, 1.0, .275, .285),
         (-.18, .975, .305, .3), (.02, .965, .315, .305), (.22, .97, .31, .295), (.40, .98, .295, .27), (.53, .99, .27, .24),
         (.63, .99, .22, .19), (.70, .995, .13, .12), (.73, 1.0, .04, .04)],
   withers=(1.24, .44, .06, .07, .16),
   legF=dict(x=.14, y=.76, z=.42, up=.39, r=1.25), legH=dict(x=.15, y=.8, z=-.42, up=.34, kz=-.09, r=1.25),
   neck=[(.98, .48, .25, .21), (1.14, .58, .24, .19), (1.3, .68, .2, .16), (1.44, .76, .16, .13), (1.55, .82, .12, .1), (1.61, .85, .07, .08)],
   neckPiv=(1.13, .53), headPiv=(1.58, .84),
   head=[(1.63, 0.79, 0.057, 0.0684), (1.62, 0.84, 0.114, 0.1026), (1.56, 0.9, 0.1368, 0.114), (1.47, 0.96, 0.1197, 0.1049), (1.38, 1.02, 0.0969, 0.0889), (1.3, 1.07, 0.0821, 0.0798), (1.255, 1.1, 0.0661, 0.0684), (1.24, 1.11, 0.0285, 0.0285)],
   tailPiv=(1.16, -.72),
   dock=[(1.18, -.7, .055), (1.12, -.78, .05), (1.04, -.82, .04)],
   hair=[(1.1, -.78, .055), (.95, -.85, .09), (.7, -.89, .105), (.45, -.9, .095), (.25, -.88, .06), (.15, -.87, .008)],
   ear=.095, mane=dict(n=14, L=.3, r=.072, both=.5, ridge=.07), forelock=.2, hoof=(.046, .056), feather=False, cannon=1.12),
 'draft': dict(
   zs=.22,
   body=[(-1.0, 1.42, .03, .03), (-.96, 1.425, .13, .14), (-.88, 1.43, .24, .27), (-.74, 1.42, .31, .34), (-.56, 1.4, .35, .37),
         (-.32, 1.36, .385, .375), (-.06, 1.34, .405, .38), (.2, 1.335, .41, .38), (.44, 1.345, .405, .37), (.64, 1.36, .39, .34),
         (.80, 1.36, .35, .3), (.92, 1.35, .28, .24), (1.0, 1.35, .17, .14), (1.04, 1.355, .05, .05)],
   withers=(1.72, .63, .08, .09, .22),
   legF=dict(x=.185, y=1.08, z=.62, up=.54, r=1.6), legH=dict(x=.195, y=1.12, z=-.6, up=.48, kz=-.13, r=1.6),
   neck=[(1.32, .72, .33, .25), (1.55, .86, .32, .22), (1.76, .99, .27, .18), (1.94, 1.09, .21, .15), (2.08, 1.17, .16, .12),
         (2.17, 1.21, .12, .105), (2.21, 1.23, .07, .08)],
   neckPiv=(1.52, .78), headPiv=(2.17, 1.22),
   head=[(2.23, 1.15, 0.066, 0.077), (2.21, 1.21, 0.132, 0.121), (2.13, 1.29, 0.165, 0.132), (2.01, 1.38, 0.1595, 0.1265), (1.88, 1.47, 0.1375, 0.11), (1.76, 1.54, 0.1155, 0.099), (1.67, 1.6, 0.1012, 0.0935), (1.61, 1.64, 0.0825, 0.0825), (1.59, 1.655, 0.033, 0.033)],
   tailPiv=(1.62, -1.02),
   dock=[(1.64, -1.0, .075), (1.56, -1.09, .07), (1.46, -1.14, .055)],
   hair=[(1.55, -1.08, .065), (1.4, -1.15, .09), (1.2, -1.2, .1), (1.0, -1.21, .09), (.82, -1.2, .06), (.72, -1.19, .008)],
   ear=.12, mane=dict(n=12, L=.21, r=.075, both=.3, ridge=.075), forelock=.14, hoof=(.075, .095), feather=True, cannon=1.3),
}
FET = .15  # fetlock height

def legs(B, P, rnd):
    """the front and hind leg on the horse's +x side: upper and lower parts, as separate bones"""
    out = {}
    for key in ('F', 'H'):
        L = B['leg' + key]; x, hy, z, up, r = L['x'], L['y'], L['z'], L['up'], L['r']; kz = L.get('kz', 0.); ky = hy - up; zk = z + kz
        c = B['cannon']
        if key == 'F':
            uc = [(x, hy + .17, z - .02, .1 * r, .07 * r), (x, hy, z, .095 * r, .07 * r), (x, hy - up * .3, z + .005, .085 * r, .066 * r),
                  (x, hy - up * .62, z, .062 * r, .053 * r), (x, ky + .045, z, .052 * r, .048 * r), (x, ky - .01, z + .004, .056 * r, .05 * r), (x, ky - .04, z + .002, .03 * r, .03 * r)]
        else:
            uc = [(x, hy + .2, z + .05, .15 * r, .085 * r), (x, hy, z, .125 * r, .09 * r), (x, hy - up * .3, z - .05, .1 * r, .075 * r),
                  (x, hy - up * .62, z + kz * .75, .07 * r, .056 * r), (x, ky + .04, zk, .056 * r, .05 * r), (x, ky - .01, zk - .005, .06 * r, .05 * r), (x, ky - .04, zk, .03 * r, .03 * r)]
        U = Loft(uc, 14, 12); p = Part(); p.add(U.mesh(), 'hslot_0')
        if key == 'H': p.add(ell((x, ky + .03, zk - .055), (.03 * r, .045 * r, .035 * r), 8, 6), 'hslot_0')  # the point of the hock
        out['up' + key] = p
        lc = [(x, ky + .05, zk, .05 * r, .046 * r), (x, ky - .02, zk, .052 * r, .048 * r), (x, ky - .1, zk, .038 * r * c, .033 * r * c),
              (x, (ky + FET) / 2, zk, .035 * r * c, .03 * r * c), (x, FET + .04, zk, .038 * r * c, .033 * r * c), (x, FET, zk + .006, .046 * r * c, .041 * r * c),
              (x, FET - .055, zk + .03, .038 * r * c, .036 * r * c), (x, .09, zk + .042, .046 * r * c, .046 * r * c), (x, .075, zk + .045, .03, .03)]
        Lo = Loft(lc, 16, 12); q = Part(); q.add(Lo.mesh(), 'hslot_2')
        h0, h1 = B['hoof']
        q.add(lathe([(h1, 0.), (h1 * .98, .012), (h0, .088), (h0 * .55, .092)], 14, None, 1., 1.06, (x, zk + .048), cap_bot=True, cap_top=True), 'cloth_hoof')
        if B['feather']:
            q.add(lathe([(.112, .022), (.118, .045), (.1, FET), (.078, FET + .09)], 16,
                        lambda th, y, t: 1 + .14 * math.sin(7 * th + 1.3) * (1 - t), 1., 1., (x, zk + .03), cap_top=False, cap_bot=False), 'hslot_2')
        out['low' + key] = q
        # a white sock over the lower leg (and over the feathers)
        sy = FET + (.16 if key == 'F' else .2)
        s = Part(); s.add(Lo.mesh(.007, keep=lambda k, th, pc: pc.y < sy), 'cloth_mark')
        if B['feather']:
            s.add(lathe([(.119, .022), (.125, .045), (.107, FET), (.085, FET + .1)], 16,
                        lambda th, y, t: 1 + .14 * math.sin(7 * th + 1.3) * (1 - t), 1., 1., (x, zk + .03), cap_top=False, cap_bot=False), 'cloth_mark')
        out['sock' + key] = s
        L['ky'], L['zk'] = ky, zk
    return out

def build(name, B):
    rnd = random.Random(name)
    zoff = B['zs']
    body = Loft([(0., y, z, h, w) for (z, y, h, w) in B['body']], 30, 20)
    neck = Loft([(0., y, z, h, w) for (y, z, h, w) in B['neck']], 14, 16)
    head = Loft([(0., y, z, h, w) for (y, z, h, w) in B['head']], 20, 24)
    out = {}
    # --- body: the barrel, withers, chest, shoulders and haunches
    p = Part(); p.add(body.mesh(), 'hslot_0')
    wy, wz, wh, ww, wl = B['withers']; p.add(ell((0, wy, wz), (ww, wh, wl), 12, 8), 'hslot_0')
    zf = B['body'][-3][0]; zr = B['body'][2][0]; yc = B['body'][len(B['body']) // 2][1]; R = B['body'][len(B['body']) // 2][2]
    W = max(w for (_, _, _, w) in B['body'])
    out['body__body'] = p
    # --- neck and mane
    p = Part(); p.add(neck.mesh(), 'hslot_0')
    M = B['mane']; n = neck.n
    ridge = Loft([(0., *(neck.pt(k, 0, -.01))[1:], M['ridge'], M['ridge'] * .75) for k in range(1, n)], 16, 8)
    p.add(ridge.mesh(), 'hslot_1')
    for j in range(M['n']):
        k = 1 + (n - 2.2) * j / (M['n'] - 1)
        side = -1 if rnd.random() < M['both'] else 1; L = M['L'] * rnd.uniform(.8, 1.15)
        root = neck.pt(k, side * .25, -.01); kk = int(k)
        a, b = neck.A[kk], neck.B[kk] * side
        mid = root + b * L * .35 + V3(0, -1, 0) * L * .2 + a * .03
        end = root + b * L * .55 + V3(0, -1, 0) * L * .75 + a * .01
        p.add(tube([tuple(root), tuple(mid), tuple(end)], [M['r'] * rnd.uniform(.85, 1.1), M['r'] * .7, .004], 7), 'hslot_1')
    out['neck__neck'] = p
    # --- head: skull, jowls, muzzle, ears, eyes, nostrils, forelock
    p = Part(); p.add(head.mesh(), 'hslot_0'); hn = head.n - 1
    p.add(head.mesh(.004, keep=lambda k, th, pc: k > hn - 3.2), 'hslot_3')
    for sx in (-1, 1):
        j = head.pt(hn * .22, sx * 2.0, -.03); p.add(ell(tuple(j), (head.W[int(hn * .22)] * .55, head.H[int(hn * .22)] * .75, head.H[int(hn * .22)] * .7), 10, 8), 'hslot_0')
        e = head.pt(hn * .3, sx * 1.02, -.004); p.add(ell(tuple(e), (.024, .024, .024), 10, 8), 'cloth_eye')
        brow = head.pt(hn * .27, sx * .9, .0); p.add(ell(tuple(brow), (.022, .014, .03), 8, 6), 'hslot_0')
        nn = head.pt(hn - 1.4, sx * .62, -.004); p.add(ell(tuple(nn), (.016, .02, .016), 8, 6), 'cloth_nose')
        eb = head.pt(.6, sx * .62, -.01); a = head.A[1]; bb = head.B[1] * sx
        tip = eb + a * B['ear'] + bb * B['ear'] * .3 + V3(0, 0, -1) * B['ear'] * .25
        p.add(tube([tuple(eb), tuple(eb + (tip - eb) * .45 + bb * .008), tuple(tip)], [(.034, .024), (.03, .02), (.003, .003)], 6), 'hslot_0')
        p.add(tube([tuple(eb + (tip - eb) * .15 + V3(0, 0, .012)), tuple(eb + (tip - eb) * .72 + V3(0, 0, .008))], [(.018, .007), (.004, .003)], 5, cap=True), 'cloth_nose')
    fl = B['forelock']
    pts = [head.pt(k, 0, .018) for k in (0.3, 1.2, 1.2 + fl * 12, 1.2 + fl * 22)]
    p.add(tube([tuple(x) for x in pts], [.04, .045, .035, .005], 7), 'hslot_1')
    out['head__head'] = p
    # --- tail
    p = Part()
    dock = Loft([(0., y, z, r, r * .9) for (y, z, r) in B['dock']], 6, 10); p.add(dock.mesh(), 'hslot_0')
    hair = Loft([(0., y, z, r, r * .82) for (y, z, r) in B['hair']], 16, 12); p.add(hair.mesh(), 'hslot_1')
    out['tail__tail'] = p
    # --- legs
    L = legs(B, p, rnd)
    for k in ('upF', 'lowF', 'upH', 'lowH'): out[k + '__leg'] = L[k]
    # --- markings (their own types: the game adds those a horse has)
    mk = {}
    mk['star'] = Part().add(head.mesh(.006, keep=lambda k, th, pc: abs(k - hn * .27) < 2.2 and abs(th) < .5 * (1 - abs(k - hn * .27) / 2.3)), 'cloth_mark')
    mk['blaze'] = Part().add(head.mesh(.007, keep=lambda k, th, pc: hn * .2 < k < hn * .97 and abs(th) < .16 + .14 * (k / hn)), 'cloth_mark')
    mk['sockF'], mk['sockH'] = L['sockF'], L['sockH']
    mk['snip'] = Part().add(head.mesh(.008, keep=lambda k, th, pc: hn * .78 < k < hn * .95 and abs(th) < .42), 'cloth_mark')
    # --- tack: saddle on a felt pad with a girth and stirrups, bridle and bit, reins, a bedroll behind the cantle
    t_body, t_head, t_neck = Part(), Part(), Part()
    zs = B['zs']; ks = body.k_at(z=zs); bt = body.pt(ks, 0).y; ws = body.W[ks]
    t_body.add(body.mesh(.014, keep=lambda k, th, pc: abs(pc.z - zs) < .3 and abs(th) < 1.05), 'cloth_felt')
    t_body.add(body.mesh(.03, keep=lambda k, th, pc: abs(pc.z - (zs + .02)) < .17 and .9 < abs(th) < 1.62), 'cloth_tack')
    kg = body.k_at(z=zs + .06)
    t_body.add(body.mesh(.02, keep=lambda k, th, pc: abs(k - (kg + .5)) < .6 and abs(th) > 1.4), 'cloth_tack')
    sb = lambda z: body.pt(body.k_at(z=z), 0).y
    seat = Loft([(0., sb(zs - .23) + .085, zs - .23, .025, .1), (0., sb(zs - .2) + .07, zs - .2, .045, .175), (0., bt + .03, zs - .1, .038, .19),
                 (0., bt + .03, zs + .05, .038, .185), (0., sb(zs + .15) + .055, zs + .15, .045, .15), (0., sb(zs + .21) + .075, zs + .21, .028, .075)], 14, 16)
    t_body.add(seat.mesh(), 'cloth_tack2')
    t_body.add(seat.mesh(.006, keep=lambda k, th, pc: abs(abs(th) - 1.35) < .2), 'cloth_tack')
    for sx in (-1, 1):
        x0 = sx * (ws + .045)
        t_body.add(tube([(sx * (ws + .03), bt - .05, zs + .02), (x0, bt - .3, zs + .025), (x0, bt - .47, zs + .03)], [(.012, .028)] * 3, 6), 'cloth_tack')
        st = arcpts((x0, bt - .52, zs + .03), .05, 0, TAU, 14, 'xy')
        t_body.add(tube(st, [.008] * len(st), 6, cap=False), 'metal_bit')
        t_body.add(tube([(x0 - .045, bt - .565, zs + .03), (x0 + .045, bt - .565, zs + .03)], [(.008, .03)] * 2, 6), 'metal_bit')
    zb = zs - .33; yb = sb(zb) + .075; rr = {'pony': .06, 'courser': .065, 'draft': .08}[name]; hw = ws * .82
    t_body.add(tube([(-hw, yb, zb), (hw, yb, zb)], [rr, rr], 14), 'cloth_roll')
    for sx in (-1, 1):
        t_body.add(ell((sx * hw, yb, zb), (.006, rr * .85, rr * .85), 10, 6), 'cloth_roll2')
        ring = arcpts((sx * hw * .55, yb, zb), rr + .006, 0, TAU, 14, 'zy')
        t_body.add(tube(ring, [(.006, .018)] * len(ring), 5, cap=False), 'cloth_tack')
    kn = hn * .66; kc = 1.5
    t_head.add(head.mesh(.013, keep=lambda k, th, pc: abs(k - kn) < .55), 'cloth_tack')
    t_head.add(head.mesh(.012, keep=lambda k, th, pc: abs(k - kc) < .55), 'cloth_tack')
    t_head.add(head.mesh(.014, keep=lambda k, th, pc: abs(k - 2.6) < .45 and abs(th) < 1.3), 'cloth_tack')
    t_head.add(head.mesh(.011, keep=lambda k, th, pc: kc < k < kn and abs(abs(th) - math.pi / 2) < .14), 'cloth_tack')
    bits = []
    for sx in (-1, 1):
        c = head.pt(hn * .8, sx * (math.pi / 2 + .45), .006); bits.append(c)
        ring = arcpts(tuple(c), .028, 0, TAU, 14, 'zy'); t_head.add(tube(ring, [.006] * len(ring), 5, cap=False), 'metal_bit')
        t_head.add(ell(tuple(head.pt(kn, sx * math.pi / 2, .018)), (.012, .02, .02), 6, 6), 'metal_brass')
    t_head.add(tube([tuple(bits[0]), tuple(bits[1])], [.006, .006], 6), 'metal_bit')
    pom = V3(0, sb(zs + .2) + .1, zs + .2)
    for sx, c in zip((-1, 1), bits):
        rp = [c] + [neck.pt(k, sx * 1.15, .02) for k in (neck.n - 2, neck.n * .62, neck.n * .3)] + [pom + V3(sx * .045, .01, -.01)]
        t_neck.add(tube([tuple(x) for x in rp], [.009] * len(rp), 6), 'cloth_tack')
    tack = {'body__saddle': t_body, 'head__bridle': t_head, 'neck__reins': t_neck}
    # --- dims for the game (after moving the saddle to z=0)
    LF, LH = B['legF'], B['legH']
    dims = dict(F=[LF['x'], LF['y'], LF['z'] - zoff, LF['up'], 0.], H=[LH['x'], LH['y'], LH['z'] - zoff, LH['up'], LH['kz']],
                neck=[B['neckPiv'][0], B['neckPiv'][1] - zoff], head=[B['headPiv'][0], B['headPiv'][1] - zoff],
                tail=[B['tailPiv'][0], B['tailPiv'][1] - zoff], back=round(bt, 3), seat=round(bt + .04, 3),
                nose=[round(head.P[-1].y, 3), round(head.P[-1].z - zoff, 3)])
    return out, tack, mk, dims, zoff

def emit_part(name, part, zoff):
    part.V = [(x, y, z - zoff) for (x, y, z) in part.V]
    return NS['emit'](name, part)

DIMS = {}
def build_all():
    mats()
    for name, B in BREEDS.items():
        out, tack, mk, dims, zoff = build(name, B)
        c = coll(name)
        for k, part in out.items():
            if not k.startswith(('up', 'low')): emit_part(f'{name}_{k}', part, zoff)
        coll(name + '_legs', c)
        for k, part in out.items():
            if k.startswith(('up', 'low')): emit_part(f'{name}_{k}', part, zoff)
        coll(name + '_tack')
        for k, part in tack.items(): emit_part(f'{name}_tack_{k}', part, zoff)
        for m in ('star', 'blaze', 'snip'):
            coll(f'{name}_{m}'); emit_part(f'{name}_{m}_head__m', mk[m], zoff)
        coll(name + '_sock')
        emit_part(f'{name}_sock_lowF__m', mk['sockF'], zoff); emit_part(f'{name}_sock_lowH__m', mk['sockH'], zoff)
        DIMS[name] = dims
    return DIMS

def preview(path_prefix='//previews/horse_'):
    """three horses side by side (tack and markings on some), front three-quarter and side views"""
    sc = bpy.data.scenes.get('Horse Preview') or bpy.data.scenes.new('Horse Preview')
    for o in list(sc.objects): bpy.data.objects.remove(o)
    def inst(cn, loc, rotz=0., sx=1.):
        e = bpy.data.objects.new('i_' + cn, None); e.instance_type = 'COLLECTION'; e.instance_collection = bpy.data.collections['H_' + cn]
        e.location = loc; e.rotation_euler = (0, 0, rotz); e.scale = (sx, 1, 1); sc.collection.objects.link(e); return e
    looks = {'pony': ['star', 'sock'], 'courser': ['tack', 'blaze', 'sock'], 'draft': ['snip', 'sock', 'tack']}
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (.7, .2, .9); sc.collection.objects.link(sun)
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'
    sc.display.shading.show_shadows = True; sc.display.shading.show_cavity = True
    sc.render.resolution_x, sc.render.resolution_y = 1400, 640; sc.render.image_settings.file_format = 'PNG'
    sc.world = sc.world or bpy.data.worlds.new('pw'); sc.render.film_transparent = False
    out = []
    for view in ('front', 'side'):
        for o in list(sc.objects):
            if o.name.startswith('i_'): bpy.data.objects.remove(o)
        for i, b in enumerate(('pony', 'courser', 'draft')):
            off = (i - 1) * (2.9 if view == 'front' else 3.4)
            rz = 0. if view == 'front' else math.pi / 2
            inst(b, (off, 0, 0), rz); inst(b + '_legs', (off, 0, 0), rz, -1.)
            for lk in looks[b]:
                inst(b + '_' + lk, (off, 0, 0), rz)
                if lk == 'sock': inst(b + '_sock', (off, 0, 0), rz, -1.)
        if view == 'front':
            cam.location = (5.2, -8.4, 2.7); cam.rotation_euler = (math.radians(78), 0, math.radians(32)); cam.data.lens = 40
        else:
            cam.location = (0, -10.5, 1.3); cam.rotation_euler = (math.radians(88), 0, 0); cam.data.lens = 40
        win = bpy.context.window; prev = win.scene; win.scene = sc
        sc.render.filepath = bpy.path.abspath(path_prefix + view + '.png'); bpy.ops.render.render(write_still=True)
        win.scene = prev; out.append(sc.render.filepath)
    return out

def export(path='//horse_all.glb'):
    NSX = {}
    exec(bpy.data.texts['art_export.py'].as_string(), NSX)
    objs = [o for c in bpy.data.collections if c.name.startswith('H_') for o in c.objects if o.type == 'MESH']
    return NSX['export_all'](bpy.path.abspath(path), [(None, objs)])
