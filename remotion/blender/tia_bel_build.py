"""Protótipo editável da Tia Bel. Blender em segundo plano: -b -P tia_bel_build.py."""

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hair_strands import _base_shell, _lock_mesh, _pos
from humans_v2 import CHARS, build
from lib import M, aim, setup_scene, stitch
from tia_bel_details import (add_necklace, build_dress, build_legs, fit_brows,
                             join_head_and_neck, refine_face, refine_shoulders)


def _long_lock(center, radius, angle, layer, index):
    a = math.radians(angle)
    phase = 0.61 * math.sin(a * 2.1) + 0.14 * index + layer * 1.02
    length = 0.41 + 0.078 * math.sin(a / 2) + 0.035 * math.sin(index * 2.4 + layer)
    root = _pos(center, radius, angle - 21, 78 - layer * 8, 0.055 + layer * 0.06)
    temple = _pos(center, radius, angle - 8, 36, 0.15 + layer * 0.08)
    anchor = _pos(center, radius, angle, 6, 0.19 + layer * 0.09)
    points = [root, temple, anchor]
    for step in range(1, 13):
        t = step / 12
        amplitude = math.sin(t * math.pi * 0.86) ** 0.68
        wave_angle = (1.57 + 0.16 * math.cos(a * 2 + layer)) * math.tau * t + phase
        slide = (math.sin(wave_angle) - math.sin(phase)) * 0.034 * amplitude
        roll = (math.cos(wave_angle) - math.cos(phase)) * 0.020 * amplitude
        radial_x = 0.162 + layer * 0.017 + 0.065 * t + roll
        radial_y = 0.148 + layer * 0.017 + 0.085 * t + roll
        x = math.sin(a) * radial_x + slide * math.cos(a)
        y = -math.cos(a) * radial_y + 0.027 + 0.043 * t + slide * math.sin(a)
        z = anchor.z - t * length
        blend = min(1.0, t * 6)
        points.append(Vector((anchor.x + (x - anchor.x) * blend,
                              anchor.y + (y - anchor.y) * blend, z)))
    # Abre espaço na altura do brinco apenas nas mechas da frente.
    facing = min(angle, 360 - angle)
    if facing < 87:
        side = 1 if angle < 180 else -1
        amount = 0.038 * max(0.0, min(1.0, (87 - facing) / 27))
        if layer and 48 <= angle <= 65:
            # Esta mecha passa à frente da orelha esquerda na vista de três quartos.
            amount += 0.049 * (1 - (angle - 50) / 21)
        for p in points:
            p.x += side * amount * math.exp(-((p.z - (center.z - 0.049)) / 0.067) ** 2)
    return points


def _side_locks(meshes, center, radius):
    """Mechas internas junto à têmpora, atrás do brinco e à frente dos ombros."""
    # As alturas são relativas ao centro da cabeça. O recuo na orelha libera o brinco.
    guides = [
        (0, 0.39, [(0.078, -0.091, 0.113), (0.111, -0.091, 0.078),
                   (0.128, -0.071, 0.040), (0.142, -0.027, -0.010),
                   (0.146, -0.015, -0.051), (0.125, -0.041, -0.093),
                   (0.105, -0.084, -0.149), (0.107, -0.104, -0.210),
                   (0.088, -0.119, -0.273), (0.115, -0.129, -0.340)]),
        (1, 0.45, [(0.106, -0.055, 0.106), (0.136, -0.052, 0.069),
                   (0.145, -0.030, 0.015), (0.158, -0.005, -0.051),
                   (0.144, -0.028, -0.097), (0.111, -0.077, -0.154),
                   (0.129, -0.114, -0.229), (0.154, -0.132, -0.290),
                   (0.127, -0.137, -0.364)]),
        (0, 0.48, [(0.119, -0.006, 0.083), (0.150, 0.010, 0.030),
                   (0.163, 0.019, -0.031), (0.152, 0.020, -0.089),
                   (0.140, -0.007, -0.134), (0.155, -0.080, -0.197),
                   (0.184, -0.103, -0.263), (0.160, -0.115, -0.324),
                   (0.173, -0.121, -0.374)]),
        (1, 0.37, [(0.109, 0.022, 0.069), (0.150, 0.035, 0.004),
                   (0.145, 0.028, -0.073), (0.119, -0.005, -0.128),
                   (0.094, -0.058, -0.177), (0.078, -0.092, -0.237),
                   (0.093, -0.120, -0.306), (0.076, -0.128, -0.361)]),
    ]
    for sign in (-1, 1):
        for color, width, guide in guides:
            # Pequena diferença nas pontas dá caimento sem perder a cobertura dos ombros.
            pts = [Vector((sign * (x + (0.007 * sign if h < -0.22 else 0)), y,
                           center.z + h + (0.012 * sign if h < -0.29 else 0)))
                   for x, y, h in guide]
            _lock_mesh(meshes[color], center, pts, radius, width, thick=0.58, taper=3.0)


