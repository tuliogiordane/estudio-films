"""Confere o corpo do Nico v3 (mangas etc.): renderiza frente / 3-4 / costas / lado em out/nico_v3_corpo_*.png"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['nico']))
cam = setup_scene((700, 1000))
top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
paths = render_views([('frente', 0), ('tq', -35), ('costas', 180), ('lado', 90)], 'nico_v3_corpo', cam, (0, 0, top * 0.62), top * 1.6, res=(700, 1000))
stitch(paths, os.path.join(OUT, 'nico_v3_corpo_ficha.png'))
print('OK')
