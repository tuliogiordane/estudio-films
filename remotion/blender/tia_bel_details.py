"""Rosto e vestido da Tia Bel, com a escala e os controles do elenco."""

import math
import random

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

from lib import M, lin


def _gauss(x, z, cx, cz, width, height):
    return math.exp(-((x - cx) / width) ** 2 - ((z - cz) / height) ** 2)


def _sculpt_jaw(mesh, center):
    for vertex in mesh.vertices:
        x, y, z = vertex.co
        h = z - center.z
        lower = min(1.0, max(0.0, (-h - 0.037) / 0.082))
        lower = lower * lower * (3 - 2 * lower)
        vertex.co.x = x * (1 - 0.19 * lower)
        front = min(1.0, max(0.0, -y / 0.09)) ** 2
        chin = _gauss(x, h, 0, -0.111, 0.041, 0.029)
        fold = _gauss(x, h, 0, -0.093, 0.032, 0.009)
        vertex.co.y -= front * (0.013 * chin - 0.004 * fold)
        vertex.co.z -= front * 0.008 * _gauss(x, h, 0, -0.124, 0.058, 0.026)


def _fit_bel_lips(center, params, mesh):
    """Lábios estilizados, com arco do cupido e encaixe sobre a face."""
    from face_v3 import _z0

    mesh.calc_loop_triangles()
    tree = BVHTree.FromPolygons([v.co for v in mesh.vertices],
                               [tri.vertices for tri in mesh.loop_triangles],
                               all_triangles=True)
    radius = params['hr']
    cz, old_y = center.z - radius * 0.50, -radius * 0.95
    width = radius * params['mouth_w']
    smile = params['smile']
    center_z = cz - 0.002

    def skin_y(x, z):
        hit, _, _, _ = tree.ray_cast(Vector((x, -0.30, z)), Vector((0, 1, 0)))
        return hit.y if hit is not None else old_y

    def seam(t):
        arc = 0.0016 * t ** 2 - 0.0008 * math.exp(-((abs(t) - 0.34) / 0.29) ** 2)
        return center_z + arc

    for name, upper, extent in (('lip_upper', True, 0.97), ('lip_lower', False, 0.88), ('mouth', False, 1.0)):
        obj = bpy.data.objects[name]
        world = obj.matrix_world.copy()
        inv = world.inverted()
        keys = obj.data.shape_keys.key_blocks
        basis = [world @ p.co for p in keys[0].data]
        for layer in keys:
            for old, point in zip(basis, layer.data):
                dx, dy, dz = (world @ point.co) - old
                x = old.x + dx
                t = min(1.0, max(-1.0, old.x / (width * extent)))
                falloff = max(0.0, 1 - abs(t) ** 2.3) ** 0.72
                if name == 'mouth':
                    z = seam(t) + (old.z - _z0(cz, smile, t)) * 0.72 + dz
                    y = skin_y(x, z) - 0.0039 * falloff + (old.y - old_y) * 0.63 + dy
                else:
                    # A borda externa forma dois picos acima e um arco cheio abaixo.
                    thickness = radius * (0.040 if upper else 0.062) * params['lip_scale']
                    offset = old.z - _z0(cz, smile, t * extent)
                    row = min(1.0, abs(offset) / max(0.00001, thickness * falloff))
                    if upper:
                        peaks = math.exp(-((abs(t) - 0.30) / 0.16) ** 2)
                        height = 0.008 + 0.0041 * peaks - 0.0012 * math.exp(-(t / 0.12) ** 2)
                    else:
                        height = 0.0116
                    neutral_z = seam(old.x / width) + (1 if upper else -1) * height * falloff * row
                    z = neutral_z + dz
                    roll = math.sin(math.pi * (0.15 + 0.85 * row)) ** 0.85
                    relief = falloff * (0.00355 * (1 - row) + (0.0039 if upper else 0.0050) * roll)
                    y = skin_y(x, neutral_z) - relief + dy - 0.0003 * (1 - row)
                point.co = inv @ Vector((x, y, z))

    depth = skin_y(0, center_z) - old_y
    for name in ('mouth_open', 'mouth_teeth', 'mouth_tongue'):
        obj = bpy.data.objects[name]
        obj.location.y += depth
        obj.location.z += center_z - (cz - smile * 0.55)


