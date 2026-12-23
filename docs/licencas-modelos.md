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

## BodyParts3D no Ep. 13 (Craniotomia acordada / cérebro)
- Mesma fonte e licença acima (CC BY 4.0, © The Database Center for Life Science; conferida em 2026-12-10). Peças do hemisfério cerebral ESQUERDO, extraídas em 2026-12-16 do `partof_BP3D_4.0_obj_99.zip` já baixado (originais fora do repositório, em `_baixados/bp3d/obj/cerebro13/`):
  - Superfície do córtex esquerdo (FJ1758), usada como base.
  - Giros esquerdos: frontal superior (FJ1833), frontal médio (FJ1787), frontal inferior (FJ1744, área da fala), pré-central (FJ1800, faixa motora), pós-central (FJ1797, faixa sensitiva), supramarginal (FJ1841), angular (FJ1732), lóbulo parietal superior (FJ1835), lobo occipital (FJ1791), temporal médio (FJ1789), temporal inferior (FJ1746).
- Gerado por `remotion/scripts/blender/cerebro_bp3d.py` em `remotion/public/modelos/cerebro13/cerebro-esquerdo.glb` (malhas decimadas e suavizadas, base encolhida 0,6 mm, centralizadas e em escala, por nós). Na maquete de camadas o lado direito é o espelho do esquerdo (não é a anatomia do lado direito).
- Crédito na descrição (PT e EN): "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"

## BodyParts3D nos Eps. 14 (Transplante de rim) e 15 (Vesícula)
- Mesma fonte e licença acima (CC BY 4.0, © The Database Center for Life Science). Peças extraídas em 2026-12-16 do `partof_BP3D_4.0_obj_99.zip` já baixado (originais fora do repositório, em `_baixados/bp3d/obj/ep14_15/`); o baço (FJ2561) vem do `isa_BP3D_4.0_obj_99.zip` (em `_baixados/bp3d/obj/isa/`).
- Gerado por `remotion/scripts/blender/tronco_nico_bp3d.py` (modos `rim14` e `vesicula15`): malhas decimadas, fígado e pâncreas fundidos por voxel, posicionadas no corpo do Nico (`nico_v4`) por nós.
- **Ep. 14** → `remotion/public/modelos/rim14/anatomia.glb` (+ `anatomia.json`):
  - Urinário: rim direito (FJ3147), rim esquerdo (FJ3145), ureter direito (FJ3146), ureter esquerdo (FJ3144), bexiga (FJ3149).
  - Vasos: aorta abdominal (FJ1932); veia cava inferior (FJ3441, FJ3659); ilíacas comuns, artéria (FJ3565 D, FJ3464 E) e veia (FJ3566 D, FJ3465 E); ilíacas internas (FJ3569, FJ3468); ilíacas externas, artéria (FJ3567 D, FJ3466 E) e veia (FJ3568 D; FJ3484, FJ3522 a FJ3524 E); femorais (FJ2143 D, FJ2074 E; cortadas abaixo da coxa por nós).
  - Ossos: ossos do quadril (FJ3152 D, FJ3288 E); sacro (FJ3393); vértebras L1 a L5 (FJ3157, FJ3159, FJ3162, FJ3165, FJ3168) e discos (FJ3212, FJ3214 a FJ3217); T10 a T12 (FJ3154 a FJ3156); costelas 1 a 12 (FJ3225 a FJ3236; FJ3330 a FJ3332, FJ3334, FJ3336, FJ3338, FJ3340, FJ3342, FJ3344, FJ3346 a FJ3348); esterno, manúbrio, xifoide e cartilagens costais (FJ3153, FJ3178, FJ3290, FJ3239, FJ3242, FJ3245, FJ3248, FJ3251, FJ3254, FJ3255, FJ3333, FJ3335, FJ3337, FJ3339, FJ3341, FJ3343, FJ3345).
  - Vísceras (véu): fígado (FJ2409, FJ2816, FJ2818 a FJ2824), vesícula (FJ2817), estômago (FJ2564), duodeno (FJ2573), pâncreas (FJ1895, FJ1896, FJ2629, FJ2630), jejuno (FJ2606 a FJ2628), íleo (FJ2574 a FJ2605 menos FJ2599), ceco e cólon (FJ2599, FJ2566, FJ2572, FJ2567, FJ2571), baço (FJ2561).
  - Feitos por nós (não são BodyParts3D): rim novo (cópia girada do rim direito FJ3147), artéria, veia e ureter do rim novo, veias femorais (seguem a artéria femoral).
- **Ep. 15** → `remotion/public/modelos/vesicula15/biliar.glb` (+ `biliar.json`): vesícula (FJ2817), ducto cístico (FJ3080), ducto hepático comum (FJ3079, usado também como colédoco até o duodeno), ductos hepáticos direito e esquerdo (FJ3123, FJ3096), duodeno (FJ2573), fígado, pâncreas, estômago, intestino delgado e cólon (mesmos ids do Ep. 14). Feitos por nós: bile (fio, nível e bolinha) e o achatamento prancha → mapa.
- Crédito na descrição dos dois vídeos (PT e EN): "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"

