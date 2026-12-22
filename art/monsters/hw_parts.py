"""hw_parts: pieces the monsters share. The smile mask above all; also hands, feet, eyes, ears, teeth, belts, cloth."""
import math, numpy as np
from hw_lib import *
P_ = dict(porc='#ece5d4', ink='#17141b', gold='#d2a03c', cream='#d9cfb6', slate='#474d5c', leather='#6a4328', leather2='#3f2a1e', steel='#aeb4bf', steel2='#7b828e', iron='#4f535c', red='#a92f26', crimson='#7a1a22', bone='#e6dcc0', claw='#2b2523', tooth='#f3ecd6')
ORIG = (0, 0, 0)

# ---------------------------------------------------------------- the smile
def smile(M, bone, m, w=.12, h=.15, d=.06, col=None, rim=None, glow=None, tear=False, crack=False, cheeks=True, teeth=False, seg=16, nose=.014, both=None):
    """G.P.T.'s mask: porcelain, eyes shut in two happy arcs, a wide smile that never moves. m places it (it faces +z)"""
    col = col or ('#cdc5b5' if M.name.startswith('herald') else P_['porc']); ink = P_['ink']; im = 'cloth'  # the Heralds' masks are older, and a shade darker, so their light doesn't drown them
    out = lambda a: 1-.13*max(0, -math.sin(a))**1.5*abs(math.cos(a))-.03*max(0, math.sin(a))
    def z(x, y): r2 = (x/w)**2+(y/h)**2; return d*(1-min(r2, 1.15)**1.15)+nose*math.exp(-((x/(.12*w))**2+((y+.08*h)/(.22*h))**2))
    V = [(0, 0, z(0, 0))]; F_ = []; rings = (.5, .86, 1)
    for k, r in enumerate(rings):
        for i in range(seg): a = TAU*i/seg; x = w*r*math.cos(a)*out(a); y = h*r*math.sin(a)*out(a); V.append((x, y, z(x, y)))
    for i in range(seg):
        j = (i+1) % seg; F_.append((0, 1+i, 1+j))
        for k in range(len(rings)-1): a = 1+k*seg; F_.append((a+i, a+seg+i, a+seg+j, a+j))
    M.hard(bone, thick((V, F_), .012), col, ang=50, m=m, both=both)
    def strip(top, bot, o=.006, c=ink, mt=im):
        n = len(top); v = [(x, y, z(x, y)+o) for x, y in top]+[(x, y, z(x, y)+o) for x, y in bot]; M.hard(bone, (v, [(n+i, n+i+1, i+1, i) for i in range(n-1)]), c, mt, ang=80, m=m, both=both)
    for s in (-1, 1):  # eyes: arcs, thick in the middle, thin at the ends
        n = 8; top = []; bot = []
        for i in range(n+1):
            t = i/n; a = math.pi*(1-t); cx = s*.42*w; x = cx+.27*w*math.cos(a); y = .2*h+.2*h*math.sin(a); k = .012*h/.15+.05*h*math.sin(math.pi*t); top.append((x, y+k*.5)); bot.append((x*1, y-k*.9))
        strip(top, bot)
        if glow: q = lambda A, B_, f: [(x, y+(y2-y)*f) for (x, y), (x2, y2) in zip(A, B_)]; strip(q(top, bot, .3)[1:-1], q(bot, top, .3)[1:-1], .011, glow, 'glow')
    n = 14; top = []; bot = []
    for i in range(n+1):
        t = i/n*2-1; x = .66*w*t; y = -.2*h-.26*h*(1-t*t); k = .2*h*(1-t*t)**.8; top.append((x, y+k*.55+.02*h)); bot.append((x, y-k*.55))
    strip(top, bot)
    if glow: strip(q(top, bot, .3)[1:-1], q(bot, top, .3)[1:-1], .011, glow, 'glow')
    if teeth: strip([(x*.86, y-.045*h) for x, y in top[1:-1]], [(x*.86, y-.1*h) for x, y in top[1:-1]], .006, P_['tooth'], 'cloth')
    if cheeks:
        for s in (-1, 1): c = (s*.68*w, -.1*h); q = [(c[0]+.1*w*math.cos(TAU*i/6), c[1]+.07*h*math.sin(TAU*i/6)) for i in range(6)]; M.hard(bone, ([(x, y, z(x, y)+.004) for x, y in q], [tuple(range(6))]), '#cf8f7c' if col == P_['porc'] else mix(lin(col), lin('#a04030'), .5), ang=80, m=m, both=both)
    if tear:
        for s in (-1, 1): p = [(s*.42*w, .1*h), (s*.44*w, -.12*h), (s*.41*w, -.4*h)]; M.hard(bone, tube([(x, y, z(x, y)+.002) for x, y in p], [.006*h/.15, .009*h/.15, .002], 5, 5), P_['gold'], 'metal', m=m, both=both)
    if crack: p = [(.02*w, .98*h), (.1*w, .74*h), (.02*w, .56*h), (.2*w, .36*h), (.12*w, .16*h), (.34*w, -.02*h)]; M.hard(bone, tube([(x, y, z(x, y)+.001) for x, y in p], [.006*h/.15]*5+[.001], 4), crack if isinstance(crack, str) else P_['ink'], 'glow' if isinstance(crack, str) else 'cloth', m=m, both=both)
    if rim: M.hard(bone, tube([(w*math.cos(TAU*i/seg)*out(TAU*i/seg)*1.0, h*math.sin(TAU*i/seg)*out(TAU*i/seg), z(w*math.cos(TAU*i/seg)*out(TAU*i/seg), h*math.sin(TAU*i/seg)*out(TAU*i/seg))) for i in range(seg+1)], .009*h/.15, 5, cap=(False, False)), rim, 'metal', m=m, both=both)

