# Ep. 03 (stent): modelos e direção
Data: 2026-11-23 · Plataforma: youtube-shorts (1080x1920, 30 fps) · Render: só PT

## Direção 2: aprovação da decupagem

### Veredito: APROVADO COM AJUSTES
A decupagem é clara: o espectador entende sem ler (placa cresce, fluxo cai, coágulo fecha, cateter sobe do pulso, balão empurra, stent fica, aviso). O ritmo funciona: nenhum trecho passa de ~4 s sem renovação visual, exceto o `travel`, que foi aceito (ver dúvida 4). A crew segue o `cast.json`: Nico reage, a Lupa revela pela lente e As Mãos aparecem só como luvas. Os ajustes abaixo cortam custo de modelagem sem perder a explicação. Eles já foram aplicados em `04-decupagem.json` e `02-roteiro.json`.

### Respostas às 9 dúvidas
1. **Hook:** aprovado o plano `react` (Nico sentado, boca aberta). A cena do hook no roteiro virou `react`. Nico aparece **sem** a névoa da catarata (`ClinicWorld part="recovery" shield={0}`).
2. **Medidor FLUXO:** só a barra com cor e rótulo `FLUXO`/`FLOW`. **Sem selo, sem dígito e sem "?"**. Nenhum número sem fonte vai para a tela.
3. **Balão → stent:** o `StentMalha` será modelado já. A simplificação "balão murcha e sai, o stent fica" está **aceita para este teste**. ⚠ **O cardiologista intervencionista deve confirmar** se ela é aceitável ou se o stent deve se abrir junto com o balão (no uso atual, o stent costuma ir montado no balão). Se a revisão pedir, basta acoplar a expansão da malha (0..1) à inflação do balão no beat `balloon`: o modelo é o mesmo.
4. **Travel:** o slot de 5,5 s fica (vem do texto). A subida contínua dura ~4 s (frames ~10–130 do beat) e o resto segura no coração com o `ding`. Não há corte nem texto extra.
5. **Placa rachando:** em 3D simples, com duas fendas finas escuras (`#c9b45f`) que crescem na superfície da placa. Isso é mais barato que um crack 2D, porque já acompanha a câmera.
6. **Reestenose (`but`):** uma camada fina e translúcida de tecido cresce **dentro da malha**, em cor diferente da placa (rosado-claro `#e9b9ae`, não o amarelo), para não sugerir "gordura voltando". Junto, a barra do FLUXO cai de ~90 para ~70 sem dígitos. Basta um cilindro interno com escala radial de 0 a 1.
7. **Callouts:** posições **fixas em px** por beat (sem projeção 3D e sem linha-guia). A modelagem enquadra cada objeto na faixa y 650–1150, abaixo do callout e acima das legendas (1240). Os valores estão em `src/episodes/stent/index.tsx` (`CALLOUT_TOP`).
8. **Cartão final:** `STENT` igual em PT e EN.
9. **Nico:** com **avental de paciente** (`Patient`), em todo o episódio. No braço, aparece a pele do antebraço com a manga do avental no cotovelo.

### Outros ajustes (simplificações)
- **Beat `meds`:** a cena `clinic-pov` da catarata é a visão do Nico (mostra o cartaz, não o rosto). Por isso, ela virou a cena nova `clinic-meds`: Nico de frente com o enquadramento do `clinic-shield`, sem escudo e sem blur, mais o ícone 2D `StentPill`.
- **Cortado:** Nico pequeno em reação nos beats `wall` e `but` (seria um segundo canvas). O rosto já aparece no hook, no `meds` e no CTA. O `BodyMap` cobre a referência ao corpo.
- **Cortado:** `BodyMap` no hook (era opcional).
- **AsMaos:** reusar o `Glove` estático de `BlockKit.tsx`, movido por keyframes (sem pose de pinça). No `travel` e no `balloon`, não há luvas.
- **Lupa (`lupa`):** `Guide` com traje jaleco em pose fixa, com a lupa já levantada, entrando de lado por keyframe. Sem animação de braço.
- **Transição lente-lupa:** overlay 2D (quadrado com aro menta que cresce e troca o plano por baixo), reaproveitável em outros episódios.
- **`BalloonStentWorld`:** não é um mundo separado. É o `ArteryWorld` com props (cateter, balão, stent, placa comprimida).
- **`CateterViagem`:** `TubeGeometry` sobre uma curva fixa (pulso → cotovelo → peito), revelada por progresso 0..1. A câmera sobe por keyframes; não há câmera "follow".

