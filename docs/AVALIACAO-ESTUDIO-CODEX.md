# Avaliação do Estúdio-Films-Codex (2026-12-02)

Pasta analisada: `C:\Users\Tulio\Desktop\Utilidades\Estudio-Films-Codex`. Base da comparação: `Films\my-film`.
Feito por leitura de arquivos e `diff`. Não instalei nem executei nada do Estúdio.

## 1. O que o Estúdio é hoje

| Parte | Conteúdo | Situação |
|---|---|---|
| `remotion/` (79 MB) | Cópia do `my-film`: `src`, `brand`, `public` (GLBs, vozes, sfx), `scripts`, `config`, `episodes`, `sources`. | **Idêntica ao `my-film` agora** (diff vazio em src, brand, public, scripts, config, episodes, sources). Sem `node_modules`. |
| `motor-utilidades/` (7,8 MB) | Motor Three.js no navegador, com render por puppeteer e ffmpeg. 11 personagens genéricos, 20 animações, 57 itens de cenário, voz Kokoro/Whisper ou ElevenLabs, storyboard em JSON. | Separado. Nunca rodou com o elenco de Films. |
| `modelos/`, `ferramentas/` | Briefing e **roteiro mestre** (beats com tier 1, 2 ou 3), `novo-projeto`, `validar`, `gerar-versao`. | Funciona só como estrutura de dados. Não gera vídeo. |
| `docs/`, `AGENTE.md` | Fluxo, arquitetura, custos e voz, verificação. | Boa base; já assume que a Lupa fala e traz as vozes definidas. |
| `historico/` | Versões anteriores de `cast.json`, `speech-test.mjs`, `AGENTE.md` e `custos-e-voz.md`. | Boa prática: guarda o que foi trocado. |

A afirmação de que o projeto original foi aprovado em retenção e monetização vem de você. Não vi dados, então não a verifiquei.

## 2. Vale a pena estruturar por lá?

**Sim, para a camada editorial. Não para os dois motores juntos.**

O que o Estúdio tem de melhor que o `my-film` hoje:
- **Roteiro mestre com tiers.** Um mesmo roteiro gera Short (tier 1), Reels (1+2) e longo (1+2+3). Isso resolve o item "padrão multi-plataforma" do nosso roadmap.
- **Briefing padronizado e validador** de estrutura (ids repetidos, texto PT/EN ausente, conteúdo de exemplo esquecido).
- **Catálogo consultável** dos assets (`catalog.json`, `RESUMO.md`). Nós não temos um equivalente para o elenco e os cenários.
- **Guias de roteiro** (`roteiro-viral.md`) e de pós-produção (`postagem.md`).
- Estrutura com `projetos/<nome>/`, que separa o episódio do motor.

O que não vale juntar agora: o motor Three.js. Ele tem outro relógio, outro rig e outro formato de cena. O próprio `docs/arquitetura.md` diz que não há adaptador comprovado, e eu concordo.

## 3. Riscos de conflito

