# Identidade do canal e padrões de vídeo

Vale para **todos os nichos** (cirurgia, corpo humano, como funciona, etc.). Elenco e paleta em [cast.json](cast.json). Nichos em [../config/niches.json](../config/niches.json). Plataformas em [../config/platforms.json](../config/platforms.json).

## O que é fixo (a marca)
- **Mundo visual:** 3D estilizado (elenco modelado no Blender, `blender/README.md`; cenário em blocos), fundo azul-petróleo `#0b4a50`, luz branca suave, acento menta `#5fe3b5`, destaques amarelos `#ffd84a`. Fonte Inter.
- **Elenco:** o **Nico** (você, o espectador), a **Lupa** (head doctor, especialista em tudo, **fala** e explica cada etapa em detalhe, ver abaixo), As Mãos (equipe, só luvas e instrumentos) e a crew: Pipo (caçula), Vó Nena (vovó), Zeca (amigo cômico) e Pixel (cachorro). Os mesmos rostos em todos os nichos. Desde 2026-11-24 o elenco é o 3D do Blender (`Cast3D`); o de blocos (`Crew.tsx`) vale só para episódios antigos.
- **Peças recorrentes:** uma palavra por vez na tela, callout amarelo inclinado para o termo técnico, medidor HUD (ex.: VISÃO %), efeito de rewind para voltar no tempo, reação em close do Nico, corte a cada ~4 s, whoosh em cada corte, pop em cada callout, trilha leve sintetizada, cartão de título final.
- **Sons:** sintetizados por `npm run sfx`, sem biblioteca externa.

## A Lupa (guia)
Assinatura: tufo menta, óculos grandes menta, cachecol menta e lupa quadrada gigante. Três trajes (jaleco, capacete, moletom) para os nichos; o resto nunca muda. Papel (decisão do Tulio, 2026-12-02): é a **head doctor**, especialista em tudo, e **fala**: explica cada etapa dos procedimentos de forma extremamente detalhada. Na hora da revelação levanta a lupa, e a lente vira a transição para o corte anatômico/zoom. Ficha visual: `Films\Marca\elenco-ficha.png`.

## Princípio do elenco (decisão do Tulio, 2026-11-23)
O personagem principal e a crew (amigos e família) existem para dar **identidade pessoal e visual** reaproveitável em muitos nichos: infantil engraçado/non-sense, religioso, curiosidades, saúde e outros. Cada um tem um papel fixo (arquétipo, silhueta, cor, adereço, bordão); o nicho muda só cenário, traje e assunto. Detalhes e regras em [cast.json](cast.json). Quem opera: `/novo-video` recebe formato + nicho + assunto e escolhe do elenco quem atua.

## O que TEM de mudar em cada vídeo (proteção contra "conteúdo de template")
O YouTube (clarificação de julho de 2026) não monetiza canais com muito conteúdo "repetitivo, genérico ou baseado em template, com pouca variação". Identidade fixa não é o problema; o vídeo ser o mesmo com palavras trocadas é. Por isso, cada episódio precisa de:
1. **Um mecanismo de revelação próprio** (o corte anatômico, a cena e a animação mudam com o assunto; nada de reaproveitar o mesmo plano).
2. **Uma pergunta e uma resposta específicas**, com fatos verificados e fontes.
3. **Pelo menos uma cena nova** que não existia no episódio anterior.
4. **Roteiro escrito para aquele tema.** Nunca gerar roteiro em série trocando só o termo.
Regra prática: se ao colocar dois episódios lado a lado só mudam os nomes, não publique.

## Padrões de retenção e crescimento (o que usar)
Fonte principal: vídeo de referência ([aprendizados-video-referencia.md](../episodes/aprendizados-video-referencia.md)) e as plataformas. São hipóteses a testar com dados do canal, não garantias.
- **Gancho em 1-3 s** na segunda pessoa, com a pergunta na tela junto da imagem que a provoca.
- **Primeiro quadro = capa:** rosto em reação + frase do gancho.
- **Cadeia problema → solução → "mas…"**: cada resposta abre a próxima pergunta.
- **Nada de CTA no meio**; pedido de comentário de uma palavra e de envio só nos dois últimos beats.
- **Título de até 50 caracteres no Shorts**, com uma palavra em maiúscula, primeiras palavras carregam o sentido.
- **Capa igual em formato:** mesmo fundo, duas linhas de texto, o Bloco em choque.
- **Mesmo horário todos os dias** e vídeo curto ligado ao vídeo longo.
- **Revisão em 48 h:** retenção inicial (meta 75%), duração média e o segundo exato em que a curva cai; corrigir o beat que perdeu gente.

## Regras de saúde e política (obrigatórias)
- Nunca usar rosto, voz ou nome de pessoa real simulada por IA. Só os personagens de bloco.
- Fatos conferidos em fontes de universidades ou sociedades médicas, listadas em `sources/<episodio>.md`.
- Sem sangue explícito nem cena perturbadora.
- Ao enviar, responder a pergunta "Uso de IA" do Studio **manualmente**, depois de reler a regra do dia.
