# Pesquisa: cesárea (episódio 07)

Plataforma: TikTok vertical (1080x1920), faixa ideal 61-120 s. Alvo deste roteiro: 86 s, 1.107 caracteres de fala (sem marcas de emoção). Data da consulta: 2026-12-10. Fontes completas em `sources/cesarea.md`.

## Tema sensível
Sem imagem gráfica, sem sangue, sem cena de corte real. Os cortes aparecem como linhas em bloco e em 2D. Não se julga tipo de parto: a fala diz que cada parto tem seu caminho.

## Fato central
A cesárea é uma cirurgia para retirar o bebê por cortes na parede do ventre e no útero. A indicação deve ser médica.

## Pergunta do espectador (respondida visualmente)
"Por onde o bebê sai numa cesárea?" Resposta visual: corte no ventre (linha de bloco) e abertura do útero, em geral na parte de baixo, com o bebê sendo retirado pela abertura.

## Problema → solução → mas
- Problema: a equipe precisa tirar o bebê por cirurgia, e a paciente costuma ter dúvidas sobre o que acontece.
- Solução: corte na parede do ventre e no útero, com retirada do bebê, feita por equipe médica.
- Mas: cesárea não é rotina. Sem indicação médica, a cesárea a pedido só vale a partir da 39ª semana (em gravidez de risco habitual).

## Surpresas (3)
1. O útero costuma ser aberto na parte de baixo (incisão inferior, a mais comum). Fontes: C2, C4.
2. A anestesia na coluna (raquidiana) mantém a paciente acordada e permite acompanhar o nascimento. Fontes: C4, C5.
3. Sem indicação médica, cesárea a pedido só a partir da 39ª semana, em gravidez de risco habitual. Fontes: C1, C2.

## Piada única (escolha)
8 opções:
1. Zeca: "Então o bebê também tem crachá de visitante?" (fraca, não ri da situação)
2. Zeca: "Cesárea? Tipo a salada do César?" (trocadilho sem relação com o tema; descartada, mexe em etimologia não confirmada)
3. Zeca: "Então a barriga tem porta de entrada e de saída?" (confusa)
4. Zeca: "Se a mãe está acordada, ela pode pedir o controle remoto?" (ri da equipe)
5. Zeca: "Então o médico é tipo eletricista: abre, troca e fecha!" (não é verdade do procedimento)
6. Zeca: "Eu quero ser anestesista, a agulha não me assusta." (desvia do tema)
7. Zeca: "Então é tipo o meu pé depois de horas no videogame!" (RECOMENDADA)
8. Zeca: "Ela fica acordada e ainda ganha pipoca?" (ri de situação de parto)

Recomendada: opção 7. Liga a surpresa 2 (anestesia) a uma sensação que o espectador conhece. Não toca no corpo da paciente nem na escolha do parto. Lupa responde com uma explicação real ("quase isso... a equipe controla essa dormência").

## Elenco
- Lupa (guia): explica cada etapa, levanta a lupa e fala o roteiro.
- Zeca (amigo cômico): faz a pergunta e a piada.
- Nico (paciente): aparece como a paciente nas cenas, sem fala. O elenco não tem uma adulta de cena compatível além de Nico, e Vó Nena (idosa) e Pipo (criança) não cabem no procedimento.
- Pixel e Pipo: fora deste episódio. Pipo (6 anos) não deve ver cena de cirurgia em parto.

## Termos técnicos (callouts)
- ÚTERO ABERTO EMBAIXO (incisão uterina inferior)
- ANESTESIA NA COLUNA (raquidiana)
- A PEDIDO: A PARTIR DA 39ª SEMANA
- INDICAÇÃO MÉDICA
- COMENTE: CAMINHO

## Erros comuns que NÃO devem ser ditos
- "Cesárea é mais fácil/rápida." Nenhuma fonte confirmada.
- "O parto normal é melhor." Julga o tipo de parto.
- "A cesárea deixa cicatriz que impede..." Não confirmado.
- Tempo de internação e recuperação (dias, semanas): não confirmado. Não entra.
- Nível exato da dormência ("do peito para baixo"): só uma fonte (C4). Não entra.
- Corte na pele "logo acima do púbis": só uma fonte (C4). Não entra.
- Justificativa biológica das 39 semanas (cérebro, pulmão, fígado): apareceu só em resumo de terceiros. Não entra.

## Autoverificação

| Fato no roteiro | Fonte 1 | Fonte 2 |
|---|---|---|
| Cesárea retira o bebê por corte no ventre e no útero | C2 (HC-UFTM, protocolo) | C4 (MSD) |
| O útero costuma ser aberto na parte de baixo | C2 (incisão inferior mais comum) | C4 (MSD) |
| Anestesia na coluna (raquidiana) é a mais usada | C4 (MSD) | C5 (RBA, SBA) |
| Anestesia deixa a paciente acordada e acompanhando o nascimento | C4 (MSD) | C5 (RBA, consciência durante o parto como fator) |
| Cesárea a pedido só a partir da 39ª semana, risco habitual | C1 (CFM, Resolução 2144/2016) | C2 (HC-UFTM, eletiva normalmente não antes de 39 semanas) |
| Cesárea deve ter indicação médica, não é rotina | C3 (Ministério da Saúde, Portaria 306/2016, resumo de busca) | C2 (protocolo de indicação) |
| Cada parto tem seu caminho (opinião, não fato) | Sem fato, fala de acolhimento | — |
| Aviso: não substitui consulta médica | Regra do canal | — |

Pontos mais fracos: C3 foi lido só no resumo de busca (o PDF não abriu). Corte e anestesia também dependem da leitura de resumos. Antes de publicar, conferir C3 diretamente.

## Validação
`node scripts/publish/validate.mjs --platform tiktok --narration episodes/07-cesarea/02-roteiro.json`: 0 erros. Avisos: beats "contexto" (7,1 s) e "surpresa3" (6,6 s) passam de 4 s; manter ou dividir na montagem.

## Pendências
- Voz do paciente (Nico): não há falas. Nenhuma voz aprovada para ele.
- Zeca e Lupa: vozes já aprovadas no ep. 06 (Andre Luiz e Raquel). Usadas aqui.
- Aprovação do Tulio sobre o tema sensível antes de gerar.
