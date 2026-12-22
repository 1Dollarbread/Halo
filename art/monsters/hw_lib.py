"""hw_lib: the sculpting kit behind Hallowed Ward's enemies. Runs inside Blender (5.x), numpy only.

A creature is a skeleton plus parts. Soft parts (skin, fur, cloth bodies) are sculpted as blended shapes, turned into
one smooth surface, and thinned to a low-poly mesh whose normals come from the sculpt itself, so few triangles still
shade cleanly. Hard parts (masks, helmets, horns, claws) are built directly with crisp edges. Every vertex is bound to
the skeleton, and soft shadows are baked into the vertex colours.

Everything is written in GAME coordinates (x = the creature's left, y up, z forward), relative to the bone it belongs to,
as if the arms hung straight down; the kit places it in the modelling pose (arms and legs spread).
"""
import bpy, bmesh, math, json, struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
TAU = 2*math.pi
F32 = np.float32

# ---------------------------------------------------------------- colour
def lin(h):
    if not isinstance(h, str): return np.array(h, float)
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def srgb(c):
    c = np.clip(c, 0, 1); return np.where(c <= .0031308, c*12.92, 1.055*c**(1/2.4)-.055)
def mix(a, b, t): return np.asarray(a)*(1-t)+np.asarray(b)*t
def ss(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

# ---------------------------------------------------------------- transforms
def T(x=0, y=0, z=0): m = np.eye(4); m[:3, 3] = (x, y, z); return m
def S(x, y=None, z=None): return np.diag([x, x if y is None else y, x if z is None else z, 1.])
def R(rx=0, ry=0, rz=0):
    """same order as three.js Euler XYZ: the matrix is Rx * Ry * Rz"""
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0, 0], [0, cx, -sx, 0], [0, sx, cx, 0], [0, 0, 0, 1.]]); Y = np.array([[cy, 0, sy, 0], [0, 1, 0, 0], [-sy, 0, cy, 0], [0, 0, 0, 1.]])
    Z = np.array([[cz, -sz, 0, 0], [sz, cz, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]]); return X@Y@Z
def ap(m, V): V = np.asarray(V, float); return V@m[:3, :3].T+m[:3, 3]
MX = np.diag([-1., 1, 1, 1])
def unit(v): v = np.asarray(v, float); return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# ---------------------------------------------------------------- distance shapes: f(points) -> distance, and a bounding box
def d_rc(P, a, b, ra, rb, sq=None):
    ab = b-a; L2 = float(ab@ab) or 1e-9; h = np.clip(((P-a)@ab)/L2, 0, 1)
    q = P-a-h[:, None]*ab
    if sq is not None:  # squash the section along an axis (unit vector, factor)
        ax, k = sq; q = q+np.outer(q@ax, ax)*(1/k-1); return (np.linalg.norm(q, axis=1)-(ra+(rb-ra)*h))*min(1, k)
    return np.linalg.norm(q, axis=1)-(ra+(rb-ra)*h)
def d_el(P, r):
    k0 = np.linalg.norm(P/r, axis=1); k1 = np.linalg.norm(P/(r*r), axis=1); return np.where(k1 > 1e-9, k0*(k0-1)/np.maximum(k1, 1e-9), -min(r))
def d_box(P, h, r):
    q = np.abs(P)-(h-r); return np.linalg.norm(np.maximum(q, 0), axis=1)+np.minimum(q.max(1), 0)-r
def d_tor(P, R_, r):  # ring around y
    q = np.hypot(P[:, 0], P[:, 2])-R_; return np.hypot(q, P[:, 1])-r

class Prim:
    __slots__ = ('kind', 'a', 'inv', 'sc', 'bone', 'col', 'k', 'op', 'lo', 'hi')