def build_hair(rig, center, radius, black):
    """Franja de lado e mechas longas desenhadas sobre a cabeça do elenco."""
    rig.bind(_base_shell(center, radius, black, name='Base do cabelo', lift=0.10), 'head')
    materials = [black, M('#151624', 0.41), M('#215bc2', 0.39), M('#367ee0', 0.43)]
    meshes = [bmesh.new() for _ in materials]
    for layer, angles in enumerate((range(56, 308, 12), range(50, 316, 14))):
        for index, angle in enumerate(angles):
            color = index % 2
            if layer and index in (0, 2, 6, 13, 16, 18):
                color = 2 if index % 3 else 3
            points = _long_lock(center, radius, angle, layer, index)
            width = (0.62 if not layer else 0.51) * (1 + 0.13 * math.sin(index * 1.8))
            if color >= 2:
                width *= 0.82
            _lock_mesh(meshes[color], center, points, radius, width, thick=0.44 + 0.09 * layer, taper=3.5)

    _side_locks(meshes, center, radius)

    for layer, ends in enumerate((range(-67, 64, 17), range(-58, 71, 18))):
        for index, end in enumerate(ends):
            start = end - 31 + layer * 5
            lift = 0.051 * layer
            points = [_pos(center, radius, start, 83 - layer * 5, 0.05 + lift),
                      _pos(center, radius, start + 7, 63, 0.15 + lift),
                      _pos(center, radius, end - 13, 46 + layer * 6, 0.17 + lift),
                      _pos(center, radius, end, 29 + layer * 10 + 0.0029 * (end + 12) ** 2, 0.10 + lift)]
            color = {1: 2, 6: 3}.get(index, (index + layer) % 2)
            _lock_mesh(meshes[color], center, points, radius, 0.54 if not layer else 0.40, thick=0.80, taper=2.5)

    for bm, material, name in zip(meshes, materials, ('Cabelo preto', 'Brilho escuro', 'Mechas azuis', 'Reflexos azuis')):
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(material)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        rig.bind(obj, 'head')


def add_maternity_shape(obj):
    """Barriga arredondada e volumes discretos do torso sob o vestido."""
    obj.shape_key_add(name='Base')
    key = obj.shape_key_add(name='Gestação avançada')
    for point in key.data:
        x, y, z = point.co
        if abs(x) >= 0.175:
            continue
        if y < 0:
            belly = max(0.0, 1 - ((z - 1.032) / 0.196) ** 2 - (x / 0.161) ** 2) ** 1.25
            bust = math.exp(-((abs(x) - 0.063) / 0.050) ** 2 - ((z - 1.220) / 0.046) ** 2)
            point.co.y -= (0.155 * belly + 0.024 * bust) * min(1, -y / 0.065)
        if y > 0:
            hip = math.exp(-((abs(x) - 0.077) / 0.070) ** 2 - ((z - 0.866) / 0.088) ** 2)
            point.co.y += 0.019 * hip * min(1, y / 0.047)
    key.value = 1.0


