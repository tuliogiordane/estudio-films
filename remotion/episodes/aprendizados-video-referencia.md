# Aprendizados do vídeo de referência (ssstwitter.com_1795448625597.mp4)

Vídeo de 6min17s, 1280×720, em português. Criador: Matheus Celtic ("Criadores IA"), mostrando o canal de Shorts "Vida de Bloco" (100% IA, estilo Roblox). Análise feita em 2026-11-23 olhando 1 quadro a cada 4 s e quadros em resolução cheia nos trechos densos.

**Limite desta análise:** a narração aparece como legenda na tela, palavra por palavra, então o texto cobre quase tudo. Não transcrevi o áudio (o ffmpeg tem o filtro `whisper`, mas precisa baixar um modelo). Algo dito só em voz pode ter escapado.

**Leitura crítica:** os números (1 milhão de views em 10 dias, 451 mil num Short) são afirmações do próprio criador, sem verificação independente. O vídeo também é um funil de venda da biblioteca de skills dele. Os métodos abaixo são ideias a testar, não resultados garantidos. E o nicho é infantil/Roblox em YouTube Shorts; o nosso é educação médica, em Reels e YouTube.

## Tese do vídeo
1. O YouTube não pune IA. Em julho de 2025 só renomeou a regra para "conteúdo inautêntico", que mira vídeo produzido em massa e repetitivo. Quem trava é quem faz vídeo substituível.
2. Teste de troca: "se o seu vídeo pudesse sair no canal de outra pessoa sem ninguém notar, ele é substituível". Personagens, histórias e roteiro precisam ser do canal.
3. O que decide o desempenho é o pacote ao redor do vídeo, em três momentos: **antes de postar, na hora de postar, 48 h depois**.

## Os ensinamentos (como estão no vídeo) e o que dá para automatizar

### Parte 1: antes de postar
| Ensinamento | Automatização proposta | Esforço |
|---|---|---|
| **Primeiro quadro = capa-gancho, sempre um rosto** em plano fechado, com a frase do gancho (ex.: "E se sua mãe começasse a jogar Roblox?"). Os dois Shorts bons começaram com rosto em reação. | Já existe na ReelsEpisode (hook + reação). Automatizar: regra no `narration.json` de que o beat 0 usa a cena de rosto, e um teste que renderiza o frame 0 e confere se há texto de gancho. | Baixo |
| **Retenção do primeiro quadro:** 63,8% no Short fraco vs 82,2% no forte. | Métrica para acompanhar (ver parte 3), não para gerar. | n/a |
| **Cortar o "se inscreve" do meio:** derrubava a curva. Pedir a ação só no fim. | Regra de lint no roteiro: CTA permitido só no último beat. Já é o nosso caso (beats `comment` e `share`). Validar em `narration.json`. | Baixo |
| **Comentário de uma palavra no fim** ("comenta DEZ"): peça uma resposta curta e fácil. Nos comentários reais todos respondiam "10", "dez", "DEZ minutos". | Gerar o CTA a partir de uma palavra-chave por episódio (campo `ctaWord` no JSON). Pós-publicação: script que lê os comentários pela API e conta quem usou a palavra. | Médio |
| **Um vídeo que só você faria:** personagens, história e roteiro próprios. | Já é regra do canal (CLAUDE.md). Adicionar ao brief de cada episódio um campo "o que só este canal teria". | Baixo |

