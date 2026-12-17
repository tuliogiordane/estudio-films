# Pesquisa: transplante de coração (episódio 16)

Plataforma: youtube-shorts (1080x1920). Idiomas: PT-BR e EN. Data da consulta: 2026-12-16. Fontes completas (links, tipo, data) em `sources/transplante-coracao.md`.

## Fato central
No transplante de coração, uma máquina coração-pulmão assume a circulação do sangue enquanto o coração doente é retirado e o do doador é costurado no lugar.
Fontes: S1 (Duke), S2 (Cedars-Sinai), S3 (Stanford).

## Pergunta do espectador (respondida visualmente)
"Quem faz o trabalho do coração durante a troca?" Resposta visual: o anel de luz menta, que representa o fluxo, passa pela máquina de blocos e volta ao corpo de Nico sem parar; o brilho do coração antigo apaga.

## Problema → solução → mas
- Problema: durante a troca, o coração antigo sai do corpo e alguém precisa manter o sangue circulando.
- Solução: a máquina coração-pulmão faz esse trabalho; o coração do doador é costurado no lugar do antigo.
- Mas: os detalhes mudam conforme o paciente; a equipe explica o plano.

## Surpresas
1. A máquina faz o trabalho do coração e do pulmão ao mesmo tempo, com fluxo contínuo. Fontes: S1, S2, S3.
2. O coração do doador costuma chegar resfriado e precisa ser usado em poucas horas. Fontes: S2 (até 6 h), S4 (<4 h, ISHLT).
3. A internação costuma passar de uma semana. Fontes: S1 (7 a 10 dias), S2 (7 a 14 dias ou mais).

## Mecanismo de revelação (diferente dos eps. 13, 14, 15 e 03)
Corpo translúcido de Nico (bodyOpacity, cabeça opaca) com o coração em modelo anatômico real (BodyParts3D), cor neutra, sem sangue. O fio da história é um anel de luz menta que nunca para: passa pela máquina de blocos (bomba e oxigenador), pela troca do coração e pela costura dos vasos. Não há caixa de gelo (ep. 14), nem relógio (ep. 14), nem mapa de luzes (ep. 13), nem artéria com balão (ep. 03), nem trajeto de bile (ep. 15). A faixa de horas é uma linha de blocos, não um relógio.

## Paciente e elenco
- Paciente (adulto): Nico, com avental de paciente. Sem fala.
- Lupa (guia e médica-chefe): explica todas as etapas. Voz Raquel, como nos eps. 13 e 14.
- Zeca: só no CTA. Voz Andre Luiz, como no ep. 14.
- Pipo, Pixel, Vó Nena e Tia Bel: fora. Órgão interno com corpo translúcido, mesmo critério do ep. 14.
- As Mãos: não aparecem nem falam.

## Termos técnicos (callouts)
- TRANSPLANTE DE CORAÇÃO / HEART TRANSPLANT
- MÁQUINA CORAÇÃO-PULMÃO / HEART-LUNG MACHINE
- NO LUGAR DO ANTIGO / IN THE OLD ONE'S PLACE
- COSTURA SEM VAZAR / STITCHED, NO LEAKS
- POUCAS HORAS / A FEW HOURS
- VÁRIAS HORAS / SEVERAL HOURS
- UMA SEMANA OU MAIS / A WEEK OR MORE
- COMENTE: BOMBA / COMMENT: PUMP

## Erros comuns que NÃO devem ser ditos
- "A máquina faz o trabalho do coração inteiro para sempre." Ela sustenta a circulação durante a cirurgia; não é um coração artificial de uso contínuo.
- "A operação dura X horas." Só "várias horas" (Duke 6 a 8 h; Cleveland 4 a 10 h, não usado como fonte principal).
- Tempo exato de internação. Só "uma semana ou mais".
- Taxas de sucesso, rejeição, sobrevida ou complicação. Não entram.
- Remédios contra rejeição e seus nomes. Não entram: sem fonte universitária aberta nesta rodada.
- Quem pode receber, fila, espera, doação regulada e custo. Não entram.
- "O coração para sempre" ou "o coração volta a bater com choque". O choque aparece só no trecho da busca do Johns Hopkins (não aberto). Fica fora.
- Sangue visível. Os fluxos são menta e a bomba é de blocos.

