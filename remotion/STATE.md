# STATE — estado atual do projeto (consolidado em 2026-11-28)

Leia este arquivo e o `CLAUDE.md`. Abra arquivos de episódio, `brand/` e handoffs antigos (`archive/handoffs/`) **só quando a tarefa pedir**. Para listar ou buscar dentro de JSON grande (roteiro, decupagem, cast), use `grep`/`jq`/trechos, não leia o arquivo inteiro.

## Atualização 2026-12-10
- Ep. 06 (apendicite): **EM REVISÃO do Tulio, não concluído**. Vídeo em `out/entrega/ep06-pt/`; checklist em `episodes/06-apendicite/08-revisao-do-tulio.md`. Não publicado (falta cirurgião pediátrico).
- Ep. 10 (miopia): **montado, aguardando revisão do Tulio** (`out/entrega/ep10-pt/`; falta oftalmologista). Depois: 08 pedra no rim → 07 cesárea por último (Tia Bel criada do zero junto com ele).
- Planos futuros, não produzir: 11 prótese de joelho, 12 hérnia inguinal.
- Ep. 09 implante dentário: **cancelado** (no Brasil quem faz é dentista); arquivos em `_to_delete/ep09-implante-cancelado/`.
- Referências visuais pedidas em `../Referencias-Visuais/PEDIDO-DE-REFERENCIAS.md`.

