# Handoff — episódio 04 (vesícula), fim do dia 2026-11-23

Para retomar: peça "leia HANDOFF-2026-11-23-vesicula.md e continue". O `HANDOFF-2026-11-23.md` (stent) e o `HANDOFF.md` antigo não foram alterados. Regras de trabalho com o Tulio estão no handoff do stent (português, passos curtos e numerados, mover para `_to_delete/` em vez de apagar).

## Estado: pronto para revisão humana. NADA FOI PUBLICADO.

Episódio: **Vesícula pode sair por FURINHOS na barriga** (YouTube Shorts, só PT, mesma inspiração do stent/catarata). Pasta `episodes/04-vesicula/` (arquivos 01 a 07), fontes em `sources/vesicula.md`, código em `src/episodes/vesicula/`.

## Percurso feito (skill /novo-video)
1. Haiku: pesquisa e roteiro. Opus: Portão 1 REPROVOU (gancho falso para o Brasil: no SUS 58,5% das vesículas ainda são abertas em 2019, Olijnyk 2022). Haiku corrigiu; reauditoria do Opus APROVOU.
2. Tulio editou os beats `comment` e `share` (texto final em `02-roteiro.json`; não alterar sem pedir). Ele aprovou seguir.
3. Sonnet: decupagem. Opus: aprovou com ajustes e modelou 16 itens (GallbladderWorld, BellyWorld, NicoWorld, overlays, poses novas do Nico em `src/brand/Crew.tsx` e `brand/cast.json`).
4. Sonnet: voz (`npm run voice:vesicula`), srt (`npm run srt:vesicula`), capas, quadros de teste. Opus: Portão 2 deu CORRIGIR (voz do `comment` apressada e BILE antes da voz; tenda de gás ilegível em 3/4). Sonnet corrigiu (`slotExtra` do `comment` 1,6; órbita da tenda a 60°).
5. Render final feito. Documentação de fontes corrigida (citação inventada da Cleveland Clinic removida).

## Arquivos entregues
- `Films\Shorts\Vesicula-PT-Voz.mp4` e `Vesicula-PT-Legendas.mp4` (1080x1920, 30 fps, 67,07 s com 3 s de cartão final, áudio AAC presente).
- `Films\Shorts\Vesicula-roteiro-dublagem-PT.srt`.
- `Films\Capas\vesicula-pt-vertical.png`, `vesicula-pt-wide.png` (e versões EN).
- Pacote de postagem: `episodes/04-vesicula/07-postagem.md`.
- Quadros de revisão: `Films\Marca\vesicula-revisao\` (`direcao3\`, `final\`).
- Comandos de render: `npx remotion render Shorts-Vesicula-PT-Voz ../Shorts/Vesicula-PT-Voz.mp4` e `npx remotion render Shorts-Vesicula-PT-Legendas ../Shorts/Vesicula-PT-Legendas.mp4`.

## Em aberto (precisa do Tulio)
1. **Ouvir os dois vídeos com som.** Ninguém ouviu ainda. Atenção ao ding do "BILE" (~f1630+), ao volume geral e à voz do beat `gas` a +24% (se soar corrida, `slotExtra` 0,3 nele, regerar voz e render).
2. **Cirurgião geral** conferir os 8 pontos de `03-direcao-roteiro.md` (principal: título e gancho no SUS; ordem clipar → cortar → soltar → retirar; "duas estruturas" como checagem e não regra anatômica; "3 em 1.000" para o Brasil; tom de "viver normalmente"). Não existe diretriz do CBC ou da SBCD.
3. **Descrição:** o Sonnet acrescentou ao aviso de saúde "pedra sem sintoma, em geral, não precisa de tratamento" e "nem toda cirurgia é feita por vídeo". Tulio precisa ler e aprovar.
4. **Duração 67 s** (ideal Shorts 30–60 s, máximo no config 180 s). Aceitar ou cortar texto (ex.: tirar "Sabia disso?").
5. **Decisão de shell:** callouts de 2+ palavras quebram em 2 linhas (largura 540 px em `ReelsOverlays`). Consertar mudaria a catarata e o stent; neste episódio os callouts ficaram em top 400.
6. Responder "Uso de IA" no YouTube Studio e **postar manualmente** (não existe `scripts/publish/upload.mjs`).
7. Ressalvas menores da Direção, não corrigidas: callout CLIPE cobre a vesícula em f1085; aro da porta sobre o fígado no `clip` pode parecer um furo; BodyMap cobre o topo da via biliar no `clip`.
8. `01-pesquisa.md` linhas 42, 43, 56: o Sonnet disse ter corrigido as atribuições do NHS Worcestershire/NIDDK; não reconferi essas três linhas.
9. Imagens de referência do `/codex-imagegen` falharam (Permission denied ao ler o PNG nas pastas temporárias `codex-imagegen-*`); `episodes/04-vesicula/refs/` está vazia. Não eram necessárias ao vídeo. Tentar de novo só se o Tulio liberar a pasta no antivírus (gasta cota do ChatGPT).
10. Stent f900 sem baseline final (comparação foi visual). Catarata f1500 idêntica byte a byte.
11. **48 h após postar:** pedir os 3 números (continuaram assistindo, meta 75%; duração média; segundo em que a curva cai) e mandar o Sonnet corrigir o beat que perdeu gente. Os pontos de retenção estão em `07-postagem.md`.

## Observações sobre skills
- As skills `remotion-*` foram coladas em `Films\.claude\skills` e já existiam em `my-film\.claude\skills` (duplicatas, conteúdo não comparado). Só aparecem em sessão nova. Quando uma for útil, pedir ao Tulio para abrir sessão nova.
- Restos `skills-main` e `skills-main (1).zip` em `Films\.claude\skills` podem ir para `_to_delete`.

## Extra feito hoje
- `npm run srt:stent` (`scripts/voice/make-srt.mjs`): gera `.srt` a partir do roteiro e manifest de voz (idêntico ao antigo do stent).

## Próximo episódio da fila (`config/niches.json`)
cesárea, pedra-no-rim, apendicite, implante-dentario, miopia-laser, protese-joelho, hernia-inguinal. Cesárea é tema sensível: exige cuidado extra com o visual.
