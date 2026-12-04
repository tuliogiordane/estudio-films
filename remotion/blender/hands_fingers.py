"""Mãos com dedos: cada parte (punho+palma, 4 dedos, polegar) é uma CADEIA simples (sem ramificação) feita com Skin+Subsurf,
e depois tudo é unido em uma malha por mão. Sem ramificação, não surgem os "riscos" nas bases dos dedos.
Presa ao osso 'hand.X'. Palma voltada para o corpo (braço relaxado). Uso: build_hands(R, P, skin_mat, wrist_z, scale, curl)."""
import bpy
from mathutils import Vector as V


def _chain(name, pts, radii):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.modifier_add(type='SKIN')
    for i, r in enumerate(radii):
        me.skin_vertices[0].data[i].radius = r
    me.skin_vertices[0].data[0].use_root = True
    sk = ob.modifiers['Skin']
    sk.use_smooth_shade = True
    ss = ob.modifiers.new('Sub', 'SUBSURF')
    ss.levels = 2
    ss.render_levels = 2
    bpy.ops.object.modifier_apply(modifier='Skin')
    bpy.ops.object.modifier_apply(modifier='Sub')
    ob.select_set(False)
    return ob


def build_hands(R, P, skin, wrist_z, scale=1.0, curl=1.0):
    sw = P['sw']
    ao = P.get('arm_out', 0.0)
    s = scale
    curl0 = curl
    for sd, x in (('L', 1), ('R', -1)):
        curl = P.get('curl_' + sd, curl0)          # mão que segura algo pode fechar mais (ex.: Lupa curl_R)
        wx = x * (sw + 0.02 + ao)
        inn = -x                                   # direção do corpo
        W = V((wx, 0.0, wrist_z))
        parts = []
        # punho + palma: cadeia vertical, larga em y (largura) e fina em x (espessura)
        wrist = _chain(f'wrist_{sd}', [W + V((0, 0, 0.060 * s)), W + V((0, 0, 0.004 * s)), W + V((0, 0, -0.022 * s))],
                       [(0.0300 * s, 0.0300 * s), (0.0265 * s, 0.0295 * s), (0.0190 * s, 0.0275 * s)])
        parts.append(wrist)
        # palma: elipsoide macio (fina em x, larga em y), levemente mais larga junto aos dedos
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1,
                                             location=tuple(W + V((inn * 0.002 * s, 0.0, -0.040 * s))))
        palm = bpy.context.active_object
        palm.name = f'palm_{sd}'
        palm.scale = (0.0135 * s, 0.0315 * s, 0.040 * s)
        bpy.ops.object.transform_apply(scale=True)
        parts.append(palm)
        # dedos (y<0 = indicador): (y, l1, l2, l3, raio)
        fingers = [(-0.0215, 0.027, 0.021, 0.016, 0.0074), (-0.0072, 0.031, 0.025, 0.019, 0.0078),
                   (0.0072, 0.029, 0.023, 0.018, 0.0075), (0.0215, 0.023, 0.018, 0.014, 0.0066)]
        zk = -0.060 * s
        for i, (fy, l1, l2, l3, r) in enumerate(fingers):
            l1, l2, l3, r = l1 * s, l2 * s, l3 * s, r * s
            a_ = W + V((inn * 0.002 * s, fy * s, zk + 0.020 * s))       # começa dentro da palma
            k_ = W + V((inn * 0.002 * s, fy * s, zk))
            b_ = k_ + V((inn * 0.005 * s * curl, fy * s * 0.10, -l1))
            c_ = b_ + V((inn * 0.012 * s * curl, fy * s * 0.12 - 0.0008 * s, -l2 * 0.94))
            d_ = c_ + V((inn * 0.016 * s * curl, fy * s * 0.10 - 0.0012 * s, -l3 * 0.88))
            parts.append(_chain(f'finger{i}_{sd}', [a_, k_, b_, c_, d_],
                                [(r * 1.30, r * 1.25), (r * 1.20, r * 1.12), (r * 1.0, r * 0.97), (r * 0.9, r * 0.88), (r * 0.70, r * 0.70)]))
        # polegar: nasce na lateral da palma, abre para a frente e dobra para dentro
        t = [W + V((inn * 0.003 * s, -0.020 * s, -0.026 * s)), W + V((inn * 0.005 * s, -0.031 * s, -0.036 * s)),
             W + V((inn * 0.009 * s, -0.040 * s, -0.053 * s)), W + V((inn * 0.014 * s, -0.046 * s, -0.068 * s)),
             W + V((inn * 0.019 * s, -0.049 * s, -0.079 * s))]
        parts.append(_chain(f'thumb_{sd}', t,
                            [(0.0120 * s, 0.0115 * s), (0.0120 * s, 0.0112 * s), (0.0105 * s, 0.0098 * s), (0.0090 * s, 0.0086 * s), (0.0066 * s, 0.0066 * s)]))
        # une tudo em uma malha por mão
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts:
            o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        bpy.ops.object.join()
        ob = bpy.context.active_object
        ob.name = f'hand_{sd}'
        ob.data.name = f'hand_{sd}'
        ob.data.materials.clear()
        ob.data.materials.append(skin)
        for p in ob.data.polygons:
            p.use_smooth = True
        R.bind(ob, f'hand.{sd}')
