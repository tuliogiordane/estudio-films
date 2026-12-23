# Ep. 11 (prótese de joelho, "Vó Nena quer dançar"): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Nada de voz, imagem de IA ou créditos gastos. `Root.tsx` não foi mexido.

## O que foi criado

| Arquivo | O que é |
|---|---|
| `scripts/blender/lote_18_19_11_bp3d.py` (modo `joelho11`) | Gera os ossos do joelho direito do BodyParts3D já no espaço do `nena_v4` (escala 0,00085; articulação em (−0,108; 0,36; 0)) e a prótese |
| `public/modelos/joelho11/joelho.glb` + `.json` | Femur, Tibia, TibiaCortada, CamadaTibia, Fibula, Patela (BP3D); Cartilagem_F/_T e _Gasta, CapaFemur, Bandeja, Plastico (nossos). JSON: joelho, ponta do fêmur, topo da tíbia, corte, topo do plástico, folga do fêmur |
| `src/episodes/joelho11/text.ts` | Todos os textos PT/EN (chaves da decupagem) |
| `src/episodes/joelho11/Joelho.tsx` | `useJoelhoNaPerna` (ossos presos ao thigh.R e shin.R da Nena pela matriz do osso) e `JoelhoDesmontado` (estados: gasta, separa, solta, capas, plastico, fecha, pulso) |
| `src/episodes/joelho11/Cenas11.tsx` | Consultório com maca (Nena sentada na beirada, pernas para fora, joelho de 0 a 90°), salão de blocos (xadrez menta, luzinhas), corredor, pista-régua (SEMANAS, MESES, termina no salão), andador com punhos a 0,62 m e mãos por IK, fases do passinho, xale, passinho lateral, Lupa de pé com a lupa |
| `src/episodes/joelho11/Adesivos11.tsx` | Cartão com visto, comprimido e faixa que murcham, brilho de robô, ícones salto/corrida com traço, confete, placa da régua |
| `src/episodes/joelho11/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep11-Modelos`) |

## Testes da tabela de risco do plano

| Risco | Quadros |
|---|---|
| Pernas dentro da maca | capa-pt, antes-3, antes-3-pernas |
| Joelho além do real | cartilagem-4-90, -45, -0 (pendurada, meio, esticada) |
| Lente no joelho / ossos desalinhados | cartilagem-4-90 e -0 (os ossos andam com a perna) |
| Capa atravessando o osso | pecas-7, pecas-8-plastico, pecas-8-clique, pecas-8-fechado, pecas-8-lado (capas vêm do vão, nunca pelo osso) |
| Mãos fora dos punhos / pés no andador | andador-10-pes, andador-10-rosto, passo-a, passo-b, passo-c, resposta-16, resposta-16-b |
| Braço no xale atravessando o ombro | decisao-14, decisao-14-xale-zoom, decisao-14-xale-34 |
| Capa (3:4) | capa-pt, capa-en (pergunta e rosto entre y300 e y1600) |

Outros quadros: lista-2, surpresa-5, surpresa-6, bionica-9, tempo-11, tempo-12, mas-13, mas-13-en, decisao-14-passinho, piada-15, cta-17, fecho-18, cartilagem-4-en, cartao-pt, cartao-en. Tudo em `out/ep11/`.

## Pontos fracos / dúvidas

- O plástico do meio aparece 3x mais alto que no arquivo (fica legível, perto do real de ~1 cm); por isso o fêmur fechado sobe um pouco no desmontado. Na perna (lente) só aparece o joelho antes da cirurgia.
- Metal com pouco brilho metálico (o Palco não tem mapa de ambiente; metal "de verdade" ficava preto).
- A lente é a janela 2D (aro) sem a mão da Lupa entrando pela borda; a mão pode entrar na montagem como adesivo/popup.
- Mão no joelho (capa, antes-3): a mão fica na coxa perto do joelho, não exatamente em cima da patela.
- Passinho com andador: diferenças pequenas entre as fases (de propósito, passo curto); a volta é feita girando o grupo Nena + andador, sem girar sobre o joelho.
- tempo-12: Nena pequena no PG; a placa MESES ainda não foi posta (só SEMANAS no tempo-11).
