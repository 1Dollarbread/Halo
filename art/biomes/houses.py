"""Houses, wells and yard things for the villages of each biome.
Every house faces +z and carries its size for the game: w, d (walls), eave, rise (roof), flat (1: no pitched roof),
hw, hd (half the space it blocks) and points: smoke (chimney tops), lamp (burning lights)."""
from bl_lib import *

def window(p, x, y, z, w=.7, h=.85, ry=0, frame='woodD', sill='stoneL', shut=None, glow='win', cross=True):
    with p.at(x, y, z, ry=ry):
        p.add(box((0, 0, .0), (w, h, .06)), glow)
        for s in (-1, 1): p.add(box((s * (w / 2 + .05), 0, .05), (.11, h + .2, .16)), frame)
        p.add(box((0, h / 2 + .06, .05), (w + .3, .13, .2)), frame); p.add(box((0, -h / 2 - .06, .1), (w + .34, .11, .3)), sill)
        if cross: p.add(box((0, 0, .05), (.05, h, .06)), frame); p.add(box((0, h * .12, .05), (w, .05, .06)), frame)
        if shut:
            for s in (-1, 1): p.add(box((s * (w * .77 + .14), 0, .12), (w * .5, h + .05, .05), (0, -s * .35, 0)), shut); p.add(box((s * (w * .77 + .14), h * .25, .155), (w * .46, .06, .03), (0, -s * .35, 0)), frame)
def door(p, x, y, z, w=1.0, h=2.0, col='wood', frame='woodD', ry=0, arch=False, iron='iron'):
    with p.at(x, y, z, ry=ry):
        n = 4
        for i in range(n): p.add(box(((i - (n - 1) / 2) * w / n, h / 2, .02), (w / n - .02, h, .1), seed=i), col)
        p.add(box((0, h / 2, -.01), (w, h, .06)), 'black')
        for k in (.22, .75): p.add(box((0, h * k, .085), (w - .08, .08, .03)), iron)
        for s in (-1, 1): p.add(box((s * (w / 2 + .09), h / 2, .06), (.18, h + .06, .24)), frame)
        p.add(box((0, h + .1, .06), (w + .5, .2, .28)), frame); p.add(blob((w * .32, h * .5, .11), .05, 1, 0, 1), 'brass')
def lantern(p, x, y, z, k=1., arm=None):
    if arm: p.add(rod((x + arm[0], y + .34 * k, z + arm[1]), (x, y + .34 * k, z), .025, .025, 4), 'iron')
    p.add(box((x, y, z), (.15 * k, .22 * k, .15 * k)), 'lamp'); p.add(lathe([(.15 * k, 0), (.02 * k, .13 * k)], 4, (x, y + .11 * k, z), rot=pi / 4), 'iron'); p.add(box((x, y - .13 * k, z), (.19 * k, .04 * k, .19 * k)), 'iron'); p.add(rod((x, y + .2 * k, z), (x, y + .34 * k, z), .015, .015, 4), 'iron')
    p.point('lamp', (x, y, z))
def logwall(p, w, d, y0, n, r=.17, ov=.32, col='log'):
    """four walls of stacked logs, crossing at the corners"""
    R = p.rnd
    for k in range(n):
        y = y0 + r + k * r * 1.82
        for s in (-1, 1):
            a = R.uniform(-.02, .02); L = w / 2 + ov + R.uniform(-.06, .06); p.add(rod((-L, y + a, s * d / 2), (L, y + a, s * d / 2), r, r * .96, 7), col); L = d / 2 + ov + R.uniform(-.06, .06); p.add(rod((s * w / 2, y + r * .9, -L), (s * w / 2, y + r * .9, L), r, r * .96, 7), col)
            for e in (-1, 1): p.add(rod((e * (w / 2 + ov + .02), y, s * d / 2), (e * (w / 2 + ov + .06), y, s * d / 2), r * .8, r * .78, 7), 'logend'); p.add(rod((s * w / 2, y + r * .9, e * (d / 2 + ov + .02)), (s * w / 2, y + r * .9, e * (d / 2 + ov + .06)), r * .8, r * .78, 7), 'logend')
    return y0 + n * r * 1.82 + r
def shakes(p, w, d, y0, rise, rows, mats, oh=.55, ox=.5, t=.09, moss=None, z0=0):
    """a pitched roof of split-wood rows (ridge along x), each row in uneven boards"""
    R = p.rnd; hd = d / 2; ang = math.atan2(rise, hd); L = math.hypot(hd, rise) + oh; W = w + ox * 2; st = L / rows
    for s in (1, -1):
        for i in range(rows):
            q = (i + .5) * st; y = y0 + rise - sin(ang) * q; z = s * cos(ang) * q; n = max(3, int(W / 1.15)); x = -W / 2
            for j in range(n):
                bw = W / n; p.add(box((x + bw / 2 + R.uniform(-.02, .02), y + cos(ang) * (t * .6 + .02) + R.uniform(-.012, .012), z0 + z + s * sin(ang) * (t * .6 + .02)), (bw - .025, t, st * 1.26 + R.uniform(-.04, .06)), (s * (ang - .09), 0, 0)), R.choice(mats)); x += bw
        for sx in (-1, 1): q = L / 2; p.add(box((sx * (W / 2 - .05), y0 + rise - sin(ang) * q - .09, z0 + s * cos(ang) * q - s * .05), (.13, .26, L), (s * ang, 0, 0)), 'woodD')
    p.add(box((0, y0 + rise + .1, z0), (W + .1, .2, .24)), 'woodD')
    for i in range(moss[0] if moss else 0):
        s = R.choice((-1, 1)); q = R.uniform(.25, .9) * L; y = y0 + rise - sin(ang) * q + .12; p.add(blob((R.uniform(-W * .42, W * .42), y, z0 + s * (cos(ang) * q + .05)), (R.uniform(.3, .6), .1, R.uniform(.22, .4)), 1, .2, i), moss[1][i % len(moss[1])])
def gablefill(p, w, d, y0, rise, mat, inset=.0, boards=0, bm='woodD'):
    for s in (-1, 1):
        with p.at(s * (w / 2 - inset), y0, 0, ry=pi / 2): p.add(slab([(-d / 2, 0), (d / 2, 0), (0, rise)], .16), mat)
        for i in range(boards): z = (i + .5) / boards * d - d / 2; h = rise * (1 - abs(z) / (d / 2)); p.add(box((s * (w / 2 - inset + .09), y0 + h / 2 - .06, z), (.06, max(.1, h - .1), .07)), bm)
def stonebase(p, w, d, h, y0=-.8, mat='stone', n=0):
    p.add(cbox((0, (h + y0) / 2, 0), (w, h - y0, d), .14, taper=.98), mat); R = p.rnd
    for i in range(n):
        a = R.choice((0, 1, 2, 3)); u = R.uniform(-.42, .42); hh = R.uniform(.05, max(.06, h - .15)); q = (u * w, hh, d / 2 * .99) if a == 0 else (u * w, hh, -d / 2 * .99) if a == 1 else (w / 2 * .99, hh, u * d) if a == 2 else (-w / 2 * .99, hh, u * d); p.add(box(q, (R.uniform(.3, .55), R.uniform(.18, .3), .1) if a < 2 else (.1, R.uniform(.18, .3), R.uniform(.3, .55))), R.choice(('stoneL', 'stoneD')))
def chimney(p, x, z, top, w=.85, mat='stone', y0=-.4):
    R = p.rnd; y = y0; i = 0
    while y < top: h = min(R.uniform(.34, .5), top - y + .01); k = w * R.uniform(.94, 1.05) * (1 - .12 * (y - y0) / (top - y0)); p.add(cbox((x + R.uniform(-.02, .02), y + h / 2, z + R.uniform(-.02, .02)), (k, h, k), .1), mat if i % 3 else 'stoneL'); y += h; i += 1
    p.add(cbox((x, top + .07, z), (w * 1.12, .16, w * 1.12), .08), 'stoneL'); p.add(lathe([(.17, 0), (.14, .3)], 7, (x, top + .15, z)), 'stoneD'); p.point('smoke', (x, top + .6, z))
def steps(p, z, n, w=1.3, mat='stoneL', h=.17):
    for i in range(n): p.add(cbox((0, h * (n - i) - h / 2 - .1, z + i * .28), (w + i * .1, h + .2, .34), .04), mat)
def pot(p, x, z, k=1., mat='pot', y=0): p.add(lathe([(.14 * k, 0), (.27 * k, .2 * k), (.3 * k, .38 * k), (.2 * k, .58 * k), (.13 * k, .64 * k), (.17 * k, .72 * k)], 9, (x, y, z)), mat); p.add(lathe([(.13 * k, .7 * k), (.0, .69 * k)], 9, (x, y, z)), 'black')
def dims(p, w, d, eave, rise, hw, hd, flat=0, **k): p.meta.update(w=w, d=d, eave=round(eave, 2), rise=round(rise, 2), hw=hw, hd=hd, flat=flat, **k)

