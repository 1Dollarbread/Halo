"""The ten great sights, two per biome. Origin at the foot, front toward +z. block: circles the player can't walk through
[x, z, radius]; the game adds them where the model stands."""
from bl_lib import *
from houses import door, window, lantern

def oldoak():
    p = Part('lm_oldoak', 'landmarks', block=[[0, 0, 2.6]]); R = p.rnd
    p.add(lathe([(3.6, -1.2), (2.7, .3), (2.05, 1.8), (1.75, 3.6), (1.7, 5.4), (2.1, 6.6), (1.2, 7.4)], 14, fn=lambda a, j: 1 + [.3, .2, .12, .08, .06, .05, 0][j] * sin(a * 7 + j * .4), wob=.08, seed=2), 'bark')
    for i in range(9): a = TAU * i / 9 + R.uniform(-.2, .2); L = R.uniform(3.6, 5.6); p.add(tube(crv([(sin(a) * 1.4, 1.5, cos(a) * 1.4), (sin(a) * 2.6, .5, cos(a) * 2.6), (sin(a + .15) * L * .8, .12, cos(a + .15) * L * .8), (sin(a + .1) * L, -.5, cos(a + .1) * L)], 6), [.6, .5, .4, .32, .22, .12], 7), 'bark')
    # the hollow, with a light somebody keeps lit
    p.add(lathe([(0, 0), (.01, .01)], 3) if False else blob((0, 1.5, 2.0), (.72, 1.25, .3), 2, .1, 4), 'black'); p.add(tube([(sin(a) * .8, 1.5 + cos(a) * 1.32, 2.12) for a in (i / 12 * TAU for i in range(13))], .17, 6, cap=False), 'barkD'); lantern(p, 0, 1.75, 2.32, 1.6)
    tops = []
    for i in range(8):
        a = TAU * i / 8 + R.uniform(-.25, .25); L = R.uniform(5.2, 7.4); h = R.uniform(8.6, 11); e = V(sin(a) * L, h, cos(a) * L); P = crv([(sin(a) * .6, 5.6, cos(a) * .6), (sin(a) * L * .4, 7.2, cos(a) * L * .4), (sin(a) * L * .8, 8.0, cos(a) * L * .8), e], 7); p.add(tube(P, [1.0, .8, .62, .5, .4, .28, .16], 8), 'bark'); tops.append((e, L))
        q = P[3]; e2 = q + V(sin(a + 1.0) * 2.2, 2.4, cos(a + 1.0) * 2.2); p.add(tube(bez(q, (q + e2) / 2 + V(0, -.4, 0), e2, 4), [.4, .3, .2, .1], 6), 'bark'); tops.append((e2, 0))
        if i % 2: g = P[4]; p.add(rod(g, g - V(0, 1.7, 0), .02, .02, 4), 'rope'); lantern(p, g.x, g.y - 2.05, g.z, 1.5)
    for i, (e, L) in enumerate(tops): r = R.uniform(2.3, 3.2); p.add(blob(e + V(0, .9, 0), (r, r * .7, r), 2, .15, i, -.5), R.choice(('leafA', 'leafB', 'leafB', 'leafC', 'leafG')))
    for i in range(7): a = TAU * i / 7; d = R.uniform(0, 3.4); r = R.uniform(2.6, 3.4); p.add(blob((sin(a) * d, R.uniform(11.4, 13.6), cos(a) * d), (r, r * .72, r), 2, .15, 40 + i, -.5), R.choice(('leafA', 'leafB', 'leafC')))
    for i in range(70): a = R.random() * TAU; d = R.uniform(2.8, 9); s = R.uniform(.12, .24); x, z = sin(a) * d, cos(a) * d; p.add(([V(x - s, .06, z), V(x + s * .6, .07, z - s), V(x + s * .5, .1, z + s)], [(0, 2, 1)]), R.choice(('leafA', 'leafB', 'leafC')), True)
    # a swing and a bench
    x, z = 5.0, 1.6; [p.add(rod((x + s * .35, 8.3, z), (x + s * .35, .75, z), .025, .025, 4), 'rope') for s in (-1, 1)]; p.add(box((x, .72, z), (.95, .07, .34)), 'woodL')

