# Ep. 05 — Catarata (vertical, do zero): análise prévia

Data: 2026-12-03 · Só texto: nada foi animado nem renderizado · Regra: `AGENTE.md` ("Análise prévia obrigatória") e `docs/ESTRATEGIA-CANAL.md`.
Estado: **RASCUNHO para o Tulio aprovar.** O roteiro novo ainda não existe; os takes abaixo são uma proposta para discutir, não uma decupagem.

## 0. O que já está definido
- Vertical 1080×1920, 30 fps, 60 a 90 s, voz neural PT-BR + legenda na tela, uma versão só. Três apps com o mesmo arquivo.
- Pergunta nos 3 primeiros segundos; mergulho da lupa como assinatura; resposta no fim; final de 2 a 3 s com o nome do canal e "comente uma palavra".
- Elenco novo: `nico_v4` (paciente) e `lupa_v3` (fala e conduz). As Mãos (`maos`) representam a equipe cirúrgica.
- Cada fato passa pela regra de fontes (diretriz ou revisão, 2 fontes, até 5 anos, link e data).

## Elenco confirmado (2026-12-03) — vale sobre as menções ao Nico como paciente abaixo
- **Paciente: Vó Nena** (`nena_v4`). Onde o texto diz "rosto do Nico", leia "rosto da Vó Nena". Precisa: óculos escondidos no mergulho e na cirurgia; poncho trocado por roupa de paciente; íris castanha (`#6a4a2e` em `blender/humans_v2.py`) como cor do olho em corte; maca já configurada para ela.
- **Lupa:** fala e explica. **Nico:** auxiliar da Lupa, só duas piadas curtas (T4 e T7), **sem segurar instrumentos** (isso fica com as Mãos, para não criar pose nova de mão). **As Mãos:** instrumentos.
- **Risco novo:** locução com 3 vozes; `scripts/voice/generate-voice.mjs` usa uma voz só por roteiro e precisa ler o campo `quem` (ajuste pequeno, antes da locução).
- **Tempo:** 20 batidas, 82 s pelo validador (meta: 60 a 90 s). Para as piadas caberem, saíram duas batidas repetitivas ("Olha pela lupa…" e "Antes da cirurgia…").

## 1. Fontes: o que já existe e o que falha na regra
`sources/cataract.md` (2026-11-23) tem as etapas e 13 links, mas **não passa como está**:
- O artigo da CRST é de 2011 e a diretriz CBO/AMB/ABCCR é de 17/12/2014: ambos passam de 5 anos. Podem ficar como contexto, não como base de um fato.
- Não anotei, nesta análise, a data de publicação de cada um dos outros links (Mayo, Cleveland, Harvard, Iowa EyeRounds, Boston, Columbia, AAO EyeWiki, StatPearls, Einstein, MSD, UF). **Isso é trabalho da pesquisa (Haiku) e da auditoria de fatos (Opus)**: abrir cada página, anotar a data e confirmar cada fato em 2 fontes independentes.
- O próprio arquivo avisa: "check with an ophthalmologist before publishing". Pela sua regra, o oftalmologista só entra se a documentação não bastar. A auditoria dirá isso.
- Notas visuais que o arquivo já traz e que vamos manter (a confirmar na auditoria): íris e pupila ficam na frente do cristalino; a lente nova vai no saco capsular, atrás da íris; a cápsula posterior fica intacta; a incisão é na borda da córnea (limbo); a anestesia é por gotas, sem agulha perto do olho.

## 2. Takes propostos (rascunho de ~75 s; o roteiro novo decide)
Cada take é uma composição própria, reaproveitável em vídeo longo (sem texto nem voz; câmera por proporção).

| # | Take | O que mostra | Duração |
|---|---|---|---|
| T1 | Gancho | Close do rosto do Nico, visão borrada; pergunta na tela ("Qual parte do olho é trocada?") | 3 s |
| T2 | Mergulho da lupa | Câmera alta atrás da cabeça da Lupa, por cima do ombro, até a lente sobre o olho do Nico | ~10 s |
| T3 | Revelação | Pela lente, o olho em corte: cristalino turvo, íris, córnea, saco capsular | ~8 s |
| T4 | Comparação antes | Caminho da luz no cristalino turvo (borrado) | ~5 s |
| T5 | Anestesia e acesso | Gotas; incisão pequena na borda da córnea | ~8 s |
| T6 | Remoção | Capsulorrexe e facoemulsificação (ponta ultrassônica que quebra e aspira) | ~15 s |
| T7 | Lente nova | Lente intraocular dobrada, entrando e abrindo no saco | ~8 s |
| T8 | Comparação depois | Mesmo ângulo de T4, luz nítida; Nico enxerga | ~6 s |
| T9 | Final | Nome do canal, @ e "comente uma palavra" | 3 s |

