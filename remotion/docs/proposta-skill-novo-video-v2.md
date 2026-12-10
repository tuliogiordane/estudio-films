# Proposta v2 da skill /novo-video (para o Tulio ler e realocar)

Status: RASCUNHO. Nada foi gravado na skill de verdade (`.claude/skills/novo-video/`).
Quando você aprovar e mexer no que quiser, eu aplico nos arquivos da skill.

Como ler: cada bloco tem **[MANTER]**, **[MUDAR]** ou **[NOVO]**. Marque o que discorda; o que sobrar vira a v2.

---

## 0. Princípio novo: a skill é viva  [NOVO]

- Esta skill muda conforme você decide as coisas. Ela não é documento fechado.
- **Regra para o Claude:** a cada decisão de direção tomada na conversa (formato de entrega, estilo de popup, regra de roteiro, voz, mix, rejeição de algo que ficou ruim), anotar numa lista "Decisões pendentes de registrar" no fim da skill.
- **Regra para o Claude:** perguntar ao Tulio, periodicamente, "devemos atualizar a skill com isso?":
  1. ao fim de cada corte entregue e comentado por você;
  2. sempre que você rejeitar algo ("está péssimo", "refaz");
  3. ao fim de cada episódio (revisão geral);
  4. se passaram umas 10 trocas de mensagem com decisões novas sem registro.
- A pergunta é curta, com opções: "Atualizar agora / Depois / Não registrar". Nada entra na skill sem o seu sim.
- Cada alteração da skill vira um commit próprio ("skill novo-video: ...") e uma linha em "Histórico" no fim do arquivo, com a data.

---

## 1. Passos 1 e 2: formato, nicho, briefing  [MANTER, com ajustes]

- Manter: perguntar plataforma primeiro; nicho; inspiração; idiomas; criar `episodes/<NN-slug>/`.
- [NOVO] Perguntar também a **forma de entrega**: padrão = **cortes** (ver seção 3). Só mudar se você disser.
- [NOVO] Perguntar o **teto de créditos de voz** (ElevenLabs) antes de gerar qualquer fala.
- [NOVO] Regra geral: **dúvida de direção = perguntar antes de fazer** (AskUserQuestion). Não adivinhar e refazer.

## 2. Equipe de modelos  [MANTER, a confirmar]

Mesma divisão (Haiku pesquisa/roteiro; Sonnet decupagem/locução/montagem; Opus modelagem/direção). Pontos para você decidir:
- Na prática, o Ep. 03 foi feito quase todo na sessão principal, sem a equipe. Manter a equipe, ou simplificar para "sessão principal faz; Opus só audita fatos e direção"?
- [NOVO] Cada subagente recebe também a lista de regras aprendidas (seção 5) no prompt, pois começa sem memória.

## 3. Forma de entrega: CORTES  [NOVO — substitui "quadros de teste"]

- Não entregar planos pequenos, mudos e soltos. Entregar **cortes**: trechos já estruturados (aprox. 20–40 s) com **voz, legenda palavra a palavra, trilha, efeitos e popups**, como no Ep. 05 (catarata).
- Cada corte é um mp4 em `out/<ep>/corteN.mp4`, enviado a você pelo celular (SendUserFile) com legenda curta do que contém.
- Ordem: segue a decupagem; o primeiro corte vai do gancho até o primeiro beat de humor.
- Planos já prontos (puncao, cateter, balão, stent, mas) são **reaproveitados dentro dos cortes**, com legenda, etapa e rótulos.
- Depois do seu feedback no corte, ajusta o corte; só então segue para o próximo.
- Após cada corte: perguntar se registra algo na skill (seção 0).

## 4. Elenco e popups  [MUDAR]

