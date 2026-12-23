# Ep. 11 (prótese total de joelho): Direção 1 (auditoria de fatos e roteiro)

Data: 2026-12-10 · Diretor: Opus 5.5 · Arquivo auditado: `02-roteiro.json` do Haiku (17 falas, ~80 s).
Formato: Shorts, Reels e TikTok, vertical, só PT. Fontes: `sources/protese-joelho.md` (K1 a K6).

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O roteiro do Haiku tinha a pergunta certa e um bom gancho, mas um **erro de conceito** e três números mais fortes do que as fontes. Corrigi direto. Roteiro novo: 20 falas, 1.068 caracteres sem as marcas, ~86 s no validador (0 erros, 0 avisos).

## 1. Auditoria de fatos (páginas abertas hoje)

| # | Fato (roteiro antigo) | Situação | O que mudou |
|---|---|---|---|
| 1 | "O joelho gasto é trocado por uma prótese" | **Corrigir (erro de conceito)** | A prótese total troca só as **superfícies** gastas do fêmur, da tíbia e muitas vezes da patela, com capas de metal e um espaçador de plástico (K1, K4, K5). Virou a surpresa 1: "o joelho não é trocado inteiro" |
| 2 | Tenta remédio e fisioterapia antes | OK | Mantido, mais curto |
| 3 | Indicada quando a dor limita andar e escadas | OK (K4, K1) | Mantido |
| 4 | Passos "com duas muletas" em até 2 dias | **Ajustar** | K1 fala em duas canadianas em ~48 h; K4 e K6 citam andador também. Ficou "com andador ou muletas, em até dois dias" |
| 5 | Alta "entre um e três dias" | **Ajustar** | K6 diz 1 a 4 dias, K4 diz mesmo dia ou uma noite. Ficou "vai para casa pouco depois" na fala e "ALTA EM POUCOS DIAS" na tela |
| 6 | Sem muleta em 1 a 2 meses | OK (K1, K3; K6 ~6 semanas) | "em geral" mantido |
| 7 | Recuperação completa "alguns meses, não algumas semanas" | OK no fato (K6, K2) | Encurtado para "leva meses" |
| 8 | Fisioterapia "nas primeiras horas" | **Ajustar** | K4 diz horas, K5 (INTO/MS) diz 1º dia. Ficou "já no primeiro dia" |
| 9 | "Peça de metal e plástico" (só na cena) | **Agora confirmado** (K1, K4, K5) | Entrou na fala, pois é o coração da revelação |
| 10 | **Novo:** cartilagem lisa na ponta dos ossos; na artrose ela se gasta, o joelho dói e endurece | OK (K4, K2, K1) | Faltava explicar o problema antes da solução |

Fatos que continuam **sem confirmação** e ficaram fora: tempo de dirigir, tempo para voltar ao trabalho, dobrar 90° em 10 dias, durabilidade, detector de metal, sinais de infecção.

**Fonte brasileira:** só a K5 (INTO/Ministério da Saúde, de 2008). SBOT e FMRP-USP não foram lidas (sem página sobre prótese; PDF ilegível). Pendência para o dono, ver o fim.

## 2. Outras correções

| Item | Antes | Agora |
|---|---|---|
| Fala sem conteúdo | "Vou mostrar, passo a passo, bem devagar..." | Cortada. No lugar, a explicação da cartilagem |
| Elenco | Lupa chamava a Nena de "vó"; voz da Nena "a definir" | Lupa diz "dona Nena" (o parentesco da Nena com a Lupa não está definido em `cast.json`; ver dúvida 1). Zeca continua dizendo "Vó". Voz da Nena = **Edna** (aprovada em 2026-12-08) |
| Redundância | "sozinha / sozinho" seguidos; "dias" em duas falas seguidas | Trocados |
| Aviso | "no rodapé" | No alto (y 150 a 260), regra do Ep. 03 |
| Falas longas (> 6 s) | nenhuma passava de 6 s, mas três ficavam perto | Todas entre 2,5 e 5,2 s |
| Anti-template | O roteiro antigo seguia o molde "pergunta, prazos, CTA" sem revelar nada escondido | Agora tem uma revelação própria: o joelho desmontado mostra que só a **superfície** é trocada |

## 3. Piada (uma só)
A antiga ("manual de instruções / a bula é a fisioterapia") era fraca: mistura manual com bula e repete o "mas" da fisioterapia. Escolhida:
- **Zeca:** "Vó, então agora a senhora é ciborgue?" **Nena:** "Ai, meu filho... é só uma capinha nova no joelho."
Funciona porque reforça a surpresa 1 (é capa, não joelho robô) e mostra a Nena com humor de avó.

Três alternativas para o dono escolher:
1. **Zeca:** "Vó, joelho novo! Agora dá pra apostar corrida comigo?" **Nena:** "Dá, meu filho. Daqui a uns meses. E eu ganho." (liga com a régua de meses)
2. **Zeca:** "Vó, a prótese vem com garantia?" **Nena:** "Vem, meu filho: a garantia é o exercício." (liga com o "mas")
3. **Zeca:** "Vó, vai ter que trocar o óleo?" **Nena:** "Ai, meu filho... o óleo aqui é a fisioterapia." (tom mais pastelão)

## 4. Checagens
- Gancho em 1 a 3 s, com pergunta na tela: OK. CTA só nos 2 últimos beats: OK. Aviso de saúde: OK.
- Sem pessoa real, sem sangue (a cirurgia é mostrada só como peças de um esquema, sem pele aberta): OK.
- Nicho cirurgia: não orienta remédio nem prazos fixos ("em geral", "muita gente", "leva meses").

## 5. Revisão médica necessária antes de publicar
Um **ortopedista (cirurgião de joelho)** deve conferir:
1. "O joelho não é trocado inteiro" + "capas de metal" + "plástico no meio" como simplificação correta da artroplastia total.
2. Passos em até 2 dias e alta "pouco depois" na realidade brasileira (SUS e particular).
3. "Andar sem apoio em 1 a 2 meses" (fontes variam de 6 semanas a 2 meses).
4. Se vale citar a patela (a capa dela é opcional, K4). O roteiro não cita.

## 6. Dúvidas para o dono
1. A Vó Nena é mãe da Lupa (avó do Zeca e do Pipo)? Se sim, a Lupa diria "mãe" em vez de "dona Nena".
2. Piada: manter a do ciborgue ou trocar por uma das 3 alternativas?