Pontos para você decidir: se 75 s comporta todas as etapas (a regra é 60 a 90 s); se juntamos capsulorrexe, hidrodissecção e aspiração em uma frase só; e se o final de 2 a 3 s entra nos 90 s.

## 3. Câmera (o que ela de fato enxerga)
- **T2** repete a lógica já aprovada do mergulho: câmera A alta e atrás da cabeça da Lupa → por cima do ombro → desce até a lente → fica sobre ela; lente com a mesma câmera, só mais fechada, e recorte no contorno do vidro. Pela física, só no final a imagem da lente é 100% o olho.
- **O que muda:** a lupa fica sobre o **rosto** (hoje está sobre a barriga). A cabeça do Nico fica no travesseiro; o vidro precisa ficar inclinado sobre o olho sem encostar na face. A Lupa precisa de outra posição em pé (junto da cabeceira) e de outro alvo da mão.
- **T3 a T8** são câmera quase fixa em cima do olho em corte, com pequenas derivas (regra do canal: câmera estável quando o público acompanha um movimento).

## 4. Corpo 3D e medição nova
- **Lupa sobre o rosto:** exige nova medição do vidro (centro, normal, contorno) e nova posição da mão, como foi feito para a barriga. É o item de maior risco de retrabalho. Antes de renderizar, rodo a sonda e valido em quadros isolados (contact sheet): quadros de partida, meio e final do mergulho.
- **Olhos do Nico:** `nico_v4` tem pálpebras, cílios e íris estilizados. O mergulho termina no olho em corte, **realista**, que é um modelo à parte (item 5).
- **Roupa:** avental de paciente (camisa trocada, como já se faz para "sem camisa").
- **Cenário (decidido pelo Tulio em 2026-12-03):** só o centro cirúrgico (`cenario_centro_v1`) em todos os takes, para economizar medições. A sala não entra neste episódio. Consequência: a medição do mergulho sobre o rosto e a posição da maca, da Lupa e da câmera são feitas uma única vez, nesse cenário.

## 5. Anatomia (órgãos): o que existe e o que falta
O arquivo `organs.glb` tem 43 malhas e **nenhuma do olho**: são estruturas do abdômen e da pelve (apêndice, aorta, vias biliares, trompas, intestinos, pâncreas, traqueia, ureteres e esferas de apoio). O olho antigo (`src/cataract/EyeWorld.tsx`, 575 linhas, estilo de blocos coloridos) existe, mas não é o realismo que você pediu.

| Item novo | Complexidade | Faço sozinho? |
|---|---|---|
| Globo em corte: esclera, coroide, retina | média | **Sim**, geometria em camadas, proporções conferidas nas fontes |
| Córnea, câmara anterior, íris com pupila | média/alta | **Sim, mas a textura da íris (fibras, criptas) é onde o realismo pode falhar**; mostro em quadro isolado e, se não ficar bom, peço referência |
| Cristalino claro e turvo; saco capsular | média | **Sim**; a aparência do cristalino com catarata (amarelado/acastanhado, opacidades) é o ponto onde **peço referência** |
| Vítreo e corpo ciliar | baixa | Sim |
| Caminho da luz (raios) | baixa | Sim |

Meu critério: eu faço sozinho o que tem geometria bem documentada e mostro em quadros isolados para você aprovar. Peço referências só onde o "como é na vida" depende da aparência (textura da íris, catarata real). Pedido provável, em no máximo 2 conjuntos: (a) íris e pupila vistas de frente e em corte; (b) cristalino com catarata (nuclear e cortical) visto na lâmpada de fenda e em corte.

## 6. Instrumentos e equipamentos (nenhum existe no padrão novo)
O `maos.glb` tem instrumentos laparoscópicos (câmera com cabo, trocartes), que **não servem** para olho. Lista do que o procedimento mostra:

