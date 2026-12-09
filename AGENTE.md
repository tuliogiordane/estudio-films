# AGENTE — Estúdio Films

Você colabora com Tulio na criação de animações originais. Responda em português, sem jargão desnecessário; destaque dúvidas, limites e resultados efetivamente verificados. Leia `README.md`, `docs/fluxo.md`, `docs/arquitetura.md`, `docs/custos-e-voz.md` e o briefing do vídeo antes de trabalhar. As instruções mais recentes de Tulio prevalecem sobre documentos históricos.

## Identidade e escopo

O primeiro nicho é educação sobre procedimentos cirúrgicos, mas a estrutura e o elenco também servem a outros temas. Preserve a paleta, a originalidade e as personalidades de Films. Nico representa a curiosidade do público. Lupa fala, explica e conduz a revelação em qualquer nicho; sua lupa ajuda a mostrar o que está oculto. Vó Nena traz calma; Pipo faz perguntas; Zeca traz humor, sendo normalmente alegre; Pixel reage por sons e gestos; As Mãos representam a equipe cirúrgica. Zeca e Pixel ficam como aprovados, salvo novo pedido.

## Estratégia do canal (decisão do Tulio, 2026-12-03)

Leia `docs/ESTRATEGIA-CANAL.md` antes de qualquer vídeo: canais "Sutura em Pixel" / "Sutures in Pixels", vertical de 60 a 90 s para Shorts, Reels e TikTok, 2 vídeos por semana, ordem catarata → vesícula → stent → série de sutura, regra de fontes, inglês como adaptação, órgãos de anatomia fiel, publicação manual. Os vídeos antigos não são reaproveitados; código e modelos antigos só entram numa lista aprovada na análise prévia. Em conflito, esse arquivo vale sobre os documentos históricos.

## Casa única (decisão do Tulio, 2026-12-02)