def refine_face(rig, center, params):
    head = bpy.data.objects['head']
    bpy.context.view_layer.objects.active = head
    for modifier in tuple(head.modifiers):
        if modifier.type == 'ARMATURE':
            continue
        if modifier.type == 'SUBSURF':
            modifier.levels = 4
        bpy.ops.object.modifier_apply(modifier=modifier.name)

    mesh = head.data
    mesh.calc_loop_triangles()
    surface = BVHTree.FromPolygons([v.co for v in mesh.vertices],
                                  [tri.vertices for tri in mesh.loop_triangles],
                                  all_triangles=True)

    def face_y(x, z):
        hit, _, _, _ = surface.ray_cast(Vector((x, -0.30, z)), Vector((0, 1, 0)))
        return hit.y if hit is not None else -0.085

    skin = head.data.materials[0].copy()
    skin.name = 'Bel · pele e rubor suave'
    head.data.materials[0] = skin
    shader = skin.node_tree.nodes.get('Principled BSDF')
    paint = skin.node_tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = 'Pele'
    skin.node_tree.links.new(paint.outputs['Color'], shader.inputs['Base Color'])
    color = mesh.color_attributes.new(name='Pele', type='FLOAT_COLOR', domain='POINT')
    base, rosy = lin(params['skin']), lin('#d98372')
    for vertex in mesh.vertices:
        x, y, z = vertex.co
        u, v = x, z - center.z
        front = min(1.0, max(0.0, -y / 0.09)) ** 3
        bridge = 0.008 * _gauss(u, v, 0, -0.009, 0.015, 0.033)
        tip = 0.014 * _gauss(u, v, 0, -0.030, 0.016, 0.013)
        wings = 0.006 * sum(_gauss(u, v, s * 0.013, -0.036, 0.008, 0.007) for s in (-1, 1))
        cheeks = sum(_gauss(u, v, s * 0.083, -0.039, 0.023, 0.017) for s in (-1, 1))
        sockets = sum(_gauss(u, v, s * 0.054, 0.0054, 0.024, 0.014) for s in (-1, 1))
        vertex.co.y -= front * (bridge + tip + wings + 0.0035 * cheeks - 0.0020 * sockets)
        tint = 0.68 * front * cheeks
        color.data[vertex.index].color = [a + (b - a) * tint for a, b in zip(base, rosy)]

    for obj in tuple(rig.col.objects):
        if obj.name == 'nose' or obj.name.startswith(('nostril.', 'cheek.', 'lidplate.', 'lowerlid.')):
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        prefix = obj.name.split('.')[0]
        if prefix not in ('eye', 'iris', 'pupil', 'glint', 'glint2', 'lash', 'lid'):
            continue
        x0 = 0.054 if obj.name.endswith('.L') else -0.054
        z0 = center.z + 0.0054
        world = obj.matrix_world.copy()
        local = world.inverted()
        layers = obj.data.shape_keys.key_blocks if obj.data.shape_keys else [obj.data]
        for layer in layers:
            points = layer.data if obj.data.shape_keys else layer.vertices
            for point in points:
                x, y, z = world @ point.co
                x = x0 + (x - x0) * (0.86 if prefix != 'lash' else 0.88)
                z = z0 + (z - z0) * 0.78
                # Mantém as chaves de piscar e olhar do elenco junto à superfície.
                eye_edge = ((x - x0) / 0.0325) ** 2 + ((z - z0) / 0.0180) ** 2
                depth = (y + 0.119) * 0.30
                if prefix == 'eye':
                    depth += 0.005 * max(0.0, eye_edge - 0.65)
                if prefix == 'lash':
                    depth -= 0.0022
                point.co = local @ Vector((x, face_y(x, z) + depth, z))

    for side in (-1, 1):
        u, v = side * 0.011, -0.040
        bump = (0.008 * _gauss(u, v, 0, -0.009, 0.015, 0.033)
                + 0.014 * _gauss(u, v, 0, -0.030, 0.016, 0.013)
                + 0.006 * sum(_gauss(u, v, s * 0.013, -0.036, 0.008, 0.007) for s in (-1, 1)))
        z = center.z + v
        rig.ell(f'Narinas {side:+}', (u, face_y(u, z) - bump + 0.0004, z),
                (0.0028, 0.0011, 0.00125), M('#875747', 0.65), 'head', seg=16)

    _sculpt_jaw(mesh, center)
    bpy.context.view_layer.update()
    _fit_bel_lips(center, params, mesh)