## Autoverificação

| Fato no roteiro | Fonte 1 | Fonte 2 |
|---|---|---|
| Máquina coração-pulmão assume a função do coração na cirurgia | S1 (will take over your heart's function) | S2 (heart-lung machine); S3 (pumps blood and oxygen) |
| Máquina leva oxigênio e bombeia sangue pelo corpo | S3 (pumps blood and oxygen throughout the body) | S2 (heart-lung machine) |
| Fluxo mantido sem pausa durante a troca | S3 (uninterrupted flow of warm blood) | S1 (machine takes over the heart's function) |
| Coração doente é retirado e o novo entra no lugar | S1 (diseased heart removed; sewn into place) | S2 (surgeon will remove the diseased heart) |
| Vasos costurados com cuidado, sem vazamento | S2 (connect the blood vessels carefully, no leaks) | S1 (sewn into place): fonte parcial, só para o coração |
| Coração do doador resfriado e usado em poucas horas | S2 (within 6 hours) | S4 (cold cardioplegia; ischemic time <4 h, ISHLT) |
| Operação de várias horas | S1 (six to eight hours) | S5 (four to 10 hours, resumo; não universitário) |
| Internação de uma semana ou mais | S1 (seven to ten days, boa saúde) | S2 (seven to 14 days, or even longer) |
| Os detalhes mudam conforme o paciente; a equipe explica | Regra do canal (`brand/identidade.md`) | S2 (stay varies; no specific claim) |
| Aviso: não substitui consulta médica | Regra do canal (`brand/identidade.md`) | — |

Pontos mais fracos: a frase dos vasos tem segunda fonte parcial (S1 fala do coração costurado, não dos vasos). A faixa de horas usa S5 por resumo. S4 foi lida no PMC, mas a frase de ISHLT aparece como citação dentro do artigo, não como norma aberta. Antes de publicar, conferir com um cardiologista ou cirurgião cardíaco.

## Roteiro: contagem e validação
- 13 beats. PT-BR: 814 caracteres de fala. EN: 809 caracteres de fala (sem as marcas de emoção). Faixa pedida: 800 a 900.
- Duração estimada: 64 s (o pedido era cerca de 60 s).
- Validação: `node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/16-transplante-coracao/02-roteiro.json --title "Coração NOVO: quem faz o trabalho?"`: 0 erros, 1 aviso (duração 64 s, acima da faixa ideal de Shorts de 30 a 60 s; o limite máximo é 180 s).
- Título sugerido: "Coração NOVO: quem faz o trabalho?" (34 caracteres, uma palavra em maiúscula).
- Repetição: conferida em falas seguidas; "coração" aparece no tema, mas nunca em duas falas com a mesma ressalva.

## Decisões para o Tulio
1. Paciente: Nico (adulto). Vó Nena é alternativa.
2. CTA: "BOMBA" (PT) e "PUMP" (EN), ligada à máquina de blocos.
3. Duração: 64 s. Para ficar na faixa ideal de Shorts (até 60 s), cortar o beat `fluxo` (cerca de 75 caracteres).
4. Pipo fora (órgão interno, corpo translúcido). Pode entrar se quiser.
5. Ressalva médica: "em geral" e "costuma" são usados em todas as afirmações sobre tempo; vale um ok de cirurgião cardíaco antes de publicar.

## Pendências
- Versão EN: revisar "its blood vessels are stitched carefully" antes da voz; a frase é ampla, mas correta.
- Nenhuma voz gerada, nenhuma imagem, nenhum crédito gasto.
- Nome do canal em inglês: "Suture in Pixels", como nos eps. 13, 14 e 15.