1. **Duas cópias vivas do mesmo código (o maior risco).** Hoje são idênticas. Na próxima alteração em `my-film`, ou no Estúdio, elas se separam. A documentação diz que a cópia não se atualiza. Já ocorreu um ciclo disso hoje (as vozes foram para o Estúdio depois de criadas aqui).
2. **O Estúdio não tem várias coisas que só existem em Films:** `CLAUDE.md` (regras do canal), `STATE.md`, a skill `.claude/skills/novo-video`, a pasta `blender/` com os `.blend` e scripts de exportação, `DEFINICOES-DO-PROJETO.md` (só uma cópia de referência, que envelhece) e os `.blend` dos kits.
3. **Dois conjuntos de regras para a IA:** `CLAUDE.md` (que usa Haiku, Sonnet e Opus via `equipe.json`) e `AGENTE.md` (escrito para outro agente). Hoje concordam, mas vão divergir.
4. **Dois esquemas de roteiro:** o `roteiro.json` do Estúdio e o `02-roteiro.json` e `04-decupagem.json` do pipeline daqui.
5. **Scripts destrutivos no motor de Utilidades:** `render.mjs:100`, `empacotar.mjs:18,49` e `instalar.mjs:71` usam `rmSync`. Quebram a regra de nunca apagar. O `AGENTE.md` já avisa para não rodar.
6. **Regras de roteiro viral contra clareza médica.** O `roteiro-viral.md` pede gancho a cada 8–12 s, reviravolta e pergunta final. Isso vale para temas leves; em cirurgia pode conflitar com "câmera estável" e "sem inventar etapas". O Estúdio já trata como recomendação; mantenha assim.
7. **Pasta `Films\Codex\` com 3 subpastas** (`Projeto-adaptado-Utilidades-Films`, `Atualizacao-estudio-2026-12-02`, `Teste-Nico-Utilidades`). Não comparei com o Estúdio, mas sugere uma terceira cópia.
8. **Voz:** ElevenLabs é pago e não deve ser usado sem a sua autorização. Kokoro exige Python 3.9–3.12, que o diagnóstico não achou. Mantenha o Edge neural, que já está validado.

## 4. Recomendações (em ordem)

1. **Uma só fonte da verdade para o código Remotion.** Escolha onde ele mora e o outro lado vira referência (nunca apagar, só marcar como arquivo). Minha sugestão: o Estúdio como casa única, com `my-film` movido para lá em vez de copiado. Antes, é preciso trazer `CLAUDE.md`, `STATE.md`, `.claude/skills` e `blender/`.
2. **Um único conjunto de regras.** `CLAUDE.md` e `AGENTE.md` fundidos (`AGENTE.md` por cima, `CLAUDE.md` apontando para ele), mantendo a regra de perguntar primeiro formato e plataforma.
3. **Unificar o roteiro.** Estender o `roteiro.json` do Estúdio com `cenario` (`cenario_sala_v1`, `cenario_centro_v1`), `quemFala`, `expressao`, `pose` e `zoomLupa`, para o roteiro mestre virar a entrada do pipeline de episódios.
4. **Gerar um catálogo do elenco** no formato do `catalog.json`: id, versão, papel, voz, expressões, adereços escondíveis e limites testados (como as medidas da maca). Hoje essa informação está espalhada entre `cast.json`, `Cast3D.tsx` e `DEFINICOES`.
5. **Validador com checagem de elenco e voz:** barrar ids de modelo antigos (`nico`, `lupa_v2` etc.) e falas de personagem sem voz definida.
6. **Integrar o motor Utilidades só depois**, como piloto isolado. Uma cena de um nicho que não é saúde (obra, cidade) serve de teste, porque o acervo de cenário dele é de construção e cidade, sem sala cirúrgica.
7. **Mudar o padrão das saídas:** `projetos/<nome>/render/` com nome novo a cada versão, para não sobrescrever aprovados (`remotion.config.ts` hoje permite sobrescrever).

## 5. Modelos daqui e para que cada um está pré-configurado

Fonte: `brand/cast.json`, `src/brand/Cast3D.tsx`, `DEFINICOES-DO-PROJETO.md` e os testes feitos nesta sessão.

| Modelo (id) | Papel | Voz-base | Pré-configurado para | Testado |
|---|---|---|---|---|
| `nico_v4` | O espectador e paciente. | Antonio +12% | Deitado na maca (cabeça no travesseiro, encosto ~19°), 12 expressões, fala. | Maca, expressões e fala. |
| `lupa_v3` | Head doctor: explica cada etapa em detalhe e é a guia que revela o que está escondido. | Thalita, sem ajuste de tom | Falar. A **lupa dela faz o efeito de zoom** no paciente, no procedimento ou nos órgãos. Tem as peças `GLASS_SCREEN_V3` e `LUPA_V3_HAND`. Trajes: jaleco (saúde), capacete, moletom. | Maca (a lupa some quando deitada), expressões, fala. O efeito de zoom ainda **não foi feito**. |
| `nena_v4` | Vó Nena: calma, tradição, histórias. | Francisca −8%, tom −10% | Fala calma. A idade vem do roteiro, não do som. Maca (encosto quase plano). | Maca, expressões, fala. |
| `pipo_v3` | A criança de 6 anos, que pergunta por quê. | Thalita +10%, tom +22% | Balão do modelo escondido na maca; entra o `BalaoHelio` amarrado na grade. Maca (encosto quase plano). | Maca, expressões, fala. O balanço do balão só foi visto em quadros isolados. |
| `zeca_v3` | O jovem irreverente, que nunca fica sério. | Antonio +20%, tom +12% | Rosto sempre sorridente. Skate escondido na maca e encostado no armário. Encosto ~13°. | Maca, expressões, fala. |
| `pixel_v2` | Cachorro mascote, sem fala. | Sem voz (sons) | Reage por som e gesto. | **Não testado na maca nem nesta sessão.** |
| `maos` | As Mãos: a equipe cirúrgica aparece só como mãos enluvadas. | Sem voz | Instrumentos e gestos precisos. | Não testado hoje. |
| `organs` | Órgãos para o zoom anatômico. | — | Cortes e zoom pela lupa. | Não testado hoje. |
| `cenario_sala_v1` | Sala cirúrgica. | — | Maca com encosto regulável; câmera e luzes de teste. | Sim (`CenaMaca`). |
| `cenario_centro_v1` | Centro cirúrgico. | — | Cenário amplo. | Só um quadro de teste. |

Versões antigas (`nico`, `nico_v2`, `lupa`, `lupa_v2`, `nena`, `nena_v2`, `nena_v3`, `pipo`, `pipo_v2`, `zeca`, `zeca_v2`, `pixel`) são legado. Os personagens de blocos (`Crew.tsx`) foram substituídos pelos 3D.

Os 11 personagens do motor Utilidades (`construtor`, `engenheiro`, `homem`, `mulher`, `velhinha` etc.) são genéricos e têm outro esqueleto. **Não substituem o elenco de Films.**

## 6. O que eu não conferi

- Não instalei dependências nem rodei o motor de Utilidades ou o Remotion do Estúdio.
- Não comparei `Films\Codex\Projeto-adaptado-Utilidades-Films` com o Estúdio nem assisti `Teste-Nico-Utilidades`.
- Não verifiquei os dados de monetização do projeto de origem.
- A coluna "Testado" reflete só o que fizemos nesta sessão.
