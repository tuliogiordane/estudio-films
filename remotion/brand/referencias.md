# Referências e plano de qualidade (analisado em 2026-11-30)

Fonte: 5 Reels do perfil @emtube_ (medicina de emergência, animação 3D estilizada) salvos em `Films\Referencias\`. Análise feita por quadros (contact sheets) e medições com ffmpeg. **Não ouvi a locução** (sem transcrição) e **não sei as métricas** (views, retenção) desses vídeos: o peso delas como "viralizou" é suposição do Tulio, não dado.

Regra: copiar **técnicas**, nunca desenhos, personagens, nome de HUD ou layout idênticos (ver CLAUDE.md: tudo original).

## Números medidos

| | Referências (5) | Nosso Vesícula 3D | Nosso Catarata 3D |
|---|---|---|---|
| Duração | 152–178 s | 67 s | 150 s |
| Cortes duros (detecção de cena 0,3) | 47–61 (≈ 1 a cada 3 s) | 8 (≈ 1 a cada 8 s) | 13 (≈ 1 a cada 11 s) |
| Volume médio | −17,3 a −17,5 dB | −21,4 dB | −21,3 dB |
| Formato | 720×1280, 30 fps | 1080×1920, 30 fps | idem |

Conclusão dos números: eles são Reels longos (2,5–3 min) com ritmo ~3× mais rápido que o nosso e áudio ~4 dB mais alto.

## O que as referências fazem (técnicas observadas)

1. **Gancho = caso clínico em ação, com título fixo no topo.** Caixa escura com 2 linhas ("O RELÓGIO NÃO CORRE / CONTRA A CRISE", "ARRANCOU A MÁSCARA / 3 VEZES"), 1ª linha branca e 2ª laranja, presa no topo nos primeiros segundos, sobre paciente já em situação de tensão.
2. **HUD de jogo.** Barras e contadores de estado (CRISE, SATURAÇÃO 84%, RESERVA, relógio 07:00→20:10, vidas, CONSCIÊNCIA, QT corrigido). Mostram a tensão subindo e descendo e dão ao espectador uma "pontuação" para acompanhar.
3. **Legenda em frases curtas (2 linhas, 3–6 palavras) com palavra-chave em laranja**, mais embaixo na tela (~65–72% da altura), contorno forte. Nossa legenda é uma palavra por vez, em branco.
4. **Cenário completo.** Pronto-socorro, UTI, ambulância: piso, azulejo, placas, relógio, monitores, soro. Profundidade e props reais (monitor com ECG e números, seringa graduada, caixas de remédio com nome, ventilador com botões). Nosso fundo é teal liso.
5. **Escala por "janela circular".** Dentro do paciente abre-se um círculo com o órgão (pulmão, coração); depois mergulha no micro (alvéolo, canal de potássio, receptor de benzodiazepínico, glóbulos). O micro usa fundo escuro vinho/roxo/azul e partículas; o macro usa sala clara. A cor avisa em que escala estamos.
6. **Analogia visual forte.** Onda de capnografia vira "barbatana de tubarão"; torsades vira "fita torcida"; volume vira cilindro com cadeado; "a conta" (pressão) é paga pelo sangue; bandejas de ovos para o tempo da sequência rápida. Cada conceito difícil tem **um objeto** que o explica.
7. **Gráficos como personagem.** Ondas e curvas ao vivo (verde/amarelo neon) com marcação de valores (35 a 45 mmHg, QT 540 ms).
8. **Personagens de cabeça grande, olhos grandes com brilho e sobrancelhas**, idades e tons de pele variados (idoso de óculos, criança, médica, paramédicos). Atuam (punhos, convulsão, susto). Materiais "massinha" macios, sombra suave, quinas arredondadas.
9. **Contraste de estilo de propósito.** Anatomia realista (corte sagital do pescoço) entra no meio do cartoon quando a precisão importa.
10. **Fecho padronizado.** Cartão final com avatar + "Seguir" + coração + "Se você gostou, deixa o like", com linha de ECG animada. A frase final do vídeo é cortada antes do fim (possível loop com o começo; não confirmei).
11. **Cortes a cada ~3 s, mas com câmera sempre em movimento** dentro do plano (aproxima, gira, desliza), nunca estática.

## Onde estamos atrás (diagnóstico honesto)

- Ambiente: fundo liso sem cenário. Lê como "protótipo", não como "mundo".
- Personagem: Nico antigo parece manequim articulado, rosto simples sem sobrancelha/olhar vivo; `nico_v2` melhora o corpo mas o vídeo ainda usa o antigo.
- Ritmo: planos de 8–11 s e câmera parada; as referências nunca deixam a imagem "respirar" mais de ~3 s.
- Legenda: uma palavra por vez fica picotada, e em alguns quadros cobre conteúdo (ex.: "dias" sobre a tabela de optotipos no Catarata).
- Gancho: pergunta no topo é boa, mas não há caso humano em tensão nem estado que sobe/desce (só a barra VISÃO no Catarata).
- Áudio ~4 dB mais baixo que as referências.
- Sem fecho de marca/CTA, sem estrutura de "recompensa" (mito derrubado, número final).
- Escala: nossa vesícula não mergulha no micro (pedra, bile, cristais) com mudança de ambiente de cor.

## Sugestões por área

### Animação e câmera
- Plano médio de **2,5–4 s**; ações essenciais podem passar de 4 s se a câmera se mover (orbitar, dolly, push-in). Revisar a regra "câmera parada" do CLAUDE.md para os formatos verticais.
- Biblioteca de **movimentos de câmera** reutilizáveis (push-in com leve rotação, whip entre cenas, "mergulho" pela janela circular).
- Mais **atuação** do personagem: respirar, piscar, olhar para o objeto de que se fala, reagir (dor, alívio).
- Transições com sentido: janela circular, wipe pelo objeto, zoom através do órgão.

### Imagem e visualização
- **Kit de cenário** (ver Blender abaixo) com 3 iluminações: sala clara (macro), campo escuro com brilho (micro), sala cirúrgica com foco de luz.
- **Cor por escala**: macro = ambiente claro; órgão = quente/rosado; micro = escuro com partículas. Manter marca (teal/menta/amarelo) no HUD e nas legendas.
- Acabamento: quinas arredondadas, oclusão ambiente (AO) assada, luz de recorte (rim light), sombra suave. É o que dá a cara "massinha" das referências.
- **Janela circular** com borda tracejada menta (nossa assinatura, diferente da deles) para mergulhar no corpo.
- Mostrar o **antes/depois** com um medidor (VISÃO %, DOR, TEMPO) que sobe e desce: nosso HUD próprio, não cópia.

### Roteiro
- Abrir com **caso humano em 1 frase + consequência** (ex.: "Dona Maria sente dor depois de comer gordura. A pedra está em quê?"), título fixo no topo.
- Estrutura base: **Gancho (0–3 s) → Caso/stakes → Mecanismo (macro→micro) → O que a cirurgia muda → Mito derrubado/número → Fecho (CTA/loop)**.
- **Uma analogia-objeto por conceito difícil** (escrita no roteiro, não improvisada na animação).
- Frases de 5–9 palavras na locução; um beat de imagem por frase.
- Tom: as referências falam para profissionais (jargão). Nós falamos para leigos: manter linguagem simples, mas com a mesma densidade de imagem.
- Todo beat factual passa por `01-pesquisa.md` e revisão médica; ritmo rápido aumenta o risco de simplificar demais.

### Legendas e som
- Frases de 2 linhas com palavras-chave destacadas na cor de acento (amarelo `#ffd23f`), na zona segura de cada plataforma; nunca sobre o objeto principal.
- Normalizar a locução para algo próximo de −17 dB médio (medir com loudnorm/volumedetect; conferir meta de LUFS por plataforma antes de fixar).
- SFX sincronizados a cada corte e a cada mudança de HUD (já temos `npm run sfx`).

