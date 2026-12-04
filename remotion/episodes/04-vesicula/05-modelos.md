# Ep. 04 (vesícula): aprovação da decupagem e modelos
Data: 2026-11-23 · Plataforma: youtube-shorts (1080x1920, 30 fps) · Render: só PT · Direção/modelagem: Opus

## Direção 2: veredito da decupagem
**APROVADO COM AJUSTES.** A decupagem está clara e o ritmo funciona, com troca de imagem a cada ~2-4 s. A crew segue o `cast.json`: Nico reage, a Lupa só revela (não opera) e As Mãos aparecem só como instrumentos. As 10 dúvidas foram respondidas e os ajustes foram gravados em `04-decupagem.json`, no bloco novo `direcao` e nos campos `zonaSegura`, `hook.cameraDetalhe`, `lupa.cameraDetalhe` e `sfxNovos`. O texto do roteiro não foi alterado.

### As 10 respostas (resumo)
1. **belly-holes:** uma barriga só, grande. Duas lado a lado ficariam com ~450 px cada no 9:16. A comparação acontece no mesmo corpo, em sequência. Primeiro, a linha de incisão grande **fechada** é desenhada. Depois, ela vira um contorno tracejado fraco e os 4 furinhos acendem. A vesícula verde-oliva aparece pela pele desde o quadro 0, então a pergunta tem o órgão e os furos na mesma imagem.
2. **Órbita no gás:** aprovada até ~35°. A órbita vai para o lado direito do Nico (-x), onde ficam os furinhos e a vesícula. Linhas de contorno de atlas na parede tornam a tenda legível.
3. **clip:** ~5 s contínuos, sem `slotExtra`.
4. **Aviso:** só o cartão (face B), sem a faixa `HealthNotice`.
5. **consult-note:** fundo azul-petróleo liso, com o piso da marca e sem `ClinicWorld`. Nico casual, em pé, enquadrado até a cintura.
6. **Risco:** clipe-fantasma aprovado. Ele **para antes** da via biliar e nunca encosta. O anel vermelho só aparece em fade.
7. **GradeMil:** aprovada. Os 3 blocos acesos ganham um anel amarelo para ficarem legíveis no celular.
8. **lupa:** fica em 4,43 s, com a sequência reordenada (ver abaixo). Se a voz acabar antes, o pulso pode ser adiantado só em `pulseAt` (`story.ts`).
9. **Hook × capa:** confirmado. O 1º quadro é a barriga com a pergunta, e a capa continua sendo o Nico em reação.
10. **hiss:** não será criado. O beat `gas` usa `whoosh-low` a 0,22.

### Ajustes extras da Direção
- **Callouts em top 400 para todos os beats.** No shell (`ReelsOverlays.Callouts`), o callout centrado em `left: 540` só tem 540 px de largura disponível. Por isso, textos com 2 palavras ou mais quebram em 2 linhas, como "DUAS / ESTRUTURAS". Em top 400, eles terminam em ~560, acima da faixa do assunto. VIDEOLAPAROSCOPIA, por ser uma palavra só, cabe em uma linha a 76 px. ⚠ Isso vale para todos os episódios e é uma pendência do shell (ver Pendências).
- **BodyMapAbdomen no canto superior esquerdo** (left 36, top 150, 180 px). Na posição left 40/top 780, ele invadia a faixa do assunto e a das legendas.
- **As Mãos dentro do abdome** aparecem só como instrumentos finos de 5 mm, com uma faixa lilás na haste (a cor da luva da equipe). Uma luva dentro da cavidade não faria sentido. Fora do corpo, aparecem só os pontos lilás do beat `gas`.
- **pear-stalk-cut sem gordura:** o pedúnculo e os dois tubos aparecem neutros (cor creme). Eles só ganham cor e nome na janela (beat `lupa`). É isso que dá força à revelação.
- **Rótulos** "DUCTO CÍSTICO" e "ARTÉRIA CÍSTICA" entram um de cada vez, com uma linha fina, e saem depois do pulso. O texto fica em `src/episodes/vesicula/text.ts` (PT/EN).