def windmill():
    p = Part('lm_windmill', 'landmarks', block=[[0, 0, 3.6]], hub=[0, 10.6, 3.05]); R = p.rnd; p.add(lathe([(3.7, -1), (3.55, .8), (3.3, 2.4)], 10, wob=.05, seed=3), 'stone')
    for i in range(46): a = R.random() * TAU; y = R.uniform(.05, 2.0); r = 3.63 - y * .14; p.add(cbox((sin(a) * r * .985, y, cos(a) * r * .985), (R.uniform(.4, .8), R.uniform(.22, .4), .14), .05, (0, a, 0)), R.choice(('stoneL', 'stoneD')))
    p.add(lathe([(4.3, 2.4), (4.3, 2.55)], 10), 'plank'); [p.add(rod((sin(a) * 4.15, 2.5, cos(a) * 4.15), (sin(a) * 4.15, 3.4, cos(a) * 4.15), .06, .05, 5), 'wood') for a in (TAU * i / 14 for i in range(14))]; p.add(lathe([(4.12, 3.3), (4.2, 3.36), (4.12, 3.42)], 14), 'woodL'); [p.add(rod((sin(a) * 3.4, 1.4, cos(a) * 3.4), (sin(a) * 4.2, 2.42, cos(a) * 4.2), .08, .08, 5), 'woodD') for a in (TAU * (i + .5) / 10 for i in range(10))]
    n = 10; rows = 9
    for k in range(rows):
        y0 = 2.55 + k * .8; r0 = 3.2 - k * .135; p.add(lathe([(r0 + .05, y0), (r0 - .14, y0 + .84)], n, wob=.0), 'cream' if k % 2 else 'cloth')
    for i in range(n): a = TAU * i / n; p.add(rod((sin(a) * 3.24, 2.5, cos(a) * 3.24), (sin(a) * 2.02, 9.8, cos(a) * 2.02), .11, .09, 5), 'woodD')
    p.add(lathe([(2.35, 9.7), (2.45, 9.85), (2.3, 10.4), (1.7, 11.6), (.7, 12.4), (0, 12.55)], 10, wob=.03, seed=5), 'thatch'); p.add(cbox((0, 10.6, 1.3), (1.5, 1.5, 2.2), .2), 'woodD'); p.add(rod((0, 10.6, 1.5), (0, 10.6, 3.15), .2, .2, 8), 'iron')
    door(p, 0, .1, 3.5, 1.2, 2.1, col='blue'); window(p, 0, 5.0, 2.86, .7, .9); [window(p, sin(a) * 2.86, 5.0, cos(a) * 2.86, .7, .9, ry=a) for a in (TAU * .3, TAU * .7)]; window(p, 0, 8.0, 2.4, .55, .7); lantern(p, 1.1, 2.0, 3.85, 1.1, arm=(-.1, -.4)); p.add(rod((-.1, 0, 0), (.1, 0, 0), .1, .1, 4) if False else lathe([(.75, 0), (.8, .12), (.75, .24)], 14, (2.2, .0, 4.4)), 'stoneL')
    for i, (x, z) in enumerate(((-2.6, 4.2), (-3.2, 3.7), (-2.9, 4.5))): p.add(blob((x, .3, z), (.36, .32, .3), 1, .08, i), 'canvas')
    p = Part('lm_sails', 'landmarks', ground=False)
    p.add(lathe([(.38, -.2), (.42, 0), (.3, .22), (0, .34)], 8), 'iron'); M = Euler((pi / 2, 0, 0)).to_matrix(); p.V = [M @ v for v in p.V]
    for i in range(4):
        with p.at(0, 0, .1, rz=i * pi / 2 + .2):
            p.add(tube([(0, .2, 0), (0, 7.2, 0)], [.16, .08], 6), 'woodD'); [p.add(rod((-.12, 1.2 + k * .75, .05), (1.55, 1.2 + k * .75, .05), .035, .03, 4), 'wood') for k in range(9)]; [p.add(rod((x, 1.2, .05), (x, 7.2, .05), .03, .03, 4), 'wood') for x in (.75, 1.52)]
            for k in range(3): p.add(([V(.1, 1.25 + k * 2, .1), V(1.5, 1.25 + k * 2, .02), V(1.5, 3.2 + k * 2, .02), V(.1, 3.2 + k * 2, .1)], [(0, 1, 2, 3)]), 'sail', True) if not (i == 2 and k == 1) else None

def colossus():
    """a kneeling stone Warden, sword planted, half taken back by the forest"""
    p = Part('lm_colossus', 'landmarks', block=[[0, -.3, 3.4], [2.0, 2.2, 1.3], [-2.2, .8, 1.6]]); R = p.rnd; S = 'stone'
    p.add(lathe([(5.6, -1), (5.3, .2), (4.9, .35), (4.8, .75), (4.5, .8)], 10, wob=.12, seed=1), 'stoneD')
    with p.at(0, .7, 0):
        # legs: one knee down, one up
        p.add(tube([(-1.1, 3.0, -.6), (-1.7, 1.3, 1.1), (-1.6, .6, 1.2)], [1.05, .95, .8], 8), S); p.add(tube([(-1.6, .6, 1.3), (-1.7, .45, -1.4)], [.75, .5], 8), S); p.add(tube([(1.0, 3.1, -.5), (1.7, 3.0, 1.9)], [1.05, .85], 8), S); p.add(tube([(1.75, 3.1, 1.9), (1.8, .5, 2.1)], [.85, .62], 8), S); p.add(cbox((1.8, .3, 2.6), (1.2, .7, 2.0), .2), S); p.add(blob((1.75, 3.35, 2.15), (.78, .6, .7), 1, .05, 3), 'stoneL')
        # body, cloak, shoulders
        p.add(tube([(0, 2.6, -.7), (0, 4.4, -.6), (0, 6.4, -.2), (0, 7.4, 0)], [(1.75, 1.35), (1.6, 1.2), (2.0, 1.3), (1.2, 1.0)], 10, up=(0, 0, 1)), S); p.add(lathe([(3.5, .1), (3.0, 1.8), (2.4, 4.2), (2.15, 6.6), (1.3, 7.7)], 12, (0, 0, -.9), fn=lambda a, j: 1 + .07 * sin(a * 9) * (j < 3), a0=pi * .52, a1=pi * 1.48), 'stoneD'); p.add(lathe([(3.4, .1), (2.9, 1.8), (2.3, 4.2), (2.05, 6.6), (1.2, 7.7)][::-1], 12, (0, 0, -.9), a0=pi * .52, a1=pi * 1.48), 'stoneD')
        for s in (-1, 1): p.add(blob((s * 2.1, 6.7, 0), (1.0, .85, 1.0), 2, .05, s + 3), 'stoneL'); p.add(lathe([(1.12, 6.2), (1.2, 6.35), (1.05, 6.5)], 10, (s * 2.1, 0, 0)), S)
        # hood and helm: no face, only a slit
        p.add(blob((0, 8.5, .1), (1.15, 1.35, 1.2), 2, .04, 5), S); p.add(lathe([(1.35, 7.4), (1.42, 8.3), (1.2, 9.3), (.5, 9.95), (0, 10.05)], 10, (0, 0, -.12)), 'stoneD') if False else p.add(blob((0, 8.65, -.25), (1.38, 1.5, 1.25), 2, .05, 9), 'stoneD'); p.add(cbox((0, 8.35, 1.05), (1.35, 1.6, .5), .2), 'stoneL'); p.add(box((0, 8.6, 1.31), (.95, .16, .06)), 'winC'); p.add(box((0, 8.05, 1.31), (.1, .85, .08)), 'stoneD')
        # arms to the sword
        p.add(tube([(2.2, 6.5, .1), (2.3, 5.0, 1.3), (.7, 4.7, 2.9)], [.72, .62, .5], 8), S); p.add(tube([(-2.2, 6.5, .1), (-2.2, 5.0, 1.3), (-.6, 4.9, 2.9)], [.72, .62, .5], 8), S); p.add(blob((.4, 4.7, 3.05), (.6, .5, .55), 1, .05, 1), 'stoneL'); p.add(blob((-.35, 5.05, 3.05), (.6, .5, .55), 1, .05, 2), 'stoneL')
        p.add(rod((0, 4.2, 3.05), (0, 5.9, 3.05), .22, .2, 8), 'stoneD'); p.add(blob((0, 6.1, 3.05), .36, 1, .03, 1), 'stoneL'); p.add(cbox((0, 4.05, 3.05), (2.7, .42, .5), .1), 'stoneL'); p.add(slab([(-.5, 3.9), (-.42, .2), (0, -.4), (.42, .2), (.5, 3.9)][::1], .26), S) if False else p.add(tube([(0, 3.9, 3.05), (0, .3, 3.05), (0, -.3, 3.05)], [(.52, .15), (.45, .13), (.1, .05)], 4, up=(0, 0, 1)), 'stoneL')
    for i in range(34):
        c = R.choice(((2.1, 8.25, 0, .8), (-2.1, 8.25, 0, .8), (0, 10.7, -.25, .9), (1.7, 4.6, 2.0, .6), (-1.6, 2.3, 1.2, .8), (0, 5.2, 3.0, .8), (0, 1.55, 0, 3.8), (0, 1.5, 0, 4.2))); p.add(blob((c[0] + R.uniform(-1, 1) * c[3], c[1] - R.uniform(0, .12), c[2] + R.uniform(-1, 1) * c[3]), (R.uniform(.3, .8), .16, R.uniform(.3, .7)), 1, .25, i), R.choice(('moss', 'mossD')))
    for i in range(16): a = R.choice((1.7, -1.7, .6, -.6, 2.4)); x = a + R.uniform(-.5, .5); z = R.uniform(-.8, 1.0); y = R.uniform(7.0, 7.9); L = R.uniform(1.2, 3.4); p.add(strip([(x, y, z + .7), (x * 1.08, y - L * .5, z + 1.0), (x * 1.05, y - L, z + .95)], [.1, .14, .03], up=(0, 0, 1)), 'fern', True)
    [p.add(rock((sin(a) * d, .3, cos(a) * d), k, i), S if i % 2 else 'stoneD') for i, (a, d, k) in enumerate(((.5, 6.2, .9), (2.2, 6.6, 1.2), (3.6, 6.0, .7), (5.1, 6.4, 1.0)))]

