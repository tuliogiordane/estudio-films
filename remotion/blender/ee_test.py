"""Teste do visema ee no rosto v3: monta o personagem (sem salvar) e renderiza o rosto com várias misturas de formas.
Rodar: blender -b -P ee_test.py -- <chave> <rótulo>   (EE_W / EE_CURVE / EE_OPEN por variável de ambiente)
Saída: out/ee_<rótulo>.png (tira com: neutro, ee 1, ee .8 + openSmall .2, smile, open .5)"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector
key, lab = sys.argv[sys.argv.index('--') + 1:][:2]
R, P, hc = humans_v2.build(dict(humans_v2.CHARS[key]))
cam = setup_scene((520, 520))
cam.data.lens = 85
sc = bpy.context.scene
tgt = Vector((0, 0, hc.z - P['hr'] * 0.35))
loc = (0, -0.75, tgt.z + 0.02)
cam.location = loc
cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
MIX = [('neutro', {}), ('ee1', {'ee': 1}), ('ee8_oS2', {'ee': 0.8, 'openSmall': 0.2}), ('A_fala', {'open': 0.75, 'smile': 0.25}),
       ('L_fala', {'openSmall': 0.45, 'smile': 0.25}), ('open5', {'open': 0.5})]
# no Remotion o traço escuro do sorriso ('mouth') some com a boca aberta; aqui também, para ver igual
HIDE_LINE = {'ee1', 'ee8_oS2', 'A_fala', 'L_fala', 'open5'}
paths = []
for n, w in MIX:
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = w.get(k.name, 0.0)
    if bpy.data.objects.get('mouth'):
        bpy.data.objects['mouth'].hide_render = n in HIDE_LINE
    sc.render.filepath = os.path.join(OUT, f'ee_{lab}_{n}.png')
    bpy.ops.render.render(write_still=True)
    paths.append(sc.render.filepath)
stitch(paths, os.path.join(OUT, f'ee_{lab}.png'))
print('OK')