## O que foi modelado (todos os 16 itens de `modelosNovos`)
O código está em `src/episodes/vesicula/`. O episódio está registrado como `vesicula` em `src/episodes/index.ts`. O `src/Root.tsx` tem a pasta **Shorts-Vesicula** com `Shorts-Vesicula-PT-Voz` e `Shorts-Vesicula-PT-Legendas` (1883 + 90 = 1973 quadros, 65,8 s pelo cálculo de slots).

| Item da decupagem | Onde está | Como ficou |
|---|---|---|
| **TwoTubesWindow** (a revelação) | `GallbladderWorld.tsx` + `story.tubesLupa/tubesClip/tubesRisk` | Vista frontal de atlas. O fígado `#8f5a48` fica atrás e em cima, como marco, e a borda inferior dele passa por trás do corpo da vesícula (é o leito). A vesícula é uma pera torneada facetada (fundo, corpo, bolsa de Hartmann e colo) em verde-oliva `#7d8a3f`, fosca e com opacidade de 0,9, nunca menta. O ducto cístico `#d6c45a` sai do colo e encontra a via biliar principal. A artéria cística `#cf6a62` sai de dentro do fígado e chega ao lado de cima do colo. A via biliar principal `#cfe3b0` é mais grossa e translúcida, com um aro branco fino que vira contorno estável em `risk`. Seis blocos de gordura `#eee0c3` cobrem o triângulo de Calot (`surround` vai de 1 a 0,12). Props: `fundusLift` (rotação em torno do colo, que mostra o leito), `revealDuct/revealArtery` (cor de creme para a cor própria), `clips` (0..2 por estrutura, proximal e depois distal), `cutDuct/cutArtery` (fenda só visual, sem sangue), `detach`, `exit` (squash ao passar pelo furinho), `port`, `pulse`, `ghost` e `tools` |
| GallbladderWorld (pear-stalk-cut) | mesmo modelo, `cutaway` | Metade da frente removida, como a artéria do ep. 03. A face de corte é `#94a04e` e o interior `#5c6b2e`. A bile `#b9a63a` aparece no plano de corte, com nível **horizontal** de verdade (polígono recortado). |
| PedrinhasDeBloco | `GallbladderWorld.tsx` (STONES) | 5 blocos `#b8bcb9` de tamanhos diferentes que caem suave (pousam em +70/82/94/108/118). A pedra 0 sobe pelo corpo e trava no colo (`lodge`). |
| InstrumentosLaparoscopicos | `GallbladderWorld.tsx` (`Instrument`) | Haste `#d9dfe0` com faixa lilás, duas garras articuladas e ponta menta. Há três tipos: pinça (segura o fundo do lupa até a saída), clipador (traz o clipe na ponta) e tesoura (lâminas finas). A versão fantasma tem opacidade 0,35. |
| VesiculaSolta + saída | `gbMatrices()` | Matriz de levantar × matriz de soltar/sair. Os cotos distais (com os clipes distais) vão junto. Os cotos proximais e os clipes ficam, e o quadro final mostra fígado, leito e cotos clipados. |
| BellyWorld | `BellyWorld.tsx` | Tronco de bloco do Nico: pescoço, ombros, braços, calça `#3d4a63` e rebordos costais como marco. A parede da frente é uma malha que se curva como barriga e sobe como tenda (`tent`). Por dentro: fígado, vesícula (a mesma pera, em escala), estômago e alças. A opacidade de cada camada é controlada à parte. |
| IncisaoFechada | `BellyWorld.tsx` (`Incision`) | Uma linha `#cfe3dd` com marquinhas de pontos, abaixo do rebordo costal direito. Quando vira contorno (`ghost`), fica tracejada e fraca. Nunca é uma ferida aberta. |
| Furinhos | `BellyWorld.tsx` (`Port`, `PORTS`) | Umbigo, abaixo do esterno, subcostal direito e flanco direito. Cada um é um furo escuro com anel e halo de luz estável, menta ou lilás. |
| NevoaCO2 + TendaAbdominal | `BellyWorld.tsx` (`Mist`, `Wall`) | 40 nuvens brancas (opacidade 0,14-0,36) saem do umbigo e ocupam o espaço entre os órgãos e a parede. A parede sobe até 0,72 u. Linhas de contorno de atlas mostram a curvatura. |
| Lupa na cena | `story.lupaPose` + `BellyWorld` (`lupa`) | `Guide` de jaleco em pose fixa entra andando ao lado do tronco. A lente dela vira a transição `LensWipe` para dentro. Ela não opera. |
| NicoPoses + "desconforto leve" | `src/brand/Crew.tsx` (props novas) + `NicoWorld.tsx` | `armR/armL` (cotovelo e mão), `browTilt`, `mouth="small"` e `bodyOpacity`. Os padrões mantêm idêntico tudo o que já existia (a ficha do elenco renderizou igual). As poses foram registradas em `brand/cast.json`. |
| GasShoulderWorld | `NicoWorld.tsx` (`Inside`) | Perfil do Nico com o corpo translúcido: cúpula direita do diafragma, fígado embaixo, nuvem fraca **abaixo** do diafragma e uma linha do nervo `#fff1b8` desenhada do diafragma, subindo pelo pescoço, até o ombro (brilho contínuo). O ponto amarelo fica no ombro. O gás não chega ao ombro. |
| CartaoBloco | `overlays.tsx` (`CartaoBloco`) | Cartão 2D preso à mão projetada. A face A mostra **BILE** a 150 px, com sublinhado oliva e um "pulinho" de 1,06 no `ding`. A face B gira (scaleX) e mostra o aviso **tirado do roteiro** (última frase do beat `share`, sem o "MAS LEMBRE-SE,") em 3 linhas de 66 px. |
| BodyMapAbdomen | `overlays.tsx` | De frente, com o fígado e a vesícula oliva (anel menta estável). Em `pain`, aparece a zona amarela fixa, que vai do meio para a direita do Nico. Em `shoulder`, aparece o perfil com diafragma, nuvem, linha do nervo e ombro. |
| IconeEnvio | `overlays.tsx` (`SendIcon`) | Avião de papel menta com borda branca, que sai do cartão para a direita. |
| GradeMil | `overlays.tsx` | 40×25 blocos (1.000). 3 deles acendem em amarelo e ganham um anel. A grade entra depois do recuo (risk +80). |
| Extras | `overlays.tsx` | `PulseGlow`: brilho 2D que acompanha o pulso único. `ReverseSweep`: varredura reversa de 12 quadros na entrada de `risk`, com "◀◀" e sem flash. |

