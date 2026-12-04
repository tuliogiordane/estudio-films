"""As Mãos (luvas lilás) + instrumentos. blender -b -P hands.py"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
D = math.radians

R = Rig('AsMaos')
glove = M('#8e9be8', 0.28, sss=0.1)
cuffm = M('#7d8ad6', 0.3)
steel = M('#b8bcc2', 0.28, metal=1.0)
dsteel = M('#6f747b', 0.35, metal=1.0)
blue = M('#3a6fd8', 0.4)

FING = [(-0.033, 0.095), (-0.011, 0.105), (0.011, 0.1), (0.033, 0.082)]
spec = []
for s, X in (('L', -0.16), ('R', 0.16)):
    spec += [(f'forearm.{s}', (X, 0, 0), (X, 0, 0.25), None),
             (f'palm.{s}', (X, 0, 0.25), (X, 0, 0.34), f'forearm.{s}')]
    for i, (dx, ln) in enumerate(FING):
        spec += [(f'f{i}a.{s}', (X + dx, 0, 0.34), (X + dx, 0, 0.34 + ln * 0.52), f'palm.{s}'),
                 (f'f{i}b.{s}', (X + dx, 0, 0.34 + ln * 0.52), (X + dx, 0, 0.34 + ln), f'f{i}a.{s}')]
    t = 1 if s == 'L' else -1
    spec += [(f'thumb_a.{s}', (X + t * 0.04, -0.01, 0.28), (X + t * 0.075, -0.015, 0.32), f'palm.{s}'),
             (f'thumb_b.{s}', (X + t * 0.075, -0.015, 0.32), (X + t * 0.09, -0.015, 0.365), f'thumb_a.{s}')]
R.bones(spec)

for s, X in (('L', -0.16), ('R', 0.16)):
    t = 1 if s == 'L' else -1
    R.limb(f'forearm.{s}', (X, 0, 0.0), (X, 0, 0.25), 0.05, 0.036, glove, f'forearm.{s}')
    R.cyl(f'cuff.{s}', (X, 0, 0.19), 0.047, 0.05, cuffm, f'forearm.{s}')
    R.ell(f'wrist.{s}', (X, 0, 0.25), (0.037, 0.03, 0.03), glove, f'forearm.{s}', seg=14)
    R.box(f'palm.{s}', (X, 0, 0.30), (0.092, 0.042, 0.1), glove, f'palm.{s}', bevel=0.3)
    for i, (dx, ln) in enumerate(FING):
        base = 0.34
        R.limb(f'f{i}a.{s}', (X + dx, 0, base), (X + dx, 0, base + ln * 0.52), 0.0105, 0.0095, glove, f'f{i}a.{s}', grow=1.0)
        R.limb(f'f{i}b.{s}', (X + dx, 0, base + ln * 0.52), (X + dx, 0, base + ln), 0.0095, 0.0085, glove, f'f{i}b.{s}')
        R.ell(f'k{i}.{s}', (X + dx, 0, base + ln * 0.52), (0.0098,) * 3, glove, f'f{i}a.{s}', seg=8)
    R.limb(f'thumb_a.{s}', (X + t * 0.04, -0.01, 0.28), (X + t * 0.075, -0.015, 0.32), 0.0125, 0.011, glove, f'thumb_a.{s}')
    R.limb(f'thumb_b.{s}', (X + t * 0.075, -0.015, 0.32), (X + t * 0.09, -0.015, 0.365), 0.011, 0.0095, glove, f'thumb_b.{s}')


def prop(name, mat, *a, **k):
    return a[0](name, *a[1:], mat, None, **k)

# ---------- instrumentos (em pé, ao lado das luvas) ----------
def grasper(x):
    R.cyl('grasper_shaft', (x, 0, 0.36), 0.0045, 0.5, steel, None, seg=12)
    for sgn in (-1, 1):
        R.box(f'grasper_jaw{sgn}', (x + sgn * 0.004, 0, 0.625), (0.004, 0.006, 0.035), steel, None, rot=(0, sgn * D(-9), 0), bevel=0.3, sub=0)
    R.cyl('grasper_hub', (x, 0, 0.1), 0.012, 0.05, dsteel, None, seg=12)
    R.box('grasper_grip', (x, 0.0, 0.03), (0.016, 0.03, 0.09), dsteel, None, rot=(D(-18), 0, 0), bevel=0.4, sub=0)
    R.torus('grasper_ring', (x, 0.02, -0.04), 0.022, 0.004, steel, None, rot=(D(90), 0, 0))

def clipper(x):
    R.cyl('clip_shaft', (x, 0, 0.36), 0.0055, 0.5, steel, None, seg=12)
    R.box('clip_tip', (x, 0, 0.62), (0.008, 0.012, 0.03), dsteel, None, bevel=0.3, sub=0)
    R.cyl('clip_body', (x, 0, 0.1), 0.014, 0.06, dsteel, None, seg=12)
    R.box('clip_trigger', (x, 0.0, 0.03), (0.02, 0.034, 0.09), blue, None, rot=(D(-18), 0, 0), bevel=0.4, sub=0)

def trocar(x):
    R.cyl('trocar_tube', (x, 0, 0.28), 0.0095, 0.3, M('#c9d8e6', 0.1, alpha=0.5), None, seg=16)
    R.ell('trocar_tip', (x, 0, 0.43), (0.0095, 0.0095, 0.02), steel, None, seg=10)
    R.cyl('trocar_cap', (x, 0, 0.1), 0.03, 0.04, M('#f2f2ee', 0.4), None, seg=20)
    R.cyl('trocar_port', (x + 0.025, 0, 0.17), 0.007, 0.03, M('#c9d8e6', 0.1, alpha=0.7), None, rot=(0, D(90), 0), seg=10)

def camera(x):
    R.cyl('cam_shaft', (x, 0, 0.35), 0.0075, 0.5, steel, None, seg=14)
    R.cyl('cam_lens', (x, 0, 0.605), 0.0095, 0.012, M('#0a0f16', 0.1), None, seg=14)
    R.torus('cam_ring', (x, 0, 0.61), 0.0085, 0.0025, M('#ffffff', 0.2, emit='#ffffff'), None)
    R.cyl('cam_head', (x, 0, 0.1), 0.02, 0.06, dsteel, None, seg=16)
    R.tube('cam_cable', [(x, 0.0, 0.07), (x, 0.04, 0.0), (x + 0.03, 0.1, -0.08)], 0.006, M('#1c1c1f', 0.6), None)

grasper(0.34); clipper(0.46); trocar(0.58); camera(0.7)
R.save('maos.blend')

cam = setup_scene((1500, 900))
paths = render_views([('front', 0), ('threequarter', -30)], 'maos', cam, (0.27, 0, 0.3), 2.6)
stitch(paths, os.path.join(OUT, 'maos_ficha.png'))
print('OK maos')