def hollowlog():
    """a fallen giant you can walk through"""
    blk = []
    for i in range(9): z = -10 + i * 2.5; blk += [[2.75, z, .75], [-2.75, z, .75]]
    p = Part('lm_hollowlog', 'landmarks', block=blk + [[4.6, -13.4, 1.6], [-4.6, -13.4, 1.6]]); R = p.rnd; n = 13; m = 16; v = []; f = []
    prof = lambda k, a, r: r * (1 + .06 * sin(a * 8 + k) + .04 * mnoise.noise(V(k * .7, a, 3)))
    for k in range(n):
        z = -12 + k * 2; r0 = 3.3 - k * .06; r1 = 2.55 - k * .03
        for r in (r0, r1):
            for i in range(m): a = TAU * i / m; q = prof(k, a, r); v.append(V(sin(a) * q, 1.75 + cos(a) * q, z + (R.uniform(-.7, .7) if k in (0, n - 1) else 0)))
    for k in range(n - 1):
        for i in range(m):
            j = (i + 1) % m; a = k * 2 * m
            if (k, i) in ((5, 1), (5, 2), (6, 1), (6, 2), (6, 3), (9, 13), (9, 14)): continue  # holes that let the light in
            f.append((a + i, a + 2 * m + i, a + 2 * m + j, a + j)); f.append((a + m + i, a + m + j, a + 3 * m + j, a + 3 * m + i))
    half = len(f); p.add((v, f), 'bark'); p.M = ['bark' if i % 2 == 0 else 'woodL' for i in range(half)]
    e = (n - 1) * 2 * m; p.add((v, [(m + i, i, (i + 1) % m, m + (i + 1) % m) for i in range(m)][::1]), 'logend'); p.add((v, [(e + i, e + m + i, e + m + (i + 1) % m, e + (i + 1) % m) for i in range(m)]), 'logend')
    p.add(box((0, -.45, 0), (3.4, .5, 23.5)), 'mossD')
    # roots, torn out of the ground
    for i in range(12): a = TAU * i / 12 + R.uniform(-.2, .2); L = R.uniform(2.2, 4.6); c = V(sin(a) * 2.9, 1.75 + cos(a) * 2.9, -12); p.add(tube(crv([c + V(0, 0, 1), c + V(sin(a) * L * .5, cos(a) * L * .5, -.9), c + V(sin(a + .3) * L, cos(a + .3) * L, -1.6 - R.random())], 5), [.62, .5, .36, .2, .05], 7), 'barkD')
    for s, z, L in ((1, 4.5, 3.6), (-1, 7.5, 2.8), (1, -4, 2.2)): p.add(tube(bez((s * 2.6, 3.4, z), (s * 3.8, 5.2, z + .4), (s * 4.2, 5.2 + L * .6, z + 1.2), 5), [.6, .48, .36, .24, .08], 7), 'bark')
    for i in range(30): z = R.uniform(-11, 11); a = R.uniform(-.95, .95); r = 3.28 - (z + 12) * .03; p.add(blob((sin(a) * r, 1.75 + cos(a) * r, z), (R.uniform(.5, 1.3), .22, R.uniform(.5, 1.4)), 1, .22, i), R.choice(('moss', 'moss', 'mossD')))
    for i in range(9): z = R.uniform(-10, 10); s = R.choice((-1, 1)); a = s * R.uniform(1.0, 1.5); r = 3.25 - (z + 12) * .03; c = V(sin(a) * r, 1.75 + cos(a) * r, z); p.add(lathe([(.08, -.08), (.55, .0), (.5, .1), (0, .16)], 9, c + V(s * .2, 0, 0)), 'capB'); p.add(lathe([(.05, -.06), (.36, .0), (.32, .08), (0, .12)], 8, c + V(s * .1, .42, .4)), 'capS')
    for i in range(8): z = R.uniform(-9, 9); x = R.uniform(-1.2, 1.2) + (1.2 if i % 2 else -1.2) * .4; k = R.uniform(.7, 1.2); p.add(lathe([(.05 * k, 0), (.04 * k, .3 * k)], 6, (x, -.2, z)), 'capS'); p.add(lathe([(.05 * k, .26 * k), (.22 * k, .28 * k), (.18 * k, .4 * k), (0, .48 * k)], 8, (x, -.2, z)), 'winC')
    for z in (-7, 1, 8): p.add(rod((.3, 4.15, z), (.3, 3.45, z), .015, .015, 3), 'rope'); lantern(p, .3, 3.2, z, 1.3)
    for i in range(6): z = -10 + i * 4; p.add(tube([(0, 0, 0), (.2, .8, 0), (.1, 1.5, .1)], [.08, .06, .02], 5) if False else blob((R.choice((-1, 1)) * 3.7, .1, z), (.9, .5, 1.1), 1, .2, i), 'mossD')

