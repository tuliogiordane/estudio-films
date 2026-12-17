# Pesquisa: vesícula sem bolsa (episódio 15)

Plataforma: youtube-shorts (1080x1920). Idiomas: PT-BR e EN. Data da consulta: 2026-12-16. Fontes com links e data: `sources/vesicula-sem-bolsa.md`.

## Fato central
A vesícula é uma pequena bolsa sob o fígado que guarda a bile entre as refeições. Ela não é essencial para viver. Sem ela, a bile segue do fígado direto para o intestino delgado. Fontes: S1 (MedlinePlus), S2 (UNC), S3 (MSD), S4 (Cleveland Clinic).

## Ângulo deste episódio (diferente do ep. 04)
Pergunta do espectador: "Dá para viver sem um órgão inteiro?" Resposta visual: a bile faz o mesmo trajeto, só que sem a parada na bolsa. O mecanismo é um mapa de metrô (estações FÍGADO, VESÍCULA e INTESTINO): ao tirar a estação da vesícula, a linha menta segue direto. O gancho e a pergunta são novos; a bolsa guarda bile como um reservatório.

## Problema → solução → mas
- Problema: pedrinhas podem bloquear a saída da bile (S1).
- Solução: tirar a vesícula costuma ajudar; muitos problemas melhoram (S1). Para muita gente a vida segue quase igual (S1, S2).
- Mas: no começo, a comida gordurosa pode pedir cuidado (S4, S2) e a diarreia pode aparecer, passando em dias ou durando semanas (S2). O efeito depende do caso: "depende do caso; fale com seu médico" (aviso no fecho).

## Termos técnicos (callouts)
- SEM UM ÓRGÃO? / WITHOUT AN ORGAN?
- BOLSINHA SOB O FÍGADO / POUCH UNDER THE LIVER
- BILE / BILE
- RESERVATÓRIO / RESERVOIR
- CAMINHO DIRETO / DIRECT ROUTE
- PORTÃO TRAVADO / BLOCKED GATE
- GORDURA COM CUIDADO / CARE WITH FAT
- COMENTE: ÓRGÃO / COMMENT: ORGAN

## Não repetir (episódio 04, `episodes/04-vesicula`)
Não usados: furinhos na barriga, tenda de gás CO2, janela das duas estruturas, clipes, plano da vesícula em forma de pera com pedrinhas, dor no ombro, a taxa de lesão de via biliar (3 por mil), a cena do Nico com a mão no ombro, o CTA "BILE" e o aviso de consultório. Ponto em comum inevitável: a ideia de que dá para viver sem a vesícula (o ep. 04 tinha uma frase parecida); o texto e a revelação são outros.

## Erros comuns que NÃO devem ser ditos
- "A vesícula não serve para nada": a bile é guardada e liberada; S1 e S3 descrevem a função.
- "Ninguém sente nada depois" ou "sem efeito nenhum": S2 e S4 falam de efeitos temporários (diarreia, gordura).
- Frequência de diarreia (percentual): as fontes se contradizem. S4 diz que é o efeito mais comum; S2 diz que é incomum; o trecho da Mayo cita 20% e metade. Nenhum número entra.
- "A cirurgia é sempre a solução" ou "pedra sempre exige retirada": não dito.
- Tempo de cirurgia, de internação, de recuperação, preço, lei ou sistema de saúde de qualquer país.
- "A vesícula absorve 90% da água da bile": fato de S3 (lido), mas a segunda fonte não foi lida por completo; por isso não entra no roteiro.

## Autoverificação

| Fato no roteiro | Fonte 1 | Fonte 2 |
|---|---|---|
| Vesícula é uma bolsinha sob o fígado | S1 (órgão em forma de pera sob o fígado) | S3 (armazena bile) |
| Não é essencial para viver | S1 (pode viver sem a vesícula) | S4 (não é necessária para a vida) |
| O fígado produz bile para digerir gordura | S1 (fluido que o fígado produz para digerir gordura) | S3 |
| A vesícula guarda a bile entre as refeições, como reservatório | S1 (armazena bile) | S3 (armazena bile; libera ao comer) |
| Quando você come, ela solta a bile para digerir a gordura | S1 (libera bile durante a digestão) | S3 (libera ao comer) |
| Sem a vesícula, a bile vai direto do fígado ao intestino | S2 (direto ao intestino delgado) | S4 (direto do fígado ao intestino) |
| Pedrinhas podem travar a saída da bile | S1 (cálculos bloqueiam o fluxo) | S3 (cálculos e bloqueio da saída) — conferir |
| Tirar a vesícula costuma ajudar | S1 (muitos problemas melhoram com a retirada) | S4 |
| Para muita gente, a vida segue quase igual | S2 (vida normal e saudável) | S1 |
| No começo, gordura pede cuidado; porções menores | S4 (gordura e porções grandes no começo) | S2 (alimentos leves primeiro) |
| Diarreia pode aparecer e passar em dias ou semanas | S2 (dias ou semanas) | S4 (efeito comum, em geral passageiro) |
| Aviso: educativo, não substitui consulta | Regra do canal (`brand/identidade.md`) | — |

Ponto mais fraco: "pedrinhas podem travar" tem a segunda fonte (S3) lida em página inteira, mas o trecho sobre cálculos bloqueando a saída precisa de conferência no texto completo. A diferença de frequência da diarreia (S2 versus S4) está registrada e o roteiro não cita número.

Fato retirado na revisão: "a vesícula absorve boa parte da água da bile e a deixa concentrada" (só S3 lida por completo; o segundo apoio não foi aberto). Ficou como "guarda a bile, como um reservatório".

## Validação
`node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/15-vesicula/02-roteiro.json --title "Dá para viver sem um ÓRGÃO inteiro?"`: 0 erros, 2 avisos (duração 69 s, acima da faixa ideal de 30 a 60 s, abaixo do limite de 180 s; beat `solta` com 6,8 s).
Título sugerido: "Dá para viver sem um ÓRGÃO inteiro?" (35 caracteres, uma palavra em maiúscula).

## Caracteres de fala
- PT-BR: 877 (sem as marcas de emoção). Abaixo de 900 por 23 caracteres: para manter 70 s, não coube mais texto.
- EN: 860.
- Duração estimada pelo validador: 69 s.

## Pendências e decisões para o Tulio
1. Fontes de sociedade médica ou de universidade brasileira: não consegui abrir página de sociedade (SAGES, Colégio Brasileiro de Cirurgiões). Hoje a base é UNC (universidade), MedlinePlus (órgão oficial), Cleveland Clinic (hospital, não universitário) e MSD (referência médica). Confirmar se basta.
2. Frequência da diarreia: as fontes divergem. O roteiro não cita número. Confirmar com um especialista se quiser precisão.
3. Tamanho: 877 PT e 860 EN ficam abaixo de 900 para respeitar 70 s. Se preferir mais texto, o limite precisa subir (decisão do Tulio).
4. Paciente: Nico (adulto, proposto). Alternativa: Vó Nena (voz Francisca), como no ep. 13.
5. Voz: Lupa (Raquel) e Zeca (Andre Luiz) são as vozes aprovadas usadas no ep. 13. Nenhuma voz gerada.
6. Versão EN: o roteiro não cita lei, sistema de saúde, preço nem órgão de país. "Suture in Pixels" segue o ep. 13; conferir o nome do canal em inglês.
7. Nenhuma imagem gerada, nenhuma voz gerada, nenhum crédito gasto, nada fora de `episodes/15-vesicula/`.