# ---------------------------------------------------------------- pine: log cabins under mossy roofs
def pine():
    p = Part('pine_h1', 'pine village'); w, d = 5.8, 4.8; stonebase(p, w + .5, d + .5, .38, n=9); e = logwall(p, w, d, .34, 8); rise = 2.9; shakes(p, w + .5, d + .7, e - .12, rise, 8, ('shake', 'shakeL', 'shake'), moss=(9, ('moss', 'mossD'))); gablefill(p, w, d + .3, e - .1, rise - .15, 'plank', boards=7)
    door(p, -.9, .36, d / 2 + .16, col='woodL'); window(p, 1.35, 1.75, d / 2 + .16, shut='mossD'); window(p, 0, 1.75, -d / 2 - .16, ry=pi, shut='mossD'); window(p, -w / 2 - .16, 1.75, 0, ry=-pi / 2); window(p, -w / 2 - .1, e + .85, 0, .55, .6, ry=-pi / 2); window(p, w / 2 + .1, e + .85, 0, .55, .6, ry=pi / 2)
    chimney(p, w / 2 + .5, -.6, e + rise + .5); steps(p, d / 2 + .42, 2)
    for x in (-1.95, .15): p.add(rod((x, -.2, d / 2 + 1.5), (x, 2.45, d / 2 + 1.5), .11, .1, 7), 'log'); p.add(rod((x, 1.9, d / 2 + 1.5), (x + (.5 if x < 0 else -.5), 2.42, d / 2 + 1.5), .06, .06, 5), 'woodD')
    for i in range(4): p.add(box((-.9 + (i - 1.5) * .62, 2.72 - .0, d / 2 + .95), (.6, .08, 1.6), (.3, 0, 0)), ('shake', 'shakeL')[i % 2])
    p.add(rod((-2.2, 2.5, d / 2 + 1.5), (.4, 2.5, d / 2 + 1.5), .09, .09, 6), 'log'); lantern(p, .15, 1.95, d / 2 + 1.72, arm=(0, -.22))
    for s in (-1, 1): p.add(tube([(-.9 + s * .08, 2.72, d / 2 + .24), (-.9 + s * .4, 2.98, d / 2 + .34), (-.9 + s * .52, 3.3, d / 2 + .3)], [.04, .035, .01], 5), 'antler'); p.add(rod((-.9 + s * .4, 2.98, d / 2 + .34), (-.9 + s * .3, 3.2, d / 2 + .42), .03, .008, 4), 'antler')
    for r in range(3):
        for i in range(5 - r): p.add(rod((-w / 2 - .95, .14 + r * .25, -.9 + i * .29 + r * .145), (-w / 2 - .4, .14 + r * .25, -.9 + i * .29 + r * .145), .13, .13, 7), 'logend' if False else 'log')
    dims(p, w, d, e, rise, 3.55, 2.75)
    # A-frame: the roof is the house
    p = Part('pine_h2', 'pine village'); w, d = 6.4, 5.4; stonebase(p, w + .2, d - .2, .34, n=8); rise = 5.0; shakes(p, w - .6, d + .1, .42, rise, 12, ('shake', 'shakeL', 'shake', 'shake'), oh=.35, ox=.35, moss=(12, ('moss', 'mossD')))
    for s in (-1, 1):
        with p.at(s * (w / 2 - .45), .34, 0, ry=pi / 2): p.add(slab([(-d / 2 + .1, 0), (d / 2 - .1, 0), (0, rise - .2)], .18), 'plank')
        for i in range(9): z = (i - 4) * .56; h = (rise - .3) * (1 - abs(z) / (d / 2)); p.add(box((s * (w / 2 - .34), .34 + h / 2, z), (.05, h, .07)), 'woodD')
        for q in (-1, 1): a = math.atan2(rise, d / 2); p.add(box((s * (w / 2 - .02), .4 + rise * .5 + .35, q * d * .25 - q * .06), (.16, math.hypot(rise, d / 2) + 1.6, .2), (-q * (pi / 2 - a), 0, 0)), 'woodD')
        p.add(blob((s * (w / 2 + .02), rise + .2, 0), (.14, .22, .22), 1, .05, 2), 'red')
    door(p, w / 2 - .34, .36, 0, 1.05, 2.0, ry=pi / 2, col='redD'); window(p, w / 2 - .32, 3.15, 0, .7, .8, ry=pi / 2); window(p, -w / 2 + .32, 1.5, 0, .8, .8, ry=-pi / 2); window(p, w / 2 - .33, 1.35, 1.45, .5, .6, ry=pi / 2); window(p, w / 2 - .33, 1.35, -1.45, .5, .6, ry=pi / 2)
    chimney(p, -1.4, -.75, rise + .9, .8, y0=2.2); lantern(p, w / 2 + .1, 2.55, .95, arm=(-.4, 0))
    for i in range(2): p.add(cbox((w / 2 + .1 + i * .28, .22 - i * .16, 0), (.4, .3, 1.5), .05), 'stoneL')
    M = Euler((0, -pi / 2, 0)).to_matrix(); p.V = [M @ v for v in p.V]; p.pts = {k: [[round(c, 3) for c in M @ Vector(q)] for q in L] for k, L in p.pts.items()}
    dims(p, d, w, .5, rise, 2.75, 3.3, across=1)
    # the lodge: stone below, logs above, a balcony
    p = Part('pine_h3', 'pine village'); w, d = 6.2, 5.0; stonebase(p, w, d, 2.6, n=26); p.add(cbox((0, 2.68, .1), (w + .7, .24, d + .9), .05), 'woodD')
    with p.at(0, 0, .1): e = logwall(p, w + .1, d + .1, 2.8, 6)
    rise = 2.7; shakes(p, w + .7, d + .9, e - .12, rise, 8, ('shake', 'shakeL'), z0=.1, moss=(7, ('moss', 'mossD')))
    with p.at(0, 0, .1): gablefill(p, w + .1, d + .4, e - .1, rise - .15, 'plank', boards=7)
    door(p, 1.2, .1, d / 2 + .02, 1.15, 2.1, col='redD', frame='stoneD'); window(p, -1.4, 1.4, d / 2 + .02, .6, .7, frame='stoneD'); steps(p, d / 2 + .3, 1, 1.4)
    for x in (-1.6, 0, 1.6): window(p, x, 4.0, d / 2 + .33, .7, .85, shut='red')
    window(p, -w / 2 - .22, 4.0, .1, ry=-pi / 2); window(p, w / 2 + .22, 4.0, .1, ry=pi / 2); window(p, 0, 4.0, -d / 2 - .15, ry=pi)
    p.add(box((0, 2.78, d / 2 + 1.05), (w + .5, .12, 1.3)), 'plank')
    for i in range(6): p.add(rod((-3.2 + i * 1.28, 2.8, d / 2 + 1.62), (-3.2 + i * 1.28, 3.65, d / 2 + 1.62), .055, .05, 5), 'log')
    for y in (3.25, 3.65): p.add(rod((-3.35, y, d / 2 + 1.62), (3.35, y, d / 2 + 1.62), .055, .055, 5), 'log')
    for x in (-3.0, 3.0): p.add(rod((x, -.3, d / 2 + 1.5), (x, 2.75, d / 2 + 1.5), .14, .13, 7), 'log')
    chimney(p, -w / 2 - .5, -.7, e + rise + .4, .95); lantern(p, .2, 2.15, d / 2 + .5, arm=(0, -.45)); dims(p, w, d, e, rise, 3.75, 2.9)
    p = Part('pine_well', 'pine village', r=1.15); p.add(lathe([(1.08, -.4), (1.12, .35), (1.04, .8), (.82, .8), (.8, .3)], 10, wob=.03, seed=2), 'stone'); p.add(lathe([(.82, .5), (0, .5)][::-1] if False else [(.82, .48), (.8, .5)], 10), 'blueD')
    for s in (-1, 1): p.add(rod((s * 1.0, 0, 0), (s * .95, 2.3, 0), .1, .09, 6), 'log')
    p.add(rod((-1.05, 1.75, 0), (1.25, 1.75, 0), .08, .08, 7), 'woodL'); p.add(rod((0, 1.7, 0), (0, 1.05, 0), .02, .02, 4), 'rope'); p.add(lathe([(.14, 0), (.18, .28)], 8, (0, .8, 0)), 'wood'); shakes(p, 1.6, 1.7, 2.15, .8, 3, ('shake', 'shakeL'), oh=.2, ox=.3, t=.06, moss=(3, ('moss',)))
    p = Part('woodstack', 'pine village', r=.0)
    for r in range(4):
        for i in range(7 - (r % 2)): p.add(rod((-.55, .16 + r * .27, -.95 + i * .31 + (r % 2) * .15), (.55, .16 + r * .27, -.95 + i * .31 + (r % 2) * .15), .15, .15, 7), 'log' if (r + i) % 3 else 'barkG'); x = .56; p.add(rod((x, .16 + r * .27, -.95 + i * .31 + (r % 2) * .15), (x + .02, .16 + r * .27, -.95 + i * .31 + (r % 2) * .15), .12, .12, 7), 'logend')
    for z in (-1.15, 1.12): p.add(rod((0, -.1, z), (0, 1.35, z), .06, .05, 5), 'wood')
    p = Part('chopblock', 'pine village', r=.45); p.add(lathe([(.4, 0), (.36, .55)], 9), 'log'); p.add(lathe([(.34, .55), (.32, .565)], 9), 'logend'); p.add(rod((.02, .6, 0), (.55, 1.15, .1), .035, .03, 5), 'woodL'); p.add(box((-.02, .62, 0), (.26, .17, .06), (0, .2, .75)), 'iron')
    for a, d_ in ((.5, .8), (2.1, .75), (3.9, .9), (5.2, .7)): p.add(tube([(sin(a) * d_, .1, cos(a) * d_), (sin(a) * d_ + .35, .1, cos(a) * d_ + .12)], .11, 5), 'logend')
    p = Part('lanternpost', 'pine village', r=.4)  # a carved pine trunk with antlers and a big lantern
    p.add(lathe([(.55, -.3), (.36, .3), (.27, .7), (.3, 1.0), (.24, 1.1), (.24, 2.1), (.3, 2.2), (.27, 2.5), (.2, 2.6), (.2, 3.0)], 8), 'log')
    for y in (1.05, 1.35, 1.65, 1.95): p.add(lathe([(.25, y - .05), (.285, y), (.25, y + .05)], 8), 'redD' if y in (1.05, 1.95) else 'gold')
    for i in range(8): a = TAU * i / 8; p.add(box((sin(a) * .245, 1.5, cos(a) * .245), (.09, .09, .05), (0, a, pi / 4)), 'white')
    for s in (-1, 1): p.add(tube([(s * .15, 2.75, 0), (s * .55, 2.95, .05), (s * .8, 3.4, 0)], [.06, .05, .012], 6), 'antler'); p.add(rod((s * .55, 2.95, .05), (s * .5, 3.35, .12), .04, .01, 5), 'antler')
    p.add(cbox((0, 3.05, 0), (.62, .1, .62), .1), 'woodD'); p.add(box((0, 3.38, 0), (.36, .52, .36)), 'lamp'); p.point('lamp', (0, 3.4, 0)); [p.add(box((sx * .21, 3.38, sz * .21), (.06, .56, .06)), 'woodD') for sx in (-1, 1) for sz in (-1, 1)]; p.add(lathe([(.48, 3.64), (.05, 4.02), (0, 4.2)], 4, rot=pi / 4), 'shake')

