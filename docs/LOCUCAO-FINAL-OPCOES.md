# Locução final: custo e direito de uso

Consulta em 2026-12-03. Não é parecer jurídico. Nenhuma conta foi criada e nada pago foi gerado. Completa `FISH-AUDIO-USO-COMERCIAL.md`.

## Volume

Episódio 05 (PT): cerca de 1.100 caracteres (Lupa 960, Nico 87, Vó Nena 55). Com 8 vídeos por mês e 3 tentativas por fala: cerca de 27 mil caracteres por mês.

## Comparação

| Opção | Custo no nosso volume | Uso comercial | Pendências |
|---|---|---|---|
| Google Cloud, Chirp 3: HD | Grátis até 1 milhão de caracteres/mês; depois US$ 30 por milhão (conferido na página) | Termos: o resultado gerado é dado do cliente e o Google não reivindica propriedade (seção 20.a, conferido; modificado em 2026-11-24) | Exige faturamento ativado e cobra o excedente. Não conferi se o Text-to-Speech está na lista de "Generative AI Services". 30 vozes, pt-BR, controle de ritmo e pausa (em prévia) |
| ElevenLabs Starter | US$ 6/mês (US$ 1 no primeiro mês, promoção até 15/12) ou US$ 60/ano; 30 mil créditos/mês | Página lista "Commercial License"; termos permitem uso comercial a pagantes. Plano grátis é só não comercial | Regras de vozes da biblioteca e do uso depois de cancelar não confirmadas |
| Azure Speech | Camada grátis: 0,5 milhão de caracteres/mês; preço pago não aparece na página | Respostas de fórum da Microsoft citam uso comercial só na camada paga; sobre a grátis há respostas conflitantes | Ler os Product Terms |
| Fish Audio Plus | US$ 15/mês, ou US$ 132/ano | "Commercial use allowed"; o FAQ restringe a vozes verificadas que você possui | As três vozes aprovadas são de outros usuários: não coberto de forma clara |
| Fish Audio API | US$ 15 por milhão de bytes (centavos por episódio) | Não concedido de forma clara | Idem |
| Voz do Edge (`msedge-tts`) | Grátis | Área cinzenta: resposta de fórum da Microsoft diz que pode violar os termos sem assinatura Azure | Não publicar com ela |
| Gravação própria (pessoas reais) | Grátis | Depende só da autorização de quem gravar | Dá mais trabalho |

## Recomendação

Testar o Google Chirp 3: HD: no nosso volume fica dentro da faixa grátis e tem a cláusula de propriedade mais clara entre as lidas.

Riscos: as vozes são outras (precisam ser ouvidas e aprovadas), uma voz de avó convincente não está garantida, e o vídeo e a legenda precisam ser ajustados aos novos tempos.

## Fontes

- https://cloud.google.com/text-to-speech/pricing
- https://cloud.google.com/terms/service-terms
- https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd
- https://elevenlabs.io/pricing
- https://elevenlabs.io/terms-of-use
- https://elevenlabs.io/vla
- https://azure.microsoft.com/en-us/pricing/details/speech/
- https://learn.microsoft.com/en-us/answers/questions/5805156/please-clarify-the-conflicting-information-regardi
- https://learn.microsoft.com/en-us/answers/questions/2088770/are-opensource-edge-tts-free-for-commercial-use
- https://fish.audio/plan/
- https://fish.audio/terms/
- https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits

## Teste do Google: fase 1 (ouvir, sem conta)

Atualização de 2026-12-03.

- A demonstração pública em https://cloud.google.com/text-to-speech?hl=pt-br tem o modelo "Chirp 3: HD Voices" e "Português (Brasil)", sem login para escolher. No painel do computador o botão "Speak it" ficou carregando; a reprodução do áudio não foi confirmada.
- Termos: https://cloud.google.com/terms/services lista o Text-to-Speech nos serviços de IA e diz que "Generative AI Services also includes any generative AI features or functionality of a Service". O Text-to-Speech não aparece nomeado na lista de IA generativa; a aplicação da cláusula 20.a às vozes Chirp 3 (que a página de preços descreve como baseadas em LLM) é interpretação nossa.