def belltower():
    p = Part('lm_belltower', 'landmarks', block=[[.2, 0, 2.9], [-4.4, 3.0, 1.1], [4.6, -3.6, 1.2]]); R = p.rnd
    with p.at(0, -1.6, 0, rz=-.13, rx=.05):
        k = 3.9
        for i in range(16):
            y = i * .8; w = k * (1 - i * .012)
            for a in range(4):
                for j in range(4):
                    if (i in (4, 5, 6) and a == 0 and j in (1, 2)) or (i > 12 and R.random() < .3): continue
                    with p.at(0, y + .4, 0, ry=a * pi / 2): p.add(cbox(((j - 1.5) * w / 4 + (.18 if i % 2 else -.18) * (j not in (0, 3)), 0, w / 2 - .22 + R.uniform(-.03, .05)), (w / 4 - .03, .77, .5), .05), R.choice(('stone', 'stone', 'stoneL', 'stoneD')))
        p.add(box((0, 6, 0), (k - .8, 12, k - .8)), 'black'); p.add(cbox((0, 12.9, 0), (4.3, .4, 4.3), .1), 'stoneL')
        for sx in (-1, 1):
            for sz in (-1, 1): p.add(cbox((sx * 1.65, 14.5, sz * 1.65), (.62, 2.9, .62), .08), 'stone' if sx * sz > 0 else 'stoneL')
        p.add(cbox((0, 16.1, 0), (4.4, .45, 4.4), .1), 'stoneL'); p.add(lathe([(3.1, 16.3), (1.7, 18.4), (.5, 20.6), (0, 22.2)], 4, rot=pi / 4), 'blueD'); [p.add(rod((sin(a) * 3.05, 16.35, cos(a) * 3.05), (0, 22.1, 0), .1, .05, 5), 'iron') for a in (pi / 4 + i * pi / 2 for i in range(4))]; p.add(rod((0, 21.8, 0), (0, 23.6, 0), .06, .02, 5), 'iron'); p.add(box((.35, 23.0, 0), (.8, .4, .04)), 'brass')
        p.add(rod((-1.6, 15.7, 0), (1.6, 15.7, 0), .14, .14, 6), 'woodD'); p.add(lathe([(1.05, 13.6), (.98, 13.75), (.78, 14.3), (.68, 15.0), (.42, 15.4), (.1, 15.5)], 12), 'brass'); p.add(lathe([(.95, 13.62), (0, 14.4)], 12), 'black'); p.add(rod((0, 14.4, 0), (.1, 13.45, 0), .05, .05, 5), 'iron'); p.add(blob((.1, 13.4, 0), .2, 1, 0, 1), 'iron')
        for sx in (-1, 1): p.add(tube([(sx * .9, 5.4, 2.0), (sx * .85, 6.3, 2.0), (0, 7.1, 2.05)], .17, 6), 'stoneL')
        for i in range(22): a = R.randrange(4); u = R.uniform(-1.8, 1.8); y = R.uniform(1.6, 13); L = R.uniform(1, 3.4); w = R.uniform(.12, .3)
        for i in range(26):
            a = R.randrange(4); u = R.uniform(-1.7, 1.7); y = R.uniform(4, 13.2); L = R.uniform(1.0, 3.2)
            with p.at(0, 0, 0, ry=a * pi / 2): p.add(strip([(u, y, 2.05), (u + .1, y - L * .5, 2.12), (u, y - L, 2.08)], [.14, .2, .03], up=(0, 0, 1)), R.choice(('hangmoss', 'willow')), True)
    p.add(lathe([(3.4, -1.2), (3.2, .1), (2.6, .5)], 11, wob=.2, seed=6), 'mossD'); [p.add(rock((x, .1, z), (kx, ky, kz), i), 'stone' if i % 2 else 'stoneD') for i, (x, z, kx, ky, kz) in enumerate(((-4.4, 3.0, 1.1, .8, .9), (4.6, -3.6, 1.2, .9, 1.0), (3.4, 3.4, .7, .5, .6), (-3.8, -2.6, .6, .5, .6)))]
    with p.at(-2.2, .2, 5.0, ry=.7, rz=.25): p.add(cbox((0, 0, 0), (4.6, .8, .6), .08), 'stoneL')

