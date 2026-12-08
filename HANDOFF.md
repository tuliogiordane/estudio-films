# HANDOFF — Estúdio Films (2026-12-02)

Leia primeiro: `AGENTE.md` (regras e a decisão "casa única"). Depois este arquivo. Contexto antigo: `docs/DEFINICOES-DO-PROJETO.md` (§8.19 e §10 são de hoje) e `remotion/STATE.md` (anterior a hoje, pode estar desatualizado).

## Onde está cada coisa
- **Trabalho ativo:** `remotion/` (Remotion 4, React 19, three.js). Rodar dentro dessa pasta: `npm run dev`, `npx remotion still|render src/index.ts <ID> <saída>`. Dependências instaladas (`npm ci`); `tsc --noEmit` passa.
- **Blender (fontes dos GLB):** `remotion/blender/` (Blender 5.2, scripts headless; exportar com `blender/export_as.py`, que se recusa a sobrescrever). Os `.blend` aprovados não se alteram.
- **Motor alternativo (não integrado):** `motor-utilidades/` (Three.js + puppeteer). Tem scripts que apagam arquivos; não rodar sem adaptar.
- **Roteiro mestre (tiers 1/2/3):** `modelos/`, `ferramentas/`. Só estrutura de dados; ainda não gera vídeo.
- **Arquivo (não editar):** `C:\Users\Tulio\Desktop\Films\my-film` e `Films\Codex\`.
- **Renders de teste de hoje:** em `Films\Marca\` (`expressoes-maca-*.mp4`, `fala-maca-*.mp4`).

## Elenco 3D (`remotion/src/brand/Cast3D.tsx`, GLB em `remotion/public/cast3d/`)
| id | Papel | Voz-base |
|---|---|---|
| `nico_v4` | espectador/paciente | pt-BR-AntonioNeural, +12% |
| `lupa_v3` | head doctor, fala; a lupa faz o zoom no paciente/órgãos | pt-BR-ThalitaMultilingualNeural, sem ajuste de tom |
| `nena_v4` | Vó Nena | pt-BR-FranciscaNeural, −8%, tom −10% (idade vem do roteiro) |
| `pipo_v3` | criança de 6 anos | Thalita, +10%, tom +22% |
| `zeca_v3` | irreverente, nunca sério | Antonio, +20%, tom +12% |
| `pixel_v2` | cachorro, sem fala | sons |
Também: `maos`, `organs`, `cenario_sala_v1`, `cenario_centro_v1`. Versões antigas são legado. Vozes escolhidas pelo Tulio em 2026-12-02; amostras em `public/voice/fala-teste/voz-*`.

## O que foi feito hoje
1. **Tempos por palavra** na geração de voz (`scripts/voice/generate-voice.mjs` grava `<beat>.words.json`).
2. **Cenários em GLB** (sala e centro cirúrgico) e a cena de teste `src/brand/CenarioTeste.tsx`.
3. **Todos na maca** (menos Pixel): cabeça sempre no travesseiro (se sobrar, são os pés); encosto da maca regulado por personagem para eliminar a folga (`encostoPara`); balão do Pipo amarrado na grade, flutuando como hélio (`BalaoHelio`); skate do Zeca escondido na maca e encostado no armário.
4. **Testes em vídeo:** `Expressoes-Maca` (12 expressões) e `Fala-Maca-<nome>` (voz neural + boca sincronizada, `src/brand/FalaMaca.tsx`). A fala foi aprovada pelo Tulio.
5. **Mudança no `Cast3D`:** `only`/`hide` agora também casam com o nome do grupo-pai (`nameIs`). **Não foi testada em outros episódios.**
6. **Decisões do Tulio:** Lupa é head doctor e fala; a lupa dela serve para zoom; Zeca nunca tem expressão séria (só se for por algo triste).
7. **Casa única:** o Estúdio concentra tudo; instruções em `AGENTE.md`.

## Atualização (2026-12-03)
- **Mergulho da lupa (`src/brand/MergulhoLupa.tsx`, composição `Mergulho-Lupa-Teste`):** pronto e aprovado pelo Tulio (v8, com som). Trilha sintetizada em `public/sfx/mergulho-trilha.wav` (`scripts/sfx/generate-mergulho.mjs`). Opções: `orgaos`, `som`, `rotulo`. A região do corpo é fixa (barriga); outra região exige nova medição do vidro.
- **Nova regra (AGENTE.md, "Análise prévia obrigatória"):** antes de animar qualquer vídeo, analisar roteiro, takes, câmera, partes do corpo em 3D, órgãos, instrumentos (agulha, seringa, sutura etc.) e riscos. Medições são feitas sob demanda, por episódio.

- **Estratégia do canal fechada (2026-12-03):** `docs/ESTRATEGIA-CANAL.md`. Próximo passo: análise prévia da catarata (`episodes/05-catarata/`), só em texto, antes de qualquer render. Os episódios 01 a 04 antigos não serão reaproveitados nem publicados.

## Atualização (2026-12-08)
- **Leia primeiro `docs/HANDOFF-SESSAO-2026-12-08.md`** (versão revisada: voz ElevenLabs reprovada pelo Tulio, som e trilha a refazer, análise de links e novas vozes na próxima sessão).

## Atualização (2026-12-04)
- Episódio 05 (catarata) animado, montado e aprovado em português, com vozes de teste. Estado atual, regras combinadas e pendências: `docs/COMBINADOS.md` (ler primeiro).

## Pendências / riscos
- **Efeito de zoom da lupa:** feito (ver atualização acima); falta usá-lo em um episódio real.
- **Refazer o ep. 04 (vesícula)** com o novo elenco e cenário.
- **Padrão multi-plataforma** (beats e tiers ligados ao pipeline, HUD, cartão final, janela circular, volume-alvo).
- **Unificar roteiros:** `roteiro.json` do Estúdio × `02-roteiro.json`/`04-decupagem.json` do pipeline; ideia: acrescentar cenário, quem fala, expressão, pose e zoom.
- **Catálogo do elenco** (como o `catalog.json` do motor de Utilidades) e validador que barre ids antigos.
- **Não testados na maca:** Pixel, As Mãos, órgãos. O balanço do balão só foi visto em quadros isolados.
- **Piscar:** `autoBlink` cai nos mesmos quadros para todos; usar `offset` diferente por personagem em cenas com vários (já feito em `FalaMaca`).
- **Pendências editoriais:** revisão médica dos ep. 03/04, aviso de "Uso de IA", nomes no INPI.
- **Dependências:** `npm audit` aponta 7 vulnerabilidades (6 altas, 1 crítica); não corrigidas.
- **Remotion do Estúdio:** só `tsc` e a lista de composições foram conferidos aqui; nenhum render rodou neste local.
- **Regras que não mudam:** nunca apagar nem sobrescrever aprovados (renders com nomes novos); não consumir créditos pagos (ElevenLabs); perguntar formato/plataforma antes de cada vídeo; publicação é manual.