Falas de teste:
- Lupa: Dentro do olho existe uma lente natural: o cristalino. Com ultrassom, o cristalino é quebrado em pedacinhos e aspirado.
- Nico: Ah, então a janelinha da Vó embaçou!
- Nena: Acordada? Trocar uma lente? Me explica isso direitinho.

Fase 2 (só depois de escolher as vozes): conta no Google Cloud, faturamento e acesso à API, feitos pelo Tulio. Falta resolver como obter o tempo de cada palavra (usado na legenda e na boca dos personagens).

## Decisão de 2026-12-08: Google descartado

O Tulio viu que o Google Cloud pede pré-pagamento de R$ 170 para ativar o faturamento. Não usaremos o Google. Restam: ElevenLabs Starter, Azure (a confirmar se a conta exige cartão), gravação com pessoas reais, ou Fish Audio com resposta por escrito do suporte.

## Decisão de 2026-12-08: ElevenLabs Starter

O Tulio escolheu tentar a ElevenLabs Starter (promoção de US$ 1 no primeiro mês, até 15/12; depois US$ 6/mês).

- Regra de uso, página oficial (https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform): todos os planos pagos incluem licença comercial, exceto serviços Beta; "Content generated during a paid subscription can be used commercially, and indefinitely". Conteúdo criado fora de assinatura paga não pode ser usado comercialmente. O plano grátis não tem licença comercial.
- Pagamento (https://elevenlabs.io/docs/help-center/account/payment-billing/what-kind-of-payment-is-accepted): cartão de crédito, Apple Pay, Google Pay (e UPI só na Índia). Cartão pré-pago "não é suportado diretamente", mas dá para tentar. Pix e Brasil não são mencionados. O Tulio não tem cartão: ponto em aberto.
- Gerar só dentro da assinatura paga; evitar serviços Beta.
- Chave da API: o Tulio guarda numa variável de ambiente do Windows (ELEVENLABS_API_KEY) e nunca cola no chat.

## ElevenLabs: próximos passos (2026-12-08, assinatura feita pelo Tulio)

Fontes: https://elevenlabs.io/docs/overview/models, https://elevenlabs.io/docs/overview/administration/workspaces/api-keys, https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps, https://elevenlabs.io/docs/help-center/account/general/what-happens-to-my-content-after-my-subscription-ends

- Modelo: usar Eleven Multilingual v2 (`eleven_multilingual_v2`, lista "Portuguese (Brazil, Portugal)", descrito como geração anterior). Evitar v3 por enquanto: a página não diz se é estável e o endereço da ajuda dele contém "alpha"; serviços Beta ficam fora da licença comercial.
- Vozes: "Voices" > "Explore", filtrar português. As vozes prontas são em inglês; as nativas ficam na categoria Professional, com etiqueta de idioma. O direito de uso comercial de voz da biblioteca não está dito nas páginas lidas: preferir voz que o plano permita sem restrição do dono e conferir o aviso "notice period".
- Chave da API: criada em https://elevenlabs.io/app/settings/api-keys, restrita ao Text to Speech e com cota de créditos; guardada na variável `ELEVENLABS_API_KEY` do Windows. Se o plano Starter dá acesso à API: não confirmado.
- Tempos: o endpoint `/v1/text-to-speech/{voice_id}/with-timestamps` devolve tempo por caractere (não por palavra); as palavras saem do agrupamento.
- Créditos: cada caractere conta (inclui espaços e pontuação).

## Vozes escolhidas na ElevenLabs (2026-12-08, escolha do Tulio)

| Personagem | ID da voz | Observação |
|---|---|---|
| Lupa | RGymW84CSmfVugnA5tvA | |
| Nico | YU8EsJtXFMyKMxYtheDk | |
| Vó Nena | FrCDCQwye0euHmliGxP9 | o Tulio não tem certeza se gostou |
| Zeca | 0YziWIrqiRTHCxeg1lyc | não usado no ep. 05 |
| Pipo | (nenhuma achada) | não usado no ep. 05; faltou voz de criança |

Chave da API guardada na variável `ELEVENLABS_API_KEY` (51 caracteres, escopo restrito: leituras de assinatura e de modelos retornam `missing_permissions`, o que mostra que a chave é reconhecida). Nenhum áudio foi gerado ainda.

## Janela de tempo de cada fala (medida em 2026-12-08, narração de teste do Fish no vídeo v2 aprovado)

Cena (duração) / fala do Fish, em segundos: gancho 4,60 / 4,47; anestesia 5,57 / 5,45; calmante 3,23 / 3,04; incisão 4,60 / 4,43; capsulorrexe 4,23 / 4,15; hidrodissecação 3,23 / 3,13; facoemulsificação 4,83 / 4,81; lente-entra 4,33 / 4,19; lente-abre 4,47 / 4,32; sem-pontos 4,60 / 4,42; nico-ponto 3,10 / 3,05; depois 4,53 / 4,43; aviso 4,60 / 4,58; cta 4,10 / 4,10. Mergulho + turvo juntos: 20,5 s de cena para 19,8 s de fala (lupa 3,89, nena 4,12, cristalino 4,21, turvo 5,44, nico 2,11).

Folga quase nula: a voz da ElevenLabs precisa caber nessas janelas. Se passar, acelerar a fala (ex.: atempo) ou alongar a cena e refazer o trecho. Ordem combinada pelo Tulio: ver o tempo com o Fish, e só depois de confirmado gastar créditos da ElevenLabs (teste de até 400 créditos).

## Teste ElevenLabs (2026-12-08, autorizado pelo Tulio, teto de 400 créditos)

Modelo `eleven_multilingual_v2`, endpoint `with-timestamps`, 145 caracteres no total (54 + 36 + 55). Arquivos em `remotion/public/voice/teste-elevenlabs/` (mp3 e tempos por caractere).

| Voz | ElevenLabs | Fish (mesma fala no episódio) |
|---|---|---|
| Lupa (RGymW84CSmfVugnA5tvA) | 3,25 s | 4,21 s |
| Nico (YU8EsJtXFMyKMxYtheDk) | 2,55 s | 2,11 s |
| Vó Nena (FrCDCQwye0euHmliGxP9) | 4,41 s | 4,12 s |

Observação: as falas do Fish do episódio foram ajustadas de ritmo; as da ElevenLabs estão em velocidade natural, sem ajuste.

## Narração final do episódio 05 (2026-12-08, geração autorizada pelo Tulio, teto de 1.500 créditos)

- Geradas as 20 falas, uma passada, modelo `eleven_multilingual_v2`: 1.092 caracteres (mais 145 do teste curto: 1.237 no total). Nenhuma fala repetida.
- Brutos (sem ajuste) em `remotion/public/voice/catarata-guia/pt-eleven-bruto/` (mp3 e tempo por caractere). Não apagar: são o original pago.
- Versão ajustada em `remotion/public/voice/catarata-guia/pt-eleven/` (mp3 e `.words.json` no mesmo formato da pasta do Fish). As cenas passaram a ler desta pasta. A narração de teste do Fish continua em `pt-ritmo/` e no histórico do Git (para voltar: trocar `pt-eleven` por `pt-ritmo` nas cenas e `cta` por `cta-v2`).
- Ajuste de cada fala (script no histórico da sessão): velocidade entre 0,90x e 1,10x (Lupa mais lenta que o natural para se aproximar do ritmo antigo; Vó Nena e Nico levemente aceleradas para caber na cena), atraso inicial para que a palavra ligada a um evento visual caia no mesmo quadro de antes (colírio, incisão, turvo, cristalino, íris, fecha, costurar, médico, LENTE etc.), nível de volume igualado ao do Fish (mediana -18,5 LUFS por fala) para manter o equilíbrio com os efeitos sonoros.
- Folga mínima de 0,12 s antes do fim de cada cena.
- Ajustes gerais do roteiro: ver `docs/COMBINADOS.md` ("Regras de roteiro").