def refine_shoulders(body, params):
    for vertex in body.data.vertices:
        x, y, z = vertex.co
        lift = _gauss(abs(x), z, 0.105, params['sz'] - 0.029, 0.082, 0.036)
        vertex.co.z += 0.019 * lift
        flare = _gauss(x, z, 0.0, params['sz'] + 0.002, 0.071, 0.027)
        vertex.co.x *= 1 + 0.25 * flare
        vertex.co.y *= 1 + 0.09 * flare


def _mesh_tree(mesh):
    return BVHTree.FromPolygons([v.co for v in mesh.vertices], [p.vertices for p in mesh.polygons])


def _skin_at(tree, angle, height):
    radial = Vector((math.cos(angle), math.sin(angle), 0))
    point, _, _, _ = tree.ray_cast(radial * 0.36 + Vector((0, 0, height)), -radial, 0.36)
    if point is None:
        raise ValueError(f'Pele ausente a {height:.3f} m')
    return point


def fit_brows(head):
    tree = _mesh_tree(head.data)
    for name in ('brow.L', 'brow.R'):
        brow = bpy.data.objects[name]
        world = brow.matrix_world.copy()
        local = world.inverted()
        for key in brow.data.shape_keys.key_blocks:
            for vertex in key.data:
                x, y, z = world @ vertex.co
                hit, _, _, _ = tree.ray_cast(Vector((x, -0.30, z)), Vector((0, 1, 0)))
                if hit is not None:
                    depth = (y - world.translation.y) * 0.48 + 0.0008
                    vertex.co = local @ Vector((x, hit.y + depth, z))