## Como trabalhar com o Tulio
- Brasileiro, escreve em português: responda em português. Não é desenvolvedor: passos manuais curtos e numerados (clicar duas vezes neste arquivo, fechar aquela janela...).
- Parceiro crítico: apontar pontos fracos, verificar fatos na web antes de afirmar, dizer quando não tem certeza.
- Windows x64. Projeto: `C:\Users\Tulio\Desktop\Films\my-film` (Remotion 4.0.546, React 19, three.js). Ele roda coisas por `.bat` em `Films\`.
- Nunca apagar: mover para `my-film\_to_delete\`.
- Antes de cada episódio, esperar o briefing (formato + inspiração de animação). `/novo-video` pergunta o formato primeiro.
- Equipe de modelos (`config/equipe.json`): Haiku = pesquisa e roteiro; Sonnet = decupagem, voz e montagem; Opus = modelagem e direção. A sessão principal só orquestra.

## Episódios
| # | Episódio | Formato | Estado |
|---|---|---|---|
| 01 | Catarata | YouTube 16:9 | PRONTO, aprovado. `src/cataract/`, fontes em `sources/cataract.md` |
| 02 | Catarata Reels | 9:16 | v1 (blocos) PRONTO, aprovado. `src/reels/`. **v3D** (elenco 3D, corpo remodelado `nico_v2`) renderizada em `Films\Reels\Reels-Catarata3D-PT-Voz/-Legendas`, `Reels-Cataract3D-EN-Voice/-Captions` (149,9 s); ninguém ouviu ainda; a versão com corpo antigo está em `Films\Reels\corpo-antigo\`. `src/episodes/catarata3d/`, `episodes/02-reels-catarata-v2-3d.md` |
| 03 | Stent | Shorts PT | Pronto tecnicamente, NÃO publicado. Falta cardiologista, ouvir com som, "Uso de IA" no YouTube. `episodes/03-stent/` |
| 04 | Vesícula | Shorts PT | Versão escolhida: **v2 3D** (elenco Blender). NADA publicado. `episodes/04-vesicula/` (detalhes da v2 em `08-v2-3d.md`) |

Fila: ver "Atualização 2026-12-10" no topo.

## Em aberto no ep. 04 v2 (precisa do Tulio)
1. Ouvir os dois vídeos com som (ding do BILE, volume, voz do beat `gas` a +24%; se corrida, `slotExtra` 0,3 e rodar `npm run voice:vesicula` + render).
2. ~~Capas~~ refeitas com o Nico 3D (vesícula e catarata; `Cover3D.tsx`; as antigas de blocos em `Films\Capas\v1-blocos\`). As do stent continuam de blocos.
3. Cirurgião geral conferir os 8 pontos de `03-direcao-roteiro.md` (título/gancho no SUS, ordem clipar→cortar→soltar→retirar, "duas estruturas", "3 em 1.000", tom de "viver normalmente").
4. Aprovar a descrição (aviso de saúde com "pedra sem sintoma, em geral, não precisa de tratamento" e "nem toda cirurgia é feita por vídeo").
5. Duração 67 s (ideal Shorts 30–60 s): aceitar ou cortar texto.
6. Responder "Uso de IA" no YouTube Studio e postar manualmente (não existe `upload.mjs`).
7. 48 h após postar: pedir os 3 números de retenção (pontos em `07-postagem.md`).
8. Conferir `01-pesquisa.md` linhas 42, 43, 56 (atribuições NHS Worcestershire/NIDDK).

## Problemas conhecidos da v2
- Corpo translúcido do Nico parece manequim (esferas nas juntas). O corpo remodelado (`nico_v2`) já existe, mas o vídeo da vesícula v2 ainda usa o corpo antigo (`nico`); trocar exige re-render e rever a translucidez (cascas `body_skin`, `shirt_v2`, `pants_v2`).
- Tenda de gás lê em 3/4 mas parece gaiola de linhas; fígado vermelho forte.
- Lente da Lupa do tamanho do modelo; `GLASS_SCREEN` em `story3d.ts` precisa ser remedido no `Vesicula3D-Lab` se câmera/pose mudar.
- Plano interno do ombro estreito; no plano largo da consulta o rosto do Nico fica menor que na v1.
- Callouts de 2+ palavras quebram em 2 linhas (540 px em `ReelsOverlays`); consertar mudaria catarata e stent.

## Elenco 3D (criado em 2026-11-24)
- Modelado no Blender por script (`blender/`, guia em `blender/README.md`): `humans.py` (corpo antigo, peças rígidas), `humans_v2.py` gerado por `python blender/gen_v2.py` (**corpo remodelado**, aprovado: malha contínua + roupa em cascas), `pixel.py`, `hands.py` (As Mãos), `organs.py` (órgãos com rig, olho, pedras ocultas `Hid_`), `export_glb.py` → `public/cast3d/*.glb`. Blender 5.2 roda sem interface (`blender -b -P arquivo.py`); o MCP do Blender não conectava.
- Remotion: `src/brand/Cast3D.tsx` (`<Cast3D id="nico_v2|lupa_v2|pipo_v2|nena_v2|zeca_v2|pixel|maos|organs" pose expression morphs bodyOpacity ik />`), expressões em `src/brand/expressions.ts` (neutral, happy, laugh, surprised, worried, discomfort, scared, angry, sad, thinking, wink, blink; `autoBlink`). Ids sem `_v2` = corpo antigo (episódios já feitos). Fichas: `Elenco-3D-ficha`, `Elenco-3D-v2-ficha`, `Expressoes-3D`, `Orgaos-3D`; teste `Corpo-Teste-15s` (vídeo em `Films\Marca\corpo-teste-15s.mp4`).
- `/novo-video` já manda usar os ids `_v2`. Pixel e As Mãos não foram remodelados. Pontos fracos: jaleco da Lupa com cara de body, camisa do Zeca serrilhada, saia do avental da catarata com degrau na cintura.
- Voz: `pt-BR-AntonioNeural` / `en-US-AndrewNeural`, base +12% (campo `voices` do roteiro).
- Aberto: conferir se `Reels-Cataract-EN-Voice.mp4` (v1) tem narração (volume médio −29 dB, quase igual ao das legendas).

## Arquitetura (onde está o quê)
- Motor de episódios por episódio: `src/episodes/index.ts` (registro), `src/episodes/<nome>/`. Elenco 3D: `blender/`, `public/cast3d/`, `src/brand/Cast3D.tsx`. Elenco de blocos: `src/brand/Crew.tsx`, `brand/cast.json`.
- Marca: `brand/identidade.md`. Plataformas: `config/platforms.json`. Nichos: `config/niches.json`.
- Texto on-screen sempre em `text.ts`/roteiro, nunca fixo na cena.
- Som sintetizado em código: `npm run sfx` → `public/sfx/`. Voz neural: `npm run voice[:ep]` (msedge-tts, reconecta e salva manifest a cada linha). SRT: `npm run srt:<ep>`. Capas: `npm run covers`. Validação: `npm run validate -- --platform <id>`. Uso de tokens: `npm run usage`.
- Render (exemplo): `npx remotion render Shorts-Vesicula3D-PT-Voz ../Shorts/Vesicula3D-PT-Voz.mp4`.
- Verificação usada: renderizar stills com `@remotion/renderer` e rodar `npx tsc --noEmit` antes de entregar (erros só dentro de `_to_delete/` são esperados).

## Regras de marca e política
- Fundo `#0b4a50`, menta `#5fe3b5`, amarelo `#ffd23f`, fonte Inter. Nunca pessoa real simulada. Zona segura Shorts: evitar y > ~1380; legendas por volta de y 1240.
- Política (verificada em 2026-11-23, reconferir antes de decidir): Programa de Parceiros do YouTube muda em 2027-02-01; conteúdo "inautêntico" exige variar roteiro, cena e revelação. Monetização não é garantida.

## Plano de qualidade (2026-11-30)
- Referências (5 Reels do @emtube_ em `Films\Referencias\`) analisadas; diagnóstico, sugestões, prioridades do Blender e padrão multi-plataforma em `brand/referencias.md`. Decisões abertas lá (duração, HUD próprio, prioridade P1). Nada de episódio foi alterado ainda.

- Resumo completo de decisões, prioridades e estado do Nico v3 e do kit de cenário: `Films\DEFINICOES-DO-PROJETO.md` (2026-11-30). Nico v3 (rosto, cabelo em mechas, camisa) em `blender/out/nico_v3.blend`, ainda NÃO aprovado nem exportado.

- **Handoff mais recente (2026-12-01): `Films\HANDOFF-SESSAO-ANIMACAO.md`** — elenco novo (Lupa v3 exportada, mãos/sapatos, conserto da axila), o que falta para animar no Remotion (`Cast3D`, morphs, `GLASS_SCREEN`).
- Handoff da sessão de 2026-11-30 (Nico v3 aprovado, Nena/Zeca/Pipo/Pixel em estilização, próximo: Lupa): `Films\HANDOFF-SESSAO-LUPA.md`.

## Pendências gerais
- Não existe `scripts/publish/upload.mjs` nem relatório de analytics.
- Checar nome/handle e INPI para os nomes do elenco.
- `/codex-imagegen` falhou por antivírus (pasta `refs/` vazia); só tentar de novo se o Tulio liberar a pasta.
- `Films\.claude\skills\remotion-*` e `my-film\.claude\skills\remotion-*` são duplicatas com conteúdo ligeiramente diferente (aparecem duas vezes na lista de skills). Decidir qual manter.
- Memória do Claude: `C:\Users\Tulio\.claude\projects\C--Users-Tulio-Desktop-Vault\memory\` (`canal-skill-novo-video.md`, `canal-elenco-reaproveitavel.md`).
