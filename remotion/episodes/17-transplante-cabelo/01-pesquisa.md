# Pesquisa: transplante de cabelo (episódio 17)

Plataforma: youtube-shorts (1080x1920). Idiomas: PT-BR e EN. Data da consulta: 2026-12-16. Fontes completas (links, tipo, data) em `sources/transplante-cabelo.md`.

## Fato central
No transplante de cabelo, fios são retirados da parte de trás da cabeça (região doadora) e colocados em áreas com afinamento. Esses fios mantêm o comportamento da área de origem, porque são resistentes ao DHT, um hormônio que encolhe os fios sensíveis. Isso é a "dominância da doadora", o conceito central da técnica.
Fontes: S4 (ISHRS), S5 (True 2021), S6 (Punia 2024), S1 (URMC).

## Pergunta do espectador (respondida visualmente)
"Por que o fio da nuca continua crescendo depois de mudar de lugar?" Resposta visual: a faixa da nuca em menta, com um encolhedor cinza que desce sobre um fio sensível; o fio da nuca passa inteiro; depois, o fio sai num vaso de blocos e é plantado na frente, com a cor menta.

Correção ao gancho pedido: a ideia "o fio da nuca não cai no lugar novo" está errada. Os fios transplantados caem, temporariamente (S1, S2, S3). O gancho foi reescrito para o que as fontes sustentam: o fio continua crescendo.

## Problema → solução → mas
- Problema: calvície de padrão e áreas com afinamento; o fio sensível ao DHT vai encolhendo.
- Solução: fios de uma área resistente ao DHT (a parte de trás da cabeça) são levados para a área afinada, onde mantêm o comportamento de origem (S4, S5, S6).
- Mas: nas primeiras semanas, os fios transplantados costumam cair; é normal e quase sempre temporário (S1, S2, S3). O novo fio aparece por volta do quarto mês e o resultado final pode levar mais de um ano (S1, S2, S3). Cada caso é um caso (S5).

## Surpresas (3)
1. Os fios que caem depois da cirurgia são os transplantados, e a queda costuma ser temporária. Fontes: S1, S2, S3.
2. Os fios da nuca trazem o "jeito" da área de origem para a frente da cabeça. Fontes: S4, S5.
3. O resultado final leva, em alguns casos, mais de um ano para aparecer. Fontes: S2 (12 meses para alguns), S3 (10 a 18 meses).

## Mecanismo de revelação (novo)
Lupa aproxima a faixa da nuca com a lupa, e o encolhedor de DHT aparece sobre um fio sensível enquanto o da nuca passa inteiro. Depois, o fio sai dentro de um vaso de blocos e é plantado na frente. Nenhum episódio 14 ou 15 usa esse mecanismo (o 14 abre o corpo translúcido com rins; o 15 usa a vesícula).

## Termos técnicos (para callouts)
- Região doadora (parte de trás da cabeça, região occipital): S1, S4.
- DHT (hormônio que encolhe o fio sensível): S4, S6.
- Dominância da doadora: S5.
- Queda temporária (queda após o transplante): S1, S2.

## Erros comuns que NÃO devem ser ditos
- "O fio da nuca não cai" / "não cai no lugar novo": falso; os fios transplantados caem (S1, S2, S3).
- "O cabelo transplantado dura para sempre": NÃO CONFIRMADO em forma absoluta. S4 diz "in most cases permanent" e S6 diz "thought to be permanent"; fica fora do roteiro.
- "Resultado em poucas semanas" ou "resultado garantido": falso e promessa. Fora.
- "Sem dor", "sem risco", "todo mundo pode fazer": NÃO CONFIRMADO nas fontes lidas. Fora.
- Preço, clínica, lei, conselho profissional, SUS, plano de saúde: fora (regra de país e de propaganda).

## Autoverificação
Cada fato do roteiro, com fonte 1 e fonte 2:

| Fato no roteiro | Fonte 1 | Fonte 2 | Status |
|---|---|---|---|
| Por que o fio da nuca continua crescendo (dominância da doadora) | S4 ("retain their donor characteristics") | S5 ("donor dominance is at the heart") | OK |
| Região doadora na parte de trás da cabeça | S4 (occipital, parte de trás) | S1 ("back and sides ... donor areas") | OK |
| Fios de fundo "encolhem" pelo DHT; os da nuca resistem | S4 ("DHT-resistant hairs") | S6 ("resistant to the effects of DHT") | OK |
| Fio leva o padrão da área de origem | S4 | S5 | OK |
| Fios são levados a áreas com afinamento | S2 ("move healthy hairs ... to areas with thinning hair") | S1 ("moved to a bald or thinning area") | OK |
| Queda nas primeiras semanas, normal e quase sempre temporária | S1 ("1 to 2 months ... almost always temporary") | S2 ("two and eight weeks ... This is normal") | OK |
| Novos brotos por volta do quarto mês | S3 ("After 4 months: new hair will usually start to appear") | S1 ("another month or more before hair growth resumes") | OK |
| Em alguns casos, o resultado final leva mais de um ano | S2 ("For some patients, it takes 12 months") | S3 ("10 to 18 months") | OK |
| Cada caso é um caso | S5 (candidacy decided case by case) | regra do canal | OK, sem frase de país |
| "Grupos de folículos" | S6 ("hair follicles") | S1 ("grafted hair") | OK |

Validação: `node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/17-transplante-cabelo/02-roteiro.json`. Resultado: 0 erros; avisos de duração (ver decisões abaixo).

## Decisões
- Gancho reescrito por causa de erro factual (ver acima).
- Formato de ep. 14 (voices, beats com estrutura, cena, callout, cenasNovas), com as vozes da Lupa e do Zeca da ficha do ep. 14. Nenhuma voz foi gerada.
- Paciente: Nico, adulto, sem fala; só Lupa e Zeca falam; As Mãos aparecem só enluvadas.
- Falas: PT 892 caracteres e EN 894 caracteres, sem as tags de tom (com tags: PT ~1.000). Cabe na faixa 800 a 900.
- Duração: o validador estima 74 s, acima do alvo de cerca de 60 s; o aviso é do validador, mas o limite de caracteres do briefing é o que manda. Não trimado além disso para não perder fatos. Decisão do orquestrador se quiser cortar.
- Sem sangue, sem cirurgia detalhada: só gestos das luvas e fios.
- Lacuna: nenhuma fonte brasileira de hospital universitário ou sociedade (HC-FMUSP, SBD, ABTO) foi aberta nesta rodada. Johns Hopkins deu 403.
- Não foi feito 03-direcao-roteiro.md nem 03-locucao; isso é papel do Opus e do Sonnet, conforme a equipe.