def join_head_and_neck(body, head, skin_tone):
    """Cria uma faixa contínua de pele entre a base do rosto e o pescoço."""
    sources = (_mesh_tree(body.data), _mesh_tree(head.data))
    # A borda inclinada encontra a pele atrás e abaixo do queixo, deixando livre
    # a frente da mandíbula. A parte de baixo preserva mais do pescoço original.
    cut_base, cut_top, tilt = 1.391, 1.4275, 0.27
    vertices, faces, weights, colors = [], [], [], []
    base_color = lin(skin_tone)
    head_ids = {'head': 1.0}

    def append_cut(obj, plane, normal, keep_top):
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
                              dist=0.000005, plane_co=plane, plane_no=normal,
                              clear_inner=keep_top, clear_outer=not keep_top)
        deform = bm.verts.layers.deform.active
        tone = bm.verts.layers.float_color.get('Pele')
        ids = {}
        for v in bm.verts:
            ids[v] = len(vertices)
            vertices.append(v.co.copy())
            weights.append(head_ids if keep_top else {body.vertex_groups[i].name: w for i, w in v[deform].items()})
            colors.append(tuple(v[tone]) if tone else base_color)
        faces.extend(tuple(ids[v] for v in f.verts) for f in bm.faces)
        rim = {ids[v] for e in bm.edges if e.is_boundary for v in e.verts}
        bm.free()
        if len(rim) < 8:
            raise ValueError(f'Contorno incompleto da malha {obj.name}')
        return sorted(rim, key=lambda i: angle(vertices[i]))

    def angle(v):
        return math.atan2(v.y, v.x) % math.tau

    lower = append_cut(body, (0, 0, cut_base), (0, 0, 1), False)
    upper = append_cut(head, (0, 0, cut_top), (0, -tilt, 1), True)

    def cut_point(loop, a):
        for index, i in enumerate(loop):
            j = loop[(index + 1) % len(loop)]
            first, last = angle(vertices[i]), angle(vertices[j])
            delta = (a - first) % math.tau
            span = (last - first) % math.tau
            if delta <= span and span > 1e-8:
                return vertices[i].lerp(vertices[j], delta / span)
        return vertices[loop[0]]

    def stitch(lower_loop, upper_loop):
        # Fecha as duas bordas de contagens diferentes, avançando pelo ângulo.
        i = j = 0
        while i < len(lower_loop) or j < len(upper_loop):
            a, b = lower_loop[i % len(lower_loop)], upper_loop[j % len(upper_loop)]
            next_a = angle(vertices[lower_loop[i + 1]]) if i + 1 < len(lower_loop) else (math.tau if i < len(lower_loop) else math.inf)
            next_b = angle(vertices[upper_loop[j + 1]]) if j + 1 < len(upper_loop) else (math.tau if j < len(upper_loop) else math.inf)
            if next_a <= next_b:
                i += 1
                faces.append((a, lower_loop[i % len(lower_loop)], b))
            else:
                j += 1
                faces.append((a, upper_loop[j % len(upper_loop)], b))

    def slope(tree, a, z):
        before = _skin_at(tree, a, z - 0.0025).xy.length
        after = _skin_at(tree, a, z + 0.0025).xy.length
        return min(2.8, max(-0.65, (after - before) / 0.005))

    count = 96
    guides = []
    for k in range(count):
        a = math.tau * k / count
        p, q = cut_point(lower, a), cut_point(upper, a)
        length = q.z - p.z
        guides.append((a, p, q, length * slope(sources[0], a, p.z), length * slope(sources[1], a, q.z)))
    previous = lower
    for row in range(1, 13):
        t = row / 13
        t2, t3 = t * t, t ** 3
        ring = []
        for a, p, q, m0, m1 in guides:
            r = ((2 * t3 - 3 * t2 + 1) * p.xy.length + (t3 - 2 * t2 + t) * m0
                 + (-2 * t3 + 3 * t2) * q.xy.length + (t3 - t2) * m1)
            # Mantém o recuo sob o queixo sem introduzir um vinco na emenda.
            front = max(0.0, -math.sin(a)) ** 1.25
            r -= 0.007 * front * 16 * t2 * (1 - t) ** 2
            ring.append(len(vertices))
            vertices.append(Vector((r * math.cos(a), r * math.sin(a), p.z + (q.z - p.z) * t)))
            weights.append({'neck': 1 - t2, 'head': t2})
            colors.append(base_color)
        stitch(previous, ring)
        previous = ring
    stitch(previous, upper)

    mesh = bpy.data.meshes.new('Pele contínua da Bel')
    mesh.from_pydata(vertices, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if any(not e.is_manifold for e in bm.edges):
        raise ValueError('Uma das bordas da junção do pescoço ficou aberta')
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(head.data.materials[0])
    attr = mesh.color_attributes.new(name='Pele', type='FLOAT_COLOR', domain='POINT')
    attr.data.foreach_set('color', [channel for color in colors for channel in color])
    body.data = mesh
    for name in dict.fromkeys(key for row in weights for key in row):
        if body.vertex_groups.get(name) is None:
            body.vertex_groups.new(name=name)
    for i, group_weights in enumerate(weights):
        for name, value in group_weights.items():
            if value > 0:
                body.vertex_groups[name].add([i], value, 'REPLACE')
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    bpy.data.objects.remove(head, do_unlink=True)


def add_necklace(rig, body):
    tree = _mesh_tree(body.data)
    gold = M('#d9aa66', 0.35, metal=0.60)
    chain = []
    for i in range(80):
        phi = math.tau * i / 80
        h = 1.359 + 0.014 * math.sin(phi) ** 2 - 0.069 * max(0.0, math.cos(phi)) ** 1.7
        a = phi - math.pi / 2
        point = _skin_at(tree, a, h)
        chain.append(point + 0.0025 * Vector((math.cos(a), math.sin(a), 0)))
    rig.tube('Corrente fina', chain, 0.00125, gold, 'spine', res=5, cyclic=True)
    tip = chain[0]
    rig.ell('Pingente pequeno', (tip.x, tip.y - 0.0013, tip.z - 0.0042),
            (0.0042, 0.0019, 0.0042), gold, 'spine', seg=20)


_LEG_SECTIONS = [
    # altura, afastamento lateral, profundidade, raio lateral, raio sagital
    (0.043,  0.092,  0.023, 0.022, 0.025),
    (0.101,  0.092,  0.023, 0.024, 0.026),
    (0.130,  0.093,  0.021, 0.026, 0.027),
    (0.157,  0.094,  0.018, 0.028, 0.029),
    (0.213,  0.095,  0.015, 0.031, 0.034),
    (0.290,  0.095,  0.016, 0.039, 0.044),
    (0.363,  0.094,  0.014, 0.045, 0.048),
    (0.425,  0.093,  0.006, 0.043, 0.043),
    (0.478,  0.092, -0.006, 0.041, 0.041),
    (0.523,  0.091, -0.003, 0.045, 0.047),
    (0.594,  0.091,  0.001, 0.054, 0.056),
]


def _open_sneaker(rig, side, x):
    """Assenta o tornozelo no cabedal e traça a borda sobre o próprio tênis."""
    shoe = bpy.data.objects[f'shoe.{side}']
    graph = bpy.context.evaluated_depsgraph_get()
    surface = BVHTree.FromObject(shoe, graph)
    points = []
    for index in range(48):
        angle = index * math.tau / 48
        px = x + 0.031 * math.cos(angle)
        py = 0.023 + 0.036 * math.sin(angle)
        hit, _, _, _ = surface.ray_cast(Vector((px, py, 0.21)), Vector((0, 0, -1)))
        points.append((px, py, (hit.z if hit is not None else 0.093) + 0.0017))

    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=1, location=(x, 0.023, 0.137))
    cutter = bpy.context.object
    cutter.scale = (0.0305, 0.0355, 0.164)
    bpy.context.view_layer.objects.active = shoe
    opening = shoe.modifiers.new('Abertura do tornozelo', 'BOOLEAN')
    opening.object = cutter
    opening.operation = 'DIFFERENCE'
    bpy.ops.object.modifier_apply(modifier=opening.name)
    bpy.data.objects.remove(cutter, do_unlink=True)
    rig.tube(f'Borda do tênis.{side}', points, 0.0029, M('#eae5dc', 0.62), f'foot.{side}', res=5, cyclic=True)
    for name in ('shoe_lace3', 'shoe_eyestay-1', 'shoe_eyestay1'):
        obj = bpy.data.objects.get(f'{name}.{side}')
        if obj:
            obj.location.y -= 0.013 if name == 'shoe_lace3' else 0.005
            obj.location.z -= 0.005 if name == 'shoe_lace3' else 0.002