**SFX:** a lista está em `src/episodes/vesicula/index.tsx` (`SFX`) e segue o campo `sfx` de cada beat. O shell já toca o whoosh de troca de cena (`whoosh-low` em lupa/clip/risk) e o pop dos callouts. Há quatro cliques suaves nos clipes, sem nenhum som de corte. O `chime` é só o do pulso. `phaco` e `drip` não são usados. Nenhum WAV novo foi criado.

## O que ficou simplificado (e por quê)
- **Anatomia:** a pera é um sólido de revolução facetado e os tubos são curvas fixas. Não há variações anatômicas (artéria posterior, ducto acessório). A "janela" mostra o critério da visão crítica de segurança, não uma regra anatômica (ver revisão do cirurgião).
- **Clipes:** um clipe proximal e um distal por estrutura, colocados um de cada vez. Na prática, costuma haver 2 proximais, mas o roteiro não fala em número.
- **Corte:** é só uma fenda que se abre entre os clipes, sem tecido rasgado e sem som.
- **Saída:** a vesícula encolhe e "achata" ao passar pelo furinho. Não há bolsa de retirada.
- **Tenda:** é uma malha com uma elevação em cosseno. Os órgãos não se mexem. Na vista de 3/4 a tenda se lê pelas linhas de contorno, mas é discreta (ver Pendências).
- **Nico:** fica em pé nos beats de consultório (sem cadeira). As poses são pontos fixos de cotovelo e mão, interpolados (sem rig).
- **Mãos fora do corpo:** aparecem só como pontos lilás (gas). Não há luvas em cena neste episódio.