class Sculpt:
    def __init__(s, model, vox=.012, k=.03, ws=.03, cs=.012): s.m = model; s.p = []; s.vox = vox; s.k = k; s.ws = ws; s.cs = cs; s.col = lin('#888888'); s.paints = []
    def _add(s, kind, a, bone, m, col, k, op, lo, hi):
        """bone may end in * for a mirrored pair, or in ~ for a pair on one bone"""
        sides = [('L', 1), ('R', -1)] if '*' in bone else [(None, 1), (None, -1)] if '~' in bone else [(None, 1)]; bone = bone.replace('~', '')
        for sd, sg in sides:
            p = Prim(); p.kind = kind; p.a = a; p.bone = bone.replace('*', sd) if sd else bone
            W = s.m.bind[p.bone]@((MX@m@MX) if sg < 0 else m)
            if sg < 0: W = W@MX  # mirrored shape: evaluate the left one through a flip
            p.inv = np.linalg.inv(W); p.sc = abs(np.linalg.det(W[:3, :3]))**(1/3)
            p.col = s.col if col is None else lin(col); p.k = s.k if k is None else k; p.op = op
            cs = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]); cw = ap(W, cs); p.lo = cw.min(0); p.hi = cw.max(0); s.p.append(p)
        return s
    def tube(s, bone, pts, rs, col=None, k=None, op=1, m=None, sq=None, jk=None):
        """a limb through points with a radius at each; sq=(axis,factor) flattens the section"""
        pts = [np.array(p, float) for p in pts]; rs = list(rs) if isinstance(rs, (list, tuple)) else [rs]*len(pts)
        if sq is not None: sq = (unit(sq[0]), sq[1])
        R_ = max(rs)*1.3; A = np.array(pts); return s._add('tube', (pts, rs, sq, jk if jk is not None else .5), bone, np.eye(4) if m is None else m, col, k, op, A.min(0)-R_, A.max(0)+R_)
    def ell(s, bone, c, r, col=None, k=None, op=1, rot=(0, 0, 0)):
        r = np.array(r, float); return s._add('ell', r, bone, T(*c)@R(*rot), col, k, op, -r, r)
    def box(s, bone, c, h, r=.01, col=None, k=None, op=1, rot=(0, 0, 0)):
        h = np.array(h, float); return s._add('box', (h, r), bone, T(*c)@R(*rot), col, k, op, -h, h)
    def tor(s, bone, c, R_, r, col=None, k=None, op=1, rot=(0, 0, 0), sc=(1, 1, 1)):
        return s._add('tor', (R_, r), bone, T(*c)@R(*rot)@S(*sc), col, k, op, np.array([-R_-r, -r, -R_-r]), np.array([R_+r, r, R_+r]))
    def cut(s, fn, *a, **k): return getattr(s, fn)(*a, op=-1, **k)
    def _d(s, p, P):
        q = ap(p.inv, P); a = p.a
        if p.kind == 'tube':
            pts, rs, sq, jk = a
            if len(pts) == 1: d = np.linalg.norm(q-pts[0], axis=1)-rs[0]
            else:
                d = None
                for i in range(len(pts)-1):
                    e = d_rc(q, pts[i], pts[i+1], rs[i], rs[i+1], sq); d = e if d is None else smin(d, e, jk*min(rs[i], rs[i+1])+1e-6)
        elif p.kind == 'ell': d = d_el(q, a)
        elif p.kind == 'box': d = d_box(q, *a)
        else: d = d_tor(q, *a)
        return d*p.sc
    def field(s, P):
        f = np.full(len(P), .5)
        for p in s.p: d = s._d(p, P); f = smin(f, d, p.k) if p.op > 0 else -smin(-f, d, p.k)
        return f
    def grad(s, P, e=.004):
        g = np.empty_like(P)
        for i in range(3): h = np.zeros(3); h[i] = e; g[:, i] = s.field(P+h)-s.field(P-h)
        return unit(g)
    def grid(s):
        v = s.vox; lo = np.min([p.lo for p in s.p if p.op > 0], 0)-3*v; hi = np.max([p.hi for p in s.p if p.op > 0], 0)+3*v
        X = max(abs(lo[0]), abs(hi[0])); nx = int(math.ceil(X/v)); lo[0] = -(nx+.5)*v  # symmetric about x=0
        n = [2*nx+2, int((hi[1]-lo[1])/v)+2, int((hi[2]-lo[2])/v)+2]; G = np.full(n, .5, F32); ax = [lo[i]+v*np.arange(n[i]) for i in range(3)]
        for p in s.p:
            pad = p.k+3*v; a = [max(0, int((p.lo[i]-pad-lo[i])/v)) for i in range(3)]; b = [min(n[i], int((p.hi[i]+pad-lo[i])/v)+2) for i in range(3)]
            if any(b[i] <= a[i] for i in range(3)): continue
            sl = tuple(slice(a[i], b[i]) for i in range(3)); g = np.stack(np.meshgrid(*[ax[i][a[i]:b[i]] for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
            d = s._d(p, g).reshape([b[i]-a[i] for i in range(3)]); f = G[sl]; G[sl] = smin(f, d, p.k) if p.op > 0 else -smin(-f, d, p.k)
        return G, lo
    def paint(s, fn): s.paints.append(fn); return s
    def mesh(s, tris, mat='cloth', keep=None):
        G, lo = s.grid(); V, Q = surface_nets(G, lo, s.vox); V, F_ = decimate(V, Q, tris)
        for _ in range(4):  # settle the thinned vertices back onto the sculpt
            d = s.field(V); V = V-np.clip(d, -s.vox, s.vox)[:, None]*s.grad(V)*.9
        N = s.grad(V); s.part = dict(V=V, N=N, F=F_, C=s.colour(V, N), mat=mat, W=s.weights(V)); s.m.parts.append(s.part); return s.part
    def _dists(s, V): L = [p for p in s.p if p.op > 0]; return L, np.stack([s._d(p, V) for p in L])
    def colour(s, V, N):
        L, D = s._dists(V); w = np.exp(-(D-D.min(0))/s.cs); w /= w.sum(0); C = w.T@np.array([p.col for p in L])
        for f in s.paints: C = f(V, N, C)
        return C
    def weights(s, V):
        L, D = s._dists(V); B = {}
        for p, d in zip(L, D): B[p.bone] = np.minimum(B[p.bone], d) if p.bone in B else d
        names = list(B); D = np.stack([B[b] for b in names]); w = np.exp(-(D-D.min(0))/s.ws); return top4(names, w.T)
    # push points outside the sculpt by at least `off`
    def drape(s, V, off=.012, it=6):
        V = np.array(V, float)
        for _ in range(it): d = s.field(V); V = V+np.maximum(off-d, 0)[:, None]*s.grad(V)
        return V
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k-np.abs(a-b), 0)/k; return np.minimum(a, b)-h*h*k*.25
def top4(names, w):
    idx = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, idx, 1); ww[ww < .04*ww[:, :1]] = 0; ww /= ww.sum(1, keepdims=True)
    return [[(names[i], float(x)) for i, x in zip(a, b) if x > 0] for a, b in zip(idx, ww)]

def surface_nets(G, lo, v):
    sg = G < 0; nx, ny, nz = G.shape; c = [sg[i:nx-1+i, j:ny-1+j, k:nz-1+k] for i in (0, 1) for j in (0, 1) for k in (0, 1)]; n = sum(x.astype(np.int8) for x in c); act = (n > 0) & (n < 8)
    I = np.argwhere(act); idx = np.full(act.shape, -1, np.int64); idx[act] = np.arange(len(I)); acc = np.zeros((len(I), 3)); cnt = np.zeros(len(I)); co = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    val = np.stack([G[I[:, 0]+i, I[:, 1]+j, I[:, 2]+k] for i, j, k in co], 1)
    for a in range(8):
        for b in range(a+1, 8):
            if sum(abs(co[a][q]-co[b][q]) for q in range(3)) != 1: continue
            x = (val[:, a] < 0) != (val[:, b] < 0); t = np.where(x, val[:, a]/np.where(x, val[:, a]-val[:, b], 1), 0)
            acc += np.where(x[:, None], np.array(co[a])+t[:, None]*(np.array(co[b])-np.array(co[a])), 0); cnt += x
    V = lo+v*(I+acc/cnt[:, None]); Q = []
    for ax in range(3):
        u, w = (ax+1) % 3, (ax+2) % 3; A = np.moveaxis(sg, ax, 0); e = np.argwhere(A[:-1] != A[1:])
        P = np.empty((len(e), 3), int); oth = [q for q in range(3) if q != ax]; P[:, ax] = e[:, 0]; P[:, oth[0]] = e[:, 1]; P[:, oth[1]] = e[:, 2]
        ok = (P[:, u] > 0) & (P[:, w] > 0) & (P[:, u] < G.shape[u]-1) & (P[:, w] < G.shape[w]-1); P = P[ok]; ins = sg[P[:, 0], P[:, 1], P[:, 2]]
        def at(du, dw): q = P.copy(); q[:, u] -= du; q[:, w] -= dw; return idx[q[:, 0], q[:, 1], q[:, 2]]
        q = np.stack([at(1, 1), at(0, 1), at(0, 0), at(1, 0)], 1); q[~ins] = q[~ins][:, ::-1]; Q.append(q)
    return V, np.concatenate(Q)

def decimate(V, F_, tris):
    me = bpy.data.meshes.new('_dec'); me.from_pydata(V.tolist(), [], F_.tolist()); me.update(); ob = bpy.data.objects.new('_dec', me); bpy.context.scene.collection.objects.link(ob)
    n = 2*len(F_); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, tris/n); md.use_collapse_triangulate = True; md.use_symmetry = True; md.symmetry_axis = 'X'
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2 = ev.to_mesh(); m2.calc_loop_triangles()
    v = np.empty(len(m2.vertices)*3); m2.vertices.foreach_get('co', v); f = np.empty(len(m2.loop_triangles)*3, int); m2.loop_triangles.foreach_get('vertices', f)
    ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return v.reshape(-1, 3), f.reshape(-1, 3)

