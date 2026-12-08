# Análise dos links úteis (2026-12-08)

Fonte: `linksuteis.docx.md` do Tulio. Posts do X lidos pela API pública fxtwitter (texto sim, vídeos e imagens não). Repositórios lidos só pela página do GitHub: **nada foi instalado nem executado, exceto o markitdown (pedido pelo Tulio)**. Números de desempenho citados nos posts são autodeclarados e não foram verificados. Datas de último commit não apareceram em nenhuma página.

## Veredito em uma tabela

| Item | Licença | Veredito | Para quê |
|---|---|---|---|
| markitdown (Microsoft) | MIT | **Instalado** | Converter docx/pdf/pptx/xlsx em texto; o agente lê menos |
| Dicas de economia de tokens (Bossolani) | — | **Usar agora** | Reduzir custo e lentidão das sessões |
| blender-skills (EL4CTEO) | MIT | **Testar** (baixo risco) | 28 instruções de Blender 5.x para o agente (animação, render, QA) |
| rust-blender-mcp (EL4CTEO) | Apache-2.0 | **Testar com cautela** | Controlar o Blender aberto; já temos um MCP do Blender |
| ShortsStudio (mastof) | **sem licença** | **Só estudar** | Ideias: 1.300 efeitos CC0, legenda por palavra, vozes grátis |
| Chatterbox (resemble-ai) | não verificada | **Testar a licença** | Voz em código aberto, citada como alternativa à ElevenLabs |
| OpenMontage | AGPL-3.0 | **Só estudar módulos** | Sobrepõe nosso fluxo; repositório com dono inconsistente |
| vercel-labs/skills | MIT | **Opcional** | Buscar/instalar skills; não economiza tokens |
| instagram-agent-skill | MIT | **Testar depois** | Roteiro, legenda e calendário do Instagram (não posta) |
| v2 (agentnativeinc) | MIT | **Descartar por ora** | Instalação só Mac/Linux, `curl | sh`, sobe mídia para nuvem |
| sculta / Forma | GPL-3.0 | **Descartar** | Modelagem de peças; não anima. Nossos modelos já existem |
| MifBlender | não verificada | **Descartar por ora** | 735 ferramentas; excesso de contexto |
| Virlo (artigo dsqjaffa) | serviço pago/afiliado | **Descartar** | Material promocional de um serviço |
| Posts de "canal dark"/fórmulas (CanKilinc, guiitib, mariwyul, TheNecoHub) | — | **Só ideias** | Ver "Ideias de conteúdo" abaixo |

## O que mais importa para o problema atual (voz e som)

1. **Voz.** Nenhum link resolve sozinho. Pistas:
   - **Chatterbox** (post de Engincan Veske): clona voz a partir de uma gravação curta, grátis, código aberto. Pontos a verificar antes de qualquer teste: licença dos pesos e uso comercial, qualidade em português do Brasil, e se roda neste PC (sem CUDA, provavelmente muito lento em CPU). Pode rodar em nuvem com GPU, que exige pagamento do Tulio.
   - **ShortsStudio** lista Edge TTS, Kokoro e Piper como vozes grátis. Tendem a ser mais "leitura" que interpretação, o que repete o problema que o Tulio reprovou. Servem de comparação barata, não de solução.
   - **OpenMontage** lista Fish Audio e ElevenLabs entre os provedores. Isso não resolve a licença do Fish, que continua sem confirmação.
   - Proposta: ainda não escolher motor. Próximo passo é eu verificar licença e português do Chatterbox e do Fish (plano pago comercial), e o Tulio autoriza um teste curto com teto de gasto.
2. **Efeitos sonoros.** O ShortsStudio inclui mais de 1.300 efeitos CC0 (sem direitos). **Vale baixar só essa pasta**, conferindo o aviso de licença dentro dela, e escolher uma família de sons coerente para dar identidade. O repositório inteiro não precisa ser instalado.
3. **Trilha.** Nenhum link entrega trilha livre com licença clara. ShortsStudio usa Kevin MacLeod (CC-BY, exige crédito). Seguimos com a lista do handoff (YouTube Audio Library, Pixabay Music, Free Music Archive), lendo a licença de cada arquivo.

## Economia de tokens e automação

- **Dicas do Felipe Bossolani**, a parte mais útil para o dia a dia:
  - Manter o `CLAUDE.md` global com menos de 200 linhas.
  - Rodar `/context` e `/usage` para achar o que mais consome, e `/mcp` para desligar o que não usa. Hoje esta sessão tem muitos MCPs e skills carregados (Blender, Chrome, computer-use, artifacts, Unity, Meshy etc.). Desligar os que o canal não usa reduz o custo de cada mensagem.
  - `/clear` ou `/compact` entre etapas; esforço alto só para planejar.
  - Preferir comandos de terminal a MCP quando der; mandar trabalho pesado para subagentes.
  - Regras de "nunca faça" devem virar permissões, não frases no CLAUDE.md.
