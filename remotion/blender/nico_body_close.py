"""Close-ups da camisa do Nico v3 (gola e barra): out/nico_v3_gola_*.png e out/nico_v3_barra_*.png"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
from mathutils import Vector
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['nico']))
cam = setup_scene((800, 800))
cam.data.lens = 85
sc = bpy.context.scene
def shot(name, tgt, az, dist, el=0.05):
    a = math.radians(az)
    loc = (tgt[0] + math.sin(a) * dist, tgt[1] - math.cos(a) * dist, tgt[2] + el)
    cam.location = loc
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = sc.render.resolution_y = 800
    sc.render.filepath = os.path.join(OUT, f'nico_v3_{name}.png')
    bpy.ops.render.render(write_still=True)
zc = P['sz'] + 0.02
shot('gola_frente', (0, 0, zc), 0, 0.9)
shot('gola_tq', (0, 0, zc), -40, 0.9)
zb = P['H'] + 0.05
shot('barra_frente', (0, 0, zb), 0, 1.0, 0.1)
shot('barra_tq', (0, 0, zb), -40, 1.0, 0.1)
print('OK')