# ---------------------------------------------------------------- direct geometry: (vertices, faces)
class Soft(tuple): pass  # shapes that shade as round however few sides they have
def join(*L):
    V = []; F_ = []; soft = all(isinstance(q, Soft) for q in L)
    for v, f in L: o = len(V); V += [tuple(p) for p in v]; F_ += [tuple(i+o for i in q) for q in f]
    return Soft((V, F_)) if soft else (V, F_)
def xf(m, VF):
    V, F_ = VF; V = ap(m, V); return V.tolist(), ([tuple(reversed(f)) for f in F_] if np.linalg.det(m[:3, :3]) < 0 else F_)
def mir(VF): return xf(MX, VF)
def lathe(prof, seg=14, sx=1, sz=1, a0=0, a1=TAU, cap0=False, cap1=False, fn=None):
    """prof [(r,y)] bottom to top, around y; th=pi/2 faces forward"""
    closed = abs(a1-a0-TAU) < 1e-6; n = seg if closed else seg+1; V = []; F_ = []
    for j, (r, y) in enumerate(prof):
        for i in range(n):
            th = a0+(a1-a0)*i/seg; rr, yy = (fn(th, r, y, j) if fn else (r, y)); V.append((rr*math.cos(th)*sx, yy, rr*math.sin(th)*sz))
    for j in range(len(prof)-1):
        for i in range(seg): i2 = (i+1) % n; F_.append((j*n+i, (j+1)*n+i, (j+1)*n+i2, j*n+i2))
    for cap, j, y in ((cap0, 0, prof[0][1]), (cap1, len(prof)-1, prof[-1][1])):
        if cap:
            V.append((0, y, 0)); c = len(V)-1
            for i in range(seg): i2 = (i+1) % n; F_.append((c, j*n+i, j*n+i2) if j == 0 else (c, j*n+i2, j*n+i))
    return V, F_