## BodyParts3D nos Eps. 16 (Transplante de coração), 17 (Transplante de cabelo) e 12 (Hérnia inguinal)
- Mesma fonte e licença acima (CC BY 4.0, © The Database Center for Life Science). Peças extraídas em 2026-12-17 do `partof_BP3D_4.0_obj_99.zip` já baixado (originais fora do repositório, em `_baixados/bp3d/obj/lote/`; o intestino reaproveita `_baixados/bp3d/obj/ep14_15/`).
- Gerado por `remotion/scripts/blender/lote_16_17_12_bp3d.py` (modos `coracao16`, `cabelo17`, `hernia12`): malhas decimadas e encaixadas por nós no corpo do personagem de cada episódio.
- **Ep. 16** → `remotion/public/modelos/coracao16/torax.glb` (+ `torax.json`), no corpo do Zeca (`zeca_v3`):
  - Coração: as 83 peças do conceito "heart" (envelope de 5 mm feito por nós).
  - Pulmões: peças dos conceitos "right lung" e "left lung" (superfície reconstruída por nós como envelope da árvore brônquica).
  - Vasos: aorta ascendente (FJ3413) e arco (FJ3411); tronco pulmonar (FJ2966) e as artérias pulmonares direita e esquerda (a peça mais próxima de cada conceito); veia cava superior (FJ3645); veia cava inferior (FJ3441, FJ3659; cortada 35 mm abaixo do coração); as quatro veias pulmonares (conceitos "right/left superior/inferior pulmonary vein", a peça mais próxima do coração).
  - Traqueia (FJ2541); diafragma (FJ3131); gaiola torácica (conceito "rib cage"); esterno, manúbrio e xifoide (FJ3153, FJ3178, FJ3290); cartilagens costais (FJ3239, FJ3242, FJ3245, FJ3248, FJ3251, FJ3254, FJ3255, FJ3333, FJ3335, FJ3337, FJ3339, FJ3341, FJ3343, FJ3345).
  - Feitos por nós (não são BodyParts3D): o "lugar vazio", o coração do doador (mesma malha recolorida), máquina coração-pulmão, tubos, pontos de sutura.
- **Ep. 17** → `remotion/public/modelos/cabelo17/cranio.glb` (+ `cranio.json`), na cabeça do Nico (`nico_v4`): frontal (FJ3200), parietais (FJ3380, FJ3274), occipital (FJ3309), temporais (FJ3386, FJ3281).
  - Feitos por nós: couro cabeludo em corte (epiderme, derme, gordura, folículos, glândulas sebáceas, fios), fios plantados, entradas, névoa de DHT.
- **Ep. 12** → `remotion/public/modelos/hernia12/bacia.glb` (+ `bacia.json`), no corpo do Pipo (`pipo_v3`): ossos do quadril (FJ3152 D, FJ3288 E), sacro (FJ3393), vértebras L4 e L5 (FJ3165, FJ3168), oblíquo externo (FJ1452 e o espelho FJ1452M; no GLB, mas escondido no vídeo), jejuno e íleo (FJ2606 a FJ2628, FJ2574 a FJ2605 menos FJ2599), ceco e cólon (FJ2599, FJ2566, FJ2572, FJ2567, FJ2571).
  - Feitos por nós: parede de blocos (parede da barriga), canal inguinal, portinha, alça bege, ponto menta. Sem genitais: o recorte termina acima deles.
- Crédito na descrição dos três vídeos (PT e EN): "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"

## BodyParts3D nos Eps. 18 (Bariátrica), 19 (Amígdalas) e 11 (Prótese de joelho)
- Mesma fonte e licença acima (CC BY 4.0, © The Database Center for Life Science). Peças extraídas em 2026-12-17 do `partof_BP3D_4.0_obj_99.zip` já baixado (originais fora do repositório, em `_baixados/bp3d/obj/lote18_19_11/`).
- Gerado por `remotion/scripts/blender/lote_18_19_11_bp3d.py` (modos `bariatrica18`, `amigdalas19`, `joelho11`): malhas decimadas; cortes e peças derivadas feitos por nós no Blender.
- **Ep. 18** → `remotion/public/modelos/bariatrica18/estomago.glb` (+ `estomago.json`), modelo solto (fora do corpo): estômago (FJ2564), esôfago (FJ2563; cortado 75 mm acima da cárdia), duodeno (FJ2573).
  - Derivados do estômago por nós: a manga (corte ao longo da pequena curvatura), a parte que sai, a bolsinha do bypass e o resto do estômago.
  - Feitos por nós (não são BodyParts3D): jejuno, alça em Y (alça da bolsinha, ramo do duodeno e canal comum), bolinhas de comida, linha menta de corte.