def leviathan():
    """the bones of something enormous, sunk to the ribs"""
    blk = []; rib = []
    for i in range(9):
        z = -9 + i * 2.2; t = 1 - abs(i - 3.6) / 7.5; w = 3.6 * t + .6; h = 6.4 * t + .5; rib.append((z, w, h)); blk += [[w, z, .5], [-w, z, .5]]
    p = Part('lm_leviathan', 'landmarks', block=blk + [[0, 14.6, 2.6], [0, 17.4, 1.7]]); R = p.rnd
    for i, (z, w, h) in enumerate(rib):
        for s in (-1, 1):
            if i == 6 and s == 1: p.add(tube(crv([(w, -1, z), (w * 1.15, h * .3, z), (w * 1.05, h * .5, z + .1)], 4), [.34, .32, .3, .12], 7), 'bone'); continue
            p.add(tube(crv([(s * w * .95, -1.2, z + .3), (s * w * 1.2, h * .4, z), (s * w * .85, h * .85, z - .1), (s * .35, h, z - .3)], 9), [.2, .3, .33, .34, .33, .31, .28, .24, .2], 7), 'bone')
        p.add(blob((0, h + .12, z - .3), (.62, .5, .72), 1, .08, i), 'bone'); p.add(tube([(0, h + .4, z - .3), (0, h + 1.5, z - .8)], [.24, .05], 5), 'bone')
        if i % 2 == 0: [p.add(strip([(s * w * k, h * q, z), (s * w * k, h * q - 1.0, z + .1), (s * w * k, h * q - R.uniform(1.6, 2.4), z)], [.2, .22, .03], up=(s, 0, .2)), 'hangmoss', True) for s in (-1, 1) for k, q in ((1.0, .7),)]
    for i in range(8): z = -11 - i * 1.5; y = 1.7 - i * .32; k = .5 - i * .045; p.add(blob((sin(i * .5) * .8, max(-.1, y), z), (k, k, k * 1.2), 1, .1, i + 20), 'bone')
    for i in range(3): p.add(blob((0, 3.2 - i * .35, 9.6 + i * 1.15), (.55, .5, .65), 1, .1, i), 'bone')
    # skull
    with p.at(0, .6, 12.6, rx=.12):
        p.add(tube(crv([(0, 1.9, -.6), (0, 2.2, 1.2), (0, 1.5, 3.4), (0, .8, 6.0), (0, .55, 7.0)], 9), [(1.2, 1.1), (2.1, 1.5), (2.3, 1.6), (2.0, 1.25), (1.55, .95), (1.3, .75), (1.05, .6), (.8, .45), (.35, .25)], 12, up=(0, 1, 0)), 'bone')
        for s in (-1, 1): p.add(blob((s * 1.6, 2.35, 1.35), (.62, .6, .8), 2, .04, 1), 'black'); p.add(tube([(s * 1.1, 3.1, .7), (s * 1.75, 3.15, 1.4), (s * 1.65, 2.6, 2.4)], [.25, .3, .18], 6), 'bone'); p.add(blob((s * .4, 1.25, 6.0), (.16, .14, .34), 1, 0, 1), 'black'); p.add(tube(crv([(s * 1.4, 3.0, 0), (s * 2.6, 4.0, -.8), (s * 3.2, 5.6, -.6), (s * 2.9, 6.9, .2)], 7), [.42, .4, .36, .3, .22, .14, .03], 8), 'antler'); [p.add(rod((s * (1.45 - k * .16), .75 - k * .06, 2.6 + k * .8), (s * (1.5 - k * .16), -.35 - k * .05, 2.75 + k * .8), .17, .02, 5), 'white') for k in range(6)]; p.add(tube([(s * 1.5, .5, .4), (s * 1.6, -.6, 2.6), (s * .9, -.8, 6.2), (s * .2, -.75, 6.9)], [.36, .34, .26, .16], 6), 'bone')
    for i in range(24): i_, (z, w, h) = R.choice(list(enumerate(rib))); a = R.uniform(-1, 1); p.add(blob((a * .8, h + .45, z + R.uniform(-.6, .6)), (R.uniform(.3, .6), .16, .4), 1, .2, i), R.choice(('moss', 'mossD')))
    [p.add(blob((x, 3.55, z), (.7, .16, .6), 1, .2, i), 'moss') for i, (x, z) in enumerate(((.3, 14.2), (-.6, 15.2)))]

def arch():
    p = Part('lm_arch', 'landmarks', block=[[-6.6, 0, 3.0], [6.4, .2, 3.3], [9.4, 2.2, 1.6], [-9.6, -1.6, 1.5]]); R = p.rnd; n = 17; m = 12
    for mat, sc, dy in (('sandst', 1, 0),):
        P = []; rr = []
        for i in range(n): t = i / (n - 1); a = pi * (1 - t); x = cos(a) * 6.8; y = -1.5 + sin(a) ** .72 * 11.2; P.append((x, y, .5 * sin(t * 6))); k = abs(t - .5) * 2; rr.append((1.35 + 2.0 * k ** 2.2, 1.5 + 1.7 * k ** 2)); rr[-1] = (rr[-1][0] * R.uniform(.92, 1.08), rr[-1][1] * R.uniform(.92, 1.08))
        v, f = tube(P, rr, m, up=(0, 0, 1)); v = [q * (1 + .06 * mnoise.noise(q * .5)) for q in v]; p.add((v, f), mat)
    # strata: paint faces in bands by height
    cols = ('sandst', 'sandstL', 'sandst', 'sandstD', 'sandst', 'sandstL')
    for i, q in enumerate(p.F): y = sum(p.V[j].y for j in q) / len(q); p.M[i] = cols[int((y + 3) / 1.35 + .25 * mnoise.noise(V(q[0], 0, 0))) % len(cols)]
    for i, (x, z, a, b, c) in enumerate(((9.4, 2.2, 1.9, 1.4, 1.6), (-9.6, -1.6, 1.8, 2.2, 1.7), (3.2, 3.6, .9, .7, .8), (-3.6, -3.4, 1.1, .7, .9), (7.6, -3.8, 1.3, 1.0, 1.1), (-6.6, 4.0, 1.2, .8, 1.0))): p.add(rock((x, .1, z), (a, b, c), i + 3), 'sandst' if i % 2 else 'sandstL')
    for i in range(3): p.add(rock((-.6 + i * .7, 10.9 + (i == 1) * .5, .1), (.8, .5, .8), i + 30, 1), 'sandstL')