def sph(c, r, seg=10, ring=7):
    r = (r, r, r) if not isinstance(r, (tuple, list)) else r; V = [(c[0], c[1]-r[1], c[2])]; F_ = []
    for j in range(1, ring):
        a = math.pi*j/ring-math.pi/2
        for i in range(seg): th = TAU*i/seg; V.append((c[0]+math.cos(a)*math.cos(th)*r[0], c[1]+math.sin(a)*r[1], c[2]+math.cos(a)*math.sin(th)*r[2]))
    V.append((c[0], c[1]+r[1], c[2])); e = len(V)-1
    for i in range(seg):
        i2 = (i+1) % seg; F_.append((0, 1+i, 1+i2)); b = 1+(ring-2)*seg; F_.append((e, b+i2, b+i))
        for j in range(ring-2): a = 1+j*seg; F_.append((a+i, a+seg+i, a+seg+i2, a+i2))
    return V, F_
def curve(pts, n):
    """a smooth curve through the points (Catmull-Rom), n+1 samples"""
    P = np.array(pts, float);
    if len(P) == 2: return np.array([P[0]+(P[1]-P[0])*i/n for i in range(n+1)])
    P = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); m = len(P)-3; out = []
    for i in range(n+1):
        t = i/n*m; k = min(int(t), m-1); t -= k; a, b, c, d = P[k:k+4]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)
def tube(pts, rs, seg=6, n=None, cap=(True, True), sq=None, up=None, twist=0):
    """a tube along a curve; radii are spread along it; sq=(flat factor across the second axis)"""
    P = curve(pts, n) if n else np.array(pts, float); m = len(P); rs = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(rs)), rs) if isinstance(rs, (list, tuple)) else np.full(m, rs)
    V = []; F_ = []; d0 = unit(P[1]-P[0]); u = np.array(up, float) if up is not None else (np.array([0, 1., 0]) if abs(d0[1]) < .8 else np.array([0, 0, 1.])); a = unit(np.cross(d0, u))
    for k in range(m):
        d = unit(P[min(k+1, m-1)]-P[max(k-1, 0)]); a = unit(a-d*(a@d)); b = np.cross(d, a)
        for i in range(seg): th = TAU*(i+.5)/seg+twist*k/m; V.append(tuple(P[k]+rs[k]*(math.cos(th)*a+math.sin(th)*b*(sq or 1))))
    for k in range(m-1):
        for i in range(seg): i2 = (i+1) % seg; F_.append((k*seg+i, k*seg+i2, (k+1)*seg+i2, (k+1)*seg+i))
    if cap[0]: F_.append(tuple(reversed(range(seg))))
    if cap[1]: F_.append(tuple((m-1)*seg+i for i in range(seg)))
    return Soft((V, F_))