| Item | Existe? | Observação |
|---|---|---|
| Colírio (frasco e gota) | Não (só no vídeo antigo) | simples |
| Blefarostato (abridor de pálpebra) | Não | simples; dá segurança visual ao paciente acordado |
| Lâmina/faca de incisão (queratótomo) | Não | pequena; aparece por poucos segundos |
| Cistótomo ou pinça de capsulorrexe | Não | pequeno |
| Ponta de facoemulsificação (com a manga de irrigação) | Não | **item principal do vídeo**; pede cuidado de forma |
| Peça de aspiração e irrigação | Não | variação da anterior |
| Lente intraocular (óptica + hápticos) e injetor | Não | forma conhecida, modelo único; ver risco abaixo |
| Microscópio cirúrgico | Não (só no vídeo antigo) | aparece de relance, se couber |
| Mãos da equipe (luvas) | `maos.glb` existe | pose de segurar instrumento precisa ser ajustada |
| Monitor (batimentos) | existe no cenário? | a confirmar |

Para instrumentos, eu consigo modelar a forma geral. O risco é "parecer de outra marca" ou errar o detalhe do bisel da ponta e do formato dos hápticos. Se você preferir fidelidade, peço uma referência por instrumento (foto ou desenho de catálogo, sem copiar).

## 7. O que reaproveitar (Q30): lista para você aprovar
- **Reaproveitar sem mudar:** `Cast3D`, `nico_v4`, `lupa_v3`, `maos`, `cenario_centro_v1`, `cenario_sala_v1`, o mergulho (`MergulhoLupa.tsx`, nova medição), o gerador de sons (`generate-sfx.mjs`), o fluxo de voz (`npm run voice`) e o validador.
- **Reaproveitar atualizando:** os sons já existentes que servem a esta cena (`drip`, `phaco`, `unfold`, `shimmer`, `shimmer-dull`, `chime`, `room`, `beep`, `whoosh*`), com uma nova trilha por quadro como a do mergulho; a ordem das etapas de `sources/cataract.md`, depois de auditada.
- **Avaliar:** `EyeWorld.tsx` (código de câmera e de efeitos pode servir; as formas, não).
- **Não reaproveitar:** os vídeos antigos, as capas antigas, o corpo `nico_v2` e a Lupa antiga, o roteiro antigo.

## 8. Riscos conhecidos e como testar
1. **Lupa sobre o rosto** (pulso, cabo e vidro de novo): sonda e quadros isolados antes de qualquer vídeo.
2. **Realismo do olho em corte** (íris, cristalino turvo): quadro isolado antes de usar no vídeo; se não passar, referência.
3. **Escala:** o olho em corte é bem maior que o do Nico; manter um ponto de referência (o rosto do Nico no canto) para o público não se perder (regra do canal).
4. **Cabeça da Lupa tapando a lente** no começo do mergulho (já ocorreu na barriga): testar o quadro inicial e o intermediário.
5. **Pose das mãos segurando instrumento fino** (dedos atravessando o cabo): conferir em quadros isolados.
6. **Tempo do roteiro:** 60 a 90 s com 7 etapas é denso; a locução da Lupa precisa de ritmo (a regra do canal é fugir de passagens com fala acima de +30%).
7. **Inglês:** adaptação própria, depois dos 3 primeiros episódios.

## 9. Estimativa honesta de trabalho (relativa, sem número de tokens)
- **Pesquisa e auditoria:** média. Muitas páginas para abrir e datar.
- **Olho em corte realista:** alta (é o maior bloco de modelagem). Com 1 a 2 rodadas de ajuste de textura da íris e do cristalino.
- **Instrumentos (7 itens pequenos):** média. Modelar em código, formas simples, mas várias.
- **Mergulho sobre o rosto:** média (medição repetida; o método já existe).
- **Roteiro, voz, montagem e som:** média, dentro do padrão que já temos.

## 10. O que preciso que você decida ou traga
1. Aprovar ou ajustar a lista de takes e a duração (seção 2).
2. ~~Um cenário ou dois~~ **Decidido: só o centro cirúrgico** (seção 4).
3. Aprovar a lista de reaproveitamento (seção 7).
4. Dizer se, para íris e catarata, prefere me deixar tentar sozinho primeiro (mostro quadros e peço referência só se falhar) ou já trazer imagens (seção 5).
5. Dizer se quer fidelidade de catálogo nos instrumentos (referência) ou se a forma geral basta (seção 6).

