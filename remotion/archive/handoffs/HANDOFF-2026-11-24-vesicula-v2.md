# Handoff — episódio 04 (vesícula), versão escolhida: v2 3D (2026-11-24)

Para retomar: "leia HANDOFF-2026-11-24-vesicula-v2.md e continue". Substitui o `HANDOFF-2026-11-23-vesicula.md` no que diz respeito a qual vídeo seguir; o resto daquele arquivo (fontes, descrição, regras) continua valendo.

## Decisão do Tulio
Seguir com a **v2** (elenco 3D do Blender). A v1 (blocos) fica só como arquivo; não postar.

## Estado: pronto para revisão humana. NADA FOI PUBLICADO.
- Vídeos: `Films\Shorts\Vesicula3D-PT-Voz.mp4` e `Vesicula3D-PT-Legendas.mp4` (67,07 s, 1080x1920, 30 fps, AAC). Mesmo roteiro, voz, SFX e legendas da v1.
- Código: `src/episodes/vesicula3d/` (composições `Shorts-Vesicula3D-PT-Voz` e `-Legendas`). Detalhes e comandos em `episodes/04-vesicula/08-v2-3d.md`.
- Elenco 3D e rig: `blender/` (README), GLB em `public/cast3d/`, componente `src/brand/Cast3D.tsx`.
- Stills de revisão: `Films\Marca\vesicula3d-revisao\` (`final\`, `sheetA/B/C.png`, `video\`).

## Em aberto (precisa do Tulio)
1. **Ouvir os dois vídeos com som** (ninguém ouviu): ding do BILE, volume, voz do `gas`.
2. **Capas**: `Films\Capas\vesicula-*` ainda usam o Nico de blocos. Refazer com o Nico 3D antes de postar (ainda não feito).
3. **Cirurgião geral** conferir os 8 pontos de `03-direcao-roteiro.md`.
4. **Descrição** (aviso de saúde acrescentado pelo Sonnet): ler e aprovar.
5. **Duração 67 s** (ideal Shorts 30–60 s): aceitar ou cortar texto.
6. Responder "Uso de IA" no YouTube Studio e **postar manualmente**.
7. **48 h após postar:** pedir os 3 números de retenção (pontos em `07-postagem.md`).

## Problemas conhecidos da v2 (do relatório do Opus, conferidos nos stills)
- Corpo translúcido do Nico parece manequim (esferas nas juntas viram bolhas claras), sobretudo no plano largo do `hook`. Solução real: remodelar o corpo no Blender (mais orgânico, sem esferas visíveis).
- Tenda de gás lê em 3/4 mas ainda parece gaiola de linhas; fígado vermelho forte.
- Lente da Lupa do tamanho do modelo (não "gigante"); posição do vidro no wipe fixa (`GLASS_SCREEN` em `story3d.ts`; medir de novo no `Vesicula3D-Lab` se mudar câmera/pose).
- Plano interno do ombro: tronco de perfil estreito, diafragma/fígado/nervo pequenos. No plano largo da consulta o rosto do Nico fica menor que na v1.

## Do handoff anterior, ainda válido
Itens 7 (ressalvas menores da Direção, agora provavelmente moot na v2), 8 (fontes), 9 (refs do codex falharam por antivírus) e as regras de trabalho (português, passos curtos e numerados, mover para `_to_delete/` em vez de apagar). Próximo da fila: cesárea (sensível), pedra-no-rim, apendicite, implante-dentario, miopia-laser, protese-joelho, hernia-inguinal — todos usando o elenco 3D (`/novo-video` já aponta para `Cast3D`).
