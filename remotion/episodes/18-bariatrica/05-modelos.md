# Ep. 18 (bariátrica: manga e bypass): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Nada de voz, imagem de IA ou créditos gastos. `Root.tsx` não foi mexido.

## O que foi criado

| Arquivo | O que é |
|---|---|
| `scripts/blender/lote_18_19_11_bp3d.py` (modo `bariatrica18`) | Gera o estômago do BodyParts3D e os cortes. Uso: `blender -b --factory-startup --python scripts/blender/lote_18_19_11_bp3d.py -- bariatrica18 ../_baixados/bp3d/obj/lote18_19_11` |
| `public/modelos/bariatrica18/estomago.glb` + `.json` | Estomago, Esofago, Duodeno (BP3D) + Manga, MangaSai, Bolsinha, Resto (cortes nossos). JSON: cárdia, piloro, fim do duodeno, topo do esôfago, fundo da bolsinha, meio da manga, linha da manga, pequena curvatura |
| `src/episodes/bariatrica18/text.ts` | Todos os textos PT/EN (chaves da decupagem + `pedido`) |
| `src/episodes/bariatrica18/Estomago.tsx` | Estômago com estados (manga, separa, sai, linha, bypass, liga, apaga, comida, pulso); jejuno e alça em Y nossos; `EstomagoNaMesa` |
| `src/episodes/bariatrica18/Consultorio.tsx` | Consultório de blocos, mesa, cadeiras; Nico e Lupa sentados (mãos no tampo por IK; Lupa com a lupa por `segurarLupa`) |
| `src/episodes/bariatrica18/Adesivos18.tsx` | Pedido de cirurgia (vira lista), cartões MANGA/BYPASS, porta "quarto de hóspedes" |
| `src/episodes/bariatrica18/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep18-Modelos`) |

## Conferência do bypass (ramo em Y)

Antes de modelar, conferido nas fontes (NIDDK e MedlinePlus, ver `sources/`): bolsinha no alto ligada a uma alça do jejuno; o duodeno, que segue preso ao resto do estômago, desce e se liga mais abaixo nessa alça, formando o Y. É assim que está no `Estomago.tsx` (`ALCA_BOLSA`, `RAMO_DUODENO`, `CANAL_COMUM`).

## Quadros de teste (`out/ep18/`)

capa-pt, capa-en, depende-2, inteiro-3, manga-4, caminho-5, eaoutra-6, bypass-7, liga-8, restopergunta-9, resto-10, piada-11, piada-11-en, mas-12, maos-13, cta-15, fecho-16, cartao-pt, cartao-en.

## Pontos fracos / dúvidas

- A alça da bolsinha passa na frente do resto do estômago (antecólica, escolha nossa para ler melhor); jejuno e tubos do Y são nossos, lisos, sem forma real de intestino.
- caminho-5 (plongée) mostra mais o jejuno que o estômago; a montagem pode preferir o enquadramento do manga-4.
- capa: a Lupa fica um pouco cortada na direita.
- cta-15: braço do Nico reto para cima (aceno simples).
- Nada que ridicularize corpo: o Nico aparece só sentado, vestido, sem foco na barriga.