## Como conferir
- Tipos: `npx tsc --noEmit`. Os únicos erros são os antigos de `_to_delete/`, fora de `src/`. Lint: `npx eslint src/episodes/vesicula src/brand/Crew.tsx`, com 0 problemas.
- Quadros-chave (composição `Shorts-Vesicula-PT-Legendas`), com `npx remotion still src/index.ts Shorts-Vesicula-PT-Legendas out.png --frame=N`:

| Quadro | O que deve aparecer |
|---|---|
| 20 | Barriga com a vesícula oliva pela pele e a linha da incisão sendo desenhada; "POR FURINHOS" |
| 100 | Incisão tracejada fraca, 4 furinhos acesos, push-in |
| 183 / 253 | Corte da vesícula: bile subindo / pedrinhas no fundo, "PEDRINHA" |
| 294 | Pedra travada no colo |
| 412 | Nico com a mão na barriga, brilho amarelo à direita dele, sobrancelhas de desconforto |
| 529 / 599 | Vesícula destacada (outros órgãos somem) / ponto menta no umbigo |
| 748 | Tenda subindo, névoa, "GÁS CO2" |
| 818 | A Lupa ao lado do tronco com a lente levantada |
| 872 / 892 | Gordura translúcida, ducto amarelo + rótulo / artéria vermelha + rótulo |
| 909 | **Pulso único** (ducto e artéria brancos + brilho) |
| 965 / 1021 | Clipador no ducto / tesoura entre os clipes |
| 1040 / 1070 / 1090 | Vesícula se soltando / saindo pelo furinho / quadro limpo (fígado, leito, cotos clipados) |
| 1153 | Via biliar com contorno branco, clipe-fantasma parado antes dela, anel vermelho |
| 1213 | GradeMil 3 em 1.000 |
| 1296 / 1406 | Nico de perfil com a mão no ombro / tronco translúcido, nuvem sob o diafragma, nervo até o ombro |
| 1540 / 1625 | Close boca aberta / cartão BILE |
| 1700 / 1820 | Avião de envio / cartão do aviso em 3 linhas |

- Os dois episódios anteriores continuam iguais. Nenhum arquivo de `src/cataract/`, `src/episodes/catarata/` ou `src/episodes/stent/` foi alterado. O `Elenco-ficha` e o stent (quadro 900) renderizaram normalmente depois da mudança em `Crew.tsx`.

## Pendências (para o Sonnet e para o Tulio)
1. **Voz:** `node scripts/voice/generate-voice.mjs --narration episodes/04-vesicula/02-roteiro.json --out public/voice/vesicula --langs pt` (`voiceDir` = `voice/vesicula`). Não há script `voice:vesicula` no package.json. Depois do manifest, conferir se a fala de `lupa` termina antes do pulso (+104). Se não terminar, ajustar `pulseAt` e o `chime` juntos.
2. **Render de teste e Direção 3:** ver os quadros acima em movimento. Pontos de atenção:
   - legibilidade da tenda na vista de 3/4 (se ficar fraca, subir `TENT_H` ou a opacidade das linhas de contorno);
   - o rótulo da artéria perto da 2ª linha do callout;
   - a pose do braço na dor.
3. **Shell (todos os episódios):** o callout centrado quebra em 2 linhas por falta de largura. Uma correção possível é `whiteSpace: "nowrap"`/`width: "max-content"` em `ReelsOverlays.Callouts`. Não mexi porque isso mudaria a catarata e o stent. A decisão é do Tulio.
4. **Revisão do cirurgião:** a lista que está em `03-direcao-roteiro.md` continua valendo, em especial a animação das duas estruturas, a ordem clipar → cortar → soltar → retirar, um clipe de cada lado e o clipe-fantasma como imagem de "confundir os tubos".
5. **Documentação de fontes:** os ajustes A, B e C de `03-direcao-roteiro.md` continuam com o Haiku, antes de publicar.