def bel_details(rig, params, center, skin, hair, shirt, pants):
    refine_face(rig, center, params)
    head = bpy.data.objects['head']
    fit_brows(head)
    build_hair(rig, center, params['hr'], hair)
    body = bpy.data.objects['body_skin']
    refine_shoulders(body, params)
    join_head_and_neck(body, head, params['skin'])
    build_dress(rig)
    add_necklace(rig, body)
    build_legs(rig, body, skin)
    add_maternity_shape(body)
    for name in ('shirt_v2', 'shirt_hem', 'pants_v2'):
        obj = bpy.data.objects.get(name)
        if obj is not None:
            bpy.data.objects.remove(obj, do_unlink=True)
    for side in (-1, 1):
        rig.ell(f'Brinco {side:+}', (side * 0.131, -0.058, center.z - 0.045),
                (0.008, 0.007, 0.011), M('#edb564', 0.35, metal=0.40), 'head')


def main():
    version = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'v11'
    if not (version.startswith('v') and version[1:].isdigit()):
        raise ValueError('Use um número de versão como v03.')
    output = Path(__file__).resolve().parent / 'out' / 'tia-bel-prototipo' / version
    output.mkdir(parents=True, exist_ok=True)
    blend = output / f'Tia-Bel-{version}.blend'
    if blend.exists():
        raise FileExistsError(blend)

    # Mesma estrutura e escala corporal da Lupa, com feições e figurino próprios.
    params = dict(CHARS['lupa3'], name='Tia Bel', extra=bel_details, hair_style='bel',
                  sz=1.367, neck=0.043,
                  skin='#c98a63', hair='#0e1019', brow_col='#201c24',
                  shirt='#98445d', pants='#323653', shoe='#e3d6c7', sole='#9b6256',
                  mouth_w=0.315, mouth_r=0.00115, lip_scale=0.91, smile=0.0028,
                  lip_up='#a75d50', lip_lo='#c47b6b', lipline='#773c36', dimples=False, lash_r=0.00245,
                  long_sleeve=False, sleeve=0.63, arm_out=0.052,
                  custom_shoes=False, shoe_style='sneaker', no_hem=False)
    rig, _, center = build(params)
    rig.arm['Personagem'] = 'Bel, 30 anos, fotógrafa, irmã da Lupa. Bem-humorada e sempre sonhou em ser mãe.'
    rig.arm['Gestação'] = '8 a 9 meses no desenho. O vestido foi modelado para a barriga nesta pose.'

    for material in bpy.data.materials:
        if material.use_nodes:
            shader = material.node_tree.nodes.get('Principled BSDF')
            if shader:
                material.diffuse_color = shader.inputs['Base Color'].default_value

    cam = setup_scene((440, 680), samples=24)
    bpy.data.objects['Key'].data.energy = 425
    bpy.data.objects['Rim'].data.color = (0.76, 0.86, 1.0)
    bpy.data.objects['Rim'].data.energy = 165
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 8
    scene.cycles.use_denoising = True
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 1.93
    rig.arm.hide_set(True)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = None

    target = (0, -0.025, 0.86)
    def camera_at(angle, focus):
        a = math.radians(angle)
        aim(cam, (focus[0] + 3 * math.sin(a), focus[1] - 3 * math.cos(a), focus[2] + 0.04), focus)

    camera_at(-27, target)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_perspective = 'CAMERA'
                area.spaces.active.shading.color_type = 'MATERIAL'
                area.spaces.active.overlay.show_overlays = False

    scene.render.filepath = '//Tia-Bel-render.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend))
    cam.data.ortho_scale = 0.59
    scene.render.resolution_x, scene.render.resolution_y = 440, 570
    paths = []
    for name, angle in (('frente', 0), ('tres-quartos', -33)):
        camera_at(angle, (0, -0.075, center.z - 0.054))
        path = str(output / f'Tia-Bel-rosto-{name}.png')
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        paths.append(path)
    stitch(paths, str(output / 'Tia-Bel-rosto.png'))


if __name__ == '__main__':
    main()
