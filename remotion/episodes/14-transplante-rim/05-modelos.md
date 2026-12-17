# Ep. 14 · Transplante de rim — modelagem (2026-12-16)

Pedido do Tulio: mais realista com o BodyParts3D, sem perder a historinha. Planos, câmera, ritmo, popups e elenco seguem o `04c-plano-direcao.md` (ver a seção "Mudanças" no fim dele).

## Onde está
- Script Blender: `scripts/blender/tronco_nico_bp3d.py rim14` (Blender 5.2, sem interface). Lê os OBJ em `../_baixados/bp3d/obj/ep14_15` (baço em `obj/isa`).
- Saída: `public/modelos/rim14/anatomia.glb` (~2,1 MB, ~115 mil triângulos) + `anatomia.json` (caminhos dos vasos e ureter do rim novo, pontos de encaixe, raios, hilo, centros).
- Código em `src/episodes/rim14/`:
  - `tecido.ts`: paleta de tecido e o material (`tecido()`), contorno (casca invertida) e tracejado 3D.
  - `comum.tsx`: `Palco`, luzes, câmera e chão.
  - `Anatomia.tsx`: `AnatomiaRim` (estado por plano), `NicoAnatomia` (Nico de vidro com os órgãos dentro), `RimSolto` e `TuboTecido`.
  - `Caixa.tsx`: caixa térmica, gelo, recipiente e bancada.
  - `Hud.tsx`: etapa, chamada, rótulo, mostrador, contador, mini-silhueta, cartão final e aviso.
  - `Instrumentos.tsx`: luva e pinça.
  - `Modelos.tsx`: quadros de teste.
  - `entry-modelos.tsx`: composição `Ep14-Modelos`, que fica fora do `Root.tsx`.
  - `text.ts`: textos em `pt`/`en`.
- Encaixe no Nico (`nico_v4`, escala 1): X = x·0,00085; Y = (y+100)·0,000615; Z = 0,92 + (z−815)·0,00082 (mm do BP3D → metros do Nico). O GLB já está no espaço do Nico e entra direto no grupo do `Cast3D`.

## Peças do BodyParts3D (CC BY 4.0, lista completa em `docs/licencas-modelos.md`)
- **Urinário:** rins (FJ3147 D, FJ3145 E), ureteres (FJ3146, FJ3144), bexiga (FJ3149).
- **Vasos:** aorta abdominal, veia cava inferior, ilíacas comuns, internas e externas (artéria e veia) e artérias femorais. As femorais são cortadas na coxa.
- **Ossos:** bacia (ossos do quadril e sacro), L1 a L5 com os discos, T10 a T12, costelas 1 a 12, esterno e cartilagens.
- **Vísceras (véu):** fígado, vesícula, estômago, duodeno, pâncreas, jejuno e íleo, ceco e cólon, baço.

## Feito por nós (mesmo material e cores)
- **Rim novo:** cópia do rim direito, girada (Z −28°, Y −24°) e posta na fossa ilíaca direita do paciente (tela à esquerda na vista de frente). O lado nunca é dito nem escrito.
- **Artéria e veia do rim novo:** vão do hilo até a artéria e a veia ilíacas externas direitas. A artéria encaixa mais alto (z 890 mm) e a veia mais baixo (z 846 mm), para os tubos não se cruzarem.
- **Ureter do rim novo:** vai até a bexiga.
- **Veias femorais:** o BP3D não traz a veia femoral; ela segue a artéria femoral, 11 mm para dentro.
- **Rins antigos:** ficam no lugar, cinza-rosados, com tracejado 3D. O lugar vazio (plano da bacia) é uma máscara de profundidade com o tracejado e um fantasma menta fraco.
- **Pulso:** um só, no encaixe.

## Quadros de teste (`out/ep14/`)
Vistos e corrigidos:
- `capa-pt.png`
- `nome.png`
- `perfil-pt.png` (e o antigo `perfil.png`)
- `frente.png`
- `arco-4a.png`
- `bacia-4b.png`
- `caixa-nadir-5a.png`
- `caixa-zenital-5b.png`
- `vasos-6a.png`
- `encaixe-6b-pt.png`
- `ureter-7.png`
- `tres-rins-9.png`
- `cta-pt.png`
- `hud-pt.png`
- `cartao-pt.png`

Também existem os quadros `capa-en`, `encaixe-6b-en`, `tres-rins-9-en`, `hud-en`, `cartao-en` e `giro-meio`. Para renderizar um deles:

`npx remotion still src/episodes/rim14/entry-modelos.tsx Ep14-Modelos out/ep14/<q>.png --props='{"q":"<q>"}' --concurrency=2 --gl=angle`

## Ainda fraco
- No perfil e nos planos abertos, o Nico é fino (cartoon) e os rins parecem pequenos. Os rins estão em escala real em relação aos ossos.
- Em 3/4, a artéria e a veia do rim novo ficam um pouco longas até as ilíacas. O cirurgião encurtaria; dá para aproximar o rim novo uns 5 mm.
- A bexiga do BP3D está vazia, então fica pequena e achatada.
- Os cortes das femorais aparecem nos planos com coxa (ponta reta do tubo).
- O pulso é pequeno nos planos abertos.
- A folha `hud-*` é só um teste de layout e tem sobreposições propositais.
- 5A (de dentro da caixa): a Lupa aparece de frente pela abertura, com o gelo na borda de baixo. Funciona, mas a beirada da caixa (no alto) é uma faixa chapada.
- `nome`: o gesto da Lupa na tampa não foi revisto depois do último ajuste.
