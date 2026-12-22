"""The monsters of G.P.T.'s service, one function each. Built with hw_lib and hw_parts."""
import math, numpy as np
from hw_lib import *
from hw_parts import *
MONSTERS = {}
def monster(f): MONSTERS[f.__name__] = f; return f
def countershade(B, dark, light, y0, y1, belly=.45, back=.55, bw=.18):
    """darker down the back, paler on the belly, dusty at the feet"""
    B.paint(lambda V, N, C: C*(1-.3*ss(.28, .0, V[:, 1])[:, None]))
    B.paint(lambda V, N, C: mix(C, lin(light), (belly*ss(.3, .95, N[:, 2])*ss(bw, bw*.5, np.abs(V[:, 0]))*ss(y1, y1-.12, V[:, 1])*ss(y0-.1, y0, V[:, 1]))[:, None]))
    B.paint(lambda V, N, C: mix(C, lin(dark), (back*ss(.1, -.75, N[:, 2])*ss(y0-.02, y0+.1, V[:, 1]))[:, None]))

# ---------------------------------------------------------------- goblins
def goblin(name, skin='#74884a', dark='#4b5c2c', light='#b4b374', ears=True, face=True, belly=1., hands='fist', head=1.1, eyec='#ffb52e', nose=1., tri=1200, warts=True, **d):
    """the common goblin: big bat ears, a long drooping nose, an underbite; long arms, short bowed legs"""
    M = Model(name, **{**dict(hip=.53, th=.26, sn=.27, hx=.125, shx=.215, tk=.86, armK=1.08, hunch=.44, crouch=.62, arm=1.0, leg=.16), **d}); B = M.sculpt(vox=.0115, k=.035, ws=.03); M.B = B; B.col = lin(skin); tk = M.d['tk']; w = M.d['w']; ak = M.k; Lh = M.d['th']; Ls = M.d['sn']; hc = mix(lin(skin), lin(dark), .4)
    B.ell('hips', (0, .0, -.005), (.135*w, .11, .115*w)); B.ell('hips', (0, .13*tk, .025), (.15*w*belly, .15, .14*w*belly), None, .06); B.ell('chest', (0, -.01, -.005), (.155*w, .16*tk, .12*w), None, .06)
    B.tube('chest', [(-.13*w, .08*tk, -.02), (0, .12*tk, -.035), (.13*w, .08*tk, -.02)], [.075*w, .085*w, .075*w], None, .05); B.tube('chest', [(0, .1*tk, -.01), (0, .3*tk, .02)], [.075, .066], None, .04)
    goblin_head(M, B, skin, dark, face, head, eyec, nose, ears)
    B.tube('sh*', [(0, 0, 0), (0, -.13*ak, .004), (0, -.28*ak, 0)], [.062*w, .046*w, .04*w], None, .03); B.tube('el*', [(0, 0, 0), (0, -.09*ak, -.004), (0, -.225*ak, 0)], [.04*w, .052*w, .038*w], None, .02)
    (fist if hands == 'fist' else paw)(M, B, hc, .056*w**.5)
    B.tube('th*', [(-.012, .0, 0), (.012, -Lh*.5, .022), (0, -Lh, .008)], [.08*w, .068*w, .048*w], None, .04); B.tube('kn*', [(0, 0, .008), (.004, -Ls*.38, -.014), (0, -Ls*.78, -.004)], [.048*w, .052*w, .034*w], None, .02); foot(M, B, hc, .054, .15)
    y = M.rest['hips'][1]; countershade(B, dark, light, y, y+.36*tk); M.B = B; M.tri = tri; return M
def goblin_head(M, B, skin, dark, face=True, h=1., eyec='#ffb52e', nose=1., ears=True, inner='#b56f58'):
    H = lambda x, y, z: (x*h, y*h, z*h)
    B.ell('head', H(0, .105, -.005), H(.155, .13, .15), None, .03); B.ell('head', H(0, .03, .055), H(.128, .08, .115), None, .05)
    if face:
        B.tube('head~', [H(.012, .125, .148), H(.06, .142, .15), H(.125, .168, .09)], [.024*h, .031*h, .02*h], None, .02); B.ell('head~', H(.092, .06, .095), H(.045, .038, .045), None, .03)
        B.ell('head', H(0, .035, .125), H(.09, .045, .058), None, .03); B.ell('head', H(0, -.018, .105), H(.094, .036, .072), None, .018)
        B.cut('tube', 'head', [H(-.1, .036, .12), H(-.05, .008, .176), H(0, .002, .19), H(.05, .008, .176), H(.1, .036, .12)], .009*h, dark, .012); B.cut('ell', 'head~', H(.063, .108, .152), H(.034, .027, .03), dark, .02)
        n = nose; B.tube('head', [H(0, .105, .14), H(0, .085, .185+.02*n), H(0, .05, .2+.05*n), H(0, .02, .19+.055*n)], [.02*h, .025*h, .029*h, .013*h], mix(lin(skin), lin('#b0604a'), .35), .025); B.ell('head~', H(.021, .052, .185+.025*n), H(.017, .014, .017), None, .012)
        eye(M, H(.063, .106, .131), .026*h, eyec, look=(.18, -.05, 1))
        for x, L in ((.062, .055), (.03, .028)): fang(M, H(x, .0, .165-.35*max(0, x-.03)), L*h, .011*h, True, 'head~', bend=(.004, 0, .008))
    if ears: ear(M, 'head~', H(.12, .1, -.01), H(.36, .175, -.085), .068*h, skin, inner, up=(.1, 1, .25), bend=(0, .035, .02), notch=.45)
def bracers(M, r=.06, y=(-.1, -.2), col=None, mat='cloth', h=.034):
    for q in y: cuff(M, M.B, 'el*', [q*M.k-h, q*M.k, q*M.k+h], col or P_['leather'], mat, .009, 9, flare=(.003, .003))

@monster
def yes_blade():
    M = goblin('yes_blade'); B = M.B; B.mesh(M.tri)
    smile(M, 'head', T(0, .235, .085)@R(-.62, 0, -.1), .118, .138, .055); M.hard('head', tube([(math.cos(a)*.185, .16+.05*math.sin(a), -.03-.0*a) for a in np.linspace(-.2, math.pi+.2, 11)], .009, 4), P_['leather2'])
    skirt(M, B, 'hips', -.0, lambda a: .19 if math.sin(a) > -.2 else .16, P_['leather'], 16, .27, .022, 2, .34, seed=4)
    panel(M, B, 'hips', -.09, .09, .02, -.25, P_['cream'], 1, .044, 4, 3, .06, 1.15, P_['gold'], hang=-.03, flap=.3); panel(M, B, 'chest', -.105, .105, .09, -.3, P_['cream'], 1, .022, 4, 5, 0, .92, P_['gold']); panel(M, B, 'chest', -.105, .105, .12, -.3, P_['cream'], -1, .022, 4, 4, 0, .95, None)
    belt(M, B, 'hips', .03, .02, .024, None, P_['gold'], 16); sun_on(M, B, 'chest', 0, -.06, .04, .95); bracers(M); return M
def sun_on(M, B, bone, x, y, off, k=1., n=8, col=None, z=1): m = on(B, bone, x, y, z, off); M.hard(bone, lathe([(.042*k, .0), (.03*k, .01*k), (.0, .012*k)], 10), col or P_['gold'], 'metal', m=m@R(math.pi/2, 0, 0)); [M.hard(bone, ([(.048*k, -.014*k, .002), (.086*k, 0, .002), (.048*k, .014*k, .002)], [(0, 1, 2)]), col or P_['gold'], 'metal', m=m@R(0, 0, TAU*i/n)) for i in range(n)]

@monster
def yes_archer():
    M = goblin('yes_archer', '#8a7f96', '#554a66', '#c4b9c4', face=False, w=.9, hip=.57, th=.28, sn=.29, head=1.02, belly=.82, hunch=.5, tri=1000); B = M.B; B.mesh(M.tri); h = 1.02; cl = '#5a6140'; cd = '#3f452c'
    # hood: a second sculpt over the skull, open at the face, trailing a long point
    Hd = M.sculpt(vox=.012, k=.03); Hd.col = lin(cl); Hd.ell('head', (0, .115, -.02), (.182, .165, .178)); Hd.ell('head', (0, .0, -.03), (.15, .11, .14), None, .05); Hd.tube('head', [(0, .2, -.1), (0, .22, -.23), (0, .13, -.36), (0, .0, -.4)], [.1, .065, .035, .012], None, .06); Hd.tube('chest', [(-.15, .1, -.01), (0, .15, -.03), (.15, .1, -.01)], [.09, .1, .09], cd, .05)
    Hd.cut('ell', 'head', (0, .085, .15), (.112, .135, .12), cd, .02); Hd.cut('ell', 'head', (0, .06, .0), (.13, .12, .13), cd, .01); Hd.mesh(620)
    smile(M, 'head', T(0, .07, .128), .112, .132, .06, glow='#ffb52e'); plate(M, B, 'chest', [-.31, -.2, -.1, .0, .1], cd, 'cloth', 14, .014, t=0)
    skirt(M, B, 'hips', .02, .2, cl, 16, .24, .025, 2, .4, seed=8); panel(M, B, 'hips', -.075, .075, .02, -.24, P_['cream'], 1, .046, 3, 3, .05, 1.1, P_['gold'], hang=-.03, flap=.3); belt(M, B, 'hips', .03, .024, .02, None, P_['gold'], 16)
    strap(M, B, 'chest', [(.15, .1, .5), (0, -.1, 1), (-.16, -.22, .6)], .016, P_['leather'], .03)
    q = T(-.06, .02, -.17)@R(.12, 0, .5); M.hard('chest', lathe([(.045, -.2), (.052, -.18), (.056, .16), (.06, .17), (.05, .18)], 9, cap0=True), P_['leather2'], m=q)
    for i in range(5): a = i*1.25; M.hard('chest', join(tube([(math.cos(a)*.026, .1, math.sin(a)*.026), (math.cos(a)*.03, .27, math.sin(a)*.03)], .005, 4), prism([(-.016, .22), (.016, .22), (.014, .28), (0, .3), (-.014, .28)], .003)), P_['red'] if i % 2 else P_['cream'], m=q@T(math.cos(a)*.0, 0, math.sin(a)*.0))
    # the bow, carried in the off hand
    y = -.26*M.k; bw = [(0, y-.05, -.46), (0, y-.02, -.36), (0, y+.075, -.2), (0, y, 0), (0, y+.075, .2), (0, y-.02, .36), (0, y-.05, .46)]; M.hard('elL', tube(bw, [.007, .012, .017, .02, .017, .012, .007], 5, 16), '#6e4a2c'); M.hard('elL', tube([bw[0], bw[-1]], .003, 3), P_['cream']); bracers(M, .054, (-.16,), P_['leather'], h=.06); return M

@monster
def yes_torch():
    # a scorched goblin in a monk's robe, a candle stuck to his hood; the mask glows from inside like a lantern
    M = goblin('yes_torch', '#a8452f', '#5e1f1c', '#d98a4e', face=False, w=.92, head=1., hip=.5, th=.24, sn=.26, belly=.95, hunch=.36, tri=900); B = M.B; hk = '#c8b48c'; hd = '#9a865f'
    B.mesh(M.tri)
    Rb = M.sculpt(vox=.0125, k=.05, ws=.04); Rb.col = lin(hk); Rb.ell('hips', (0, .1, .02), (.172, .2, .158)); Rb.ell('chest', (0, 0, -.005), (.175, .17, .14)); Rb.tube('chest', [(-.14, .07, -.02), (0, .1, -.03), (.14, .07, -.02)], [.088, .1, .088])
    Rb.tube('sh*', [(0, .0, 0), (0, -.14, .0), (0, -.29, 0)], [.076, .066, .074]); Rb.tube('el*', [(0, .02, 0), (0, -.08, -.01), (0, -.16, -.02)], [.066, .08, .1]); Rb.cut('ell', 'el*', (0, -.23, -.015), (.075, .07, .075), hd, .01); Rb.cut('ell', 'hips', (0, -.17, .0), (.16, .16, .15), hd, .01); Rb.tube('chest', [(-.12, .14, .02), (0, .1, .1), (.12, .14, .02), (0, .2, -.13), (-.12, .14, .02)], .042, hd, .03); Rb.mesh(700)
    skirt(M, Both(B, Rb), 'hips', -.03, .3, hk, 16, .26, .012, 3, .26, seed=5, ref=Loose(B, amt=.3), t=0)
    Hd = M.sculpt(vox=.012, k=.03); Hd.col = lin(hk); Hd.ell('head', (0, .11, -.025), (.172, .16, .17)); Hd.ell('head', (0, .0, -.03), (.14, .1, .13), None, .05); Hd.tube('head', [(0, .19, -.09), (0, .2, -.2), (0, .14, -.29)], [.1, .06, .015], None, .06); Hd.cut('ell', 'head', (0, .08, .15), (.112, .13, .12), hd, .02); Hd.cut('ell', 'head', (0, .06, .0), (.125, .115, .125), hd, .01); Hd.mesh(520)
    smile(M, 'head', T(0, .068, .126), .112, .13, .058, glow='#ff8a1e', cheeks=False)
    cd = T(.02, .262, .0)@R(.04, 0, -.1); M.hard('head', lathe([(.075, -.02), (.062, .004), (.046, .016), (.044, .13), (.03, .138), (0, .132)], 9), '#e9dfc4', m=cd); [M.hard('head', tube([(math.cos(a)*.044, .12, math.sin(a)*.044), (math.cos(a)*.052, .12-L_*.6, math.sin(a)*.052), (math.cos(a)*.05, .12-L_, math.sin(a)*.05)], [.011, .013, .017], 5), '#f3ead2', m=cd) for a, L_ in ((.6, .07), (1.9, .1), (3.4, .06), (4.9, .11))]; M.hard('head', tube([(0, .13, 0), (0, .16, 0)], .005, 4), '#17141b', m=cd); M.hard('head', tube([(0, .15, 0), (.004, .19, .0), (-.004, .24, .0), (.004, .3, 0)], [.012, .03, .02, .002], 7, 7), '#ff8a2a', 'glow', m=cd); belt(M, Rb, 'hips', .03, .008, .016, '#8a6a3c', None, 16)
    M.hard('hips', tube([(.05, .03, .185), (.055, -.08, .2), (.05, -.2, .2)], [.011, .01, .012], 5, 5), '#8a6a3c'); sun_on(M, Rb, 'chest', 0, -.06, .006, .9); return M

# ---------------------------------------------------------------- the pikeman: a goblin who grew upwards and never stopped
@monster
def yes_spear():
    sk, dk, lt = '#5b8a72', '#2b5243', '#c3c68c'
    M = goblin('yes_spear', sk, dk, lt, hip=.72, th=.36, sn=.36, hx=.105, shx=.2, tk=1.04, armK=1.16, hunch=.44, crouch=.5, w=.88, belly=.74, head=1.06, nose=1.9, eyec='#ffd23a', arm=1.0, leg=.14, tri=1300); B = M.B
    B.ell('chest', (0, .2, .075), (.04, .045, .04), None, .02); B.mesh(M.tri)  # an apple in that throat
    smile(M, 'head', T(0, .235, .075)@R(-.66, 0, .12), .112, .132, .053); M.hard('head', tube([(math.cos(a)*.178, .155+.05*math.sin(a), -.03) for a in np.linspace(-.2, math.pi+.2, 11)], .009, 4), P_['leather2'])
    # a red topknot, tied high
    M.hard('head', lathe([(.036, -.02), (.044, .0), (.036, .02)], 8), P_['gold'], 'metal', m=T(0, .262, -.09)@R(-.5, 0, 0)); [M.hard('head', spike((math.cos(TAU*i/7)*.018, .265, -.095+math.sin(TAU*i/7)*.018), (math.cos(TAU*i/7)*.085, .43-.05*(i % 2), -.2+math.sin(TAU*i/7)*.075), .034, 4, (0, .05, -.01), 3), '#b23f2c' if i % 2 else '#8a2a20') for i in range(7)]
    skirt(M, B, 'hips', .0, .17, P_['leather'], 16, .23, .02, 2, .4, seed=6); panel(M, B, 'hips', -.075, .075, .02, -.34, P_['cream'], 1, .042, 3, 4, .07, 1.2, P_['gold'], hang=-.04, flap=.26); panel(M, B, 'chest', -.09, .09, .09, -.36, P_['cream'], 1, .022, 4, 5, 0, .9, P_['gold']); belt(M, B, 'hips', .03, .018, .022, None, P_['gold'], 16); sun_on(M, B, 'chest', 0, -.09, .039, .9)
    M.hard('sh*', lathe([(.078, -.05), (.085, -.02), (.073, .04), (.0, .078)], 9), P_['steel2'], 'metal', m=R(0, 0, .25)); bracers(M, .05, (-.15,), P_['steel2'], 'metal', .055); cuff(M, B, 'kn*', [-.29, -.2, -.1, -.04], P_['leather'], off=.01, seg=9); [M.hard('kn*', tube([(math.cos(a)*.056, y, math.sin(a)*.056) for a in np.linspace(0, TAU, 9)], .007, 4), P_['leather2']) for y in (-.12, -.2)]
    return M