def spike(a, b, r, seg=5, bend=(0, 0, 0), n=3, tip=.0015):
    a, b = np.array(a, float), np.array(b, float); mid = (a+b)/2+np.array(bend, float); return tube([a, mid, b], [r, r*.68, tip], seg, n, cap=(False, True))
def horn(pts, r, seg=7, n=8, rings=0, tip=.003):
    """a curved horn, ridged if rings>0"""
    P = curve(pts, n); rr = [(r*(1-(i/n)**1.25)+tip)*(1+(.09 if rings and i % 2 else 0)) for i in range(n+1)]; return tube(P, rr, seg, cap=(False, True))
def sheet(fn, nu, nv):
    """a grid surface: fn(u,v) -> point, u and v in 0..1. Seen from the side where u runs right and v runs up"""
    V = [tuple(fn(i/nu, j/nv)) for j in range(nv+1) for i in range(nu+1)]; w = nu+1; return V, [(j*w+i, j*w+i+1, (j+1)*w+i+1, (j+1)*w+i) for j in range(nv) for i in range(nu)]
def thick(VF, t):
    """give a sheet a back and edges"""
    V, F_ = VF; V = np.array(V, float); N = vnorm(V, F_); n = len(V); W = np.vstack([V, V-N*t]); e = {}
    for f in F_:
        for a, b in zip(f, f[1:]+f[:1]): e[(a, b)] = 1
    G = list(F_)+[tuple(i+n for i in reversed(f)) for f in F_]+[(b, a, a+n, b+n) for (a, b) in e if (b, a) not in e]; return W.tolist(), G
def prism(poly, d, bev=0, dome=0):
    """a flat outline (xy, counter-clockwise from the front) with depth d along z, front at z=+d/2; bev cuts the front edge back"""
    P = np.array(poly, float); n = len(P); c = P.mean(0); loops = [np.c_[P, np.full(n, -d/2)], np.c_[P, np.full(n, d/2-bev)]]
    if bev: loops.append(np.c_[inset(P, bev), np.full(n, d/2)])
    V = np.vstack(loops).tolist(); F_ = []
    for k in range(len(loops)-1):
        for i in range(n): j = (i+1) % n; F_.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    t = len(loops)-1
    if dome: V.append((c[0], c[1], d/2+dome)); m = len(V)-1; F_ += [(m, t*n+i, t*n+(i+1) % n) for i in range(n)]
    else: F_.append(tuple(t*n+i for i in range(n)))
    F_.append(tuple(reversed(range(n)))); return V, F_
def inset(P, k):
    n = len(P); out = []
    for i in range(n):
        a, b, c = P[i-1], P[i], P[(i+1) % n]; u, v = unit(b-a), unit(c-b); nn = unit(np.array([-(u+v)[1], (u+v)[0]])); out.append(b+nn*k/max(.5, nn@np.array([-u[1], u[0]])))
    return np.array(out)
def bevel(VF, w, seg=1, ang=30):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in VF[0]]
    for f in VF[1]:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bm.normal_update(); E = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > math.radians(ang)]
    bmesh.ops.bevel(bm, geom=E, offset=w, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True); bm.verts.index_update()
    out = [tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); return out
def outward(V, F_):
    """turn a closed shape right side out"""
    e = set()
    for f in F_:
        for a, b in zip(f, tuple(f[1:])+(f[0],)): e.add((a, b))
    if sum((b, a) not in e for a, b in e) > .02*len(e): return F_
    c = V.mean(0); vol = sum(float(np.dot(V[f[0]]-c, np.cross(V[f[i]]-c, V[f[i+1]]-c))) for f in F_ for i in range(1, len(f)-1)); return F_ if vol >= 0 else [tuple(reversed(f)) for f in F_]
def vnorm(V, F_):
    V = np.asarray(V, float); N = np.zeros_like(V)
    for f in F_:
        n = np.zeros(3); p = V[list(f)]
        for i in range(1, len(f)-1): n += np.cross(p[i]-p[0], p[i+1]-p[0])
        for i in f: N[i] += n
    return unit(N)
def creased(V, F_, ang=38):
    """split vertices where the surface turns by more than ang; returns V,N,triangles,source index"""
    V = np.asarray(V, float); FN = [];
    for f in F_:
        n = np.zeros(3); p = V[list(f)]
        for i in range(1, len(f)-1): n += np.cross(p[i]-p[0], p[i+1]-p[0])
        FN.append(n)
    FN = np.array(FN); U = unit(FN); ca = math.cos(math.radians(ang)); at = [[] for _ in V]
    for k, f in enumerate(F_):
        for i in f: at[i].append(k)
    oV = []; oN = []; src = []; key = {}; TR = []
    for k, f in enumerate(F_):
        ids = []
        for i in f:
            n = sum(FN[q] for q in at[i] if U[q]@U[k] >= ca); n = unit(n if np.linalg.norm(n) > 1e-12 else U[k]); h = (i, *np.round(n, 3));
            if h not in key: key[h] = len(oV); oV.append(V[i]); oN.append(n); src.append(i)
            ids.append(key[h])
        TR += [(ids[0], ids[i], ids[i+1]) for i in range(1, len(ids)-1)]
    return np.array(oV), np.array(oN), np.array(TR, int), np.array(src)