- **Ep. 19** → `remotion/public/modelos/amigdalas19/garganta.glb` (+ `garganta.json`), diorama da boca: língua (FJ2761), palato mole (FJ2748, FJ2760; FJ2741 e FJ2753 extraídos mas fora do GLB final), úvula (FJ2762), mandíbula (FJ3289; no GLB, não usada no vídeo).
  - Feitos por nós: as amígdalas palatinas (o BodyParts3D 4.0 não tem), parede do fundo da garganta, céu da boca duro, lábios e dentes, perfil da passagem de ar e o fio menta do ar.
- **Ep. 11** → `remotion/public/modelos/joelho11/joelho.glb` (+ `joelho.json`), no joelho direito da Vó Nena (`nena_v4`): fêmur direito (FJ3365; cortado 150 mm acima da articulação), tíbia direita (FJ3387), fíbula direita (FJ3366), patela direita (FJ3381).
  - Derivados por nós: tíbia cortada e a fatia de cima que sai.
  - Feitos por nós: cartilagem (lisa e gasta), capa de metal do fêmur, bandeja de metal da tíbia, plástico do meio.
- Crédito na descrição dos três vídeos (PT e EN): "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"

## BodyParts3D nos Eps. 20 (Amígdalas, a cirurgia), 21 (Ponte de safena) e 22 (Rinoplastia)
- Mesma fonte e licença acima (CC BY 4.0, © The Database Center for Life Science). Peças extraídas em 2026-12-17 do `partof_BP3D_4.0_obj_99.zip` e do `isa_BP3D_4.0_obj_99.zip` já baixados (originais fora do repositório, em `_baixados/bp3d/obj/lote20_21_22/`; o coração reaproveita `_baixados/bp3d/obj/lote/`).
- Gerado por `remotion/scripts/blender/lote_20_21_22_bp3d.py` (modos `coracao21`, `perna21`, `nariz22`): malhas decimadas; cortes e deformações feitos por nós no Blender.
- **Ep. 20** → reaproveita `remotion/public/modelos/amigdalas19/garganta.glb` do Ep. 19 (língua FJ2761, palato mole FJ2748/FJ2760, úvula FJ2762). Nenhuma peça nova.
  - Feitos por nós: amígdalas em forma de amêndoa com criptas, o caminho de saída pela boca, o leito liso e fechado depois.
- **Ep. 21** → `remotion/public/modelos/ponte21/coracao.glb` (+ `coracao.json`), maquete do coração: peças do conceito "heart" (envelope de 5 mm feito por nós), artérias coronárias (FMA50040, FMA50039, descendente anterior FMA3862, tronco FJ2737), veias cardíacas (FJ2655, FJ2656, FJ2724, FJ2727, FJ2728, FJ2729, FJ2731), aorta (FJ3413, FJ3411), tronco pulmonar (FJ2966), veia cava superior (FJ3645).
  - Derivados por nós: a descendente anterior estreitada (estado "artéria estreita") e os vasos empurrados para fora do envelope do músculo.
  - Feitos por nós: a ponte (enxerto) da aorta até a descendente anterior, a placa, as bolinhas do sangue, o carrinho e a cancela.
- **Ep. 21** → `remotion/public/modelos/ponte21/perna.glb` (+ `perna.json`), na perna direita da Vó Nena (`nena_v4`): fêmur direito (FJ3365), patela direita (FJ3381), tíbia direita (FJ3387), fíbula direita (FJ3366), veia safena magna direita (FJ2145), veia femoral direita (FJ2144), veia poplítea direita (FJ2171).
  - Derivados por nós: veias engrossadas para ler na lente, cortadas no tornozelo, na virilha e no joelho; o trecho da coxa que "sai".
- **Ep. 22** → `remotion/public/modelos/rinoplastia22/nariz.glb` (+ `nariz.json`), diorama do nariz: cartilagem do septo (FJ2557), vômer (FJ3395), lâmina perpendicular do etmoide (fatia do meio de FJ3199), ossos nasais (FJ3378, FJ3272), cartilagens laterais (FJ2558, FJ2556), cartilagens alares (FJ2554, FJ2555), cornetos inferiores (FJ3369, FJ3263), maxilas (FJ3375, FJ3269; cortadas em volta da cavidade).
  - Derivados por nós: o septo torto (desvio em C para a esquerda do paciente, sem encostar no corneto) e os corredores do ar.
  - Feitos por nós: bolinhas de ar, placas MÃO ÚNICA/DUPLA, marcas dos cortes por dentro. Os adereços da Bel (`rinoplastia22/bel_aderecos.glb`: tala, arroxeado, alça da câmera) são nossos, moldados na malha do `bel_v15`.
- Crédito na descrição dos três vídeos (PT e EN): "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"
