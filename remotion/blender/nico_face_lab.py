"""Laboratório do rosto v3 do Nico: constrói o Nico com face='v3' e renderiza close-ups com várias expressões.
Rodar: blender -b -P blender/nico_face_lab.py -> out/nico_v3.blend, out/nico_face_v3_*.png
(não mexe no nico_v2.blend nem no GLB aprovados; backup em my-film/_backup_pre_face_v3/)
"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector

R, P, hc = humans_v2.build(dict(humans_v2.CHARS['nico']))
R.save('nico_v3.blend')
cam = setup_scene((600, 600))
cam.data.lens = 85
sc = bpy.context.scene

def set_morph(w):
    w = dict(w)
    if w.get('smile', 0) > 0:
        w.setdefault('cheeks', w['smile'])
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' else None
        if not sk:
            continue
        for k in sk.key_blocks:
            if k.name != 'Basis':
                k.value = w.get(k.name, 0.0)

EXPR = [
    ('neutral', {}),
    ('happy', {'smile': 1, 'browUp': 0.25, 'squint': 0.3}),
    ('laugh', {'smile': 0.8, 'open': 0.9, 'squint': 0.7, 'browUp': 0.35}),
    ('surprised', {'open': 0.9, 'browUp': 1, 'wide': 1}),
    ('worried', {'browSad': 1, 'frown': 0.6}),
    ('angry', {'browAngry': 1, 'frown': 0.8}),
    ('wink', {'blinkL': 1, 'smile': 1}),
    ('fala_oh', {'oh': 1, 'browUp': 0.2}),
]

def shot(name, az, dist, w, res=600):
    a = math.radians(az)
    tgt = Vector((0, 0, hc.z))
    loc = (math.sin(a) * dist, -math.cos(a) * dist, hc.z + 0.02)
    cam.location = loc
    cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    set_morph(w)
    sc.render.resolution_x = sc.render.resolution_y = res
    p = os.path.join(OUT, f'nico_face_v3_{name}.png')
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    return p

big = shot('neutro', 0, 1.0, {}, 900)
shot('tres_quartos', -35, 1.0, {'smile': 1}, 900)
shot('lado', 90, 1.0, {}, 900)
shot('costas', 180, 1.0, {}, 900)
shot('tres_quartos_dir', 35, 1.0, {'smile': 1}, 900)
paths = [shot(f'e_{n}', 0, 1.0, w, 450) for n, w in EXPR]
stitch(paths[:4], os.path.join(OUT, 'nico_face_v3_ficha_a.png'))
stitch(paths[4:], os.path.join(OUT, 'nico_face_v3_ficha_b.png'))
print('OK')
