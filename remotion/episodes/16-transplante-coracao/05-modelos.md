# Ep. 16 — Transplante de coração · Modelagem (05)

Opus, 2026-12-17. Produção em lote: dúvidas foram para o `08-revisao-do-tulio.md`.

## Anatomia (BodyParts3D)

- Script: `scripts/blender/lote_16_17_12_bp3d.py coracao16` → `public/modelos/coracao16/torax.glb` (54 mil triângulos) + `torax.json` (pontos das 4 ligações).
- Peças: coração (envelope de 5 mm das 83 peças do conceito "heart"), pulmões D/E (envelope da árvore brônquica), aorta ascendente e arco, tronco pulmonar, cava superior, cava inferior (cortada 35 mm abaixo), veias pulmonares, traqueia, costelas, esterno e cartilagens, diafragma.
- Encaixe: caixa das costelas → caixa medida no tronco do zeca_v3 (x ±0,102; z 1,17–1,50). Coração adulto em tronco de adolescente: escala única, sem distorcer.

## Código (`src/episodes/coracao16/`)

| Arquivo | O que tem |
|---|---|
| `text.ts` | Todos os textos pt/en (vindos do `04-decupagem.json`) |
| `Torax.tsx` | Órgãos com material `tecido`, lugar vazio (casca tracejada + fantasma menta), doador mais claro com "carga" menta, 4 pontos de sutura, anel de brilhos, pulso único. `CoracaoSolto` para o plano 7 |
| `Cenario.tsx` | Cama reclinável, quarto (dia/noite), Zeca na cama (sem skate), máquina coração-pulmão (2 bombas de roletes, oxigenador com bolhas e reservatório presos ao mastro, ícones de luz), tubos de vidro, Zeca na mesa, campo azul com janela e boné pendurado |
| `Adesivos16.tsx` | Caderno da Lupa, caixinha de remédio por dia, sinal de batida, mini peito (silhueta do canto) |
| `Modelos.tsx` | Câmeras e quadros de teste de cada plano |
| `entry-modelos.tsx` | Composição `Ep16-Modelos` (para os quadros; o `Root.tsx` não foi tocado) |

Peças reaproveitadas sem editar: `rim14/comum`, `rim14/tecido`, `rim14/Hud`, `rim14/Instrumentos` (luvas), `miopia10/comum`, `miopia10/Adesivos10`, `catarata05/vidro` (segurarLupa).

## Quadros de teste (`out/ep16/`)

capa-pt, capa-en, nome-2, maquina-3, piada-4, resposta-5, sai-6, pressa-7, entra-8, entra-8-en, devolve-9a, devolve-9b, internacao-10, remedio-11, cta-14, fecho-15, cartao-pt, cartao-en.

Comando: `node scripts/modelos/quadros.mjs src/episodes/coracao16/entry-modelos.tsx Ep16-Modelos out/ep16 capa-pt,sai-6`

## Conferido

- Cotovelos da Lupa: só ombro e cotovelo, polo para trás e para fora (dobra para o lado certo em capa, nome e fecho).
- Skate do zeca_v3 escondido nas duas versões do Zeca (era a "viga" translúcida).
- Na mesa, sem camisa e sem boné; nada de sangue; luvas com escala real.
- Títulos e chamadas no alto, nada essencial abaixo de y1380.

## Pontos fracos

- Nos planos 6 e 8 (mesa), o tórax aparece pela janela do campo com véu nos pulmões; a leitura depende do movimento (coração subindo). Parado, a casca tracejada do lugar vazio é discreta.
- Plano 8: o rótulo "VEIAS CAVAS" fica perto da borda esquerda; com o texto inglês ("VENAE CAVAE") encosta na borda. Ajustar x na montagem se cortar.
- Máquina coração-pulmão é estilizada (blocos); o oxigenador lê como "copo com bolhas".
- Capa: Zeca pequeno no quadro, ao lado da Lupa; o coração aceso é o que puxa o olho.
- Mão do Zeca na capa encosta no peito (sem atravessar, mas perto do coração translúcido).
