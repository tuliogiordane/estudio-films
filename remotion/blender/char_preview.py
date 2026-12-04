"""Prévia genérica de um personagem de humans_v2 em arquivo NOVO (não regrava aprovados).
Rodar: blender -b -P char_preview.py -- <chave em CHARS> <nome de saída>   (ex.: -- nico nico_novo)
Gera out/<saída>.blend, <saída>_ficha.png (4 vistas) e closes: _rosto, _maos, _maos_lado, _sapatos, _sapatos_lado."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
key, outn = args[0], args[1]
R, P, hc = humans_v2.build(dict(humans_v2.CHARS[key]))
R.save(outn + '.blend')
cam = setup_scene((800, 1100))
top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
paths = render_views([('frente', 0), ('lado', 90), ('costas', 180), ('tq', -35)], outn, cam, (0, 0, top / 2), top * 2.3)
stitch(paths, os.path.join(OUT, outn + '_ficha.png'))
sc = bpy.context.scene
cam.data.lens = 85


def shot(n, tgt, az, dist, el=0.02, res=800):
    a = math.radians(az)
    loc = (tgt.x + math.sin(a) * dist, tgt.y - math.cos(a) * dist, tgt.z + el)
    cam.location = loc
    cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.filepath = os.path.join(OUT, f'{outn}_{n}.png')
    bpy.ops.render.render(write_still=True)


shot('rosto', Vector((0, 0, hc.z)), 0, 1.0)
wz = P['sz'] - 0.03 - P['ua'] - P['fa']
hx = P['sw'] + 0.02 + P.get('arm_out', 0.0)
shot('maos', Vector((0, 0, wz - 0.05)), -20, 1.3)
shot('maos_lado', Vector((hx, 0, wz - 0.05)), 70, 0.6)
shot('sapatos', Vector((0, -0.04, 0.06)), -30, 0.8, 0.15)
shot('sapatos_lado', Vector((P['hw'], -0.04, 0.06)), 90, 0.8, 0.04)
print('OK')