# ---------------------------------------------------------------- marsh: reed-roofed huts on stilts
def reedroof(p, w, d, y0, rise, ridge, seed, oh=.55, mats=('reedroof', 'reedroofD')):
    """a thick hipped thatch with a ragged edge; ridge: length left at the top"""
    R = random.Random(seed); lay = 3
    for k in range(lay):
        t0 = k / lay; t1 = (k + 1.18) / lay; t1 = min(t1, 1.0); hw = lambda t: (w / 2 + oh) * (1 - t) + ridge / 2 * t; hd = lambda t: (d / 2 + oh) * (1 - t) + .1 * t; n = 5; low, up = [], []
        for (ax, az), (bx, bz) in (((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))):
            for i in range(n):
                u = i / n; sx, sz = ax + (bx - ax) * u, az + (bz - az) * u; rr = R.uniform(-.1, .07); low.append(V(sx * (hw(t0) + .1), y0 + rise * t0 + rr - .02, sz * (hd(t0) + .1))); up.append(V(sx * hw(t1), y0 + rise * t1 + .16, sz * hd(t1)))
        m = len(low); v = low + up + [q + V(0, -.22, 0) - V(q.x, 0, q.z).normalized() * .14 for q in low]; f = [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)] + [(2 * m + i, 2 * m + (i + 1) % m, (i + 1) % m, i) for i in range(m)]
        if k == lay - 1: f.append(tuple(m + i for i in range(m)))
        f.append(tuple(2 * m + i for i in range(m))[::-1]); p.add((v, f), mats[k % 2])
    p.add(rod((-ridge / 2 - .35, y0 + rise + .22, 0), (ridge / 2 + .35, y0 + rise + .22, 0), .2, .2, 7), mats[1])
    for x in (-ridge / 2, 0, ridge / 2): p.add(rod((x - .18, y0 + rise - .12, .42), (x + .1, y0 + rise + .62, -.12), .04, .035, 4), 'wood'); p.add(rod((x - .18, y0 + rise - .12, -.42), (x + .1, y0 + rise + .62, .12), .04, .035, 4), 'wood')
def wattle(p, w, d, y0, h, seed):
    R = random.Random(seed); p.add(box((0, y0 + h / 2, 0), (w, h, d)), 'wattleD')
    for ax in (0, 1):
        L = w if ax == 0 else d; n = int(L / .34)
        for s in (-1, 1):
            for i in range(n): u = (i + .5) / n * L - L / 2; o = (d if ax == 0 else w) / 2 + .03; k = R.uniform(-.03, .03); p.add(box((u, y0 + h / 2 + k, s * o) if ax == 0 else (s * o, y0 + h / 2 + k, u), (L / n - .05, h, .08) if ax == 0 else (.08, h, L / n - .05)), 'wattle' if (i * 7 + s) % 3 else 'woodG')
            for yy in (.35, .72): p.add(rod((-L / 2, y0 + h * yy, s * (o + .06)), (L / 2, y0 + h * yy, s * (o + .06)), .045, .045, 5) if ax == 0 else rod((s * (o + .06), y0 + h * yy, -L / 2), (s * (o + .06), y0 + h * yy, L / 2), .045, .045, 5), 'wood')
    for sx in (-1, 1):
        for sz in (-1, 1): p.add(rod((sx * w / 2, y0 - .1, sz * d / 2), (sx * w / 2, y0 + h + .1, sz * d / 2), .12, .11, 6), 'woodD')
def deck(p, x0, x1, z0, z1, y, posts=(3, 2), seed=1, rail=()):
    R = random.Random(seed); n = int((x1 - x0) / .36)
    for i in range(n): p.add(box((x0 + (i + .5) * (x1 - x0) / n, y - .05 + R.uniform(-.015, .015), (z0 + z1) / 2 + R.uniform(-.06, .06)), ((x1 - x0) / n - .03, .09, z1 - z0 + R.uniform(-.1, .12))), R.choice(('woodG', 'plank', 'woodG')))
    for z in (z0 + .15, z1 - .15): p.add(rod((x0 - .1, y - .2, z), (x1 + .1, y - .2, z), .09, .09, 6), 'wood')
    for i in range(posts[0]):
        for j in range(posts[1]): x = x0 + .15 + i * (x1 - x0 - .3) / (posts[0] - 1); z = z0 + .15 + j * (z1 - z0 - .3) / (posts[1] - 1); p.add(rod((x + R.uniform(-.12, .12), -1.9, z + R.uniform(-.12, .12)), (x, y - .05, z), .13, .11, 7), 'woodD'); p.add(lathe([(.17, 0), (.16, .3)], 7, (x, -.25, z)), 'mossD')
    for a, b in rail:
        a, b = V(*a), V(*b); m = max(1, int((b - a).length / 1.1))
        for i in range(m + 1): q = a.lerp(b, i / m); p.add(rod(q, q + V(R.uniform(-.03, .03), .85, R.uniform(-.03, .03)), .045, .04, 5), 'wood')
        p.add(tube([a + V(0, .82, 0), a.lerp(b, .5) + V(0, .76, 0), b + V(0, .82, 0)], .03, 5), 'rope')
