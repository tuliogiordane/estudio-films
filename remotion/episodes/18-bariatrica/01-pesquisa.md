# Pesquisa: cirurgia bariátrica, manga gástrica x bypass (episódio 18)

Plataforma: YouTube Shorts (1080x1920). Idiomas: PT e EN. Data da consulta: 2026-12-17. Fontes com link e data: `sources/bariatrica.md` (B1 Stony Brook, B2 URMC, B3 Utah).

## Fato central
Na cirurgia bariátrica, a técnica mexe no estômago de jeitos diferentes. Na manga gástrica, a maior parte do estômago é retirada e sobra um tubo estreito. No bypass, cria-se uma bolsinha pequena no topo do estômago, ligada direto a um trecho mais baixo do intestino; o resto do estômago continua no corpo, sem receber comida (B1, B2, B3).

## Pergunta do espectador (respondida visualmente)
"Para onde vai o resto do estômago?" Resposta visual: no balão de bloco, a parte grande some na manga; no bypass, o resto fica preso ao lado, sem comida.

## Problema → solução → mas
- Problema: como a técnica muda o estômago, e a conta pode confundir (manga e bypass não são a mesma coisa).
- Solução: cada técnica tem seu desenho: manga retira a maior parte; bypass faz bolsinha e desvia o trajeto da comida (B1, B2, B3).
- Mas: a escolha é individual; a equipe explica qual técnica combina com cada pessoa.

## Surpresas
1. Na manga, o intestino não é desviado; a comida segue o caminho habitual (B1, B2).
2. No bypass, o resto do estômago não é usado para comida, mas continua no corpo (B1).
3. As duas técnicas são diferentes no que sai e no que é desviado, não só no tamanho (B1, B2, B3).

## Termos técnicos (para callouts)
- Manga gástrica (gastrectomia vertical): retirada da maior parte do estômago.
- Bypass gástrico em Y de Roux: bolsinha pequena ligada a um trecho mais baixo do intestino.

## Erros comuns que NÃO devem ser ditos
- Porcentagem exata da manga: B1 diz cerca de 85%, B3 diz cerca de dois terços. Roteiro diz "a maior parte".
- Qualquer número de perda de peso, de tempo de internação ou de indicação por IMC: não lidos, não usados.
- Piadas sobre corpo ou peso: proibidas neste episódio.
- "A manga absorve menos calorias": B1 diz que, na manga, os intestinos ficam intactos e a absorção não muda. Errado dizer que a manga reduz absorção.
- Qualquer frase sobre lei, plano de saúde, preço ou sistema de saúde de país: proibido (ressalvas do canal).

## Historinha (personagens)
Lupa (médica-chefe) explica com um balão de bloco menta, que representa o estômago. Zeca faz a pergunta e a piada do bolo na geladeira ("sobra guardada"). Sem personagem de saúde real.

## Dúvidas factuais para a Direção (Opus)
1. "No bypass, o resto do estômago continua no corpo sem receber comida": só B1 diz isso de forma explícita. B2 diz que a comida "pula" parte do estômago (coerente) e B3 não fala do resto. Pedir uma segunda fonte explícita (universidade ou sociedade) antes de aprovar.
2. Porcentagem da manga divergente (85% x dois terços): roteiro não usa número. Confirmar se a Direção quer incluir uma fonte de sociedade (SBCBM ou ASMBS) lida na íntegra.

## Autoverificação (cada fato do roteiro → fonte 1 → fonte 2)

| Fato no roteiro | Fonte 1 | Fonte 2 | Status |
|---|---|---|---|
| Manga: a maior parte do estômago é retirada; sobra tubo estreito | B1 (85%, tubo) | B2 ("portion... removed") | ok (sem número) |
| Manga: intestino não é desviado; comida segue o caminho habitual | B1 | B2 | ok |
| Bypass: bolsinha pequena no topo do estômago | B1 | B3 | ok |
| Bypass: bolsinha ligada a trecho mais baixo do intestino | B1 | B3 | ok |
| Bypass: resto do estômago continua no corpo, sem comida | B1 (explícito) | B2 (coerente: comida pula parte do estômago) | ok com ressalva (dúvida 1) |
| Manga não reduz absorção (no texto do roteiro, não entra) | B1 | - | fora do roteiro |
| Aviso "não substitui consulta" | regra do canal | | ok |

## Validação
`node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/18-bariatrica/02-roteiro.json`: 0 erros; avisos: duração 61 s (faixa 30 a 60) e título não informado. Caracteres: 813 PT, 810 EN.

## Auditoria da Direção (Opus), 2026-12-17
O roteiro foi reescrito com historinha (versão anterior em `antigo/`). As dúvidas factuais acima foram resolvidas ou cortadas: ver `03-direcao-roteiro.md` (tabela fato → fontes) e a seção "Auditoria da Direção" no arquivo de fontes. Fatos que saíram do roteiro novo ficam aqui só como pesquisa.