# ---------------------------------------------------------------- the shieldbearer: a keg of a goblin in mail
@monster
def yes_shield():
    sk, dk, lt = '#94863f', '#5c5226', '#cfc27e'
    M = Model('yes_shield', hip=.56, th=.27, sn=.29, hx=.14, shx=.25, tk=1.0, armK=1.0, hunch=.26, crouch=.4, w=1.12, arm=1.0, leg=.17, shield=1); B = M.sculpt(vox=.0125, k=.04, ws=.034); M.B = B; B.col = lin(sk); ak = M.k
    B.ell('hips', (0, .0, 0), (.175, .13, .155)); B.ell('hips', (0, .16, .035), (.215, .19, .2), None, .06); B.ell('chest', (0, .0, .0), (.2, .16, .155), None, .06); B.tube('chest', [(-.17, .08, -.01), (0, .13, -.03), (.17, .08, -.01)], [.095, .11, .095], None, .05); B.tube('chest', [(0, .12, 0), (0, .28, .03)], [.11, .1])
    # a wide jaw, a broken nose, tusks
    goblin_head(M, B, sk, dk, True, 1.12, '#ffcf3a', .35, False); B.ell('head', (0, -.005, .06), (.155, .07, .125), None, .03); B.ell('head~', (.1, .05, .08), (.06, .05, .06), None, .03); ear(M, 'head~', (.15, .09, -.01), (.31, .115, -.06), .058, sk, '#a8704e', up=(.1, 1, .25), bend=(0, .02, .02), notch=.5)
    B.tube('sh*', [(0, 0, 0), (0, -.14, 0), (0, -.28, 0)], [.085, .07, .056]); B.tube('el*', [(0, 0, 0), (0, -.1, 0), (0, -.22, 0)], [.056, .066, .048]); fist(M, B, dk, .062)
    B.tube('th*', [(0, 0, 0), (.01, -.14, .02), (0, -.27, 0)], [.11, .095, .07], '#4a4f5e'); B.tube('kn*', [(0, 0, 0), (0, -.09, -.01), (0, -.18, 0)], [.068, .066, .056], '#4a4f5e'); foot(M, B, dk, .062, .15)
    y = .56; countershade(B, dk, lt, y, y+.4, .5, .5, .2); B.mesh(1250); [fang(M, (s*.075, .0, .165), .1, .019, True, 'head', bend=(s*.016, 0, .012), lean=(s*.02, 0, .0)) for s in (1, -1)]
    # mail shirt, steel cap, pauldrons
    A = M.sculpt(vox=.013, k=.05, ws=.04); A.col = lin('#6b7079'); A.ell('hips', (0, .15, .035), (.232, .19, .218)); A.ell('chest', (0, 0, 0), (.22, .175, .175)); A.tube('chest', [(-.17, .08, -.01), (0, .13, -.03), (.17, .08, -.01)], [.11, .124, .11]); A.tube('sh*', [(0, 0, 0), (0, -.13, 0)], [.1, .088]); A.cut('ell', 'chest', (0, .3, .02), (.13, .13, .13), None, .01); A.cut('ell', 'sh*', (0, -.23, 0), (.075, .09, .075), None, .01)
    A.paint(lambda V, N, C: C*(.86+.28*((np.sin(V[:, 1]*150)+np.sin(np.arctan2(V[:, 0], V[:, 2])*40)) > 0))[:, None]); A.mesh(620, 'metal'); AB = Both(B, A); skirt(M, AB, 'hips', -.03, .15, '#5d626b', 16, .2, .012, 2, .0, ref=Loose(B, amt=.2), t=0)
    panel(M, A, 'chest', -.13, .13, .06, -.37, P_['cream'], 1, .012, 4, 5, 0, 1., P_['gold']); panel(M, AB, 'hips', -.115, .115, .0, -.26, P_['cream'], 1, .044, 4, 3, .05, 1.1, P_['gold'], hang=-.02, flap=.26); belt(M, AB, 'hips', .0, .022, .028, None, P_['gold'], 16); sun_on(M, A, 'chest', 0, -.12, .026, 1.1)
    c = T(0, .012, -.008)@S(1.13, 1.06, 1.12); M.hard('head', lathe([(.158, .165), (.168, .175), (.158, .22), (.12, .275), (.065, .31), (.0, .325)], 12, 1, .98), P_['steel'], 'metal', m=c); M.hard('head', tube([(math.cos(TAU*i/12)*.166, .17, math.sin(TAU*i/12)*.162) for i in range(13)], .013, 4, cap=(False, False)), P_['steel2'], 'metal', m=c); M.hard('head', bevel(prism([(-.018, .16), (-.024, .06), (0, .04), (.024, .06), (.018, .16)], .018), .004), P_['steel2'], 'metal', m=T(0, .04, .2)@R(-.12, 0, 0)); M.hard('head', spike((0, .35, -.01), (0, .45, -.02), .024, 6), P_['gold'], 'metal')
    M.hard('sh*', lathe([(.125, -.06), (.13, -.03), (.115, .05), (.06, .105), (.0, .115)], 12), P_['steel'], 'metal', m=R(0, 0, .35)); M.hard('sh*', lathe([(.118, -.115), (.124, -.09), (.112, -.045)], 12), P_['steel2'], 'metal', m=R(0, 0, .25)); bracers(M, .07, (-.12,), P_['leather'], h=.055)
    # the shield is the smile
    m = T(.09, -.2, .06)@R(0, math.pi/2*.55, 0); SH = [(0, -.4), (.1, -.27), (.19, -.06), (.225, .16), (.2, .31), (.1, .345), (0, .352), (-.1, .345), (-.2, .31), (-.225, .16), (-.19, -.06), (-.1, -.27)]
    M.hard('elL', prism(SH, .035, .012, .035), '#8d2b26', m=m); M.hard('elL', tube([(x, y_, .014) for x, y_ in SH+SH[:1]], .017, 5, cap=(False, False)), P_['steel'], 'metal', m=m); smile(M, 'elL', m@T(0, .05, .026), .15, .2, .035, cheeks=True, nose=.008); return M

# ---------------------------------------------------------------- the drummer: an ogre, all belly, behind a drum that is no smaller
@monster
def yes_drum():
    sk, dk, lt = '#7f8f6a', '#4a573f', '#c9c79a'
    M = Model('yes_drum', hip=.5, th=.24, sn=.26, hx=.165, shx=.27, tk=.92, armK=1.04, hunch=.14, crouch=.5, w=1.14, arm=1.0, leg=.24, drum=1); B = M.sculpt(vox=.0125, k=.05, ws=.04); M.B = B; B.col = lin(sk); ak = M.k
    B.ell('hips', (0, .06, 0), (.215, .17, .185)); B.ell('hips', (0, .2, .03), (.24, .2, .215), None, .07); B.ell('chest', (0, .0, .0), (.225, .16, .18), None, .07); B.tube('chest', [(-.18, .07, -.01), (0, .12, -.03), (.18, .07, -.01)], [.1, .12, .1], None, .05)
    # an ogre's head: more jaw than skull, small bright eyes, tusks up past the lip
    B.ell('head', (0, .1, -.01), (.15, .13, .145)); B.ell('head', (0, .0, .045), (.19, .1, .155), None, .05); B.ell('head~', (.12, .03, .07), (.075, .065, .08), None, .03); B.tube('head~', [(.01, .125, .135), (.065, .138, .132), (.12, .12, .09)], [.03, .034, .022], None, .02); B.ell('head', (0, -.05, .1), (.13, .045, .08), lt, .02); B.cut('tube', 'head', [(-.15, .015, .1), (-.07, -.008, .185), (.07, -.008, .185), (.15, .015, .1)], .01, dk, .014)
    B.ell('head', (0, .072, .175), (.05, .042, .045), mix(lin(sk), lin('#b8604c'), .5), .018); B.cut('ell', 'head~', (.064, .1, .146), (.03, .022, .025), dk, .015); B.tube('head', [(0, -.09, .02), (0, -.13, .05)], [.15, .13], None, .04)
    B.tube('sh*', [(0, 0, 0), (0, -.14, 0), (0, -.28, 0)], [.09, .075, .06]); B.tube('el*', [(0, 0, 0), (0, -.1, 0), (0, -.22, 0)], [.058, .07, .05]); fist(M, B, dk, .066, None)
    B.tube('th*', [(0, 0, 0), (.01, -.12, .02), (0, -.24, .0)], [.125, .108, .075], '#3d3f4e'); B.tube('kn*', [(0, 0, 0), (0, -.09, -.01), (0, -.18, 0)], [.074, .07, .056], '#3d3f4e'); foot(M, B, dk, .068, .17)
    y = .5; countershade(B, dk, lt, y, y+.4, .4, .4, .2); B.mesh(1250); eye(M, (.066, .098, .134), .022, '#ffc21e', 'dot', look=(.12, 0, 1)); [fang(M, (s*x, -.02, .17-.25*max(0, x-.05)), L, r, True, 'head', bend=(s*.012, 0, .014), lean=(s*.012, 0, 0)) for x, L, r in ((.092, .115, .021), (.045, .05, .012)) for s in (1, -1)]
    ear(M, 'head~', (.14, .1, -.02), (.27, .13, -.07), .046, sk, '#a8705c', up=(.1, 1, .2), bend=(0, .015, .015)); [M.hard('head', lathe([(.026, -.004), (.032, 0), (.026, .004)], 9), P_['gold'], 'metal', m=T(.225, .075, -.045)@R(math.pi/2, 0, .4)) for _ in (0,)]
    # red coat, open at the front, and the tall hat, much too small
    A = M.sculpt(vox=.013, k=.05, ws=.05); A.col = lin(P_['red']); A.ell('hips', (0, .16, .012), (.264, .23, .24)); A.ell('chest', (0, 0, 0), (.25, .18, .205)); A.tube('chest', [(-.18, .07, -.01), (0, .12, -.03), (.18, .07, -.01)], [.115, .135, .115]); A.tube('sh*', [(0, 0, 0), (0, -.15, 0), (0, -.3, 0)], [.106, .092, .078]); A.tube('el*', [(0, 0, 0), (0, -.13, 0)], [.076, .084]); A.cut('ell', 'el*', (0, -.21, 0), (.072, .08, .072), '#6a1c18', .008); A.cut('ell', 'hips', (0, .06, .32), (.12, .38, .23), '#6a1c18', .01); A.cut('ell', 'chest', (0, .27, .05), (.24, .15, .2), '#6a1c18', .01); A.cut('box', 'hips', (0, -.24, 0), (.3, .16, .3), .01, '#6a1c18', .01); A.mesh(700)
    M.hard('el*', lathe([(.084, -.135), (.096, -.13), (.092, -.09), (.083, -.085)], 10), P_['gold'], 'metal')
    M.hard('sh*', lathe([(.138, .03), (.136, .055), (.0, .09)], 12), P_['gold'], 'metal', m=R(0, 0, .5)); [M.hard('sh*', spike((.13*math.cos(TAU*i/10), .04, .13*math.sin(TAU*i/10)), (.142*math.cos(TAU*i/10), -.035, .142*math.sin(TAU*i/10)), .014, 4, n=1), P_['gold'], 'metal', m=R(0, 0, .5)) for i in range(10)]
    q = T(-.03, .205, -.03)@R(-.12, 0, .16); M.hard('head', lathe([(.075, .0), (.078, .02), (.07, .03), (.08, .2), (.092, .225), (.088, .24), (.0, .245)], 12), '#26252e', m=q); M.hard('head', lathe([(.079, .005), (.083, .018), (.079, .03)], 12), P_['gold'], 'metal', m=q); M.hard('head', prism([(-.07, 0), (.07, 0), (.045, .045), (0, .055), (-.045, .045)], .008), '#17161c', m=q@T(0, .012, .066)@R(1.35, 0, 0)); M.hard('head', tube([(0, .22, .07), (0, .3, .09), (0, .38, .06)], [.02, .036, .006], 6, 6), P_['red'], m=q); sun_m(M, 'head', q@T(0, .12, .08), .75)
    M.hard('head', tube([(-.03+math.cos(a)*.06*0+x_, y_, z_) for x_, y_, z_ in ((-.07, .2, .0), (-.17, .06, .05), (-.12, -.12, .11), (0, -.17, .12), (.12, -.12, .11), (.17, .06, .05), (.05, .22, .0)) for a in (0,)], .008, 4, 14), P_['leather2'])
    # the drum hangs in front of him, and it smiles
    m = T(0, .07, .37)@R(.12, 0, 0); r = .19; M.hard('hips', lathe([(r*.98, -.1), (r*1.02, -.06), (r*1.04, 0), (r*1.02, .06), (r*.98, .1)], 16), P_['red'], m=m@R(math.pi/2, 0, 0)); [M.hard('hips', lathe([(r*1.0, k-.016), (r*1.09, k-.01), (r*1.09, k+.01), (r*1.0, k+.016)], 16), P_['gold'], 'metal', m=m@R(math.pi/2, 0, 0)) for k in (-.1, .1)]
    M.hard('hips', lathe([(r*1.0, .104), (0, .108)], 16), P_['porc'], m=m@R(math.pi/2, 0, 0)); M.hard('hips', lathe([(0, -.108), (r*1., -.104)], 16), P_['cream'], m=m@R(math.pi/2, 0, 0))
    for i in range(8): a = TAU*i/8; M.hard('hips', tube([(math.cos(a)*r*1.06, math.sin(a)*r*1.06, .09), (math.cos(a+.39)*r*1.07, math.sin(a+.39)*r*1.07, -.09), (math.cos(a+.785)*r*1.06, math.sin(a+.785)*r*1.06, .09)], .0055, 3), P_['cream'], m=m)
    smile_flat(M, 'hips', m@T(0, 0, .111), .162); strap(M, A, 'chest', [(.12, -.2, 1), (.125, .12, .25), (.06, .0, -1)], .018, P_['cream'], .02, 14); strap(M, A, 'chest', [(-.12, -.2, 1), (-.125, .12, .25), (-.06, .0, -1)], .018, P_['cream'], .02, 14)
    y = -.26*ak; M.hard('el*', tube([(0, y, -.06), (0, y, .26)], [.013, .011], 5), '#7b552f'); M.hard('el*', sph((0, y, .275), .028, 7, 5), P_['cream']); return M
def sun_m(M, bone, m, k=1., n=8, col=None): M.hard(bone, lathe([(.042*k, .0), (.03*k, .01*k), (.0, .012*k)], 10), col or P_['gold'], 'metal', m=m@R(math.pi/2, 0, 0)); [M.hard(bone, ([(.048*k, -.014*k, .002), (.086*k, 0, .002), (.048*k, .014*k, .002)], [(0, 1, 2)]), col or P_['gold'], 'metal', m=m@R(0, 0, TAU*i/n)) for i in range(n)]
def smile_flat(M, bone, m, r, ink=None, mat='cloth'):
    """the smile alone, painted on something flat"""
    ink = ink or P_['ink']
    for s in (-1, 1): n = 8; P = [(s*.42*r+.27*r*math.cos(math.pi*(1-i/n)), .16*r+.24*r*math.sin(math.pi*i/n), .07*r*math.sin(math.pi*i/n)+.008*r) for i in range(n+1)]; M.hard(bone, ([(x, y+k, 0) for x, y, k in P]+[(x, y-k, 0) for x, y, k in P], [(n+1+i, n+2+i, i+1, i) for i in range(n)]), ink, mat, m=m)
    n = 12; P = [(.66*r*(i/n*2-1), -.22*r-.32*r*(1-(i/n*2-1)**2), .13*r*(1-(i/n*2-1)**2)**.8+.004*r) for i in range(n+1)]; M.hard(bone, ([(x, y+k, 0) for x, y, k in P]+[(x, y-k, 0) for x, y, k in P], [(n+1+i, n+2+i, i+1, i) for i in range(n)]), ink, mat, m=m)

