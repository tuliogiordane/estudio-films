"""Renderiza as referências do .blend da Bel aberto no Blender."""

import math
from pathlib import Path
from zipfile import ZipFile

import bpy
import numpy as np
from mathutils import Vector


VIEWS = (
    ('01-frente', 0),
    ('02-frente-esquerda', 45),
    ('03-perfil-esquerdo', 90),
    ('04-costas-esquerda', 135),
    ('05-costas', 180),
    ('06-costas-direita', 225),
    ('07-perfil-direito', 270),
    ('08-frente-direita', 315),
)


def render(scene, angle, target, scale, size, output):
    angle = math.radians(angle)
    target = Vector(target)
    camera = scene.camera
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = scale
    camera.location = target + Vector((3 * math.sin(angle), -3 * math.cos(angle), 0))
    camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)


def sheet(paths, output):
    tiles = []
    for path in paths:
        image = bpy.data.images.load(str(path))
        width, height = image.size
        tile = np.empty(width * height * 4, dtype=np.float32)
        image.pixels.foreach_get(tile)
        tiles.append(tile.reshape(height, width, 4))
        bpy.data.images.remove(image)

    gap = 8
    board = np.empty((2 * height + gap, 4 * width + 3 * gap, 4), dtype=np.float32)
    board[:] = (0.035, 0.10, 0.11, 1)
    for index, tile in enumerate(tiles):
        row, col = divmod(index, 4)
        y = (1 - row) * (height + gap)
        x = col * (width + gap)
        board[y:y + height, x:x + width] = tile
    image = bpy.data.images.new('Tia Bel · oito vistas', width=board.shape[1], height=board.shape[0], alpha=True)
    image.pixels.foreach_set(board.ravel())
    image.filepath_raw = str(output)
    image.file_format = 'PNG'
    image.save()


def main():
    output = Path(bpy.data.filepath).parent / 'referencias'
    output.mkdir(exist_ok=False)
    body_dir = output / 'angulos-do-corpo'
    body_dir.mkdir()
    scene = bpy.context.scene
    scene.cycles.use_denoising = True
    scene.cycles.samples = 12
    render(scene, 0, (0, -0.060, 1.487), 0.61, (820, 1020), output / 'Tia-Bel-rosto-frontal.png')
    scene.cycles.samples = 6
    paths = []
    for name, angle in VIEWS:
        path = body_dir / f'{name}.png'
        render(scene, angle, (0, -0.020, 0.863), 1.90, (460, 700), path)
        paths.append(path)
    sheet(paths, output / 'Tia-Bel-corpo-oito-angulos.png')
    with ZipFile(output / 'Tia-Bel-angulos-individuais.zip', 'w') as archive:
        for path in paths:
            archive.write(path, arcname=path.name)
        assert archive.testzip() is None


if __name__ == '__main__':
    main()
