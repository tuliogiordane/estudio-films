# Ep. 17 — Transplante de cabelo · Modelagem (05)

Opus, 2026-12-17. Produção em lote: dúvidas no `08-revisao-do-tulio.md`.

## Anatomia

- Crânio do BodyParts3D: `scripts/blender/lote_16_17_12_bp3d.py cabelo17` → `public/modelos/cabelo17/cranio.glb` + `cranio.json` (frontal, parietais, occipital, temporais), encaixado na cabeça do nico_v4. Aparece só em véu (plano 2), com o occipital mais forte.
- Couro cabeludo em corte: **feito por nós** (o BodyParts3D não tem folículo): epiderme, derme, gordura com lóbulos; 3 folículos com bainha, bulbo, papila, glândula sebácea e fio. Folículo terminal desce até a gordura; o miniaturizado fica raso, curto e com fio fino e claro.

## Código (`src/episodes/cabelo17/`)

| Arquivo | O que tem |
|---|---|
| `text.ts` | Textos pt/en do `04-decupagem.json` |
| `Cabeca.tsx` | `NicoCabelo`: nico_v4 com **entradas** (dois planos de recorte no cabelo, um por têmpora, presos ao osso da cabeça), fios plantados (unidades de 1 a 3 fios com raiz menta; estados: fio, queda girando, só raiz, broto, cheio), canteiro da área doadora (véu menta + fileiras de pontos), crânio em véu |
| `Couro.tsx` | `CouroCabeludo` (bloco em corte com 3 folículos; `tam`, `fio`, `escudo`, `raizMenta`) e `NevoaDHT` (bolinhas cinza que descem e desviam dos protegidos) |
| `Cenario17.tsx` | Banheiro de azulejos em blocos com janela (inverno → verão), pia, moldura 2D do espelho, vaso de blocos com unidades |
| `Adesivos17.tsx` | Cartinha "TCHAU!" com o fio de mochila, folhas caindo, vasinhos de fundo, mini cabeça (frente/trás acesa) |
| `Modelos.tsx`, `entry-modelos.tsx` | Composição `Ep17-Modelos` e os quadros de teste |

Reaproveitado sem editar: `rim14/comum`, `rim14/Hud` (Etapa, Chamada, TituloCapa, ArcoTracejado, Aviso, CartaoFinal), `rim14/Instrumentos` (Luva, Pinca), `miopia10` (Brilho, CaixaComentario), `catarata05/vidro` (segurarLupa).

## Quadros de teste (`out/ep17/`)

capa-pt, capa-en, nome-2, piada-3, dht-4a, dht-4b, resiste-5, planta-6, leva-7, queda-8, piada2-9, volta-10, final-11, caso-12a, caso-12b, cta-13, fecho-14, cartao-pt, cartao-en.

## Conferido

- Lupa só com `segurarLupa` (polo atrás e para fora): nenhum cotovelo para dentro nos quadros.
- Pescoço do Nico no plano 3: 50° de cabeça + 10° de pescoço + 12° de tronco (dentro do limite de 60°).
- Vistas de trás: o banheiro é girado 180° para a câmera não ficar atrás da parede.
- Sem corte nem furo na retirada (só a pinça).
- Pulso de luz único: plano 7 (`leva-7`).

## Pontos fracos

- O cabelo do nico_v4 é feito de mechas grossas; os fios plantados (cones finos) ficam com cara de "penugem" ao lado das mechas. No estado "cheio" a frente fica com densidade moderada, mas com outra textura.
- No close da entrada (planos 4A e 8) a câmera vem de cima; o olho do Nico entra grande no quadro de baixo.
- Plano 6: a luva com a pinça encosta na nuca, mas a pinça quase não aparece por trás da mão. Pode precisar de um ângulo mais de lado na animação.
- Plano 12A: a Lupa segura a lupa ao lado do corpo, meio fora do quadro. Pede ajuste do alvo ou do enquadramento na animação.
- Capa: o Nico sorri (o modelo só tem formas de sobrancelha); "preocupado" vem só da sobrancelha triste.
- Popups de rosto (planos 3, 4, 5, 7, 9, 10) ficam para a montagem (`rim14/PopupLupa` serve de base).