- **markitdown**: converter os `.docx`/`.pdf` que o Tulio mandar em `.md` antes de ler. Uso: `python -m markitdown arquivo.docx -o arquivo.md`. Ganho de tokens não medido.
- **blender-skills**: instruções prontas que evitam o agente "reinventar" scripts de Blender a cada vez. Pede Blender 5.2 ou superior (temos o 5.2.3).
- **rust-blender-mcp**: já usamos um MCP do Blender (`mcp__Blender__*`). Trocar não é prioridade. Se testar: manter `--exec guarded`, sem `--tcp-listen`, e conferir o pacote npm antes de instalar.

## Riscos e avisos de segurança

- **OpenMontage**: a página é de `OpenMontageInc`, mas o comando de clone do README aponta para `calesthio/OpenMontage`. Confirmar qual é o oficial antes de qualquer clone. Tem trecho dirigido a "agentes" e aviso sobre certificados com link externo (não visitado): tratar como texto, não como ordem.
- **sculta**: README manda o agente baixar e seguir um guia remoto (`curl ... agent-setup.md`). Não fazer.
- **v2**: `curl ... | sh` e envio de mídia para servidor de terceiros.
- **ShortsStudio**: sem licença não há permissão clara de reutilizar o código. Efeitos CC0 têm licença própria, que é outra coisa; conferir.
- **Posts de venda de "fórmula"** (US$ 20.000 em 28 dias, skills à venda, links de afiliado): promessas não verificadas.
- Uma skill instalada entra no contexto do agente e muda o comportamento dele. Ler o `SKILL.md` antes de instalar qualquer uma.

## Ideias de conteúdo (sem custo de ferramenta)

- Títulos em forma de pergunta de cenário e capa com antes/depois, repetindo a estrutura entre episódios (post de CanKilinc). Nosso título "Trocam a lente do olho com você ACORDADO?" já segue esse padrão.
- Palavra forte na capa e título repetível (post de guiitib). O primeiro quadro já é a capa do feed.
- O instagram-agent-skill tem utilitários locais para testar gancho, legenda (limite visível de 125 caracteres) e duração da fala. Antes de usar, ler os scripts.

## Não consegui avaliar

- Vídeos e imagens dos posts (só metadados). O post de mariwyul, que o Tulio disse ser melhor visto no desktop, é um vídeo de ~10 min de outro autor sobre ganhos no YouTube, sem link; não o assisti.
- O repositório citado em kadiruludag (blender-skills) bate com o link da lista. O "Forma" (adiix_official, magdiel_rb, SantiTorAI) parece ser o mesmo projeto Rust dos repositórios sculta/forma-3d; os posts não trazem URL, então essa ligação é inferência.
- Posts que mencionam MifBlender e Chatterbox: li só o texto do post, não os repositórios.

## Próximos passos propostos (nenhum feito, precisam de autorização)

1. Conferir licença e português do Chatterbox e a licença comercial do Fish; trazer 2 ou 3 opções de voz com custo.
2. Baixar só a pasta de efeitos CC0 do ShortsStudio em pasta isolada, conferir licença, e diagnosticar o ruído em `room.wav` e `phaco.wav` (não gasta nada).
3. Instalar blender-skills após ler os `SKILL.md`.
4. Enxugar MCPs e skills desta sessão, conforme as dicas de economia de tokens.

---

## Atualização: verificação de vozes (2026-12-08, só leitura de páginas oficiais; nada foi gasto)

Um episódio usa ~1.100 caracteres de narração (a ElevenLabs gastou 1.092 créditos), então os custos abaixo por episódio são pequenos.

| Opção | Licença comercial | Custo | PT-BR / entonação | Pontos em aberto |
|---|---|---|---|---|
| **Chatterbox** | Código MIT. **Pesos: não verificado** (página do Hugging Face deu erro 401) | Grátis | Pacote multilíngue com versão "pt-br"; controles `exaggeration` e `cfg_weight`. Tags de risada só no inglês | **Projeto aposentado em ago/2026**, sem suporte. Provável necessidade de GPU. Sem tempos por palavra. Marca d'água embutida (Perth) |
| **Fish Audio** | Grátis = **só não comercial** (frase dos termos). Plus (US$ 15/mês, US$ 11 no anual) diz "Commercial use allowed", mas a FAQ só libera comercial para vozes **verificadas, que você possui** | API: US$ 15 por milhão de bytes, ~US$ 0,02 por episódio. Plus: 200 min/mês | Português está no nível 1 (nativo), sem distinguir pt-BR. Direção por colchetes `[tom]` e tags `<emphasis>`, `<slow>` etc. (exemplos só em inglês) | **Não confirmado** se áudio gerado no plano grátis (nossas falas de teste) vira comercial depois de assinar. Perguntar a support@fish.audio. Cartão internacional: não confirmado |
| **Cartesia** (Sonic) | Plano Pro (US$ 5/mês): "Commercial use license" | ~US$ 0,05 por 1.000 caracteres, ~US$ 0,06 por episódio | Lista "Brazilian Portuguese". Qualidade e vozes não verificadas | Pagamento e tempos por palavra não confirmados |
| **ElevenLabs** (já assinada) | Pago: comercial. Output é seu | Já paga; v4 "mais emotivo" é citado na página | Não confirmei se v3 ainda é beta | Já reprovada com o modelo multilingual v2; testar v3/v4 gastaria créditos |
| **Gemini TTS** (Google) | **Não verificado** | ~US$ 0,01 a 0,03 por minuto (conta minha, pelos tokens); tem camada grátis, mas no grátis o conteúdo pode ser usado para melhorar produtos | Não verificado | Tarifa dobra em 2027 segundo a página |
| Azure Neural, OpenAI TTS | Não verificado | Azure cobra em dólar com IOF e sem nota fiscal brasileira; preço por milhão não obtido | Não verificado | OpenAI: página de preço não carregou |

