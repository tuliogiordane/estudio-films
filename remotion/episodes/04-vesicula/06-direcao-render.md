# Ep. 04 (vesícula): Direção 3, revisão de quadros e som (Portão 2)
Data: 2026-11-23 · Plataforma: youtube-shorts (1080x1920, 30 fps) · só PT · Composição revisada: `Shorts-Vesicula-PT-Legendas` (o SFX é o mesmo na `-Voz`)

## Veredito: CORRIGIR
São 2 correções, ambas localizadas: (1) a voz do `comment` mais lenta, com novo sincronismo do BILE; (2) a tenda de gás ainda não lê em 3/4. O resto passou. Já corrigi o braço na dor e reforcei os contornos da tenda no código (ver "O que corrigi").

Material revisado:
- os 31 quadros em `Marca\vesicula-revisao\`;
- as capas `Capas\vesicula-pt-vertical.png` / `-wide.png`;
- a voz em `public/voice/vesicula/pt/*.mp3`, medida com `ffmpeg silencedetect` (-35 dB, 0,12 s);
- o manifest;
- a lista SFX de `src/episodes/vesicula/index.tsx`.

Stills novos estão em `C:\Users\Tulio\Desktop\Films\Marca\vesicula-revisao\direcao3\`. Os de "antes" estão na raiz, `depois\` tem os quadros depois das minhas correções e `full\` tem os quadros em escala 1.

Timeline atual: hook 0–133 · stones 133–272 · pain 272–429 · treatment 429–628 · gas 628–802 · lupa 802–950 · clip 950–1108 · risk 1108–1271 · shoulder 1271–1450 · comment 1450–1673 · share 1673–1898 · cartão 1898–1988 (66,3 s).

## Correções pedidas

1. **Voz do `comment` (+30%) apressada → `slotExtra` 0,8 → 1,6 e novo sincronismo do BILE.**
   - **Medição:** a primeira frase ("Em geral, dá para viver normalmente sem ela.", 44 car.) sai em 2,15 s, ~20 car./s. As outras falas a +12% ficam em ~17 car./s. As pausas longas (0,73 s depois de "ela.", 0,71 s depois de "disso?") salvam a compreensão, mas o CTA é a fala que mais precisa ser clara.
   - **Problema de sync que já existe hoje:** o `ding` do BILE (comment +180 = f1630) e o pop do cartão (+178..188) vêm **~9 quadros antes** de a voz dizer "BILE" (início em 6,17 s → f1639).
   - **O que fazer:**
     - a) `episodes/04-vesicula/02-roteiro.json`, beat `comment`: `"slotExtra": 1.6`. O texto não muda. Pela conta, a voz cai para ~+18% (~7,9 s num slot de ~8,0 s), o `comment` ganha +24 quadros e o vídeo fica com 2012 quadros (67,1 s). O `share` e o cartão só deslizam.
     - b) Regere só a voz PT:

       ```
       node scripts/voice/generate-voice.mjs --narration episodes/04-vesicula/02-roteiro.json --out public/voice/vesicula --langs pt
       ```
     - c) Meça os inícios no `comment.mp3` novo:

       ```
       ffmpeg -i public/voice/vesicula/pt/comment.mp3 -af silencedetect=noise=-35dB:d=0.12 -f null -
       ```

       O frame de cada fala é `comment.start + 4 + round(s*30)`. Hoje: "Sabia" em 3,02 s, "E aí" em 4,44 s, "BILE" em 6,17 s. A +18% deve ficar perto de 3,3 / 4,9 / 6,8 s.
     - d) Ressincronize com esses valores, mantendo as mesmas relações de hoje:
       - `src/episodes/vesicula/story.ts`: `CM_CLOSE` = início de "Sabia" − 2 (hoje 93, deve ir a ~103); `CM_CARD` = fim de "disso?" (hoje 117, deve ir a ~127); o pop do cartão em `card()` (`comment.start + 178/182/188`) = início de "BILE" − 2 / +2 / +8;
       - `src/episodes/vesicula/index.tsx` (SFX): `["comment", 93, "tick"]` e `["comment", 117, "tick"]` vão para os novos `CM_CLOSE`/`CM_CARD`; `["comment", 180, "ding"]` vai para o início de "BILE" − 1.
     - e) Re-render dos stills 1555, 1640 e 1715+24. Confira se o cartão BILE aparece junto com a palavra.
   - **Nota:** as legendas palavra a palavra da versão `-Legendas` usam a estimativa CPS e não o slot. Nela, a palavra BILE entra ~+176, antes do ding novo. Isso já acontecia no stent e é aceitável, porque a versão `-Legendas` não tem voz.

2. **A tenda de gás não lê em 3/4 (f~730–800, e no plano externo da `lupa`, 802–836).**
   - **Problema:** a 35° de órbita, o perfil do domo (frente até z ≈ 1,46) fica **dentro** da silhueta do tronco. A projeção do domo dá ≈ 0,84, a da parede lateral direita do tronco ≈ 1,33 e a do braço direito ≈ 1,53. Por isso nada se destaca contra o fundo. A barriga lê como "caixa com névoa e linhas curvas", e não como "parede que subiu". Reforcei os contornos (ver abaixo), mas a melhora é pequena (`direcao3\depois\cmp-tent-f790.png`).
   - **O que fazer:**
     - em `src/episodes/vesicula/story.ts`, subir `ANG` de 35° para **~60°**. A partir de ~55°, o domo sai da silhueta;
     - reajustar `lupaPose` (posição x/z e `rotationY = π − ANG + 0,2`) para a Lupa continuar entrando pela direita, inteira, acima das legendas, com a lente sobre a porta da câmera. `glassOnScreen` se recalcula sozinho;
     - conferir se os 4 portais e os 2 pontos lilás continuam visíveis.
   - Se 60° esconder demais os portais, a alternativa é parar a órbita em ~45° e esmaecer (opacidade → 0,25) o braço e o ombro do lado direito da tela durante o `gas`. Pela conta, só isso **não** basta; teria de vir junto com o domo maior (`TENT_H` 0,72 → ~1,0).
   - **Critério de aceite:** em f790, o arco frontal do domo deve aparecer contra o fundo azul-petróleo, fora do contorno do tronco. Stills para conferir: 700, 748, 790, 818, 830.

## O que corrigi (modelagem, sem mudar tempos nem texto)
| # | Problema | Onde | Correção | Stills |
|---|---|---|---|---|
| A | **Braço na dor**: a mão e o brilho ficavam em y 1,30 (74% da altura do tronco, sobre o **peito**), e isso lia como dor no coração. O antebraço subia "dobrado" a partir de um cotovelo baixo. | `src/episodes/vesicula/story.ts` (`painNico`) e `NicoWorld.tsx` (grupo do `painGlow`) | Mão em y 1,15 (parte de cima da barriga) e cotovelo para fora (`[0.46, 1.10, -0.12]`). Agora o braço desce ao lado do corpo e o antebraço cruza a barriga. O brilho também desceu para 1,15. A câmera desceu 0,08 nos dois planos (1,62→1,54 e 1,58→1,50) para o rosto continuar na faixa. A mão termina bem acima da legenda. O deslize "meio → direita dele" continua igual. | antes `f345/f380/f420` na raiz de `direcao3\`; depois `direcao3\depois\f330/f380/f412/f425` |
| B | Contornos da tenda fracos | `src/episodes/vesicula/BellyWorld.tsx` (Polylines de contorno) | Raio 0,016→0,024, opacidade 0,75→0,95. Ajuda, mas não resolve; ver correção 2. | `direcao3\depois\cmp-tent-f790.png` |

`npx tsc --noEmit`: limpo.

## Checagens (OK)
- **Zona segura do Shorts:** callouts em top 400 (terminam em ~560), legendas centradas em y ~1310 (base em ~1360) e BodyMap no canto superior esquerdo. Nada importante passa de y 1380. Nos quadros 599 e 1421, o que está abaixo de 1380 é só calça e pernas.
- **Legenda sobre placas:** a legenda sempre fica abaixo dos cartões BILE e do aviso (base dos cartões ≤ 1140) e abaixo da GradeMil (base ~1160). Em f100 a legenda passa sobre a calça azul-escura e em f599 sobre a pele, mas o contorno segura a leitura.
- **Rótulo da artéria × 2ª linha do callout (892, 905, 909, 934, 937, 940):** "ARTÉRIA CÍSTICA" ocupa y ~585–640 e "ESTRUTURAS" termina em ~550. Há ~30 px de folga e nada se sobrepõe. Os rótulos entram um de cada vez (+62 / +76) e somem em +138..148, antes do corte.
- **Um único pulso de luz:** cascas brancas e brilho radial em lupa +126..138 (f928–940; pico em 934, quase zero em 937). Não há outro pulso no episódio: o nervo do ombro acende uma vez e fica fixo, o contorno da via biliar no `risk` é fixo e o ReverseSweep não tem flash. A fala da `lupa` termina em ~f902, antes do pulso.
- **Vesícula nunca menta:** verde-oliva em todos os planos. O menta aparece só nos portais, no ponto da câmera, nas guias e no contorno dos cartões.
- **Nada de sangue nem ferida aberta:** o corte grande do hook é uma linha com pontos, como cicatriz desenhada. Os portais são aros menta. No `clip`, o leito do fígado fica só um pouco mais claro. A tesoura corta sem som.
- **Aviso de saúde no share (1772–1898):** cartão branco com 3 linhas a 66 px ("ISTO NÃO / SUBSTITUI / CONSULTA MÉDICA"), em y ~860–1140. Não cobre o rosto do Nico e é bem legível.
- **Sincronia dos SFX:** conferida quadro a quadro contra `story.ts`. Os clipes caem em 24/32/51/59 (as garras fecham em 18–24 / 29–33 / 46–50 / 56–60). As 5 pedrinhas em 70/82/94/108/118 batem com `LAND`. Também batem: o pulso com o chime em +126, o `error` com a parada do clipe-fantasma em +62, o tick de "3 em 1.000" com o acender da grade (+106..114), a virada do cartão com o tap em +100 e o tap da entrada do endoscópio em +132 (passa pelo portal em ~+130). A única exceção é o ding do BILE (correção 1).
- **Sem som de corte:** a tesoura (clip +66..99) não tem SFX. Também não há `phaco` nem `drip`. O gás usa `whoosh-low`.
- **Voz (fora o `comment`):** as frases terminam antes do fim do slot, com folga de 0,15 a 1,3 s de silêncio no arquivo. O `gas` está a +24% e o `shoulder` a +18%, as duas com pausas naturais, e no papel isso é aceitável. Ainda vale ouvir o `gas`; se soar corrido, `slotExtra` 0,3 o leva a +18%.
- **Capa:** segue o mesmo modelo aprovado do stent (rosto do Nico de boca aberta com avental, título em 2 linhas branco/amarelo e traço menta). Lê bem em miniatura, e o título fica fora da faixa da interface.
- **Regressão de outros episódios:**
  - `Reels-Catarata-PT-Legendas` f1500 ficou **idêntico em bytes** a `stent-revisao2\catarata-f1500.png`.
  - `Shorts-Stent-PT-Legendas` f640/700/1345/1720 comparados com `stent-revisao2\final-f*.png`: só diferem no antialias das bordas (de 3 a 7 mil px acima de 15/255 em 2 M). Lado a lado são iguais (`direcao3\cmp-stent-f*.png`).
  - Não havia referência final do stent f900. Renderizei (`direcao3\Shorts-Stent-PT-Legendas-f900.png`) e conferi contra `stent-revisao\rev-f880.png` e a lista de correções do stent: cateter chegando ao coração, anel menta e mão com dedos separados (correção 3b do stent). Está coerente e não há nada da vesícula vazando.

## Ressalvas (não bloqueiam)
1. **f1085:** quando a vesícula sobe pela porta, ela passa sob o callout CLIPE, que só some em ~1100. Para evitar, dá para encerrar o callout do `clip` em +125 ou subir menos a trajetória de saída.
2. **Clip, 980–1105:** o BodyMap cobre o topo da via biliar e a origem da artéria, mas o que importa fica visível. O aro da porta (f1055+) é desenhado sobre a face do fígado e pode ler como "furo no fígado". Opcional: baixar a opacidade do aro para ~0,5 ou deixar só a borda.
3. **Ombro, plano interno (1352–1450):** o callout DOR NO OMBRO fica sobre a lateral da cabeça. Ele não cobre olho nem boca, como no hook do stent, e foi aceito. O ponto amarelo do ombro fica logo abaixo do queixo, então lê como "base do pescoço/ombro". Isso é coerente com a dor referida do frênico.
4. **Capa vertical:** a boca aberta do Nico desce abaixo do plano do rosto. Isso já vinha do modelo das capas (o stent é igual) e não é desta modelagem.

## O que o Tulio deve conferir ao assistir
- O ritmo do `comment` depois da correção 1, e se o cartão BILE e o ding entram junto com a palavra.
- A transição de lente da Lupa com a nova órbita da tenda (correção 2).
- O volume do `error` no `risk` (0,3): deve soar como aviso suave, não como alarme.