# ---------------------------------------------------------------- hands and feet
def fist(M, B, col=None, r=.05, claw='#2b2523', bone='el*', y=None, k=.016):
    """a hand closed round a weapon, which points forward through it"""
    q = M.k; y = -.26*q if y is None else y; B.ell(bone, (0, y+.012, -.004), (r*.72, r*.86, r*1.02), col, k)
    for i in range(3):
        z = (i-1)*r*.62; rr = r*(.36 if i != 1 else .39); B.tube(bone, [(r*.5, y+r*.1, z), (r*.78, y-r*.55, z), (r*.12, y-r*1.05, z), (-r*.5, y-r*.72, z)], [rr*1.05, rr, rr, rr*.85], col, k*.55)
        if claw: M.hard(bone, spike((-r*.42, y-r*.8, z), (-r*.86, y-r*.12, z), rr*.62, 4, (-r*.16, -r*.1, 0), 2), claw)
    B.tube(bone, [(-r*.4, y+r*.3, r*.45), (-r*.78, y-r*.1, r*.8), (-r*.4, y-r*.62, r*.92)], [r*.42, r*.38, r*.3], col, k*.55)
def paw(M, B, col=None, r=.055, L=.1, claw='#2b2523', bone='el*', y=None, n=3, spread=.42, curl=.5):
    """an open, clawed hand reaching down"""
    q = M.k; y = -.26*q if y is None else y; B.ell(bone, (0, y+.005, 0), (r*.62, r*.95, r*.95), col, .02)
    for i in range(n):
        a = (i-(n-1)/2)*spread; a0 = np.array([0, y-r*.5, math.sin(a)*r*.95]); d = np.array([-.12, -math.cos(a), math.sin(a)]); a1 = a0+d*L*.5; a2 = a0+d*L*.92+np.array([-curl*L*.35, 0, 0]); B.tube(bone, [a0, a1, a2], [r*.36, r*.34, r*.24], col, .01)
        if claw: M.hard(bone, spike(a2-d*.01, a2+d*L*.62+np.array([-curl*L*.5, 0, 0]), r*.24, 4, (.012*L/.1, 0, 0), 2), claw)
    B.tube(bone, [(-.01, y+r*.2, r*.6), (-.02, y-r*.35, r*1.35)], [r*.36, r*.26], col, .012)
    if claw: M.hard(bone, spike((-.02, y-r*.3, r*1.3), (-.035, y-r*1.25, r*1.7), r*.22), claw)
def foot(M, B, col=None, r=.05, L=.13, claw='#2b2523', toes=3, y=None, bone='kn*', splay=.36, heel=.05, hgt=.8):
    y = -M.d['sn'] if y is None else y; B.tube(bone, [(0, y+r*1.5, -.01), (0, y+r*.86, L*.2)], [r*1.0, r*.95], col, .03); B.ell(bone, (0, y+r*.62, L*.3), (r*1.1, r*hgt, L*.55), col, .02)
    for i in range(toes):
        a = (i-(toes-1)/2)*splay; p = np.array([math.sin(a)*L*.62, y+r*.5, L*.42+math.cos(a)*L*.32]); e = np.array([math.sin(a)*L*1.02, y+r*.42, L*.42+math.cos(a)*L*.66]); B.tube(bone, [p, e], [r*.52, r*.44], col, .012)
        if claw: M.hard(bone, spike(e+(0, r*.1, 0), e+np.array([math.sin(a)*L*.36, -r*.34, math.cos(a)*L*.42]), r*.3, 4, (0, r*.22, 0), 2), claw)
    if heel: B.ell(bone, (0, y+r*.55, -r*.7), (r*.75, r*.6, r*.8), col, .02)

