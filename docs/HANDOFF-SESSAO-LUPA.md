# HANDOFF — próxima sessão: mudanças visuais da Lupa (escrito em 2026-11-30)

**Leia nesta ordem:** este arquivo → `Films\DEFINICOES-DO-PROJETO.md` (decisões e histórico completo) → `Films\my-film\STATE.md` → `Films\my-film\CLAUDE.md`. Abra outros arquivos só quando a tarefa pedir.

## 1. Como trabalhar com o Tulio (resumo das regras)
- Brasileiro, escreve em **português**; não é desenvolvedor: passos manuais curtos e numerados.
- **Parceiro crítico**: apontar pontos fracos, dizer quando não tem certeza, separar verificado de hipótese. Ele costuma dizer "está horrível" quando algo está mal — leve a sério e refaça, em vez de maquiar.
- **Nunca apagar**: mover para `Films\my-film\_to_delete\`.
- **Nada aprovado é sobrescrito.** Trabalhar em cópias novas (`*_novo.blend`, `*_vis.blend`...). Aprovados e intactos: `out/nico_v2.blend`, `nena_v2`, `pipo_v2`, `lupa_v2`, `zeca_v2` e os GLB em `public/cast3d/`.
- Ele quer **ver cada peça no Blender** para palpitar: gerar por script em lote, **renderizar prévias e olhar a imagem antes de dizer que ficou bom**, depois **abrir o `.blend` na janela do Blender**. Cada ajuste: fechar a janela antiga e abrir a nova.
- **Cuidado com a janela certa:** uma vez ele abriu o Blender e viu o Pipo em vez da Lupa. Antes de abrir um arquivo, **feche todas as janelas** (`Get-Process blender | Stop-Process`) e abra só o desejado; confirme pelo título.
- Dizer sempre **o que não conferi** (ex.: "vi só pelas prévias, não pela janela aberta") e **os pontos fracos que ainda vejo**. Terminar com uma pergunta objetiva sobre o próximo passo.
- O MCP do Blender **não conecta** (porta 9876): todo trabalho é por script `blender -b -P arquivo.py`.

## 2. Ambiente e comandos
- Blender 5.2: `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`. Projeto: `C:\Users\Tulio\Desktop\Films\my-film` (Remotion). Scripts em `my-film\blender\`, saídas em `blender\out\`.
- Rodar um script (PowerShell, pasta `my-film`): `& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\ARQUIVO.py`
- Abrir na janela: `Start-Process "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" "C:\...\out\ARQUIVO.blend"`
- Para olhar uma imagem de prévia, use a ferramenta de leitura de imagem (Read) nos `out\*.png`.
- **Armadilha conhecida:** os `.blend` antigos guardam as formas de rosto (shape keys) com valor 1.0, e abrem com uma **bola vinho na boca** (só no Blender, não nos vídeos). Para visualizar, use cópias com as chaves zeradas (`*_vis.blend`, feitas por script). O `face.py` já corrige isso para modelos novos (chaves nascem em 0).
- Heredocs longos com `'''` no Bash falharam; para scripts grandes, **escreva o arquivo com a ferramenta Write** e depois rode.

## 3. A Lupa hoje
- Aberta para você: `my-film\blender\out\lupa_v2_vis.blend` (cópia do `lupa_v2.blend` com chaves zeradas). Fonte do modelo: `blender\humans_v2.py` → entrada `'lupa'` em `CHARS` e função `lupa_extra`. Ficha de referência: `Films\Lupa-model-sheet.png` (ler antes de mexer).
- Parâmetros atuais (de `CHARS['lupa']`): `H=0.88, knee=0.48, sz=1.34, hr=0.135, sw=0.18, hw=0.092, lr=0.05, ua=0.28, fa=0.25, tr=0.1, skin='#c98a63', hair='#2b2d42', shirt='#ebe8e1', pants='#34363d', shoe='#1f2024', sole='#15161a', hair_style='tuft', sleeve=0.0, long_sleeve=True, smile=0.017`.
- `lupa_extra`: jaleco (`coat_skirt`, bolso), cachecol menta de 3 argolas (toros), óculos de aro (toros) — o jaleco parece "body" (ponto fraco já registrado no `STATE.md`).
- **Ainda NÃO tem** o rosto v3, mãos com dedos, cabelo em mechas, textura, roupa com caimento, tênis do Zeca/Pipo.

### Sugestão de sequência (o mesmo caminho da Vó Nena e do Pipo; confirmar com o Tulio)
1. Ler `Lupa-model-sheet.png`, listar diferenças (rosto, cabelo, jaleco, óculos, calça, sapatos).
2. **Rosto v3** (`face='v3'`) com cor de íris/lábios dela; óculos finos adequados; cabelo em mechas (`hair_strands.py`, nova função como `build_hair_pipo2`/`build_hair_nena`).
3. **Jaleco** de verdade (abertura frontal, lapela, bolsos, punhos, caimento), usando `_ring_mesh` e deformação das cascas (ver `zeca_roupa.py`).
4. **Mãos com dedos** (`hands='fingers'`), **sapatos**.
5. Exportar GLB e conectar ao Remotion só **depois da aprovação**.

## 4. Biblioteca que já existe (reutilizar)
| Arquivo (`my-film\blender\`) | O que faz |
|---|---|
| `lib.py` | peças, rig (ossos + vertex groups), cena de render (`setup_scene`, `render_views`, `stitch`) |
| `humans_v2.py` | constrói os humanos: `CHARS` (parâmetros), `build(P)`, `skin_body`, `_ring_mesh`, `*_extra` por personagem |
| `face_v3.py` | rosto novo: olhos amendoados com pálpebra/cílios, nariz suave, lábios com volume, boca aberta, rugas (`wrinkles`), sobrancelhas (`brow_arch`) etc. Parâmetros no `CHARS`: `eye_scale, nose_scale, lip_scale, mouth_w, head_bevel, plate_k, cheek_scale, iris, blush, lipline, lip_up, lip_lo, dimples, lowerlid, mouth_r` |
| `hair_strands.py` | cabelo em mechas: `build_hair` (Nico), `build_hair_nena`, `build_hair_pipo`, `build_hair_pipo2` (mechas grossas + cachos, com `hair_vol`) |
| `hands_fingers.py` | mãos com dedos (cadeias Skin+Subsurf unidas); `hands='fingers'`, `hand_scale`, `arm_r` |
| `knit.py` | textura de tricô procedural (cor+normal), `knit=True` |
| `nena_poncho.py` | poncho em malha única ajustada ao corpo (raycast) |
| `zeca_roupa.py` | exemplo de **recortes e caimentos** (deformação + gola, barras, cós, cordão) |
| `prep_tenis_zeca.py` + `out/tenis_zeca.blend` | tênis do Zeca extraído para reuso; função `import_tenis_zeca` em `humans_v2.py` |
| `nico_face_lab.py`, `nena_preview.py`, `pipo_preview.py` | scripts de prévia (ficha + close-ups); copie um para a Lupa |
| `kit_*.py` | kit de cenário (maca, monitor, sala, centro cirúrgico) |

## 5. Estado dos personagens (resumo)
- **Nico v3** (`out/nico_v3.blend`): **APROVADO**; falta exportar GLB e conectar no Remotion.
- **Vó Nena** (`out/nena_atual.blend` = `nena_v3.blend`; GLB `public/cast3d/nena_v3.glb` exportado, 5,4 MB): rosto v3 com rugas leves, poncho em tricô, cabelo cheio com coque, mãos com dedos, corpo mais baixo (~1,33 m). Pontos fracos: cabelo ainda "capacete", mãos lisas, barriga escondida pelo poncho. Não testada no Remotion.
- **Zeca** (`out/zeca_roupa.blend`; vem de `Desktop\Zeca-fala.blend`, feito pelo Tulio no Codex): expressão feliz assada, bochechas/sardas, roupa solta com barras e gola, tênis detalhados, mãos com dedos, boca de fala própria. Faltam: rosto v3 completo (sem pálpebra/cílios), bolsos, exportação.
- **Pipo** (`out/pipo_novo.blend`): macacão de verdade (peitilho, alças, botões, cós), mangas com punhos, short com barras dobradas, rosto infantil (nariz/boca pequenos, sobrancelha arqueada), cabelo volumoso com franja e cachos, mãos pequenas com dedos, **tênis do Zeca** recolorido (creme + laranja). Pontos fracos: cabelo sem brilho/fios soltos e franja regular ("coroa"), boca é traço fino, cadarços pouco visíveis.
- **Pixel** (`out/pixel_sem_coleira.blend`): removidas a coleira (que parecia uma haste ligando cabeça e tronco) e a plaquinha. Nada mais mudou.
- **Lupa**: ver seção 3.

## 6. Pendências gerais abertas
- Exportar GLBs novos (`blender/export_glb.py -- nome`) e conectar em `src/brand/Cast3D.tsx` (+ `expressions.ts` com os morphs `oh`, `ee`, `cheeks`, `mbp`, `oo`). Só com aprovação do Tulio.
- Padrão multi-plataforma (roteiro mestre em beats com níveis, HUD próprio, cartão final, janela circular, volume-alvo) — ainda só no papel (`DEFINICOES-DO-PROJETO.md` §4 e `my-film\brand\referencias.md`).
- Kit de cenário: faltam paciente com campo cirúrgico, instrumentos, UTI/ambulância, corpo em camadas, kit micro, exportar GLB do cenário.
- Pendências editoriais de `STATE.md` (revisão médica ep. 03/04, "Uso de IA", INPI, skills `remotion-*` duplicadas).
- Documentos: manter `DEFINICOES-DO-PROJETO.md` atualizado a cada etapa (seções 8.x).

## 7. Primeira mensagem sugerida para a nova sessão
"Leia `Films\HANDOFF-SESSAO-LUPA.md` e continue: vamos fazer as mudanças visuais da Lupa. Antes de mexer, abra a Lupa no Blender (só ela) e compare com `Lupa-model-sheet.png`."