- Elenco atual: `nico_v4`, `lupa_v3`, `nena_v4` (substitui os `_v2` da skill). Registrar também `pixel`, `pipo`, `zeca`, `maos` se ainda valem, ou remover.
- **Vó Nena aparece mais.** Padrão: miniatura fixa (janela redonda no canto superior direito) com reações ao que é dito (escuta, se surpreende, ri). Aparece em quase todo o corte.
- **Popups no padrão Ep. 05:** janela redonda de borda menta (#5fe3b5) com a cabeça 3D do personagem ao vivo, sincronizada com a fala (lip sync por palavras, piscadas automáticas).
  - Lupa: janela à esquerda; Nico: janela à esquerda mais abaixo; Nena: canto superior direito.
- **Adereços de humor só como adesivo 2D** que "pipoca" na janela/tela na palavra certa. **Nunca** personagem 3D segurando objeto 3D (foi rejeitado: não segura direito, cano e crochê ruins).
- Não usar `Crew.tsx`/`Guide.tsx`.

## 5. Regras aprendidas (vão para o briefing de todos os papéis)  [NOVO]

1. **Primeiro quadro = capa.**
2. **Movimento só humano:** nada de junta girando além do real; resolver com câmera.
3. **Roteiro sem redundância:** não repetir palavra/ressalva em falas seguidas.
4. **Um único pulso de luz** por vídeo, na mudança decisiva.
5. **Sem sangue.**
6. **Safe zone:** nada essencial abaixo de y=1380 (vertical 1080x1920).
7. **Som:** trilha A (`sfx/identidade/trilha-a.wav`) + efeitos de identidade (zoom-entra, zoom-sai, rotulo, marca, pulso); sem ambiente; alegre; mix alvo ~ −14 LUFS no vídeo.
8. **Créditos:** BodyParts3D na descrição do vídeo quando usar o coração/anatomia dele.
9. **Dúvida de direção: perguntar antes.**

## 6. Voz  [MUDAR]

- Padrão atual: ElevenLabs `eleven_v4`. Vozes: Lupa = Raquel, Nico = Marcio, Nena = Edna (ids em `config/` ou no JSON da locução). Substitui `npm run voice` como padrão para estes personagens.
- Marcas de emoção entre colchetes ([curious], [excited], [amused]...) no texto.
- Usar o endpoint com timestamps para gerar `words.json` (marcas removidas) e sincronizar legenda e boca.
- Normalizar cada fala a −18 LUFS (loudnorm).
- Chave `ELEVENLABS_API_KEY` é variável de usuário do Windows: ler no PowerShell, nunca imprimir.
- **Gerar só o que o corte precisa, com teto de caracteres combinado com você.** Pular falas já existentes.
- Fluxo: JSON da locução do corte → script de geração → `public/voice/<ep>/pt-v4/`.

## 7. Fluxo resumido  [MUDAR]

1. Formato + briefing + teto de voz (perguntar).
2. Pesquisa e roteiro (Haiku); auditoria de fatos (Opus); **você aprova o roteiro**.
3. Decupagem em beats, agrupada em **cortes**.
4. Modelos/cenas que faltam.
5. Para cada corte: locução (dentro do teto) → montagem com legenda, etapa, rótulos, popups, Nena, trilha, efeitos → render → **enviar ao Tulio** → ajustes.
6. A cada corte: pergunta "atualizar a skill?".
7. Fim: revisão do episódio, validação (`validate.mjs`), pacote de postagem, créditos.

## 8. Limites  [MANTER + novos]

- Mover para `_to_delete/` em vez de apagar.
- Não declarar monetização garantida.
- Não confiar nos fatos do Haiku sem auditoria.
- Anti-template: cada episódio com roteiro, cena e mecanismo de revelação novos.
- Episódios anteriores ficam como estão.
- [NOVO] Código de tentativas rejeitadas (ex.: `Humor.tsx`, `NicoEncanador.tsx`, beat do crochê 3D) não é reutilizado; mover para `_to_delete/` quando você autorizar.

## 9. Perguntas para você decidir

1. Manter a equipe Haiku/Sonnet/Opus ou simplificar?
2. Tamanho ideal do corte (20–40 s?) e quantos cortes por episódio?
3. Mix alvo: −14 LUFS está bom?
4. Nena sempre na janela do canto, ou varia por episódio?
5. Outras coisas que te incomodam no resultado e que não listei (ritmo, visual dos cenários, qualidade da modelagem, legenda)?

---

## Histórico (a preencher quando aplicado)
- 2026-12-09: proposta v2 redigida; aguardando revisão do Tulio.

## Decisões pendentes de registrar
- (vazio)