def build_legs(rig, body, skin):
    from hair_strands import _catmull

    bm = bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
                          dist=0.0001, plane_co=(0, 0, 0.55), plane_no=(0, 0, 1),
                          clear_inner=True)
    bm.to_mesh(body.data)
    bm.free()
    sections = _catmull([np.array(row) for row in _LEG_SECTIONS], n=5)
    count = 48
    for side, sign in (('L', 1), ('R', -1)):
        vertices, faces = [], []
        for row, (z, center_x, center_y, rx, ry) in enumerate(sections):
            for index in range(count):
                a = index * math.tau / count
                rear = max(0.0, math.sin(a))
                calf = 0.008 * math.exp(-((z - 0.337) / 0.089) ** 2)
                y = center_y + ry * math.sin(a) + calf * rear ** 2
                vertices.append((sign * center_x + rx * math.cos(a), y, z))
                if row:
                    nxt = (index + 1) % count
                    faces.append(((row - 1) * count + index, (row - 1) * count + nxt,
                                  row * count + nxt, row * count + index))
        faces.append(tuple(reversed(range(count))))
        faces.append(tuple(range(len(vertices) - count, len(vertices))))
        mesh = bpy.data.meshes.new(f'Perna com panturrilha.{side}')
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        mesh.materials.append(skin)
        leg = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.scene.collection.objects.link(leg)
        rig.bind(leg, None)
        thigh = leg.vertex_groups.new(name=f'thigh.{side}')
        shin = leg.vertex_groups.new(name=f'shin.{side}')
        foot = leg.vertex_groups.new(name=f'foot.{side}')
        for v in mesh.vertices:
            upper = min(1.0, max(0.0, (v.co.z - 0.449) / 0.091))
            lower = min(1.0, max(0.0, (0.159 - v.co.z) / 0.054))
            thigh.add([v.index], upper, 'REPLACE')
            foot.add([v.index], lower, 'REPLACE')
            shin.add([v.index], 1 - upper - lower, 'REPLACE')
        deform = leg.modifiers.new('Acompanha o esqueleto', 'ARMATURE')
        deform.object = rig.arm
        _open_sneaker(rig, side, sign * 0.092)


