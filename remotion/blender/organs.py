"""Órgãos principais COM RIG, na posição do torso do Nico (quadril z=0.92, ombros z=1.40).
Cada órgão tem um osso; tubos (intestinos, vias biliares, aorta, pâncreas, ureteres, trompas) têm cadeias que dobram.
Objetos com prefixo Hid_ ficam ocultos por padrão no Remotion (pedras, lente opaca, apêndice inflamado).
blender -b -P organs.py"""
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from face import skin_chain
from mathutils import Vector as V
D = math.radians

# ---------------- ossos ----------------
SPEC = []
HEAD = {}
def bone(name, head, parent='Organs_Root', tail=None):
    t = tail if tail else (head[0], head[1], head[2] + 0.02)
    SPEC.append((name, head, t, parent))
    HEAD[name] = head
    return name

def chain(name, pts, n, parent='Organs_Root'):
    idx = [round(i * (len(pts) - 1) / n) for i in range(n + 1)]
    names, heads = [], []
    for k in range(n):
        h, t = pts[idx[k]], pts[idx[k + 1]]
        nm = f'{name}_{k}'
        SPEC.append((nm, h, t, parent if k == 0 else f'{name}_{k-1}'))
        names.append(nm)
        heads.append(h)
    return names, heads

bone('Organs_Root', (0, 0, 1.1), None, (0, 0, 1.12))
for n, h, p in [('Lung_R', (-0.07, 0.01, 1.27), None), ('Lung_L', (0.075, 0.01, 1.265), None), ('Heart', (0.028, -0.02, 1.215), None),
                ('Trachea', (0, -0.01, 1.35), None), ('Liver', (-0.055, -0.012, 1.1), None), ('Stomach', (0.06, -0.04, 1.075), None),
                ('Spleen', (0.125, 0.035, 1.12), None), ('Kidney_R', (-0.07, 0.075, 1.04), None), ('Kidney_L', (0.07, 0.075, 1.05), None),
                ('Bladder', (0, -0.02, 0.945), None), ('Uterus', (0, 0.012, 0.965), None), ('Body', (0, 0, 1.1), None), ('Eye', (0.45, 0, 1.25), None)]:
    bone(n, h)
bone('Liver_LeftLobe', (0.035, -0.015, 1.115), 'Liver')
bone('Gallbladder', (-0.072, -0.052, 1.058), 'Liver')
bone('Stomach_Antrum', (0.012, -0.04, 1.03), 'Stomach')
bone('Ovary_L', (0.06, 0.0, 0.975), 'Uterus')
bone('Ovary_R', (-0.06, 0.0, 0.975), 'Uterus')
bone('Cecum', (-0.1, -0.03, 0.955))
bone('Eye_Iris', (0.45, -0.06, 1.25), 'Eye')
bone('Eye_Pupil', (0.45, -0.066, 1.25), 'Eye_Iris')
bone('Eye_Lens', (0.45, -0.04, 1.25), 'Eye')

random.seed(5)
SI_PTS = []
for i in range(18):
    row, col = divmod(i, 6)
    x = -0.06 + col * 0.024 if row % 2 == 0 else 0.06 - col * 0.024
    SI_PTS.append((x, -0.03 + random.uniform(-0.008, 0.008), 1.0 - row * 0.016 + (0.006 if col % 2 else -0.006)))
LI_PTS = [(-0.1, -0.03, 0.965), (-0.108, -0.03, 1.03), (-0.1, -0.035, 1.075), (-0.04, -0.045, 1.085), (0.04, -0.045, 1.075),
          (0.105, -0.035, 1.07), (0.112, -0.03, 1.0), (0.09, -0.025, 0.955), (0.045, -0.02, 0.94), (0.015, -0.015, 0.94)]
AORTA = [(0.02, -0.015, 1.25), (0.012, -0.01, 1.32), (0.04, 0.0, 1.31), (0.05, 0.02, 1.22)]
BILE = [(-0.045, -0.04, 1.082), (-0.04, -0.035, 1.05), (-0.032, -0.03, 1.025)]
CYSTIC = [(-0.068, -0.05, 1.082), (-0.055, -0.045, 1.09), (-0.045, -0.04, 1.082)]
PANC = [(-0.035, 0.03, 1.03), (0.0, 0.035, 1.05), (0.09, 0.045, 1.09)]
UR_R = [(-0.07, 0.07, 1.0), (-0.04, 0.03, 0.96), (-0.012, -0.012, 0.95)]
UR_L = [(0.07, 0.07, 1.01), (0.04, 0.03, 0.96), (0.012, -0.012, 0.95)]
APP = [(-0.104, -0.04, 0.945), (-0.118, -0.05, 0.92), (-0.108, -0.055, 0.905)]
FT_L = [(0.01, 0.01, 0.99), (0.04, 0.005, 1.0), (0.058, 0.0, 0.982)]
FT_R = [(-0.01, 0.01, 0.99), (-0.04, 0.005, 1.0), (-0.058, 0.0, 0.982)]
CH = {}
CH['Aorta'] = chain('Aorta', AORTA, 3, 'Heart')
CH['SmallIntestine'] = chain('SI', SI_PTS, 7)
CH['LargeIntestine'] = chain('LI', LI_PTS, 7)
CH['CommonBileDuct'] = chain('Bile', BILE, 2, 'Gallbladder')
CH['CysticDuct'] = chain('Cystic', CYSTIC, 2, 'Gallbladder')
CH['Pancreas'] = chain('Panc', PANC, 3)
CH['Ureter_R'] = chain('UrR', UR_R, 2, 'Kidney_R')
CH['Ureter_L'] = chain('UrL', UR_L, 2, 'Kidney_L')
CH['Appendix'] = chain('App', APP, 2, 'Cecum')
CH['FallopianTube_L'] = chain('FtL', FT_L, 2, 'Uterus')
CH['FallopianTube_R'] = chain('FtR', FT_R, 2, 'Uterus')

