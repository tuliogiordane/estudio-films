# Ep. 05 — Catarata: pesquisa (Haiku), versão 2

Data: 2026-12-03 · Fontes: `sources/catarata.md` · Regra atual (Tulio, 2026-12-03): não inventar nem passar desinformação; fonte antiga não desqualifica em procedimento consolidado; prefere-se 2 fontes que concordem; com 1, linguagem cuidadosa; número só com fonte e sem divergência.

## 1. Resumo
- **Fatos consolidados (2 ou mais fontes aceitas concordam): 14.**
- **Fatos de 1 fonte só (usados com linguagem cuidadosa): 3.** Estão marcados como "1 fonte" na tabela.
- **Fatos cortados ou NÃO CONFIRMADO: 11** (ver §5).
- Roteiro completo: 20 beats, ~74 s (ver `02-roteiro.json`).

## 2. Fato central e pergunta
- **Fato central:** a catarata é o cristalino (lente natural do olho) ficando turvo. A cirurgia (facoemulsificação) remove o cristalino turvo e coloca uma lente intraocular (LIO) transparente no lugar dele.
- **Pergunta do espectador:** "Qual parte do olho é trocada numa cirurgia de catarata?" (opções de abertura em `02-roteiro.json`).

## 3. Problema → solução → "mas…"
- **Problema:** o cristalino fica turvo e a visão pode ficar embaçada (NEI; 1 fonte para "embaçada").
- **Solução:** a cirurgia remove o cristalino turvo e coloca uma lente nova no lugar (NEI, UF, Cleveland, MSD, Harvard).
- **Mas…:** a cirurgia é feita com o paciente acordado, com colírio anestésico (Cleveland, UF, MSD, Harvard), e a lente nova fica dentro do saco capsular, geralmente atrás da íris (UMass, EyeRounds, CRST, MSD).

## 4. Tabela de autoverificação: fato → fontes que concordam

Consolidado = 2 ou mais fontes aceitas concordam. Lista das fontes na ordem de `sources/catarata.md`: NEI (A), UF (B), Cleveland (C), Harvard (D), MSD (E), UMass (F), Columbia (G), BU (H), EyeRounds (I), EyeWiki (J), CRST (K).

| # | Fato | Fontes que concordam | Situação |
|---|---|---|---|
| 1 | Catarata = cristalino turvo | A, C, B, E | **CONSOLIDADO** |
| 2 | Cristalino = lente natural do olho, que ajuda a focar a luz | A (definição), C ("natural lens") | **CONSOLIDADO** |
| 3 | A cirurgia remove o cristalino turvo e coloca lente intraocular (LIO) | A, B, C, D, E | **CONSOLIDADO** |
| 4 | Anestesia com colírio (tópica) | C, B, E, I, K | **CONSOLIDADO** |
| 5 | O paciente costuma ficar acordado | C, B, D | **CONSOLIDADO** |
| 6 | Pode haver um calmante leve (sedativo) | C, B, D, E | **CONSOLIDADO** ("pode", não "vai") |
| 7 | Incisão pequena na borda/córnea | J (córnea, 0,5 a 1,5 mm do limbo), B ("fronteira entre parte clara e branca"), I (córnea ou limbo), G (córnea) | **CONSOLIDADO** (sem mm) |
| 8 | Geralmente sem pontos; a incisão se fecha sozinha | C ("usually not needed"), E (geralmente sem suturas), J ("self-sealing, sutureless"), F ("not always needed"), G | **CONSOLIDADO** ("geralmente") |
| 9 | Capsulorrexe: abertura redonda na cápsula do cristalino | I, K | **CONSOLIDADO** |
| 10 | Hidrodissecção: líquido solta o cristalino da cápsula | I, K | **CONSOLIDADO** |
| 11 | Facoemulsificação: ultrassom quebra o cristalino e aspira os pedaços | C, E, I, K | **CONSOLIDADO** |
| 12 | A lente dobrada entra pela incisão e se abre | C ("folded... through the same small incision"), F ("inserted through small cuts"), I, K | **CONSOLIDADO** |
| 13 | A lente fica dentro do saco capsular, geralmente atrás da íris | F ("usually behind the iris", "capsular bag"), I ("unfold in capsular bag"), K ("within the capsular bag"), E ("cápsula do cristalino") | **CONSOLIDADO** |
| 14 | A lente nova ocupa o lugar do cristalino | C ("where the natural lens was"), A (troca), B (troca) | **CONSOLIDADO** |
| 15 | Visão pode ficar turva/embaçada | A ("cloudy or blurry") | **1 fonte**, usar "pode" |
| 16 | Anestesia bloqueia a dor | D ("local anesthesia to prevent block pain") | **1 fonte**: não usado (o roteiro usa "anestesiado") |
| 17 | Costuma voltar para casa no mesmo dia | E | **1 fonte**: usado com "em geral" |
| — | Número de mm da incisão (1,8–2,2; 2,75; ≤3) | J vs G vs H divergem | **NÃO USAR** (ver §5) |