## O que modelar/melhorar no Blender (prioridade)

**P1: destrava a qualidade percebida**
1. **Rosto do Nico**: olhos maiores com brilho, sobrancelhas móveis, 3–4 formas de boca para fala (abre/fecha/"o"/sorriso), pálpebras. Aplicar no `nico_v2` e trocar no Vesícula.
2. **Kit de cenário modular (GLB)**: sala de consulta, pronto-socorro/UTI, centro cirúrgico. Peças: maca com grades, cama, monitor multiparamétrico (tela com textura de canvas), suporte de soro, azulejo, porta/placas, relógio, armário, foco cirúrgico, mesa cirúrgica, campos cirúrgicos.
3. **Acabamento global**: bevel nas quinas, AO assada, materiais "massinha" (rugosidade alta, leve subsurface).

**P2: dá variedade e permite série**
4. **Elenco variado paramétrico** (já temos `gen_v2.py`): idade (criança, idoso), tom de pele, cabelo, óculos, roupas (jaleco, avental, uniforme). Evita "mesmo boneco em todo episódio" (risco de conteúdo repetitivo na política de monetização).
5. **Props com rótulo**: seringa graduada com êmbolo animável, frascos e caixas de remédio (textura gerada de `text.ts`), luvas, máscara, bandeja de instrumentos, instrumentos de videolaparoscopia (trocarte, pinça, clipador, câmera, bisturi, fórceps).
6. **As Mãos e Pixel remodelados** (hoje no padrão antigo).