def temple():
    """a doorway in the sand between two seated lions, columns beyond"""
    blk = [[-4.4, 4.2, 1.7], [4.4, 4.2, 1.7], [-3.6, -2, 2.6], [3.6, -2, 2.6], [0, -4.0, 2.6]] + [[s * 7.4, z, .8] for s in (-1, 1) for z in (-3, 1.4, 5.8)]
    p = Part('lm_temple', 'landmarks', block=blk); R = p.rnd; A, B, C = 'sandstL', 'sandst', 'sandstD'
    for i in range(3): p.add(cbox((0, .1 + i * .32, -.6 - i * .5), (13.5 - i * 1.5, .5, 9 - i * 1.3), .1), A if i % 2 else B)
    for s in (-1, 1): p.add(cbox((s * 3.7, 4.3, -2.2), (4.2, 7.8, 3.6), .15, taper=.86), B); [p.add(cbox((s * 3.7, 1.6 + k * 1.5, -2.2), (4.34 - k * .13, .16, 3.74 - k * .13), .1), A) for k in range(5)]
    p.add(cbox((0, 6.6, -2.4), (4.4, 2.0, 3.0), .1), A); p.add(cbox((0, 8.45, -2.2), (10.6, .7, 4.2), .15), A); p.add(cbox((0, 9.0, -2.2), (11.2, .45, 4.7), .1), B); p.add(box((0, 3.2, -1.7), (3.2, 5.2, 1.4)), 'black'); [p.add(cbox((s * 1.75, 3.3, -.75), (.5, 5.0, .6), .06), A) for s in (-1, 1)]; p.add(cbox((0, 5.7, -.75), (4.4, .6, .7), .06), A)
    p.add(lathe([(1.0, 0), (1.05, .12), (.9, .2)], 16), 'gold') if False else None
    with p.at(0, 7.0, -.72, rx=pi / 2): p.add(lathe([(.85, 0), (.8, .16), (.45, .22), (.4, .1), (0, .12)], 16), 'gold')
    for i in range(12): a = TAU * i / 12; p.add(rod((sin(a) * .95, 7.0 + cos(a) * .95, -.72), (sin(a) * 1.35, 7.0 + cos(a) * 1.35, -.72), .09, .02, 4), 'gold')
    for i in range(18): s = R.choice((-1, 1)); p.add(box((s * (3.7 + R.uniform(-1.4, 1.4)), 2.2 + int(R.random() * 4) * 1.5, -.33 - .02 * i / 18), (R.uniform(.25, .5), R.uniform(.35, .7), .08)), C)
    for s in (-1, 1):
        with p.at(s * 4.4, .7, 4.2, ry=0):  # lions
            p.add(cbox((0, .3, 0), (2.3, .9, 4.6), .15), B); p.add(tube([(0, 1.6, -1.6), (0, 1.75, -.4), (0, 2.1, .9), (0, 2.6, 1.5)], [(.75, .85), (.8, .8), (.75, .85), (.6, .6)], 9, up=(0, 1, 0)), A); [p.add(cbox((q * .55, 1.02, 1.6), (.46, .56, 2.0), .12), A) for q in (-1, 1)]; [p.add(blob((q * .72, 1.35, -1.3), (.5, .7, .95), 1, .05, 1), A) for q in (-1, 1)]
            p.add(blob((0, 3.0, 1.45), (1.02, 1.1, .75), 2, .1, 2), C); p.add(blob((0, 3.05, 1.95), (.6, .62, .6), 1, .04, 3), A); p.add(cbox((0, 2.85, 2.45), (.5, .4, .5), .12), A); p.add(blob((0, 3.0, 2.72), (.14, .09, .06), 1, 0, 1), C); [p.add(blob((q * .27, 3.2, 2.42), .08, 1, 0, 1), 'winC') for q in (-1, 1)]; [p.add(blob((q * .6, 3.75, 1.75), (.22, .26, .12), 1, 0, 1), A) for q in (-1, 1)]; p.add(tube([(.5, 1.3, -2.1), (1.15, 1.0, -1.7), (1.2, .95, -.6)], [.14, .13, .2], 6), A)
        for i, z in enumerate((-3, 1.4, 5.8)):
            H = (6.2, 6.6, 3.0)[i] if s > 0 else (6.6, 3.8, 6.4)[i]; p.add(cbox((s * 7.4, .3, z), (1.7, .7, 1.7), .1), B); n = int(H / 1.05); [p.add(lathe([(.66 - k * .012, .65 + k * 1.05), (.7 - k * .012, 1.15 + k * 1.05), (.64 - k * .012, 1.67 + k * 1.05)], 10, (s * 7.4 + R.uniform(-.04, .04), 0, z + R.uniform(-.04, .04)), rot=R.random()), A if k % 2 else B) for k in range(n)]
            if H > 6: p.add(cbox((s * 7.4, .65 + n * 1.05 + .3, z), (1.75, .6, 1.75), .2, taper=1.1), A)
    with p.at(9.4, .5, 7.4, rz=pi / 2 - .1, ry=.5): [p.add(lathe([(.62, k * 1.05 - 2), (.66, k * 1.05 - 1.5), (.62, k * 1.05 - .98)], 10), A if k % 2 else B) for k in range(4)]
    for i, (x, z, a, b, c) in enumerate(((-6.5, -4.5, 4.2, 2.2, 3.2), (6.8, -5.0, 4.0, 2.8, 3.0), (0, -6.4, 6.0, 3.2, 3.2), (-9.6, 3.2, 2.8, .8, 3.4), (3.2, 7.4, 2.6, .5, 1.8))): p.add(blob((x, -.2, z), (a, b, c), 2, .1, i, -.1), 'adobeL')