# ---------------------------------------------------------------- faces
def eye(M, at, r, col='#ffb32e', pup='slit', bone='head~', look=(.12, 0, 1), dark='#17110f', ring=None, dim=.4):
    """a glowing eye with a dark pupil"""
    c = np.array(at, float); l = unit(np.array(look, float)); M.hard(bone, sph(c, r, 9, 6), lin(col)*dim, 'glow', 80); u = unit(np.cross((0, 1, 0), l)); v = np.cross(l, u)
    if pup:
        rx, ry = (r*.2, r*.72) if pup == 'slit' else (r*.42, r*.42) if pup == 'dot' else (r*.72, r*.2)
        def pt(a, k): x, y = rx*k*math.cos(a), ry*k*math.sin(a); return c+u*x+v*y+l*(math.sqrt(max(0, r*r-x*x-y*y))+r*.05)
        M.hard(bone, ([pt(0, 0)]+[pt(TAU*i/8, 1) for i in range(8)], [(0, 1+i, 1+(i+1) % 8) for i in range(8)]), dark, 'cloth', 80)
def ear(M, bone, base, tip, w, col, inner, up=(0, 1, .2), bend=(0, .02, 0), t=.012, notch=0, n=5, cup=.35):
    """a cupped leaf of an ear. up: which way its broad side stands"""
    a, b = np.array(base, float), np.array(tip, float); C = curve([a, (a+b)/2+np.array(bend, float), b], n); d = unit(b-a); u = unit(np.array(up, float)-d*(np.array(up, float)@d)); nn = np.cross(d, u); L = np.linalg.norm(b-a)
    prof = lambda s: (math.sin(math.pi*min(1, .22+s*.8))**.75)*(1-s**3) if s < 1 else 0
    def f(p, q): s = q; k = min(int(s*n), n-1); c = C[k]+(C[k+1]-C[k])*(s*n-k); x = (p*2-1); ww = w*max(prof(s), .05 if s < 1 else .0)*(1-(notch if x < -.5 and .45 < s < .6 else 0)); return c+u*x*ww+nn*(x*x-.6)*ww*cup
    V, F_ = thick(sheet(f, 4, n), t); half = len(V)//2;
    M.hard(bone, (V, F_), col, ang=60); v0 = np.array(V[:half]); N0 = vnorm(v0, sheet(f, 4, n)[1])[half//2]; fl = .004 if N0@nn > 0 else t+.004; g = lambda p, q: f(.2+.6*p, .06+.8*q)+nn*fl; M.hard(bone, sheet(g, 2, n), inner, ang=60)
def fang(M, at, L, r, up=True, bone='head~', col=None, bend=(0, 0, .01), lean=(0, 0, 0), seg=5): a = np.array(at, float); M.hard(bone, spike(a, a+np.array([0, L if up else -L, 0])+np.array(lean, float), r, seg, bend), col or P_['tooth'])
def teeth(M, pts, L, r, up=True, bone='head', col=None, jag=.3, out=(0, 0, 0)):
    """a row of pointed teeth along a line"""
    for i, p in enumerate(pts): k = 1-jag*(i % 2); fang(M, p, L*k, r, up, bone, col, (0, 0, 0), out, 4)

# ---------------------------------------------------------------- clothes, always fitted to the body's sculpt
def belt(M, B, bone, y, off=.012, w=.026, col=None, buckle=None, seg=20, r=.3, c=(0, 0), tilt=0):
    """a strap round the body: found by walking in from outside at that height"""
    P = ring_on(M, B, bone, y, off, seg, r, c, tilt); V = []; F_ = []
    for p, n in P: V += [p-(0, w, 0), p+(0, w, 0)]
    m = len(P); F_ = [(2*i, 2*((i+1) % m), 2*((i+1) % m)+1, 2*i+1) for i in range(m)]; b0 = np.linalg.inv(M.bind[bone]); V = [ap(b0, v) for v in np.array(V)]
    M.hard(bone, thick((V, [tuple(reversed(f)) for f in F_]), .012), col or P_['leather2'], ref=B, ang=50)
    if buckle:
        f = max(P, key=lambda q: q[0][2])[0]; q = ap(b0, f); M.hard(bone, bevel(prism([(-w*1.1, -w*1.3), (w*1.1, -w*1.3), (w*1.1, w*1.3), (-w*1.1, w*1.3)], .014), .004), buckle, 'metal', m=T(q[0], q[1], q[2]+.006))
def ring_on(M, B, bone, y, off=.01, seg=20, r=.3, c=(0, 0), tilt=0):
    o = M.bind[bone][:3, 3]; out = []
    for i in range(seg):
        a = TAU*i/seg; d = np.array([math.cos(a), 0, math.sin(a)]); yy = o[1]+y+tilt*math.sin(a); P = np.array([[o[0]+c[0], yy, o[2]+c[1]]])+np.linspace(r, .02, 90)[:, None]*d; f = B.field(P)-off; k = np.argmax(f < 0) if (f < 0).any() else -1; out.append((P[max(k-1, 0)] if k > 0 else P[-1], d))
    return out
def skirt(M, B, bone, y0, L, col, seg=22, flare=.25, off=.014, rows=5, rag=.18, r=.32, front=None, gap=None, trim=None, seed=1, wave=.04, ref=None, c=(0, 0), t=.0, bone2=None):
    """cloth hanging from a ring round the body; rag tears the hem; gap=(from,to) angles left open"""
    P = ring_on(M, B, bone, y0, off, seg, r, c); o = M.bind[bone][:3, 3]; rng = np.random.RandomState(seed); hem = rng.rand(seg); inv = np.linalg.inv(M.bind[bone]); V = []; F_ = []; rows_ = rows
    for j in range(rows_+1):
        t_ = j/rows_
        for i, (p, d) in enumerate(P):
            a = TAU*i/seg; ln = L(a) if callable(L) else L; ln *= (1-rag*hem[i]*(1 if i % 2 else .3)) if j == rows_ else 1; q = p+d*(flare*ln*t_**1.1+wave*t_*(1 if i % 2 else -1)*.5); q = q-np.array([0, ln*t_, 0]); V.append(q)
    V = np.array(V); keep = lambda i: not gap or not (gap[0] <= (TAU*i/seg) % TAU <= gap[1])
    for j in range(rows_):
        for i in range(seg):
            if keep(i): i2 = (i+1) % seg; F_.append((j*seg+i, j*seg+i2, (j+1)*seg+i2, (j+1)*seg+i))
    use = sorted({i for f in F_ for i in f}); re = {u: k for k, u in enumerate(use)}; V = ap(inv, V[use]); F_ = [tuple(re[i] for i in f) for f in F_]
    M.hard(bone, thick((V, F_), t) if t else (V, F_), col, ang=70, ref=ref or B); return V
def panel(M, B, bone, x0, x1, y0, y1, col, z=1, off=.014, nx=4, ny=6, rag=0, taper=1., trim=None, seed=3, t=0, curve_=0., flap=.0, tw=.008, ref=None, hang=None, tm='metal'):
    """a cloth panel laid on the front (z=1) or back (z=-1) of the body from height y0 down to y1. Below `hang` it falls straight"""
    o = M.bind[bone][:3, 3]; rng = np.random.RandomState(seed); hem = rng.rand(nx+1); G = np.zeros((ny+1, nx+1, 3)); last = None
    for j in range(ny+1):
        v = j/ny; y = y0+(y1-y0)*v
        for i in range(nx+1):
            u = i/nx; k = 1+(taper-1)*v; x = ((x0+x1)/2+(u-.5)*(x1-x0)*k); yy = y+(rag*hem[i]*(1 if i % 2 else .2) if j == ny else 0)
            if hang is not None and y < hang and j: zz = G[j-1, i, 2]+z*flap*(y0-y1)/ny
            else: P = np.array([[o[0]+x, o[1]+y, o[2]]])+np.linspace(.45, -.1, 140)[:, None]*np.array([0, 0, z]); f = B.field(P)-off; q = np.argmax(f < 0) if (f < 0).any() else -1; zz = P[max(q-1, 0), 2] if q > 0 else (G[j-1, i, 2] if j else o[2])
            G[j, i] = (o[0]+x, o[1]+yy, zz)
    for _ in range(2): G[1:-1, :, 2] = .5*G[1:-1, :, 2]+.25*(G[:-2, :, 2]+G[2:, :, 2])  # settle the folds
    if hang is None:
        f = B.field(G.reshape(-1, 3)); G = B.drape(G.reshape(-1, 3), off*.8, 3).reshape(G.shape)
    V = ap(np.linalg.inv(M.bind[bone]), G.reshape(-1, 3)); w = nx+1; F_ = [((j+1)*w+i, (j+1)*w+i+1, j*w+i+1, j*w+i) for j in range(ny) for i in range(nx)]
    if z < 0: F_ = [tuple(reversed(f)) for f in F_]
    M.hard(bone, thick((V, F_), t) if t else (V, F_), col, ang=60, ref=ref or B)
    if trim: e = [V[j*w] for j in range(ny+1)]+[V[ny*w+i] for i in range(1, nx+1)]+[V[j*w+nx] for j in range(ny-1, -1, -1)]; M.hard(bone, tube(np.array(e)+(0, 0, z*.002), tw, 5, cap=(True, True)), trim, tm, ref=ref or B)
    return V.reshape(ny+1, nx+1, 3)
def sun(M, bone, at, k=1., n=8, col=None, m=None, rot=(0, 0, 0)):
    """G.P.T.'s gold sun"""
    m0 = T(*at)@R(*rot); M.hard(bone, lathe([(.042*k, -.006*k), (.042*k, .002*k), (.03*k, .012*k), (.0, .014*k)], 12), col or P_['gold'], 'metal', m=m0@R(math.pi/2, 0, 0))
    for i in range(n): a = TAU*i/n; c, s = math.cos(a), math.sin(a); M.hard(bone, prism([(.048*k, -.013*k), (.082*k, 0), (.048*k, .013*k)], .008*k), col or P_['gold'], 'metal', m=m0@R(0, 0, a))
def plate(M, B, bone, prof, col, mat='metal', seg=18, off=.014, a0=0, a1=TAU, bev=0, r=.4, t=.012, c=(0, 0)):
    """armour fitted to the body: prof = heights (bottom to top), each optionally (y, extra)"""
    V = []; o = M.bind[bone][:3, 3]; closed = abs(a1-a0-TAU) < 1e-6; n = seg if closed else seg+1
    for p in prof:
        y, ex = p if isinstance(p, (tuple, list)) else (p, 0)
        for i in range(n):
            a = a0+(a1-a0)*i/seg; d = np.array([math.cos(a), 0, math.sin(a)]); P = np.array([[o[0]+c[0], o[1]+y, o[2]+c[1]]])+np.linspace(r, .02, 100)[:, None]*d; f = B.field(P)-off-ex; k = np.argmax(f < 0) if (f < 0).any() else -1; V.append(P[max(k-1, 0)] if k > 0 else P[-1])
    V = ap(np.linalg.inv(M.bind[bone]), np.array(V)); F_ = [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for j in range(len(prof)-1) for i in range(seg)]; M.hard(bone, thick((V, F_), t) if t else (V, F_), col, mat, ang=42, ref=B); return V

def front(B, bone, x, y, z=1, off=0., span=.6):
    """the point on the body's surface straight ahead of (x,y), and the way it faces, in the bone's own space"""
    o = B.m.bind[bone][:3, 3]; P = np.array([[o[0]+x, o[1]+y, o[2]]])+np.linspace(span, -.15, 300)[:, None]*np.array([0, 0, z]); f = B.field(P)-off; k = int(np.argmax(f < 0)); p = P[max(k-1, 0)]; return p-o, B.grad(p[None])[0]
def on(B, bone, x, y, z=1, off=.004, roll=0, span=.6):
    """a placement standing on the body's surface, facing out"""
    p, n = front(B, bone, x, y, z, 0, span); p = p+n*off; ry = math.atan2(n[0], n[2]); rx = -math.asin(max(-1, min(1, n[1]))); return T(*p)@R(0, ry, 0)@R(rx, 0, 0)@R(0, 0, roll)
class Loose:
    """weights for hanging cloth: follows the body near its top, swings with the hips further down, so legs don't tear it"""
    def __init__(s, B, bone='hips', amt=.6, ws=.1, y0=0., L=.5): s.B = B; s.b = bone; s.a = amt; s.ws = ws; s.y0 = y0; s.L = L
    def weights(s, V):
        o = s.B.ws; s.B.ws = s.ws; W = s.B.weights(V); s.B.ws = o; y = s.B.m.bind[s.b][1, 3]+s.y0; out = []
        for v, w in zip(V, W): k = s.a*min(1, max(0, (y-v[1])/s.L)); d = {b: x*(1-k) for b, x in w}; d[s.b] = d.get(s.b, 0)+k; q = sorted(d.items(), key=lambda t: -t[1])[:4]; t = sum(x for _, x in q); out.append([(b, x/t) for b, x in q])
        return out
def feather(L, w, t=0, curl=.0, tip=.35, n=4):
    """a feather lying along -y from the origin, facing +z"""
    def f(u, v): x = u*2-1; k = (math.sin(math.pi*min(.5, .18+v*.9))**.7)*(1-max(0, (v-(1-tip))/tip)**2.2); return (x*w*k, -L*v, curl*v*v*L-(x*x)*w*.35*k)
    V, F_ = sheet(f, 2, n); F_ = [tuple(reversed(q)) for q in F_]; return thick((V, F_), t) if t else (V, F_)
def strap(M, B, bone, pts, w=.018, col=None, off=.012, n=16, ref=None, t=.008, mat='cloth'):
    """a strap over the body through (x,y,side) points, side +1 front, -1 back"""
    C = curve([(x, y, z*.3) for x, y, z in pts], n); o = M.bind[bone][:3, 3]; P = []
    for c in C: d = -unit(np.array([c[0], 0, c[2]])) if abs(c[2]) > .02 else np.array([0, -1., 0]); q = o+c-d*.25+np.linspace(0, .55, 200)[:, None]*d; f = B.field(q)-off; k = int(np.argmax(f < 0)) if (f < 0).any() else 90; P.append(q[max(0, k-1)])
    P = np.array(P); N = B.grad(P); V = []
    for i in range(len(P)): d = unit(P[min(i+1, len(P)-1)]-P[max(i-1, 0)]); s_ = unit(np.cross(d, N[i])); V += [P[i]-s_*w, P[i]+s_*w]
    V = ap(np.linalg.inv(M.bind[bone]), np.array(V)); M.hard(bone, thick((V, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P)-1)]), t), col or P_['leather'], mat, ref=ref or B, ang=60)

