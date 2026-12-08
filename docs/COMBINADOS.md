# Combinados do projeto (registro de 2026-12-04)

Resumo do que foi decidido nas conversas, para retomar sem perder nada. Detalhes em `../AGENTE.md`, `ESTRATEGIA-CANAL.md` e `../remotion/episodes/05-catarata/`.

## Como trabalhar com o Tulio
- Responder em português, linguagem simples; ele acompanha muitas vezes pelo celular (vídeos até 30 MB).
- Perguntar formato/plataforma e quem participa antes de cada vídeo.
- Análise prévia por escrito antes de animar. Julgar antes se precisa de referências do Tulio.
- Não inventar fatos; conteúdo médico só com fonte.
- Aprovação trecho a trecho. Aprovados nunca são apagados nem sobrescritos (usar nome ou versão nova).
- Nenhum gasto de crédito ou contratação sem autorização explícita. Chaves nunca são copiadas nem escritas em arquivos.
- Publicação é manual, feita pelo Tulio.

## Regras de roteiro
- Evitar redundância: não repetir a mesma palavra, o mesmo conectivo ou a mesma ressalva em falas seguidas (exemplo: três "geralmente" seguidos no ep. 05, trocados em 2026-12-08). Antes de fechar um roteiro, ler as falas em sequência e procurar repetições de palavra, de ressalva e de estrutura de frase.
- Quando uma fala só repete a ressalva da fala anterior (ex.: piada que ecoa o "geralmente" da Lupa), tirar a repetição.
- Nada de promessa médica sem ressalva; a ressalva fica em uma única fala, a que carrega a informação.

## Regras de animação
- Movimento só humano: nenhuma junta gira além do real; resolver com jogo de câmera. Instrumento se move no próprio eixo ou apoiado na incisão.
- Um único pulso de luz por vídeo.
- Primeiro quadro igual à capa do feed.
- Área segura (1080x1920): nada essencial abaixo de y=1380 nem à direita de x=940 entre y=1000 e 1380; legendas no topo y=1240.
- Correções pedidas devem ficar claramente visíveis.

## Canal
- "Sutura em Pixel" (PT) e "Sutures in Pixels" (EN). Vídeos de 60 a 90 s; inglês depois de 3 episódios em português.
- Revisão médica só se a documentação for insuficiente.

## Episódio 05 (catarata)
- Elenco: Lupa apresenta, Vó Nena é a paciente, Nico faz duas piadas curtas.
- Montagem aprovada: composição `Catarata05-PT` (2505 quadros), arquivo `remotion/out/entrega/ep05-pt/catarata-pt-v2-VOZ-DE-TESTE.mp4`, com a Lupa em quadro pequeno nos trechos só de procedimento.
- Chamada final: "Se quiser entender melhor, comente com a palavra LENTE."
- Título escolhido: "Trocam a lente do olho com você ACORDADO?" (textos em `07-postagem.md`).

## O que falta para publicar
1. Locução final: as vozes atuais são de teste e não podem ser publicadas. Ver `LOCUCAO-FINAL-OPCOES.md`. Google descartado (pré-pagamento de R$ 170). Escolhida em 2026-12-08: ElevenLabs Starter; falta meio de pagamento (sem cartão).
2. Definir o @ do canal (cartão final).
3. Depois da voz: regerar vídeo e legenda em versão nova.
4. No dia de postar: reler a política de aviso de uso de IA das plataformas.

## O que não está neste repositório
- `node_modules` (recriar com `npm ci` dentro de `remotion/`).
- Rascunhos e vídeos de validação de `remotion/out/` (só a pasta de entrega do episódio 05 foi incluída).
- Imagens de prévia do Blender e arquivos `.blend1`.
- Arquivos `.env` e chaves.