### O que fica para a modelagem (próxima chamada)
`ArteryWorld` (placa, fendas, coágulo, partículas de fluxo, balão, stent, tecido), `ArmWorld` (antebraço translúcido, radial, agulha, ponto de luz, cateter, coração de blocos), Lupa em cena, transição lente-lupa, `MedidorFluxo` (variante do VisionGauge sem dígitos), `BodyMap`, `StentPill`, faixa de aviso de saúde e SFX do episódio (`Sfx` em `src/episodes/stent/index.tsx`, a partir do campo `sfx` de cada beat).

## Base de código (preparada nesta etapa)
O Reel agora é parametrizado por episódio. A catarata continua idêntica: mesmos 4496 frames e stills iguais antes e depois.
- `src/episodes/index.ts`: registro `id → EpisodeDef` (`catarata`, `stent`).
- `src/episodes/types.ts`: o que um episódio fornece (timeline, `voiceDir`, palavra do cartão final, `Scenes`, `Overlays`, `Sfx`, `calloutPosition`, `whooshFor`).
- `src/episodes/catarata/`: cenas, HUD (VisionGauge, RewindFX, TooBigFX, FrontView), SFX e timeline `TR`, movidos de `src/reels/` sem mudança.
- `src/episodes/stent/index.tsx`: lê `episodes/03-stent/02-roteiro.json`. Na Direção 2 mostrava um **placeholder** (hoje todas as cenas estão modeladas) (cor da marca + nome da cena) em `artery-plaque`, `catheter-wrist` e `balloon-stent`, e reaproveita o `ClinicWorld` em `react`, `clinic-meds` e `clinic-cta`.
- `src/reels/`: só o que é genérico (`reelsTimeline.ts` com `buildReelTimeline`, `reelsKit.tsx`, `ReelsOverlays.tsx` com legendas, callouts e cartão final, `ReelsEpisode.tsx`).
- `src/Root.tsx`: a pasta `Shorts-Stent` tem `Shorts-Stent-PT-Voz` e `Shorts-Stent-PT-Legendas` (1779 frames + 90 do cartão final = 1869, 62,3 s).
- **Voz:** `npm run voice:stent` (equivale a `node scripts/voice/generate-voice.mjs --narration episodes/03-stent/02-roteiro.json --out public/voice/stent --langs pt`) grava em `public/voice/stent/pt/*.mp3` + `public/voice/stent/manifest.json`, que o `calculateMetadata` do stent lê. Sem argumentos, `npm run voice` faz o mesmo de antes (catarata, PT + EN, `public/voice/`).

## Modelos criados

### Parte 1 — o que foi criado (2026-11-23)
Cenas `artery-plaque` (wall, narrow, lupa, but) e `balloon-stent` (balloon, stent) modeladas e ligadas ao episódio. `catheter-wrist` (wrist, travel) continua em placeholder: é a Parte 2.

**Arquivos**
- `src/episodes/stent/ArteryWorld.tsx`: a artéria e todos os props dela.
  - O vaso aparece em corte longitudinal, sem a metade da frente (plano z = 0). Na esquerda fica a ponta aberta (`X0 = -2,1`), que mostra o corte transversal em meio anel, com três camadas de atlas: íntima, média e adventícia. A luz do vaso é `#7fc4c0` e a parede é `#cfe9e6`.
  - **PlacaDeGordura:** 5 blocos arredondados embaixo e 3 em cima, que crescem pelo parâmetro `plaque` 0..1. A cor é `#f2dc8a`/`#ead17a`, com glow leve para não ficar cinza.
  - **Fendas:** duas fendas em zigue-zague, feitas de barras finas `#c9b45f`, no topo e na frente do bloco maior (`crack` 0..1).
  - **CoaguloBloco:** três blocos `#8c2f39`/`#7d2833`, foscos (roughness 1), que preenchem o vão (`clot` 0..1).
  - **ParticulasDeFluxo:** 64 cubinhos menta (`meshBasic`, sem líquido). A quantidade visível e a velocidade seguem o FLUXO. As partículas desviam da placa e do tecido novo e somem atrás do coágulo e do balão inflado.
  - **BalaoInflavel:** um cateter `#e8f0ef` com ponta menta e uma cápsula translúcida `#d8fff0` com aros menta nas pontas e na silhueta. O raio vai de 0,075 até tocar a placa. Daí em diante, a placa é comprimida de 0,85 para 0,28, com a geometria acoplada. O **pulso branco** é uma casca branca que se expande e some em 12 quadros.
  - **StentMalha:** 7 anéis em zigue-zague e conectores, feitos de barras finas `#9fb5b1`, só na metade de trás, para seguir o corte. Os props são `expand` e `opacity`. Ao aparecer, tem um véu menta.
  - **Tecido de reestenose:** casca fina dentro da malha, em `#e9b9ae` translúcido (0,4), com as faixas do plano de corte opacas. Sobe até 0,2 de espessura (`tissue` 0..1).
  - **Lupa:** `Guide` com jaleco, espelhada (escala x negativa) para a lupa ficar do lado da placa, em pose fixa.
