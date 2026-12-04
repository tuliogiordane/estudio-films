# Estúdio Films — projeto adaptado

Base de produção para os personagens de Films, priorizando Remotion e preservando o motor de Utilidades para eventual uso futuro. Cirurgia é o primeiro nicho; o mesmo estúdio pode receber novos nichos sem trocar a identidade do elenco.

## Pastas

- `remotion/`: cópia de trabalho do projeto Films, com cenas, episódios, vozes de teste, modelos 3D e cenários disponíveis no momento da cópia. Não altera o projeto original.
- `motor-utilidades/`: cópia do motor, biblioteca de objetos, exemplos e ferramentas do projeto de origem. Mantida como referência e alternativa; não integrada automaticamente ao Remotion. As instruções originais estão em `AGENTE-original.txt` e podem conflitar com as regras deste projeto.
- `modelos/`: modelo de briefing e roteiro mestre em português.
- `projetos/`: um diretório por novo vídeo, incluindo fontes e saídas.
- `ferramentas/`: criação segura de projeto e validação do roteiro mestre.
- `docs/`: análise da origem, fluxo, arquitetura, custos e testes.
- `AGENTE.md`: instruções consolidadas, feitas após a estrutura.

## Começar um vídeo

1. Defina plataforma/formato, inspiração da animação, assunto e idiomas. A duração é decidida para cada trabalho.
2. Na pasta deste arquivo: `node ferramentas/novo-projeto.mjs nome-do-video`.
3. Complete `projetos/nome-do-video/briefing.md` e `roteiro.json`; registre as fontes. Passe pelas aprovações descritas em `docs/fluxo.md`.
4. Rode `node ferramentas/validar.mjs projetos/nome-do-video/roteiro.json`. Ele verifica estrutura e consistência, não verifica fatos nem garante qualidade ou publicação.
5. Para selecionar níveis e criar uma linha do tempo, use `node ferramentas/gerar-versao.mjs projetos/nome-do-video/roteiro.json 2 projetos/nome-do-video/versao-media.json`. O número é o tier máximo (1, 2 ou 3); o arquivo de destino deve ser novo. Confira as transições e a compreensão do resultado.
6. Para abrir ou renderizar as composições existentes, use `remotion/` conforme `docs/arquitetura.md`. Gere somente arquivos novos dentro da pasta do projeto adaptado e apresente prévias para avaliação.

As dependências do Remotion não acompanham esta cópia. `npm ci` dentro de `remotion/` exige acesso ao registro de pacotes e pode baixar arquivos. A alternativa Utilidades também precisa instalar suas dependências. Não há pagamento obrigatório pelo uso local dessas bibliotecas; serviços opcionais de voz podem cobrar, conforme `docs/custos-e-voz.md`.

Esta é uma base de trabalho, não um gerador automático completo: a seleção dos tiers produz uma linha do tempo em JSON, mas o Remotion ainda não transforma automaticamente esse roteiro em um vídeo. A integração de cada cena e a revisão humana continuam necessárias.