def ship():
    """a longship caught in the ice, sail frozen stiff"""
    p = Part('lm_ship', 'landmarks', block=[[x, z, 2.0] for x, z in ((0, -7), (0, -4.5), (0, -2), (0, .5), (0, 3), (0, 5.5), (0, 8))] + [[3.6, 5, 1.0], [-3.8, -5, 1.1]]); R = p.rnd
    with p.at(0, .3, 0, rz=.16, rx=-.07):
        n = 15; ring = 9; W = lambda t: 2.5 * (1 - abs(t) ** 2.6) + .1; K = lambda t: -1.7 + abs(t) ** 2.6 * 3.0; G = lambda t: 1.5 + abs(t) ** 3 * 3.0
        def sec(t, o=0): w, k, g = W(t) - o, K(t) + o, G(t); return [V(sin((i / (ring - 1) - .5) * pi) * w * (1 if True else 1), k + (g - k) * (1 - cos((i / (ring - 1) - .5) * pi)) ** .8, t * 10.5) for i in range(ring)]
        v = []; [v.extend(sec(-1 + 2 * k / (n - 1))) for k in range(n)]; f = []; cols = []
        for k in range(n - 1):
            for i in range(ring - 1): a = k * ring + i; f.append((a, a + ring, a + ring + 1, a + 1)[::-1]); cols.append(('hull', 'hullL')[(i if i < 4 else 7 - i) % 2])
        o = len(p.F); p.add((v, f), 'hull'); p.M[o:] = cols; v2 = []; [v2.extend(sec(-1 + 2 * k / (n - 1), .16)) for k in range(n)]; p.add((v2, [q[::-1] for q in f]), 'hull')
        for s in (0, ring - 1): p.add(tube([v[k * ring + s] + V(0, .05, 0) for k in range(n)], .13, 5), 'woodL')
        p.add(([V(-W(t) * .86 * q, .35, t * 10.5) for t in (-.7, -.35, 0, .35, .7) for q in (1, -1)], [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(4)]), 'plank', False); p.add(([V(-W(t) * .86 * q, .62, t * 10.5) for t in (-.7, -.35, 0, .35, .7) for q in (1, -1)], [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(4)]), 'snowS', True)
        for s, h in ((1, 1), (-1, .8)):  # stem posts: a curled neck forward, a curl aft
            P = crv([(0, 4.2, s * 10.2), (0, 6.2, s * 11.4), (0, 7.9 * h + .6, s * 11.3), (0, 8.4 * h + .5, s * 10.4), (0, 7.7 * h + .5, s * 10.1)], 9); p.add(tube(P, [(.2, .55), (.2, .5), (.19, .45), (.18, .4), (.17, .36), (.16, .32), (.15, .28), (.13, .22), (.05, .08)], 6, up=(1, 0, 0)), 'hullL'); [p.add(blob(q + V(0, .28, 0), (.24, .12, .34), 1, .1, i), 'snow') for i, q in enumerate(P[4:8])]
        p.add(tube([(0, .3, .4), (0, 11.5, .2)], [.3, .16], 8), 'woodL'); p.add(rod((-4.3, 9.6, .5), (4.3, 9.9, .5), .15, .12, 6), 'wood')
        nx, ny = 8, 6; sv = [V(-4.0 + 8.0 * i / nx, 9.6 - 5.8 * j / ny + (.35 * sin(i * 1.7) if j == ny else 0), .55 + 1.25 * sin(pi * j / ny * .8) * sin(pi * (i + .5) / (nx + 1))) for j in range(ny + 1) for i in range(nx + 1)]
        for i in range(nx): p.add((sv, [(j * (nx + 1) + i, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1, j * (nx + 1) + i + 1) for j in range(ny) if not (i in (5, 6) and j > 3)]), 'red' if i % 2 else 'sailT', True)
        for i in range(20): x = R.uniform(-4, 4); p.add(lathe([(0, -R.uniform(.3, 1.3)), (.07, 0)], 4, (x, 9.6 + x * .035, .5)), 'iceL')
        for s in (-1, 1):
            for z in (-9.5, 9.5): p.add(rod((s * .3, 4.0, z), (0, 11.2, .2), .025, .025, 3), 'rope')
            for i in range(9):
                t = -.66 + i * .165
                with p.at(s * (W(t) + .06), G(t) - .12, t * 10.5, rz=-s * pi / 2, rx=0): p.add(lathe([(.5, -.03), (.5, .04), (.16, .1), (0, .16)], 10), ('red', 'gold', 'blue')[i % 3]); p.add(lathe([(.15, .09), (.1, .2), (0, .22)], 7), 'iron')
    # snow and ice over everything
    for i in range(16): z = R.uniform(-9, 9); s = R.choice((-1, 1)); p.add(blob((s * R.uniform(.1, 1.7), 1.5, z), (R.uniform(.5, 1.1), .3, R.uniform(.5, 1.2)), 1, .15, i), 'snow')
    p.add(blob((0, -.2, 0), (6.2, .9, 13), 2, .12, 3, -.05), 'snow') if False else None
    for i in range(26): a = R.random() * TAU; d = R.uniform(.95, 1.25); x, z = sin(a) * 3.6 * d, cos(a) * 11.5 * d; h = R.uniform(.7, 2.6); l = V(sin(a) * .5, 0, cos(a) * .3); w = R.uniform(.25, .55); p.add(tube([(x, -.5, z), V(x, h * .7, z) + l * .6, V(x, h, z) + l], [w, w * .7, .02], 5), R.choice(('ice', 'iceL', 'iceD')))
    for i in range(12): a = TAU * i / 12; p.add(blob((sin(a) * 3.6, -.1, cos(a) * 11), (2.0, .7, 2.6), 1, .15, i), 'snow')

