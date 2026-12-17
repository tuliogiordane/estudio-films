# Ep. 08 (pedra no rim): Modelos novos

Data: 2026-12-10 · Pasta: `src/episodes/rim08/` · Vitrine de conferência: `entry-modelos.tsx` (não mexe no `Root.tsx`).
Quadros de teste: `out/testes/ep08/modelos/` (folhas `_sheet1..5.png`).

```
npx remotion still src/episodes/rim08/entry-modelos.tsx <Id> out/testes/ep08/modelos/x.png --frame=0 --props='{...}'
Ids: Ep08-Maquete · Ep08-Tampa · Ep08-Choque · Ep08-Sala · Ep08-2D
```

Regra geral: **tudo é controlado por props** (progresso 0..1 ou valores acumulados). Nada lê `useCurrentFrame` por dentro, salvo os adesivos 2D (`t` = quadros desde que apareceram). Para animar, calcule as props a partir do quadro da cena.

---

## `comum.tsx` (compartilhado)
Paleta (`MENTA`, `PEDRA`, `RIM`, `URETER`, `BEXIGA`, `PELE`, `CAMISA_NICO`, `OSSO`, `CONTORNO`), `clamp01`, `suave(a,b,x)`, `mix`, `pop(t)`, `rnd(i)`;
`FundoAtlas` (fundo petróleo), `CamProps` (câmera por props, **`roll` em graus = holandês 8°/10°**), `naTela(p, cam)` (ponto 3D → px, para rótulos),
`LuzesAtlas` (maquete e closes), **`LuzesCasa`** (sol de fim de tarde da sala), `Tubo`, `Brilho`, `Vidro` (vidro com contorno claro), `Fofo`/`Bloco` (blocos de cenário).

---

## 1. `SalaLupa` — `SalaLupa.tsx` (cenas 1, 2, 6)
`<SalaLupa escala={1.5} luz={1} mesa paredeFrente />`
- Metros × `escala` (1,5 = `CAST_SCALE`): ponha o `Cast3D` direto no mundo, sem conversão.
- O sofá olha para **-z** (câmera padrão do canal). `SALA` exporta as medidas em metros (multiplique por 1,5):
  assento `assentoY 0,46`, `assentoZ -0,05`, lugares `x = 0,66 / 0 / -0,66`, frente do sofá `z -0,47`, corredor atrás `atras [0,0,1,25]` (onde a Lupa fica).
- Parede do fundo (janela grande, cortinas) em z +2,1 m → vista de FRENTE. Parede da frente (porta, estante com potes, quadro, relógio, poltrona) em z -3,2 m → vista de TRÁS (depois do arco de 180°).
- Câmeras testadas (mundo): frente `pos [0.3,1.8,-4.5] alvo [0,1.25,0] fov 62`; trás `pos [0.3,2.0,2.9] alvo [0,1.2,-2] fov 62`. A câmera de frente não pode passar de z -4,7 (parede).
- A mesa de centro fica deslocada para +x (esquerda do quadro de frente) para não tapar o Nico.

## 2. `TampaCostas` — `Tampa.tsx` (cenas 2, 11, 12)
`<group position={pontoNoFlanco}><TampaCostas lado={0.38} abre={0..1} pedra={0|1} pedraEm="rim" quebra={0..1} /></group>`
- Espaço local: a pele é o plano XY, **+Z sai das costas** (para a câmera atrás), +Y = cabeça, **-X = coluna**. Sem giro, com o Nico de costas para a câmera (Cast3D padrão), +Z já aponta para a câmera de trás e o rim direito fica à direita do quadro.
- Posição testada no Nico de pé (Cast3D padrão, posição [0,0,0]): **`[0.16, 1.55~1.62, 0.2]`** (rim direito, sob as costelas). Nico sentado/de bruços: medir com `onPosed` e somar ~0,02 para fora da pele.
- `abre`: dobradiça no alto, abre para cima ~125°. Interior: coluna, costelas 10–12 (contorno claro por cima do polo de cima do rim), rim em vidro, começo do ureter, pedra.
- `pedraRaio` (padrão 0,07 do lado), `pedraEm` "rim" | "ureter", `quebra`/`pulso` (pedacinhos + o único pulso de luz), `realceCostelas` 0..1, `corFora` (camisa; use `PELE` se ele estiver sem camisa), `moldura` (desligue se a lupa da Lupa estiver ali).
- **Precisa de `gl={{ antialias: true, stencil: true }}` no `ThreeCanvas`**: o interior é recortado por stencil (não vaza para fora da abertura e o braço da Lupa na frente tapa). Sem stencil vira um desenho por cima de tudo.
- `TAMPA_PONTOS` (local, × `lado`): `rim`, `pedraRim`, `pedraUreter`, `coluna`, `costela12` — para rótulos e para mirar a almofada.

