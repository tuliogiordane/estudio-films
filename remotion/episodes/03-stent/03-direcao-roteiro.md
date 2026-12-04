# Direção 1: auditoria de fatos e aprovação do roteiro (ep. 03, stent)
Data: 2026-11-23 · Plataforma: youtube-shorts · Arquivos: `01-pesquisa.md`, `02-roteiro.json`, `sources/stent.md`

## Veredito: APROVADO COM AJUSTES
Os ajustes já foram aplicados em `02-roteiro.json`. Falta só a revisão de um cardiologista (lista no fim).

## Auditoria beat a beat
| Beat | Fato | Fontes conferidas (lidas) | Decisão |
|---|---|---|---|
| hook | Tubinho pode reabrir artéria do coração pelo pulso | Texas Heart (radial) + MedlinePlus 007473 (pulso ou virilha) | **Corrigido**: "reabre" virou "**pode** reabrir", porque o pulso é uma das vias, não a única |
| wall | Gordura e colesterol se acumulam na parede | MedlinePlus 007473 + Harvard (placa) | **Corrigido**: o EN não tinha "cholesterol". PT e EN agora são equivalentes |
| narrow | Placa estreita, menos sangue ao coração | Harvard + NHLBI (causas) + UCSD | OK |
| lupa | Placa rompe → coágulo pode fechar a artéria | Harvard ("ruptura de placa inflamada causa coágulo") + NHLBI Heart Attack Causes | **Corrigido**: agora tem 2 fontes. A frase virou condicional ("se a placa rompe") para não sugerir que o stent previne essa ruptura (ver "Risco de enquadramento") |
| wrist | Acesso pela artéria radial | Texas Heart (agulha na radial) + MedlinePlus (cateter pelo pulso) | **Corrigido**: "incisão" saiu. Só o Texas Heart fala em incisão, e muitos serviços fazem só a punção; a agulha tem 2 fontes. A descrição da cena foi ajustada |
| travel | Cateter fino sobe pelo braço até o coração | Texas Heart + MedlinePlus | **Corrigido**: "flexível" saiu (não estava no EN e não tinha fonte) |
| balloon | Balão empurra a placa contra a parede | MedlinePlus série 100160_5 ("compress the blockage against the artery wall") + Cleveland Clinic ("force plaque against the artery walls") | **Corrigido**: o fato agora tem 2 fontes independentes (antes a 2ª era de carótida). O EN ganhou "In the blocked artery" |
| stent | Stent é malha metálica que mantém a artéria aberta | MedlinePlus + AHA ("tiny wire mesh tube") + NHLBI Stents | OK (fontes independentes agora). O texto foi encurtado |
| but | Stent não cura a causa; a artéria pode estreitar de novo | MedlinePlus ("does not cure the cause") + AHA (reestenose) | **Corrigido**: "a gordura pode voltar a se acumular" virou "a artéria pode voltar a estreitar". A reestenose dentro do stent é sobretudo crescimento de tecido (AHA), não gordura |
| meds | Antiplaquetário contra coágulo | MedlinePlus ("keep your blood from forming clots in your arteries and stent") + AHA + NHLBI | **Corrigido**: (1) o "Por isso" ligava o remédio à volta da gordura, e isso é falso: o remédio serve para evitar coágulo **no stent**; (2) "como a aspirina" saiu (incentivo implícito à automedicação); (3) entrou "o médico receita… Não pare sozinho" (MedlinePlus + AHA: parar o remédio é o principal risco de trombose) |
| comment | CTA de uma palavra | — | OK |
| share | Envio + aviso de saúde | — | **Corrigido**: texto encurtado e diferente do ep. 02. O aviso "não substitui consulta médica" continua |

### Fatos fora do roteiro (confirmado que não entraram)
70% de obstrução, "mais da metade pelo pulso", teste de Allen, tempo de recuperação, milímetros, anestesia local (só 1 fonte lida, Texas Heart) e incisão.

