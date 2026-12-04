# Inspeção inicial — Utilidades e Films

Data: 2026-12-02. Origem inspecionada: `C:\Users\Tulio\Desktop\Utilidades`. Projeto de destino existente: `C:\Users\Tulio\Desktop\Films\my-film`.

## Escopo e evidência

Esta análise considera os arquivos e o código existentes, não métricas de plataformas. O relato de que o projeto de origem foi testado e aprovado para retenção, monetização e viralização foi fornecido pelo Tulio; os dados de desempenho não foram apresentados e não foram auditados. Nenhuma técnica garante esses resultados em outro canal ou vídeo.

O kit de origem tem motor 3D próprio, player, biblioteca de personagens, animações e cenários em Three.js, catálogo, exemplos, roteirização, validação, voz e renderização por navegador e FFmpeg. O Films tem outro fluxo: Remotion, elenco próprio em GLB, cenas e episódios já existentes. As estruturas não são automaticamente intercambiáveis.

## O que vale estudar para adaptação

- Roteiro por causa e consequência, gancho com resposta e etapas visíveis na tela. Usar como orientação editorial, sem forçar reviravolta, quantidade de cortes ou interação quando prejudicarem a precisão.
- Plano de animação que relaciona cada frase ou ideia a uma ação, transformação e enquadramento. Em cirurgia, priorizar a clareza do gesto, sem inventar etapas.
- Catálogo consultável de cenários e objetos, formas genéricas, tubos, materiais e mecanismos como fluxo e transformação. Os assets são gerados em Three.js e exigem adaptação e teste de compatibilidade visual, técnica e temporal com o motor escolhido.
- Storyboard estruturado com tempos, câmera, personagens, objetos, ações, texto e som; validação de continuidade, arquivos ausentes, tempos e sobreposições. O esquema do kit não é igual ao dos episódios de Films.
- Narração com tempos por palavra e frase para orientar legendas e movimentos. Films já possui um caminho de voz e tempos; Kokoro/Whisper e ElevenLabs são alternativas, não uma troca automática.
- Prévia, quadros de inspeção, capa e material de postagem; avaliação humana de legibilidade, continuidade, movimentos e áudio.
- Biblioteca de ações e testes de pés, clipes e cenário: úteis como referência, mas os esqueletos dos personagens são diferentes e os movimentos não devem ser presumidos compatíveis.

## Conflitos e riscos a resolver no projeto adaptado

1. O kit original impõe vertical, cenário colorido, personagem em mais da metade das cenas e duas categorias de animação por cena. Films também tem horizontal e cenas médicas que podem exigir plano estável e visual clínico. Transformar essas imposições em recomendações por formato e tema.
2. O elenco e a identidade de Films prevalecem. Lupa fala e explica; Zeca e Pixel permanecem como aprovados. Não substituir os personagens por presets de construção.
3. A política de Films preserva modelos e vídeos aprovados, exige participação e aprovação do Tulio e não permite apagar arquivos. `tools/render.mjs`, `tools/empacotar.mjs` e o instalador de voz da origem contêm operações de remoção; não executar nem copiar seus fluxos destrutivos sem adaptação.
4. O motor original e o Remotion têm relógios e contratos diferentes. Animações devem ser determinísticas por quadro no Remotion; é necessário testar um adaptador em vez de presumir compatibilidade.
5. Os arquivos de perfis e política das plataformas podem envelhecer. Verificar fontes oficiais antes de cada decisão de publicação ou monetização; não tratar números antigos como regra vigente.
6. Para saúde, registrar fontes e revisão apropriada antes da publicação. Outros nichos também precisam de pesquisa e tratamento proporcional ao assunto.

## Verificações realizadas

- Inventário dos arquivos e leitura de instruções, documentação, partes dos motores, validadores, configuração, catálogo, exemplos e registros do projeto Films.
- Verificação sintática de 38 arquivos JavaScript: sem erros. Verificação de 13 arquivos JSON: válidos. Isso não testa comportamento ou qualidade visual.
- FFmpeg e FFprobe foram encontrados no computador.
- Em teste anterior, o Remotion de Films listou as composições e gerou um trecho de 30 quadros do Nico em resolução reduzida.
- Não foram encontradas dependências instaladas dentro de `Utilidades/node_modules`; o teste completo do kit original ainda não foi executado. Não houve instalação nem download.

## Pendente

- Escolha do destino final e da estratégia de integração entre motores.
- Verificar comportamento do kit em execução, compatibilidade dos assets com a solução escolhida e fluxo completo de criação, voz e renderização.
- Inspecionar visualmente exemplos e resultados adaptados; ouvir as vozes; conferir acessibilidade, tempos de render e saídas por plataforma.
- Criar o `AGENTE.md` da adaptação apenas depois que a estrutura e os testes estiverem definidos, conforme pedido do Tulio.