- `src/episodes/stent/story.ts`: liga cada quadro ao estado da cena (placa, fendas, coágulo, fluxo, balão, stent, tecido e câmeras por beat). Ali estão a curva do medidor (100→40→8→65→90→70), a janela da lente (`WIPE` = lupa+45..+65) e a posição da lupa na tela.
- `src/brand/LensWipe.tsx`: a **transição lente-lupa**, reaproveitável. É um quadrado de vidro com aro menta que cresce a partir da posição projetada da lupa até cobrir o quadro. O plano interno toca dentro dele (`clip-path`). Os brilhos somem enquanto o vidro cresce.
- `src/episodes/stent/overlays.tsx`: **MedidorFluxo**, no molde do VisionGauge, com barra e rótulo FLUXO/FLOW, sem selo, sem dígito e sem "?". As cores são menta > 70, laranja 30–70 e vermelho < 30. Ele aparece em wall→lupa, balloon→stent (some 20 quadros antes do fim do stent, para "limpar as anotações") e but. Também tem a **HealthNotice**: a última frase da fala do beat `share`, vinda do roteiro ("Isto não substitui consulta médica"), em Inter 600, 36 px, sobre `rgba(4,36,40,.6)`, no top 1430, abaixo das legendas.
- `src/episodes/stent/index.tsx`: cenas plugadas, `Overlays` e `Sfx`. Os SFX de todos os beats vêm do campo `sfx` da decupagem, inclusive wrist e travel, além de `tick` nos cortes internos de wall e but. O callout COÁGULO entra no quadro 68 do beat, junto com o coágulo e o pop.
- **Código compartilhado (compatível com o anterior):**
  - `EpisodeDef.calloutDelay` é novo: o callout e o pop podem entrar em outro quadro.
  - `whooshFor(scene, beatId)` passou a receber o id do primeiro beat. Assim, o `but` entra com `whoosh-low`.
  - Os dois são usados em `ReelsEpisode.tsx` e `ReelsOverlays.tsx`.
  - A catarata não define nenhum dos dois. O quadro 1500 dela ficou **idêntico em bytes** antes e depois (`catarata-antes/depois-f1500.png`).
- **SFX:** todos os nomes pedidos já existiam em `public/sfx`, então nada novo entrou em `generate-sfx.mjs`. Rodei `npm run sfx`. O script é determinístico entre execuções, mas os WAVs regravados ficaram com bytes diferentes dos que estavam no disco. O provável motivo é que o script mudou depois da última geração. Vale ouvir a catarata uma vez.

**Câmeras (vista 3/4, com a ponta aberta à esquerda e o tubo na faixa y ≈ 650–1200)**
- wall: fixa, fov 40. Aos 78 quadros há um punch-in seco de 1,15x com `tick`.
- narrow: push-in até fov 29, com o vão em y ≈ 780–1000.
- lupa:
  - Plano médio: a Lupa entra pela esquerda (0–22) com a lupa sobre a placa.
  - Lente: de +45 a +65.
  - Plano interno: as fendas vão de +50 a +66; o coágulo vai de +68 a +97, com `error` no +95.
- balloon: câmera **fixa** durante todo o ato. O cateter entra pela ponta aberta (0–32), o balão infla de +36 a +88 (`unfold` no +40) e o pulso branco e o `chime` vêm no +88/90.
- stent:
  - Malha: aparece de +2 a +16.
  - Balão: murcha de +14 a +40 e sai de +42 a +80.
  - Câmera: push-in até fov 26. No +72 há o recuo (fov 31).
- but: deriva fov 34→32. No +72 há um corte em close no stent, com o tecido engrossando e `tick`.