# ---------------------------------------------------------------- a creature
HUM = dict(hip=.93, th=.45, sn=.43, hx=.115, shx=.25, w=1., armK=1., tk=1., hunch=0., crouch=0., robe=0, arm=.95, leg=.12)
class Model:
    def __init__(s, name, kind='hum', **d):
        s.name = name; s.kind = kind; s.parts = []; s.bones = []; s.bind = {}; s.rest = {}; s.par = {}; s.ex = []; s.d = d
        if kind == 'hum':
            D = s.d = {**HUM, **d}; h = D['hip']; tk = D['tk']; ch = h+.36*tk; hd = ch+.3*tk; sy = ch+.1*tk; sx = D['shx']*max(1, D['w']*.92); k = D['armK']
            s.bone('hips', None, (0, h, 0)); s.bone('chest', 'hips', (0, ch, 0)); s.bone('head', 'chest', (0, hd, 0))
            for sd, g in (('L', 1), ('R', -1)):
                s.bone('sh'+sd, 'chest', (g*sx, sy, 0), (0, 0, g*D['arm'])); s.bone('el'+sd, 'sh'+sd, (g*sx, sy-.28*k, 0)); s.bone('th'+sd, 'hips', (g*D['hx']*D['w'], h, 0), (0, 0, g*D['leg'])); s.bone('kn'+sd, 'th'+sd, (g*D['hx']*D['w'], h-D['th'], 0))
        s.k = d.get('armK', 1.) if kind == 'hum' else 1.
    def bone(s, n, parent, at, rot=(0, 0, 0), extra=False):
        """at: where the joint stands in the game's resting pose; rot: how it is turned in the modelling pose"""
        s.bones.append(n); s.par[n] = parent; s.rest[n] = np.array(at, float); L = T(*(s.rest[n]-(s.rest[parent] if parent else 0)))@R(*rot); s.bind[n] = (s.bind[parent] if parent else np.eye(4))@L
        if extra: s.ex.append(n)
        return s
    def extra(s, n, parent, off, rot=(0, 0, 0)): return s.bone(n, parent, s.rest[parent]+np.array(off, float), rot, True)
    def sculpt(s, **k): return Sculpt(s, **k)
    def hard(s, bone, VF, col, mat='cloth', ang=None, ref=None, m=None, both=None):
        """a direct part. bone 'x*' makes a mirrored pair; both=True mirrors it across the middle on the same bone;
        ref: take the weights from a sculpt (cloth that follows the body)"""
        ang = ang or (78 if isinstance(VF, Soft) else 38); V, F_ = VF; V = np.asarray(V, float)
        if m is not None: V, F_ = xf(m, (V, F_)); V = np.asarray(V)
        F_ = outward(V, F_)
        L = []
        if '~' in bone: bone = bone[:-1]; both = True
        if '*' in bone: L = [(bone.replace('*', 'L'), V, F_), (bone.replace('*', 'R'), V*[-1, 1, 1], [tuple(reversed(f)) for f in F_])]
        elif both: L = [(bone, V, F_), (bone, V*[-1, 1, 1], [tuple(reversed(f)) for f in F_])]
        else: L = [(bone, V, F_)]
        for b, v, f in L:
            v = ap(s.bind[b], v); vv, n, t, src = creased(v, f, ang); c = lin(col) if not callable(col) else None
            C = np.tile(c, (len(vv), 1)) if c is not None else np.array([lin(q) for q in col(ap(np.linalg.inv(s.bind[b]), vv))])
            W = ref.weights(vv) if ref else [[(b, 1.)]]*len(vv); s.parts.append(dict(V=vv, N=n, F=t, C=C, mat=mat, W=W, hard=True))
        return s
    # soft shadows: how much of the sky each vertex sees past the rest of the creature
    def shade(s, rays=44, reach=.34, dark=(.26, .23, .33), eps=.006):
        V = []; F_ = [];
        for p in s.parts:
            if p['mat'] == 'glow': continue
            o = len(V); V += p['V'].tolist(); F_ += (p['F']+o).tolist()
        t = BVHTree.FromPolygons(V, F_); g = (1+5**.5)/2; D = []
        for i in range(rays): z = 1-(2*i+1)/rays; r = math.sqrt(1-z*z); a = TAU*i/g; D.append((r*math.cos(a), z, r*math.sin(a)))
        D = np.array(D); dk = np.array(dark)
        for p in s.parts:
            if p['mat'] == 'glow': continue
            A = np.empty(len(p['V']))
            for i, (v, n) in enumerate(zip(p['V'], p['N'])):
                c = D@n; o = Vector(v+n*eps); occ = tot = 0.
                for d, w in zip(D, c):
                    if w <= .05: continue
                    tot += w; h = t.ray_cast(o, Vector(d), reach)[3]
                    if h is not None: occ += w*(1-h/reach)**.6
                A[i] = 1-occ/max(tot, 1e-6)
            A = np.clip(A, 0, 1)**1.15; p['C'] = p['C']*(dk+(1-dk)*A[:, None])
        return s
    def tris(s): return sum(len(p['F']) for p in s.parts)
    # ------------------------------------------------ into Blender: one mesh, three materials, an armature you can pose
    def to_blender(s, coll, at=(0, 0, 0)):
        B = lambda v: np.c_[v[:, 0], -v[:, 2], v[:, 1]]
        V = np.concatenate([B(p['V']) for p in s.parts]); N = np.concatenate([B(p['N']) for p in s.parts]); C = np.concatenate([p['C'] for p in s.parts]); F_ = []; M_ = []; o = 0; W = []
        for p in s.parts: F_.append(p['F']+o); M_ += [CATS.index(p['mat'])]*len(p['F']); o += len(p['V']); W += p['W']
        F_ = np.concatenate(F_); nm = s.name
        for n in (nm, nm+'_rig'):
            if n in bpy.data.objects: ob = bpy.data.objects[n]; da = ob.data; bpy.data.objects.remove(ob); (bpy.data.meshes if da.__class__.__name__ == 'Mesh' else bpy.data.armatures).remove(da)
        me = bpy.data.meshes.new(nm); me.from_pydata(V.tolist(), [], F_.tolist()); me.update()
        for c in CATS: me.materials.append(material(c))
        me.polygons.foreach_set('material_index', M_); me.polygons.foreach_set('use_smooth', [True]*len(F_)); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(F32).ravel())
        me.normals_split_custom_set_from_vertices(N.tolist()); ob = bpy.data.objects.new(nm, me); coll.objects.link(ob)
        for i, w in enumerate(W):
            for b, x in w: (ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)).add([i], x, 'REPLACE')
        ar = bpy.data.armatures.new(nm+'_rig'); rg = bpy.data.objects.new(nm+'_rig', ar); coll.objects.link(rg); ar.display_type = 'STICK'; rg.show_in_front = True
        vl = bpy.context.view_layer; vl.objects.active = rg; bpy.ops.object.mode_set(mode='EDIT'); kids = {b: [c for c in s.bones if s.par[c] == b] for b in s.bones}
        for b in s.bones:
            e = ar.edit_bones.new(b); h = s.bind[b][:3, 3]; ln = .12; d = -s.bind[b][:3, 1]*ln if b[:2] in ('sh', 'el', 'th', 'kn') else s.bind[b][:3, 1]*ln
            c = [k for k in kids[b] if k not in s.ex]
            if len(c) == 1: d = s.bind[c[0]][:3, 3]-h
            if np.linalg.norm(d) < .02: d = np.array([0, .1, 0])
            t = h+d; e.head = (h[0], -h[2], h[1]); e.tail = (t[0], -t[2], t[1]);
            if s.par[b]: e.parent = ar.edit_bones[s.par[b]]
        bpy.ops.object.mode_set(mode='OBJECT'); md = ob.modifiers.new('rig', 'ARMATURE'); md.object = rg; ob.parent = rg; rg.location = at; rg['hw'] = json.dumps(s.meta()); return ob
    def meta(s):
        r = lambda a: [round(float(x), 4) for x in a]; I = {b: s.bind[b] for b in s.bones}
        return dict(k=s.kind, d={k: (round(v, 4) if isinstance(v, float) else v) for k, v in s.d.items()}, b=[[b, s.par[b] or '', r(s.rest[b]), r(I[b][:3, :].ravel())] + ([1] if b in s.ex else []) for b in s.bones])