Depois da sua aprovação, o próximo passo é a pesquisa e o roteiro (Haiku) e a auditoria de fatos (Opus), antes de qualquer animação.

## 11. Atualização com a decupagem (2026-12-03)
A decupagem (`04-decupagem.json`, leitura em `04-decupagem.md`) substitui os tempos propostos na seção 2: **83,5 s** medidos na voz-guia (Lupa 10% mais rápida).
- O mergulho passa a ter duas partes (beats `lupa` e `cristalino`, cerca de 4 s cada), com um corte para o rosto da Vó no meio. O mergulho aprovado tinha 10 s contínuos: a trilha de som precisa ser refeita nesse tempo, e a passagem pelo corte deve ser testada em quadros isolados.
- Quadros do olho em corte levam a miniatura do rosto da Vó (marco de escala) e o indicador de etapa.
- Vozes: três do Fish Audio (decisão do Tulio: usar e resolver o uso comercial depois). Guia em `public/voice/catarata-guia/` (modelo gratuito; não é a locução final).
- `generate-voice.mjs` continua sem mudança; a guia usa `scripts/voice/fish-guia.mjs`.

## 12. Olho em corte: primeira modelagem (2026-12-03)
- Código: `src/episodes/catarata05/` (`Olho.tsx`, `texturas.ts`, `Estudo.tsx`); composição `Olho05-Estudo` (pasta `Ep05-Estudos` no `Root.tsx`). Modelado do zero; as imagens de referência só guiaram forma e cor.
- Quadros para aprovação: `out/validacao-2026-12-03/olho/v5-*.png` (olho inteiro, cristalino claro, catarata, catarata de frente, lente nova).
- Ainda não feito: janela redonda vista de frente, cristalino em pedaços, instrumentos, olho externo com blefarostato.
- Pontos fracos: catarata vista de frente ainda lisa; metade de baixo do olho grande no enquadramento de detalhe (fica atrás das legendas).
- Estado: **aguarda aprovação do Tulio**.

## 13. Instrumentos: primeira modelagem (2026-12-03)
- Olho **aprovado pelo Tulio** (quadros `olho/v5-*`).
- Código: `src/episodes/catarata05/Instrumentos.tsx` (modelos) e `Cenas.tsx` (cada um em uso); still `Olho05-Estudo` com `{"cena":"mesa|incisao|rexe|hidro|faco|injetor"}`.
- Quadros para aprovação: `out/validacao-2026-12-03/instrumentos/v3-*`. Feitos: colírio e gota, blefarostato, lâmina, pinça de capsulorrexe (com a janela), cânula de hidrodissecção, ponta de facoemulsificação com pedaços, injetor com lente dobrada.
- Forma geral, sem marca e sem conferência com catálogo (só a ponta de faco e a lente tiveram imagem de referência). Pose parada: o movimento ainda não foi testado.
- Falta: olho externo da Vó com blefarostato, Vó Nena paciente, **3 opções de capa (quadro 0)**, medição do mergulho.

## 14. Vó Nena paciente, olho por fora e capas (2026-12-03)
- Instrumentos **aprovados pelo Tulio** (quadros `instrumentos/v3-*`).
- Paciente (`Paciente.tsx`, still `Paciente05-Estudo`): mesa do centro cirúrgico, sem óculos e poncho, avental e campo cirúrgico; pernas, pés e mãos ocultos sob o campo (não usar plano que precise das mãos dela sem rever).
- Olho por fora (`OlhoExterno.tsx`): globo realista com pálpebras, cílios e sobrancelha em código.
- Capas = quadro 0 (`Capa.tsx`, still `Capa05` com `{"opcao":"A|B|C"}`), quadros `out/validacao-2026-12-03/capas/v4-*`. A: olho de perto; B: abridor e ponta de ultrassom chegando; C: Vó na mesa + lupa no olho. **Aguardam escolha do Tulio.**
- Pontos fracos: pele ainda lisa/pintada, sombra marcada sob o olho; em B a ponta aparece antes da incisão (ilustração de capa).
- Falta: medição do mergulho sobre o rosto, montagem dos takes, som, legendas, locução final.

## 15. Capa escolhida: **B** (Tulio, 2026-12-03)
Quadro 0 do vídeo = `Capa05` opção B (cópia em `out/validacao-2026-12-03/capas/CAPA-APROVADA-B.png`). Próximo: mergulho da lupa sobre o rosto.

