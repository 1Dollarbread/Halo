"""Trees, plants, rocks and small finds for each biome."""
from bl_lib import *

def tier(p, c, r, h, n, mat, rnd, droop=.25, rot=0, snow=None):
    """one skirt of a fir: a jagged star of drooping branches"""
    top = V(c[0], c[1] + h, c[2]); v = [top]; m = n * 2
    for i in range(m):
        a = TAU * i / m + rot; k = r * (rnd.uniform(.92, 1.1) if i % 2 == 0 else rnd.uniform(.6, .7)); v.append(V(c[0] + sin(a) * k, c[1] - (droop * h if i % 2 == 0 else -.1 * h) + rnd.uniform(-.05, .05) * h, c[2] + cos(a) * k))
    v.append(V(c[0], c[1] + h * .22, c[2])); f = [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)] + [(m + 1, 1 + (i + 1) % m, 1 + i) for i in range(m)]
    p.add((v, f), mat)
    if snow:  # snow lies on the upper side, stopping short of the tips
        w = [top + V(0, .05 * h, 0)] + [top.lerp(q, rnd.uniform(.76, .93) if i % 2 == 0 else rnd.uniform(.62, .84)) + V(0, .1 * h, 0) for i, q in enumerate(v[1:m + 1])]
        base = [top.lerp(q, .5) for q in v[1:m + 1]]; k = len(w); w += base
        p.add((w, [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)] + [(1 + i, k + i, k + (i + 1) % m, 1 + (i + 1) % m) for i in range(m)]), snow)
def fir(name, H, R, tiers, group, snow=False, lean=0, bare=.16):
    p = Part(name, group); r = p.rnd; p.add(tube([(0, -.4, 0), (lean * .3, H * .35, 0), (lean, H * .8, 0)], [H * .032 + .05, H * .022 + .03, .03], 6), 'barkD'); p.add(lathe([(H * .055 + .1, -.3), (H * .034 + .05, .35)], 6), 'barkD')
    for i in range(tiers):
        t = i / (tiers - 1); y = H * (bare + (1 - bare) * (t * .86)); rr = R * (1 - t) ** .85 + R * .16; h = H * (1 - bare) / tiers * 1.75 * (1 - t * .15); x = lean * (y / H) ** 1.5
        tier(p, (x, y, 0), rr, h, 7 if t < .6 else 5, r.choice(['fir', 'fir', 'firL', 'firD']) if not snow else r.choice(['fir', 'firD']), r, .22, r.random() * TAU, ('snow' if r.random() < .8 else 'snowS') if snow else None)
    p.meta['r'] = round(.28 + H * .018, 2); return p

def apple(name, seed, H=3.6):
    p = Part(name, 'orchard'); r = random.Random(seed); lean = r.uniform(-.25, .25)
    p.add(tube(crv([(0, -.3, 0), (.05, .7, .03), (lean, 1.5, .08)], 5), [.3, .2, .17, .16, .15], 7), 'bark'); p.add(lathe([(.42, -.2), (.24, .25)], 7), 'bark'); tops = []
    for i in range(4):
        a = TAU * i / 4 + r.uniform(-.4, .4); e = V(lean + sin(a) * r.uniform(.8, 1.15), r.uniform(2.2, 2.7), cos(a) * r.uniform(.8, 1.15)); p.add(tube(bez((lean, 1.4, .08), (lean + sin(a) * .5, 1.7, cos(a) * .5), e, 4), [.12, .09, .07, .05], 5), 'bark'); tops.append(e)
    L = [V(lean, H * .84, 0)] + tops; sh = []
    for i, e in enumerate(L):
        rr = r.uniform(.95, 1.2) if i else 1.25; c = e + V(0, .3, 0); m = r.choice(['leafG', 'leafG', 'leafB', 'leafA']); p.add(blob(c, (rr, rr * .74, rr), 2 if i == 0 else 1, .16, seed * 9 + i, -.55), m); sh.append((c, rr))
    for i in range(15):
        c, rr = r.choice(sh); a = r.random() * TAU; el = r.uniform(-.55, .5); q = c + V(sin(a) * cos(el) * rr * 1.07, sin(el) * rr * .8, cos(a) * cos(el) * rr * 1.07); p.add(lathe([(0, -.09), (.095, .0), (0, .08)], 5, q), 'apple')
    for i in range(5): a = r.random() * TAU; d = r.uniform(.6, 1.7); p.add(lathe([(0, -.08), (.09, .0), (0, .07)], 5, (sin(a) * d, .07, cos(a) * d)), 'apple')
    p.meta['r'] = .34

