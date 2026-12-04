"""Pré-visualização do Pipo novo (macacão, rosto infantil suave, cabelo cacheado): out/pipo_novo.blend + prévias."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['pipo']))
R.save('pipo_novo.blend')
cam = setup_scene((800, 1100))
top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
paths = render_views([('frente', 0), ('lado', 90), ('costas', 180), ('tq', -35)], 'pipo_novo', cam, (0, 0, top / 2), top * 2.3)
stitch(paths, os.path.join(OUT, 'pipo_novo_ficha.png'))
sc = bpy.context.scene
cam.data.lens = 85


def shot(n, tgt, az, dist, el=0.02, res=800):
    a = math.radians(az)
    loc = (tgt.x + math.sin(a) * dist, tgt.y - math.cos(a) * dist, tgt.z + el)
    cam.location = loc
    cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.filepath = os.path.join(OUT, f'pipo_novo_{n}.png')
    bpy.ops.render.render(write_still=True)


shot('rosto', Vector((0, 0, hc.z)), 0, 0.85)
shot('rosto_tq', Vector((0, 0, hc.z)), -35, 0.85)
shot('torso', Vector((0, 0, (P['H'] + P['sz']) / 2)), -30, 1.4)
shot('costas', Vector((0, 0, (P['H'] + P['sz']) / 2)), 160, 1.4)
shot('tenis', Vector((0, -0.04, 0.05)), -35, 0.7, 0.12)
shot('tenis_lado', Vector((0, -0.04, 0.05)), 90, 0.7, 0.05)
print('OK')