## 3. `Maquete` — `Maquete.tsx` (cenas 3, 4, 5, 7, 9, 13)
`<Maquete vidro avanco travaEm fluxo pedraU pedraRaio pedraNasce ondas fase dilata quebra pulso pedacosDescem tubo toque pedrinhasRim destaque />`
- Rim, pelve, ureter e bexiga em vidro (cores e disposição do `organs.glb`, refeitos em código com proporção de livro). Vista de trás: rim à direita, bexiga embaixo à esquerda. Altura total ~6,9 unidades (rim no alto y≈3,3; bexiga y≈-3,5).
- **Caminho `u`** (0 = cálice de cima … 1 = dentro da bexiga): `U_INI ≈ 0,22` (sai do rim), **`U_TRAVA ≈ 0,74`** (onde a pedra trava, perto da bexiga), `U_FIM ≈ 0,94` (entra na bexiga). `pontoCaminho(u)` dá o ponto 3D.
- Urina: `avanco` = distância acumulada (≈ 0,2 por segundo; para parar a urina, pare de somar). `travaEm` = valor de `avanco` no instante em que a pedra travou → as bolinhas param e **se empilham atrás da pedra**; as que já tinham passado escoam. `null` = fluxo livre (cenas 3, 9, 13 depois da quebra).
- Pedra: `pedraNasce` 0..1 (cresce no cálice), `pedraU` (desce pelo caminho; o ureter incha em volta dela), `pedraRaio` = `R_PEDRA` 0,19 (trava) ou `R_PEDRINHA` 0,085 (passa, cena 9).
- Dor em ondas: `ondas` 0..1 + `fase` acumulada (cada inteiro = um aperto que desce do rim até a pedra). Case os picos com o HUD. `dilata` 0..1 = inchaço acima da pedra.
- `quebra` 0..1 (0,2 = pico do pulso) e `pedacosDescem` 0..1 (pedacinhos descem e o inchaço murcha). `tubo` 0..1 = tubo fino entra por baixo da bexiga e sobe até a pedra; `toque` 0..1 = luz na ponta.
- `pedrinhasRim` 0..1 (cena 7, pedrinhas quietas no rim). `destaque` "rim" | "ureter" | "bexiga" (contorno menta para o rótulo da vez).
- Câmeras: `CAM_MAQUETE.geral` (inteira, tudo acima de y 1380); `CAM_MAQUETE.segue(u, dist=7.5, fov=32)` = travelling/tilt seguindo um ponto do caminho (perfil 3/4). Holandês: `{...cam, roll: 10}`.
- Rótulos: `ANCORAS.rim`, `ANCORAS.ureter()`, `ANCORAS.bexiga`, `ANCORAS.pedra(u)` + `naTela`.

## 4. `PedraCristal` / `PedraPedacos` — `Pedra.tsx`
`<PedraCristal pos raio giro semente sobrepor ordem />` cristal amarelo facetado com contorno petróleo.
`<PedraPedacos pos raio quebra espalha pulso desvio sobrepor ordem />` 11 cristaizinhos; **o único pulso de luz** está aqui (pico em `quebra` 0,2; `pulso={0}` desliga).

## 5. `AlmofadaChoque` — `Almofada.tsx` (cena 12)
`<group {...miraAlmofada(pontoNaPele, pontoDaPedra)}><AlmofadaChoque raio={0.12} encosta alcance ondas fase aneis mira /></group>`
- Local: face da almofada na origem, **+Z = para dentro do paciente**. `miraAlmofada(pele, alvo)` devolve `position`, `quaternion` e `alcance` (passe o `alcance` para a almofada).
- `encosta` 0→1 (vem de 1,4 raio e achata ao encostar), `ondas` 0..1, `fase` acumulada (cada inteiro = um anel novo), `aneis` (3), `mira` 0..1 (cruz no ponto focal). Os anéis atravessam o corpo (desenhados por cima) e fecham na pedra.
- Aparelho genérico (cúpula de água azul-clara, cabeçote claro, faixa menta), sem marca.

## 6. `TuboFino` — `TuboFino.tsx` (cena 13)
`<TuboFino pts progresso toque r />` — já embutido na maquete (`tubo`, `toque`); `caminhoTubo(uPedra)` (em `Maquete.tsx`) dá o caminho bexiga → pedra.

## 7. `HudOndas` — `HudOndas.tsx` (cenas 5, 6, 7)
`<HudOndas t x={90} y={400} w={900} desenho picos={3} reta rotulo texto="20 a 60 min" />`
- Painel de 900 × 378 px a partir de y 400 (a pílula "20 a 60 min" sobe até y ~305; as chamadas ficam em y 150–300).
- `desenho` 0..1 desenha a linha (cada pico ≈ 1/3); `reta` 0→1 vira a reta menta calma (cena 7); `rotulo` 0..1 mostra a chave sobre o 2º pico.

## 8. Adesivos 2D — `Adesivos08.tsx`
Todos: `t` (quadros desde que apareceu), `x`, `y` (canto superior esquerdo, px), `w`.
| Componente | Cena | Props extras | Tamanho |
|---|---|---|---|
| `AdesivoEnjoo` | 6 | — | w 230 |
| `SetaFina` | 6 | `de [x,y]`, `ate [x,y]`, `progresso`, `curva` | tela cheia |
| `AdesivoExame` | 7–8 | `acende` 0..1 (tela + círculo na pedrinha), `semMoldura` | w 300 (cresça com `w`/escala para o match cut) |
| `PoteColecao` | 10 | `cai` 0..1 (pedrinha cai no pote) | w 340, h 1,15w |
| `Termometro` | 14 | `sobe` 0..1 (> 0,75 = febre) | w 170, h 2w |
| `PlacaPronto` | 14 | `seta` 0..1 (empurra a seta) | w 520, h 0,36w |
| `CaixaComentario` | 15 | `digitado` 0..1, `texto` ("PEDRINHA") | w 820 |
| `MiniCostas` | 2–5 | `o` (opacidade), `top` (330), `right` (34), `pulsa` 0..1 | 194 × 324 |

Mantenha tudo acima de y 1380.

---

## Não feito aqui (fica para a montagem)
- Poses (Nico curvado com a mão no flanco, de bruços na maca, com manta; Lupa encostando a lupa; Zeca com pipoca): são poses por osso no `Cast3D`, feitas na cena.
- Consultório: usar `cenario_sala_v1.glb` que já existe.