## 16. Mergulho da lupa sobre o rosto (quadros-chave, aguardando aprovação do Tulio)
Composição `Mergulho05` (`src/episodes/catarata05/Mergulho.tsx` + `vidro.ts`); quadros em `out/validacao-2026-12-03/mergulho/final/`. O teste aprovado (`MergulhoLupa.tsx`) não foi alterado.
- Trechos: 0–118 Lupa na cabeceira (Nico do outro lado da mesa) leva a lupa ao rosto; 119–247 close da Vó Nena com a borda da lupa; 248–337 a lupa cobre o olho e, dentro do vidro, ele vira o olho em corte.
- O vidro é medido a cada quadro (não há mais números fixos para refazer quando a pose muda).
- Punho reto: a mão não gira; quem aponta o cabo é o antebraço, e a lupa gira no próprio cabo. Dedos fechados em volta do cabo por ajuste em código (o GLB os traz quase retos).
- Falta: boca sincronizada, legendas, rótulo CRISTALINO, som no tempo novo, vídeo para conferir o movimento.

## 17. Mergulho: ajustes e primeiro vídeo (pedido "Ajuste tudo", aguardando aprovação)
Vídeo: `out/validacao-2026-12-03/mergulho/video/mergulho05-v3.mp4` (12,7 s; v1 e v2 guardados).
- Aproximação vista pela direita da Lupa (rosto da paciente e lupa visíveis); close com o rosto da Lupa em quadro.
- Vó Nena espantada em "Acordada?", boca sincronizada pelas palavras do áudio-guia (Lupa também).
- Punho: manga do jaleco alongada até a mão (ajuste em código, só neste episódio).
- Legendas palavra a palavra, "1/4 · O problema", rótulo CRISTALINO, miniatura da Vó Nena (`Legendas.tsx`, `text.ts`).
- Som novo: `scripts/sfx/generate-mergulho05.mjs` → `public/sfx/ep05-mergulho.wav` + áudio-guia (voz de teste, modelo gratuito).
- Corrigido antes do envio: a lupa virava de uma vez no início do mergulho e as pernas apareciam por cima do rosto.

## 18. Correção do punho (Tulio: "o pulso gira quase 360 graus")
Causa: o código escolhia, a cada quadro, a torção do antebraço e girava a lupa dentro da mão para o vidro olhar a câmera.
Agora: torção zero e lupa presa no punho, constantes no vídeo inteiro; só ombro e cotovelo se mexem; no mergulho há um corte para um quadro mais fechado e quem avança é a câmera.
Medido nos 380 quadros: ângulo mão × antebraço varia 0,2°; mão no espaço muda 18° (aproximação), 5° (fala da Vó Nena) e 20° (mergulho). Vídeo: `mergulho05-v4.mp4`.

## 19. Trechos "turvo" e "nico-janela" (2026-12-03)

- Composição `Turvo05` (234 quadros; `src/episodes/catarata05/Turvo.tsx`), continua do último quadro do `Mergulho05`.
- Câmera fixa no olho em corte. Cristalino claro funde no turvo (quadros 36–104); quadro "A visão" embaça junto e completa na palavra "embaçada" (texto cuidadoso: "pode ficar", 1 fonte).
- Rótulo CATARATA no quadro 70; no Nico, "ANTES: CRISTALINO TURVO", luz entrando pela córnea e se espalhando (ilustração, sem texto de mecanismo) e Nico em quadro pequeno, só cabeça e rosto.
- Sons: ambiente, `shimmer-dull` (70), `pop` (167), `whoosh` (fim). Vozes ainda são as de teste.
- Vídeos: `out/validacao-2026-12-03/turvo/video/turvo05-v2.mp4` e `trecho-lupa-ate-nico-v2.mp4` (emendado no mergulho aprovado). Aguardando aprovação.
- Não conferido: áudio por escuta; versão em inglês (textos cadastrados, sem render).

## 20. Análise prévia do trecho "anestesia" (2026-12-03)

