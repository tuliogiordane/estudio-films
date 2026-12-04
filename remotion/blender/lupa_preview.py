"""Pré-visualização da Lupa nova (ficha Films/Lupa-model-sheet.png): out/lupa_novo.blend + prévias.
O lupa_v2.blend / GLB aprovados NÃO são tocados (a entrada 'lupa' de CHARS continua igual; esta usa 'lupa3')."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['lupa3']))
R.save('lupa_novo.blend')
cam = setup_scene((800, 1100))
top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
paths = render_views([('frente', 0), ('lado', 90), ('costas', 180), ('tq', -35)], 'lupa_novo', cam, (0, 0, top / 2), top * 2.3)
stitch(paths, os.path.join(OUT, 'lupa_novo_ficha.png'))
sc = bpy.context.scene
cam.data.lens = 85


def shot(n, tgt, az, dist, el=0.02, res=800):
    a = math.radians(az)
    loc = (tgt.x + math.sin(a) * dist, tgt.y - math.cos(a) * dist, tgt.z + el)
    cam.location = loc
    cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.filepath = os.path.join(OUT, f'lupa_novo_{n}.png')
    bpy.ops.render.render(write_still=True)


hz = Vector((0, 0, hc.z + P['hr'] * 0.15))
shot('rosto', hz, 0, 1.0)
shot('rosto_tq', hz, -35, 1.0)
shot('rosto_lado', hz, 90, 1.0)
shot('rosto_costas', hz, 180, 1.0)
tz = Vector((0, 0, (P['H'] + P['sz']) / 2 - 0.02))
shot('torso', tz, 0, 1.9)
shot('torso_tq', tz, -35, 1.9)
shot('torso_lado', tz, 90, 1.9)
shot('torso_costas', tz, 180, 1.9)
wz = P['sz'] - 0.03 - P['ua'] - P['fa']
shot('mao_lupa', Vector((-(P['sw'] + 0.05), -0.04, wz + 0.08)), -20, 1.1)
shot('mao_esq', Vector(((P['sw'] + 0.02), 0, wz - 0.05)), 30, 0.6)
shot('sapatos', Vector((0, -0.04, 0.06)), -30, 0.8, 0.15)
shot('sapatos_lado', Vector((0, -0.04, 0.06)), 90, 0.8, 0.04)
print('OK')
