# Órgãos do Ep. 06 (apendicite) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science). Ver docs/licencas-modelos.md.
# Roda: blender -b --factory-startup --python scripts/blender/apendice_bp3d.py -- <pasta com os .obj do BP3D>
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector
args = sys.argv[sys.argv.index("--") + 1:]
D = args[0]; SAIDA = os.path.abspath("public/modelos/apendicite06"); PREV = os.path.abspath("out/ep06")
ESC = 1 / 57.0
bpy.ops.wm.read_factory_settings(use_empty=True)
hexc = lambda h: tuple(((int(h.lstrip("#")[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(n, c, r=0.5, em=0.0, emc=None):
    m = bpy.data.materials.new(n); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(c), 1); b.inputs["Roughness"].default_value = r
    if em: b.inputs["Emission Color"].default_value = (*hexc(emc or c), 1); b.inputs["Emission Strength"].default_value = em
    return m
M = {"colon": mat("Colon", "#e3a590", 0.55), "apendice": mat("Apendice", "#ee9f8c", 0.45),
     "inflamado": mat("ApendiceInflamado", "#f3cf7e", 0.4, 0.15, "#f3cf7e"), "lumen": mat("Lumen", "#7a3b3b", 0.8),
     "parede": mat("Parede", "#f3cf7e", 0.5), "paredeN": mat("ParedeNormal", "#ee9f8c", 0.5)}
def importa(fj, nome, mt):
    bpy.ops.wm.obj_import(filepath=os.path.join(D, fj + ".obj"))
    o = bpy.context.selected_objects[0]; o.name = nome
    o.data.materials.clear(); o.data.materials.append(M[mt]); return o
partes = {"Colon_Ascendente": "FJ2566", "Colon_Transverso": "FJ2572", "Colon_Descendente": "FJ2567", "Reto": "FJ2571", "Ceco": "FJ2599"}
objs = {n: importa(f, n, "colon") for n, f in partes.items()}
ap = importa("FJ2565", "Apendice", "apendice")
# centro = ceco
def centro(o):
    p = np.array([list(o.matrix_world @ Vector(v)) for v in o.bound_box]); return (p.min(0) + p.max(0)) / 2
C = centro(objs["Ceco"])
todos = list(objs.values()) + [ap]
for o in todos:
    for p in o.data.polygons: p.use_smooth = True
bmn = bmesh.new(); bmn.from_mesh(ap.data); bmesh.ops.remove_doubles(bmn, verts=bmn.verts, dist=0.05); bmn.normal_update()
for v in bmn.verts: v.co += v.normal * 1.6
bmn.to_mesh(ap.data); bmn.free()
# apêndice inflamado: cópia com engrossamento maior na ponta (deslocamento ao longo da normal)
inf = ap.copy(); inf.data = ap.data.copy(); inf.name = "Apendice_Inflamado"; bpy.context.collection.objects.link(inf)
inf.data.materials.clear(); inf.data.materials.append(M["inflamado"])
bm = bmesh.new(); bm.from_mesh(ap.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.05); bm.normal_update()
V = np.array([list(v.co) for v in bm.verts]); u, s, vt = np.linalg.svd(V - V.mean(0), full_matrices=False); ax = vt[0]
t = (V - V.mean(0)) @ ax; t = (t - t.min()) / (t.max() - t.min())
# a ponta livre é a extremidade mais afastada do ceco
if np.linalg.norm(V[t.argmax()] - C) < np.linalg.norm(V[t.argmin()] - C): t = 1 - t
for v, tt in zip(bm.verts, t): v.co += v.normal * (2.2 + 4.5 * tt)
bm.to_mesh(inf.data); bm.free()
# anéis de corte (fatia do tubo): normal fina x inflamado grosso, com luz escura no centro
def anel(nome, R, parede, alt, mt, x):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=R, radius2=R, depth=alt)
    out = bpy.data.meshes.new(nome); bm.to_mesh(out); bm.free()
    o = bpy.data.objects.new(nome, out); bpy.context.collection.objects.link(o)
    o.data.materials.append(M[mt]); o.location = (x, 0, 0); o.rotation_euler = (math.radians(90), 0, 0)
    n2 = nome + "_Lumen"; bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=R - parede, radius2=R - parede, depth=alt * 1.02)
    m2 = bpy.data.meshes.new(n2); bm.to_mesh(m2); bm.free()
    l = bpy.data.objects.new(n2, m2); bpy.context.collection.objects.link(l)
    l.data.materials.append(M["lumen"]); l.location = (x, 0, 0); l.rotation_euler = (math.radians(90), 0, 0)
    for q in (o, l):
        for p in q.data.polygons: p.use_smooth = True
    return o, l
anel("Fatia_Normal", 3.5, 1.1, 2.0, "paredeN", 400.0); anel("Fatia_Inflamada", 7.5, 3.4, 2.0, "parede", 430.0)
# centraliza no ceco, escala 1/57, exporta
for o in bpy.data.objects:
    if o.type == "MESH":
        o.location = Vector((o.location.x - (C[0] if o.name.startswith("Fatia") is False else 0), o.location.y - (C[1] if not o.name.startswith("Fatia") else 0), o.location.z - (C[2] if not o.name.startswith("Fatia") else 0)))
bpy.context.view_layer.update()
for o in bpy.data.objects:
    if o.type == "MESH":
        o.select_set(True)
bpy.ops.object.select_all(action="SELECT")
for o in bpy.data.objects:
    if o.type == "MESH": o.scale = (ESC, ESC, ESC); o.location = o.location * ESC
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "orgaos-apendice.glb"), export_format="GLB", export_yup=True, use_selection=False)
print("OK", len(bpy.data.objects))
# prévias
cam = bpy.data.cameras.new("c"); cam.clip_end = 100; co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera = co
sun = bpy.data.lights.new("s", "SUN"); sun.energy = 3.5; so = bpy.data.objects.new("s", sun); bpy.context.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(30))
bpy.context.scene.world = bpy.data.worlds.new("w"); bpy.context.scene.world.color = (0.04, 0.29, 0.31)
sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x = 1000; sc.render.resolution_y = 1000
def foto(nome, dist, mostrar):
    pts = []
    for o in bpy.data.objects:
        if o.type == "MESH":
            vis = any((o.name == h[:-1]) if h.endswith(".") else o.name.startswith(h) for h in mostrar); o.hide_render = not vis
            if vis: pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c = (mn + mx) / 2; r = (mx - mn).length
    co.location = c + Vector((0, -r * dist, r * 0.12)); co.rotation_euler = (c - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(PREV, nome); bpy.ops.render.render(write_still=True)
foto("ap-tudo.png", 0.85, ["Ceco", "Colon_Ascendente", "Apendice."])
foto("ap-normal-inflamado.png", 1.6, ["Apendice_Inflamado"])
foto("ap-fatias.png", 1.6, ["Fatia"])