**P3: profundidade científica**
7. **Camadas do corpo** para descascar: pele → gordura → músculo → peritônio → órgãos, com translucidez controlada (resolve o "manequim" atual).
8. **Órgãos com mais detalhe**: vasos, ductos, textura sutil, estado normal vs. doente (pedra, inflamação, placa).
9. **Kit micro**: membrana celular, receptores/canais, glóbulos vermelhos, bactérias, cristais, partículas flutuantes.
10. **Exportação otimizada**: Draco/atlas de textura para renderizar mais rápido no Remotion.

## Padrão multi-plataforma (um roteiro → vários formatos)

Princípio: **um roteiro mestre em beats, vários perfis de saída**. Nada de refazer a animação por plataforma.

1. **Roteiro mestre (JSON)**: lista de beats; cada beat tem `id`, `tier` (1 = essencial, 2 = importante, 3 = enriquecimento), texto da locução (PT/EN), cena, câmera, textos na tela, estado do HUD, SFX, analogia-objeto.
2. **Perfis em `config/platforms.json`** definem por plataforma: proporção, resolução, duração-alvo, quais tiers entram, densidade de cortes, estilo/posição de legenda, zona segura, loudness-alvo, cartão final, regras de monetização. **Conferir os limites atuais de cada plataforma antes de fixar** (mudam).
3. **Tiers geram durações automaticamente**: tier 1 = versão curta (Shorts/TikTok); tier 1+2 = Reel médio; 1+2+3 = Reel longo/YouTube.
4. **Camadas separadas**: cena 3D (câmera por proporção) · HUD · legendas · cartão final. A cena 3D é renderizada com a câmera de cada proporção (9:16 e 16:9 compostas separadamente, não recortadas).
5. **Matriz de saída**: proporção × idioma (PT/EN) × (voz | só legendas). Mesma animação, mesmo SFX.
6. **Checklist de qualidade por vídeo (`validate`)**: gancho em ≤3 s, nenhum plano >4 s sem movimento de câmera, loudness no alvo, legenda dentro da zona segura, fontes e revisão médica registradas, "Uso de IA" tratado.
7. **Fecho padrão** (cartão com marca + CTA + loop) como componente único.

## Decisões abertas (precisam do Tulio)

1. ~~Duração~~ **Decidido pelo Tulio (2026-11-30)**: não há duração fixa. Ela depende da plataforma/modelo escolhido e é definida na hora do pedido, pela skill `/novo-video` (que já pergunta o formato primeiro). Consequência: o roteiro mestre em beats com tiers vale como padrão, e a duração vira só um parâmetro do perfil de plataforma.
2. Nome/estilo do **HUD próprio** (para não copiar o das referências).
3. Prioridade de modelagem: começar por rosto + kit de cenário (P1)?
4. Reaplicar a nova qualidade nos ep. 03/04 existentes ou só nos próximos? Recomendação: refazer o 04 (já está em 3D) e deixar o 03 como está.