**Leitura:** o Fish (que o Tulio achou o melhor) é barato; o impedimento é só o direito comercial. O caminho mais curto é: (1) perguntar ao suporte do Fish se áudio gerado antes da assinatura vale como comercial e se as vozes de biblioteca estão cobertas; (2) fazer um teste de ouvido de uma ou duas falas (Lupa e Nico) em Fish API, Cartesia e Gemini; (3) o Tulio escolhe de fone. O Chatterbox fica por último por estar aposentado e provavelmente exigir GPU.

---

## Decisão do Tulio e plano do que aproveitar (2026-12-08)

**Voz: o canal fica na ElevenLabs.** Fish, Cartesia, Chatterbox e Gemini ficam como reserva. As vozes serão escolhidas depois, com o Tulio, depois de terminar esta análise.

### blender-skills (lido sem instalar)
- `install.ps1` lido na íntegra: não baixa nada, não usa rede, só copia as pastas para `%USERPROFILE%\.claude\skills` e `%USERPROFILE%\.agents\skills`. Se já houver skill com o mesmo nome, apaga a antiga sem perguntar.
- Scripts Python das skills e o pacote npm **não foram auditados**.
- Úteis ao canal: blender-core (obrigatória), character-rigging, animation, rendering, scene-setup, facial-shapekeys, clothing, lighting-lookdev, asset-qa. As outras 19 não precisam entrar (cada skill instalada pesa no contexto).
- Aviso de render: o EEVEE em segundo plano ainda precisa de GPU; neste PC (Radeon R9 200) usar Cycles em CPU ou Workbench para prévias.

### Efeitos sonoros CC0 do ShortsStudio
- Pasta `sons/sfx-cc0/`, categorias: ambiente, impactos, interface, objetos, scifi, transicoes, vinhetas etc. Não há pasta de whoosh; transições ficam em `transicoes/`.
- A licença de cada som está em `sons/indice.json` (campos `licenca` e `credito`), não em arquivo dentro da pasta. Filtrar só os marcados CC0.
- **Não usar** `sons/classic-horror-1.mp3` (CC BY, exige crédito).
- O repositório não tem licença própria: usar só os sons, que têm licença individual, e guardar uma cópia do `indice.json` com as entradas escolhidas.

### Tamanho dos arquivos de instrução do projeto
`AGENTE.md` 57 linhas, `HANDOFF.md` 56, `docs/COMBINADOS.md` 46, handoff da sessão 91. Estão enxutos. Os pesados são `docs/HANDOFF-SESSAO-ANIMACAO.md` (566) e `docs/DEFINICOES-DO-PROJETO.md` (419): ler só sob demanda.

### Feito em 2026-12-08 (autorizado pelo Tulio)
- **9 skills de Blender instaladas no projeto** (`.claude/skills/`, 332 KB, MIT; commit 6a3a46f do repositório de origem). Não foram instaladas no escopo global. Scripts conferidos: sem chamadas de rede. Pasta de origem baixada fora do projeto, em `Desktop\_baixados\blender-skills-src`.
- **Sons baixados** só a pasta `sons/` do ShortsStudio, fora do projeto: `Desktop\_baixados\shorts\repo\sons` (181 MB, 1.269 mp3 em `sfx-cc0/`). Índice só dos CC0 (1.285 entradas, sem a trilha CC BY): `docs/sfx-cc0-indice.json`.
- Ressalva: 1.269 sons dizem "CC0: Kenney.nl / Freesound", sem a origem individual de cada um. Para os que formos usar de verdade, conferir o pacote de origem (Kenney é CC0 confirmável; os de Freesound variam). Antes de entrar num vídeo, o som escolhido é copiado para `remotion/public/sfx/` e anotado aqui.
- O índice marca 85 itens de categoria "Músicas" como CC0: possível fonte de trilha, a avaliar ouvindo.
