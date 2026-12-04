# Ep. 03 (stent): Direção 3, revisão do render
Data: 2026-11-23 · Plataforma: youtube-shorts (1080x1920, 30 fps) · Render: só PT, voz neural

## Veredito: APROVADO COM RESSALVAS
Os problemas de quadro que achei foram corrigidos no código: travel, lupa, enquadramento do meds, aviso de saúde e fala do `comment`. O Sonnet pode fazer o render final. As ressalvas abaixo não bloqueiam este teste, mas a **validação médica** (item 1) precisa acontecer antes de publicar.

Material revisado:
- folhas de contato `Marca/stent-montagem/sheet-a..g` e frames soltos;
- o rascunho `Shorts/rascunho-stent.mp4` (folha de 1 quadro a cada 1,5 s);
- a capa `Capas/stent-pt-vertical.png`;
- o manifest de voz.

Os stills novos estão em `C:\Users\Tulio\Desktop\Films\Marca\stent-revisao\`: `rev-f*.png` e as folhas `sheet-rev-1.png` / `sheet-rev-2.png`.

## O que corrigi
| # | Problema | Onde | Correção |
|---|---|---|---|
| 1 | **travel** (f~760–850): o coração ficava cortado na borda direita e o rosto do Nico aparecia pela metade no topo. Era o meio do movimento de câmera. | `src/episodes/stent/story.ts`, `armCam` | Novos keyframes. Um recuo rápido (+0→+34) leva a um quadro que já mostra a cabeça inteira com folga, o coração e a rota completos. Depois vem uma deriva lenta até o aberto final (fov 40→39, alvo y 8,3). Agora a rota fica acima das legendas. Só os ~10 primeiros quadros do recuo ainda mostram parte do rosto, e a câmera está em movimento nesse trecho. Stills: `rev-f790`, `rev-f880`. |
| 2 | **lupa** (f~470): a legenda caía sobre o tronco da Lupa. | `story.ts`, `lupaPose` | A Lupa termina a entrada em x = −2,5 (antes −1,4). Ela fica no terço esquerdo, fora da faixa central das legendas, com a lente ainda sobre a placa. A origem da transição de lente é calculada sozinha (`glassOnScreen`). Stills: `rev-f470`, `rev-f490` (a lente abre sobre a placa). |
| 3 | **meds** (plano médio): mesmo com o enquadramento novo, a orelha e o lado da cabeça do Nico encostavam na borda direita, na coluna dos botões do Shorts. | `src/episodes/stent/index.tsx`, `medsWide` | A câmera recuou 0,45 e o alvo foi para x 0,24 / y 1,5. Agora o Nico está inteiro, com ~10% de margem à direita, e o StentPill fica à esquerda sem cobri-lo. Stills: `rev-f1400`, `rev-f1440`. |
| 4 | **Aviso de saúde** em top 1430: ficava **dentro da zona da interface do Shorts** (título e canal, y > 1380). É o aviso obrigatório. | `src/episodes/stent/overlays.tsx`, `HealthNotice` | Subiu para top 1135, logo acima das legendas (1240). Stills: `rev-f1700`, `rev-f1780`. |
| 5 | **comment**: a fala estourava o slot e a voz ficava em +42%. | ver abaixo | Slot +0,8 s. A voz foi para **+30%** (no limite aceito) e cabe: 4,37 s / 4,51 s. |

### Decisão do `comment`: aumentar o slot, sem mudar o texto
- **O motivo:** a fala não é longa em caracteres. Ela é lenta por causa das pausas. A voz faz ~0,66 s de pausa depois de "sabia?" e ~0,2 s nos ":" e na vírgula. O slot é estimado por caracteres (CPS 15), e encurtar o texto encurta o slot na mesma proporção. Com "Você sabia? Comenta uma palavra: CORAÇÃO." (41 car.), o slot cairia de 119 para 97 quadros. A pausa do "?" continuaria igual, e a voz ficaria de novo acima de +40%. Tirar 6 quadros do `share` também não bastava: para chegar a +30% eram precisos ~+20 quadros.
- **O que mudou:**
  - `slotExtra` (segundos, opcional, padrão 0) por beat, lido nos três lugares que calculam o slot e precisam bater: `src/reels/reelsTimeline.ts`, `scripts/voice/generate-voice.mjs` e `scripts/publish/validate.mjs`.
  - No roteiro, só o beat `comment` ganhou `"slotExtra": 0.8`. **O texto PT/EN não mudou.**
  - A catarata não usa o campo. O quadro 1500 do `Reels-Catarata-PT-Legendas` continua **idêntico em bytes** a `stent-modelagem/catarata-depois-f1500.png` (`stent-revisao/catarata-revisao-f1500.png`).
- **Efeito na timeline:**
  - `comment` 1519–1662 (143 quadros, antes 119);
  - `share` 1662–1803;
  - cartão final 1803–1893;
  - total **1893 quadros (63,1 s)**, antes 1869.
  - Tudo no `share` e no cartão é relativo ao beat e só desliza.
- **Voz:** rodei `npm run voice:stent`. O manifest só mudou no `comment` (4,008 s / +42% → 4,368 s / +30%). Os outros 11 beats ficaram com a mesma duração e a mesma taxa. O `wall` também está em +30%, como antes.
- `validate.mjs --platform youtube-shorts`: 0 erros (só o aviso de título não informado).
- **O SRT `Shorts/Stent-roteiro-dublagem-PT.srt` e o rascunho ficaram defasados.** Eles precisam ser regerados no render final.

### Verificações
- `npx tsc --noEmit`: limpo (sem erros fora de `_to_delete/`).
- Catarata f1500: idêntica em bytes.
- **Placeholder:** nenhum. As 6 cenas do roteiro (`react`, `artery-plaque`, `catheter-wrist`, `balloon-stent`, `clinic-meds`, `clinic-cta`) têm um case próprio. O `PlaceholderScene` só sobra como `default`.

## Checagens da revisão (o que está OK)
- **Callout × legenda:** nenhuma sobreposição. Callouts e legendas também não caem na zona da interface (y > 1380). O BodyMap e o FLUXO ficam no topo, fora da coluna de botões.
- **Marca:** paleta azul-petróleo/menta/amarelo, blocos e Inter respeitados. A Lupa não fala, As Mãos aparecem só como luvas e o Nico usa o avental em todo o episódio. O cartão final `STENT` tem a onda menta.
- **Sem sangue:** o coágulo é um bloco vinho fosco, sem líquido. A entrada da agulha é um ponto de luz menta.
- **Correção médica visual:**
  - nada sugere que o stent previne infarto;
  - o `but` mostra a reestenose (tecido rosado, FLUXO 90→70);
  - o `meds` só mostra o escudo e os comprimidos, sem nome de remédio.
- **Anti-template:** o episódio tem mundos próprios (corte de artéria, rota pulso→coração em raio-X, balão/malha) e não é a catarata com outros nomes. O CTA segue a fórmula do canal ("E aí, ...? Comenta ..."), e isso é intencional.
- **Clareza por beat:**
  - placa cresce → FLUXO cai → a lente mostra a ruptura e o coágulo;
  - agulha no pulso → cateter sobe até o coração;
  - balão empurra → stent fica → tecido volta → remédio → CTA.
  - Dá para entender sem ler.

## Ressalvas (não corrigidas)
1. **Validação médica pendente** (antes de publicar). Um cardiologista intervencionista deve confirmar:
   - (a) a **ordem balão → stent**: no vídeo, o stent aparece com o balão já inflado e o balão murcha e sai. Na prática, o stent costuma ir montado no balão. Se pedirem, basta acoplar `stentState.expand` a `inflate` em `story.ts`;
   - (b) a **rota simplificada do cateter**: radial → braquial → axilar → subclávia → aorta → coronária, desenhada como uma curva só.
2. **Hook:** o callout ARTÉRIA ENTUPIDA fica sobre o cabelo e a testa do Nico. Não cobre olhos nem boca, então foi aceito. O hook é um plano só de ~5,3 s, só com deriva.
3. **Close do pulso (wrist):** o avental azul opaco ocupa o fundo e o quadro fica chapado. A mão lê como "mitene". Ainda assim, o gesto (agulha → ponto menta) se entende. Isso já estava nos limites da modelagem.
4. **Legenda sobre a placa:** no `but` (close) e no plano interno da `lupa`, a legenda passa sobre a base da placa amarela. O texto branco com contorno continua legível.
5. **Capa:** o olho esquerdo do Nico tem um quadrado claro no lugar da pupila (o direito é escuro). Parece um reflexo e pode ler como defeito no tamanho de miniatura. Vale conferir em `src/covers/`. Não mexi.
6. **Aviso de saúde:** com 36 px, fica pequeno no celular, mas legível. Agora está fora da interface.

## Correções pós-teste (2026-11-23, ressalvas 2–6)
Só código e stills. O render final de vídeo **não** foi refeito (fica com o Sonnet). Roteiro, falas, tempos e manifest de voz não mudaram.
Stills de antes/depois: `C:\Users\Tulio\Desktop\Films\Marca\stent-revisao2\` (`antes-f*.png`, `depois-f*.png` e as folhas `sheet-pulso.png`, `sheet-placa.png`, `sheet-aviso.png`).

| Ressalva | Status | O que mudou |
|---|---|---|
| 3a. Pulso chapado (avental azul de fundo) | **Corrigido** | `ArmWorld.tsx`: novo `AccessSet`, com um campo cirúrgico azul-petróleo (`#0f5f66`, mesma família do fundo) sobre o tronco, duas dobras mais escuras e uma tala de braço (`#167078`) sob o antebraço. Também entrou um foco de luz (`Lamp`, spot na entrada) com o preenchimento reduzido. Agora são dois planos em profundidade e a pele contrasta com o fundo. `story.ts`: o close do wrist ficou 3/4 de cima (câmera `[1.6, 11.7, 10.6]`, fov 28), mostrando a face palmar e a lateral do antebraço, e a mão aparece inteira. O campo e a luz valem no wrist todo e somem nos quadros 0–16 do travel, junto com o raio-X. Stills `depois-f640/660/700/780/800`. |
| 3b. Mão "mitene" | **Corrigido** | Novo `Hand`: palma, quatro dedos separados (vão visível, nós dos dedos, duas falanges com a ponta curvada, comprimentos diferentes, leve leque) e polegar em dois blocos. As luvas (`BigGlove`) também ganharam vão entre os dedos. O gesto agulha → ponto menta continua no mesmo quadro e no mesmo lugar. |
| 6. Aviso de saúde pequeno | **Corrigido** | `overlays.tsx`, `HealthNotice`: o texto passou de 36 para **50 px**, peso 700, fundo 0,72. Coube em **1 linha** (~850 px com o padding). A faixa fica em y 1126–~1206, abaixo do queixo do Nico e acima das legendas (1240), fora da interface (> 1380). O texto é o mesmo. Stills `depois-f1720/1790`. |
| 4. Legenda sobre a placa (`but` close e plano interno da `lupa`) | **Corrigido só com câmera** | `butCam` (close): fov 37→35 passou a 46→44 e o alvo y foi de 0,05 para −0,35. `lupaInnerCam`: fov 36 → 42 e alvo y de 0,05 para −0,17. A placa termina acima de ~1230. Só a borda clara da parede encosta no topo da legenda. No `but`, a parede de cima passa uns ~30 px sob a base do BodyMap. O plano ficou um pouco menos fechado, mas o coágulo, a malha e as fitas rosadas continuam legíveis. Stills `depois-f530/560/600/1300/1345`. |
| 5. Capa, "quadrado claro" no olho | **Não era defeito do stent; nada mudou** | As capas `stent-*` têm as duas pupilas escuras: medi o pixel no PNG e re-renderizei `Capa-stent-pt-vertical`, que saiu **idêntica em bytes** à de `Capas\`. O quadrado claro é o olho turvo **intencional** da capa da catarata (`cloudy: true` em `covers.json`, pupila `#dcd6c4` em `PatientHead`). `BlockKit.tsx` não foi tocado e `npm run covers` não foi rodado. |
| 2. Callout do hook sobre a testa | não pedido | sem mudança |