# ---------------------------------------------------------------- the captain: a hobgoblin warlord
@monster
def yes_captain():
    sk, dk, lt = '#9c4f36', '#5a2420', '#d59a6a'
    M = Model('yes_captain', hip=.8, th=.39, sn=.41, hx=.125, shx=.265, tk=1.06, armK=1.1, hunch=.2, crouch=.3, w=1.16, arm=1.0, leg=.14); B = M.sculpt(vox=.0125, k=.04, ws=.034); M.B = B; B.col = lin(sk); ak = M.k; w = 1.16; M.extra('cape', 'chest', (0, .12, -.17))
    B.ell('hips', (0, 0, 0), (.15, .12, .12)); B.ell('hips', (0, .16, .01), (.14, .16, .115), None, .05); B.ell('chest', (0, .02, .005), (.205, .17, .145), None, .06); B.tube('chest', [(-.2, .09, -.01), (0, .15, -.03), (.2, .09, -.01)], [.095, .105, .095], None, .05); B.tube('chest', [(0, .12, 0), (0, .3, .02)], [.095, .082])
    B.ell('head', (0, .1, 0), (.125, .13, .13)); B.ell('head', (0, .015, .05), (.12, .072, .1), None, .03); B.ell('head', (0, -.02, .1), (.09, .04, .062), None, .02); B.cut('tube', 'head', [(-.1, .03, .08), (0, .004, .165), (.1, .03, .08)], .009, dk, .012)
    B.tube('sh*', [(0, 0, 0), (0, -.12*ak, .01), (0, -.28*ak, 0)], [.088, .076, .054]); B.tube('el*', [(0, 0, 0), (0, -.09*ak, 0), (0, -.225*ak, 0)], [.054, .068, .046]); fist(M, B, dk, .062)
    B.tube('th*', [(0, 0, 0), (.01, -.18, .02), (0, -.39, .0)], [.105, .09, .06]); B.tube('kn*', [(0, 0, 0), (0, -.13, -.02), (0, -.32, 0)], [.06, .066, .042]); foot(M, B, dk, .062, .16)
    countershade(B, dk, lt, .8, 1.2, .3, .5); B.mesh(1100)
    for x, L in ((.058, .1), (.026, .04)): fang(M, (x, -.005, .15-.3*max(0, x-.03)), L, .017 if x > .04 else .011, True, 'head~', bend=(.012, 0, .02))
    ear(M, 'head~', (.11, .1, -.02), (.29, .19, -.11), .052, sk, '#b56f58', up=(.1, 1, .25), bend=(0, .03, .02), notch=.4)
    # plate
    st = '#9aa1ad'; plate(M, B, 'chest', [(-.26, -.002), -.2, -.1, .0, .07, (.125, .002)], st, seg=14, off=.016, t=0); panel(M, B, 'hips', -.12, .12, .04, -.28, P_['cream'], 1, .044, 4, 3, .05, 1.1, P_['gold'], hang=-.04, flap=.3)
    skirt(M, B, 'hips', .01, .2, '#4a4f5c', 18, .24, .02, 2, .1, seed=2); belt(M, B, 'hips', .05, .026, .032, None, P_['gold'], 18); smile_flat(M, 'chest', on(B, 'chest', 0, -.03, 1, .036), .1, P_['gold'], 'metal')
    for k, (r_, y_, c) in enumerate(((.15, .0, st), (.138, -.07, P_['steel2']), (.122, -.13, st))): M.hard('sh*', lathe([(r_, y_-.05), (r_*1.03, y_-.02), (r_*.86, y_+.055)]+([(r_*.5, y_+.11), (0, y_+.125)] if k == 0 else []), 12), c, 'metal', m=R(0, 0, .4-.08*k)); M.hard('sh*', tube([(r_*1.02*math.cos(TAU*i/12), y_-.045, r_*1.02*math.sin(TAU*i/12)) for i in range(13)], .009, 4, cap=(False, False)), P_['gold'], 'metal', m=R(0, 0, .4-.08*k))
    M.hard('sh*', spike((.05, .1, 0), (.1, .24, 0), .03, 6), P_['bone'], m=R(0, 0, .2)); bracers(M, .075, (-.13,), st, 'metal', .075); cuff(M, B, 'kn*', [-.33, -.29, -.2, -.1, -.0], st, 'metal', .012, 10, flare=(.004, .006), rim=P_['gold'])
    # the plumed helm, and the mask for its visor
    M.hard('head', lathe([(.16, .04), (.165, .06), (.162, .14), (.135, .215), (.08, .26), (.0, .275)], 14, 1, 1.02, a0=math.pi*.5+.72, a1=math.pi*2.5-.72), st, 'metal'); M.hard('head', lathe([(.163, .15), (.135, .215), (.08, .26), (0, .275)], 6, 1, 1.02, a0=math.pi*.5-.72, a1=math.pi*.5+.72), st, 'metal'); M.hard('head', tube([(math.cos(a)*.17, .15, math.sin(a)*.173) for a in np.linspace(math.pi*.5+.74, math.pi*2.5-.74, 12)], .011, 5), P_['gold'], 'metal')
    smile(M, 'head', T(0, .1, .117), .118, .135, .07, rim=P_['gold']); M.hard('head', bevel(prism([(-.13, 0), (-.12, .1), (.04, .15), (.14, .1), (.15, 0)], .02), .005), P_['gold'], 'metal', m=T(0, .24, 0)@R(0, -math.pi/2, 0))
    for i in range(6): t = i/5; M.hard('head', feather(.26-.05*t, .05, 0, .5, .5, 4), P_['red'] if i % 2 else '#7e1f1c', m=T(0, .34+.015*math.sin(t*3), .1-.22*t)@R(-1.5-1.1*t+.9, 0, 0)@R(math.pi, 0, 0))
    cape(M, .5, .95, P_['red'], '#6d1815', P_['gold']); return M