R = Rig('Organs')
R.bones(SPEC)

def g(hexc, rough=0.35, alpha=1.0):
    return M(hexc, rough, sss=0.25, alpha=alpha)

def O(name, c, r, hexc, bone, rot=None, rough=0.35, alpha=1.0, seg=24):
    return R.ell('Org_' + name if not name.startswith('Hid_') else name, c, r, g(hexc, rough, alpha), bone, rot=rot, seg=seg)

def T(name, pts, r, hexc, rough=0.35, hidden=False):
    o = R.tube(('Hid_Org_' if hidden else 'Org_') + name, pts, r, g(hexc, rough), None)
    names, heads = CH[name]
    skin_chain(R, o, names, heads)
    return o

# pulmões, coração, vasos
O('Lung_R', (-0.07, 0.01, 1.27), (0.058, 0.05, 0.105), '#e8a0a6', 'Lung_R', rough=0.5)
O('Lung_L', (0.075, 0.01, 1.265), (0.05, 0.05, 0.1), '#e8a0a6', 'Lung_L', rough=0.5)
O('Heart', (0.028, -0.02, 1.215), (0.038, 0.034, 0.05), '#b8332f', 'Heart', rot=(0, D(25), D(-10)))
T('Aorta', AORTA, 0.008, '#c9453c')
R.tube('Org_Trachea', [(0, -0.01, 1.38), (0, -0.005, 1.31)], 0.01, g('#e6d7c4'), 'Trachea')
# fígado, vesícula, vias biliares
O('Liver', (-0.055, -0.012, 1.1), (0.1, 0.058, 0.05), '#8a2e2a', 'Liver', rot=(0, D(-8), D(8)))
O('Liver_LeftLobe', (0.035, -0.015, 1.115), (0.055, 0.045, 0.036), '#8a2e2a', 'Liver_LeftLobe', rot=(0, D(6), D(-6)))
O('Gallbladder', (-0.072, -0.052, 1.058), (0.014, 0.014, 0.03), '#6f9a2f', 'Gallbladder', rot=(D(10), 0, D(20)), rough=0.2, alpha=0.7)
for i, (dx, dy, dz) in enumerate([(0.002, 0.0, -0.01), (-0.003, 0.003, 0.0), (0.003, -0.003, 0.009), (0.0, 0.004, -0.018)]):
    O(f'Hid_Org_GallStone{i}', (-0.072 + dx, -0.052 + dy, 1.058 + dz), (0.0042, 0.0042, 0.0042), '#c8a34a', 'Gallbladder', rough=0.5, seg=10)
