"""Depuração: em que etapa do build as peças do rosto perdem o modificador Armature. blender -b -P trace_unbound.py -- nico"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, face_v3, humans_v2
key = sys.argv[sys.argv.index('--') + 1]
WATCH = ('lash.L', 'lid.L', 'nostril.-1', 'nostril.1')


def state(tag):
    s = []
    for n in WATCH:
        o = bpy.data.objects.get(n)
        if o:
            s.append(f"{n}:{[m.type for m in o.modifiers]}")
    print('TRACE', tag, s)


orig_bind = lib.Rig.bind


def bind(self, o, bone, smooth=True):
    r = orig_bind(self, o, bone, smooth)
    if o.name in WATCH:
        print('TRACE bind', o.name, [m.type for m in o.modifiers])
    return r


lib.Rig.bind = bind
ob = face_v3.build_face


def bf(*a, **k):
    r = ob(*a, **k)
    state('after build_face')
    return r


face_v3.build_face = bf
humans_v2.face_v3 = face_v3 if hasattr(humans_v2, 'face_v3') else None
R, P, hc = humans_v2.build(dict(humans_v2.CHARS[key]))
state('end')