### Risco de enquadramento (o principal problema encontrado)
Na versão original, a sequência "a placa pode romper e formar coágulo" → "a solução começa no pulso" passava a ideia de que o stent evita a ruptura e o infarto. Harvard diz o contrário: tratar placas obstrutivas grandes com stent "não parece prevenir infarto nem prolongar a vida" (em doença estável). Correções:
- o beat `wrist` perdeu "A solução";
- o beat `lupa` ficou condicional;
- o beat `but` ficou mais forte ("não cura a causa").

O roteiro não afirma, em nenhum ponto, que o stent previne infarto.

## Formato e plataforma
- Validador (`node scripts/publish/validate.mjs`), PT e EN: **0 erros, 0 avisos**. Duração 58 s, gancho no beat 0, CTA só nos 2 últimos beats, título com 38 caracteres e 1 palavra em maiúscula.
- Antes da correção eram 65 s, e os beats `meds` e `share` passavam de 6,5 s. Todos os beats agora têm ~4–5 s.
- Riscos do nicho:
  - sem pessoa real; só Nico, Lupa e As Mãos;
  - sem sangue: o coágulo deve ser um bloco estilizado, sem líquido (descrição da cena atualizada);
  - aviso de saúde no último beat;
  - fontes em `sources/stent.md`.
- Observação: o validador não reconhece "Você" no PT por causa do `\b` com acento. O gancho passa pela "?". É uma limitação do script, não do roteiro.

## Anti-template (comparação com 01-catarata e 02-reels-catarata)
- **Mecanismo de revelação próprio:** na catarata, a revelação é a troca de uma lente dentro do olho, com o corte no próprio órgão. Aqui, o acesso é **distante do órgão**: a entrada fica no pulso e o cateter viaja até o coração. A mudança visível é o balão, depois o stent, numa artéria em corte transversal. São três cenas novas: `artery-plaque`, `catheter-wrist` e `balloon-stent`.
- **Pergunta e resposta específicas:** "como se reabre uma artéria do coração sem abrir o peito?" O "mas" também é próprio do tema: não cura a causa, a artéria pode voltar a estreitar e o remédio não pode ser interrompido. Na catarata, o "mas" era técnico, dentro da cirurgia.
- **O que repetia:** o CTA final era quase igual ao do ep. 02 ("manda pra alguém que precisa ver isso"). Foi encurtado e reescrito com o aviso médico. O padrão "E aí, você sabia?" é aceitável como marca, mas convém variar a pergunta de comentário nos próximos episódios.
- **Conclusão:** lado a lado, mudam o mecanismo, a cena e a lição, não só os nomes. Passa.

## Precisa de revisão humana (cardiologista intervencionista)
1. **Ordem visual balão → stent.** Hoje o stent costuma ir montado sobre o próprio balão (às vezes com pré-dilatação). A cena "balão murcha e sai, depois o stent fica" simplifica. Confirmar se é aceitável ou se o stent deve se abrir com o balão.
2. **Enquadramento indicação/prevenção.** Confirmar que a sequência coágulo → reabertura não passa a ideia de "stent previne infarto" (Harvard × AHA, que diz que stents "can help reduce the chance of a heart attack": as fontes divergem conforme o contexto, agudo ou estável).
3. **"Não pare sozinho".** Confirmar o tom e a duração típica do antiplaquetário duplo, sem citar prazo no vídeo.
4. **Acesso radial no Brasil.** Fontes brasileiras (SBC/SBHCI) não foram lidas. Confirmar que o pulso é via comum aqui antes de publicar.
5. **Domínio da Harvard.** Os links `harvardhealth.org` (wrist) deram 404. Conferir se o domínio oficial é `health.harvard.edu` antes de citar na descrição.

## Título final
**Artéria do coração reaberta pelo PULSO** (38 caracteres)
