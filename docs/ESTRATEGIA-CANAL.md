# Estratégia do canal — Sutura em Pixel / Sutures in Pixels

Decidido com o Tulio em 2026-12-03 (rodadas de perguntas e respostas). Em conflito com documentos antigos, vale este arquivo, depois `AGENTE.md`.

## Estratégia
- **Objetivo dos primeiros 6 meses:** construir audiência e marca. Sem vender nem recomendar nada nesse período; depois, só patrocínio de educação ou tecnologia (nada de clínica, remédio, suplemento ou plano de saúde).
- **Canais:** "Sutura em Pixel" (português) e "Sutures in Pixels" (inglês), separados por idioma. As contas e os nomes são do Tulio (já criados). Registro de marca (INPI) e administração das contas ficam com ele.
- **Formato:** vertical de 60 a 90 s, a mesma animação em YouTube Shorts, Instagram Reels e TikTok (acima de 1 min no TikTok). Uma única versão por vídeo: voz neural + legenda na tela + a mesma trilha. Vídeo longo (8 a 12 min) só depois de ~8 a 10 verticais e se um tema mostrar público.
- **Ritmo:** 2 vídeos por semana, nos mesmos dias; só 1 na primeira semana.
- **Idioma de partida:** português do Brasil. O inglês começa depois dos 3 primeiros episódios em português.
- **Ordem dos vídeos:** (1) catarata, (2) vesícula, (3) stent; depois uma série curta e recorrente de técnicas de sutura (ponto simples separado, contínua, intradérmica; é a marca do canal e exige agulha, fio e pinça novos); depois a fila de `remotion/config/niches.json` (cesárea, pedra no rim, apendicite…), decidida pelos números.
- **Medição:** uma folha de uma página por vídeo, preenchida 7 dias depois de publicar (onde o público sai, quantos veem até o fim, qual gancho/título/capa funcionou). Os números saem do painel de cada plataforma. Não mudar formato nem estilo antes de 6 vídeos publicados (~3 semanas); mudar uma coisa por vez (gancho, título ou assunto).

## Produção
- **Do zero, com a estrutura de hoje:** os vídeos antigos (01 a 04 e variantes) não são reaproveitados nem publicados; ficam arquivados e intocados. Código e modelos antigos só entram se estiverem numa lista aprovada pelo Tulio na análise prévia, atualizados ao padrão atual (`nico_v4`, `lupa_v3`, cenário da sala, etc.).
- **Takes reaproveitáveis:** cada plano é uma composição própria, com nome fixo, sem texto, voz nem legenda, com câmera definida por proporção (vertical e 16:9). O vídeo do take só é renderizado quando for usado.
- **Análise prévia obrigatória** (`AGENTE.md`): antes de animar, analisar roteiro, takes, câmera, corpo 3D, órgãos, instrumentos e riscos. A catarata é a primeira.
- **Assinatura do canal:** o mergulho da lupa (`src/brand/MergulhoLupa.tsx`) em todos os vídeos; o que a lupa revela e como a câmera chega mudam a cada episódio (anti-template). Estrutura de 60 a 75 s: pergunta nos 3 primeiros segundos, mergulho, explicação, resposta, final curto. Para cada vídeo, 3 opções de pergunta/título; o Tulio escolhe e a escolha entra na folha semanal.
- **Órgãos e anatomia:** desenho de anatomia fiel (forma, proporção, cor e textura reais), no acabamento limpo do canal (fundo azul-petróleo, luz suave, paleta própria). Para cada órgão ou estrutura, o Claude julga antes, pela complexidade, se precisa de referências do Tulio. Se conseguir fazer sozinho, faz e mostra em quadros isolados para aprovação antes de usar no vídeo. Se precisar, lista exatamente o que falta (ângulos e cortes, posição entre órgãos vizinhos, cor e textura, versão "com problema"), e o Tulio traz as imagens; elas ficam em `referencias/<episódio>/<órgão>/` com a fonte anotada. O modelo é construído a partir delas, sem copiar nem decalcar.
- **Equipe de modelos:** pesquisa e roteiro pelo Haiku, auditoria de fatos pelo Opus (portão de fatos), e o resto na sessão principal, que já tem o contexto. O Tulio instrui e analisa; o Claude executa o que for pedido e pergunta antes de decidir conteúdo médico ou editorial.

## Conteúdo e saúde
- **Regra de fontes (atualizada pelo Tulio em 2026-12-03):** o objetivo é **não inventar nem passar desinformação** (nem procedimento que nunca existiu). Não é uma burocracia de datas. Cada fato deve poder ser conferido em fontes médicas sérias (sociedade médica, universidade, hospital universitário ou centro médico acadêmico, manual ou referência médica reconhecida, revisão sistemática), com link e data de consulta em `sources/<episódio>.md`. Para procedimentos consolidados há décadas, como a catarata, **fonte antiga não desqualifica**: vale quando concorda com fontes atuais. Preferir 2 fontes que concordem; se só houver 1, usar com linguagem cuidadosa. Números precisos (mm, %, anos) só com a fonte ao lado. Fato que o Claude não consegue confirmar é marcado `NÃO CONFIRMADO` e não é usado (nunca preencher de memória). Revisão de profissional de saúde só entra quando a documentação não bastar. As regras antigas de "2 fontes independentes" e "últimos 5 anos" ficam como preferência, não como barreira.
- **Travas fixas:** sem diagnóstico, dose ou promessa de resultado; aviso "não substitui consulta" em todo vídeo.
- **Termos populares de séries médicas:** podem entrar quando o leigo entende, como referência e homenagem, com quatro travas: (1) termo real, usado por profissionais, entra como técnico, com fonte; (2) invenção de série entra rotulada como "apelido popular", nunca como termo médico; (3) sem nome de série, personagem, logotipo, trecho ou frase de efeito identificável, e a homenagem fica numa linha da descrição, só quando a origem estiver conferida; (4) toda informação médica continua na regra de fontes.

