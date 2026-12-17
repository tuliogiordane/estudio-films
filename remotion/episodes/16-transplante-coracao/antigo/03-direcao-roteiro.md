# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 16, transplante de coração)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O gancho é o melhor da fila ("Enquanto trocam o seu coração, quem faz o trabalho dele?"), mas o roteiro original não fechava a pergunta: a máquina assumia em três beats (`maquina-entra`, `maquina`, `fluxo`) e nunca devolvia o trabalho. Além disso, três ideias visuais repetiam episódios recentes: a bandeja no gelo (caixa térmica do Ep. 14), a faixa de horas (linha do tempo do Ep. 13 e relógio do Ep. 14) e a fileira de dias (calendário do Ep. 15). O `nome` era quase a mesma frase do Ep. 14 ("o órgão novo vem de um doador") e o `mas` também ("os detalhes mudam..., e a equipe explica o plano"). Agora o clímax é exclusivo deste episódio: **o coração novo bate e a máquina devolve o trabalho a ele** (resposta visual ao gancho). Duração: 64 s → 59 s. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
- **S1** Duke Health, aberta: máquina coração-pulmão "will take over your heart's function"; "Your diseased heart will be removed ... your new heart will be sewn into place"; "Once the new heart begins beating, you'll be taken off the heart-lung machine"; cirurgia de 6 a 8 h; alta em 7 a 10 dias (pacientes em boa saúde).
- **S2** Cedars-Sinai, aberta: sangue bombeado pela máquina coração-pulmão; "your surgeon will remove the diseased heart"; "connect the blood vessels carefully so there are no leaks"; "Most hearts must be transplanted within 6 hours"; internação de 7 a 14 dias ou mais; choque com pás para reiniciar o batimento (só esta fonte; fora).
- **S3** Stanford Medicine (notícia, 2023), aberta: a máquina "pumps blood and oxygen throughout the body", "already supporting the patient". É uma técnica nova (coração do doador batendo); a frase vale para a máquina do paciente. Transporte convencional "on ice".
- **S4** Isath et al. 2023 (PMC), aberta: armazenamento frio limita a "<4 h according to the ISHLT guidelines".
- **S5** Cleveland Clinic: só resumo de busca. Não sustenta nada sozinha.
- **S6 (nova)** MedlinePlus (U.S. National Library of Medicine), "Heart transplant", aberta: a máquina "does the work of your heart and lungs while they are stopped"; "diseased heart is removed and the donor heart is stitched in place"; ao desligar a máquina, o coração transplantado "takes over supplying your body with blood and oxygen"; internação de 7 a 21 dias.

S6 e as observações da reabertura foram acrescentadas em `sources/transplante-coracao.md`.

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | Durante a troca, algo faz o trabalho do coração | S1, S6 | OK |
| nome | No transplante de coração, uma máquina assume | S1, S2, S6 | **Corrigido**: saiu "o órgão novo vem de um doador" (frase do Ep. 14); a resposta ao gancho vem logo |
| maquina | Faz o papel do coração e do pulmão: bombeia o sangue e põe oxigênio | S6, S3, S2 | **Corrigido**: "coração e pulmão" é literal em S6; "pelo corpo inteiro" saiu (frase longa) |
| maquina-entra | Enquanto o coração sai, a máquina assume | — | **Cortado**: repetia `maquina` |
| sai | Com o sangue desviado para a máquina, o coração doente é retirado | S2, S1, S6 | OK (era `troca`, dividido em dois) |
| pressa | O coração do doador costuma ser usado em poucas horas | S2 (até 6 h), S4 (<4 h) | OK; **imagem trocada**: sem gelo nem bandeja (Ep. 14) |
| entra | O coração do doador entra no mesmo lugar | S1, S2, S6 | OK |
| costura | Os vasos dele são costurados aos do paciente | S2, S1, S6 | **Corrigido**: "com cuidado, para não vazar" é só S2; saiu |
| duracao | Várias horas | só S1 aberta (S5 é resumo) | **Cortado** |
| fluxo | A máquina mantém o sangue circulando sem pausa | S3 (técnica nova) | **Cortado**: repetia `maquina` e a base era a notícia de uma técnica nova |
| devolve (novo) | Quando o coração novo começa a bater, a máquina sai e ele assume | S1 (literal), S6 (coração assume ao desligar a máquina), S2 ("once your new heart starts to beat") | **Novo clímax** |
| internacao | Uma semana ou mais | S1 (7 a 10), S2 (7 a 14+), S6 (7 a 21) | OK; **imagem trocada**: luas na janela, não fileira de dias (Ep. 15) |
| mas | Cada caso tem o seu plano; a equipe explica | regra do canal | **Corrigido**: deixou de ser a frase do Ep. 14 |
| cta, fecho | Convite e aviso | regra do canal | CTA reescrito |

Fora do roteiro: choque para reiniciar o coração (só S2), duração da cirurgia (só S1), taxas, rejeição, remédios, fila, doação, custo.

## Mudanças no `02-roteiro.json` (antes → depois)
Cópia do original: `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep16-02-roteiro.antes.json`.