Verificações:
- `npx tsc --noEmit`: limpo.
- `Reels-Catarata-PT-Legendas` f1500 continua **idêntico em bytes** a `stent-modelagem/catarata-depois-f1500.png` (cópia em `stent-revisao2/catarata-f1500.png`).

A conferir no render:
- a entrada e a saída do campo e da luz no início do travel (16 quadros, junto com o raio-X);
- se o plano médio do wrist, com o campo, continua lendo bem com a cabeça do Nico no topo (o enquadramento não mudou).

## O que o Tulio deve conferir ao assistir (só dá para confirmar ouvindo/vendo em movimento)
- **Sincronia voz/SFX:**
  - `tap` no toque da agulha (wrist +80);
  - `ding` na chegada ao coração (travel +140);
  - `chime` no pulso branco do balão (balloon +90);
  - `error` no coágulo (lupa +95);
  - `ding` do `comment` (+60, agora num beat 24 quadros mais longo).
- **Voz do `comment` a +30%:** ver se não soa apressada. Se soar, subir `slotExtra` para 1,0 (~+24%) e rodar `npm run voice:stent` de novo.
- **Movimento do travel:** o recuo rápido (~1,1 s) deve parecer intencional, não um tranco.
- **Transição lente-lupa** com a Lupa na nova posição (f~494–514).
- **Volume dos SFX** em relação à voz, e se os WAVs regravados na modelagem soam iguais na catarata.
- **Aviso de saúde** na posição nova: ver se não briga com o rosto ou os ombros do Nico no `share`.