**Quadros de verificação** (`C:\Users\Tulio\Desktop\Films\Marca\stent-modelagem\`, a versão mais nova vale):
`v2-f200` (wall), `v4-f300` (punch-in), `v5-f440` (narrow), `v2-f474` (Lupa), `v2-f500` (lente), `v4-f516` (fendas), `v4-f560` (coágulo), `v2-f935`, `v3-f985` e `v3-f1006` (balão/pulso), `v4-f1100` e `v2-f1170` (stent), `v4-f1210` (anotações limpas), `v3-f1261` e `v4-f1345` (reestenose), `v4-f1700` (aviso de saúde).

**Limites conhecidos**
- O stent **não** vai montado no balão. Ele aparece com um véu menta quando o balão já está inflado, e só depois o balão murcha e sai. É a simplificação aceita na Direção 2. ⚠ O cardiologista deve confirmar. Para acoplar, basta ligar `stentState.expand` a `inflate` em `story.ts`.
- A Lupa entra no começo do beat `lupa` (corte de close para médio), não no quadro ~120 do `narrow`.
- O close do `narrow` e o plano interno da lupa põem a base da placa perto das legendas. O vão e o coágulo, que são o objeto principal, ficam na faixa 650–1150.
- As fendas são finas: ficam legíveis de +50 a +68 e depois o coágulo cobre parte delas.
- A casca de trás do tecido rosado escurece a malha para um cinza-rosado. A leitura principal são as faixas rosadas no plano de corte.
- O callout COÁGULO fica sobre a placa de cima no plano interno, que é o fundo, e não sobre o coágulo.

**Falta (Parte 2):** feito, ver "Parte 2 — o que foi criado" abaixo.

### Parte 2 — o que foi criado (2026-11-23)
As 12 cenas do episódio estão modeladas: não há mais placeholder (`PlaceholderScene` só sobra como `default` do `switch`). `catheter-wrist` (wrist, travel) usa o `ArmWorld`.

**Arquivos**
- `src/episodes/stent/ArmWorld.tsx` (novo): braço e peito do Nico em blocos (Patient ×6), com o avental (`GOWN`) e a pele (`SKIN`) do Patient.
  - **Pose:** o antebraço direito fica dobrado na frente da barriga, palma para cima e polegar para a câmera. Assim o pulso fica na horizontal, com a mão à direita do quadro (como pede a decupagem). O braço desce ao lado do corpo, com a manga até o cotovelo.
  - **Cabeça:** `PatientHead`, o mesmo rosto. Fica escondida no close do pulso (só apareceria a parte de baixo) e entra no corte para o plano médio.
  - **Raio-X (`xray` 0..1):** a pele do antebraço é sempre um pouco translúcida, para mostrar a artéria radial. No `travel`, o avental e o braço ficam translúcidos em 24 quadros e mostram a rota e o coração.
  - **Rota** (`ROUTE`, CatmullRom): radial → cotovelo → braquial → axila → subclávia → arco da aorta → coronária. O vaso é um tubo menta-claro (`#cfe9e6` com emissive menta), desenhado depois da pele (efeito raio-X), com um trecho curto até a palma.
  - **CateterViagem:** `TubeGeometry` na mesma curva, revelado por `setDrawRange` (progresso 0..1), com ponta menta e halo.
  - **CoracaoBloco:** o ícone de coração extrudado, low-poly, em `#d86a6a`, com a ponta para a esquerda do paciente. Quando o cateter chega, um anel menta se abre.
  - **As Mãos:** duas `Glove` (o mesmo desenho do BlockKit, ×2,3) movidas por keyframes. Uma apoia o antebraço; a outra segura o canhão da agulha.
  - **Agulha:** cinza `#d9dfe0` com ponta menta. Marca a entrada um **ponto de luz menta** com anel pulsante. Não há furo nem sangue.
- `src/cataract/BlockKit.tsx`: o rosto do `Patient` virou o componente exportado `PatientHead`. O `Patient` continua com os mesmos blocos, na mesma ordem. O quadro 1500 do `Reels-Catarata-PT-Legendas` ficou **idêntico em bytes** ao `catarata-depois-f1500.png`.
- `src/episodes/stent/story.ts`: `arm(f)` e `route(f)`.
  - **wrist:**
    - Close: câmera fixa, fov 28.
    - Corte seco para o médio no +72, sem tick.
    - Luvas: entram de 0 a 24.
    - Agulha: se aproxima de +10 a +80 e **toca o ponto no +80 (`tap`)**. Entra de +84 a +102 e sai de +118 a +140.
    - Cateter: aparece na entrada de +120 ao fim do beat.
  - **travel:**
    - Luvas: saem de 0 a 14.
    - Subida contínua de +10 a +136 (~4,2 s), em `Easing.inOut(sin)`. A ponta passa pelo cotovelo em ~+50 (`tick`) e chega ao coração no +136; o `ding` no +140 cai junto com o anel de chegada.
    - Câmera: keyframes do médio do pulso até um plano aberto (rosto do Nico em cima, peito translúcido, rota e coração no meio). Depois segura até o fim do beat.
- `src/episodes/stent/overlays.tsx`:
  - **BodyMap:** silhueta SVG no molde do ep. 01, com painel `rgba(4,36,40,.78)` e borda menta. O coração e o pulso ficam acesos, e a rota pulso → cotovelo → ombro → coração é desenhada junto com o cateter. Depois a rota fica completa no balloon/stent.
    - Posição: **canto superior direito** (top 130, ao lado do FLUXO) em wall, narrow, lupa, balloon, stent e but. Vai para o **canto superior esquerdo** em wrist e travel, onde o medidor não aparece e assim não cobre o rosto do Nico.
  - **StentPill:** escudo menta com mini stent, uma cápsula branco/amarelo `#ffd84a` e um comprimido branco. Não tem nome de remédio nem prazo.
    - Entra no meds +30 com o `tap` e o mesmo pop do callout, e sai no corte para o close.
    - Fica num painel à esquerda (top 640). O Nico fica à direita.
- `src/episodes/stent/index.tsx`: o `catheter-wrist` está ligado e os overlays novos também.
  - O `clinic-meds` agora tem o **corte interno do +75**: plano médio com o Nico à direita, depois close no rosto em "Não pare sozinho".

**Ajustes da Parte 1 (feedback do orquestrador)**
- **(a) Espaço vertical:**
  - Câmeras mais fechadas: wall com fov 40 → 31, punch-in 27, narrow até 24,5, balloon 31, stent 31 → 22 e recuo 26, but 28.
  - O tubo agora ocupa y ≈ 650–1300, e não mais ~720–1220.
  - O alto do quadro ganhou o **BodyMap**, à direita do FLUXO.
  - A faixa y 1380–1900 fica livre de propósito: é a zona da interface do Shorts (título e botões).
- **(b) Reestenose (`but`):** o tecido virou uma **camada uniforme** (sem bordas moles) com uma linha branca fina na nova borda do lúmen.
  - O revestimento de trás quase não aparece (opacidade 0,16), então a malha não fica mais cinza-rosada. A espessura máxima é 0,17.
  - No close (+72), a câmera fica quase de frente para o plano de corte: duas faixas rosadas iguais apertam o vão dentro da malha. **Chevrons brancos** apontam para dentro ("o vão fecha"), e a barra FLUXO desce de 90 para 70.
- **(c) Fluxo:** agora são 4 fileiras de traços menta alinhados ao eixo (14 por fileira, alternados), sem rotação.
  - As fileiras seguem o lúmen livre: apertam no vão e desviam da placa e do tecido.
  - Quando o fluxo cai, os traços somem num padrão fixo; deixaram de ser posições aleatórias.
- **(d) Lente-lupa:** os quadros intermediários foram conferidos.
  - No f498, o quadrado com aro menta sai da lupa da Lupa e já mostra o plano interno.
  - No f504, o vidro passou da largura do quadro: só os aros de cima e de baixo cruzam a tela.
  - A troca funciona.

**Quadros de verificação** (`C:\Users\Tulio\Desktop\Films\Marca\stent-modelagem\parte2\`, prefixo `final-`): f80 (hook), f200 e f300 (wall), f440 (narrow), f474, f498 e f560 (lupa), f640, f700 e f750 (wrist), f800, f860, f890 e f905 (travel), f1000 (balloon), f1180 (stent), f1260 e f1345 (but), f1405 e f1460 (meds), f1580 (comment), f1720 (share).

**Limites conhecidos (Parte 2)**
- Os tempos do braço são offsets fixos dentro do beat. Com o manifest de voz, o wrist precisa de ≥ ~145 quadros e o travel de ≥ ~140. Os slots estimados hoje são 152 e 165.
- No close do pulso, o avental azul-claro opaco ocupa todo o fundo e o quadro fica chapado. Ele só fica translúcido no travel: deixá-lo translúcido antes mostraria o coração atrás do callout.
- A mão é um bloco com dedos e polegar e lê como "luva/mitene" de perto.
- No plano médio do pulso, o queixo e o pescoço do Nico aparecem cortados no alto do quadro.
- A cabeça do Nico (Patient ×6) domina a metade de cima do plano final do travel. É intencional (o rosto do Nico com o caminho até o coração), mas a cabeça fica grande.
- No plano aberto do travel, o trecho do cateter no antebraço passa pela faixa das legendas (y ~1150–1300).
- O BodyMap muda de lado (direita ↔ esquerda) nos cortes lupa → wrist e travel → balloon, com fade de 8 quadros.