1. **gancho**: texto igual. Cena `corpo-anel` → `peito-anel`: plano fechado do tórax translúcido em plongée, não o corpo inteiro translúcido (imagem do Ep. 14).
2. **nome**: "É o transplante de coração: o órgão novo vem de um doador." → "No transplante de coração, quem assume é uma máquina."; EN "It's a heart transplant: the new organ comes from a donor." → "In a heart transplant, a machine takes over." Cena: a Lupa ao lado da máquina; o anel desvia do peito para ela.
3. **maquina-entra**: cortado.
4. **maquina**: "É a máquina coração-pulmão: ela bombeia o sangue e leva oxigênio pelo corpo inteiro." → "Ela faz o papel do coração e do pulmão: bombeia o sangue e põe oxigênio nele."; EN "It's the heart-lung machine: it pumps blood and brings oxygen through the whole body." → "It stands in for the heart and lungs: it pumps the blood and adds oxygen to it." Callout igual.
5. **troca** dividido em **sai** e **entra**: "O coração doente é retirado, e o novo entra no lugar dele." → "Com o sangue desviado para ela, o coração doente é retirado." + "O coração do doador entra no mesmo lugar."; EN "The diseased heart is removed, and the new one takes its place." → "With the blood rerouted through it, the diseased heart is removed." + "The donor heart goes into the same spot." Callouts "CORAÇÃO DOENTE SAI / THE OLD HEART COMES OUT" e "NO MESMO LUGAR / IN THE SAME SPOT".
6. **frio** → **pressa** (movido para antes de `entra`): "Esse órgão de doador fica resfriado e é usado em poucas horas." → "O coração do doador não pode esperar muito: costuma ser usado em poucas horas."; EN "That donor organ is kept cold and used within a few hours." → "The donor heart can't wait long: it's usually used within a few hours." Cena `bandeja-fria` → `doador-pressa` (contorno menta que se esvazia como carga de luz; sem gelo, caixa ou relógio).
7. **fios** → **costura**: "Os vasos do coração novo são costurados com cuidado, para não vazar." → "Depois, os vasos dele são costurados aos seus."; EN "Its blood vessels are stitched carefully, so nothing leaks." → "Then its blood vessels are stitched to yours." Callout "COSTURA SEM VAZAR / STITCHED, NO LEAKS" → "VASOS COSTURADOS / VESSELS STITCHED".
8. **duracao** e **fluxo**: cortados.
9. **devolve** (novo): "Quando o coração novo começa a bater, a máquina devolve o trabalho para ele." EN "Once the new heart starts beating, the machine hands the job back to it." Callout "O TRABALHO VOLTA AO CORAÇÃO / THE JOB GOES BACK TO THE HEART". Cena nova `devolve-anel`: primeira batida (único pulso de luz), o anel sai da máquina e volta ao coração, a máquina apaga.
10. **internacao**: "Depois, a internação costuma levar uma semana ou mais." → "Depois, a pessoa costuma ficar internada uma semana ou mais."; EN igual. Cena `dias-uti` → `noites-leito` (luas na janela).
11. **mas**: "Mas os detalhes mudam conforme o paciente, e a equipe do hospital explica o seu plano." → "Mas cada caso tem o seu plano, e é a equipe que explica."; EN "But the details depend on the patient, and the hospital team explains your plan." → "But every case has its own plan, and the team walks you through it." Callout "CADA CASO, UM PLANO / EVERY CASE, ITS OWN PLAN".
12. **cta**: "manda pra quem tem curiosidade sobre o coração!" → "manda pra quem tem um coração curioso!"; EN "send this to someone curious about the heart!" → "send this to someone with a curious heart!" Palavra BOMBA / PUMP igual.
13. **cenasNovas** refeitas; saíram `corpo-anel`, `troca-lugar`, `bandeja-fria`, `faixa-horas`, `dias-uti`.

## Checagens do portão
- **Gancho**: pergunta em 2ª pessoa no beat 0. Respondido na imagem duas vezes: o anel desvia para a máquina (`nome`) e volta ao coração novo (`devolve`). OK.
- **Curva**: pergunta → a máquina assume → o que ela faz → o coração sai → o doador tem pressa → o novo entra → costura → o novo bate e a máquina devolve (clímax) → internação → ressalva → CTA → aviso. OK.
- **Sem repetição** em falas seguidas: conferido ("costuma" em `pressa` e `internacao`, separados; "trabalho" só no gancho e no clímax, de propósito).
- **Sem país/lei/preço/fila/doação**: OK.
- **Inglês natural**: conferido frase a frase.
- **Sem sangue**: o fluxo é o anel menta, a máquina é de blocos, coração em cor neutra.
- **Sem tom de propaganda**: sem taxa de sucesso nem promessa.
- **Ideias visuais**: anel de luz, máquina com bolhas, coração que perde o brilho, contorno de encaixe, pontos menta, contorno que se esvazia, primeira batida devolvendo o anel, luas na janela. Diferentes entre si e dos Eps. 13, 14 e 15.
- **Validador** (`--platform youtube-shorts`, PT e EN): 0 erros, 1 aviso (título não informado). Duração 59 s.

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 814 + EN 809 = 1.623.
- Depois: **PT 715 + EN 718 = 1.433**.

## Pendências para o Tulio
1. Tórax translúcido: ainda é parente da imagem do Ep. 14. Proposta: plano fechado do peito em plongée, sem o corpo inteiro. Se preferir, a decupagem pode tirar o translúcido e mostrar só o anel e o coração num corte frontal.
2. CTA "BOMBA / PUMP" (em PT "bomba" pode soar como explosivo; é brincadeira ou troca por "MÁQUINA"?).
3. "Coração do doador" sem dizer de onde vem nem regra de doação (proposital).
4. Nenhuma fonte brasileira (InCor, SBCCV) foi aberta; as bases são três centros dos EUA, MedlinePlus e uma revisão por pares. Vale um ok de cirurgião cardíaco antes de publicar.
5. Os callouts e a autoverificação de `01-pesquisa.md` ficaram desatualizados; o JSON é a versão que vale.
