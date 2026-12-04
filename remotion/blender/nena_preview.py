"""Pré-visualização da Vó Nena ATUAL (sem alterar nena_v2.blend/GLB aprovados): out/nena_atual.blend + prévias."""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['nena']))
R.save('nena_atual.blend')
cam = setup_scene((800, 1100))
top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
paths = render_views([('frente', 0), ('lado', 90), ('costas', 180), ('tq', -35)], 'nena_atual', cam, (0, 0, top / 2), top * 2.3)
stitch(paths, os.path.join(OUT, 'nena_atual_ficha.png'))
import math
from mathutils import Vector
cam.data.lens = 85
tgt = Vector((0, 0, hc.z))
for n, az in (('rosto', 0), ('rosto_tq', -35)):
    pass
for n, az in (('rosto', 0), ('rosto_tq', -35)):
    a = math.radians(az); loc = (math.sin(a) * 1.0, -math.cos(a) * 1.0, hc.z + 0.02)
    cam.location = loc; cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 800
    bpy.context.scene.render.filepath = os.path.join(OUT, f'nena_atual_{n}.png'); bpy.ops.render.render(write_still=True)
print('OK')

# close-up das mãos
hx = P['sw'] + 0.02 + P.get('arm_out', 0.0)
hz = P['sz'] - 0.03 - P['ua'] - P['fa'] - 0.06
tgt = Vector((hx * 0.5, 0, hz))
cam.data.lens = 70
for o_ in bpy.data.objects:
    if o_.name.startswith(('pants', 'shirt', 'poncho', 'cuff', 'trouser', 'waist', 'hair')) or o_.name in ('Floor',):
        o_.hide_render = True
for n, az in (('maos', 75), ('maos_tq', -75), ('maos_frente', 0)):
    a = math.radians(az); loc = (tgt.x + math.sin(a) * 0.9, tgt.y - math.cos(a) * 0.9, hz + 0.05)
    cam.location = loc; cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 800
    bpy.context.scene.render.filepath = os.path.join(OUT, f'nena_atual_{n}.png'); bpy.ops.render.render(write_still=True)
