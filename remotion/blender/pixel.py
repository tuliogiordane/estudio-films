"""Pixel (cachorro). blender -b -P pixel.py"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from face import face_morphs
D = math.radians

R = Rig('Pixel')
fur, dark, cream = M('#c9843a', 0.9, sss=0.1), M('#8a4f24', 0.9), M('#f0c58f', 0.9)
blk = M('#101010', 0.15)
mint = M('#5fe3b5', 0.5)

spec = [('body', (0, 0.25, 0.34), (0, -0.1, 0.36), None),
        ('chest', (0, -0.1, 0.36), (0, -0.2, 0.4), 'body'),
        ('neck', (0, -0.2, 0.4), (0, -0.3, 0.48), 'chest'),
        ('head', (0, -0.3, 0.48), (0, -0.52, 0.5), 'neck'),
        ('tail1', (0, 0.27, 0.4), (0, 0.34, 0.5), 'body'),
        ('tail2', (0, 0.34, 0.5), (0, 0.38, 0.6), 'tail1'),
        ('tail3', (0, 0.38, 0.6), (0, 0.4, 0.7), 'tail2')]
for s, x in (('L', 1), ('R', -1)):
    spec += [(f'ear.{s}', (x * 0.12, -0.35, 0.58), (x * 0.17, -0.34, 0.45), 'head'),
             (f'foreleg.{s}', (x * 0.085, -0.16, 0.32), (x * 0.085, -0.16, 0.05), 'chest'),
             (f'hindleg.{s}', (x * 0.095, 0.2, 0.32), (x * 0.095, 0.2, 0.05), 'body')]
R.bones(spec)

R.ell('body', (0, 0.06, 0.34), (0.15, 0.3, 0.16), fur, 'body')
R.ell('chest', (0, -0.14, 0.355), (0.155, 0.16, 0.175), fur, 'chest')
R.ell('belly', (0, 0.0, 0.27), (0.1, 0.22, 0.07), cream, 'body')
R.box('head', (0, -0.37, 0.5), (0.25, 0.25, 0.23), fur, 'head', bevel=0.35)
R.box('snout', (0, -0.5, 0.465), (0.14, 0.14, 0.1), cream, 'head', bevel=0.4)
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
R.torus('collar', (0, -0.255, 0.425), 0.1, 0.017, mint, 'neck', rot=(D(-28), 0, 0), scale=(1, 1, 1))
R.box('tag', (0, -0.345, 0.37), (0.03, 0.01, 0.03), M('#e9e2d0', 0.3, metal=0.8), 'neck', bevel=0.3, sub=0)
for i, (c, r) in enumerate([((0, 0.3, 0.45), 0.04), ((0, 0.355, 0.54), 0.037), ((0, 0.385, 0.64), 0.034)]):
    R.ell(f'tail{i+1}', c, (r, r, r * 2.1), fur, f'tail{i+1}', rot=(D(-18), 0, 0), seg=12)
R.save('pixel.blend')

cam = setup_scene((1000, 900))
paths = render_views([('front', 0), ('side', 90), ('back', 180), ('threequarter', -35)], 'pixel', cam, (0, 0, 0.33), 2.6)
stitch(paths, os.path.join(OUT, 'pixel_ficha.png'))
print('OK pixel')