def _floral_fabric():
    """Estampa própria, contínua na costura e embutida no .blend."""
    rng = random.Random(63)
    size = 1024
    pixels = np.tile(np.array(lin('#fffaf4'), dtype=np.float32), (size, size, 1))

    def ellipse(x, y, rx, ry, angle, shade):
        d = math.ceil(max(rx, ry)) + 2
        gx, gy = np.meshgrid(np.arange(-d, d + 1), np.arange(-d, d + 1))
        c, s = math.cos(angle), math.sin(angle)
        radius = np.sqrt(((c * gx + s * gy) / rx) ** 2 + ((-s * gx + c * gy) / ry) ** 2)
        alpha = np.clip((1.05 - radius) * min(rx, ry), 0, 1)[..., None]
        j = (int(y) + gy) % size
        i = (int(x) + gx) % size
        pixels[j, i] = pixels[j, i] * (1 - alpha) + np.array(lin(shade)) * alpha

    colors = [('#dd8ba5', '#edb2c3'), ('#b392cc', '#d1b5e1'), ('#e5a38e', '#efc2ae'),
              ('#7da6cb', '#a7c5dd')]
    for row in range(8):
        for col in range(10):
            x = (col + 0.5 * (row % 2)) * size / 10 + rng.uniform(-21, 21)
            y = (row + 0.5) * size / 8 + rng.uniform(-24, 24)
            scale = rng.uniform(0.65, 1.15)
            angle = rng.uniform(-math.pi, math.pi)
            outside, inside = colors[rng.randrange(len(colors))]
            for sign in (-1, 1):
                leaf_angle = angle + sign * 0.62
                dx, dy = math.cos(leaf_angle), math.sin(leaf_angle)
                ellipse(x - dx * 25 * scale, y - dy * 25 * scale, 12 * scale,
                        4 * scale, leaf_angle, '#8cac91' if sign == 1 else '#a7bca1')
            for petal in range(5):
                a = angle + petal * math.tau / 5
                dx, dy = math.cos(a), math.sin(a)
                ellipse(x + dx * 11 * scale, y + dy * 11 * scale,
                        11 * scale, 7.5 * scale, a, outside)
                ellipse(x + dx * 8 * scale, y + dy * 8 * scale,
                        7 * scale, 4 * scale, a, inside)
            ellipse(x, y, 4.8 * scale, 4.8 * scale, 0, '#e7b664')

    image = bpy.data.images.new('Estampa floral da Bel', size, size, alpha=True, float_buffer=True)
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    fabric = M('#fffaf4', 0.80)
    fabric.name = 'Algodão branco estampado'
    nodes = fabric.node_tree.nodes
    texture = nodes.new('ShaderNodeTexImage')
    texture.image = image
    fabric.node_tree.links.new(texture.outputs['Color'], nodes.get('Principled BSDF').inputs['Base Color'])
    return fabric


# Altura, largura lateral, profundidades da frente e das costas.
_DRESS_SECTIONS = [
    (0.505, 0.240, 0.153, 0.148),
    (0.65,  0.224, 0.166, 0.135),
    (0.77,  0.208, 0.183, 0.126),
    (0.86,  0.191, 0.180, 0.137),
    (0.89,  0.189, 0.195, 0.126),
    (0.93,  0.196, 0.226, 0.115),
    (0.98,  0.204, 0.258, 0.103),
    (1.03,  0.207, 0.269, 0.095),
    (1.08,  0.199, 0.258, 0.091),
    (1.13,  0.186, 0.224, 0.089),
    (1.17,  0.170, 0.173, 0.087),
    (1.21,  0.160, 0.142, 0.086),
    (1.25,  0.155, 0.123, 0.085),
]


def _dress_rings():
    """Interpola o tecido de forma contínua entre a barra e o busto."""
    from hair_strands import _catmull

    profiles = [Vector((z, width, front, back)) for z, width, front, back in _DRESS_SECTIONS]
    return _catmull(profiles, n=7)