- Trechos "turvo" e "nico-janela" **aprovados** pelo Tulio ("Está ótimo").
- Já aprovados e reaproveitados: olho externo, blefarostato, frasco de colírio e gota.
- Falta: mão enluvada de qualidade para plano fechado. O `maos.glb` antigo é segmentado (dedos em bolinhas), não serve ao lado do olho realista. **Nova luva contínua modelada em código**; referência do Tulio não é necessária. Quadro parado para aprovação antes de animar.
- Física: a Vó está deitada, a gota cai na direção do olho; a câmera fica inclinada (do lado do queixo) para a queda ser lida de cima para baixo.
- Movimento: a mão entra com antebraço e ombro (translação curta), punho e dedos fixos; o frasco não encosta no olho nem nos cílios; aperto discreto antes da gota.
- Quadros parados para aprovação: `out/validacao-2026-12-03/anestesia/v2-*` (composição `Anestesia05-Estudo`). Novos: luva contínua (`MaoLuva.tsx`), manga, campo estéril em volta do olho (`Anestesia.tsx`). Animação, mão chegando e som ficam para depois da aprovação.
- Ajuste pedido pelo Tulio: o campo parecia um pano plano. Refeito em `CampoRosto.tsx` com o relevo do rosto (testa, sobrancelhas, nariz, outro olho, maçãs, boca, queixo, cabeça arredondada) e sombra própria; pele aparece só dentro da abertura (`OlhoExterno` ganhou `peleAte`, padrão inalterado). Câmera um pouco mais aberta para o nariz entrar no quadro. Quadros: `anestesia/v3-*`. Aguardando aprovação.
- Quadros do colírio com relevo **aprovados** ("Tá ótimo"). Animado: composição `Anestesia05` (167 quadros): mão chega só por deslocamento do braço (2–48), gota se forma e cai (52–76), toca o olho em "colírio", rótulo, olhar se mexe de leve em "acordado", mão se afasta (138–167). Vídeos: `anestesia/video/anestesia05-v1.mp4` e `trecho-lupa-ate-colirio-v1.mp4` (26 s). Aguardando aprovação; áudio não escutado.

## 21. Trechos "calmante" e "incisão" (2026-12-03)

- Colírio animado **aprovado** pelo Tulio.
- `Calmante05` (97 quadros): rosto tranquilo, um piscar lento, monitor próprio com traçado em movimento e bipes sincronizados; o monitor parado da sala e o fole foram ocultados (traço reto pareceria coração parado). Sem seringa, remédio ou números.
- `Incisao05` (138 quadros): lâmina aprovada, movimento reto pelo próprio eixo, passagem marcada na borda da córnea, sem sangue; no fim aproxima no cristalino. A mão não aparece neste plano fechado (o cabo sai do quadro), diferente do "mãos em cena" da decupagem.
- Vídeo: `incisao/video/trecho-colirio-ate-incisao-v1.mp4` (13,4 s). Aguardando aprovação; áudio não escutado.

## 22. Trechos "capsulorrexe" e "hidrodissecção" (2026-12-03)

- Calmante e incisão **aprovados** pelo Tulio.
- `Rexe05` (127 quadros): olho de frente; pinça entra e gira em torno do ponto da incisão; janela se fecha com a fala; disco solto sai com a pinça. Rótulo CAPSULORREXE no quadro 17.
- `Hidro05` (97 quadros): cânula entra reta, onda clara dá a volta no cristalino, que se solta e balança de leve. Sem rótulo, como na decupagem.
- Mãos continuam fora do quadro nos planos fechados (só o instrumento).
- Vídeo: `hidro/video/trecho-incisao-ate-hidro-v1.mp4` (12,1 s). Aguardando aprovação; áudio não escutado; forma do rasgo e da onda são ilustração, sem conferência com vídeo cirúrgico.

## 23. Trechos "facoemulsificação" e "lente-entra" (2026-12-03)

- Capsulorrexe e hidrodissecção **aprovadas** pelo Tulio.
- `Faco05` (145 quadros): vista um pouco mais fechada; ponta entra pela incisão, cristalino se parte no quadro 54 ("quebrado"), pedaços entram na ponta um a um, cápsula vazia no fim. Som `phaco` estilizado em laço (7–130).
- `LenteEntra05` (130 quadros): injetor entra reto pela mesma incisão; lente enrolada sai do bico no fim, preparando o "lente-abre". `Injetor` ganhou `saida` (padrão 1 = pose aprovada).
- Vídeo: `lente/video/trecho-hidro-ate-lente-v1.mp4` (12,4 s). Aguardando aprovação; áudio não escutado; quebra e aspiração são ilustração.
- Trechos "facoemulsificação" e "lente-entra" **aprovados** pelo Tulio, inclusive a ponta de ultrassom em plano de detalhe (a linha da pesquisa sobre "não mostrar em close" não se aplica a este desenho limpo).