def icespires():
    p = Part('lm_icespires', 'landmarks', block=[[0, 0, 2.2], [3.4, 1.6, 1.3], [-3.0, 2.2, 1.2], [-2.6, -2.8, 1.3], [2.8, -3.0, 1.1], [6.2, -.8, .9], [-6.0, .2, .9]]); R = p.rnd
    def spire(x, z, h, w, lean, mats):
        a = R.random() * TAU; l = V(sin(a), 0, cos(a)) * lean; b = V(x, -.8, z); t = R.random() * 6; p.add(tube([b, b + V(0, h * .3, 0) + l * .3, b + V(0, h * .78, 0) + l * .8, b + V(0, h, 0) + l], [w, w * .95, w * .55, .02], 6, twist=.12), mats[0]); p.add(tube([b + V(w * .5, 0, 0), b + V(w * .55, h * .5, .1) + l * .5, b + V(w * .4, h * .62, 0) + l * .6], [w * .55, w * .4, .02], 5), mats[1])
    spire(0, 0, 17, 1.9, 1.2, ('iceL', 'ice'))
    for x, z, h, w in ((3.4, 1.6, 11.5, 1.2), (-3.0, 2.2, 9.6, 1.1), (-2.6, -2.8, 12.4, 1.25), (2.8, -3.0, 8.4, 1.0), (6.2, -.8, 6.2, .8), (-6.0, .2, 5.6, .8), (.8, 5.2, 4.6, .7), (-1.0, -6.0, 5.4, .75)): spire(x, z, h, w, R.uniform(.6, 1.6), R.choice((('ice', 'iceL'), ('iceL', 'iceD'), ('ice', 'iceD'))))
    for i in range(26): a = R.random() * TAU; d = R.uniform(2, 8); spire(sin(a) * d, cos(a) * d, R.uniform(1.2, 3.2), R.uniform(.2, .42), .5, ('ice', 'iceL') if i % 2 else ('iceD', 'ice'))
    p.add(tube([(0, .4, 0), (.3, 5, 0), (.8, 11, .4)], [.7, .5, .1], 6), 'winC')  # light held in the tallest
    for i in range(12): a = TAU * i / 12; d = R.uniform(3, 7); p.add(blob((sin(a) * d, -.15, cos(a) * d), (R.uniform(1.4, 2.6), .7, R.uniform(1.4, 2.4)), 1, .15, i), 'snow' if i % 3 else 'snowS')

def lookout():
    """the top of the giant: a ring of set stones, a brass telescope, a bench, a cairn and a flag"""
    p = Part('lm_lookout', 'landmarks', block=[[0, .6, .75], [-3.6, -2.4, 1.0], [3.7, -2.2, .3]], spy=[0, 1.6, -.5]); R = p.rnd
    p.add(lathe([(5.3, -1.6), (5.2, -.02), (4.9, .1), (0, .12)], 14, wob=.03, seed=2), 'stoneD')
    for i in range(22): a = TAU * i / 22; r = R.uniform(4.35, 4.75); p.add(cbox((sin(a) * r, .12, cos(a) * r), (R.uniform(.9, 1.25), .16, R.uniform(.7, .95)), .05, (0, a, 0)), R.choice(('stone', 'stone', 'stoneL')))
    for i in range(12): a = TAU * i / 12 + .2; r = R.uniform(2.5, 3.3); p.add(cbox((sin(a) * r, .12, cos(a) * r), (R.uniform(1.1, 1.5), .1, R.uniform(.9, 1.3)), .05, (0, a + R.uniform(-.2, .2), 0)), R.choice(('stone', 'stoneL')))
    # low wall on the side of the drop, with a gap to look through
    for i in range(15):
        a = -1.25 + i * .178; r = 5.0
        if abs(a) > .18: p.add(cbox((sin(a) * r, .42, cos(a) * r), (.88, .8 + R.uniform(-.1, .14), .5), .07, (0, a, R.uniform(-.03, .03))), R.choice(('stone', 'stoneD', 'stoneL')))
    # the telescope: three wooden legs, a brass tube in three draws, looking out and a little down
    t = V(0, 1.55, .6)
    for a in (0, TAU / 3, 2 * TAU / 3): e = V(sin(a + .5) * .72, .1, .6 + cos(a + .5) * .72); p.add(rod(t + V(0, -.08, 0), e, .05, .038, 6), 'wood'); p.add(lathe([(.07, -.02), (.06, .06)], 6, tuple(e)), 'iron')
    p.add(blob(t, .13, 1, 0, 1), 'brass'); d = V(0, -.06, 1).normalized(); q = t + V(0, .14, 0)
    for a, b, r in ((-.95, -.35, .075), (-.4, .35, .1), (.3, 1.05, .135)): p.add(tube([q + d * a, q + d * b], [r, r], 10), 'brass'); p.add(tube([q + d * (b - .05), q + d * (b + .02)], [r * 1.18, r * 1.18], 10), 'iron')
    p.add(tube([q + d * -1.02, q + d * -.93], [.1, .08], 8), 'iron')
    # a bench worn smooth, a lantern, somebody's mug
    with p.at(-2.6, .1, .9, ry=.9):
        p.add(cbox((0, .5, 0), (1.9, .1, .5), .03), 'woodL'); [p.add(cbox((x, .24, 0), (.14, .46, .42), .03), 'wood') for x in (-.7, .7)]; p.add(cbox((0, .92, -.24), (1.9, .32, .07), .02, (-.12, 0, 0)), 'woodL'); [p.add(rod((x, .5, -.2), (x, 1.05, -.27), .04, .035, 5), 'wood') for x in (-.75, .75)]
        p.add(lathe([(.055, 0), (.06, .13), (.045, .13), (.045, .03)], 8, (.6, .55, .05)), 'red')
    lantern(p, 2.3, .12, 1.8, 1.5)
    # the cairn everyone adds a stone to
    y = .05
    for i in range(9): r = .95 - i * .085; p.add(rock((-3.6 + R.uniform(-.06, .06), y + r * .3, -2.4 + R.uniform(-.06, .06)), (r, r * .42, r * .9), i, 1), R.choice(('stone', 'stoneD', 'stoneL'))); y += r * .56
    for i in range(9): a = R.random() * TAU; p.add(rock((-3.6 + sin(a) * 1.25, .16, -2.4 + cos(a) * 1.25), R.uniform(.12, .24), i + 20, 1), 'stoneL')
    # the flag
    p.add(lathe([(.42, 0), (.34, .3), (.14, .42)], 8, (3.7, .05, -2.2)), 'stoneD'); p.add(rod((3.7, .1, -2.2), (3.7, 6.4, -2.2), .075, .05, 7), 'woodD'); p.add(blob((3.7, 6.5, -2.2), .12, 1, 0, 3), 'brass')
    n = 8; top = [V(3.72 + i * .3, 6.1 - i * .035 + sin(i * .9) * .05, -2.2 + sin(i * .95) * .16 * i / 4) for i in range(n)]; w = [1.35 - i * .085 for i in range(n)]
    p.add((top + [v - V(0, w[i], 0) for i, v in enumerate(top)], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]), 'blue', True)

def build():
    for f in (oldoak, windmill, colossus, hollowlog, belltower, leviathan, arch, temple, ship, icespires, lookout): f()