## Inglês
Adaptação, não tradução. Cada episódio tem um roteiro em inglês escrito à parte, com glossário de termos técnicos consagrados da cirurgia (por exemplo Simple Interrupted Suture, Running Subcuticular Stitch, Laparoscopic Appendectomy; cada termo conferido em fonte) e ganchos diretos nos 3 primeiros segundos (por exemplo "How surgeons close a deep wound", "How a [procedure] actually works"). A animação é a mesma, mas voz e tempo mudam; cada batida precisa de folga para o inglês durar um pouco diferente.

## Publicação
- Publicação **sempre manual**. Antes de postar, o Tulio recebe o arquivo, a capa, a legenda e uma lista de conferência de uma página (fatos e fontes, voz, legenda, aviso de saúde, resposta de IA) em `episodes/<NN>/07-postagem.md`; assiste no celular, com som, e diz "pode postar" ou pede correções.
- **Uso de IA:** responder sempre a verdade na pergunta de cada plataforma, e na legenda a frase "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos". O Tulio responde na hora de postar; o Claude relê a política oficial de cada plataforma no dia.
- **Final do vídeo:** 2 a 3 s com o nome do canal e o @, mais uma chamada única: "comente uma palavra". O cartão com a palavra do procedimento digitada fica para os vídeos longos.

## Convenções de trabalho
- **Elenco sempre perguntado antes (decisão do Tulio, 2026-12-03):** antes de criar qualquer vídeo, o Claude pergunta quem participa (quais personagens e em que papel). Não presumir o elenco do episódio anterior nem do roteiro rascunhado. Esta pergunta não vale como "sim" por silêncio.
- O que o Tulio não comenta vale como "sim". Qualquer coisa que gaste dinheiro ou seja difícil de desfazer, o Claude confirma antes.
- Nunca apagar nem sobrescrever o que foi aprovado; renders e testes com nomes novos.
- **Pedido de referências (sempre assim, decisão do Tulio em 2026-12-03):** o Claude entrega os termos de busca **em inglês, entre aspas, já traduzidos e comentados em português**, por item, com a ordem de prioridade; o Tulio traz as imagens e o Claude as guarda com a fonte. Exemplo em `remotion/episodes/05-catarata/05-pedido-referencias.md`.
- As especificações de plataforma de `remotion/config/platforms.json` foram conferidas em 2026-11-23; conferir de novo no painel antes de apostar em qualquer regra de monetização.

## Ainda por fazer (depois da análise prévia da catarata)
- Modelo da folha semanal (uma página por vídeo).
- Pesquisa e roteiro da catarata (Haiku, com auditoria de fatos do Opus).
- Escolha do @ e da bio nas três plataformas (com o Tulio).

## Vozes (escolha do Tulio em 2026-12-03, em teste)

- Lupa: Fish Audio, "Voz Feminina Calma Oração" (id `6fbaf5cf18744f4aa1fbcdf94fdbc609`).
- Nico: Fish Audio, "Narrador Sereno e Calmo" (id `66db91de0a7a422aae296bd3636c4476`).
- Vó Nena: Fish Audio, "Avó Gentil" (id `4bc30a871d954b4d98877bab4059216c`). Escolhida pelo som; **sem selo "licensed"** (enviada por usuário): resolver antes de publicar (autorização do autor ou voz original parecida via Voice Design, pago, só com autorização).
- Os testes usam o modelo gratuito (`s3-pro-free`): servem para ouvir, **não para publicar**. Antes da locução final, confirmar o direito de uso comercial e pedir autorização para qualquer custo. Vozes enviadas por usuários sem o selo "licensed" podem imitar pessoas reais: não publicar com elas.
- Pesquisa de uso comercial (2026-12-03): **não confirmado**; ver `docs/FISH-AUDIO-USO-COMERCIAL.md`.
- Decisão do Tulio (2026-12-03): **pode usar as três vozes**; eventuais questões de uso comercial serão resolvidas depois. Ciente de que não está confirmado. Qualquer geração paga continua exigindo autorização.

## Primeiro quadro = capa do feed (regra do Tulio, 2026-12-03, extremamente importante)

Todo vídeo curto começa já na **capa do feed**: o quadro 0 é a própria capa, forte o bastante para chocar e parar o polegar (assunto grande e nítido, pergunta já inteira na tela, sem fade, tela preta, logotipo ou entrada gradual). O mesmo quadro é exportado como arquivo de capa. A animação só começa depois dele. O impacto não pode inventar nem enganar (regra de fontes) nem mostrar sangue.