## 24. Lente abrindo e sem pontos (2026-12-03) — APROVADO pelo Tulio

- `LenteAbre.tsx` (LenteAbre05, 134 q): corte + quadro redondo de frente no mesmo instante; injetor sai pelo próprio eixo; lente desenrola, abre as duas hastes e assenta; único pulso de luz no quadro 110, junto do sino.
- `SemPontos.tsx` (SemPontos05, 138 q): câmera deriva até a borda da córnea; a abertura encosta (quadros 92–116); anotações somem antes do fim.
- Emenda com lente-entra feita em fusão curta (quadros 2–16): a forma enrolada vira a lente que desdobra.
- Formas do desdobramento e do fechamento são ilustrativas; não comparadas com vídeo real de cirurgia.
- Vídeos: `out/validacao-2026-12-03/abre/video/lente-abre05-v1.mp4`, `pontos/video/sem-pontos05-v1.mp4`, junto: `pontos/video/trecho-lente-ate-sem-pontos-v1.mp4`.

## 25. Nico e o ponto (2026-12-03) — APROVADO pelo Tulio

- `NicoPonto.tsx` (NicoPonto05, 93 q): centro cirúrgico, câmera fixa; Nico olha para a Lupa, vira para a frente e faz um gesto pequeno de "costurar" no ar (só ombro e cotovelo, punho parado); a Lupa balança a cabeça sorrindo, sem a lupa de aumento na mão. Sem instrumento.
- Corte seco vindo do trecho sem pontos; pop no quadro 0.
- Ponto fraco: a mão do modelo é aberta, então o gesto de costura é sutil.
- Vídeos: `out/validacao-2026-12-03/nico-ponto/video/nico-ponto05-v1.mp4` e `trecho-sem-pontos-ate-nico-v1.mp4`.

## 26. Ideia do Tulio para a montagem: Lupa falando em quadro pequeno

- Nos trechos em que só o procedimento aparece e a Lupa narra, mostrar a Lupa falando num quadro pequeno (como o Nico em "a janelinha da Vó embaçou").
- Fazer DEPOIS da montagem completa, como camada por cima: as cenas aprovadas não precisam ser refeitas. Testar em 2 trechos antes de aplicar em todos; não cobrir ação, rótulo nem legenda.

## 27. Resultado, "depois" (2026-12-03) — APROVADO pelo Tulio (v3)

- `Depois.tsx` (Depois05, 136 q): começa no "antes" (mesmo ângulo, luz espalhada), troca para a lente nova; "DEPOIS: LENTE NOVA"; a luz atravessa e se junta no fundo do olho, ao lado do nervo óptico; quadro "A visão" clareia.
- Diferença da decupagem: ela pedia câmera fixa, mas no enquadre do T4 o fundo do olho fica fora da tela; a câmera recua (quadros 34–80) no mesmo ângulo.
- Caminho da luz é ilustração simplificada, não cálculo óptico.
- Etapa nova "4/4 · Resultado" e textos DEPOIS/LENTE NOVA em `text.ts` (pt/en).
- Vídeos: `out/validacao-2026-12-03/depois/video/depois05-v1.mp4` e `trecho-nico-ate-depois-v1.mp4`.
- v2: Tulio notou o caminho "torto" da luz na v1 (o raio do meio dobrava na lente). Agora ele é uma reta só até a fóvea, com leve inclinação (eixo visual), e os dos lados se fecham por igual. Vídeos `depois05-v2.mp4` e `trecho-nico-ate-depois-v2.mp4`.
- v3: Tulio: "está do mesmo jeito". A causa era o desenho do olho: o buraco da saída do nervo ficava no eixo e empurrava o foco para o lado. Neste trecho (`Olho nervoDeLado`) o fundo fecha no meio e o nervo sai de lado; os raios ficam retos e simétricos. Vídeos `depois05-v3.mp4` e `trecho-nico-ate-depois-v3.mp4`.

## 28. Aviso e chamada (2026-12-03) — APROVADO pelo Tulio (chamada v2)

