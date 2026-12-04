"""Lista as peças do rosto (nariz, narinas, cílios, pálpebras) com suas formas e quanto cada forma move a peça.
Só lê. Rodar: blender -b out/X.blend -P face_parts.py"""
import bpy
for o in sorted(bpy.data.objects, key=lambda o: o.name):
    if o.type != 'MESH':
        continue
    n = o.name.lower()
    if not any(k in n for k in ('nose', 'nostril', 'lash', 'lid', 'plate', 'brow')):
        continue
    sk = o.data.shape_keys
    moves = []
    if sk:
        base = sk.key_blocks[0].data
        for k in sk.key_blocks[1:]:
            mx = max((k.data[i].co - base[i].co).length for i in range(len(base)))
            if mx > 1e-5:
                moves.append(f'{k.name}:{mx * 1000:.1f}mm')
    print('PART', o.name, 'verts', len(o.data.vertices), 'dims', tuple(round(d, 4) for d in o.dimensions), 'mods', [m.type for m in o.modifiers], 'keys', moves)