Observação: "consolidado" aqui significa o fato concorda entre fontes aceitas; não significa que as fontes sejam atuais. Como a regra permite fonte antiga, o EyeRounds (2010) e o CRST (2011) entram na concordância.

## 5. Fatos cortados ou NÃO CONFIRMADO (não entram no roteiro)
| Fato | Motivo |
|---|---|
| "Ultrassom vibra milhares de vezes por segundo" | Número sem fonte lida |
| "Incisão de 2 a 3 mm", "1,8 a 2,2 mm", "2,75 mm" | Fontes divergem: não usar número (regra 4). Dizer "uma incisão bem pequena" |
| "Uma das cirurgias mais feitas do mundo" | Só Eurostat (dado da UE, não aceito) e BMJ (não lido). NÃO CONFIRMADO |
| "Procedimento dura cerca de 30 minutos" | Só MSD, e é número: não usado |
| "Caminho da luz: a luz se espalha no cristalino turvo" (antes e depois) | Nenhuma fonte lida diz isso. NÃO CONFIRMADO. O visual pode mostrar o caminho da luz como ilustração, sem texto afirmando mecanismo |
| "Cápsula posterior fica intacta" | Nenhuma fonte lida diz isso no texto. NÃO CONFIRMADO |
| "Vidro fosco" como comparação da visão | Sem fonte. Cortado |
| "Em poucos dias o mundo volta a ficar assim" | Promessa e sem fonte. Cortado |
| "Não sente dor" | Só uma fonte, e "não sente dor" não é o que ela diz. Cortado |
| "O único tratamento que resolve é a cirurgia" | Não aparece em fonte lida. NÃO CONFIRMADO |
| Resultado visual ("melhora para a maioria") | Única fonte com isso (AAO PPP) não foi lida. NÃO CONFIRMADO |

Contagem de cortes: 11 linhas na tabela acima (o item de mm conta como uma linha).

## 6. Erros comuns que NÃO devem ser ditos ou mostrados
- "Óculos resolvem" ou "catarata é película que cresce sobre o olho" (sem fonte; mito).
- "Cura", "volta a ver como antes" (promessa de resultado: trava do canal).
- Agulha perto do olho, anestesia por injeção mostrada de forma assustadora (regra visual: só gotas; a sedação é falada, não mostrada).
- Sangue, globo com sangue, ponta de ultrassom em close (regra do canal).
- Número de mm da incisão (fontes divergem).

## 7. Mecanismo de revelação (anti-template, para o Tulio aprovar)
Na revelação, a própria lente da lupa vira o cristalino. A Lupa levanta o vidro; o cristalino turvo aparece como lente escura no olho em corte; depois a lente nova transparente desliza para o lugar e o vidro volta a ser claro. Não existe nos episódios anteriores. Depende de quadro isolado para ver se é legível no celular.

## 8. Termos técnicos (uso no roteiro)
| Termo técnico | Explicação leiga | Apelido popular |
|---|---|---|
| Catarata | Cristalino turvo | nenhum consagrado |
| Cristalino | Lente natural do olho, que ajuda a focar a luz | nenhum |
| Cápsula / saco capsular | Saquinho que segura o cristalino e a lente nova | nenhum |
| Capsulorrexe | Abertura redonda feita na cápsula | nenhum |
| Hidrodissecção | Líquido que solta o cristalino da cápsula | nenhum |
| Facoemulsificação | Ultrassom quebra e aspira o cristalino | nenhum |
| Lente intraocular (LIO) | Lente nova, transparente, colocada no lugar do cristalino | nenhum |
| Incisão na córnea | Corte pequeno na borda da córnea | nenhum |

Nenhum apelido popular consagrado foi encontrado nas fontes. Não inventar.

## 9. Validador
`02-roteiro.json` não tem `en` (decisão do Tulio). O validador original quebra nesse caso (`b.en.length`); o Tulio vai ajustá-lo para aceitar só PT. Para medir ritmo, rodei uma cópia temporária com `en` = `pt`.

## 10. Dúvidas para o Tulio
1. O mecanismo de revelação (§7): aprova?
2. Palavra da chamada final: sugiro LENTE.
3. Três opções de abertura (em `02-roteiro.json`): qual escolhe?
4. Fatos de 1 fonte (15, 16, 17): aceita o uso com linguagem cuidadosa, como indicado?
5. Fontes bloqueadas (Mayo, StatPearls, AAO PPP, Einstein): se você tiver acesso por assinatura ou um PDF, me manda; isso fortalece os fatos 4 a 13.