CATS = ['cloth', 'metal', 'glow']
def material(c):
    n = 'hw_'+c; m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .34 if c == 'metal' else .8; b.inputs['Metallic'].default_value = .8 if c == 'metal' else 0
    if c == 'glow': nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 3
    m.use_backface_culling = False; return m

# ---------------------------------------------------------------- the game file: every creature in one mesh
GRID = 640  # positions are rounded to about a millimetre and a half
def snap_normals(N, k=15):
    """round directions onto a coarse octahedral grid: invisible, and it packs far better"""
    N = N/np.abs(N).sum(1, keepdims=True); s_ = lambda a: np.where(a >= 0, 1., -1.); q = np.where(N[:, 2:] < 0, (1-np.abs(N[:, [1, 0]]))*s_(N[:, :2]), N[:, :2]); q = np.round(q*k)/k; z = 1-np.abs(q).sum(1); t = np.maximum(-z, 0)[:, None]; q = q-s_(q)*t; return unit(np.c_[q, z])
def write_glb(models, path, col=8, wt=8, nk=20):
    """POSITION, NORMAL, COLOR_0 (sRGB bytes), JOINTS_0, WEIGHTS_0 and _TYPE (which creature), one primitive per material.
    Hard parts carry no normals (0,0,0): the game works them out from the faces, which gives the same shading.
    The skeletons travel in the node's extras. pack.mjs then compresses the file for the page"""
    P = {c: dict(V=[], N=[], C=[], J=[], W=[], T=[], F=[], n=0) for c in CATS}
    for ti, m in enumerate(models):
        bi = {b: i for i, b in enumerate(m.bones)}
        for p in m.parts:
            q = P[p['mat']]; n = len(p['V']); q['F'].append(p['F']+q['n']); q['n'] += n; q['V'].append(p['V']); q['N'].append(np.zeros_like(p['N']) if p.get('hard') else snap_normals(p['N'], nk)); q['C'].append(np.clip(np.round(srgb(p['C'])*255/col)*col, 0, 255)); q['T'].append(np.full(n, ti)); J = np.zeros((n, 4), int); W = np.zeros((n, 4))
            for i, w in enumerate(p['W']):
                for k, (b, x) in enumerate(w[:4]): J[i, k] = bi[b]; W[i, k] = x
            w8 = np.round(W*wt)/wt*255; w8 = np.round(w8); w8[:, 0] += 255-w8.sum(1); q['J'].append(J); q['W'].append(w8)
    bin_ = bytearray(); views = []; acc = []; prims = []
    def put(a, comp, typ, target, norm=False, mm=False, stride=None):
        while len(bin_) % 4: bin_.append(0)
        views.append(dict(buffer=0, byteOffset=len(bin_), byteLength=a.nbytes, target=target)); bin_.extend(a.tobytes()); d = dict(bufferView=len(views)-1, componentType=comp, count=len(a), type=typ)
        if stride: views[-1]['byteStride'] = stride
        if norm: d['normalized'] = True
        if mm: d['min'] = a[:, :3].min(0).tolist(); d['max'] = a[:, :3].max(0).tolist()
        acc.append(d); return len(acc)-1
    for mi, c in enumerate(CATS):
        q = P[c]
        if not q['n']: continue
        g = {k: np.concatenate(q[k]) for k in 'VNCJWTF'}; at = dict(POSITION=put(np.c_[np.round(g['V']*GRID), np.zeros(len(g['V']))].astype('<i2'), 5122, 'VEC3', 34962, mm=True, stride=8), NORMAL=put(np.c_[np.round(g['N']*127), np.zeros(len(g['V']))].astype('i1'), 5120, 'VEC3', 34962, True, stride=4),
            COLOR_0=put(np.c_[g['C'], np.full(len(g['C']), 255)].astype('u1'), 5121, 'VEC4', 34962, True), JOINTS_0=put(g['J'].astype('u1'), 5121, 'VEC4', 34962), WEIGHTS_0=put(g['W'].astype('u1'), 5121, 'VEC4', 34962, True), _TYPE=put(np.c_[g['T'], np.zeros((len(g['T']), 3))].astype('u1'), 5121, 'SCALAR', 34962, stride=4))
        prims.append(dict(attributes=at, indices=put(g['F'].astype('<u4').ravel(), 5125, 'SCALAR', 34963), material=mi))
    ex = {'art': json.dumps({m.name: m.meta() for m in models}, separators=(',', ':'))}
    J = dict(asset=dict(version='2.0', generator='hw_lib'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name='ART', scale=[1/GRID]*3, extras=ex)], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], meshes=[dict(primitives=prims)], materials=[dict(name=c, doubleSided=True) for c in CATS], accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(bin_))])
    j = json.dumps(J, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    while len(bin_) % 4: bin_.append(0)
    with open(path, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28+len(j)+len(bin_))+struct.pack('<II', len(j), 0x4E4F534A)+j+struct.pack('<II', len(bin_), 0x4E4942)+bytes(bin_))