def marsh():
    for nm, w, d, sd in (('marsh_h1', 4.8, 4.0, 3), ('marsh_h3', 6.2, 4.2, 8)):
        p = Part(nm, 'marsh village'); y = 1.25; deck(p, -w / 2 - .5, w / 2 + .5, -d / 2 - .4, d / 2 + 1.5, y, (4, 3), sd, rail=(((-w / 2 - .4, y, d / 2 + 1.4), (-.9, y, d / 2 + 1.4)), ((.9, y, d / 2 + 1.4), (w / 2 + .4, y, d / 2 + 1.4)), ((w / 2 + .4, y, d / 2 + 1.4), (w / 2 + .4, y, d / 2)), ((-w / 2 - .4, y, d / 2 + 1.4), (-w / 2 - .4, y, d / 2))))
        wattle(p, w, d, y, 2.3, sd); rise = 2.5; reedroof(p, w, d, y + 2.2, rise, w * .45, sd, oh=.7); door(p, -.6, y, d / 2 + .1, .95, 1.85, col='blue'); window(p, w / 2 - 1.05, y + 1.25, d / 2 + .1, .65, .7, sill='woodD', shut='blueD'); window(p, 0, y + 1.25, -d / 2 - .1, .7, .7, ry=pi, sill='woodD'); window(p, w / 2 + .1, y + 1.25, 0, .6, .7, ry=pi / 2, sill='woodD'); window(p, -w / 2 - .1, y + 1.25, 0, .6, .7, ry=-pi / 2, sill='woodD')
        for i in range(5): p.add(box((0, y - .12 - i * .27, d / 2 + 1.62 + i * .27), (1.2, .07, .26)), 'woodG')
        for s in (-1, 1): p.add(rod((s * .62, y - .1, d / 2 + 1.5), (s * .62, -.25, d / 2 + 2.95), .06, .06, 5), 'wood')
        lantern(p, .45, y + 1.75, d / 2 + .5, arm=(0, -.4)); lantern(p, -w / 2 - .4, y + 1.0, d / 2 + 1.4, .9)
        p.add(tube([(w * .2, y + 2.2 + rise * .55, -d * .2), (w * .2, y + 2.2 + rise * 1.2, -d * .2)], [.2, .17], 7), 'stoneD'); p.point('smoke', (w * .2, y + 2.2 + rise * 1.3, -d * .2))
        for i in range(3): p.add(rod((w / 2 + .42, y + 1.6 - i * .02, -d / 2 + .5 + i * .5), (w / 2 + .46, y + 1.1, -d / 2 + .5 + i * .5), .015, .015, 3), 'rope'); p.add(blob((w / 2 + .46, y + .95, -d / 2 + .5 + i * .5), (.05, .2, .1), 1, .05, i), 'fishb')
        p.add(rod((w / 2 + .42, y + 1.62, -d / 2 + .2), (w / 2 + .42, y + 1.62, -d / 2 + 1.8), .03, .03, 4), 'wood')
        if nm == 'marsh_h3':
            with p.at(-w / 2 - 1.2, 0, -.2, ry=.1): deck(p, -1.1, 1.1, -1.2, 1.2, .75, (2, 2), 5); wattle(p, 1.7, 1.7, .75, 1.5, 6); reedroof(p, 1.7, 1.7, 2.2, 1.3, .3, 9, .4)
        dims(p, w, d, y + 2.2, rise, w / 2 + .55 + (1.0 if nm == 'marsh_h3' else 0), d / 2 + .5, y0=y, front=1.6)
    p = Part('marsh_h2', 'marsh village'); y = 1.1; R = 2.35
    p.add(lathe([(R + .95, y - .14), (R + 1.0, y)], 12, wob=.05, seed=1), 'plank')
    for i in range(8): a = TAU * i / 8 + .2; p.add(rod((sin(a) * (R + .75), -1.9, cos(a) * (R + .75)), (sin(a) * (R + .6), y, cos(a) * (R + .6)), .13, .11, 7), 'woodD'); p.add(lathe([(.18, 0), (.16, .3)], 7, (sin(a) * (R + .75), -.25, cos(a) * (R + .75))), 'mossD')
    p.add(lathe([(R, y), (R + .06, y + 1.0), (R, y + 2.1)], 12), 'wattleD')
    for i in range(36): a = TAU * i / 36; p.add(box((sin(a) * (R + .06), y + 1.05, cos(a) * (R + .06)), (.34, 2.1, .08), (0, a, 0)), 'wattle' if i % 3 else 'woodG')
    for yy in (.6, 1.5): p.add(lathe([(R + .1, y + yy - .05), (R + .15, y + yy), (R + .1, y + yy + .05)], 14), 'wood')
    for k, (r0, y0, r1, y1) in enumerate(((R + .95, 1.9, R * .72, 3.0), (R * .95, 2.75, R * .42, 3.95), (R * .6, 3.7, .12, 4.9))):
        p.add(lathe([(r0 - .2, y + y0 - .16), (r0, y + y0), (r1, y + y1 + .12), (.0, y + y1 + .14)], 16, fn=lambda a, j: 1 + (.06 * sin(a * 8 + k * 2) if j == 1 else 0), wob=.05, seed=k), ('reedroof', 'reedroofD', 'reedroof')[k])
    p.add(tube([(0, y + 4.8, 0), (.05, y + 5.5, 0)], [.1, .02], 5), 'wood'); door(p, 0, y, R + .06, .95, 1.8, col='teal')
    for a in (1.5, -1.5, pi): window(p, sin(a) * (R + .08), y + 1.2, cos(a) * (R + .08), .55, .6, ry=a, sill='woodD')
    for i in range(4): p.add(box((0, y - .12 - i * .28, R + 1.1 + i * .28), (1.1, .07, .27)), 'woodG')
    for s in (-1, 1): p.add(rod((s * .57, y - .1, R + .95), (s * .57, -.2, R + 2.15), .06, .06, 5), 'wood')
    lantern(p, .85, y + 1.6, R + .45, arm=(-.05, -.42)); p.point('smoke', (0, y + 5.4, 0)); dims(p, 4.6, 4.6, y + 1.9, 3.0, 2.75, 2.75, y0=y, front=1.5)
    p = Part('marsh_well', 'marsh village', r=1.15); deck(p, -1.5, 1.5, -1.5, 1.5, .28, (2, 2), 3); p.add(lathe([(.85, .2), (.88, 1.0), (.7, 1.0), (.68, .6)], 9), 'woodG'); p.add(lathe([(.7, .74), (.68, .76)], 9), 'blueD')
    for y in (.4, .82): p.add(lathe([(.9, y), (.92, y + .05), (.9, y + .1)], 9), 'iron')
    p.add(rod((-1.15, .2, 0), (-1.0, 2.5, 0), .1, .08, 6), 'wood'); p.add(rod((-1.7, 1.75, 0), (.75, 3.0, 0), .07, .05, 6), 'woodL'); p.add(rod((.6, 2.9, 0), (.1, 1.35, 0), .015, .015, 4), 'rope'); p.add(lathe([(.13, 0), (.17, .26)], 8, (.08, 1.08, 0)), 'wood'); p.add(rock((-1.75, 1.6, 0), .26, 4, 1), 'stone')
    p = Part('punt', 'marsh village', r=.0)  # a flat boat
    n = 9; v = []; f = []
    for i in range(n): z = -2.0 + i * .5; t = abs(i - 4) / 4; ww = .52 * (1 - t ** 3 * .75); y0 = .02 + t ** 2.4 * .42; h = .36; v += [V(-ww * .75, y0, z), V(-ww, y0 + h, z), V(-ww + .08, y0 + h, z), V(-ww * .7 + .05, y0 + .07, z), V(ww * .7 - .05, y0 + .07, z), V(ww - .08, y0 + h, z), V(ww, y0 + h, z), V(ww * .75, y0, z)]
    for i in range(n - 1):
        for k in range(8): a, b = i * 8 + k, i * 8 + (k + 1) % 8; f.append((a, a + 8, b + 8, b))
    f.append(tuple(range(8))); f.append(tuple((n - 1) * 8 + k for k in range(8))[::-1]); p.add((v, f), 'woodG')
    for z in (-.8, .7): p.add(box((0, .33, z), (.86, .05, .24)), 'plank')
    p.add(rod((.25, .42, -1.9), (.32, .52, 1.9), .03, .03, 5), 'woodL'); p.add(blob((-.1, .2, -.1), (.25, .14, .35), 1, .2, 2), 'net')
    p = Part('netrack', 'marsh village', r=.0)
    for x in (-1.3, 1.3): p.add(rod((x, -.5, -.35), (x, 1.9, .05), .055, .045, 5), 'wood'); p.add(rod((x, -.5, .45), (x, 1.9, -.05), .055, .045, 5), 'wood')
    p.add(rod((-1.5, 1.82, 0), (1.5, 1.82, 0), .05, .05, 5), 'wood')
    for i in range(9): x = -1.15 + i * .29; p.add(strip([(x, 1.8, .02), (x + .05, 1.1, .1 + .08 * sin(i)), (x, .55 + .12 * (i % 2), .05)], .018, up=(0, 0, 1), taper=False), 'net', True)
    for k in range(5): y = 1.6 - k * .22; p.add(strip([(-1.2, y, .04), (0, y - .08, .12), (1.2, y, .04)], .014, up=(0, 0, 1), taper=False), 'net', True)
    for i in range(4): p.add(blob((-1.0 + i * .66, .52, .08), .07, 1, 0, 1), 'red')
    p = Part('boardwalk', 'marsh village'); deck(p, -.75, .75, -2.0, 2.0, .3, (2, 3), 7)

