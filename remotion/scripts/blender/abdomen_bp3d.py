# Demais órgãos do tronco do Ep. 06 (apendicite) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science).
# Ver docs/licencas-modelos.md. Gera public/modelos/apendicite06/orgaos-abdomen.glb no MESMO sistema do orgaos-apendice.glb
# (apendice_bp3d.py): mesmo importador de OBJ, origem no centro da caixa do ceco (FJ2599), 1 unidade = 57 mm.
# Roda (na pasta remotion/):
#   blender -b --factory-startup --python scripts/blender/abdomen_bp3d.py -- <pasta partof .obj> <pasta isa .obj (baço FJ2561)>
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
D = args[0]
D_ISA = args[1] if len(args) > 1 else D
SAIDA = os.path.abspath("public/modelos/apendicite06")
PREV = os.path.abspath("out/ep06")
ESC = 1 / 57.0
bpy.ops.wm.read_factory_settings(use_empty=True)

hexc = lambda h: tuple(((int(h.lstrip("#")[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(n, c, r=0.55):
    m = bpy.data.materials.new(n); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(c), 1); b.inputs["Roughness"].default_value = r
    return m

# cores de tecido suaves (sem vermelho-sangue); o TSX pode reajustar
CORES = {
    "Figado": "#b86e6e", "Vesicula": "#9cc59a", "Estomago": "#e8a8a0", "Esofago": "#e3b0a4",
    "Duodeno": "#f0c2b4", "Delgado": "#f3c9bb", "Delgado_SobreCeco": "#f3c9bb", "Pancreas": "#ecd09a", "Baco": "#a8707e",
    "Rim_D": "#b98466", "Rim_E": "#b98466", "Bexiga": "#f1e2c8", "Pulmao_D": "#f0c6c6", "Pulmao_E": "#f0c6c6",
    "Coracao": "#c98080", "Diafragma": "#d9a8a0", "Costelas": "#f4efe2",
}
M = {k: mat(k, v) for k, v in CORES.items()}

def importa(caminho):
    bpy.ops.wm.obj_import(filepath=caminho)
    return bpy.context.selected_objects[0]

def limpa(o, dist=0.05):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

def junta(objs, nome):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nome; o.data.name = nome
    return o

def modif(o, tipo, **kw):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("m", tipo)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)

def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def reduz(o, alvo):
    t = tris(o)
    if t > alvo: modif(o, "DECIMATE", ratio=alvo / t)

def finaliza(o, nome, alvo, voxel=None, suaviza=0):
    """voxel: funde as peças numa casca fechada (sem buracos, sem tubos internos); depois decima e alisa."""
    limpa(o)
    if voxel:
        modif(o, "REMESH", mode="VOXEL", voxel_size=voxel, adaptivity=0.0)
        if suaviza: modif(o, "SMOOTH", factor=0.6, iterations=suaviza)
    if tris(o) < alvo / 2:  # malhas grossas do BP3D (estômago, bexiga, baço...): um nível de subdivisão, senão as bordas ficam serrilhadas
        modif(o, "SUBSURF", levels=1, render_levels=1)
    reduz(o, alvo)
    limpa(o, 0.01)
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.clear(); o.data.materials.append(M[nome])
    return o

def fjs(lista, pasta=D):
    return [importa(os.path.join(pasta, f + ".obj")) for f in lista]

faixa = lambda a, b, pula=(): ["FJ%d" % i for i in range(a, b + 1) if i not in pula]

# referência: centro da caixa do ceco, igual ao apendice_bp3d.py
ceco = importa(os.path.join(D, "FJ2599.obj")); ap = importa(os.path.join(D, "FJ2565.obj"))
def caixa(o):
    p = np.array([list(o.matrix_world @ Vector(v)) for v in o.bound_box]); return p.min(0), p.max(0)
mn, mx = caixa(ceco); C = (mn + mx) / 2
# pontos do ceco e do apêndice (no Blender: x = esquerda, −Y = cima, −Z = frente). O apêndice pesa 3x (é o protagonista).
mundo = lambda o: [list(o.matrix_world @ v.co) for v in o.data.vertices]  # o importador de OBJ põe a troca de eixos no objeto
ALVO = np.array(mundo(ceco)[::4] + mundo(ap) * 3)
bpy.data.objects.remove(ceco); bpy.data.objects.remove(ap)

def cobre(o, raio=7.0):
    """Fração dos pontos do ceco/apêndice que a alça `o` tapa vista de frente (passa a menos de `raio` mm na tela e está na frente)."""
    from mathutils.kdtree import KDTree
    V = np.array(mundo(o))
    kd = KDTree(len(V))
    for i, p in enumerate(V): kd.insert((p[0], p[1], 0.0), i)
    kd.balance()
    n = 0
    for p in ALVO:
        if any(V[i][2] < p[2] - 2.0 for (_, i, _) in kd.find_range((p[0], p[1], 0.0), raio)): n += 1
    return n / len(ALVO)

orgaos = []
# intestino delgado: duodeno; jejuno e íleo por alças (cada FJ é um trecho). O fim do íleo (FJ2599) já está no ceco do outro GLB.
orgaos.append(finaliza(junta(fjs(["FJ2573"]), "Duodeno"), "Duodeno", 6000))
alcas = fjs(faixa(2606, 2628) + faixa(2574, 2605, pula=(2599,)))
sobre, resto = [], []
for o in alcas:
    limpa(o)
    c = cobre(o)
    print("ALCA %s cobre %.3f" % (o.name, c))
    (sobre if c > 0.02 else resto).append(o)
print("ALCAS sobre o ceco:", [o.name for o in sobre])
orgaos.append(finaliza(junta(resto, "Delgado"), "Delgado", 40000))
if sobre: orgaos.append(finaliza(junta(sobre, "Delgado_SobreCeco"), "Delgado_SobreCeco", 8000))

orgaos.append(finaliza(junta(fjs(["FJ2564"]), "Estomago"), "Estomago", 6000))
orgaos.append(finaliza(junta(fjs(["FJ2563"]), "Esofago"), "Esofago", 2000))
orgaos.append(finaliza(junta(fjs(["FJ2409", "FJ2816"] + faixa(2818, 2824)), "Figado"), "Figado", 14000, voxel=2.5, suaviza=4))
orgaos.append(finaliza(junta(fjs(["FJ2817"]), "Vesicula"), "Vesicula", 2000))
orgaos.append(finaliza(junta(fjs(["FJ1895", "FJ1896", "FJ2629", "FJ2630"]), "Pancreas"), "Pancreas", 4000, voxel=2.0, suaviza=3))
orgaos.append(finaliza(junta(fjs(["FJ3147"]), "Rim_D"), "Rim_D", 3000))
orgaos.append(finaliza(junta(fjs(["FJ3145"]), "Rim_E"), "Rim_E", 3000))
orgaos.append(finaliza(junta(fjs(["FJ3149"]), "Bexiga"), "Bexiga", 3000))
baco = os.path.join(D_ISA, "FJ2561.obj")
if os.path.exists(baco):
    orgaos.append(finaliza(junta([importa(baco)], "Baco"), "Baco", 3000))

def elementos(nome_conceito):
    linhas = open(os.path.join(os.path.dirname(os.path.dirname(D)), "partof_element_parts.txt"), encoding="utf-8").read().splitlines()[1:]
    return sorted({l.split("\t")[2] for l in linhas if l.split("\t")[1] == nome_conceito})
def so_a_maior_casca(o):
    """Apaga as cascas soltas menores (bolhas internas do volume), que apareceriam através do véu translúcido."""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    visto, partes = set(), []
    for v in bm.verts:
        if v.index in visto: continue
        pilha, parte = [v], []
        visto.add(v.index)
        while pilha:
            a = pilha.pop(); parte.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in visto: visto.add(b.index); pilha.append(b)
        partes.append(parte)
    partes.sort(key=len, reverse=True)
    bmesh.ops.delete(bm, geom=[v for p in partes[1:] for v in p], context="VERTS")
    bm.to_mesh(o.data); bm.free()

def envelope(o, raio, voxel, encolhe=0.0):
    """O BodyParts3D 4.0 não tem a superfície dos pulmões, só a árvore dos brônquios. O pulmão é o envelope dela: cada ponto da árvore
    vira uma esfera de `raio` mm (os brônquios terminam a ~1 a 2 cm da pleura), fundidas num volume e reconvertidas em malha."""
    g = bpy.data.node_groups.new("envelope", "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = g.nodes; ent = N.new("NodeGroupInput"); sai = N.new("NodeGroupOutput")
    mp = N.new("GeometryNodeMeshToPoints"); pv = N.new("GeometryNodePointsToVolume"); vm = N.new("GeometryNodeVolumeToMesh")
    mp.mode = "VERTICES"; mp.inputs["Radius"].default_value = raio
    pv.inputs["Resolution Mode"].default_value = "Size"; pv.inputs["Voxel Size"].default_value = voxel; pv.inputs["Radius"].default_value = raio
    vm.inputs["Resolution Mode"].default_value = "Size"; vm.inputs["Voxel Size"].default_value = voxel
    L = g.links
    L.new(ent.outputs[0], mp.inputs["Mesh"]); L.new(mp.outputs[0], pv.inputs["Points"]); L.new(pv.outputs[0], vm.inputs["Volume"]); L.new(vm.outputs[0], sai.inputs[0])
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("env", "NODES"); m.node_group = g
    bpy.ops.object.modifier_apply(modifier=m.name)
    so_a_maior_casca(o)
    modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=25, use_volume_preserve=True)
    if encolhe:  # fechamento: incha muito (fecha os vãos entre os brônquios) e depois encolhe a casca de volta
        modif(o, "DISPLACE", strength=-encolhe, mid_level=0.0, direction="NORMAL")
        modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=15, use_volume_preserve=True)
    return o
for lado, conceito in (("Pulmao_D", "right lung"), ("Pulmao_E", "left lung")):
    o = junta(fjs(elementos(conceito)), lado); limpa(o)
    orgaos.append(finaliza(envelope(o, 24.0, 3.0, encolhe=9.0), lado, 9000))
# coração: as peças (câmaras, paredes, coronárias) deixam aberturas; um envelope fino (5 mm) fecha a casca
o = junta(fjs(elementos("heart")), "Coracao"); limpa(o)
orgaos.append(finaliza(envelope(o, 5.0, 1.5), "Coracao", 7000))
# Diafragma (FJ3131) e costelas (rib cage) ficaram de fora: vistos de frente, a cúpula do diafragma cobre o fígado e o estômago e
# as costelas riscam o tronco todo; nenhum dos dois ajuda a história do apêndice.

# centraliza no ceco e escala 1/57 (igual ao apendice_bp3d.py: transforma o objeto, não a malha)
for o in orgaos:
    o.location = (o.location - Vector(C)) * ESC
    o.scale = (ESC, ESC, ESC)
bpy.context.view_layer.update()
tot = 0
for o in orgaos:
    p = np.array([list(o.matrix_world @ Vector(v)) for v in o.bound_box])
    a, b = p.min(0), p.max(0)
    # eixos do GLB (como o three.js lê): gx = X, gy = Z (para trás), gz = −Y (para cima)
    print("ORG %-18s tris %6d  gx[%6.2f,%6.2f] gy[%6.2f,%6.2f] gz[%6.2f,%6.2f]" % (o.name, tris(o), a[0], b[0], a[2], b[2], -b[1], -a[1]))
    tot += tris(o)
print("TOTAL tris", tot)
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "orgaos-abdomen.glb"), export_format="GLB", export_yup=True, use_selection=False,
                          export_normals=True, export_texcoords=False)
print("OK", os.path.getsize(os.path.join(SAIDA, "orgaos-abdomen.glb")))