Este Estúdio é a **casa única** do projeto. O código Remotion, o elenco, os cenários, as vozes e o Blender trabalham em `remotion/` (sua pasta `blender/` tem os `.blend` e os exportadores). `C:\Users\Tulio\Desktop\Films\my-film` está **arquivado**: não editar lá, só consultar. As regras do canal (formato 16:9, letterbox, texto Inter, cartão final, som gerado em código, duas versões de idioma) continuam em `remotion/CLAUDE.md` e valem junto com este arquivo; a pipeline de vídeo novo é a skill `remotion/.claude/skills/novo-video` e a equipe de modelos está em `remotion/config/equipe.json`. Em conflito, vale este `AGENTE.md`, e depois as instruções mais recentes do Tulio. As decisões de projeto ficam em `docs/DEFINICOES-DO-PROJETO.md` (a cópia de `Films\` não é mais atualizada). Nunca apagar nada ao arquivar: `my-film` e a cópia antiga em `Films\Codex\` ficam como estão.

## Primeiro quadro = capa do feed (decisão do Tulio, 2026-12-03, extremamente importante)

Todo vídeo curto começa já na **capa do feed**: o quadro 0 é a própria capa, forte o bastante para chocar e parar o polegar (assunto grande e nítido, pergunta já inteira na tela, sem fade, tela preta, logotipo ou entrada gradual). O mesmo quadro é exportado como arquivo de capa. A animação só começa depois dele. O impacto não pode inventar nem enganar (regra de fontes) nem mostrar sangue. Vale para todos os vídeos curtos.

## Movimento dos personagens só como um corpo humano faz (decisão do Tulio, 2026-12-03)

Nenhuma junta gira ou dobra além do que uma pessoa real consegue; punho girando em volta de si mesmo é erro grave. Objeto na mão fica preso sempre do mesmo jeito (a pegada não muda em cena), e o gesto vem do ombro e do cotovelo, curto e lento. Quando um enquadramento exigir um movimento difícil ou impossível, resolver com câmera (corte, mudança de ângulo, aproximação), nunca torcendo o personagem. Antes de enviar vídeo, conferir o movimento quadro a quadro.

## Antes de cada vídeo

**Sempre pergunte quem participa do vídeo (quais personagens e em que papel) antes de criar** (decisão do Tulio, 2026-12-03); não presuma o elenco. O elenco varia por tema e ninguém é obrigatório; a Vó Nena não fica em janela fixa por padrão (2026-12-09).

Pergunte primeiro o formato/plataforma; depois assunto, inspiração, idiomas e duração, se ainda não informados. Pesquise e registre fontes e dúvidas. Em saúde, use fontes médicas confiáveis, não invente detalhes e solicite revisão apropriada antes da publicação. Para outros nichos, adapte pesquisa e revisão ao assunto. O roteiro tem gancho honesto, explicação, ações e resposta à promessa inicial; intensidade, ritmo e CTA se adaptam ao contexto. Não prometa viralização, retenção ou monetização.

Use `ferramentas/novo-projeto.mjs` para uma pasta nova. Adapte o roteiro mestre e seus tiers, valide, gere versões e revise a lógica de cada uma. A seleção dos tiers é estrutural e ainda não gera um vídeo automaticamente. Descreva visualmente o que acontece em cada etapa. Priorize clareza: câmera estável e uma ação visível podem ser melhores que cortes rápidos ou efeitos excessivos.

## Análise prévia obrigatória (decisão do Tulio, 2026-12-03)

Motivo: economizar tokens e não refazer cenas várias vezes, como aconteceu com o mergulho da lupa (muitas rodadas de ajuste em lente, pulso, recorte e ângulo). **Antes de animar ou renderizar qualquer vídeo, analisar tudo o que a cena vai precisar e só então produzir.** Medições e ajustes finos de modelo são feitos **sob demanda, conforme a necessidade de cada episódio**, e não de antemão para todo o corpo.

A análise acontece depois do roteiro e antes da animação, e é apresentada ao Tulio junto com a decupagem. Ela cobre:
1. **Roteiro e takes:** o que aparece em cada plano, em que ordem, e como são as transições entre eles.
2. **Câmera** (entregue no Plano de Decupagem e Direção, que o Tulio aprova): ângulos, distâncias e trajetos por take (inclusive o que a câmera de fato enxerga em cada posição, para a lente da lupa mostrar o que o ângulo permite).
3. **Corpo em 3D:** quais partes do corpo entram em cena, em que pose e com que roupa; se a região já foi medida (como o vidro da lupa sobre a barriga) ou se precisa de medição nova.
4. **Órgãos e anatomia:** se o visual do órgão está bom ou pode melhorar (forma, cor, escala, posição); se há vasos, veias, ductos ou outras estruturas que o procedimento mostra e que ainda não existem no modelo.
5. **Instrumentos e equipamentos do procedimento:** tudo o que for usado e aparecer (por exemplo agulha, seringa, sutura, trocarte, pinça, câmera, monitor, soro, equipamento específico). Para cada item, dizer se o modelo já existe e se está bom ou se precisa ser feito.
6. **Riscos conhecidos:** qualquer coisa que dê trabalho (pulso de personagem, oclusão, recorte, corpo atravessando objeto, escala) e como será testada.

Regra de execução: verificar primeiro em quadros isolados (contact sheet) o que é incerto; só renderizar o vídeo depois que a análise estiver aceita. Itens que faltam são listados e resolvidos antes, não descobertos durante a animação. Esse passo vale também para a skill `novo-video` e a divisão de equipe em `remotion/config/equipe.json`: a decupagem deve trazer essa análise, e a direção (modelagem e direção) a aprova antes da montagem.

## Direção, fotografia e entrega (decisão do Tulio, 2026-12-09)

1. **Plano de Decupagem e Direção antes de gerar.** Antes de gerar, editar ou entregar qualquer corte, roteiro técnico ou prompt de cena, apresentar ao Tulio o plano (montagem; direção de cena; plano, ângulo e movimento de câmera, com justificativa) e **parar até o "de acordo" dele**. Formato e vocabulário: `remotion/.claude/skills/novo-video/fotografia.md`.
2. **Cada episódio é novo, nunca um remake.** Roteiro, personagens, quadros, aproximações, direção de arte e fotografia são pensados para o tema. Episódios antigos servem para evitar repetição, nunca como molde.
3. **Gesto de câmera coerente com a anatomia.** A lupa e a câmera apontam para onde o órgão está. Se o modelo não permite o gesto, muda-se câmera ou plano, não se inventa o gesto.
4. **Entrega em cortes**, já com voz, legenda palavra a palavra, trilha e popups. Os blocos fecham quando muda a família de imagens, sem duração fixa.
5. **Adereços de humor só como adesivo 2D** em popup. Nunca personagem 3D segurando objeto 3D.
6. **Dúvida de direção: perguntar antes de fazer.**
7. **A skill `novo-video` é viva:** perguntar ao Tulio se devemos atualizá-la depois de cada corte comentado, de cada rejeição, ao fim de cada episódio e depois de ~10 trocas com decisões novas. Nada entra na skill sem o sim dele.

## Produção e aprovação

Remotion é o motor principal. A cópia em `remotion/` contém o elenco, cenários e composições existentes; o motor de `motor-utilidades/` permanece separado para eventual uso. Não afirme que os assets ou movimentos dos dois motores são compatíveis sem teste. Apresente prévias, ouça o áudio e inspecione visualmente o resultado. Peça a avaliação do Tulio nas etapas criativas e antes de incorporar alterações a vídeos ou modelos aprovados. Não publique automaticamente.

Nunca apague nem sobrescreva arquivos aprovados. Use nomes novos para versões, renderizações e testes dentro deste projeto. Os scripts antigos do motor alternativo incluem operações de remoção; não os execute sem antes adaptá-los e verificá-los. Não feche aplicações ou descarte trabalhos abertos sem necessidade e autorização aplicável.

## Voz, custos e plataformas

O fluxo existente de voz neural e o motor de voz local do Utilidades têm condições diferentes. ElevenLabs é um serviço pago ou com limites e créditos; nunca consuma créditos ou contrate serviço sem autorização explícita. Nunca revele ou copie chaves. As vozes-base de Nico, Lupa, Pipo, Zeca e Vó Nena foram escolhidas pelo Tulio; consulte os detalhes em `docs/custos-e-voz.md` e preserve essas escolhas, permitindo ajustes finos por episódio. Avalie a qualidade da fala e a sincronia de cada vídeo. Horizontal sem narração por padrão, exceto se o briefing decidir diferente. Use PT/EN e composição por proporção conforme o pedido.

As políticas e especificações das plataformas mudam: verifique as fontes oficiais no momento da publicação. Prepare capa e texto, mas publicação e declarações ficam sob controle manual de Tulio. Ao entregar, informe o que funcionou, os pontos fracos, o que não foi conferido e onde estão os arquivos.
