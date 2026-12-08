# Diagnóstico do som do episódio 05 (2026-12-08)

Medições feitas por código (não consigo ouvir). Fonte: `remotion/public/sfx/*.wav` e o áudio de `out/entrega/ep05-pt/catarata-pt-v3.mp4`.

## O que achei
1. **Zumbido grave no ambiente (`room.wav`).** O espectro tem picos em 23, 26, 57, 59 e 60 Hz: um zumbido de rede elétrica de 60 Hz. 70% da energia do arquivo está abaixo de 500 Hz e quase metade abaixo de 100 Hz. No vídeo v3, nos momentos sem voz, cerca de 50% da energia está abaixo de 120 Hz (média do vídeo: 11,7%). É um "ronco" constante, que cansa de fone e some no alto-falante do celular. É a causa mais provável do ruído desagradável.
2. **O ambiente reinicia em cada cena.** `room.wav` é tocado em loop em cada uma das ~17 cenas (volume 0,22), sempre do começo. A cada corte o ruído recomeça, e o começo do arquivo tem valor médio diferente do fim (-0,038 contra -0,012), o que pode dar estalo na emenda.
3. **Efeitos de ar (chiado) muito agudos.** `whoosh` tem 32% da energia acima de 4 kHz, `rewind` 42%, `type` 18%, `tick` 8%. São ruído sintético filtrado, o que soa "estático" de fone.
4. **Tudo normalizado no mesmo pico (-3 dB).** Todos os `.wav` têm pico de -3 dB, então o volume real depende só do número em cada cena (0,12 a 0,5), difícil de equilibrar.
5. **Zoom e câmera não têm som próprio.** O `whoosh` genérico é o mesmo em transições diferentes, sem identidade.
6. O `phaco.wav` não é problema de loop (cena de 4 s, arquivo de 10,5 s); está alto (RMS -11,5 dB) em volume 0,25.

## Conflito com a regra do projeto
`remotion/CLAUDE.md` diz: "Generate every sound in code... No downloaded sound libraries, stock audio, licensed music". O Tulio autorizou baixar sons CC0 e pediu trilha livre de direitos. Para a regra e a prática ficarem iguais, a seção SOUND precisa ser atualizada, o que depende do Tulio.

## Plano proposto (sem mexer na imagem)
- Trocar o ambiente por um **único** som contínuo no vídeo inteiro (não por cena), sem energia abaixo de ~120 Hz e sem pico em 60 Hz, ou removê-lo.
- Filtrar os chiados (corte acima de ~8 kHz nos whooshes) ou trocá-los por sons CC0 da categoria `transicoes`.
- Definir a **família sonora** do canal: 1 som de zoom, 1 de passagem de câmera, 1 de rótulo, 1 de marca (abertura e cartão final), sempre os mesmos.
- Normalizar por loudness (não por pico) e mixar com voz e trilha em -14 LUFS, pico até -1,5 dB.
- Gerar versões de teste curtas para o Tulio ouvir de fone antes de refazer o vídeo (renderizar só o áudio, ~1 min).
