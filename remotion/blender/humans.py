"""Humanos do elenco: Nico, Lupa, Pipo, Vó Nena, Zeca. Rodar: blender -b -P humans.py -- [nome ...]"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from face import face_morphs
from mathutils import Vector

D = math.radians

BASE = dict(H=0.92, knee=0.50, ankle=0.09, sz=1.40, neck=0.07, hr=0.15, sw=0.21, hw=0.095,
            ua=0.30, fa=0.27, lr=0.055, tr=0.11, skin='#e2ad83', hair='#3a2a1f',
            shirt='#d9cdb4', pants='#3b4560', shoe='#3b4560', sole='#efe9dc',
            thigh_cloth=1.0, shin_cloth=1.0, sleeve=0.45, eye='#2a1b14', mouth='#7a2f2f',
            brow=0.0, smile=0.018, hair_style='short')


def build(P):
    P = {**BASE, **P}
    R = Rig(P['name'])
    H, sz, nk, hr, sw, hw = P['H'], P['sz'], P['neck'], P['hr'], P['sw'], P['hw']
    ua, fa, lr, tr = P['ua'], P['fa'], P['lr'], P['tr']
    ank, knee = P['ankle'], P['knee']
    hc = Vector((0, 0, sz + nk + hr))
    skin = M(P['skin'], 0.5, sss=0.15)
    shirt = M(P['shirt'], 0.8)
    pants = M(P['pants'], 0.8)
    shoe = M(P['shoe'], 0.6)
    sole = M(P['sole'], 0.5)
    hairm = M(P['hair'], 0.6)

    # ---------- ossos ----------
    spec = [('hips', (0, 0, H), (0, 0, H + 0.1), None),
            ('spine', (0, 0, H + 0.1), (0, 0, sz), 'hips'),
            ('neck', (0, 0, sz), (0, 0, sz + nk), 'spine'),
            ('head', (0, 0, sz + nk), (0, 0, sz + nk + 2 * hr), 'neck')]
    for s, x in (('L', 1), ('R', -1)):
        sh = (x * sw, 0, sz - 0.03)
        el = (x * (sw + 0.01), 0, sz - 0.03 - ua)
        wr = (x * (sw + 0.02), 0, sz - 0.03 - ua - fa)
        spec += [(f'clavicle.{s}', (x * 0.03, 0, sz - 0.02), sh, 'spine'),
                 (f'upperarm.{s}', sh, el, f'clavicle.{s}'),
                 (f'forearm.{s}', el, wr, f'upperarm.{s}'),
                 (f'hand.{s}', wr, (wr[0], wr[1], wr[2] - 0.1), f'forearm.{s}'),
                 (f'thigh.{s}', (x * hw, 0, H), (x * hw, 0, knee), 'hips'),
                 (f'shin.{s}', (x * hw, 0, knee), (x * hw, 0, ank), f'thigh.{s}'),
                 (f'foot.{s}', (x * hw, 0, ank), (x * hw, -0.14, ank - 0.03), f'shin.{s}')]
    R.bones(spec)

    # ---------- tronco ----------
    ch = (sz - H) * 0.5
    R.ell('chest', (0, 0, sz - ch * 0.62), (sw * 0.93, tr, ch * 0.62 + 0.04), shirt, 'spine')
    R.ell('abdomen', (0, 0, H + ch * 0.55), (sw * 0.72, tr * 0.9, ch * 0.62), shirt, 'spine')
    R.ell('pelvis', (0, 0, H + 0.0), (hw * 1.75, tr * 0.98, 0.115), pants, 'hips')
    R.cyl('neck', (0, 0, sz + nk / 2 + 0.01), hr * 0.38, nk + 0.06, skin, 'neck')

    # ---------- cabeça ----------
    R.box('head', tuple(hc), (hr * 2, hr * 1.9, hr * 2.05), skin, 'head', bevel=0.34, sub=1)
    er = hr * 0.21
    eyes, pupils, glints, brows = {}, {}, {}, {}
    for s, x in (('L', 1), ('R', -1)):
        ex, ey, ez = x * hr * 0.4, -hr * 0.86, hc.z + hr * 0.08
        eyes[s] = R.ell(f'eye.{s}', (ex, ey, ez), (er, er * 0.55, er * 1.12), M('#ffffff', 0.2), 'head')
        pupils[s] = R.ell(f'pupil.{s}', (ex, ey - er * 0.42, ez), (er * 0.6, er * 0.3, er * 0.68), M(P['eye'], 0.15), 'head')
        glints[s] = R.ell(f'glint.{s}', (ex + x * er * 0.1, ey - er * 0.7, ez + er * 0.25), (er * 0.16, er * 0.1, er * 0.16), M('#ffffff', 0.1), 'head')
        brows[s] = R.ell(f'brow.{s}', (ex, ey - 0.004, ez + er * 1.75), (er * 1.15, er * 0.28, er * 0.25), hairm, 'head',
                         rot=(0, x * D(-P['brow']), 0))
        R.ell(f'ear.{s}', (x * hr * 1.0, 0, hc.z - hr * 0.02), (hr * 0.1, hr * 0.2, hr * 0.28), skin, 'head')
    R.ell('nose', (0, -hr * 0.97, hc.z - hr * 0.2), (hr * 0.11, hr * 0.13, hr * 0.12), skin, 'head')
    mcz = hc.z - hr * 0.48
    mouth = R.smile('mouth', (0, -hr * 0.955, mcz), hr * 0.3, P['smile'], 0.0045, M(P['mouth'], 0.4), 'head')
    face_morphs(R, eyes, pupils, glints, brows, mouth, (0, -hr * 0.955, mcz), hr * 0.3, P['smile'], hr * 0.2, hr * 0.17, er)

    # ---------- braços ----------
    for s, x in (('L', 1), ('R', -1)):
        sh = (x * sw, 0, sz - 0.03)
        el = (x * (sw + 0.01), 0, sz - 0.03 - ua)
        wr = (x * (sw + 0.02), 0, sz - 0.03 - ua - fa)
        R.limb(f'upperarm.{s}', sh, el, lr * 1.0, lr * 0.88, skin, f'upperarm.{s}', 0.0, 1.0)
        R.limb(f'sleeve.{s}', sh, el, lr * 1.0, lr * 0.88, shirt, f'upperarm.{s}', 0.0, P['sleeve'], grow=1.12)
        R.ell(f'shoulder.{s}', sh, (lr * 1.05, lr * 1.05, lr * 1.05), shirt, f'clavicle.{s}')
        R.limb(f'forearm.{s}', el, wr, lr * 0.85, lr * 0.68, skin, f'forearm.{s}')
        R.ell(f'elbow.{s}', el, (lr * 0.86,) * 3, skin, f'upperarm.{s}', seg=12)
        R.ell(f'wrist.{s}', wr, (lr * 0.66,) * 3, skin, f'forearm.{s}', seg=12)
        if P.get('long_sleeve'):
            R.limb(f'cuff.{s}', el, wr, lr * 0.85, lr * 0.7, shirt, f'forearm.{s}', 0.0, 0.95, grow=1.1)
        hp = (wr[0], wr[1] - 0.005, wr[2] - 0.065)
        R.ell(f'hand.{s}', hp, (0.036, 0.024, 0.068), skin, f'hand.{s}')
        R.ell(f'thumb.{s}', (hp[0] - x * 0.03, hp[1] - 0.018, hp[2] + 0.02), (0.014, 0.014, 0.034), skin, f'hand.{s}',
              rot=(0, x * D(15), 0))

    # ---------- pernas ----------
    for s, x in (('L', 1), ('R', -1)):
        hp_ = (x * hw, 0, H)
        kn = (x * hw, 0, knee)
        an = (x * hw, 0, ank)
        R.limb(f'thigh.{s}', hp_, kn, lr * 1.35, lr * 1.0, skin, f'thigh.{s}')
        R.limb(f'shin.{s}', kn, an, lr * 1.0, lr * 0.72, skin, f'shin.{s}')
        if P['thigh_cloth'] > 0:
            R.limb(f'pant_thigh.{s}', hp_, kn, lr * 1.35, lr * 1.0, pants, f'thigh.{s}', 0.0, P['thigh_cloth'], grow=1.1)
        if P['shin_cloth'] > 0:
            R.limb(f'pant_shin.{s}', kn, an, lr * 1.0, lr * 0.72, pants, f'shin.{s}', 0.0, P['shin_cloth'], grow=1.12)
        if P.get('sock'):
            R.limb(f'sock.{s}', kn, an, lr * 1.0, lr * 0.72, M('#f5f5f0', 0.8), f'shin.{s}', 0.78, 1.0, grow=1.1)
        fl = P.get('foot', 1.0)
        R.ell(f'knee.{s}', kn, (lr * 1.02,) * 3, pants if P['shin_cloth'] > 0 and P['thigh_cloth'] > 0.9 else skin, f'thigh.{s}', seg=12)
        R.ell(f'ankle.{s}', an, (lr * 0.72,) * 3, skin, f'shin.{s}', seg=12)
        R.ell(f'shoe.{s}', (x * hw, -0.05 * fl, 0.058 * fl + 0.012), (0.058 * fl, 0.125 * fl, 0.05 * fl), shoe, f'foot.{s}')
        R.box(f'sole.{s}', (x * hw, -0.05 * fl, 0.022), (0.118 * fl, 0.262 * fl, 0.042), sole, f'foot.{s}', bevel=0.45, sub=1)

    # ---------- cabelo ----------
    hs = P['hair_style']
    if hs in ('short', 'tuft'):
        R.ell('hair_cap', (0, hr * 0.06, hc.z + hr * 0.6), (hr * 1.07, hr * 1.06, hr * 0.62), hairm, 'head')
        R.ell('hair_fringe', (hr * 0.15, -hr * 0.62, hc.z + hr * 0.92), (hr * 0.8, hr * 0.42, hr * 0.3), hairm, 'head', rot=(0, D(-8), D(10)))
        R.ell('hair_back', (0, hr * 0.5, hc.z + hr * 0.1), (hr * 1.02, hr * 0.6, hr * 0.8), hairm, 'head')
    if hs == 'curly':
        n = 0
        for row, (zz, rr) in enumerate([(0.02, 0.27), (0.36, 0.25)]):
            for k in range(9):
                t = math.radians(-100 + k * 25)
                R.ell(f'curl{n}', (math.sin(t) * hr * 1.0, math.cos(t) * hr * 0.92 + hr * 0.05, hc.z + hr * zz),
                      (hr * rr,) * 3, hairm, 'head', seg=10)
                n += 1
    if hs == 'bun':
        R.ell('hair_cap', (0, hr * 0.1, hc.z + hr * 0.55), (hr * 1.08, hr * 1.06, hr * 0.7), hairm, 'head')
        R.ell('hair_back', (0, hr * 0.5, hc.z + hr * 0.1), (hr * 1.04, hr * 0.6, hr * 0.8), hairm, 'head')
        R.ell('hair_wave', (hr * 0.1, -hr * 0.7, hc.z + hr * 0.85), (hr * 0.9, hr * 0.38, hr * 0.28), hairm, 'head', rot=(0, D(-6), D(6)))
        R.ell('bun', (0, hr * 0.85, hc.z + hr * 1.2), (hr * 0.42, hr * 0.42, hr * 0.42), hairm, 'head')

    # ---------- específicos ----------
    P['extra'](R, P, hc, skin, hairm, shirt, pants)

    # ---------- rig utilitário: controles de pose ----------
    return R, P, hc


# ============ personagens ============
def nico_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw = P['H'], P['sz'], P['tr'], P['sw']
    mint = M('#5fe3b5', 0.55)
    R.box('backpack', (0, tr + 0.095, (H + sz) / 2 + 0.07), (0.27, 0.15, 0.36), mint, 'spine', bevel=0.3)
    R.box('backpack_pocket', (0, tr + 0.185, (H + sz) / 2 - 0.02), (0.2, 0.03, 0.15), M('#47c79b', 0.55), 'spine', bevel=0.3)
    for s, x in (('L', 1), ('R', -1)):
        R.box(f'strap.{s}', (x * 0.085, -tr * 0.9, sz - 0.17), (0.04, 0.02, 0.38), mint, 'spine', bevel=0.3, sub=0)
        R.box(f'strap_top.{s}', (x * 0.09, 0.0, sz + 0.005), (0.04, 0.2, 0.025), mint, 'spine', bevel=0.3, sub=0)
        R.box(f'buckle.{s}', (x * 0.085, -tr * 0.95, sz - 0.2), (0.03, 0.012, 0.03), M('#1d2b2e', 0.4), 'spine', bevel=0.2, sub=0)
    R.box('collar', (0, -0.05, sz + 0.02), (0.2, 0.12, 0.03), shirt, 'spine', bevel=0.4)


def lupa_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr, nk = P['H'], P['sz'], P['tr'], P['sw'], P['hr'], P['neck']
    mint = M('#5fe3b5', 0.5)
    coat = M('#ebe8e1', 0.85)
    R.ell('coat_skirt', (0, 0, H - 0.07), (P['hw'] * 1.9, tr * 1.2, 0.2), coat, 'hips')
    R.ell('coat_body', (0, 0.0, (H + sz) / 2 + 0.03), (sw * 1.0, tr * 1.1, (sz - H) / 2 + 0.07), coat, 'spine')
    R.box('coat_pocket', (sw * 0.45, -tr * 1.08, H + 0.08), (0.09, 0.015, 0.09), M('#d9d5cc', 0.85), 'hips', bevel=0.3, sub=0)
    R.ell('under', (0, -tr * 0.9, sz - 0.1), (0.07, 0.04, 0.12), M('#55575e', 0.8), 'spine')
    for i, (z, r) in enumerate([(sz + 0.0, 0.1), (sz + 0.03, 0.095), (sz + 0.06, 0.088)]):
        R.torus(f'scarf{i}', (0, 0, z), r, 0.032, mint, 'neck', scale=(1, 0.95, 1))
    # óculos
    er = hr * 0.21
    for s, x in (('L', 1), ('R', -1)):
        R.torus(f'glasses.{s}', (x * hr * 0.4, -hr * 1.0, hc.z + hr * 0.08), er * 1.7, 0.0075, mint, 'head', rot=(D(90), 0, 0))
    R.cyl('glasses_bridge', (0, -hr * 1.0, hc.z + hr * 0.1), 0.0065, hr * 0.2, mint, 'head', rot=(0, D(90), 0), seg=8)
    # cabelo ondulado + mola menta
    for i, (x, y, z, r) in enumerate([(-0.9, 0.2, 0.9, 0.42), (0.9, 0.2, 0.9, 0.42), (-1.0, 0.1, 0.35, 0.4), (1.0, 0.1, 0.35, 0.4),
                                      (0, 0.7, 0.7, 0.5), (-0.55, -0.1, 1.15, 0.38), (0.55, -0.1, 1.15, 0.38), (0, 0.3, 1.2, 0.45)]):
        R.ell(f'wave{i}', (x * hr, y * hr, hc.z + z * hr), (hr * r,) * 3, hairm, 'head', seg=12)
    pts = []
    for k in range(12):
        a = k * 0.9
        pts.append((math.cos(a) * 0.03, math.sin(a) * 0.03, hc.z + hr * 1.35 + k * 0.012))
    R.tube('tuft', pts, 0.009, mint, 'head', res=6)
    # lupa na mão direita (R = -x)
    wr = (-(P['sw'] + 0.02), 0, sz - 0.03 - P['ua'] - P['fa'])
    R.cyl('lupa_handle', (wr[0] - 0.02, -0.04, wr[2] - 0.03), 0.014, 0.16, M('#1f2a2b', 0.5), 'hand.R', rot=(D(8), 0, D(-10)), seg=12)
    gc = (wr[0] - 0.07, -0.08, wr[2] + 0.17)
    R.box('lupa_glass', gc, (0.2, 0.012, 0.2), M('#bfe9ee', 0.05, alpha=0.35), 'hand.R', bevel=0.15, sub=0)
    for i, (dx, dz, sx, sz_) in enumerate([(0, 0.105, 0.23, 0.02), (0, -0.105, 0.23, 0.02), (0.105, 0, 0.02, 0.2), (-0.105, 0, 0.02, 0.2)]):
        R.box(f'lupa_frame{i}', (gc[0] + dx, gc[1], gc[2] + dz), (sx, 0.03, sz_), mint, 'hand.R', bevel=0.4, sub=0)


def pipo_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    ov = M('#e8782a', 0.85)
    R.box('bib', (0, -tr * 0.95, (H + sz) / 2 + 0.02), (0.15, 0.02, 0.17), ov, 'spine', bevel=0.3, sub=0)
    R.box('bib_pocket', (0, -tr * 1.05, (H + sz) / 2 + 0.0), (0.07, 0.012, 0.06), M('#cf6a22', 0.85), 'spine', bevel=0.3, sub=0)
    for s, x in (('L', 1), ('R', -1)):
        R.box(f'ov_strap.{s}', (x * 0.055, -tr * 0.5, sz - 0.04), (0.025, 0.14, 0.02), ov, 'spine', bevel=0.3, sub=0)
        R.ell(f'ov_button.{s}', (x * 0.055, -tr * 0.97, (H + sz) / 2 + 0.1), (0.012, 0.008, 0.012), M('#cfcfcf', 0.3, metal=1), 'spine', seg=8)
    R.ell('pipo_hair', (0, hr * 0.0, hc.z + hr * 0.7), (hr * 1.12, hr * 1.08, hr * 0.55), hairm, 'head')
    for i, (x, z) in enumerate([(-0.7, 1.05), (-0.25, 1.2), (0.3, 1.18), (0.75, 1.0), (0.0, 0.95)]):
        R.ell(f'tuft{i}', (x * hr, -hr * 0.45, hc.z + z * hr), (hr * 0.3, hr * 0.3, hr * 0.26), hairm, 'head', seg=10)
    wr = (sw + 0.02, 0, sz - 0.03 - P['ua'] - P['fa'])
    R.ell('balloon', (wr[0] + 0.2, -0.02, wr[2] + 0.55), (0.12, 0.12, 0.145), M('#5fe3b5', 0.15, alpha=0.9), 'hand.L')
    R.ell('balloon_knot', (wr[0] + 0.2, -0.02, wr[2] + 0.405), (0.013, 0.013, 0.015), M('#47c79b', 0.3), 'hand.L', seg=8)
    R.tube('balloon_string', [(wr[0], -0.005, wr[2] - 0.05), (wr[0] + 0.08, -0.02, wr[2] + 0.15), (wr[0] + 0.2, -0.02, wr[2] + 0.4)], 0.0022, M('#5fe3b5', 0.4), 'hand.L')


def nena_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    red, gold, teal = M('#c9453c', 0.9), M('#f2a93b', 0.9), M('#2f8f8a', 0.9)
    R.ell('shawl', (0, 0, sz - 0.08), (sw * 1.18, tr * 1.3, 0.13), red, 'spine')
    R.torus('shawl_collar', (0, 0, sz + 0.0), 0.12, 0.04, gold, 'neck', scale=(1, 0.95, 1))
    R.box('shawl_band', (0, -tr * 1.2, sz - 0.16), (sw * 1.5, 0.02, 0.04), gold, 'spine', bevel=0.4, sub=0)
    R.box('shawl_band2', (0, -tr * 1.2, sz - 0.11), (sw * 1.0, 0.02, 0.03), teal, 'spine', bevel=0.4, sub=0)
    cols = [gold, red, teal, M('#e56f9b', 0.9)]
    n = 18
    for i in range(n):
        t = i / (n - 1)
        x = (t - 0.5) * sw * 2.1
        yb = -tr * 1.15 * math.sqrt(max(0.0, 1 - (x / (sw * 1.18)) ** 2)) - 0.01
        R.cyl(f'fringe{i}', (x, yb, sz - 0.2), 0.006, 0.06, cols[i % 4], 'spine', seg=6)
    # óculos
    er = hr * 0.21
    gl = M('#d9b04a', 0.3, metal=1)
    for s, x in (('L', 1), ('R', -1)):
        R.torus(f'glasses.{s}', (x * hr * 0.4, -hr * 1.0, hc.z + hr * 0.02), er * 1.55, 0.006, gl, 'head', rot=(D(90), 0, 0))
    R.cyl('glasses_bridge', (0, -hr * 1.0, hc.z + hr * 0.04), 0.005, hr * 0.2, gl, 'head', rot=(0, D(90), 0), seg=8)
    for s, x in (('L', 1), ('R', -1)):
        R.ell(f'earring.{s}', (x * hr * 1.05, 0, hc.z - hr * 0.32), (0.014, 0.014, 0.014), M('#f4efe4', 0.2), 'head', seg=8)
    wr = (-(sw + 0.02), 0, sz - 0.03 - P['ua'] - P['fa'])
    R.box('book', (wr[0] + 0.02, -0.07, wr[2] + 0.02), (0.15, 0.04, 0.21), M('#7a2430', 0.7), 'hand.R', rot=(0, 0, D(-8)), bevel=0.15, sub=0)
    R.box('book_pages', (wr[0] + 0.045, -0.07, wr[2] + 0.02), (0.11, 0.036, 0.19), M('#f1e6c8', 0.9), 'hand.R', rot=(0, 0, D(-8)), bevel=0.1, sub=0)


def zeca_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    y = M('#f3c623', 0.7)
    dy = M('#d9a812', 0.7)
    rim = hc.z + hr * 0.6
    R.dome('cap_crown', (0, hr * 0.04, rim), (hr * 1.13, hr * 1.13, hr * 0.8), y, 'head', thick=hr * 0.07)
    R.ell('cap_button', (0, hr * 0.04, rim + hr * 0.8), (hr * 0.11, hr * 0.11, hr * 0.07), dy, 'head', seg=12)
    # aba atras (boné virado) + sombra por baixo
    R.ell('cap_brim', (0, hr * 1.22, rim - hr * 0.02), (hr * 0.88, hr * 0.78, hr * 0.055), y, 'head', rot=(D(-10), 0, 0))
    R.ell('cap_brim_under', (0, hr * 1.22, rim - hr * 0.07), (hr * 0.84, hr * 0.74, hr * 0.03), dy, 'head', rot=(D(-10), 0, 0))
    # tira de ajuste na frente, com furos
    R.box('cap_strap', (0, -hr * 1.13, rim + hr * 0.08), (hr * 0.78, hr * 0.045, hr * 0.15), dy, 'head', bevel=0.3, sub=0)
    for i in range(5):
        R.ell(f'cap_hole{i}', ((i - 2) * hr * 0.14, -hr * 1.16, rim + hr * 0.08), (hr * 0.025, hr * 0.012, hr * 0.025), M('#3a2d05', 0.8), 'head', seg=8)
    # ilhoses
    for s_, x_ in (('L', 1), ('R', -1)):
        R.ell(f'cap_eyelet.{s_}', (x_ * hr * 0.55, -hr * 0.95, rim + hr * 0.45), (hr * 0.03, hr * 0.03, hr * 0.03), dy, 'head', seg=8)
    wr = (-(sw + 0.02), 0, sz - 0.03 - P['ua'] - P['fa'])
    bx, by, bz = wr[0] - 0.02, -0.02, wr[2] - 0.04
    R.box('board', (bx, by, bz), (0.2, 0.025, 0.78), M('#2d2d33', 0.8), 'hand.R', bevel=0.45, sub=0)
    R.box('board_edge', (bx, by + 0.014, bz), (0.205, 0.008, 0.785), M('#d8b98a', 0.7), 'hand.R', bevel=0.45, sub=0)
    for i, (dx, dz) in enumerate([(-0.085, 0.27), (0.085, 0.27), (-0.085, -0.27), (0.085, -0.27)]):
        R.cyl(f'wheel{i}', (bx + dx, by + 0.045, bz + dz), 0.03, 0.025, y, 'hand.R', rot=(0, D(90), 0), seg=16)
    for i, dz in enumerate([0.27, -0.27]):
        R.cyl(f'truck{i}', (bx, by + 0.035, bz + dz), 0.01, 0.17, M('#b8bcc2', 0.3, metal=1), 'hand.R', rot=(0, D(90), 0), seg=8)


CHARS = {
    'nico': dict(name='Nico', extra=nico_extra, shirt='#d9cdb4', pants='#3b4560', shoe='#3b4560', sole='#efe9dc',
                 hair_style='short', sleeve=0.5, smile=0.02),
    'lupa': dict(name='Lupa', extra=lupa_extra, H=0.88, knee=0.48, sz=1.34, hr=0.135, sw=0.18, hw=0.092, lr=0.05, ua=0.28, fa=0.25, tr=0.1,
                 skin='#c98a63', hair='#2b2d42', shirt='#ebe8e1', pants='#34363d', shoe='#1f2024', sole='#15161a',
                 hair_style='tuft', sleeve=0.0, long_sleeve=True, smile=0.017),
    'pipo': dict(name='Pipo', extra=pipo_extra, H=0.50, knee=0.27, ankle=0.06, sz=0.80, neck=0.04, hr=0.155, sw=0.12, hw=0.062,
                 ua=0.17, fa=0.15, lr=0.036, tr=0.09, skin='#c58a5f', hair='#3a2a22', shirt='#f4b98a', pants='#e8782a',
                 shoe='#f0e6d2', sole='#e8782a', thigh_cloth=0.8, shin_cloth=0.0, sleeve=0.4, hair_style='none', smile=0.024, foot=0.8),
    'nena': dict(name='VoNena', extra=nena_extra, H=0.82, knee=0.45, sz=1.25, hr=0.13, sw=0.19, hw=0.108, lr=0.06, ua=0.27, fa=0.24, tr=0.14,
                 skin='#e4b48a', hair='#e9e9ee', shirt='#efe6d2', pants='#5a4034', shoe='#5a3b2a', sole='#3a2519',
                 hair_style='bun', sleeve=0.0, long_sleeve=True, smile=0.018, mouth='#a1473f'),
    'zeca': dict(name='Zeca', extra=zeca_extra, H=1.06, knee=0.57, ankle=0.1, sz=1.56, hr=0.13, sw=0.19, hw=0.082, lr=0.042, ua=0.36, fa=0.33, tr=0.09,
                 skin='#b77649', hair='#20150f', shirt='#f3c623', pants='#e7b422', shoe='#e8e8e2', sole='#3a3a3e',
                 hair_style='curly', thigh_cloth=0.62, shin_cloth=0.0, sleeve=0.4, smile=0.02, brow=10, sock=True),
}


def finish(key):
    R, P, hc = _last
    cam = setup_scene((900, 1200))
    tz = (P['sz'] + P['nk'] if 'nk' in P else P['sz'] + P['neck'] + P['hr'] * 2) / 2 + 0.03
    dist = 3.6 * (tz / 0.9) ** 0.7 + 0.8
    views = [('front', 0), ('side', 90), ('back', 180), ('threequarter', -38)]
    return cam, tz, dist, views


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    keys = argv or list(CHARS)
    for key in keys:
        C = dict(CHARS[key])
        if C['hair_style'] == 'none':
            C['hair_style'] = 'short'
            C['hair_style'] = 'none'
        R, P, hc = build(C)
        cam = setup_scene((800, 1100))
        top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
        tz = top / 2
        dist = top * 2.3
        R.save(f'{key}.blend')
        paths = render_views([('front', 0), ('side', 90), ('back', 180), ('threequarter', -35)], key, cam, (0, 0, tz), dist)
        stitch(paths, os.path.join(OUT, f'{key}_ficha.png'))
        # pose de teste (prova do rig): braço direito levantado
        arm = R.arm
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='POSE')
        pb = arm.pose.bones
        pb['upperarm.R'].rotation_mode = 'XYZ'
        pb['upperarm.R'].rotation_euler = (0, 0, D(-130))
        pb['forearm.R'].rotation_mode = 'XYZ'
        pb['forearm.R'].rotation_euler = (D(-40), 0, 0)
        pb['head'].rotation_mode = 'XYZ'
        pb['head'].rotation_euler = (0, 0, D(15))
        bpy.ops.object.mode_set(mode='OBJECT')
        render_views([('pose', -25)], key, cam, (0, 0, tz), dist)
        if key == 'zeca':
            render_views([('head_front', 0), ('head_q', -40), ('head_side', 90), ('head_back', 180)], 'zeca', cam, (0, 0, hc.z), 1.1)
        print('OK', key)
