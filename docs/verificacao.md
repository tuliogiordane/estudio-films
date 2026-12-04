# Verificação da cópia — 2026-12-02

- A cópia do Remotion passou em `npx tsc --noEmit` usando temporariamente as dependências já instaladas no projeto Films.
- A composição `Fala-Teste-PT` gerou um MP4 de 30 quadros, 30 fps e meia resolução. Um quadro foi aberto: o Nico, a legenda e o fundo apareceram. Não foi uma avaliação de movimento, áudio, sincronia ou qualidade de um episódio completo.
- O validador aceitou o modelo e avisou que continha textos de exemplo e plataforma por definir. O criador de projeto recusou criar um diretório com nome já existente.
- O gerador de versão selecionou os beats e produziu 210 quadros no teste; recusou sobrescrever o mesmo arquivo.
- A cópia de trabalho usa uma junção temporária `remotion/node_modules` para as dependências de Films. A entrega não inclui essa junção nem as dependências; será necessário instalá-las no destino antes do uso independente.
- A análise sintática dos arquivos do kit original não garante que seu motor, voz, preview e render funcionem. As dependências próprias de Utilidades não foram instaladas; o motor alternativo não foi integrado nem testado com os personagens de Films.
- Não foram testadas todas as composições, todos os assets, nem uma produção completa multilíngue ou multiplataforma. As métricas declaradas pelo criador não foram verificadas em painéis.