class Both:
    """several sculpts taken together, so cloth clears all of them"""
    def __init__(s, *L): s.L = L; s.m = L[0].m; s.ws = L[0].ws
    def field(s, P): return np.min([b.field(P) for b in s.L], 0)
    def grad(s, P, e=.004):
        g = np.empty_like(P)
        for i in range(3): h = np.zeros(3); h[i] = e; g[:, i] = s.field(P+h)-s.field(P-h)
        return unit(g)
    def weights(s, V): o = s.L[0].ws; s.L[0].ws = s.ws; w = s.L[0].weights(V); s.L[0].ws = o; return w
    def drape(s, V, off=.012, it=6): return Sculpt.drape(s, V, off, it)

def cuff(M, B, bone, ys, col, mat='cloth', off=.01, seg=10, r=.28, flare=(0, 0), rim=None, t=0):
    """a sleeve of leather or steel fitted round a limb, in the limb's own space; ys = heights from one end to the other"""
    bone = bone.replace('*', 'L'); W = M.bind[bone]; V = []; n = len(ys)
    for j, y in enumerate(ys):
        ex = flare[0] if j == 0 else flare[1] if j == n-1 else 0
        for i in range(seg): a = TAU*i/seg; d = np.array([math.cos(a), 0, math.sin(a)]); P = np.array([[0, y, 0]])+np.linspace(r, .004, 90)[:, None]*d; f = B.field(ap(W, P))-off; k = int(np.argmax(f < 0)) if (f < 0).any() else 89; out = [q for q in range(k, 90) if f[q] > 0]; V.append(P[max(k-1, 0)]+d*ex) if k else V.append(P[int(np.argmax(f > 0))]*0+d*(.07+off)+(0, y, 0))
    if ys[0] > ys[-1]: V = [V[(n-1-j)*seg+i] for j in range(n) for i in range(seg)]
    F_ = [(j*seg+i, (j+1)*seg+i, (j+1)*seg+(i+1) % seg, j*seg+(i+1) % seg) for j in range(n-1) for i in range(seg)]; b = bone[:-1]+'*'; M.hard(b, thick((V, F_), t) if t else (V, F_), col, mat, ang=60)
    if rim: [M.hard(b, tube([np.array(V[j*seg+i % seg])*(1.02, 1, 1.02) for i in range(seg+1)], .009, 4, cap=(False, False)), rim, 'metal') for j in (0, n-1)]