### Parte 2: na hora de postar
| Ensinamento | Automatização proposta | Esforço |
|---|---|---|
| **Título:** as primeiras palavras aparecem no feed, então carregam tudo. Quando dá, **uma palavra em MAIÚSCULA** ("E se sua mãe te desse só 10 SEGUNDOS de Roblox?"). **Até 50 caracteres.** | Gerador de título: pergunta "E se…", até 50 caracteres, uma palavra em caixa alta, validado por script (falha se passar de 50). Pode vir de um campo `title` no `narration.json`, PT e EN. | Baixo |
| **Capa feita, não um quadro qualquer do vídeo.** Mesma cara em todos: fundo roxo, duas linhas de texto, boneco em choque. Sobe pelo Studio, em vertical. | Composição Remotion `Capa-<episodio>` (still 1080×1920) com template fixo do canal: fundo de cor única, 2 linhas de texto, paciente em reação. `npx remotion still` gera o PNG. | Médio |
| **Descrição** e **hashtags**: ele deixa em branco e **tags = 0**, e o Short ainda fez 151,9 mil views. | Nada a automatizar. Insight: não gastar esforço em tags. Mantenho uma descrição curta só para o vídeo relacionado e fontes (útil em saúde). | Baixo |
| **Vídeo relacionado:** o Short aponta para o vídeo longo (campo "Vídeo relacionado" do Studio). Short de história vive do feed; Short de tutorial vive de busca. | Linkar cada Reel ao episódio 16:9 correspondente (Catarata-PT). Entra no upload via API (ver abaixo) ou como passo manual de 10 s. | Baixo |
| **Pergunta "Uso de IA"** do Studio: ele lê com calma. Ela fala de realismo (pessoa real dizendo o que não disse, lugar real alterado, cena realista). O selo não é truque de alcance. | Ponto de **decisão humana**, não automatizar a resposta. Nossos personagens são blocos e a voz é sintética genérica; mesmo assim, conferir a regra atual antes de marcar "Não". Fica no checklist de postagem. | n/a |
| **Agendar** todo dia no mesmo horário (ele usa 08:00 e agendou vários dias adiante, de 19 a 22/11). Deixar o Studio processar o vídeo em **HD** antes. | Upload com `status.publishAt` na API do YouTube (vídeo privado + data de publicação). Calendário num `schedule.json`: um episódio por dia, mesma hora. | Médio |
| **Frequência:** especialistas divergem (todo dia ou a cada 2 dias). Ele postou 14 em 10 dias. O que salvou os 3 primeiros **foi mudar o vídeo**, não postar mais. | Não automatizar frequência. Só manter o calendário. | n/a |

### Parte 3: 48 horas depois
Ele abre o Short no Studio e olha **três números**, com meta de **75%**:
1. **Quantos continuaram assistindo** (retenção inicial; meta 75%).
2. **Duração média da visualização** (no Short da mãe: 0:49 num vídeo de 0:49, ou seja 100%).
3. **A curva de retenção:** achar o segundo exato em que ela cai e olhar o que havia ali (era o "se inscreve" em 0:21).

| Ensinamento | Automatização proposta | Esforço |
|---|---|---|
| Rotina de revisão às 48 h. | Script `analytics` com a **YouTube Analytics API** (retenção, duração média, `audienceWatchRatio` por tempo) que gera um relatório por vídeo e marca em vermelho o ponto de queda, cruzando o segundo da queda com o beat do `narration.json`. Para Instagram, a API de insights do Graph cobre alcance e tempo médio, mas **não** a curva segundo a segundo (verificar). | Médio-alto |
| Agir sobre o dado: mudar o vídeo e olhar de novo. | O relatório sugere "o beat X perdeu N% do público", e a correção é editar o beat e re-renderizar (já é barato com Remotion). | Médio |

### Estrutura do próprio vídeo (para copiarmos nos nossos)
- Abre com **número e promessa** nos primeiros 3 s ("Se o seu Short pega ZERO views…").
- Uma palavra ou frase por vez, com **palavras-chave em negrito** e uma **em serifa itálica laranja** para a ideia emocional. Equivale aos nossos callouts amarelos.
- Telas reais do Studio com cursor, caixa de destaque e legenda de data/fonte ("Studio · 18/11"): prova visual do que fala.
- Alterna **fundo claro (grade branca)** e **fundo azul escuro/azul** a cada conceito, para reiniciar a atenção.
- Estampas giradas ("SENDO HONESTO", "100% IA", "0 HASHTAGS") como carimbos para o ponto principal.
- Checklist animado que se completa item a item e é **repetido no fim** ("então, de novo") com as 3 colunas.
- Promessa de continuação: encerra apontando para o próximo vídeo ("As 3 prisões de views dos Shorts").
- Mostra o processo reprodutível: a "skill" faz primeiro quadro, comentário e capa.

## O que eu proporia construir (ordem sugerida)
1. **`scripts/publish/validate.mjs`**: lê o `narration.json` e confere gancho no beat 0, CTA só no fim, título ≤ 50 caracteres com 1 palavra em maiúscula. Rápido e sem dependências.
2. **Composição `Capa-*`** com template fixo e script que renderiza o PNG da capa.
3. **`scripts/publish/upload.mjs`** (YouTube Data API v3): sobe o MP4, define título, descrição, capa e `publishAt` conforme `schedule.json`. Precisa de conta no Google Cloud e autorização OAuth feita por você (eu não faço login em seu nome).
4. **`scripts/analytics/report.mjs`**: relatório de 48 h com a queda da curva.

Pontos a verificar antes de construir (não confirmei): se a API aceita enviar capa para Shorts; e se um projeto novo da API do YouTube fica com os vídeos travados como privados até passar por uma auditoria (é o que eu lembro, mas preciso checar na documentação). Instagram Reels tem outra API e outras regras de publicação (conta profissional vinculada a uma página).