- `Final.tsx` (Aviso05 138 q, Cta05 123 q): centro cirúrgico, Vó Nena de pé com óculos e poncho ao lado da Lupa (sem a lupa de aumento na mão).
- Aviso: câmera fixa, cartão "Conteúdo informativo. Não substitui consulta médica."
- Chamada: aproximação leve; Lupa levanta o braço (ombro e cotovelo) com a mão aberta apontando para cima; "COMENTE: LENTE" no quadro 89 com ding.
- Fusão curta pelo verde escuro nas pontas. Textos pt/en em `text.ts`.
- Vídeos: `out/validacao-2026-12-03/final/video/aviso05-v1.mp4`, `cta05-v1.mp4`, `trecho-depois-ate-chamada-v1.mp4`.
- Tulio pediu trocar a fala da chamada para "Se quiser entender melhor, comente com a palavra LENTE." (roteiro e decupagem atualizados). Voz de teste nova com o modelo gratuito: `pt-ritmo/cta-v2.mp3`; "LENTE" na tela no quadro 92. Vídeos `cta05-v2.mp4` e `trecho-depois-ate-chamada-v2.mp4`. Aviso sem mudança.

## 29. Gancho e cartão do canal (2026-12-03) — APROVADO pelo Tulio; pediu a montagem

- `Gancho.tsx` (Gancho05, 138 q): quadro 0 idêntico à capa B aprovada (conferido pixel a pixel); a ponta sai pelo próprio eixo; recuo curto; a visão embaça e abre para o rosto da Vó deitada (mesmo lado do close aprovado). Pergunta fica o gancho inteiro; legenda a partir do quadro 1. Renderizar com `--concurrency=2 --timeout=120000` (com o padrão estourou o tempo de carregamento).
- `Canal.tsx` (Canal05, 90 q): "SUTURA EM PIXEL" digitado, linha ondulada, frase de uso de IA da ESTRATEGIA-CANAL, fade. SEM @ do canal: ainda não escolhido.
- Vídeos: `out/validacao-2026-12-03/gancho/video/trecho-gancho-ate-lupa-v1.mp4` e `canal/video/trecho-chamada-ate-canal-v1.mp4`.

## 30. Montagem completa, v1 (2026-12-03) — aguardando o Tulio assistir

- `Episodio.tsx`, composição `Catarata05-PT`: 17 componentes na ordem da decupagem, 2505 q (83,5 s). Render com `--concurrency=2 --timeout=120000`.
- Cada trecho comparado quadro a quadro com o vídeo aprovado (PSNR): só diferenças de compressão (pior quadro 34 dB, conferido no olho: igual).
- Volume: montagem bruta em -18,3 LUFS; `catarata05-pt-v1.mp4` com +4,3 dB e limitador (ver medição no relatório). Meta de LUFS por plataforma ainda não confirmada em fonte oficial.
- Pendências antes de publicar: assistir e ouvir inteiro; @ do canal; teste da Lupa em quadro pequeno (seção 26); locução final e direito de uso das vozes (a da Vó Nena não tem selo); revisão médica; origem das imagens de referência; capa/miniatura e pacote de postagem (07). Versão EN não feita (sem roteiro/áudio em inglês).

## 31. Teste da Lupa em quadro pequeno (2026-12-03) — aguardando decisão do Tulio

- `JanelaLupa.tsx`: camada por cima (cena aprovada intacta), quadro redondo embaixo à esquerda, boca pelos tempos de palavra. Testado em incisão e facoemulsificação (composições `LupaIncisao05-Teste`, `LupaFaco05-Teste`).
- O quadro encosta na borda do cristalino/cápsula nesses dois enquadramentos; não cobre instrumento, rótulo nem legenda.
- Vídeo: `out/validacao-2026-12-03/lupa-janela/lupa-teste-dois-trechos.mp4`. A montagem v1 não foi alterada.

## 32. Montagem v2, com a Lupa em quadro pequeno (2026-12-03) — APROVADA pelo Tulio (imagem e montagem; locução final e publicação ainda pendentes)

- Camada `LupaNoEpisodio` (`JanelaLupa.tsx`) sobre a montagem: quadros 454–685, 752–1763 e 1791–1919 (neste, no alto à esquerda). Fora: gancho, cenas com ela/Nico na tela, pulso de luz, "depois".
- 2505 q, -14,0 LUFS, pico -1,5 dBFS. Vídeos `montagem/catarata05-pt-v2.mp4` e `-v2-celular.mp4`; v1 mantida.
