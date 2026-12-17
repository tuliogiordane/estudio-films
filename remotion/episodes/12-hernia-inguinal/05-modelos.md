# Ep. 12 — Hérnia inguinal (criança) · Modelagem (05)

Opus, 2026-12-17. Produção em lote: dúvidas no `08-revisao-do-tulio.md`.

## Anatomia

- `scripts/blender/lote_16_17_12_bp3d.py hernia12` → `public/modelos/hernia12/bacia.glb` + `bacia.json` (BodyParts3D: ossos do quadril, sacro, L4–L5, alças do delgado e cólon; oblíquo externo no GLB, mas escondido). Encaixado na bacia do pipo_v3.
- Pontos (lado direito do Pipo): espinha ilíaca, tubérculo púbico, anel profundo e anel superficial; o canal vai em diagonal entre os dois anéis.
- Feitos por nós: **parede de blocos** translúcida (no lugar do músculo), canal, **portinha de vaivém** menta, **alça bege**, ponto menta e pulso.
- **Sem genitais**: tudo abaixo de y 0,462 (logo acima do tubérculo púbico) é recortado dentro da janela, inclusive o Pipo em vidro.

## Código (`src/episodes/hernia12/`)

| Arquivo | O que tem |
|---|---|
| `text.ts` | Textos pt/en do `04-decupagem.json` |
| `Bacia.tsx` | `JanelaBarriga` (estado: `fechando`, `portinha`, `abre`, `alca`, `ponto`, `funde`, `pulso`) e `PLANO_CORTE` |
| `Sala12.tsx` | Sala de blocos (tapete, sofá, almofada, TV, janela com sol), cobertor, `Pipo` **sempre de camiseta e bermuda** (esconde balão e macacão), `LupaMoletom` (sem jaleco, moletom coral; `ajoelhada` = joelho esquerdo no tapete) |
| `Adesivos12.tsx` | Círculo do caroço (menta pulsando ou âmbar parado), carocinho (normal, espiando, dormindo), máscara de anestesia, 4 ícones de alerta, cruz menta, aro da janela, seta de pressão |
| `Modelos.tsx`, `entry-modelos.tsx` | Composição `Ep12-Modelos`; `camJanela()` acha a câmera certa para qualquer janela redonda (centro, raio e vão em metros) |

Reaproveitado sem editar: `rim14` (comum, Hud, Instrumentos/Luva, tecido), `miopia10` (Brilho, CaixaComentario), `catarata05/vidro` (segurarLupa).

## Quadros de teste (`out/ep12/`)

capa-pt, capa-en, ajoelha-2, piada-3, nome-4, passagem-5a, passagem-5b, forca-6, naofecha-8, logo-9b, mesmodia-11, piada2-12, urgencia-13, urgencia-13-en, cta-14, fecho-15, cartao-pt, cartao-en.

## Conferido

- Pipo vestido em todos os quadros; o círculo do caroço fica sobre a bermuda, do lado direito dele.
- Câmera na altura dos olhos do Pipo (~0,8 m).
- Lupa ajoelhada com pose de joelho real (coxa e canela dentro do limite); lupa só por `segurarLupa`; mão no ombro do Pipo por IK com cotovelo para fora.
- Zeca (CTA) se abaixa dobrando os joelhos; a mão chega no cabelo do Pipo.
- Sem incisão e sem agulha no fechamento: luvas encostam a portinha, o ponto menta prende, um único pulso.

## Pontos fracos

- Janela grande (planos 4, 5, 9): o vão é pequeno (17 cm), então quase não se veem os ossos do quadril; o que aparece é a parede de blocos com as alças atrás. Se quiser a bacia inteira, abrir o vão para ~0,3 m (perde detalhe do canal).
- Plano 6 (duas janelas): o mini Pipo pulando é pequeno e o caroço na bermuda quase não aparece; a janela de baixo (deitado) mostra o Pipo de lado e pequeno.
- Planos 3 e 11 (deitado no sofá): o corpo fica reto, sem curvar; o "rindo" quase não se vê de lado.
- Plano 12: o Pipo sentado fica na beira do sofá; a TV só entra na borda.
- Plano 14 (CTA): o Zeca dobrado parece um pouco "pulando".
- Faltam quadros dos planos 7, 9A, 10 e 14B (são variações simples dos outros, com os mesmos modelos).