def build_dress(rig):
    fabric = _floral_fabric()
    body = bpy.data.objects['body_skin']
    body_tree = BVHTree.FromPolygons([v.co for v in body.data.vertices],
                                    [p.vertices for p in body.data.polygons])
    count = 96
    verts, faces = [], []
    rings = _dress_rings()
    for row, (z, width, front, back) in enumerate(rings):
        for index in range(count):
            a = index * math.tau / count
            c, s = math.cos(a), math.sin(a)
            skirt = max(0.0, min(1.0, (0.9 - z) / 0.40))
            fold = skirt * (0.007 * math.cos(9 * a) + 0.004 * math.sin(13 * a + z * 8))
            x = s * (width + fold)
            y = -c * ((front if c >= 0 else back) + fold)
            if c > 0:
                roundness = math.exp(-((z - 1.031) / 0.116) ** 4)
                y -= (c ** 0.72 - c) * 0.178 * roundness
                y -= 0.020 * _gauss(abs(x), z, 0.065, 1.226, 0.052, 0.029) * c
            verts.append((x, y, z + skirt ** 4 * 0.009 * math.cos(9 * a)))
            if row:
                nxt = (index + 1) % count
                faces.append(((row - 1) * count + index, (row - 1) * count + nxt,
                              row * count + nxt, row * count + index))

    def panel(indices, front):
        lower = [(len(rings) - 1) * count + i for i in indices]
        start = lower
        for row in range(1, 9):
            t = row / 8
            end = []
            for index, origin in enumerate(lower):
                u = index / (len(indices) - 1) * 2 - 1
                x, y, z = verts[origin]
                edge = abs(u)
                tx = 0.157 * u
                contour = min(1.0, edge / 0.74)
                contour = contour ** 2 * (3 - 2 * contour)
                upper_z = (1.273 if front else 1.308) + (0.069 if front else 0.034) * contour
                ty = (-1 if front else 1) * (0.070 - 0.024 * edge ** 2)
                px, py, pz = x + t * (tx - x), y + t * (ty - y), z + t * (upper_z - z)
                hit, _, _, _ = body_tree.ray_cast(Vector((px, -0.36 if front else 0.36, pz)),
                                                   Vector((0, 1 if front else -1, 0)))
                if hit is not None:
                    clearance = 0.006 + t * 0.007
                    py = min(py, hit.y - clearance) if front else max(py, hit.y + clearance)
                end.append(len(verts))
                verts.append((px, py, pz))
            faces.extend((start[j], start[j + 1], end[j + 1], end[j]) for j in range(len(start) - 1))
            start = end
        return start

    front = panel([i % count for i in range(-20, 21)], True)
    back = panel(list(range(28, 69)), False)[::-1]
    for indices in (list(range(8)), list(range(33, 41))):
        start = [front[i] for i in indices]
        for row in range(1, 11):
            t = row / 10
            end = []
            for index in indices:
                if row == 10:
                    end.append(back[index])
                    continue
                p, q = Vector(verts[front[index]]), Vector(verts[back[index]])
                v = p.lerp(q, t)
                v.z += 0.012 * math.sin(math.pi * t)
                hit, _, _, _ = body_tree.ray_cast(Vector((v.x, v.y, 1.40)), Vector((0, 0, -1)))
                if hit is not None:
                    v.z = max(v.z, hit.z + 0.011)
                end.append(len(verts))
                verts.append(tuple(v))
            faces.extend((start[j], start[j + 1], end[j + 1], end[j]) for j in range(len(start) - 1))
            start = end

    mesh = bpy.data.meshes.new('Vestido cavado')
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(fabric)
    uv = mesh.uv_layers.new(name='Estampa')
    for face in mesh.polygons:
        us = [(math.atan2(mesh.vertices[mesh.loops[i].vertex_index].co.x,
                          -mesh.vertices[mesh.loops[i].vertex_index].co.y) / math.tau) % 1 for i in face.loop_indices]
        wrap = max(us) - min(us) > 0.5
        for i, u in zip(face.loop_indices, us):
            z = mesh.vertices[mesh.loops[i].vertex_index].co.z
            uv.data[i].uv = (u + (1 if wrap and u < 0.5 else 0), (z - 0.485) / 0.94)

    dress = bpy.data.objects.new('Vestido branco floral', mesh)
    bpy.context.scene.collection.objects.link(dress)
    hips = dress.vertex_groups.new(name='hips')
    spine = dress.vertex_groups.new(name='spine')
    for v in mesh.vertices:
        t = min(1.0, max(0.0, (v.co.z - 0.87) / 0.29))
        hips.add([v.index], 1 - t, 'REPLACE')
        spine.add([v.index], t, 'REPLACE')
    rig.bind(dress, None)
    deform = dress.modifiers.new('Acompanha o corpo', 'ARMATURE')
    deform.object = rig.arm
    smooth = dress.modifiers.new('Acabamento das cavas e do decote', 'SUBSURF')
    smooth.levels = 1
    smooth.render_levels = 1
    lining = dress.modifiers.new('Espessura do tecido', 'SOLIDIFY')
    lining.thickness = 0.003
    lining.offset = 0.0
