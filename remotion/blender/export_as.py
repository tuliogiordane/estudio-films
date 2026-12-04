"""Exporta um .blend de out/ para public/cast3d/<destino>.glb sem regravar o .blend (chão/luz/câmera fora, formas de rosto zeradas).
Rodar: blender -b -P export_as.py -- <origem sem .blend> <destino sem .glb> [<origem> <destino> ...]"""
import bpy, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.normpath(os.path.join(HERE, '..', 'public', 'cast3d'))
args = sys.argv[sys.argv.index('--') + 1:]
for src, dst in zip(args[0::2], args[1::2]):
    out = os.path.join(DEST, dst + '.glb')
    if os.path.exists(out):
        raise SystemExit(f'JA_EXISTE {out} (não sobrescrevo)')
    bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', src + '.blend'))
    for o in list(bpy.data.objects):
        if o.name in ('Floor', 'ContactShadow') or o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o, do_unlink=True)
    # malhas muito densas (ex.: cabelo do Pipo, 366 mil pontos) ficam mais leves só no GLB: Decimate antes do Armature
    MAXV = int(os.environ.get('GLB_MAXV', '60000'))
    dg = bpy.context.evaluated_depsgraph_get()
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and not o.data.shape_keys]:
        n = len(o.evaluated_get(dg).data.vertices)
        if n > MAXV:
            d = o.modifiers.new('GLBDecimate', 'DECIMATE')
            d.ratio = MAXV / n
            while o.modifiers[0] != d:
                bpy.ops.object.modifier_move_up({'object': o}, modifier=d.name) if False else o.modifiers.move(o.modifiers.find(d.name), 0)
            print('DECIMATE', o.name, n, '->', round(d.ratio, 3))
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 0.0
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                              export_animations=False, export_skins=True, export_morph=True, export_morph_normal=False,
                              export_cameras=False, export_lights=False)
    print('EXPORTED', src, '->', dst, round(os.path.getsize(out) / 1e6, 2), 'MB')