def palm(name, H, seed):
    p = Part(name, 'desert'); r = random.Random(seed); bx = r.uniform(.5, 1.2); P = crv([(0, -.3, 0), (bx * .15, H * .35, .1), (bx, H, .15)], 9)
    p.add(tube(P, [.3, .22, .2, .185, .175, .165, .155, .15, .17], 7), 'barkG')
    for q in P[1:-1]: p.add(lathe([(.2, -.05), (.235, .05)], 7, q), 'wood')
    top = P[-1]
    for i in range(10):
        a = TAU * i / 10 + r.uniform(-.2, .2); L = r.uniform(1.9, 2.5); up = r.uniform(.25, .85); d = V(sin(a), 0, cos(a)); pts = bez(top, top + d * L * .55 + V(0, up + .5, 0), top + d * L + V(0, up - 1.35, 0), 6)
        p.add(strip(pts, [.06, .3, .36, .32, .22, .02], fold=-.45), 'palm' if i % 3 else 'palmD', True)
    for i in range(4): a = TAU * i / 4; p.add(blob(top + V(sin(a) * .2, -.16, cos(a) * .2), .12, 1, 0, i), 'woodD')
    p.meta['r'] = .32

def saguaro(name, H, arms, seed):
    p = Part(name, 'desert'); r = random.Random(seed)
    def limb(P, R):
        n = len(P); rad = [R * (.82 if k == 0 else 1) for k in range(n)]; P = P + [P[-1] + (P[-1] - P[-2]).normalized() * R * .6]; rad += [R * .55]; v, f = tube(P, rad, 12); m = 12
        for i, q in enumerate(v):  # pleats
            if i % 2: c = P[i // m]; v[i] = c + (q - c) * .8
        p.add((v, f), 'cactus')
    limb([V(0, -.2, 0), V(0, H * .35, 0), V(.03, H * .7, 0), V(.02, H, .02)], .3)
    for i in range(arms):
        a = r.random() * TAU if i == 0 else a + pi + r.uniform(-.5, .5); y = H * r.uniform(.35, .55); L = r.uniform(.75, .95); up = r.uniform(.8, 1.5); d = V(sin(a), 0, cos(a)); limb([V(0, y, 0) + d * .15, V(0, y + .02, 0) + d * L * .8, V(0, y + .25, 0) + d * L, V(0, y + up, 0) + d * (L + .02)], .19)
        p.add(blob(V(0, y + up + .14, 0) + d * L, .1, 1, .2, i), 'cflower')
    p.add(blob((.1, H + .16, .05), .11, 1, .2, 9), 'cflower'); p.add(blob((-.1, H + .15, -.04), .09, 1, .2, 8), 'petalW'); p.meta['r'] = .4

def build():
    r = random.Random(4)
    # ===== orchard
    apple('apple_a', 11); apple('apple_b', 23, 3.9); apple('apple_c', 37, 3.4)
    p = Part('haybale', 'orchard', r=.75); p.add(lathe([(.72, -.55), (.76, -.5), (.76, .5), (.72, .55)], 14, wob=.02, seed=3), 'straw')
    for y in (-.3, .3): p.add(lathe([(.775, y - .03), (.775, y + .03)], 14), 'rope')
    for q in range(2):
        s = 1 if q else -1
        for k in (.55, .36, .18): p.add(lathe([(k, 0), (k * .5, .012 * s)] if s > 0 else [(k * .5, .012 * s), (k, 0)], 12, (0, .555 * s, 0)), 'thatch')
    for i in range(len(p.V)): v = p.V[i]; p.V[i] = V(v.y, v.x + .74, v.z)
    p.F = [f[::-1] for f in p.F]
    p = Part('beehive', 'orchard', r=.4); p.add(cbox((0, .22, 0), (.7, .08, .7), .06), 'wood')
    for x in (-.25, .25):
        for z in (-.25, .25): p.add(box((x, .1, z), (.08, .22, .08)), 'woodD')
    p.add(lathe([(.3, .26), (.34, .34), (.31, .44), (.33, .52), (.28, .62), (.29, .7), (.2, .8), (.19, .87), (.02, .96)], 10), 'straw'); p.add(box((0, .36, .32), (.14, .09, .05)), 'black')
    p = Part('pumpkins', 'orchard')
    for x, z, k in ((0, 0, .34), (.55, .2, .25), (.2, -.5, .2)):
        p.add(lathe([(.35 * k, 0), (.95 * k, .35 * k), (1.0 * k, .75 * k), (.7 * k, 1.25 * k), (.2 * k, 1.3 * k)], 14, (x, 0, z), fn=lambda a, j: 1 if int(round(a / TAU * 14)) % 2 else .87), 'pumpkin'); p.add(tube([(x, 1.2 * k, z), (x + .05, 1.55 * k, z + .02), (x + .12, 1.7 * k, z)], [.045, .035, .03], 5), 'stem')
    for i in range(5): a = r.random() * TAU; p.add(strip([(0, .05, 0), (sin(a) * .5, .2, cos(a) * .5), (sin(a) * .8, .06, cos(a) * .8)], .16), 'stem', True)
    for nm, cs in (('flowers_a', ('petalY', 'petalW')), ('flowers_b', ('petalP', 'petalW'))):
        p = Part(nm, 'orchard')
        for i in range(13):
            a = r.random() * TAU; d = r.random() ** .5 * .75; x, z = sin(a) * d, cos(a) * d; h = r.uniform(.22, .5); p.add(strip([(x, 0, z), (x + .02, h * .5, z), (x + r.uniform(-.06, .06), h, z)], .018, up=(1, 0, .3), taper=False), 'stem', True); c = V(x, h, z); m = r.choice(cs)
            v = [c + V(0, .02, 0)] + [c + V(sin(TAU * k / 6) * (.075 if k % 2 == 0 else .075), .035, cos(TAU * k / 6) * .075) for k in range(6)]; p.add((v, [(0, 1 + k, 1 + (k + 1) % 6) for k in range(6)]), m, True); p.add(lathe([(.025, 0), (.018, .03)], 5, c + V(0, .02, 0)), 'gold')
            if i % 2: p.add(strip([(x, 0, z), (x + r.uniform(-.2, .2), .16, z + r.uniform(-.2, .2))], .05), 'stem', True)
    p = Part('wheat', 'orchard')
    for i in range(26):
        x, z = r.uniform(-.7, .7), r.uniform(-.7, .7); h = r.uniform(.75, 1.05); lx = r.uniform(-.1, .14); p.add(strip([(x, 0, z), (x + lx * .4, h * .6, z), (x + lx, h, z + .03)], .022, up=(r.uniform(-1, 1), 0, 1), taper=False), 'wheat', True); p.add(lathe([(.012, 0), (.045, .06), (.03, .17), (0, .24)], 4, (x + lx, h - .06, z + .03)), 'wheat')
    for nm, c, n, g in (('toadstools', 'capR', 6, 'pine'), ('mushrooms', 'capB', 7, 'pine')):
        p = Part(nm, g)
        for i in range(n):
            a = r.random() * TAU; d = r.random() ** .5 * .45; k = r.uniform(.5, 1.15); x, z = sin(a) * d, cos(a) * d; p.add(lathe([(.045 * k, 0), (.035 * k, .16 * k), (.04 * k, .2 * k)], 6, (x, 0, z)), 'capS'); p.add(lathe([(.05 * k, .17 * k), (.15 * k, .185 * k), (.14 * k, .24 * k), (.08 * k, .3 * k), (0, .315 * k)], 8, (x, 0, z)), c)
            if c == 'capR':
                for q in range(4): b = TAU * q / 4 + r.random(); p.add(lathe([(.02 * k, 0), (0, .014 * k)], 5, (x + sin(b) * .095 * k, .272 * k, z + cos(b) * .095 * k)), 'white')
    # ===== pine
    fir('fir_a', 9.5, 2.3, 6, 'pine'); fir('fir_b', 7.2, 2.0, 5, 'pine', lean=.25); fir('fir_c', 14.5, 2.9, 8, 'pine', bare=.26); fir('fir_s', 3.0, 1.15, 4, 'pine', bare=.08)
    p = Part('fern', 'pine')
    for i in range(9):
        a = TAU * i / 9 + r.uniform(-.2, .2); L = r.uniform(.6, .9); d = V(sin(a), 0, cos(a)); p.add(strip(bez((0, .02, 0), d * L * .5 + V(0, .75, 0), d * L + V(0, .12, 0), 5), [.03, .13, .15, .1, .01], fold=-.35), 'fern', True)
    p = Part('mosslog', 'pine', r=.7); p.add(tube([(-1.9, .3, 0), (-.5, .33, .08), (1.8, .28, -.05)], [.36, .38, .3], 9), 'bark')
    for x, s in ((-1.905, -1), (1.805, 1)): p.add(rod((x - .01 * s, .3 if s < 0 else .28, 0 if s < 0 else -.05), (x + .012 * s, .3 if s < 0 else .28, 0 if s < 0 else -.05), .26, .24, 9), 'logend')
    for i in range(6): x = r.uniform(-1.5, 1.4); p.add(blob((x, .55, r.uniform(-.1, .12)), (r.uniform(.3, .5), .14, .24), 1, .2, i), r.choice(['moss', 'mossD']))
    p.add(rod((.4, .5, .2), (.75, 1.0, .5), .09, .05, 5), 'bark')
    for i in range(3): p.add(lathe([(.02, 0), (.13, .02), (.08, .06), (0, .07)], 7, (-.9 + i * .28, .62 - i * .02, .16)), 'capB')
    p = Part('stumpm', 'pine', r=.5); p.add(lathe([(.62, -.1), (.42, .18), (.38, .6)], 9, fn=lambda a, j: 1 + (.22 if j == 0 and int(a / TAU * 9) % 2 else 0)), 'bark'); p.add(lathe([(.33, .6), (.3, .612)], 9), 'logend'); p.add(blob((.2, .5, .25), (.26, .14, .2), 1, .2, 2), 'moss'); p.add(blob((-.36, .12, .1), (.24, .16, .24), 1, .2, 5), 'mossD')
    for nm, g, sd, m1 in (('boulder_a', 'pine', 3, 'moss'), ('boulder_b', 'pine', 8, 'mossD')):
        p = Part(nm, g, r=1.0); p.add(rock((0, .38, 0), (1.15, .82, .95), sd), 'stone'); p.add(rock((.95, .12, .5), (.45, .36, .4), sd + 4, 1), 'stoneL'); p.add(blob((-.1, .98 if sd == 3 else .9, 0), (.72, .16, .6), 1, .25, sd), m1)
    # ===== marsh
    p = Part('willow', 'marsh', r=.55); p.add(tube(crv([(0, -.4, 0), (-.1, 1.2, 0), (.35, 2.6, .1), (.3, 3.6, 0)], 7), [.62, .46, .4, .36, .33, .3, .24], 8), 'barkG'); p.add(lathe([(.95, -.3), (.55, .4)], 8, fn=lambda a, j: 1 + .2 * (j == 0) * sin(a * 4)), 'barkG')
    for i in range(5): a = TAU * i / 5 + .3; p.add(tube(bez((.3, 3.2, 0), (.3 + sin(a) * 1.0, 4.3, cos(a) * 1.0), (.3 + sin(a) * 2.0, 4.1, cos(a) * 2.0), 4), [.2, .14, .1, .05], 5), 'barkG')
    p.add(blob((.3, 4.7, 0), (2.3, 1.0, 2.3), 2, .14, 4, -.35), 'willow'); p.add(blob((.9, 5.2, .5), (1.3, .7, 1.2), 1, .14, 7), 'willowL'); p.add(blob((-.5, 5.0, -.6), (1.2, .7, 1.2), 1, .14, 8), 'willow')
    for i in range(34):
        a = TAU * i / 34 + r.uniform(-.07, .07); d = r.uniform(1.75, 2.6); L = r.uniform(1.6, 3.6); y = 4.55; o = V(.3 + sin(a) * d, y, cos(a) * d); e = o + V(sin(a) * .35, -L, cos(a) * .35); p.add(strip([o, o.lerp(e, .5) + V(sin(a) * .2, 0, cos(a) * .2), e], [.24, .2, .03], up=(sin(a), 0, cos(a))), r.choice(['willow', 'willowL']), True)
    for nm, H, sd in (('cypress_a', 8.6, 5), ('cypress_b', 6.6, 9)):
        p = Part(nm, 'marsh', r=.6); q = random.Random(sd); p.add(lathe([(1.15, -.6), (.8, .1), (.46, 1.0), (.33, 2.2), (.25, H * .55), (.12, H * .92), (.02, H)], 10, fn=lambda a, j: 1 + [.35, .32, .2, .06, 0, 0, 0][j] * (1 if int(round(a / TAU * 10)) % 2 else -.6)), 'barkG')
        for i in range(3): a = q.random() * TAU; d = q.uniform(1.2, 1.7); p.add(lathe([(.14, -.4), (.09, .3), (.03, .5)], 5, (sin(a) * d, 0, cos(a) * d)), 'barkG')
        for i in range(7):
            t = i / 6; y = H * (.5 + .5 * t); a = i * 2.4 + q.random(); L = (1.7 - t * 1.25) * H / 8; c = V(sin(a) * L * .75, y, cos(a) * L * .75); p.add(rod((0, y - .35, 0), c, .08, .03, 4), 'barkG'); p.add(blob(c + V(0, .1, 0), (L * .85 + .3, .34, L * .85 + .3), 1, .2, sd + i), 'willow' if i % 2 else 'fern')
            for k in range(3): b = q.random() * TAU; e = c + V(sin(b) * L * .6, -.05, cos(b) * L * .6); h = q.uniform(.7, 1.7); p.add(strip([e, e + V(.03, -h * .5, 0), e + V(0, -h, .02)], [.13, .1, .02], up=(sin(b), 0, cos(b))), 'hangmoss', True)
    p = Part('deadtree', 'marsh', r=.4); p.add(tube(crv([(0, -.4, 0), (.1, 1.4, 0), (-.2, 2.8, .1), (.25, 4.4, 0)], 7), [.4, .28, .24, .2, .16, .11, .03], 7), 'barkG')
    for y, a, L, u in ((1.7, .4, 1.5, .9), (2.4, 2.9, 1.3, .7), (3.0, 4.6, 1.1, .8), (3.5, 1.6, .8, .6)):
        e = V(sin(a) * L, y + u, cos(a) * L); p.add(tube(bez((-.05, y, .05), (sin(a) * L * .7, y + .1, cos(a) * L * .7), e, 4), [.13, .09, .06, .02], 5), 'barkG'); m = V(sin(a) * L * .6, y + .3, cos(a) * L * .6); p.add(rod(m, m + V(cos(a) * .4, .5, -sin(a) * .4), .05, .015, 4), 'barkG'); p.add(strip([m, m + V(0, -.5, .04), m + V(.03, -1.0, 0)], [.12, .1, .02], up=(sin(a), 0, cos(a))), 'hangmoss', True)
    p = Part('reeds', 'marsh')
    for i in range(22):
        a = r.random() * TAU; d = r.random() ** .5 * .7; x, z = sin(a) * d, cos(a) * d; h = r.uniform(1.0, 1.9); l = V(r.uniform(-.25, .25), 0, r.uniform(-.25, .25))
        p.add(strip([V(x, -.4, z), V(x, h * .55, z) + l * .3, V(x, h, z) + l], [.035, .03, .006], up=(r.uniform(-1, 1), 0, r.uniform(-1, 1))), r.choice(['reed', 'reedL']), True)
        if i % 3 == 0: p.add(rod(V(x, h * .8, z) + l * .5, V(x, h * .8 + .26, z) + l * .55, .045, .04, 6), 'cattail'); p.add(rod(V(x, -.3, z), V(x, h * .8 + .4, z) + l * .55, .012, .008, 3), 'reed')
    p = Part('lilies', 'marsh', ground=False)
    for i in range(8):
        a = r.random() * TAU; d = r.random() ** .5 * 1.1; k = r.uniform(.18, .34); x, z = sin(a) * d, cos(a) * d; b = r.random() * TAU; v = [V(x, .03, z)] + [V(x + sin(b + t * 5.6 / 9) * k, .035, z + cos(b + t * 5.6 / 9) * k) for t in range(10)]; p.add((v, [(0, 1 + t, 2 + t) for t in range(9)]), 'lily', True)
        if i % 3 == 0:
            for q in range(6): c = TAU * q / 6; p.add(strip([(x, .05, z), (x + sin(c) * .1, .12, z + cos(c) * .1), (x + sin(c) * .13, .2, z + cos(c) * .13)], .05), 'lilyP', True)
    # ===== desert
    palm('palm_a', 5.4, 2); palm('palm_b', 4.2, 6); saguaro('saguaro_a', 3.6, 2, 3); saguaro('saguaro_b', 2.6, 1, 8); saguaro('saguaro_c', 4.4, 3, 14)
    p = Part('barrelcactus', 'desert', r=.4)
    for x, z, k in ((0, 0, .38), (.55, .25, .26), (-.2, .5, .2)):
        p.add(lathe([(.6 * k, -.05), (k, .4 * k), (1.02 * k, .9 * k), (.75 * k, 1.45 * k), (.15 * k, 1.6 * k)], 16, (x, 0, z), fn=lambda a, j: 1 if int(round(a / TAU * 16)) % 2 else .84), 'cactus')
        for i in range(4): a = TAU * i / 4; p.add(blob((x + sin(a) * k * .28, 1.6 * k, z + cos(a) * k * .28), k * .2, 1, .1, i), 'cflower')
    p = Part('scrub', 'desert')
    for i in range(20): a = r.random() * TAU; el = r.uniform(.3, 1.3); L = r.uniform(.45, .85); d = V(sin(a) * cos(el), sin(el), cos(a) * cos(el)); p.add(strip([(0, 0, 0), d * L * .5 + V(0, .06, 0), d * L], [.03, .05, .006], up=(cos(a), .2, -sin(a))), 'scrub', True)
    p = Part('tumble', 'desert')
    for i in range(16):
        ax = V(r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1)).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); k = r.uniform(.28, .42); s0 = r.random() * TAU; pts = [V(0, .42, 0) + (u * cos(s0 + t * .75) + w * sin(s0 + t * .75)) * k for t in range(6)]; p.add(tube(pts, .012, 3), 'scrub')
    p = Part('hoodoo_a', 'desert', r=1.15); p.add(lathe([(1.5, -.4), (1.1, .5), (.78, 1.6), (.7, 2.6), (.9, 3.3), (.62, 4.0), (.7, 4.6), (1.25, 5.0), (1.3, 5.5), (.8, 6.0), (.1, 6.15)], 9, wob=.09, seed=3), 'sandst')
    for y, k in ((1.1, .97), (3.3, .93), (5.2, 1.3)): p.add(lathe([(k, y - .1), (k + .05, y), (k, y + .12)], 9, wob=.05, seed=int(y * 10)), 'sandstL')
    p = Part('hoodoo_b', 'desert', r=1.6); p.add(rock((0, .9, 0), (1.9, 1.5, 1.5), 5), 'sandst'); p.add(rock((.3, 2.5, .1), (1.3, .9, 1.1), 9), 'sandstL'); p.add(rock((-.1, 3.5, 0), (.85, .6, .8), 13), 'sandst'); p.add(rock((1.9, .2, 1.0), (.6, .5, .6), 4, 1), 'sandstD')
    p = Part('redrock', 'desert', r=.95); p.add(rock((0, .35, 0), (1.2, .8, .95), 21), 'sandst'); p.add(rock((-.95, .12, .45), (.45, .36, .5), 25, 1), 'sandstL')
    p = Part('bones', 'desert')
    for i in range(6):
        z = -1.0 + i * .36; k = .62 - abs(i - 2.3) * .08
        for s in (-1, 1): p.add(tube(bez((0, .16, z), (s * k * 1.25, .5 * k + .2, z + .03), (s * k * .55, k * 1.35, z + .08), 5), [.05, .045, .04, .03, .012], 5), 'bone')
    p.add(tube([(0, .12, -1.7), (0, .17, -.6), (0, .14, .9), (.05, .1, 1.35)], [.03, .07, .075, .06], 6), 'bone'); p.add(blob((.08, .2, 1.75), (.19, .17, .34), 1, .08, 4), 'bone'); p.add(tube([(.05, .3, 1.6), (-.3, .5, 1.5), (-.52, .85, 1.62)], [.055, .045, .01], 5), 'bone'); p.add(tube([(.12, .3, 1.6), (.46, .46, 1.5), (.7, .8, 1.6)], [.055, .045, .01], 5), 'bone')
    for s in (-1, 1): p.add(blob((.08 + s * .11, .25, 1.86), .055, 1, 0, 3), 'black')
    # ===== snow
    fir('snowfir_a', 8.4, 2.2, 6, 'snow', True); fir('snowfir_b', 6.0, 1.85, 5, 'snow', True, .2); fir('snowfir_s', 2.7, 1.1, 4, 'snow', True, bare=.06)
    p = Part('snowrock', 'snow', r=1.0); p.add(rock((0, .35, 0), (1.15, .8, .95), 31), 'stone'); p.add(rock((1.0, .1, .4), (.42, .34, .4), 33, 1), 'stoneD'); p.add(blob((0, .86, 0), (.85, .24, .7), 2, .16, 3, -.4), 'snow'); p.add(blob((1.0, .34, .4), (.34, .12, .32), 1, .1, 5), 'snow'); p.add(blob((-.5, .0, .6), (.8, .2, .5), 1, .1, 6), 'snowS')
    p = Part('iceshards', 'snow', r=.9)
    for i in range(8): a = TAU * i / 8 + r.uniform(-.3, .3); d = r.uniform(.1, .75); h = r.uniform(.7, 2.3) * (1.2 - d * .6); l = V(sin(a) * d * .7, 0, cos(a) * d * .7); b = V(sin(a) * d, -.2, cos(a) * d); w = r.uniform(.14, .26); p.add(tube([b, b + V(0, h * .72, 0) + l * .7, b + V(0, h, 0) + l], [w, w * .8, .01], 5), r.choice(['ice', 'iceL', 'iceD']))
    p.add(blob((0, 0, 0), (1.05, .22, 1.0), 1, .12, 2), 'snow')
    p = Part('drift', 'snow'); p.add(blob((0, .02, 0), (1.7, .42, 1.0), 2, .12, 7, -.1), 'snow')
    p = Part('snowtwig', 'snow')
    for i in range(9): a = TAU * i / 9 + r.random() * .4; L = r.uniform(.5, .85); d = V(sin(a) * .5, .85, cos(a) * .5); p.add(tube([(0, 0, 0), d * L * .6, d * L + V(sin(a) * .12, .05, 0)], [.028, .02, .008], 4), 'barkD'); p.add(blob(d * L * .8, (.09, .05, .09), 1, .1, i), 'snow')
    p.add(blob((0, 0, 0), (.45, .14, .4), 1, .1, 3), 'snow')
    p = Part('snowman', 'snow', r=.5); p.add(blob((0, .42, 0), .52, 2, .04, 1), 'snow'); p.add(blob((0, 1.12, 0), .37, 2, .04, 2), 'snow'); p.add(blob((0, 1.62, .02), .26, 2, .04, 3), 'snow'); p.add(rod((0, 1.6, .24), (0, 1.57, .55), .045, .005, 5), 'pumpkin'); p.add(lathe([(.33, 1.78), (.34, 1.82), (.2, 1.83), (.19, 2.12), (.2, 2.14)], 10), 'black')
    for s in (-1, 1): p.add(blob((s * .09, 1.69, .24), .03, 1, 0, 1), 'black'); p.add(tube([(s * .32, 1.15, 0), (s * .75, 1.45, .06), (s * .95, 1.5, .1)], [.025, .02, .012], 4), 'barkD')
    for k in range(3): p.add(blob((0, 1.0 + k * .13, .36 - abs(k - 1) * .01), .025, 1, 0, 1), 'black')
    p.add(lathe([(.27, 1.38), (.3, 1.43), (.26, 1.5)], 10), 'red'); p.add(strip([(.12, 1.42, .26), (.16, 1.2, .36), (.15, .98, .4)], .07, up=(0, 0, 1), taper=False), 'red', True)
