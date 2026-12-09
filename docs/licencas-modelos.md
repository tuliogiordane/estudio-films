# Licenças de modelos 3D

## BodyParts3D (corpo humano do Ep. 03 – Stent)
- Fonte: BodyParts3D, The Database Center for Life Science (DBCLS), https://lifesciencedb.jp/bp3d/
- Licença: Creative Commons Atribuição 4.0 Internacional (CC BY 4.0) — uso comercial permitido, exige crédito, sem share-alike (verificado em 2026-12-08).
- Uso: pele, ossos, músculos, vasos e coração importados por `remotion/scripts/blender/braco_bp3d.py`, reduzidos (decimação) e exportados em `remotion/public/modelos/stent03/corpo.glb`. Os arquivos originais ficam fora do repositório.
- Crédito obrigatório na descrição dos vídeos (PT e EN):
  "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"

## BodyParts3D no Ep. 06 (Apendicite)
- Mesma fonte e licença acima (CC BY 4.0). Peças usadas (partof_BP3D_4.0_obj_99, baixadas em 2026-12-09, originais fora do repositório): apêndice (FJ2565), ceco (FJ2599), cólon ascendente (FJ2566), transverso (FJ2572), descendente (FJ2567) e reto (FJ2571).
- Gerado por `remotion/scripts/blender/apendice_bp3d.py` em `remotion/public/modelos/apendicite06/orgaos-apendice.glb` (inclui apêndice inflamado e fatias do tubo, feitos por nós).
- Demais órgãos do tronco (cena 4 em diante; mesma fonte e licença, baixados em 2026-12-09 em `_baixados/bp3d/`, fora do repositório), gerados por `remotion/scripts/blender/abdomen_bp3d.py` em `remotion/public/modelos/apendicite06/orgaos-abdomen.glb` (mesmo sistema de coordenadas do `orgaos-apendice.glb`; malhas decimadas, e algumas fundidas por voxel, por nós):
  - De `partof_BP3D_4.0_obj_99.zip`: duodeno (FJ2573); jejuno (FJ2606 a FJ2628); íleo (FJ2574 a FJ2605, menos FJ2599, que é o ceco com o fim do íleo e já está no outro GLB); estômago (FJ2564); esôfago (FJ2563); fígado, parênquima por segmentos (FJ2409, FJ2816, FJ2818 a FJ2824); vesícula biliar (FJ2817); pâncreas (FJ1895, FJ1896, FJ2629, FJ2630); rim direito (FJ3147); rim esquerdo (FJ3145); bexiga (FJ3149); coração (as 83 peças do conceito "heart" no `partof_element_parts.txt`; a lista exata sai do próprio arquivo, o script a lê de lá); pulmões (todas as peças dos conceitos "right lung" e "left lung", 156 + 124, que no BodyParts3D 4.0 são a árvore dos brônquios e segmentos: a superfície do pulmão foi reconstruída por nós como envelope dessa árvore).
  - De `isa_BP3D_4.0_obj_99.zip` (baixado do mesmo site oficial, só porque o baço não existe no pacote partof): baço (FJ2561).
- Crédito na descrição: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"