def cape(M, w, L, col, inside, trim=None, rag=0, bone='cape', nx=6, ny=6, spread=1.35, wave=.035, bow=.05, seed=1):
    rng = np.random.RandomState(seed); hem = rng.rand(nx+1); f = lambda u, v: ((u*2-1)*w/2*(.72+(spread-.72)*v), -L*v*(1-(rag*hem[int(round(u*nx))] if v == 1 else 0)), -bow*math.cos((u-.5)*math.pi)-.05*v-wave*v*math.cos(u*nx*math.pi)); V, F_ = sheet(f, nx, ny); V = np.array(V)
    M.hard(bone, (V.tolist(), F_), col, ang=70); N = vnorm(V, F_); s = 1 if N[len(N)//2][2] > 0 else -1; M.hard(bone, ((V+(0, 0, .012)).tolist(), [tuple(reversed(q)) for q in F_]), inside, ang=70)
    if trim: e = [f(0, j/ny) for j in range(ny+1)]+[f(i/nx, 1) for i in range(1, nx+1)]+[f(1, j/ny) for j in range(ny-1, -1, -1)]; M.hard(bone, tube(np.array(e)+(0, 0, .006), .013, 5), trim, 'metal')

# ---------------------------------------------------------------- the bandit: a goblin highwayman
@monster
def bandit():
    sk, dk, lt = '#8a6f45', '#4f3c25', '#c2a673'
    M = goblin('bandit', sk, dk, lt, hip=.6, th=.3, sn=.3, hx=.115, shx=.205, tk=.95, armK=1.06, hunch=.42, crouch=.56, w=.9, belly=.8, head=1.0, nose=2.3, eyec='#ff5a3c', arm=1.0, leg=.15, tri=1250); B = M.B; ak = M.k; sh = '#a3957c'; tr = '#38322d'
    B.tube('sh*', [(0, -.02, 0), (0, -.14*ak, 0), (0, -.28*ak, 0)], [.06, .056, .052], sh, .01); B.tube('el*', [(0, 0, 0), (0, -.09*ak, 0), (0, -.15*ak, 0)], [.053, .06, .058], sh, .01); B.tube('th*', [(-.01, 0, 0), (.01, -.15, .02), (0, -.3, .0)], [.09, .08, .062], tr, .01); B.tube('kn*', [(0, 0, 0), (0, -.1, -.012), (0, -.18, -.004)], [.062, .064, .056], tr, .01); B.mesh(M.tri)
    # waistcoat, sash, red kerchief, and a wide hat with a feather
    plate(M, B, 'chest', [-.32, -.2, -.1, -.02, .05], '#5a3b26', 'cloth', 18, .02, t=0); panel(M, B, 'chest', -.03, .03, .08, -.33, '#cbb994', 1, .031, 2, 6, 0, 1.4, None, t=0); skirt(M, B, 'hips', .02, lambda a: .2 if math.sin(a) < .3 else .1, '#5a3b26', 16, .24, .016, 2, .1, seed=3); belt(M, B, 'hips', .03, .022, .03, P_['red'], None, 16); belt(M, B, 'hips', -.01, .026, .018, P_['leather2'], P_['gold'], 16, tilt=.03)
    strap(M, B, 'chest', [(.14, .1, .4), (0, -.1, 1), (-.14, -.24, .6)], .016, P_['leather2'], .024); M.hard('hips', bevel(prism([(-.045, -.045), (.045, -.045), (.05, .03), (-.05, .03)], .06), .012), P_['leather'], m=on(B, 'hips', .1, -.02, 1, .045)); K = M.sculpt(vox=.012, k=.03); K.col = lin(P_['red']); K.tube('chest', [(-.1, .13, .03), (0, .09, .1), (.1, .13, .03), (.055, .17, -.08), (-.055, .17, -.08), (-.1, .13, .03)], .04); K.ell('chest', (0, .05, .11), (.06, .07, .032), None, .03); K.mesh(280)
    hq = T(0, .196, -.02)@R(-.2, 0, .1)@S(1.42, 1.25, 1.42); hc = '#3a2c22'; M.hard('head', lathe([(.115, .0), (.108, .06), (.095, .115), (.05, .13), (0, .115)], 12), hc, m=hq); M.hard('head', thick(lathe([(.235, .012), (.18, -.002), (.112, .004)], 16, fn=lambda th, r, y, j: (r, y+(.05*abs(math.cos(th))**2 if j == 0 else 0))), .01), hc, m=hq); M.hard('head', lathe([(.119, .008), (.12, .02), (.113, .035)], 12), P_['red'], m=hq); M.hard('head', feather(.24, .03, 0, -.5), '#d8c9a0', m=hq@T(.11, .03, -.02)@R(2.2, 0, -.5))
    M.hard('head', lathe([(.02, -.003), (.026, 0), (.02, .003)], 9), P_['gold'], 'metal', m=T(.3, .125, -.055)@R(math.pi/2, 0, .4)); bracers(M, .06, (-.18,), P_['leather2'], h=.03); return M

# ---------------------------------------------------------------- the sleepwalker: a goblin in a nightshirt, fast asleep and coming this way
@monster
def sleeper():
    sk, dk, lt = '#8b88a6', '#4c4866', '#cbc6d6'; ns = '#cfcbd6'; n2 = '#8f8cab'
    M = goblin('sleeper', sk, dk, lt, face=False, hip=.7, th=.34, sn=.36, hx=.1, shx=.195, tk=1.02, armK=1.14, hunch=.2, crouch=.26, w=.88, belly=.86, hands='paw', head=1.08, arm=1.0, leg=.1, reach=2.4, tri=1150); B = M.B; ak = M.k; M.extra('cape', 'head', (0, .27, -.08)); M.bones[-1]; B.mesh(M.tri)
    smile(M, 'head', T(0, .085, .115), .13, .152, .07, cheeks=True); M.hard('head', tube([(math.cos(a)*.17, .11+.09*math.sin(a), .0) for a in np.linspace(-.3, math.pi+.3, 11)], .009, 4), P_['leather2'])
    # the nightshirt
    A = M.sculpt(vox=.013, k=.05, ws=.045); A.col = lin(ns); A.ell('hips', (0, .1, .01), (.155, .24, .145)); A.ell('chest', (0, .0, -.005), (.165, .175, .135)); A.tube('chest', [(-.13, .08, -.02), (0, .11, -.03), (.13, .08, -.02)], [.08, .09, .08]); A.tube('sh*', [(0, .0, 0), (0, -.15, 0), (0, -.29, 0)], [.074, .066, .068]); A.tube('el*', [(0, .02, 0), (0, -.09, .0), (0, -.17, 0)], [.062, .07, .088]); A.cut('ell', 'el*', (0, -.235, 0), (.07, .07, .07), n2, .01); A.cut('ell', 'chest', (0, .29, .02), (.085, .12, .095), ns, .015); A.mesh(620)
    AB = Both(B, A); skirt(M, AB, 'hips', .06, .52, ns, 18, .24, .014, 4, .1, seed=4, ref=Loose(B, amt=.45, L=.45), wave=.05); [M.hard('chest', sph(tuple(front(A, 'chest', 0, y, 1, .004)[0]), .013, 6, 4), P_['gold'], 'metal') for y in (.05, -.03, -.11)]
    # the nightcap, its tip hanging down behind, with a bobble
    M.hard('head', lathe([(.168, .155), (.186, .17), (.186, .2), (.168, .215)], 14, 1, .98), '#e4dfe6', m=T(0, .0, -.012)@R(-.12, 0, 0)); C_ = M.sculpt(vox=.013, k=.05, ws=.05); C_.col = lin('#6b5fa0'); C_.ell('head', (0, .2, -.02), (.165, .11, .162)); C_.tube('head', [(0, .24, -.03), (0, .31, -.1)], [.12, .085], None, .05); C_.tube('cape', [(0, .03, -.02), (.03, .02, -.16), (.08, -.1, -.24), (.1, -.24, -.24)], [.082, .058, .038, .02], None, .04); C_.paint(lambda V, N, C: mix(C, lin('#b9aede'), .8*(np.sin((V[:, 1]-V[:, 2]*.9)*46) > .35)[:, None])); C_.mesh(420); M.hard('cape', sph((.1, -.28, -.24), .046, 8, 6), '#e4dfe6')
    # a censer round his neck: the smoke is what puts people under
    q = T(*front(A, 'chest', 0, -.2, 1, .05)[0]); M.hard('chest', tube([(-.1, .13, .03), (-.05, -.02, .16), (0, -.13, .175), (.05, -.02, .16), (.1, .13, .03)], .006, 4, 12), P_['gold'], 'metal'); M.hard('chest', lathe([(.0, -.05), (.04, -.035), (.05, .0), (.046, .02)], 10), P_['gold'], 'metal', m=q); M.hard('chest', sph((0, .02, 0), (.038, .03, .038), 8, 5), '#a78bff', 'glow', m=q); M.hard('chest', lathe([(.05, .03), (.036, .055), (.012, .07), (0, .085)], 10), P_['gold'], 'metal', m=q); return M
def lerp_(a, b, t): return a+(b-a)*t

# ---------------------------------------------------------------- the brute: a cyclops. The mask has two eyeholes; he does not
@monster
def yes_brute():
    sk, dk, lt = '#6f86a0', '#3a4a63', '#c2b8a6'
    M = Model('yes_brute', hip=.72, th=.34, sn=.38, hx=.155, shx=.34, tk=1.12, armK=1.4, hunch=.42, crouch=.5, w=1.2, arm=.92, leg=.2, reach=2.8); B = M.sculpt(vox=.0145, k=.06, ws=.045); M.B = B; B.col = lin(sk); ak = 1.4; M.extra('jaw', 'head', (0, .02, .04))
    B.ell('hips', (0, .02, 0), (.19, .14, .155)); B.ell('hips', (0, .2, .05), (.225, .21, .21), None, .08); B.ell('chest', (0, .0, .01), (.27, .2, .19), None, .08); B.tube('chest', [(-.32, .08, -.02), (0, .19, -.08), (.32, .08, -.02)], [.13, .16, .13], None, .08); B.ell('chest~', (.12, -.02, .13), (.13, .1, .08), None, .05)
    B.ell('head', (0, .06, .02), (.13, .13, .13), None, .05); B.ell('head', (0, .115, .1), (.115, .045, .06), None, .03); B.cut('ell', 'head', (0, .075, .15), (.062, .05, .05), dk, .02); B.ell('head', (0, .015, .15), (.04, .03, .035), mix(lin(sk), lin('#b0705a'), .4), .02); B.ell('head~', (.07, .02, .1), (.05, .035, .05), None, .03)
    B.ell('jaw', (0, -.055, .05), (.125, .055, .11), None, .02); B.ell('jaw', (0, -.03, .1), (.1, .03, .07), None, .02)
    B.tube('sh*', [(0, 0, 0), (0, -.13*ak, .02), (0, -.28*ak, 0)], [.13, .11, .075]); B.tube('el*', [(0, 0, 0), (.01, -.1*ak, .0), (0, -.22*ak, 0)], [.078, .108, .075]); fist(M, B, dk, .1)
    B.tube('th*', [(0, 0, 0), (.015, -.17, .03), (0, -.34, 0)], [.145, .125, .085]); B.tube('kn*', [(0, 0, 0), (0, -.12, -.02), (0, -.29, 0)], [.085, .09, .066]); foot(M, B, dk, .088, .2, toes=3)
    countershade(B, dk, lt, .72, 1.2, .5, .5, .25); B.mesh(1700)
    eye(M, (0, .075, .125), .05, '#ffc62e', 'dot', 'head', look=(0, -.05, 1));
    for x, L, b in ((.07, .1, 1), (.03, .045, 0)): fang(M, (x, -.03, .145-.3*(x-.03)), L, .02 if b else .013, True, 'jaw~', bend=(.012, 0, .02))
    ear(M, 'head~', (.12, .06, .0), (.25, .1, -.04), .05, sk, '#a06a60', up=(.1, 1, .2), bend=(0, .02, 0)); M.hard('head', horn([(0, .17, .07), (0, .25, .1), (0, .33, .07)], .038, 7, 6, 1), P_['bone'])
    # his mask, pushed up out of the way
    smile(M, 'head', T(.03, .23, -.02)@R(-1.05, 0, -.12), .135, .16, .065); M.hard('head', tube([(math.cos(a)*.142, .1+.1*math.sin(a), -.02) for a in np.linspace(-.3, math.pi+.3, 11)], .01, 4), P_['leather2'])
    # hides, chains, iron
    Fu = M.sculpt(vox=.016, k=.05, ws=.05); Fu.col = lin('#5c4530'); Fu.tube('chest', [(-.33, .11, -.02), (-.15, .2, -.05), (.05, .22, -.05), (.17, .18, -.03)], [.125, .13, .13, .1]); Fu.ell('shR', (0, .0, 0), (.165, .13, .16)); Fu.mesh(480)
    for i in range(13): a = math.pi*(i/12*1.5-.1); M.hard('shR', spike((-.13*math.cos(a)*1.0, -.02, .13*math.sin(a)-.02), (-.2*math.cos(a), -.17-.03*(i % 2), .19*math.sin(a)-.02), .05, 4, n=2), '#4a3626')
    strap(M, B, 'chest', [(-.24, .12, .5), (0, -.06, 1), (.2, -.26, .8), (.24, -.34, .1)], .034, P_['leather2'], .02, 18); sun_on(M, B, 'chest', .02, -.075, .04, 1.5)
    skirt(M, B, 'hips', .02, lambda a: .3 if math.sin(a) > -.2 else .26, '#6a5038', 18, .2, .02, 3, .3, seed=9, ref=Loose(B, amt=.4), r=.5); belt(M, B, 'hips', .06, .03, .045, None, P_['gold'], 18, r=.5); panel(M, B, 'hips', -.13, .13, .03, -.38, P_['cream'], 1, .055, 4, 4, .08, 1.05, P_['gold'], hang=-.04, flap=.24); smile_flat(M, 'hips', T(0, -.2, .0)@on(B, 'hips', 0, .03, 1, .085), .1)
    bracers(M, .118, (-.1, ), P_['iron'], 'metal', .07); [M.hard('el*', spike((.1*math.cos(a), -.1*ak, .1*math.sin(a)), (.17*math.cos(a), -.1*ak, .17*math.sin(a)), .02, 5, n=1), P_['steel2'], 'metal') for a in (0, 1.2, -1.2)]; cuff(M, B, 'kn*', [-.27, -.22, -.12, -.04], P_['iron'], 'metal', .014, 10, flare=(.006, .008)); return M

# ---------------------------------------------------------------- the ogre knight: white steel, a great helm with one expression
@monster
def pale_knight():
    sk, dk, lt = '#8d8496', '#524b5e', '#c4bcc4'; st, s2, wh = '#b4bac6', '#7b8392', '#dcdde0'
    M = Model('pale_knight', hip=.86, th=.42, sn=.44, hx=.135, shx=.32, tk=1.1, armK=1.16, hunch=.2, crouch=.32, w=1.12, arm=1.0, leg=.14, shield=1); M.extra('cape', 'chest', (0, .16, -.2)); B = M.sculpt(vox=.0135, k=.045, ws=.036); M.B = B; B.col = lin(sk); ak = M.k
    B.ell('hips', (0, 0, 0), (.17, .13, .145)); B.ell('hips', (0, .18, .015), (.165, .18, .14), None, .06); B.ell('chest', (0, .02, .0), (.245, .19, .17), None, .06); B.tube('chest', [(-.25, .1, -.01), (0, .17, -.05), (.25, .1, -.01)], [.11, .13, .11], None, .06); B.tube('chest', [(0, .12, 0), (0, .3, .02)], [.13, .115])
    B.ell('head', (0, .08, .0), (.135, .14, .14)); B.ell('head', (0, -.02, .06), (.13, .075, .105), None, .04)
    B.tube('sh*', [(0, 0, 0), (0, -.13*ak, .0), (0, -.28*ak, 0)], [.105, .085, .066]); B.tube('el*', [(0, 0, 0), (0, -.1*ak, 0), (0, -.225*ak, 0)], [.066, .08, .056]); fist(M, B, dk, .074); B.tube('th*', [(0, 0, 0), (.01, -.2, .02), (0, -.42, 0)], [.13, .11, .072]); B.tube('kn*', [(0, 0, 0), (0, -.14, -.02), (0, -.35, 0)], [.072, .08, .054]); foot(M, B, dk, .07, .17); countershade(B, dk, lt, .86, 1.2, .3, .4); B.mesh(1000)
    # the great helm: a bucket of white steel with the smile for a face, and his own tusks through the bottom of it
    M.hard('head', lathe([(.15, -.06), (.168, -.03), (.176, .08), (.17, .2), (.14, .265), (.07, .295), (0, .3)], 14, 1, 1.02), st, 'metal', m=T(0, .0, .005)); [M.hard('head', tube([(math.cos(a)*r, y, .005+math.sin(a)*r*1.02) for a in np.linspace(0, TAU, 15)], .011, 4, cap=(False, False)), P_['gold'], 'metal') for r, y in ((.17, -.03), (.173, .2))]
    smile(M, 'head', T(0, .085, .128), .138, .16, .085, rim=P_['gold'], glow='#ff5a3a', cheeks=False); [fang(M, (s*.085, -.055, .15), .15, .026, True, 'head', bend=(s*.03, 0, .02), lean=(s*.03, 0, .02)) for s in (1, -1)]
    M.hard('head', bevel(prism([(-.16, 0), (-.13, .1), (.0, .15), (.13, .11), (.17, 0)], .022), .006), P_['gold'], 'metal', m=T(0, .255, -.01)@R(0, -math.pi/2, 0))
    for i in range(9): t = i/8; M.hard('head', spike((0, .37-.13*t*t, .11-.29*t), (0, .56-.3*t*t-.02*(i % 2), .06-.52*t), .045, 4, (0, .05, 0), 3), wh if i % 2 else '#b9b4c6')
    # plate, broad as a door
    plate(M, B, 'chest', [(-.3, -.002), -.2, -.1, .0, .08, (.14, .002)], st, seg=16, off=.022, t=0, r=.5); M.hard('chest', tube([tuple(front(B, 'chest', 0, y, 1, .026)[0]) for y in (.11, .0, -.1, -.2, -.29)], [.014, .019, .012], 4), wh, 'metal'); skirt(M, B, 'hips', .02, .24, st, 12, .3, .025, 1, .0, seed=2, t=.01, r=.5); M.parts[-1]['mat'] = 'metal'; skirt(M, B, 'hips', .0, .34, '#343a4c', 16, .24, .018, 2, .14, seed=5, ref=Loose(B, amt=.4), r=.5); belt(M, B, 'hips', .05, .032, .032, None, P_['gold'], 18, r=.5); panel(M, B, 'hips', -.1, .1, .03, -.42, P_['cream'], 1, .066, 3, 4, .06, 1.1, P_['gold'], hang=-.03, flap=.3); smile_flat(M, 'chest', on(B, 'chest', 0, -.02, 1, .036), .1, P_['gold'], 'metal')
    for k, (r_, y_) in enumerate(((.19, .02), (.172, -.07), (.152, -.145))): M.hard('sh*', lathe([(r_, y_-.06), (r_*1.03, y_-.025), (r_*.84, y_+.06)]+([(r_*.45, y_+.115), (0, y_+.13)] if k == 0 else []), 12), st if k != 1 else s2, 'metal', m=R(0, 0, .34-.08*k)); M.hard('sh*', tube([(r_*1.02*math.cos(TAU*i/12), y_-.055, r_*1.02*math.sin(TAU*i/12)) for i in range(13)], .009, 4, cap=(False, False)), P_['gold'], 'metal', m=R(0, 0, .34-.08*k))
    [M.hard('sh*', spike((.07, .12, z), (.13, .3-abs(z), z*1.4), .034, 6, n=1), wh, 'metal', m=R(0, 0, .12)) for z in (-.07, .07)]
    cuff(M, B, 'el*', [-.245*ak, -.2*ak, -.1*ak, -.03], st, 'metal', .014, 11, flare=(.012, .004)); M.hard('el*', lathe([(.0, .06), (.066, .04), (.086, .0), (.074, -.04)], 10), wh, 'metal'); cuff(M, B, 'kn*', [-.37, -.3, -.15, -.04], st, 'metal', .014, 11, flare=(.01, .004)); M.hard('kn*', lathe([(.074, -.06), (.092, .0), (.068, .06), (0, .09)], 10), wh, 'metal', m=T(0, 0, .018)); cuff(M, B, 'th*', [-.35, -.2, -.1], s2, 'metal', .014, 11)
    cape(M, .6, 1.02, '#3b4260', '#232739', P_['gold'], rag=.16, spread=1.4)
    # a tower shield with the smile on it
    m = T(.12, -.23, .05)@R(0, math.pi/2*.55, 0); SH = [(-.23, -.42), (0, -.53), (.23, -.42), (.25, 0), (.23, .42), (0, .49), (-.23, .42), (-.25, 0)]; M.hard('elL', prism(SH, .04, .013, .03), '#343a52', m=m); M.hard('elL', tube([(x, y, .014) for x, y in SH+SH[:1]], .021, 5, cap=(False, False)), st, 'metal', m=m); smile(M, 'elL', m@T(0, .06, .03), .165, .215, .04, nose=.006); [M.hard('elL', sph((x, y, .026), .019, 6, 4), P_['gold'], 'metal', m=m) for x, y in ((.17, -.33), (-.17, -.33), (.18, .34), (-.18, .34))]; return M

# ================================================================ beasts: four legs, a neck, a jaw, a tail
def quad(name, fore, hind, elb, knee, body, neck, head, tail, jaw, **d):
    M = Model(name, kind='beast', **d); M.bone('body', None, body); M.bone('neck', 'body', neck); M.bone('head', 'neck', head); M.bone('jaw', 'head', jaw); p = 'body'
    for i, t in enumerate(tail): M.bone('tail' if i == 0 else f'tail{i+1}', p, t); p = 'tail' if i == 0 else f'tail{i+1}'
    for s, g in (('L', 1), ('R', -1)): f = lambda q: (g*q[0], q[1], q[2]); M.bone('f'+s, 'body', f(fore)); M.bone('g'+s, 'f'+s, f(elb)); M.bone('b'+s, 'body', f(hind)); M.bone('c'+s, 'b'+s, f(knee))
    return M
def loc(M):
    """write points in world space, whatever bone they belong to"""
    return lambda b, *p: [np.array(q, float)-M.rest[b.replace('*', 'L').replace('~', '')] for q in p]

@monster
def wolf():
    sk, dk, lt = '#5b5560', '#2a2733', '#a79c94'
    M = quad('wolf', (.13, .78, .34), (.12, .78, -.36), (.14, .5, .27), (.15, .52, -.27), (0, .8, 0), (0, .9, .4), (0, 1.04, .62), [(0, .84, -.46), (0, .7, -.66)], (0, .99, .68), reach=2.); B = M.sculpt(vox=.0135, k=.05, ws=.045); M.B = B; B.col = lin(sk); L = loc(M)
    B.ell('body', *L('body', (0, .8, .28)), (.17, .2, .24)); B.tube('body', L('body', (0, .82, .2), (0, .82, -.12), (0, .82, -.36)), [.175, .13, .15], None, .06); B.ell('body', *L('body', (0, .68, .28)), (.12, .13, .2), lt, .06); B.ell('body~', *L('body', (.09, .74, -.36)), (.09, .15, .13), None, .05)
    B.tube('neck', L('neck', (0, .86, .34), (0, .98, .5), (0, 1.05, .6)), [.16, .13, .1], None, .06); B.ell('head', *L('head', (0, 1.06, .63)), (.115, .105, .13)); B.tube('head', L('head', (0, 1.04, .7), (0, 1.0, .85), (0, .985, .93)), [.074, .056, .044], None, .03); B.tube('head~', L('head', (.03, 1.115, .72), (.085, 1.12, .66)), [.022, .03], dk, .02); B.ell('head~', *L('head', (.075, 1.0, .64)), (.05, .05, .07), lt, .03); B.tube('jaw', L('jaw', (0, .965, .66), (0, .935, .8), (0, .94, .89)), [.05, .038, .028], lt, .01)
    for up, lo, P1, P2, r in (('f*', 'g*', [(.13, .8, .34), (.145, .64, .3), (.14, .5, .27)], [(.14, .5, .27), (.14, .3, .3), (.14, .12, .32), (.14, .04, .345)], (.085, .062, .044, .044, .034, .032, .036)), ('b*', 'c*', [(.12, .78, -.36), (.145, .64, -.31), (.15, .52, -.27)], [(.15, .52, -.27), (.145, .36, -.41), (.14, .29, -.47), (.14, .12, -.42), (.14, .04, -.4)], (.115, .09, .056, .054, .034, .036, .032, .036))):
        B.tube(up, L(up, *P1), r[:3], None, .05); B.tube(lo, L(lo, *P2), r[3:3+len(P2)], None if up[0] == 'f' else None, .02); e = np.array(P2[-1]); B.ell(lo, *L(lo, e+(0, -.005, .035)), (.048, .032, .07), dk, .02)
        for i in range(3): x = (i-1)*.028; M.hard(lo, spike(*L(lo, e+(x, .0, .09), e+(x*1.2, -.035, .13)), .011, 4, n=2), '#17141b')
    B.tube('tail', L('tail', (0, .86, -.42), (0, .76, -.58), (0, .7, -.66)), [.055, .06, .062], None, .04); B.tube('tail2', L('tail2', (0, .7, -.66), (0, .58, -.78), (0, .5, -.86)), [.062, .06, .008], dk, .03)
    B.paint(lambda V, N, C: mix(C, lin(dk), (.8*ss(-.05, .75, N[:, 1])*ss(1.2, 1.0, V[:, 1])*ss(.55, .8, V[:, 1]))[:, None])); B.paint(lambda V, N, C: C*(1-.3*ss(.3, .05, V[:, 1])[:, None])); B.mesh(1500)
    # the ruff and a ridge of hackles
    for k, (n, r, L_, c, z) in enumerate(((13, .15, .26, sk, .38), (12, .14, .24, dk, .47), (10, .115, .19, sk, .56))):
        for i in range(n): a = TAU*(i+.5*(k % 2))/n; d = np.array([math.cos(a), math.sin(a), 0]); p = np.array([0, .84+.11*(z-.38)/.18*1.1, z])+d*r*(.85, 1.02, 1); M.hard('neck' if k else 'body', spike(*L('neck' if k else 'body', p, p+d*L_*.62+(0, -.02, -L_*.95)), .05, 4, tuple(d*.045), 3), c if math.sin(a) > -.5 else lt)
    for i in range(7): z = .18-.09*i; M.hard('body', spike(*L('body', (0, .97-.02*i*.5, z), (0, 1.09-.016*i, z-.13)), .04, 4, (0, .02, 0), 2), dk)
    ear(M, 'head~', *L('head', (.065, 1.13, .6), (.12, 1.32, .52)), .05, dk, '#7a5a5c', up=(1, -.1, .5), bend=(0, 0, .02), cup=.4); eye(M, L('head', (.066, 1.085, .715))[0], .02, '#ffb52e', 'dot', look=(.45, .05, .9)); M.hard('head', sph(L('head', (0, 1.005, .97))[0], (.024, .02, .02), 7, 5), '#17141b')
    for s in (1, -1):
        for z, l in ((.91, .05), (.86, .03), (.82, .03)): M.hard('head', spike(*L('head', (s*(.03+.02*(.92-z)*4), .965, z), (s*(.032+.02*(.92-z)*4), .965-l, z+.004)), .009, 4, n=1), P_['tooth'])
        for z, l in ((.875, .04), (.83, .025)): M.hard('jaw', spike(*L('jaw', (s*.026, .955, z), (s*.03, .955+l, z)), .008, 4, n=1), P_['tooth'])
    return M

@monster
def boar():
    sk, dk, lt = '#5c4a42', '#281e1b', '#93786a'
    M = quad('boar', (.19, .66, .36), (.18, .66, -.4), (.2, .4, .32), (.2, .42, -.32), (0, .74, 0), (0, .82, .46), (0, .78, .68), [(0, .86, -.6), (0, .74, -.68)], (0, .68, .72), reach=2.2); B = M.sculpt(vox=.015, k=.07, ws=.05); M.B = B; B.col = lin(sk); L = loc(M)
    B.ell('body', *L('body', (0, .84, .2)), (.31, .35, .36)); B.ell('body', *L('body', (0, .74, -.18)), (.27, .27, .36)); B.ell('body', *L('body', (0, .7, -.42)), (.22, .23, .2)); B.tube('neck', L('neck', (0, .86, .34), (0, .8, .62)), [.27, .2]); B.ell('head', *L('head', (0, .78, .7)), (.17, .17, .18)); B.tube('head', L('head', (0, .75, .8), (0, .67, 1.0), (0, .64, 1.08)), [.12, .088, .082], None, .05); B.ell('head', *L('head', (0, .64, 1.115)), (.088, .078, .026), '#c98b7c', .012); B.cut('ell', 'head~', *L('head', (.032, .642, 1.145)), (.015, .024, .018), '#5a2a2a', .006); B.tube('head~', L('head', (.05, .87, .84), (.12, .87, .78)), [.03, .036], dk, .02); B.ell('head~', *L('head', (.11, .7, .8)), (.07, .08, .1), None, .04); B.tube('jaw', L('jaw', (0, .62, .74), (0, .57, .92), (0, .57, 1.02)), [.085, .064, .05], None, .015)
    for up, lo, P1, P2, r in (('f*', 'g*', [(.19, .68, .36), (.2, .4, .32)], [(.2, .4, .32), (.2, .18, .34), (.2, .1, .34)], (.13, .078, .078, .056, .054)), ('b*', 'c*', [(.18, .66, -.4), (.2, .42, -.32)], [(.2, .42, -.32), (.195, .25, -.43), (.195, .1, -.4)], (.16, .088, .085, .056, .052))):
        B.tube(up, L(up, *P1), r[:2], None, .06); B.tube(lo, L(lo, *P2), r[2:], dk, .02); e = np.array(P2[-1]); [M.hard(lo, bevel(prism([(-.03, 0), (.03, 0), (.024, .09), (-.024, .09)], .1), .012), '#1d1614', m=T(*L(lo, (e[0]+s*.031, 0, e[2]+.02))[0])@R(-.12, 0, 0)) for s in (1, -1)]
    B.tube('tail', L('tail', (0, .84, -.58), (0, .8, -.68), (0, .74, -.7)), [.03, .02, .018]); B.tube('tail2', L('tail2', (0, .74, -.69), (0, .64, -.68)), [.018, .03], dk)
    B.paint(lambda V, N, C: mix(C, lin(dk), (.75*ss(.1, .8, N[:, 1])*ss(.6, .85, V[:, 1])*ss(.85, .6, V[:, 2]))[:, None])); B.paint(lambda V, N, C: mix(C, lin(lt), (.4*ss(.0, -.8, N[:, 1]))[:, None])); B.mesh(1500)
    for i in range(12): z = .56-.085*i; y = 1.0+.19*math.sin(math.pi*min(1, (i+1.2)/8)) if i < 7 else 1.16-.05*(i-6); M.hard('neck' if i < 2 else 'body', spike(*L('neck' if i < 2 else 'body', (0, y-.06, z), (0, y+.17-.01*i, z-.12)), .055, 4, (0, .02, 0), 2), dk); [M.hard('neck' if i < 2 else 'body', spike(*L('neck' if i < 2 else 'body', (s*.07, y-.08, z-.03), (s*.13, y+.08-.01*i, z-.14)), .045, 4, n=2), '#46301f') for s in (1, -1)]
    for s in ('~',): M.hard('jaw~', horn(L('jaw', (.075, .58, .98), (.15, .6, 1.06), (.175, .72, 1.08), (.13, .84, 1.02)), .032, 6, 7), P_['tooth']); M.hard('head~', horn(L('head', (.08, .63, .96), (.14, .66, 1.0), (.14, .74, .98)), .02, 5, 4), P_['tooth'])
    ear(M, 'head~', *L('head', (.12, .9, .66), (.27, 1.02, .56)), .06, dk, '#8a5a4e', up=(.4, -.2, 1), cup=.4); eye(M, L('head', (.105, .82, .855))[0], .02, '#ff4a2a', 'dot', look=(.5, .05, .85)); return M

@monster
def gaunt():
    sk, dk, bn = '#8b8794', '#3a3644', '#e4dcc6'
    M = quad('gaunt', (.11, .92, .36), (.1, .92, -.36), (.13, .6, .27), (.13, .62, -.24), (0, .94, 0), (0, 1.0, .42), (0, 1.2, .64), [(0, .94, -.46), (0, .74, -.7), (0, .7, -.98)], (0, 1.13, .68), reach=2.2); B = M.sculpt(vox=.013, k=.04, ws=.04); M.B = B; B.col = lin(sk); L = loc(M)
    B.ell('body', *L('body', (0, .95, .26)), (.125, .2, .23)); B.tube('body', L('body', (0, 1.02, .15), (0, 1.04, -.15), (0, .98, -.38)), [.095, .066, .095], None, .06); B.ell('body~', *L('body', (.06, .9, -.36)), (.065, .13, .11), None, .04); B.tube('neck', L('neck', (0, .98, .36), (0, 1.1, .52), (0, 1.2, .62)), [.1, .066, .06], None, .04); B.ell('head', *L('head', (0, 1.22, .66)), (.088, .085, .11)); B.tube('head', L('head', (0, 1.19, .74), (0, 1.15, .9)), [.055, .04], None, .03); B.tube('jaw', L('jaw', (0, 1.12, .68), (0, 1.05, .82), (0, 1.03, .93)), [.042, .032, .024], dk, .01)
    for up, lo, P1, P2, r in (('f*', 'g*', [(.11, .94, .36), (.13, .76, .3), (.13, .6, .27)], [(.13, .6, .27), (.13, .34, .32), (.13, .12, .34), (.13, .035, .36)], (.066, .044, .034, .036, .024, .022, .028)), ('b*', 'c*', [(.1, .92, -.36), (.13, .76, -.28), (.13, .62, -.24)], [(.13, .62, -.24), (.13, .42, -.42), (.13, .36, -.48), (.13, .14, -.42), (.13, .035, -.4)], (.09, .066, .038, .038, .024, .028, .022, .028))):
        B.tube(up, L(up, *P1), r[:3], None, .04); B.tube(lo, L(lo, *P2), r[3:3+len(P2)], dk, .016); e = np.array(P2[-1]); B.ell(lo, *L(lo, e+(0, -.005, .035)), (.04, .028, .065), dk, .02); [M.hard(lo, spike(*L(lo, e+((i-1)*.026, .0, .085), e+((i-1)*.036, -.03, .16)), .012, 4, n=2), '#17141b') for i in range(3)]
    B.tube('tail', L('tail', (0, .96, -.42), (0, .84, -.6), (0, .74, -.7)), [.04, .026, .022]); B.tube('tail2', L('tail2', (0, .74, -.7), (0, .68, -.84), (0, .7, -.98)), [.022, .018, .015]); B.tube('tail3', L('tail3', (0, .7, -.98), (0, .76, -1.12), (0, .88, -1.2)), [.015, .01, .003]); B.paint(lambda V, N, C: mix(C, lin(dk), (.7*ss(.1, .8, N[:, 1])*ss(.7, .9, V[:, 1]))[:, None])); B.mesh(1350)
    # ribs, spine
    for i in range(6): z = .42-.075*i; r = .135-.006*i-.012*(i > 3); M.hard('body~', tube([L('body', (math.cos(a)*r*.98+.002, .955+.012*i*.6+math.sin(a)*(.2-.014*i), z-.05*math.cos(a)))[0] for a in np.linspace(1.35, -1.05, 7)], [.012, .015, .013, .004], 4), bn)
    for i in range(13): z = .42-.07*i; y = 1.13+.02*math.sin(i*.5) if i < 11 else 1.06; b = 'body'; M.hard(b, spike(*L(b, (0, y-.03-(.02 if i > 9 else 0), z), (0, y+.07, z-.05)), .024, 4, n=1), bn)
    [M.hard('neck', spike(*L('neck', (0, 1.13+.07*i, .43+.065*i), (0, 1.22+.07*i, .36+.065*i)), .022, 4, n=1), bn) for i in range(3)]
    # the mask, strapped over a starving face; white eyes behind it
    m = T(*L('head', (0, 1.19, .8))[0])@R(-.38, 0, 0); smile(M, 'head', m, .105, .15, .075, glow='#dff0ff', cheeks=False); M.hard('head', tube([L('head', (math.cos(a)*.098, 1.22+math.sin(a)*.1, .72-.0*a))[0] for a in np.linspace(-.2, math.pi+.2, 10)], .008, 4), P_['leather2']); ear(M, 'head~', *L('head', (.06, 1.28, .62), (.12, 1.42, .46)), .032, dk, '#6a5a66', up=(1, 0, .4), notch=.5)
    for s in (1, -1):
        for i in range(5): z = .92-.045*i; M.hard('jaw', spike(*L('jaw', (s*(.016+.005*i), 1.05+.014*i, z), (s*(.018+.006*i), 1.105+.012*i+(.02 if i == 0 else 0), z+.006)), .008, 4, n=1), P_['tooth'])
    return M

# ================================================================ the bosses. Each has a light in it: that is where it hurts
@monster
def herald_ash():
    """the Herald of Ash: a sky dragon as long as a street, burnt black, with stubby legs, a mane of ash and the smile strapped
    over its face. The body is laid out straight behind the head (z=0 is the nape); the game bends it, bone by bone, in flight"""
    sk, dk, bl, hn, ash = '#3f343a', '#1c171b', '#9a4524', '#4a3a34', '#b9b0a8'; em = '#ff6a14'; N = 36; SG = .64; LEN = N*SG
    M = Model('herald_ash', kind='serpent', seg=SG, n=N, reach=24.); b = M.bone; b('head', None, (0, 0, .28)); b('jaw', 'head', (0, -.16, .4))
    for i in range(N): b(f'b{i}', None, (0, 0, -(i+.5)*SG))
    for s, g in (('L', 1), ('R', -1)):
        b('v'+s, 'head', (g*.2, -.08, .98)); b('w'+s, 'v'+s, (g*.62, -.02, .72))
        for t, k in (('f', 5), ('h', 20)): b(t+s, f'b{k}', (g*.2, -.16, -(k+.5)*SG)); b(t+'2'+s, t+s, (g*.34, -.42, -(k+.5)*SG-.1))
    L = loc(M); rad = lambda q: float(np.interp(q, [0, .04, .12, .27, .5, .75, .92, 1], [.21, .235, .31, .345, .32, .2, .085, .03]))
    class Spine:  # each ring of the body hangs between the two nearest bones
        def weights(s, V):
            out = []
            for v in V: q = -v[2]/SG-.5; i = int(math.floor(q)); f = q-i; w = [(max(0, min(N-1, i)), 1-f), (max(0, min(N-1, i+1)), f)]; d = {}; [d.__setitem__(f'b{k}', d.get(f'b{k}', 0)+x) for k, x in w if x > .01]; t = sum(d.values()); out.append([(k, x/t) for k, x in d.items()])
            return out
    sp = Spine(); B0 = M.rest['b0']
    # the body: rings of scales, dark above, ember-red plates below
    nr, sg = 132, 12; V = []; F_ = []
    for j in range(nr+1):
        q = j/nr; r = rad(q)*(1+(.035 if j % 2 else -.02)); z = .12-(LEN+.05)*q
        for i in range(sg): a = TAU*(i+.5)/sg; y = math.sin(a); V.append((math.cos(a)*r*.94, y*r*(1.06 if y > 0 else .96), z))
    F_ = [(j*sg+i, j*sg+(i+1) % sg, (j+1)*sg+(i+1) % sg, (j+1)*sg+i) for j in range(nr) for i in range(sg)]
    def tint(P):
        out = []
        for p in P: z = p[2]+B0[2]; q = min(1, max(0, (.12-z)/LEN)); y = p[1]/max(.02, rad(q)); k = float(ss(-.35, -.75, y)); c = mix(mix(lin(sk), lin(dk), float(ss(.1, .8, y))), lin(bl), k*(1-.45*q)); out.append(np.asarray(c)*(1.0 if int(round(q*nr)) % 2 else .74))
        return out
    M.hard('b0', Soft((np.array(V)-B0, F_)), tint, ref=sp, ang=70)
    for i in range(56):  # a ridge like broken bark, with fire down in the gaps
        q = .01+i/56*.955; z = .05-LEN*q; r = rad(q); h_ = (.17+.2*math.sin(math.pi*min(1, q*2.6+.12)))*(1-q*.62)*(1 if i % 2 else .72); P = np.array([(0, r*.86, z+.09), (0, r+h_*.5, z-.06), (0, r+h_, z-.26-.1*q)])-B0; M.hard('b0', tube(P, [.105*(1-q*.6), .062*(1-q*.6), .004], 4, 3, sq=.4), dk if i % 2 else hn, ref=sp)
        if i % 2 == 0 and q < .9:
            for s in (1, -1): a = 1.05; M.hard('b0', tube(np.array([(s*math.cos(a+t)*r*1.0, math.sin(a+t)*r*1.075, z-.05-.12*(k % 2)) for k, t in enumerate((.12, -.22, -.55, -.85))])-B0, [.006, .022*(1-q*.6), .017*(1-q*.6), .003], 3), em, 'glow', ref=sp)
    # the furnace behind its ribs: this is where it hurts
    z0 = -3.1*SG; F = lambda *p: [np.array(p_)-B0 for p_ in p]; M.hard('b0', sph(F((0, -.13, z0))[0], (.2, .2, .34), 12, 8), '#ff8a26', 'glow', ref=sp); M.hard('b0', sph(F((0, -.2, z0))[0], (.12, .15, .2), 9, 6), '#ffd873', 'glow', ref=sp)
    for i in range(6): z = z0+.3-.12*i; [M.hard('b0', tube(np.array([(s*.012, -.35, z+.03), (s*.13, -.33, z), (s*.25, -.2, z-.02), (s*.29, -.02, z-.05)])-B0, [.017, .03, .034, .014], 5, 5), hn, ref=sp) for s in (1, -1)]
    # the head
    k = 1.72; H = lambda *p: [np.array(q, float)*k for q in p]; B = M.sculpt(vox=.026, k=.1, ws=.06, cs=.04); B.col = lin(sk)
    B.ell('head', (0, .03, -.02), (.33, .28, .36)); B.tube('head', [(0, .0, -.12), (0, -.02, -.42)], [.25, .215], None, .1); B.tube('head', H((0, .0, .12), (0, -.05, .33), (0, -.08, .47)), [.225, .165, .145], None, .08); B.tube('head~', H((.03, .12, .19), (.14, .12, .05)), [.07, .1], dk, .05); B.ell('head~', H((.125, -.04, .08))[0], (.14, .14, .2), None, .06); B.ell('head~', H((.045, -.045, .53))[0], (.055, .05, .055), None, .03)
    B.tube('jaw', [(0, -.03, -.06), (0, -.13, .32), (0, -.12, .62)], [.165, .125, .088], bl, .03)
    B.paint(lambda V_, N_, C: mix(C, lin(bl), (.8*ss(.2, .8, -N_[:, 1])*ss(.1, -.1, V_[:, 2]))[:, None])); B.mesh(1500)
    for P, r in ((H((.09, .1, -.06), (.24, .3, -.22), (.33, .56, -.4), (.27, .84, -.5)), .1), (H((.25, .32, -.23), (.42, .4, -.3), (.55, .56, -.34)), .06), (H((.33, .54, -.39), (.48, .7, -.52), (.5, .86, -.62)), .05), (H((.15, .02, -.08), (.33, .06, -.26), (.48, .18, -.4)), .075), (H((.29, .66, -.45), (.2, .8, -.62), (.22, .95, -.72)), .036)):
        M.hard('head~', horn(P, r, 6, 8), hn); e = np.array(P[-1]); d = unit(e-np.array(P[-2])); M.hard('head~', tube([e-d*.07, e+d*.05, e+d*.15+(0, .09, 0)], [.02, .056, .003], 5, 5), '#ff9a3a', 'glow')
    m = T(*H((0, .075, .285))[0])@R(-.5, 0, 0); smile(M, 'head', m, .42, .47, .2, glow='#ff8a1e', cheeks=False, crack='#ff6a14', seg=22, nose=0); M.hard('head', tube([(math.cos(a)*.36, .02+math.sin(a)*.32, .22-.1*math.sin(a)) for a in np.linspace(-.35, math.pi+.35, 13)], .028, 5), P_['leather2'])
    for s in (1, -1):
        for i in range(7): z = .74-.085*i; M.hard('jaw', spike((s*(.055+.013*i), -.09+.012*i, z-.12), (s*(.065+.014*i), .05+.01*i+(.09 if i == 1 else 0), z-.1), .026, 4, n=1), P_['tooth']); M.hard('head', spike((s*(.085+.013*i), -.14+.012*i, z+.06), (s*(.088+.013*i), -.26+.014*i-(.09 if i == 0 else 0), z+.07), .024, 4, n=1), P_['tooth'])
    # whiskers, a beard, a mane of ash with embers in it
    M.hard('v*', tube([(0, 0, 0), (.24, .1, .04), (.42, .06, -.26)], [.032, .024], 5, 5), ash); M.hard('w*', tube([(0, 0, 0), (.16, -.06, -.34), (.12, -.02, -.8), (.26, .1, -1.25)], [.024, .003], 4, 8), ash)
    rng = np.random.RandomState(4)
    for r_, (z, n, L_, w) in enumerate(((.02, 11, .55, .085), (-.2, 12, .7, .1), (-.42, 11, .72, .1))):
        for i in range(n):
            a = math.pi*(-.32+1.64*i/(n-1)); d = np.array([math.cos(a), math.sin(a), 0]); p = np.array([0, .02, z])+d*(.3 if r_ == 0 else .25); q = p+d*L_*.42+(0, 0, -L_*(.72+.3*rng.rand())); v = tube([p, (p+q)/2+d*.1, q], [w, w*.8, .004], 4, 4, sq=.38, up=tuple(np.cross(d, (0, 0, 1))+1e-6)); tone = lambda P, p=p, q=q: [mix(mix(lin('#6b6266'), lin(ash), float(np.clip(np.linalg.norm(x-p)/np.linalg.norm(q-p), 0, 1))), lin('#c9582a'), .7*float(ss(.72, 1, np.linalg.norm(x-p)/np.linalg.norm(q-p)))) for x in P]; M.hard('head', v, tone)
    for i in range(5): x = (i-2)*.055; M.hard('jaw', tube([(x, -.18, .5-.02*abs(i-2)), (x*1.5, -.42, .44), (x*1.3, -.62-.06*(i == 2), .3)], [.04, .03, .003], 4, 4), ash)
    # short legs, two pairs, with big claws
    G = M.sculpt(vox=.022, k=.06, ws=.05); G.col = lin(sk)
    for t, kk in (('f', 5), ('h', 20)):
        z = -(kk+.5)*SG; s_ = 1 if t == 'f' else .86; G.tube(t+'*', [(-.06, .06, 0), (.08, -.1, -.02), (.14, -.26, -.1)], [.13*s_, .105*s_, .07*s_]); G.tube(t+'2*', [(0, 0, 0), (.02, -.14, .1), (.02, -.2, .16)], [.07*s_, .055*s_, .06*s_], dk, .04); G.ell(t+'2*', (.02, -.22, .2), (.075*s_, .045*s_, .09*s_), dk, .03)
        for i in range(4): a = (i-1.5)*.5; p = np.array([.02+math.sin(a)*.06, -.225, .24+math.cos(a)*.03]); e = np.array([.02+math.sin(a)*.17, -.25, .26+math.cos(a)*.13]); G.tube(t+'2*', [p, e], [.032*s_, .027*s_], dk, .012); M.hard(t+'2*', spike(e, e+np.array([math.sin(a)*.12, -.1, .16*math.cos(a)]), .025, 4, (0, .035, 0), 3), '#0f0c0f')
        M.hard(t+'2*', spike((.02, -.2, .1), (.02, -.27, -.05), .024, 4, n=2), '#0f0c0f'); [M.hard(t+'*', spike((.1, -.05+.0*i, -.08), (.2+.04*i, -.02+.1*i, -.36-.05*i), .05, 4, n=2), ash) for i in range(2)]
    G.mesh(760)
    # the tail ends in a brush of fire
    ze = .12-LEN; T_ = lambda *p: np.array(p)-B0
    for i in range(9): a = TAU*i/9; d = np.array([math.cos(a), math.sin(a), 0]); M.hard('b0', tube(T_((0, 0, ze+.25), d*.17+(0, 0, ze-.2), d*.1*(1+(i % 3))+(0, 0, ze-.75-.2*(i % 3))), [.05, .07, .003], 4, 4, sq=.4, up=tuple(np.cross(d, (0, 0, 1))+1e-6)), ash if i % 2 else hn, ref=sp)
    M.hard('b0', tube(T_((0, 0, ze+.1), (0, .03, ze-.3), (0, -.03, ze-.62), (0, .05, ze-1.05)), [.03, .085, .05, .003], 6, 7), '#ff8a2a', 'glow', ref=sp); return M

@monster
def herald_hunger():
    """the Herald of Hunger: a bull the size of a barn, starving. The more he eats, the brighter the hole behind his ribs burns"""
    sk, dk, lt = '#46291f', '#1b100f', '#8a5a42'; iv = '#e8dcc0'
    M = quad('herald_hunger', (.29, 1.04, .5), (.26, 1.04, -.66), (.32, .64, .46), (.3, .68, -.56), (0, 1.14, 0), (0, 1.36, .6), (0, 1.3, 1.0), [(0, 1.38, -.92), (0, 1.02, -1.1), (0, .66, -1.12)], (0, 1.08, 1.06), reach=3.4); B = M.sculpt(vox=.021, k=.075, ws=.06); M.B = B; B.col = lin(sk); L = loc(M)
    # a mountain of shoulder, a pinched waist, heavy haunches
    B.ell('body', *L('body', (0, 1.22, .42)), (.43, .47, .42)); B.ell('body', *L('body', (0, 1.62, .3)), (.27, .27, .44), None, .12); B.tube('body', L('body', (0, 1.24, .3), (0, 1.26, -.22), (0, 1.26, -.62)), [.4, .3, .31], None, .12); B.ell('body~', *L('body', (.17, 1.2, -.68)), (.22, .32, .29), None, .08); B.ell('body~', *L('body', (.33, 1.2, .46)), (.16, .33, .24), None, .05); B.ell('body~', *L('body', (.15, .92, .62)), (.17, .2, .2), None, .05); B.ell('body~', *L('body', (.2, 1.5, .22)), (.17, .16, .3), None, .05)
    B.cut('ell', 'body~', *L('body', (.4, 1.14, -.14)), (.2, .22, .27), '#120909', .03)
    B.tube('neck', L('neck', (0, 1.5, .5), (0, 1.46, .8), (0, 1.38, 1.02)), [.37, .32, .24], None, .1); B.tube('neck', L('neck', (0, 1.08, .74), (0, 1.02, .92), (0, 1.06, 1.08)), [.15, .11, .07], None, .09); B.tube('neck~', L('neck', (.2, 1.42, .52), (.17, 1.34, .98)), [.16, .1], None, .05)
    B.ell('head', *L('head', (0, 1.36, 1.1)), (.23, .23, .2)); B.tube('head', L('head', (0, 1.24, 1.2), (0, 1.02, 1.36), (0, .95, 1.42)), [.19, .145, .14], None, .07); B.ell('head~', *L('head', (.075, .95, 1.5)), (.055, .05, .05), dk, .04); B.cut('ell', 'head~', *L('head', (.075, .955, 1.555)), (.026, .02, .03), '#5a1408', .012); B.ell('head~', *L('head', (.15, 1.16, 1.16)), (.08, .12, .12), None, .05); B.tube('jaw', L('jaw', (0, 1.08, 1.06), (0, .92, 1.22), (0, .85, 1.34)), [.13, .1, .085], dk, .03)
    for up, lo, P1, P2, r in (('f*', 'g*', [(.29, 1.08, .5), (.32, .86, .5), (.32, .64, .46)], [(.32, .64, .46), (.32, .42, .48), (.32, .2, .48), (.32, .12, .5)], (.21, .16, .115, .118, .082, .078, .092)), ('b*', 'c*', [(.26, 1.08, -.68), (.31, .88, -.58), (.3, .68, -.56)], [(.3, .68, -.56), (.3, .48, -.78), (.3, .2, -.73), (.3, .12, -.7)], (.26, .185, .12, .115, .085, .075, .092))):
        B.tube(up, L(up, *P1), r[:3], None, .08); B.tube(lo, L(lo, *P2), r[3:], dk, .03); e = np.array(P2[-1])
        for s in (1, -1): M.hard(lo, bevel(prism([(-.052, 0), (.052, 0), (.042, .15), (-.042, .15)], .2), .022), '#0d0909', m=T(*L(lo, (e[0]+s*.054, 0, e[2]+.02))[0])@R(-.14, 0, 0))
        for i in range(8): a = TAU*i/8; d = np.array([math.cos(a), 0, math.sin(a)]); M.hard(lo, spike(*L(lo, np.array([e[0], .24, e[2]])+d*.06, np.array([e[0], .07, e[2]])+d*.14), .045, 4, n=2), dk if i % 2 else '#33201a')
    B.ell('f*', *L('f*', (.35, .98, .44)), (.1, .18, .15), None, .05); B.ell('b*', *L('b*', (.34, 1.0, -.6)), (.12, .24, .2), None, .05)
    B.tube('tail', L('tail', (0, 1.4, -.86), (0, 1.2, -1.04), (0, 1.02, -1.1)), [.09, .05, .038]); B.tube('tail2', L('tail2', (0, 1.02, -1.1), (0, .8, -1.13), (0, .66, -1.12)), [.036, .032, .045])
    B.paint(lambda V, N, C: mix(C, lin(dk), (.8*ss(.05, .75, N[:, 1])*ss(.8, 1.2, V[:, 1]))[:, None])); B.paint(lambda V, N, C: mix(C, lin(lt), (.4*ss(.5, .95, np.abs(N[:, 0]))*ss(.8, 1., V[:, 1])*ss(1.6, 1.3, V[:, 1]))[:, None])); B.paint(lambda V, N, C: C*(1-.35*ss(.5, .1, V[:, 1])[:, None])); B.mesh(3000)
    # the furnace in his belly, seen through bare ribs on both sides
    M.hard('body', sph(L('body', (0, 1.13, -.14))[0], (.26, .19, .24), 14, 9), '#ff3d18', 'glow'); M.hard('body~', sph(L('body', (.17, 1.12, -.12))[0], (.12, .11, .13), 9, 7), '#ffb84a', 'glow')
    for i in range(5): z = .1-.115*i; M.hard('body~', tube(L('body', (.2, 1.42-.01*i, z+.03), (.345-.012*i, 1.3, z), (.37-.014*i, 1.13, z-.02), (.3-.012*i, .95+.01*i, z-.05)), [.02, .036, .033, .016], 6, 7), iv)
    # horns that would not fit through a gate
    M.hard('head~', horn(L('head', (.14, 1.5, 1.04), (.44, 1.62, .98), (.76, 1.66, 1.14), (.88, 1.86, 1.5), (.74, 2.14, 1.82)), .13, 9, 16, 1), iv); q = np.array([(.14, 1.5, 1.04), (.44, 1.62, .98)]); d = unit(q[1]-q[0]); ang = -math.atan2(d[0], d[1])
    for t_, r_, c_ in ((.26, .148, P_['iron']), (.72, .132, P_['gold'])): p = q[0]+(q[1]-q[0])*t_+(0, .02, 0); M.hard('head~', lathe([(r_*.94, -.04), (r_, 0), (r_*.92, .04)], 11), c_, 'metal', m=T(*L('head', p)[0])@R(0, 0, ang))
    ear(M, 'head~', *L('head', (.2, 1.38, 1.04), (.5, 1.24, .98)), .08, dk, '#7a4a40', up=(0, .3, 1), bend=(0, .05, 0)); M.hard('head', tube([L('head', (math.cos(a)*.075, .87+math.sin(a)*.085, 1.55))[0] for a in np.linspace(-math.pi*1.1, .1*math.pi, 12)], .018, 6), P_['gold'], 'metal')
    m = T(*L('head', (0, 1.37, 1.23))[0])@R(-.2, 0, 0); smile(M, 'head', m, .245, .29, .13, glow='#ff4a1e', cheeks=False, crack=True, seg=22, nose=.02); M.hard('head', tube([L('head', (math.cos(a)*.25, 1.38+math.sin(a)*.25, 1.1))[0] for a in np.linspace(-.5, math.pi+.5, 13)], .02, 5), P_['leather2'])
    [M.hard('jaw', spike(*L('jaw', (s*(.05+.014*i), .9+.03*i, 1.36-.06*i), (s*(.055+.014*i), .98+.03*i+(.05 if i == 1 else 0), 1.38-.06*i)), .022, 4, n=1), P_['tooth']) for s in (1, -1) for i in range(3)]
    # a mane like a burning hedge over the hump
    ember = lambda p, L_: (lambda V: [mix(lin('#211311'), lin('#d2501c'), float(ss(.6, 1.05, np.linalg.norm(v-p)/L_))) for v in V])
    for k, (y0, z0, r, n, L_) in enumerate(((1.4, 1.0, .25, 11, .3), (1.5, .84, .32, 12, .36), (1.58, .64, .35, 13, .42), (1.66, .42, .33, 12, .42), (1.68, .2, .29, 10, .38), (1.6, .0, .25, 8, .32))):
        b_ = 'head' if k == 0 else 'neck' if k < 3 else 'body'
        for i in range(n): a = math.pi*(-.12+1.24*i/(n-1)); d = np.array([math.cos(a), math.sin(a), 0]); p = np.array([0, y0-.3+.08*(k > 2), z0])+d*(r*1.02, r*1.15, 1); P = L(b_, p-d*.03, p+d*L_*.62+(0, .02, -L_*.8)); M.hard(b_, spike(P[0], P[1], .085, 4, tuple(d*.06), 3), ember(P[0], L_*1.05) if (i+k) % 2 else '#2d1b16')
    for i in range(6): z = -.14-.12*i; M.hard('body', spike(*L('body', (0, 1.52-.01*i, z), (0, 1.72-.025*i, z-.16)), .055, 4, (0, .02, 0), 2), dk)
    for i in range(8): a = TAU*i/8; d = np.array([math.cos(a), 0, math.sin(a)]); P = L('tail2', np.array([0, .7, -1.12])+d*.03, np.array([0, .34-.05*(i % 2), -1.12])+d*.09); M.hard('tail2', spike(P[0], P[1], .05, 4, tuple(d*.05), 3), ember(P[0], .4))
    # an iron collar with spikes, and shackles he has already broken
    c = np.array([0, 1.36, .74]); ax = R(1.35, 0, 0); mm = T(*L('neck', c)[0])@ax; M.hard('neck', lathe([(.415, -.065), (.44, -.05), (.44, .05), (.415, .065)], 20, .96, 1.12), P_['iron'], 'metal', m=mm); [M.hard('neck', spike((math.cos(a)*.42, 0, math.sin(a)*.47), (math.cos(a)*.62, 0, math.sin(a)*.68), .05, 6, n=1), P_['steel'], 'metal', m=mm) for a in np.linspace(0, TAU, 12, endpoint=False)]
    for b_, z in (('g', .48), ('c', -.74)):
        M.hard(b_+'*', lathe([(.1, -.06), (.125, -.045), (.125, .045), (.1, .06)], 11), P_['iron'], 'metal', m=T(*L(b_+'*', (.32 if b_ == 'g' else .3, .33, z))[0]))
    for i in range(6): a0 = L('gL', (.45, .31-.045*i, .5))[0]; M.hard('gL', tube([a0+np.array([math.cos(a)*.026*(1 if i % 2 else .3), math.sin(a)*.034, math.cos(a)*.026*(.3 if i % 2 else 1)]) for a in np.linspace(0, TAU, 8)], .009, 4), P_['steel2'], 'metal')
    return M

def frame(p, y, z):
    """a placement at p with its y axis along y and its face toward z"""
    y = unit(np.array(y, float)); z = np.array(z, float); z = unit(z-y*(z@y)); m = np.eye(4); m[:3, 0] = np.cross(y, z); m[:3, 1] = y; m[:3, 2] = z; m[:3, 3] = p; return m
def plume(M, bone, p, d, n, L, w, col, mat='cloth', curl=.06, tip=.4, seg=2, tilt=.12):
    """a feather at p (in the bone's space) lying along d, its flat side toward n"""
    M.hard(bone, feather(L, w, 0, curl, tip, seg), col, mat, m=frame(p, -np.array(d, float), n)@R(-tilt, 0, 0))

@monster
def herald_praise():
    """the Herald of Praise: a peacock taller than a house. Half the eyes in his tail are watching you, the other half are smiling"""
    bl, dk, te, gd, gr = '#1d4a94', '#0d2547', '#1f8a94', P_['gold'], '#2a7a4e'
    M = Model('herald_praise', kind='bird', reach=4.6); b = M.bone; b('body', None, (0, 1.22, 0)); b('neck', 'body', (0, 1.4, .34)); b('neck2', 'neck', (0, 1.72, .52)); b('head', 'neck2', (0, 2.04, .5)); b('jaw', 'head', (0, 1.99, .6)); b('crest', 'head', (0, 2.22, .44)); b('fan', 'body', (0, 1.34, -.42))
    for s, g in (('L', 1), ('R', -1)): b('w'+s, 'body', (g*.27, 1.42, .24)); b('t'+s, 'body', (g*.19, 1.08, .02)); b('s'+s, 't'+s, (g*.23, .66, -.17)); b('k'+s, 's'+s, (g*.23, .1, .02))
    for i in range(6): a = TAU*i/6; b(f'm{i}', None, (math.sin(a)*1.6, 1.7, math.cos(a)*1.6))
    B = M.sculpt(vox=.018, k=.07, ws=.055); M.B = B; B.col = lin(bl); L = loc(M)
    B.ell('body', *L('body', (0, 1.22, -.04)), (.32, .33, .47)); B.ell('body', *L('body', (0, 1.27, .24)), (.29, .33, .3), None, .1); B.ell('body', *L('body', (0, 1.3, -.42)), (.2, .19, .2), gr, .1)
    B.tube('neck', L('neck', (0, 1.4, .3), (0, 1.56, .46), (0, 1.72, .52)), [.25, .175, .14], None, .1); B.tube('neck2', L('neck2', (0, 1.72, .52), (0, 1.9, .52), (0, 2.02, .5)), [.14, .118, .115], None, .04); B.ell('head', *L('head', (0, 2.1, .52)), (.14, .155, .17), None, .05)
    B.tube('t*', L('t*', (.19, 1.12, .04), (.23, .9, -.02), (.23, .68, -.16)), [.22, .17, .075], dk, .08); B.tube('s*', L('s*', (.23, .67, -.17), (.23, .4, -.07), (.23, .1, .02)), [.066, .054, .064], '#b8892f', .015); B.ell('w*', *L('w*', (.32, 1.32, .02)), (.09, .22, .36), None, .05)
    for i in range(3): a = (i-1)*.5; P = [(.23, .08, .03), (.23+math.sin(a)*.18, .06, .03+math.cos(a)*.18), (.23+math.sin(a)*.32, .045, .03+math.cos(a)*.32)]; B.tube('k*', L('k*', *P), [.058, .046, .036], '#b8892f', .015); e = np.array(P[-1]); M.hard('k*', spike(*L('k*', e, e+np.array([math.sin(a)*.17, -.03, math.cos(a)*.17])), .032, 5, (0, .06, 0), 4), '#15110f')
    B.tube('k*', L('k*', (.23, .08, .02), (.23, .05, -.13)), [.05, .036], '#b8892f', .015); M.hard('k*', spike(*L('k*', (.23, .05, -.12), (.23, .02, -.26)), .03, 5, (0, .04, 0), 3), '#15110f'); M.hard('s*', spike(*L('s*', (.23, .32, -.08), (.23, .36, -.3)), .036, 6, (0, .05, 0), 4), '#e8dcc0'); [M.hard('s*', lathe([(.05, -.012), (.06, 0), (.05, .012)], 8), '#b98a2c', 'metal', m=T(*L('s*', (.23, .2+.1*i, -.02-.04*i))[0])) for i in range(4)]
    B.paint(lambda V, N, C: mix(C, lin(te), (.75*ss(.3, .9, N[:, 2])*ss(1.0, 1.2, V[:, 1]))[:, None])); B.paint(lambda V, N, C: mix(C, lin(dk), (.7*ss(.1, -.7, N[:, 1])*ss(.8, 1., V[:, 1]))[:, None])); B.mesh(2300)
    # plumage: scales of gold-green down the back, long hackles over the chest, trousers of dark feather
    for r_ in range(6):
        z = .16-.13*r_; n = 7
        for i in range(n): a = math.pi*(.12+.76*(i+.5*(r_ % 2))/(n-.5)); d = np.array([math.cos(a), math.sin(a), 0]); w_ = 1-.05*r_*r_*.3; p = np.array([0, 1.26, z])+d*(.325*w_, .335*w_, 1); plume(M, 'body', L('body', p)[0], (d[0]*.1, -.08, -1), d, .3, .085, te if (i+r_) % 2 else '#3a9a5e', seg=2)
    for r_, (y, z, r, n, L_) in enumerate(((1.36, .3, .28, 13, .42), (1.5, .4, .22, 12, .38), (1.64, .48, .165, 10, .32), (1.8, .52, .135, 9, .26))):
        b_ = 'body' if r_ == 0 else 'neck' if r_ < 3 else 'neck2'
        for i in range(n): a = TAU*(i+.5*(r_ % 2))/n; d = np.array([math.sin(a), 0, math.cos(a)]); p = np.array([0, y+.05*(1-math.cos(a)), z-.05*(1-math.cos(a))])+d*r*.94; plume(M, b_, L(b_, p)[0], (d[0]*.42, -1, d[2]*.42), d+(0, .3, 0), L_, .06, [te, bl, '#2f64b4', gd][(i+r_) % 4 if (i+r_) % 4 < 3 or r_ == 0 else 1], tip=.75, seg=3, curl=.12)
    for r_ in range(3):
        for i in range(7): a = TAU*i/7+.3*r_; d = np.array([math.cos(a), 0, math.sin(a)]); y = 1.06-.12*r_; p = np.array([.2+.012*r_, y, .02-.03*r_])+d*(.19-.032*r_); plume(M, 't*', L('t*', p)[0], (d[0]*.25, -1, d[2]*.25-.12), d, .28, .07, dk if (i+r_) % 2 else '#17396e', tip=.7, seg=2)
    # the wings, folded: gold coverts, then teal, then long barred blades
    for r_, (n, y0, z0, dz, L_, w, cs) in enumerate(((6, 1.44, .3, -.095, .3, .085, (gd, '#b98a2c')), (7, 1.35, .24, -.105, .42, .08, (te, bl)), (8, 1.24, .16, -.1, .66, .075, ('#e0cfa0', dk)))):
        for i in range(n): p = np.array([.4-.012*r_, y0-.012*i, z0+dz*i]); plume(M, 'w*', L('w*', p)[0]+(.012*(2-r_), 0, 0), (.06, -.5+.03*i, -1), (1, .18, 0), L_*(1-.03*i), w, cs[i % 2], seg=3, curl=.05, tip=.3)
    # the head: a crown of blades, a hooked beak, the smile above it
    M.hard('head', tube(L('head', (0, 2.03, .62), (0, 2.03, .8), (0, 1.96, .96), (0, 1.84, 1.0)), [.085, .07, .042, .003], 9, 8, sq=.8), gd); M.hard('jaw', tube(L('jaw', (0, 1.98, .6), (0, 1.95, .76), (0, 1.93, .86)), [.06, .045, .004], 7, 4, sq=.6), '#8a6420')
    m = T(*L('head', (0, 2.2, .62))[0])@R(-.12, 0, 0); smile(M, 'head', m, .185, .215, .1, rim=gd, tear=True, nose=0, cheeks=False, glow='#7af0ff', seg=20)
    for i in range(11): a = (i-5)*.2; L_ = .52-.035*abs(i-5); e = (math.sin(a)*L_, math.cos(a)*L_, -.06-.1*L_); M.hard('crest', tube([(math.sin(a)*.05, .0, 0), e], [.014, .008], 4), gd, 'metal'); M.hard('crest', bevel(prism([(0, -.07), (.034, 0), (0, .1), (-.034, 0)], .02), .005), '#3ad0e0' if i % 2 else gd, 'cloth' if i % 2 else 'metal', m=T(*e)@R(0, 0, -a))
    for s in (1, -1): M.hard('head', tube(L('head', (s*.12, 2.02, .56), (s*.19, 1.86, .6), (s*.15, 1.72, .62)), [.03, .045, .004], 6, 5), '#c0392b')
    # a gold collar, and the light he sings with: that is where it hurts
    mm = T(*L('neck', (0, 1.5, .42))[0])@R(.75, 0, 0); M.hard('neck', lathe([(.25, -.05), (.275, -.02), (.255, .05)], 18), gd, 'metal', m=mm); q = T(*L('body', (0, 1.33, .6))[0])@R(.12, 0, 0); M.hard('body', lathe([(.13, -.02), (.14, .015), (.105, .04)], 14), gd, 'metal', m=q@R(math.pi/2, 0, 0)); M.hard('body', lathe([(.105, .03), (.075, .075), (0, .095)], 12), '#46e8ff', 'glow', m=q@R(math.pi/2, 0, 0)); [M.hard('body', spike((.13*math.cos(TAU*i/10), .13*math.sin(TAU*i/10), .01), ((.25 if i % 2 else .2)*math.cos(TAU*i/10), (.25 if i % 2 else .2)*math.sin(TAU*i/10), -.01), .028, 4, n=1), gd, 'metal', m=q) for i in range(10)]
    # the chorus: six masks that circle him and sing
    for i in range(6): a = TAU*i/6; smile(M, f'm{i}', R(0, a, 0), .16, .195, .075, rim=gd, glow='#8af4ff', cheeks=False, seg=14, nose=0); [M.hard(f'm{i}', feather(.36-.07*abs(k-1), .055, 0, .3), te if k % 2 else dk, m=R(0, a, 0)@T((k-1)*.085, -.12, -.0)@R(.1, 0, (k-1)*.3)) for k in range(3)]
    # the tail: a wheel of eyes and smiles
    for ring_, (n, L_, sc, z0) in enumerate(((15, 2.5, 1.4, -.1), (11, 1.85, 1.2, -.04), (7, 1.2, .95, .02))):
        for i in range(n):
            a = (i/(n-1)*2-1)*(1.68 if ring_ == 0 else 1.5 if ring_ == 1 else 1.25); m = T(0, 0, z0)@R(0, 0, -a)@R(-.14, 0, 0); w = .165*sc
            def f(u, v, w=w, L_=L_): x = u*2-1; k = .12+.95*math.sin(math.pi*max(0, (v-.18)/.82)*.62)**1.5 if v > .18 else .12; k *= math.sqrt(max(0, 1-max(0, (v-.78)/.22)**2)) if v > .78 else 1; return (x*w*k, L_*v, -.05*v*v-x*x*.02)
            V, F_ = sheet(f, 4, 6); M.hard('fan', (V, F_), lambda V: [mix(lin('#1c6e4e'), lin('#2aa58a'), .5+.5*math.sin(p[0]*9)) for p in V], m=m, ang=80); M.hard('fan', tube([(0, 0, .004), (0, L_*.95, -.04)], [.015, .004], 3, 3), gd, 'metal', m=m)
            c = T(0, L_*.8, -.05*.64+.006)@R(-.05, 0, 0); disc = lambda r, z, col, mt='cloth', n_=11: M.hard('fan', ([(0, 0, z)]+[(r*math.cos(TAU*j/n_), r*1.12*math.sin(TAU*j/n_), z) for j in range(n_)], [(0, 1+j, 1+(j+1) % n_) for j in range(n_)]), col, mt, m=m@c, ang=80)
            disc(.128*sc, .0, gd, 'metal'); disc(.112*sc, .005, dk)
            if (i+ring_) % 2 == 0: disc(.088*sc, .01, '#d8d0c0'); smile_flat(M, 'fan', m@c@T(0, .004, .013), .1*sc)
            else: disc(.075*sc, .01, '#2ab8c8'); disc(.045*sc, .015, '#1b2f7a'); disc(.02*sc, .02, '#8af4ff', 'glow', 8)
    return M

@monster
def herald_certainty():
    """the Herald of Certainty: the god of being right, carved in marble by someone who only carved muscle, and very much awake"""
    st, dk, lt, gd = '#a79f90', '#57524e', '#cbc3b2', P_['gold']; cy = lin('#38d8f0')*.5
    M = Model('herald_certainty', hip=1.26, th=.62, sn=.64, hx=.17, shx=.49, tk=1.3, armK=1.5, hunch=.06, crouch=.12, w=1.2, arm=.98, leg=.13, shield=1, reach=4.); B = M.sculpt(vox=.0165, k=.03, ws=.034, cs=.01); M.B = B; B.col = lin(st); ak = 1.5; M.extra('halo', 'head', (0, .16, -.24)); M.extra('cape', 'chest', (0, .3, -.24)); g_ = '#6f675b'
    # torso: a wedge. Lats like wings, slab pecs, eight abs, a narrow waist
    B.ell('hips', (0, .02, 0), (.2, .14, .16)); B.ell('hips~', (.1, -.03, -.1), (.12, .14, .12), None, .03); B.tube('hips', [(0, .05, 0), (0, .32, .01)], [.165, .172], None, .06, sq=((0, 0, 1), .78)); B.ell('chest', (0, .07, -.02), (.38, .27, .2), None, .08); B.ell('chest~', (.28, -.05, -.05), (.155, .28, .135), None, .045); B.tube('chest', [(-.45, .2, -.03), (0, .3, -.08), (.45, .2, -.03)], [.15, .175, .15], None, .07)
    B.ell('chest~', (.18, .06, .15), (.195, .15, .11), lt, .018, rot=(-.12, .18, -.16)); B.cut('tube', 'chest', [(0, .19, .26), (0, -.04, .275)], .018, g_, .03); B.cut('tube', 'chest~', [(.02, -.08, .26), (.18, -.105, .255), (.35, -.02, .17)], .017, g_, .025)
    for r_ in range(4):
        y = .3-.105*r_; w_ = .078-.004*r_; B.ell('hips~', (.076, y+.05, .15-.008*r_), (w_, .052, .058), lt, .01)
    B.tube('hips~', [(.21, .4, .05), (.19, .22, .07), (.15, .04, .1)], [.075, .066, .05], None, .025); [B.ell('chest~', (.31-.02*i, -.12-.075*i, .1-.012*i), (.06, .032, .055), None, .015, rot=(0, .5, .5)) for i in range(3)]; B.tube('hips~', [(.2, .06, .06), (.06, -.1, .12)], [.03, .022], lt, .02)
    B.tube('chest~', [(.06, .3, -.12), (.24, .3, -.09), (.4, .24, -.04)], [.12, .115, .09], None, .05); B.cut('tube', 'chest', [(0, .3, -.25), (0, -.1, -.24)], .016, g_, .04); B.ell('chest~', (.17, .1, -.19), (.13, .17, .07), None, .025); B.tube('chest', [(0, .24, -.02), (0, .42, .02)], [.165, .135], None, .05); B.tube('chest~', [(.05, .4, .03), (.1, .24, .1)], [.045, .035], None, .03)
    # arms like temple columns
    B.ell('sh*', (.025, -.03, 0), (.17, .18, .17), lt, .025); B.cut('tube', 'sh*', [(.05, -.14, .15), (.13, -.19, .02), (.05, -.15, -.15)], .016, g_, .03); B.tube('sh*', [(0, -.08, 0), (0, -.28*ak, 0)], [.13, .11], None, .03); B.ell('sh*', (.0, -.2*ak, .066), (.108, .14, .1), lt, .018); B.ell('sh*', (.015, -.17*ak, -.07), (.1, .16, .085), None, .022)
    B.ell('el*', (0, -.005, 0), (.092, .085, .092), None, .02); B.tube('el*', [(0, -.02, 0), (.012, -.09*ak, .004), (0, -.225*ak, 0)], [.1, .138, .082], None, .03); B.ell('el*', (.05, -.075*ak, .038), (.078, .12, .078), lt, .02); fist(M, B, st, .105, None)
    # legs: quads, knees, calves
    B.tube('th*', [(0, .02, 0), (.012, -.24, .01), (0, -.62, 0)], [.2, .185, .108], None, .05); B.ell('th*', (.085, -.27, .055), (.1, .27, .105), lt, .022); B.ell('th*', (-.015, -.23, .105), (.082, .27, .078), lt, .02); B.ell('th*', (-.07, -.44, .06), (.072, .125, .078), lt, .018); B.ell('th*', (.0, -.3, -.095), (.125, .27, .105), None, .03); B.ell('kn*', (0, .015, .065), (.07, .08, .06), lt, .018)
    B.tube('kn*', [(0, 0, 0), (0, -.19, -.02), (0, -.53, .0)], [.105, .108, .066], None, .03); B.ell('kn*', (.048, -.18, -.07), (.07, .17, .08), lt, .018); B.ell('kn*', (-.046, -.2, -.065), (.068, .18, .076), lt, .018); B.box('kn*', (0, -.59, .06), (.092, .047, .17), .035, None, .04); [B.ell('kn*', ((i-2)*.037, -.605, .23-.012*abs(i-1.2)), (.022, .027, .035), None, .008) for i in range(5)]
    # the head: small on that neck, a beard of carved curls
    B.ell('head', (0, .11, .0), (.122, .15, .136)); B.box('head', (0, .02, .055), (.09, .07, .077), .035, None, .04)
    B.paint(lambda V, N, C: C*(.94+.1*np.sin(V[:, 0]*19+V[:, 1]*13+3*np.sin(V[:, 2]*11+V[:, 1]*5)))[:, None]); B.paint(lambda V, N, C: mix(C, lin('#8d8a90'), (.5*(np.abs(np.sin(V[:, 0]*7+V[:, 1]*9+2.2*np.sin(V[:, 1]*6+V[:, 2]*5))) < .09))[:, None])); B.paint(lambda V, N, C: C*(1-.22*ss(.35, .0, V[:, 1])[:, None])); B.mesh(3900)
    rng = np.random.RandomState(5)
    for r_, (n, y, L_, w_) in enumerate(((9, -.01, .12, .037), (8, -.045, .16, .041), (6, -.075, .2, .043), (4, -.095, .23, .041))):
        for i in range(n): a = math.pi*(.5+(i/(n-1)-.5)*(1.15-.17*r_)); d = np.array([math.cos(a), 0, math.sin(a)]); p = d*(.115, 0, .127)+(0, y, .032); s_ = 1 if i % 2 else -1; M.hard('head', tube([p, p+d*.035+(s_*.014, -L_*.4, 0), p+d*.02+(-s_*.016, -L_*.75, 0), p+d*.05+(s_*.01, -L_, 0)], [w_, w_*.9, w_*.62, .006], 5, 7), lt if (i+r_) % 2 else st)
    for r_, (n, y, r, el) in enumerate(((11, .09, .135, .15), (11, .155, .14, .5), (9, .215, .117, .95), (6, .262, .07, 1.3))):
        for i in range(n): a = math.pi*(1.5+(i/(n-1)-.5)*(1.35+.2*r_)); d = np.array([math.cos(a), 0, math.sin(a)]); M.hard('head', sph(d*(r, 0, r*1.08)+(0, y, 0), (.047, .042, .047), 6, 4), lt if (i+r_) % 2 else st)
    m = T(0, .105, .095)@R(-.02, 0, 0); smile(M, 'head', m, .131, .158, .075, col='#ddd5c4', rim=gd, glow='#5af0ff', cheeks=False, nose=.02, crack=gd, seg=20)
    # laurel of gold
    for s in (1, -1):
        for i in range(9): a = .2+i*.29; c = np.array([s*math.sin(a)*.152, .222-.011*i, math.cos(a)*.162]); d = np.array([s*math.cos(a), 0, -math.sin(a)]); o = unit(np.array([c[0], 0, c[2]])); [M.hard('head', bevel(prism([(0, 0), (.026, .05), (0, .125), (-.026, .05)], .008), .002), gd, 'metal', m=frame(c, -d*.7+(0, up, 0)+o*.35, o)) for up in (.75, -.45)]
    # what light he has shows where the marble has split: over the heart
    def vein(b_, P, z=1, w=.016, mat='glow', c=cy): M.hard(b_, tube([tuple(front(B, b_, x, y, z, .001)[0]) for x, y in P], [.005]+[w]*(len(P)-2)+[.002], 4), c, mat)
    vein('chest', [(.16, .2), (.13, .13), (.18, .07), (.14, .0), (.2, -.07)], 1, .019); vein('chest', [(.18, .07), (.25, .1), (.31, .06)], 1, .014); vein('chest', [(.13, .13), (.05, .1), (.0, .13), (-.06, .08)], 1, .013); vein('chest', [(.14, .0), (.06, -.04), (.03, -.1)], 1, .012); vein('chest', [(-.2, .26), (-.14, .14), (-.2, .02)], 1, .009, 'metal', gd); vein('chest', [(.14, .2), (.05, .05), (.12, -.12), (.06, -.2)], -1, .018)
    q = on(B, 'chest', .155, .07, 1, .0); M.hard('chest', sph((0, 0, 0), (.035, .045, .02), 9, 5), lin('#a8f4ff')*.7, 'glow', m=q)
    # dressed for a frieze: a belt, a wrap, a cloak off one shoulder, greaves and sandals
    skirt(M, B, 'hips', .0, lambda a: .46+.1*math.cos(a+.6), '#d8d1c1', 22, .2, .03, 3, .06, seed=7, ref=Loose(B, amt=.4, L=.45), wave=.07, r=.5); skirt(M, B, 'hips', .03, .24, '#7a1f2a', 20, .3, .05, 2, .12, seed=9, ref=Loose(B, amt=.6), wave=.05, r=.5); belt(M, B, 'hips', .05, .045, .045, gd, None, 20, r=.5); sun_on(M, B, 'hips', 0, .05, .06, 1.35)
    strap(M, B, 'chest', [(-.33, .3, .5), (-.1, .06, 1), (.2, -.2, .9), (.3, -.32, .2)], .05, '#7a1f2a', .02, 20); strap(M, B, 'chest', [(-.33, .3, .5), (-.1, .06, 1), (.2, -.2, .9), (.3, -.32, .2)], .012, gd, .036, 20, mat='metal'); M.hard('chest', lathe([(.075, -.01), (.08, .012), (.05, .035), (0, .045)], 12), gd, 'metal', m=T(-.35, .37, .1)@R(.9, 0, .4)); cape(M, .92, 1.62, '#7a1f2a', '#4a1018', gd, .05, spread=1.45, wave=.05, bow=.08, seed=4)
    bracers(M, .14, (-.17,), gd, 'metal', .09); cuff(M, B, 'sh*', [-.27*ak, -.245*ak, -.22*ak], gd, 'metal', .012, 11, flare=(.004, .004)); cuff(M, B, 'kn*', [-.5, -.4, -.22, -.05], gd, 'metal', .012, 12, flare=(.006, .012)); [M.hard('kn*', tube([(math.cos(a)*.098, -.565+.03*i, .0+.05*i+math.sin(a)*.1) for a in np.linspace(0, TAU, 11)], .012, 4, cap=(False, False)), P_['leather']) for i in range(2)]
    # the wheel behind his head: a sun of blades
    M.hard('halo', tube([(math.cos(a)*.44, math.sin(a)*.44, 0) for a in np.linspace(0, TAU, 27)], .024, 5, cap=(False, False)), gd, 'metal'); M.hard('halo', tube([(math.cos(a)*.33, math.sin(a)*.33, 0) for a in np.linspace(0, TAU, 23)], .011, 4, cap=(False, False)), cy, 'glow')
    for i in range(18): a = TAU*i/18; L_ = .46 if i % 3 == 0 else .24; M.hard('halo', bevel(prism([(-.036, 0), (.036, 0), (.028, L_*.7), (0, L_), (-.028, L_*.7)], .02), .006), gd if i % 3 else '#d4d9e2', 'metal', m=R(0, 0, a)@T(0, .45, 0))
    # a round bronze shield as wide as a cart wheel
    m = T(.15, -.25, .05)@R(0, math.pi/2*.6, 0)@R(math.pi/2, 0, 0); r = .52; M.hard('elL', lathe([(r, -.05), (r*1.03, -.02), (r, .012), (r*.9, .02)], 26), gd, 'metal', m=m); M.hard('elL', lathe([(r*.91, .012), (r*.7, .055), (r*.4, .085), (0, .095)], 24), '#7a1f2a', m=m); M.hard('elL', lathe([(0, -.03), (r*.96, -.045)], 20), '#5a3a22', m=m)
    [M.hard('elL', ([(math.cos(a-.09)*r*.62, .072, math.sin(a-.09)*r*.62), (math.cos(a)*r*.88, .028, math.sin(a)*r*.88), (math.cos(a+.09)*r*.62, .072, math.sin(a+.09)*r*.62)], [(0, 1, 2)]), gd, 'metal', m=m) for a in np.linspace(0, TAU, 16, endpoint=False)]; smile(M, 'elL', m@R(-math.pi/2, 0, 0)@T(0, .0, .085), .26, .29, .05, col='#c9c1b0', rim=gd, cheeks=False, nose=.01, crack=True, seg=20); return M

@monster
def tyrant():
    """the Grand Plague Tyrant: a rotting giant in a king's robes. Half the smile has come off, and the plague is looking out"""
    cr, dk, er, gd, fl, pl = '#7a1a24', '#3a0d16', '#ece4d4', P_['gold'], '#6d7a5a', '#3dffb0'
    M = Model('tyrant', hip=.98, th=.46, sn=.52, hx=.15, shx=.35, tk=1.18, armK=1.34, hunch=.3, crouch=.3, w=1.14, arm=.94, leg=.14, robe=1, reach=3.2); B = M.sculpt(vox=.0155, k=.06, ws=.045); M.B = B; B.col = lin(fl); ak = 1.34; M.extra('cape', 'chest', (0, .16, -.2)); M.extra('jaw', 'head', (0, -.0, .04)); [M.extra('h'+s, 'chest', (g*.2, .06, -.2)) for s, g in (('L', 1), ('R', -1))]; [M.extra('i'+s, 'h'+s, (g*.4, .42, -.04)) for s, g in (('L', 1), ('R', -1))]
    B.ell('hips', (0, .02, 0), (.19, .15, .16)); B.ell('hips', (0, .22, .03), (.21, .22, .19), None, .08); B.ell('chest', (0, .0, .0), (.26, .2, .19), None, .08); B.tube('chest', [(-.3, .09, -.02), (0, .2, -.07), (.3, .09, -.02)], [.13, .15, .13], None, .08); B.tube('chest', [(0, .14, 0), (0, .34, .06)], [.12, .1]); B.cut('ell', 'chest', (0, -.06, .19), (.1, .12, .1), '#16100f', .03)
    B.ell('head', (0, .1, .01), (.15, .165, .16)); B.ell('head~', (.075, .05, .09), (.06, .055, .06), None, .03); B.cut('ell', 'head', (.066, .12, .165), (.05, .042, .04), '#16100f', .02); B.ell('jaw', (0, -.05, .05), (.115, .05, .105), None, .02)
    B.tube('sh*', [(0, 0, 0), (0, -.14*ak, .02), (0, -.28*ak, 0)], [.12, .095, .068]); B.tube('el*', [(0, 0, 0), (0, -.1*ak, 0), (0, -.22*ak, 0)], [.068, .08, .056]); fist(M, B, '#4e5a42', .085, '#d2a03c'); B.tube('kn*', [(0, .1, 0), (0, -.44, 0)], [.1, .07]); foot(M, B, '#4e5a42', .075, .19, gd, 3)
    [(B.tube('h*', [(0, 0, 0), (.22, .24, -.05), (.4, .42, -.04)], [.07, .05, .044], None, .06), B.tube('i*', [(0, 0, 0), (.22, .04, .1), (.42, -.06, .3)], [.044, .046, .036], None, .03))]; B.paint(lambda V, N, C: mix(C, lin('#8a5a6a'), (.5*(np.sin(V[:, 0]*19+1)*np.sin(V[:, 1]*21)*np.sin(V[:, 2]*17+2) > .25))[:, None]));
    # the second pair of hands, open and grasping
    for i in range(3): a = (i-1)*.5; p = np.array([.42, -.06, .3]); d = unit(np.array([.35*math.cos(a), math.sin(a)*.9-.1, .8])); B.tube('i*', [p, p+d*.09, p+d*.17+(-.03, -.03, .0)], [.03, .024, .018], None, .02); M.hard('i*', spike(p+d*.16+(-.03, -.03, 0), p+d*.3+(-.09, -.07, .0), .018, 5, (.02, .02, 0), 3), gd, 'metal')
    B.mesh(2300)
    # the plague in his chest
    M.hard('chest', sph((0, -.06, .125), (.085, .1, .075), 11, 8), '#1fe08c', 'glow'); M.hard('chest', sph((0, -.06, .17), (.042, .05, .045), 8, 6), '#c8ffe2', 'glow'); [M.hard('chest', tube([(math.cos(a)*.125, -.06+math.sin(a)*.145, .165), (math.cos(a)*.085, -.06+math.sin(a)*.1, .225), (math.cos(a)*.022, -.06+math.sin(a)*.026, .225)], [.024, .018, .003], 5, 5), '#2c1c1e') for a in np.linspace(.3, TAU+.3, 8)[:-1]]
    # what is left of the smile
    smile(M, 'head', T(-.0, .09, .112), .155, .185, .085, rim=None, cheeks=False, tear=True, crack=pl, seg=18, nose=.012); hole = [(.03, .13), (.075, .165), (.12, .15), (.135, .1), (.1, .06), (.05, .075)]
    M.hard('head', ([(x, y+.0, .205-.45*x*x) for x, y in hole], [tuple(range(6))[::-1]]), '#120b0c'); M.hard('head', sph((.082, .112, .196), .03, 9, 6), pl, 'glow'); M.hard('head', sph((.086, .112, .222), .012, 6, 4), '#08150f'); [M.hard('head', tube([(x, y, .208-.45*x*x), (x*1.02+.006, y+.012, .222-.45*x*x)], [.012, .004], 4), P_['porc']) for x, y in hole]
    [M.hard('jaw', spike((s*(.022+.024*i), -.035, .135-.022*i), (s*(.024+.025*i), .03+(.035 if i == 1 else 0), .145-.022*i), .015, 4, n=1), P_['tooth']) for s in (1, -1) for i in range(3)]
    for i, a in enumerate((-2.2, -1.75, -1.3, -.9, -2.6)): M.hard('jaw', tube([(math.cos(a)*.06, -.09, .06+math.sin(a)*-.05), (math.cos(a)*.08, -.2, .1), (math.cos(a)*.06, -.3-.03*(i % 2), .07)], [.022, .018, .004], 5, 5), '#4e5a42')
    # a crown far too big, plague-lights in it
    q = T(0, .235, -.015)@R(-.12, 0, .07); M.hard('head', thick(lathe([(.165, .0), (.178, .02), (.17, .05), (.182, .11)], 18), .014), gd, 'metal', m=q); [M.hard('head', tube([(math.cos(a)*.178, .1, math.sin(a)*.178), (math.cos(a)*.2, .2, math.sin(a)*.2), (math.cos(a)*.17, .3+.1*(i % 2), math.sin(a)*.17)], [.034, .024, .002], 4, 4, sq=.5, up=(math.sin(a), 0, -math.cos(a))), gd, 'metal', m=q) for i, a in enumerate(np.linspace(0, TAU, 11)[:-1])]; [M.hard('head', sph((math.cos(a)*.182, .035, math.sin(a)*.182), (.022, .022, .022), 6, 4), pl if i % 2 else '#ff3a4a', 'glow', m=q) for i, a in enumerate(np.linspace(.3, TAU+.3, 9)[:-1])]
    # robes: open at the chest, ermine at the shoulder
    Rb = M.sculpt(vox=.0165, k=.07, ws=.055); Rb.col = lin(cr); Rb.ell('hips', (0, .18, .02), (.25, .28, .235)); Rb.ell('chest', (0, 0, 0), (.29, .22, .22)); Rb.tube('chest', [(-.3, .09, -.02), (0, .18, -.07), (.3, .09, -.02)], [.15, .17, .15]); Rb.tube('sh*', [(0, 0, 0), (0, -.15*ak, .01), (0, -.29*ak, 0)], [.145, .12, .115]); Rb.tube('el*', [(0, .03, 0), (0, -.08*ak, -.03), (0, -.15*ak, -.08)], [.105, .125, .165]); Rb.cut('ell', 'el*', (0, -.23*ak, -.06), (.12, .12, .15), dk, .01); Rb.cut('ell', 'chest', (0, -.02, .24), (.15, .24, .19), dk, .02); Rb.cut('ell', 'chest', (0, .36, .06), (.16, .19, .18), dk, .02); Rb.mesh(1100)
    AB = Both(B, Rb); skirt(M, AB, 'hips', .02, .86, cr, 22, .34, .016, 5, .1, seed=5, ref=Loose(B, amt=.55), r=.5); skirt(M, AB, 'hips', .02, .82, dk, 16, .27, .004, 3, .1, seed=6, ref=Loose(B, amt=.55), r=.5); panel(M, AB, 'hips', -.11, .11, .04, -.8, er, 1, .03, 3, 6, .06, 1.3, gd, hang=-.02, flap=.34, tw=.012, ref=Loose(B, amt=.65)); belt(M, AB, 'hips', .06, .024, .05, dk, gd, 20)
    [smile_flat(M, 'hips', T(0, y, z)@R(-.33, 0, 0), .07, gd, 'metal') for y, z in ((-.24, .395), (-.46, .47), (-.67, .54))]
    E = M.sculpt(vox=.0165, k=.05, ws=.05); E.col = lin(er); [E.ell('chest', (math.cos(a)*(.33+.03*max(0, math.sin(a))), .15+.05*abs(math.cos(a))-.2*max(0, math.sin(a)), math.sin(a)*.27-.03), (.115, .1, .115)) for a in np.linspace(-math.pi*.5-2.45, -math.pi*.5+2.45, 17)]; E.mesh(620); [M.hard('chest', spike((math.cos(a)*(.43+.03*max(0, math.sin(a))), .16+.04*(i % 2)-.2*max(0, math.sin(a)), math.sin(a)*.37-.03), (math.cos(a)*(.46+.03*max(0, math.sin(a))), .08+.04*(i % 2)-.2*max(0, math.sin(a)), math.sin(a)*.4-.03), .017, 4, n=1), '#1a1518') for i, a in enumerate(np.linspace(-math.pi*.5-2.35, -math.pi*.5+2.35, 15))]
    for i in range(9): a = (i-4)*.33; L_ = .52-.05*abs(i-4); M.hard('chest', tube([(math.sin(a)*.18, .16, -.17), (math.sin(a)*(.2+L_*.5), .2+math.cos(a)*L_*.6, -.25), (math.sin(a)*(.2+L_), .2+math.cos(a)*L_*1.15, -.22)], [.03, .024, .002], 4, 4), gd, 'metal')
    cape(M, .72, 1.3, cr, dk, gd, .1, spread=1.6, bow=.08, nx=8)
    # a scepter with the smile on top
    y = -.26*ak; M.hard('elR', tube([(0, y, -.7), (0, y, .88)], [.024, .028], 7, 3), '#2a1a1c'); [M.hard('elR', lathe([(.034, -.02), (.044, 0), (.034, .02)], 8), gd, 'metal', m=T(0, y, z)@R(math.pi/2, 0, 0)) for z in (-.5, -.15, .2, .55, .8)]; m = T(0, y, 1.0)@R(0, math.pi/2, 0)@R(0, 0, math.pi/2); smile(M, 'elR', T(.03, y, 1.02)@R(0, math.pi/2, 0)@R(0, 0, -math.pi/2), .13, .16, .05, col=gd, seg=14); smile(M, 'elR', T(-.03, y, 1.02)@R(0, -math.pi/2, 0)@R(0, 0, math.pi/2), .13, .16, .05, col=gd, seg=14)
    [M.hard('elR', spike((0, y+math.sin(a)*.14, 1.02+math.cos(a)*.17), (0, y+math.sin(a)*.24, 1.02+math.cos(a)*.3), .024, 4, n=1), gd, 'metal') for a in np.linspace(-2.2, 2.2, 8)]; return M
