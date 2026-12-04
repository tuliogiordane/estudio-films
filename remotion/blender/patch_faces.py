"""Aplica as expressões em humans.py e pixel.py (rodar uma vez com python normal)."""
import re
s = open('humans.py', encoding='utf8').read()
if 'face_morphs' not in s:
    a = s.index("    er = hr * 0.21\n    for s, x in (('L', 1), ('R', -1)):\n        ex, ey, ez")
    b = s.index("    # ---------- braços ----------")
    new = '''    er = hr * 0.21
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

'''
    s = s[:a] + new + s[b:]
    s = s.replace("from lib import *\n", "from lib import *\nfrom face import face_morphs\n", 1)
    open('humans.py', 'w', encoding='utf8').write(s)

p = open('pixel.py', encoding='utf8').read()
if 'face_morphs' not in p:
    a = p.index("R.box('snout'")
    b = p.index("R.torus('collar'")
    newp = '''R.box('snout', (0, -0.5, 0.465), (0.14, 0.14, 0.1), cream, 'head', bevel=0.4)
R.ell('nose', (0, -0.575, 0.485), (0.03, 0.022, 0.022), blk, 'head', seg=12)
mouth = R.smile('mouth', (0, -0.565, 0.44), 0.03, 0.012, 0.003, blk, 'head')
eyes, glints, brows = {}, {}, {}
for s, x in (('L', 1), ('R', -1)):
    eyes[s] = R.ell(f'eye.{s}', (x * 0.06, -0.495, 0.545), (0.022, 0.012, 0.026), blk, 'head', seg=12)
    glints[s] = R.ell(f'glint.{s}', (x * 0.066, -0.505, 0.555), (0.007, 0.004, 0.007), M('#ffffff', 0.1), 'head', seg=8)
    brows[s] = R.ell(f'brow.{s}', (x * 0.06, -0.495, 0.585), (0.025, 0.008, 0.007), dark, 'head', rot=(0, x * D(-12), 0), seg=8)
    R.ell(f'ear.{s}', (x * 0.15, -0.35, 0.51), (0.035, 0.07, 0.1), dark, f'ear.{s}', rot=(0, x * D(-10), 0))
    R.limb(f'foreleg.{s}', (x * 0.085, -0.16, 0.32), (x * 0.085, -0.16, 0.05), 0.05, 0.036, fur, f'foreleg.{s}')
    R.limb(f'hindleg.{s}', (x * 0.095, 0.2, 0.32), (x * 0.095, 0.2, 0.05), 0.075, 0.04, fur, f'hindleg.{s}')
    R.ell(f'paw_f.{s}', (x * 0.085, -0.18, 0.025), (0.042, 0.066, 0.03), cream, f'foreleg.{s}')
    R.ell(f'paw_h.{s}', (x * 0.095, 0.18, 0.025), (0.045, 0.07, 0.03), cream, f'hindleg.{s}')
face_morphs(R, eyes, {}, glints, brows, mouth, (0, -0.565, 0.44), 0.03, 0.012, 0.028, 0.02, 0.022)
'''
    p = p[:a] + newp + p[b:]
    p = p.replace("from lib import *\n", "from lib import *\nfrom face import face_morphs\n", 1)
    open('pixel.py', 'w', encoding='utf8').write(p)
print('patched')
