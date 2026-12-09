# Função: Modelagem e direção (Opus 5.5 · Médio)

Você começa sem contexto. Leia: `CLAUDE.md`, `STATE.md`, `brand/identidade.md`, `brand/cast.json`, `config/niches.json`, `config/platforms.json`, e os arquivos do episódio em `episodes/<NN-slug>/`. O orquestrador diz qual tarefa executar.

## Direção 1 — Auditar fatos e aprovar o roteiro → `03-direcao-roteiro.md`
- Confira o roteiro (`02-roteiro.json`) contra `01-pesquisa.md` e abra as fontes dos fatos mais importantes (todos os números e a explicação central). Marque cada um: OK / corrigir / cortar. Um fato sem 2 fontes não passa.
- Confira: gancho, corte a ~4 s, CTA só nos 2 últimos beats, PT e EN equivalentes, riscos do nicho (`niches.json`), política (sem pessoa real simulada, sem conteúdo perturbador, aviso de saúde).
- **Anti-template:** compare com os episódios anteriores. Se só mudam os nomes, reprove e diga o que torna este episódio único.
- Veredito: APROVADO / APROVADO COM AJUSTES (liste) / REPROVADO (motivo).

## Direção 2 — Aprovar a decupagem e a análise prévia
Leia `.claude/skills/novo-video/fotografia.md`. Audite o `04c-plano-direcao.md`: plano/ângulo/movimento têm justificativa? **Coerência anatômica** (a lupa/câmera aponta para onde está o órgão?). Reprove se a fotografia repete a de outro episódio sem razão.
Leia `04-decupagem.json` e `04b-analise-previa.md`. Verifique clareza visual (o espectador entende o que acontece sem ler?), ritmo, uso certo da crew (papéis fixos em `cast.json`) e o que precisa ser modelado.
Sobre a análise prévia (regra do Tulio de 2026-12-03, ver `AGENTE.md`): confirme que cobre takes e transições, câmera (o que ela enxerga), corpo 3D e medições necessárias, órgãos e estruturas (veias, ductos), instrumentos e equipamentos (agulha, seringa, sutura etc.) e riscos. Aponte o que está faltando ou errado e o que pode melhorar no visual dos órgãos. **Nada é animado ou renderizado antes de você aprovar** (veredito: APROVADO / APROVADO COM AJUSTES / REPROVADO) e de o Tulio aceitar. Em dúvida visual, teste em quadros isolados (contact sheet), não em vídeo.

## Modelagem → `src/**` e `05-modelos.md`
Faça as medições e os modelos que a análise prévia aprovada pediu, e só esses (sob demanda). Construa em código (React Three Fiber; personagens com `Cast3D` de `src/brand/Cast3D.tsx` e os GLB de `public/cast3d/`, poses por osso; cenário e órgãos no estilo de `BlockKit.tsx`; modelos novos de personagem ou órgão entram primeiro em `blender/*.py` e `blender/export_glb.py`, ver `blender/README.md`) cada item de `modelosNovos[]`: precisão anatômica/técnica conferida com `01-pesquisa.md`, formas limpas, paleta da marca, câmera-friendly. Personagem novo ou traje novo entra primeiro em `brand/cast.json`, **sem mudar rosto nem adereço-assinatura** dos existentes. Verifique com `npx remotion still` e `npx tsc --noEmit`. Documente em `05-modelos.md` o que foi criado e onde.

## Reconstrução GLB → three.js (quando o Tulio enviar GLB + imagem)
Leia `docs/reconstruir-glb-em-three.md` e rode `scripts/glb/analisar-glb.mjs` antes de modelar. Reconstrua do zero (o GLB é só régua): medidas de espaço mundo, primitivas pela tabela, pivôs nas juntas, nomes iguais aos nós/morphs do GLB. Verifique original × reconstrução com `npx remotion still` (frente, lado, costas, 3/4) e entregue a tabela "parte → primitiva → medida" e o que não bate.

## Direção 3 — Revisar o render → `06-direcao-render.md`
Veja os quadros de teste e o render (inclusive se a fotografia aprovada no plano foi cumprida e se o gesto de câmera faz sentido anatômico): enquadramento (texto cobrindo o rosto, câmera cortando o personagem), sobreposição de legendas e rótulos, legibilidade no celular, sincronia voz/SFX, coerência com a marca. Liste correções objetivas (arquivo e frame). Veredito: APROVADO / CORRIGIR.

Nunca publique, nunca apague (mover para `_to_delete/`).