T('CysticDuct', CYSTIC, 0.0035, '#a7c44a')
T('CommonBileDuct', BILE, 0.0045, '#a7c44a')
R.tube('Org_CysticArtery', [(-0.058, -0.045, 1.06), (-0.05, -0.04, 1.075)], 0.0022, g('#c9453c'), 'Gallbladder')
# estômago, baço, pâncreas
O('Stomach', (0.06, -0.04, 1.075), (0.045, 0.034, 0.058), '#d9857a', 'Stomach', rot=(0, D(20), D(25)))
O('Stomach_Antrum', (0.012, -0.04, 1.03), (0.032, 0.024, 0.026), '#d9857a', 'Stomach_Antrum', rot=(0, 0, D(20)))
O('Spleen', (0.125, 0.035, 1.12), (0.018, 0.026, 0.045), '#7a2f45', 'Spleen', rot=(D(5), 0, D(-10)))
T('Pancreas', PANC, 0.011, '#e6c27a')
# rins, ureteres, bexiga
O('Kidney_R', (-0.07, 0.075, 1.04), (0.02, 0.016, 0.038), '#9b3f3a', 'Kidney_R', rot=(0, D(-8), 0))
O('Kidney_L', (0.07, 0.075, 1.05), (0.02, 0.016, 0.038), '#9b3f3a', 'Kidney_L', rot=(0, D(8), 0))
O('Hid_Org_KidneyStone', (-0.076, 0.062, 1.03), (0.006, 0.006, 0.006), '#d9b45a', 'Kidney_R', rough=0.5, seg=10)
O('Bladder', (0, -0.02, 0.945), (0.028, 0.026, 0.026), '#e6b0a0', 'Bladder', rough=0.25)
T('Ureter_R', UR_R, 0.0025, '#e6c27a')
T('Ureter_L', UR_L, 0.0025, '#e6c27a')
# intestinos
T('SmallIntestine', SI_PTS, 0.0105, '#e8a39a', rough=0.3)
T('LargeIntestine', LI_PTS, 0.0135, '#d9806f')
O('Cecum', (-0.1, -0.03, 0.955), (0.02, 0.018, 0.02), '#d9806f', 'Cecum')
T('Appendix', APP, 0.0048, '#e0b0a0')
inf = R.tube('Hid_Org_AppendixInflamed', APP, 0.0085, g('#c4403a', 0.25), None)
skin_chain(R, inf, *CH['Appendix'])
# útero
O('Uterus', (0, 0.012, 0.965), (0.026, 0.02, 0.034), '#d4817f', 'Uterus', rot=(D(-15), 0, 0))
O('Ovary_L', (0.06, 0.0, 0.975), (0.011, 0.009, 0.009), '#e0a38d', 'Ovary_L', seg=12)
O('Ovary_R', (-0.06, 0.0, 0.975), (0.011, 0.009, 0.009), '#e0a38d', 'Ovary_R', seg=12)
T('FallopianTube_L', FT_L, 0.0028, '#e6a39d')
T('FallopianTube_R', FT_R, 0.0028, '#e6a39d')
# casca translúcida do corpo
R.ell('BodyGhost_Chest', (0, 0.0, 1.22), (0.19, 0.105, 0.22), M('#e2ad83', 0.4, alpha=0.12), 'Body', seg=32)
R.ell('BodyGhost_Abdomen', (0, 0.0, 1.0), (0.15, 0.1, 0.17), M('#e2ad83', 0.4, alpha=0.12), 'Body', seg=32)
# olho (ao lado do corpo, para catarata/miopia)
ex = 0.45
O('Eye_Sclera', (ex, 0, 1.25), (0.06, 0.06, 0.06), '#f3efe6', 'Eye', rough=0.25, seg=32)
O('Eye_Cornea', (ex, -0.045, 1.25), (0.036, 0.03, 0.036), '#d8f0f4', 'Eye', rough=0.05, alpha=0.4)
O('Eye_Iris', (ex, -0.06, 1.25), (0.024, 0.006, 0.024), '#3a7fa0', 'Eye_Iris', rough=0.3)
O('Eye_Pupil', (ex, -0.066, 1.25), (0.01, 0.004, 0.01), '#050505', 'Eye_Pupil', rough=0.1, seg=16)
O('Eye_Lens', (ex, -0.04, 1.25), (0.02, 0.008, 0.02), '#f6e6a8', 'Eye_Lens', rough=0.1, alpha=0.6, seg=20)
O('Hid_Org_Eye_LensCloudy', (ex, -0.043, 1.25), (0.021, 0.0085, 0.021), '#e9e6dc', 'Eye_Lens', rough=0.6, alpha=0.92, seg=20)
R.save('organs.blend')

# ---------------- render ----------------
cam = setup_scene((1200, 1100))
bpy.data.objects['ContactShadow'].hide_render = True
bpy.data.objects['Floor'].location.z = 0.6
for o in bpy.data.objects:
    if o.name.startswith('Hid_'):
        o.hide_render = True
paths = render_views([('front', 0), ('threequarter', -35)], 'organs', cam, (0, 0, 1.16), 1.25)
for o in bpy.data.objects:
    if o.name.startswith('BodyGhost'):
        o.hide_render = True
paths += render_views([('clear', 0)], 'organs', cam, (0, 0, 1.16), 1.25)
# pose de teste: coração batendo, fígado levantado (vesícula acompanha), intestino delgado dobrado
arm = R.arm
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='POSE')
pb = arm.pose.bones
pb['Heart'].scale = (1.25, 1.25, 1.25)
pb['Liver'].location = (0.0, 0.0, 0.03)
pb['Liver'].rotation_mode = 'XYZ'
pb['Liver'].rotation_euler = (0, D(-15), 0)
for k in (2, 3, 4):
    pb[f'SI_{k}'].rotation_mode = 'XYZ'
    pb[f'SI_{k}'].rotation_euler = (D(25), 0, D(20))
pb['Lung_R'].scale = (1.12, 1.12, 1.12)
bpy.ops.object.mode_set(mode='OBJECT')
paths2 = render_views([('pose', 0)], 'organs', cam, (0, 0, 1.16), 1.25)
stitch(paths + paths2, os.path.join(OUT, 'organs_ficha.png'))
print('OK organs')