# ---------------------------------------------------------------- desert: adobe, flat roofs, awnings
def adobe(p, c, d, mat='adobe', b=.28, taper=.955, parapet=True, vigas=True, seed=1):
    """a mud-brick block with rounded corners, a parapet and beam ends"""
    R = random.Random(seed); x, y, z = c; w, h, dd = d; p.add(cbox((x, y + h / 2, z), (w, h, dd), b, taper=taper), mat)
    if parapet:
        k = taper; ring = lambda o, yy: [(x + sx * (w * k / 2 + o), yy, z + sz * (dd * k / 2 + o)) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for sx in (-1, 1): p.add(cbox((x + sx * (w * k / 2 - .13), y + h + .16, z), (.28, .4, dd * k + .02), .06), mat + 'L' if mat == 'adobe' else mat)
        for sz in (-1, 1): p.add(cbox((x, y + h + .16, z + sz * (dd * k / 2 - .13)), (w * k + .02, .4, .28), .06), mat + 'L' if mat == 'adobe' else mat)
        for sx in (-1, 1):
            for sz in (-1, 1): p.add(cbox((x + sx * (w * k / 2 - .14), y + h + .3, z + sz * (dd * k / 2 - .14)), (.42, .66, .42), .1, taper=.8), mat)
    if vigas:
        n = int(w / .75)
        for i in range(n): u = (i + .5) / n * (w - .5) - (w - .5) / 2; [p.add(rod((x + u, y + h - .32, z + s * (dd / 2 * taper - .1)), (x + u, y + h - .32, z + s * (dd / 2 + .32)), .085, .08, 6), 'woodL') for s in (-1, 1)]
def recess(p, x, y, z, w=.6, h=.75, ry=0, col='blue'):
    with p.at(x, y, z, ry=ry): p.add(box((0, 0, 0), (w, h, .05)), 'win'); p.add(box((0, h / 2 + .08, .06), (w + .4, .16, .22)), 'woodL'); [p.add(box((s * w / 2, 0, .04), (.07, h, .1)), col) for s in (-1, 1)]; [p.add(box(((i - 1) * w / 3, 0, .06), (.04, h, .04)), 'woodD') for i in range(3)]; p.add(box((0, -h / 2 - .04, .06), (w + .2, .08, .2)), 'adobeL')
def awning(p, x, z, w, d, y0, y1, a='stripeA', b='stripeB'):
    n = max(3, int(w / .42))
    for i in range(n):
        u = x - w / 2 + (i + .5) * w / n; ww = w / n / 2; pts = [V(u, y1, z), V(u, (y0 + y1) / 2 - .1, z + d * .5), V(u, y0, z + d), V(u, y0 - .22, z + d + .02)]; p.add(strip(pts, ww, up=(0, 1, .01), taper=False), a if i % 2 else b, True)
    for s in (-1, 1): p.add(rod((x + s * (w / 2 - .08), -.2, z + d - .08), (x + s * (w / 2 - .08), y0 + .03, z + d - .08), .055, .05, 6), 'woodL')
def desert():
    p = Part('desert_h1', 'desert village'); w, d = 5.4, 4.6; adobe(p, (0, -.6, 0), (w, 3.7, d), seed=1); zf = d / 2 - .02; door(p, -.9, .05, zf - .02, 1.0, 2.0, col='blue', frame='woodL'); recess(p, 1.3, 1.6, zf - .0); recess(p, 0, 1.6, -zf, ry=pi); recess(p, w / 2 - .03, 1.6, 0, ry=pi / 2); recess(p, -w / 2 + .03, 1.6, 0, ry=-pi / 2)
    awning(p, .9, zf, 2.6, 1.9, 2.15, 2.75); pot(p, -2.1, zf + .5, 1.0); pot(p, -2.55, zf + .15, .7, 'potD'); pot(p, 2.4, zf + .6, .8)
    for s in (-1, 1): p.add(rod((w / 2 + .55, -.2, -1.0 + s * .24), (w / 2 + .02, 3.65, -1.0 + s * .24), .045, .04, 5), 'woodL')
    for i in range(9): t = i / 9; p.add(rod((w / 2 + .53 - t * .5, .15 + t * 3.4, -1.28), (w / 2 + .53 - t * .5, .15 + t * 3.4, -.72), .03, .03, 4), 'wood')
    for i in range(4): p.add(blob((-1.4 + i * .3, 3.5, .4 - i * .5), (.22, .1, .22), 1, .15, i), ('apple', 'gold', 'pumpkin')[i % 3])
    p.add(box((-.95, 3.34, -.3), (1.9, .05, 2.4)), 'cloth'); lantern(p, -1.65, 2.05, zf + .4, arm=(0, -.4)); p.point('smoke', (1.6, 4.0, -1.2)); p.add(lathe([(.28, 0), (.22, .75), (.26, .8)], 8, (1.6, 3.1, -1.2)), 'adobeD'); dims(p, w, d, 3.1, .5, w / 2 + .15, d / 2 + .15, 1)
    p = Part('desert_h2', 'desert village'); w, d = 6.4, 5.0; adobe(p, (0, -.6, 0), (w, 3.6, d), seed=2); adobe(p, (-1.1, 2.95, -.7), (3.9, 2.6, 3.4), 'adobe', seed=3); zf = d / 2 - .02
    door(p, 1.4, .05, zf - .02, 1.05, 2.05, col='teal', frame='woodL'); recess(p, -1.3, 1.6, zf, .8, .8, col='teal'); door(p, -.5, 3.05, .97, .85, 1.75, col='teal', frame='woodL'); recess(p, -2.0, 4.35, .98, .55, .65, col='teal'); recess(p, -w / 2 + .03, 1.6, .4, ry=-pi / 2, col='teal'); recess(p, 0, 1.6, -zf, ry=pi, col='teal'); recess(p, -1.1, 4.3, -2.38, .55, .65, ry=pi, col='teal'); recess(p, w / 2 - .03, 1.6, 1.3, ry=pi / 2, col='teal')
    for i in range(10): p.add(cbox((w / 2 + .42, -.2 + i * .165, 1.9 - i * .42), (.95, .5 + i * .33, .43), .03), 'adobeL' if i % 2 else 'adobe')
    awning(p, 1.7, -.6, 2.4, 1.9, 4.3, 5.0, 'indigo', 'stripeB') if False else None
    for x, z in ((.9, 1.9), (2.7, 1.9), (.9, -1.9), (2.7, -1.9)): p.add(rod((x, 2.9, z), (x, 5.0, z), .05, .045, 5), 'woodL')
    for i in range(8): p.add(strip([(.7 + i * .3, 5.02, -2.1), (.7 + i * .3, 4.86, 0), (.7 + i * .3, 5.02, 2.1)], .15, taper=False), 'indigo' if i % 2 else 'stripeB', True)
    pot(p, 2.8, zf + .55, 1.1); pot(p, 2.35, zf + .85, .7, 'potD'); lantern(p, .55, 2.1, zf + .4, arm=(0, -.4)); p.point('smoke', (-2.3, 6.3, -1.6)); p.add(lathe([(.28, 0), (.2, .7), (.25, .76)], 8, (-2.3, 5.5, -1.6)), 'adobeD'); dims(p, w, d, 3.0, 2.4, w / 2 + .5, d / 2 + .15, 1)
    p = Part('desert_h3', 'desert village'); R = 2.5; p.add(cbox((0, 1.1, 0), (5.4, 3.4, 5.2), .5, taper=.95), 'plaster'); p.add(lathe([(R, 2.75), (R + .06, 3.0), (R * .98, 3.4), (R * .84, 4.1), (R * .55, 4.75), (R * .2, 5.05), (0, 5.1)], 16), 'adobeL'); p.add(lathe([(R + .02, 2.9), (R + .13, 2.98), (R + .02, 3.08)], 16), 'blue'); p.add(lathe([(.1, 5.05), (.16, 5.2), (.05, 5.35), (.09, 5.45), (0, 5.75)], 8), 'gold')
    with p.at(2.05, 0, -1.75): p.add(cbox((0, 2.8, 0), (1.3, 6.8, 1.3), .12, taper=.86), 'plaster'); [p.add(box((sin(a) * .57, 5.35, cos(a) * .57), (.5, 1.1, .06), (0, a, 0)), 'woodD') for a in (0, pi / 2, pi, -pi / 2)]; p.add(cbox((0, 6.25, 0), (1.45, .18, 1.45), .1), 'blue'); p.add(lathe([(.62, 6.3), (.5, 6.7), (.2, 6.95), (0, 7.0)], 10), 'adobeL')
    zf = 2.55; door(p, 0, .05, zf, 1.1, 2.1, col='blue', frame='adobeL'); [recess(p, s * 1.65, 1.6, zf, .55, .8) for s in (-1, 1)]; recess(p, -2.65, 1.6, 0, ry=-pi / 2); recess(p, 2.65, 1.6, .6, ry=pi / 2); recess(p, -.6, 1.6, -zf, ry=pi)
    for i in range(9): a = (i / 8 - .5) * 2.1; p.add(box((sin(a) * .9, 2.2 + cos(a) * .62 - .3, zf + .1), (.24, .2, .14), (0, 0, -a)), 'blue' if i % 2 else 'plaster')
    pot(p, 1.0, zf + .6, 1.0); pot(p, -1.0, zf + .6, 1.0); [p.add(strip(bez((s, .7, zf + .6), (s + .1, 1.4, zf + .6), (s + sin(k * 1.05) * .45, 1.25, zf + .6 + cos(k * 1.05) * .45), 4), .05), 'palm', True) for s in (-1, 1) for k in range(6)]
    lantern(p, -.85, 2.15, zf + .4, arm=(0, -.4)); p.point('smoke', (2.05, 7.2, -1.75)); dims(p, 5.4, 5.2, 2.9, 2.2, 2.85, 2.7, 1)
    p = Part('desert_well', 'desert village', r=1.2); p.add(lathe([(1.25, -.3), (1.2, .6), (1.28, .72), (.95, .74), (.9, .3)], 12), 'adobeL'); p.add(lathe([(.93, .46), (.9, .48)], 12), 'teal'); p.add(lathe([(1.215, .3), (1.24, .36), (1.21, .42)], 12), 'blue')
    for x in (-1.2, 1.2):
        for z in (-1.2, 1.2): p.add(rod((x, -.2, z), (x * .95, 2.6, z * .95), .07, .06, 6), 'woodL')
    for i in range(8): u = -1.3 + (i + .5) * 2.6 / 8; p.add(strip([(u, 2.3, -1.45), (u, 2.95, 0), (u, 2.3, 1.45)], .165, taper=False), 'stripeA' if i % 2 else 'stripeB', True)
    p.add(rod((-1.15, 2.1, 0), (1.15, 2.1, 0), .05, .05, 6), 'woodL'); p.add(rod((.1, 2.1, 0), (.1, 1.2, 0), .015, .015, 4), 'rope'); pot(p, .1, 0, .6, 'pot', .82); pot(p, 1.65, .5, .9); pot(p, 1.5, 1.0, .6, 'potD')
    p = Part('stall', 'desert village', r=.0)
    p.add(cbox((0, .45, 0), (2.4, .9, .9), .05), 'woodL'); p.add(box((0, .93, 0), (2.6, .07, 1.05)), 'plank')
    for x in (-1.2, 1.2):
        for z, h in ((.75, 2.1), (-.75, 2.5)): p.add(rod((x, -.1, z), (x, h, z), .05, .045, 5), 'wood')
    for i in range(7): u = -1.3 + (i + .5) * 2.6 / 7; p.add(strip([(u, 2.56, -.95), (u, 2.24, .15), (u, 2.05, .95), (u, 1.85, .98)], .19, taper=False), 'indigo' if i % 2 else 'stripeB', True)
    for i in range(12): p.add(blob((-1.0 + (i % 6) * .4, 1.04, -.18 + (i // 6) * .34), .1, 1, .05, i), ('apple', 'gold', 'pumpkin', 'cactus')[(i % 6) // 2 if i < 6 else 3 - (i % 6) // 2])
    pot(p, 1.65, .2, .9)
    p = Part('potset', 'desert village', r=.5); pot(p, 0, 0, 1.2); pot(p, .55, .3, .8, 'potD'); pot(p, .1, .62, .6); p.add(lathe([(.3, 0), (.36, .25), (.33, .27)], 9, (-.6, 0, .35)), 'straw'); [p.add(blob((-.6 + sin(i * 2) * .16, .27, .35 + cos(i * 2) * .16), .11, 1, .05, i), 'gold') for i in range(4)]
    p = Part('rug', 'desert village'); p.add(box((0, .02, 0), (1.5, .03, 2.3)), 'stripeA'); p.add(box((0, .04, 0), (1.1, .02, 1.9)), 'indigo'); [p.add(box((0, .055, -.6 + i * .6), (.5, .012, .32), (0, pi / 4, 0)), 'gold') for i in range(3)]; [p.add(blob((.75, .16, -.5 + i * 1.0), (.3, .15, .3), 1, .05, i), ('teal', 'gold')[i]) for i in range(2)]

# ---------------------------------------------------------------- snow: stone and turf, tarred timber, deep snow roofs
def snowroof(p, w, d, y0, rise, t=.34, oh=.6, ox=.5, seed=1, z0=0):
    """a thick quilt of snow over a pitched roof, sagging at the eaves, with icicles"""
    R = random.Random(seed); hd = d / 2 + oh; W = w / 2 + ox; slope = rise / (d / 2); nx, nz = 8, 6; top, bot = [], []
    for j in range(nz + 1):
        u = j / nz * 2 - 1
        for i in range(nx + 1):
            x = -W + 2 * W * i / nx; z = u * hd; e = abs(u); y = y0 + rise - abs(z) * slope; th = t * (1.05 - .35 * (e > .95) + .18 * mnoise.noise(V(x * .7 + seed * 5, z * .8, 0))) + (.1 if e < .1 else 0); k = 1 if 0 < i < nx else .82; top.append(V(x * (1.0 if 0 < i < nx else 1.03), y + th * k - (.08 if e > .95 else 0), z0 + z * (1.03 if e > .95 else 1))); bot.append(V(x, y, z0 + z))
    m = nx + 1; f = []; n = len(top)
    for j in range(nz):
        for i in range(nx): a = j * m + i; f.append((a, a + m, a + m + 1, a + 1)); f.append((n + a, n + a + 1, n + a + m + 1, n + a + m))
    for i in range(nx): a = i; f.append((a, a + 1, n + a + 1, n + a)); a = nz * m + i; f.append((a + 1, a, n + a, n + a + 1))
    for j in range(nz): a = j * m; f.append((a + m, a, n + a, n + a + m)); a = j * m + nx; f.append((a, a + m, n + a + m, n + a))
    p.add((top + bot, f), 'snow')
    for s in (-1, 1):
        for i in range(12): x = R.uniform(-W * .95, W * .95); L = R.uniform(.12, .5); y = y0 + rise - hd * slope; p.add(lathe([(.0, -L), (.045, 0)], 4, (x, y + .02, z0 + s * (hd - .04))), R.choice(('ice', 'iceL')))
def fieldwall(p, w, d, h, y0=-.6, th=.0, seed=1, mat='stone'):
    p.add(cbox((0, (y0 + h) / 2, 0), (w, h - y0, d), .3, taper=.96), mat); R = random.Random(seed)
    for i in range(int((w + d) * h * 1.7)):
        a = R.choice((0, 1, 2, 3)); u = R.uniform(-.44, .44); y = R.uniform(0, h - .2); k = 1 - .04 * (y - y0) / (h - y0); s = (R.uniform(.35, .75), R.uniform(.22, .4)); m = R.choice(('stoneL', 'stoneD', 'stone', 'stoneL'))
        q = [(u * w, y, d / 2 * k), (u * w, y, -d / 2 * k), (w / 2 * k, y, u * d), (-w / 2 * k, y, u * d)][a]; p.add(cbox(q, (s[0], s[1], .14) if a < 2 else (.14, s[1], s[0]), .05), m)
def snow():
    p = Part('snow_h1', 'snow village'); w, d = 6.4, 4.8; fieldwall(p, w, d, 1.9, seed=3); rise = 2.5
    with p.at(0, 0, 0): gablefill(p, w - .3, d - .2, 1.85, rise, 'stave', boards=8, bm='staveL')
    p.add(box((0, 1.92, 0), (w + .2, .14, d + .2)), 'staveL'); a = math.atan2(rise, d / 2)
    for s in (-1, 1): L = math.hypot(rise, d / 2) + .55; q = L / 2; p.add(box((0, 1.95 + rise - sin(a) * q + .06, s * cos(a) * q), (w + .7, .24, L), (s * a, 0, 0)), 'turf')
    for s in (-1, 1):
        for q in (-1, 1): L = math.hypot(rise, d / 2) + 1.5; k = L / 2 - .75; p.add(box((s * (w / 2 + .4), 1.95 + rise - sin(a) * k + .1, q * cos(a) * k), (.13, .3, L), (q * a, 0, 0)), 'staveL')
        for q in (-1, 1): p.add(tube([(s * (w / 2 + .4), 1.95 + rise + .55, q * -.42), (s * (w / 2 + .4), 1.95 + rise + .85, q * -.6), (s * (w / 2 + .5), 1.95 + rise + .95, q * -.85)], [.08, .07, .02], 5), 'red')
    snowroof(p, w, d, 2.14, rise, .36, .55, .32, 2); door(p, -.7, .05, d / 2 - .02, 1.0, 1.75, col='red', frame='staveL'); window(p, 1.5, 1.15, d / 2 - .02, .55, .55, frame='staveL', shut='red'); window(p, w / 2 - .02, 2.75, 0, .55, .6, ry=pi / 2, frame='staveL'); window(p, -w / 2 + .02, 2.75, 0, .55, .6, ry=-pi / 2, frame='staveL'); window(p, 0, 1.15, -d / 2 + .02, .55, .55, ry=pi, frame='staveL')
    chimney(p, 1.7, -.7, 5.0, .75, y0=3.0); p.add(blob((1.7, 5.18, -.7), (.42, .12, .42), 1, .1, 1), 'snow') if False else None
    for i, (x, z, k) in enumerate(((-2.7, d / 2 + .3, .8), (2.6, d / 2 + .25, .6), (w / 2 + .3, -1.2, .9), (-w / 2 - .3, .8, .9), (0, -d / 2 - .3, 1.0))): p.add(blob((x, .0, z), (1.0 * k, .55 * k, .6 * k), 2, .12, i, -.1), 'snow')
    dims(p, w, d, 2.0, rise, w / 2 + .25, d / 2 + .25)
    p = Part('snow_h2', 'snow village'); w, d = 5.2, 5.0; fieldwall(p, w + .3, d + .3, .55, seed=5); p.add(box((0, 2.0, 0), (w, 3.0, d)), 'stave')
    for s in (-1, 1):
        for i in range(12): u = (i + .5) / 12 * w - w / 2; p.add(box((u, 2.0, s * (d / 2 + .03)), (w / 12 - .05, 3.0, .08)), 'staveL' if i % 2 else 'stave'); u = (i + .5) / 12 * d - d / 2; p.add(box((s * (w / 2 + .03), 2.0, u), (.08, 3.0, d / 12 - .05)), 'staveL' if i % 2 else 'stave')
        for q in (-1, 1): p.add(rod((s * w / 2, .4, q * d / 2), (s * w / 2, 3.6, q * d / 2), .17, .15, 8), 'staveL')
    # a low skirt roof all round, then the tall one
    for ry, W2, D2 in ((0, w, d), (pi / 2, d, w), (pi, w, d), (-pi / 2, d, w)):
        with p.at(0, 0, 0, ry=ry): p.add(([V(-W2 / 2 - .75, 2.75, D2 / 2 + .75), V(W2 / 2 + .75, 2.75, D2 / 2 + .75), V(W2 / 2 - .15, 3.65, D2 / 2 - .15), V(-W2 / 2 + .15, 3.65, D2 / 2 - .15), V(-W2 / 2 - .75, 2.58, D2 / 2 + .7), V(W2 / 2 + .75, 2.58, D2 / 2 + .7), V(-W2 / 2, 2.75, D2 / 2), V(W2 / 2, 2.75, D2 / 2)], [(0, 1, 2, 3), (4, 5, 1, 0), (6, 7, 5, 4)]), 'staveL'); p.add(([V(-W2 / 2 - .78, 2.8, D2 / 2 + .78), V(W2 / 2 + .78, 2.8, D2 / 2 + .78), V(W2 / 2 - .1, 3.95, D2 / 2 - .1), V(-W2 / 2 + .1, 3.95, D2 / 2 - .1), V(-W2 / 2 - .7, 3.03, D2 / 2 + .62), V(W2 / 2 + .7, 3.03, D2 / 2 + .62)], [(0, 1, 5, 4), (4, 5, 2, 3)]), 'snow')
        with p.at(0, 0, 0, ry=ry): [p.add(lathe([(0, -p.rnd.uniform(.15, .45)), (.045, 0)], 4, (-W2 / 2 + i * W2 / 5, 2.62, D2 / 2 + .72)), 'iceL') for i in range(6)]
    k = 3.4; p.add(box((0, 4.2, 0), (k, 1.3, k)), 'stave'); [window(p, sin(a) * (k / 2 + .02), 4.35, cos(a) * (k / 2 + .02), .5, .5, ry=a, frame='staveL', sill='staveL') for a in (0, pi)]; rise = 2.9
    with p.at(0, 0, 0): gablefill(p, k, k, 4.8, rise, 'staveL', boards=5, bm='stave'); snowroof(p, k, k, 4.88, rise, .3, .45, .3, 6)
    for s in (-1, 1):
        a = math.atan2(rise, k / 2)
        for q in (-1, 1): L = math.hypot(rise, k / 2) + 1.3; kk = L / 2 - .7; p.add(box((s * (k / 2 + .32), 4.85 + rise - sin(a) * kk + .1, q * cos(a) * kk), (.12, .26, L), (q * a, 0, 0)), 'staveL')
        p.add(tube([(s * (k / 2 + .32), 4.9 + rise + .3, 0), (s * (k / 2 + .5), 5.0 + rise + .8, 0), (s * (k / 2 + .95), 5.0 + rise + .95, 0), (s * (k / 2 + 1.1), 5.0 + rise + .7, 0)], [.09, .09, .08, .02], 6), 'gold')
    door(p, 0, .5, d / 2 + .06, 1.05, 1.95, col='red', frame='staveL'); steps(p, d / 2 + .3, 3, 1.5); [window(p, s * 1.65, 1.8, d / 2 + .08, .5, .7, frame='staveL', sill='staveL') for s in (-1, 1)]; [window(p, s * (w / 2 + .08), 1.8, 0, .6, .7, ry=s * pi / 2, frame='staveL', sill='staveL') for s in (-1, 1)]; lantern(p, .85, 2.15, d / 2 + .5, arm=(0, -.4)); p.point('smoke', (0, 8.2, 0)); dims(p, w, d, 3.4, 4.2, w / 2 + .4, d / 2 + .4)
    p = Part('snow_h3', 'snow village'); R = 2.35; p.add(lathe([(R + .1, -.6), (R + .08, .6), (R, 1.75)], 14, wob=.04, seed=2), 'stone'); q = p.rnd
    for i in range(46): a = q.random() * TAU; y = q.uniform(.05, 1.5); p.add(cbox((sin(a) * (R + .03), y, cos(a) * (R + .03)), (q.uniform(.35, .65), q.uniform(.22, .38), .14), .05, (0, a, 0)), q.choice(('stoneL', 'stoneD', 'stoneL')))
    p.add(lathe([(R + .3, 1.6), (R + .42, 1.8), (R + .2, 2.15), (R * .82, 2.85), (R * .52, 3.45), (R * .2, 3.8), (.32, 3.85), (.3, 3.7)], 14, wob=.05, seed=4), 'snow'); p.add(lathe([(.33, 3.6), (.3, 4.05), (.2, 4.05)], 8), 'stoneD'); p.point('smoke', (0, 4.3, 0))
    for i in range(20): a = TAU * i / 20 + q.uniform(-.1, .1); p.add(lathe([(0, -q.uniform(.1, .42)), (.045, 0)], 4, (sin(a) * (R + .34), 1.68, cos(a) * (R + .34))), 'iceL')
    with p.at(0, 0, R + .45): p.add(cbox((0, .85, -.1), (1.9, 1.9, 1.5), .2), 'stone'); p.add(lathe([(1.0, -.9), (1.05, -.6), (1.05, .55), (.98, .72)], 9, a0=-pi / 2, a1=pi / 2), 'snow') if False else None; p.add(blob((0, 1.86, -.1), (1.15, .38, 1.0), 2, .06, 3, -.3), 'snow'); door(p, 0, .0, .66, .95, 1.6, col='fur', frame='staveL'); p.add(blob((0, 1.0, .72), (.42, .6, .05), 1, .1, 2), 'furL'); lantern(p, .75, 1.25, .95, .9, arm=(0, -.3))
    for a in (1.6, -1.6, pi): window(p, sin(a) * (R + .06), 1.05, cos(a) * (R + .06), .45, .45, ry=a, frame='staveL')
    for i, (a, k) in enumerate(((.9, .8), (2.4, 1.0), (4.0, .9), (5.4, .7))): p.add(blob((sin(a) * (R + .3), 0, cos(a) * (R + .3)), (.95 * k, .5 * k, .8 * k), 2, .12, i, -.1), 'snow')
    dims(p, 4.6, 4.6, 1.7, 2.1, 2.55, 2.6)
    p = Part('snow_well', 'snow village', r=1.2); p.add(lathe([(1.15, -.4), (1.1, .75), (.85, .75), (.8, .4)], 10, wob=.04, seed=1), 'stone'); p.add(lathe([(.86, .55), (.84, .57)], 10), 'iceL'); p.add(lathe([(1.16, .72), (1.2, .82), (1.02, .93), (.86, .84)], 10, wob=.03, seed=3), 'snow')
    for s in (-1, 1): p.add(rod((s * 1.0, 0, 0), (s * .95, 2.2, 0), .1, .09, 6), 'staveL')
    p.add(rod((-1.05, 1.75, 0), (1.2, 1.75, 0), .07, .07, 6), 'staveL'); p.add(rod((0, 1.7, 0), (0, 1.1, 0), .02, .02, 4), 'rope'); p.add(lathe([(.14, 0), (.18, .28)], 8, (0, .85, 0)), 'staveL'); snowroof(p, 1.7, 1.5, 2.15, .65, .26, .25, .25, 4); [p.add(blob((sin(a) * 1.35, 0, cos(a) * 1.35), (.8, .28, .6), 1, .1, i), 'snow') for i, a in enumerate((.6, 2.5, 4.4))]
    p = Part('sled', 'snow village', r=.0)
    for s in (-1, 1): p.add(tube([(s * .36, .05, -1.1), (s * .36, .04, .8), (s * .36, .22, 1.2), (s * .36, .52, 1.25)], .04, 5), 'staveL'); [p.add(rod((s * .36, .05, z), (s * .34, .36, z), .035, .03, 4), 'stave') for z in (-.8, 0, .7)]
    for i in range(4): p.add(box((-.27 + i * .18, .38, -.1), (.15, .05, 2.1)), 'woodL')
    p.add(blob((0, .56, -.4), (.34, .22, .5), 1, .1, 3), 'fur'); p.add(blob((.05, .52, .4), (.3, .16, .3), 1, .1, 5), 'furL'); [p.add(rod((-.37, .5 + abs(z) * .2, z), (.37, .5 + abs(z) * .2, z), .02, .02, 4), 'rope') for z in (-.6, -.2)]
    p = Part('fishrack', 'snow village', r=.0)
    for x in (-1.4, 1.4): p.add(rod((x, -.1, -.6), (x, 2.2, .06), .06, .05, 5), 'staveL'); p.add(rod((x, -.1, .6), (x, 2.2, -.06), .06, .05, 5), 'staveL')
    p.add(rod((-1.6, 2.12, 0), (1.6, 2.12, 0), .05, .05, 5), 'staveL'); p.add(rod((-1.5, 1.55, .22), (1.5, 1.55, .22), .035, .035, 4), 'staveL')
    for i in range(10): x = -1.2 + i * .27; y = 1.7 if i % 2 else 1.18; p.add(blob((x, y, .02 if i % 2 else .22), (.05, .27, .11), 1, .05, i), 'fishb'); p.add(slab([(-.09, -.12), (.09, -.12), (0, .02)], .03), 'fishb') if False else p.add(box((x, y - .3, .02 if i % 2 else .22), (.03, .1, .18)), 'fishb')
    p = Part('bonfire', 'snow village', r=.9)
    for i in range(9): a = TAU * i / 9; p.add(rock((sin(a) * .85, .08, cos(a) * .85), .24, i, 1), 'stone' if i % 2 else 'stoneD')
    for i in range(6): a = TAU * i / 6; p.add(rod((sin(a) * .55, .05, cos(a) * .55), (sin(a + .4) * .08, .95, cos(a + .4) * .08), .09, .07, 6), 'barkD')
    for i in range(5): a = TAU * i / 5; p.add(lathe([(.2, 0), (.24, .2), (.09, .6), (0, .95)], 5, (sin(a) * .2, .12, cos(a) * .2)), 'emb')
    p.add(lathe([(.2, 0), (.22, .25), (.06, .85), (0, 1.25)], 5, (0, .15, 0)), 'lamp'); p.point('lamp', (0, .6, 0)); p.point('fire', (0, .5, 0))

def shared():
    # orchard's barn stands among Kindlewick's cottages
    p = Part('barn', 'orchard'); w, d = 6.6, 5.6; stonebase(p, w + .3, d + .3, .3, n=6); p.add(box((0, 1.7, 0), (w, 2.9, d)), 'red')
    for s in (-1, 1):
        for i in range(11): u = (i + .5) / 11 * w - w / 2; p.add(box((u, 1.7, s * (d / 2 + .02)), (.05, 2.9, .06)), 'redD'); u = (i + .5) / 11 * d - d / 2; p.add(box((s * (w / 2 + .02), 1.7, u), (.06, 2.9, .05)), 'redD')
        for q in (-1, 1): p.add(box((s * w / 2, 1.7, q * d / 2), (.24, 2.95, .24)), 'white')
    P1 = [(-d / 2, 0), (d / 2, 0), (d / 2 * .72, 1.35), (0, 2.25), (-d / 2 * .72, 1.35)]
    for s in (-1, 1):
        with p.at(s * (w / 2 - .06), 3.15, 0, ry=pi / 2): p.add(slab(P1, .16), 'red')
    for s in (-1, 1):
        for (z0, y0), (z1, y1) in (((d / 2 + .35, -.35), (d / 2 * .72, 1.38)), ((d / 2 * .72 + .06, 1.36), (0, 2.32))):
            L = math.hypot(z1 - z0, y1 - y0); a = math.atan2(y1 - y0, z0 - z1); n = 3
            for i in range(n): t = (i + .5) / n; [p.add(box((-w / 2 - .3 + (j + .5) * (w + .6) / 6, 3.2 + y0 + (y1 - y0) * t + .06, s * (z0 + (z1 - z0) * t)), ((w + .6) / 6 - .02, .09, L / n * 1.25), (s * (a - .07), 0, 0)), p.rnd.choice(('shake', 'shakeL'))) for j in range(6)]
    p.add(box((0, 5.6, 0), (w + .7, .16, .22)), 'woodD'); z = d / 2 + .05
    for s in (-1, 1): p.add(box((s * .82, 1.45, z), (1.6, 2.4, .1)), 'redD'); [p.add(box((s * .82, 1.45, z + .07), (.14, 2.75, .05), (0, 0, q * .55)), 'white') for q in (-1, 1)]; [p.add(box((s * .82, y, z + .07), (1.6, .13, .05)), 'white') for y in (.35, 2.6)]; [p.add(box((s * .82 + q * .74, 1.45, z + .07), (.12, 2.4, .05)), 'white') for q in (-1, 1)]
    with p.at(w / 2 + .02, 0, 0, ry=pi / 2): p.add(box((0, 3.9, .02), (1.1, 1.1, .1)), 'black'); [p.add(box((s * .6, 3.9, .06), (.12, 1.3, .1)), 'white') for s in (-1, 1)]; [p.add(box((0, y, .06), (1.3, .12, .1)), 'white') for y in (3.3, 4.5)]; p.add(blob((0, 3.62, .12), (.45, .25, .2), 1, .2, 2), 'straw')
    p.add(rod((w / 2 - .1, 5.35, 0), (w / 2 + .8, 5.35, 0), .07, .06, 5), 'woodD'); p.add(rod((w / 2 + .7, 5.3, 0), (w / 2 + .7, 4.7, 0), .02, .02, 4), 'rope'); dims(p, w, d, 3.15, 2.3, w / 2 + .2, d / 2 + .2)
    p = Part('signpost', 'shared', r=.2); p.add(rod((0, -.4, 0), (.03, 2.5, 0), .1, .08, 6), 'wood'); p.add(lathe([(.11, 0), (0, .16)], 6, (.03, 2.5, 0)), 'woodD'); [p.add(rock((sin(a) * .22, .03, cos(a) * .22), .15, i, 1), 'stone') for i, a in enumerate((.3, 2.2, 4.3))]
    for i, (a, s) in enumerate(((.25, 1), (-.5, -1), (1.1, 1))):
        with p.at(0, 2.18 - i * .36, 0, ry=a): p.add(slab([(-.18 * s, -.13), (.95 * s, -.13), (1.15 * s, 0), (.95 * s, .13), (-.18 * s, .13)][::s], .05), ('woodL', 'plank', 'woodL')[i]); [p.add(box((s * (.12 + k * .2), 0, .03), (.12, .05, .012)), 'woodD') for k in range(4)]
    p = Part('cairn', 'shared', r=.45); [p.add(rock((sin(i) * .05, .16 + i * .27 - i * i * .012, cos(i * 2) * .05), (.5 - i * .085, .19, .46 - i * .08), i + 2, 1), ('stone', 'stoneL', 'stoneD')[i % 3]) for i in range(5)]
def build(): shared(); pine(); marsh(); desert(); snow()
