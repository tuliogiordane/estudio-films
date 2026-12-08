# Vozes candidatas na ElevenLabs (pesquisa de 2026-12-08)

Como foi feito: biblioteca de vozes da conta do Tulio, filtro Português + sotaque brasileiro (1.074 vozes), ordenada por uso nos últimos 7 dias, mais buscas por "funny", "humor", "viral", "energetic", "cartoon", "elderly", "old". Nada foi gerado nem gasto. **Não consigo ouvir:** a seleção abaixo vem da descrição de cada voz e da popularidade. A decisão final é do ouvido do Tulio (os previews da biblioteca são grátis).

## O que as vozes reprovadas tinham em comum
Eram vozes de narração calma. O canal precisa do oposto: ritmo de Shorts, ênfase nas palavras-chave e timing de piada.

## Lupa (apresentadora curiosa e didática, 17 das 20 falas)
Prioridade: voz feminina jovem, "explicativa", feita para redes sociais.
1. **Roberta - Smooth and Confident**: jovem, amigável, "social media", "relaxed and explanatory vibe". Está entre as mais usadas.
2. **Raquel - Expressive and Energetic**: jovem, forte, amigável, tom explicativo.
3. **Teresinha - Energetic Teacher**: clara, entusiasmo natural, "educational tutorials, reels".
4. **Saira - Young influencer voice**: voz de influenciadora para vídeo viral de ritmo rápido. (Confirmar no preview que o sotaque é brasileiro.)
5. Reserva: **Emanuelly - Brazilian Content Creator** (energia alta, mas pensada para fitness).

## Nico (malandro engraçado; só duas piadas, "Ah, então a janelinha da Vó embaçou!" e "Sem ponto? A Vó ia querer costurar isso!")
Prioridade: voz masculina jovem com humor e timing, de fala curta.
1. **Micael - Narrator**: jovem, animada, "emoção, suspense e um toque de humor", "ideal para Shorts e vídeos animados".
2. **Marcio - Viral Hook Narrator**: "upbeat, fast-paced", otimizada para ganchos virais.
3. **Jonas**: voz jovem "cartoonish and animated", combina humor e emoção.
4. **Lax - Funny, Sarcastic and Smooth**: o nome já diz humor sarcástico (a descrição fala em notícia; ouvir antes).
5. Reserva: **Witalo Guimarães** (curiosidades, entonação variada), **Zel - Anime Character** (expressiva).

## Vó Nena (idosa carinhosa; 1 fala)
1. **Edna - Warm, Motherly and Calm**: "senhora idosa, voz calorosa e amigável". É a mais adequada.
2. Reserva: **Cecilia - Wise, Warm & Unhurried** (madura e acolhedora, mas lenta demais para a fala da Vó).
- Não encontrei opção de voz de avó cômica. Se a Edna não agradar, dá para criar uma no **Voice Design** da própria ElevenLabs ("avó brasileira, calorosa e gentil"), que o site sugere.

## Outros personagens do elenco (episódios futuros)
- **Pipo (criança):** Nandinha - Sweet Brazilian Youth (animações e cartoons).
- **Zeca:** definir o perfil antes de buscar.

## O que ainda não está confirmado
- Licença comercial de cada voz da biblioteca (há dono da voz, que pode retirá-la). Olhar o cartão de cada voz antes de fixar.
- Se o modelo `eleven_v3`/v4 está em Beta (fica fora da licença comercial). Muitas vozes dizem "optimized for Multilingual v2", que foi o modelo reprovado; a entonação pode vir mais do modelo e dos parâmetros do que da voz.

## Plano de teste proposto (precisa de autorização e teto de gasto)
- Adicionar as vozes escolhidas em "My Voices" (não gasta créditos; ocupa vagas de voz).
- Lupa: 3 falas representativas (hook, "Ah..." de explicação, CTA) em 3 vozes, ~190 caracteres cada voz.
- Nico: as 2 piadas (~85 caracteres) em 4 vozes.
- Nena: 1 fala (~60 caracteres) em 2 vozes.
- Total ≈ 1.100 caracteres no modelo atual; dobra se testarmos também o v3.
- Depois o Tulio ouve de fone e escolhe 1 voz por personagem.

---

## Rodada de teste 1 (2026-12-08, modelo `eleven_v4`, autorizada com teto de 2.500 créditos)

**Descoberta:** as vozes reprovadas eram Lupa = Roberta - Smooth and Confident (`RGymW84CSmfVugnA5tvA`), Nico = "Estive mídias sociais" (`YU8EsJtXFMyKMxYtheDk`) e Vó Nena = Edna (`FrCDCQwye0euHmliGxP9`), todas no modelo `eleven_multilingual_v2`, que **não aceita marcas de emoção**. O `eleven_v4` (documentação: "most emotive", sem rótulo Beta/Alpha) aceita marcas como `[curious]`, `[amused]`, `[mischievously]`. Por isso o teste inclui a Roberta de novo, como controle do modelo.

Plugin ElevenLabs instalado no Claude Code (MCP): lista vozes e gera pelo quadro `wnmGectQYIljwxeNzz75` na conta. Custo: 1.087 créditos de 2.500 autorizados.

| Personagem | Voz | voice_id | Créditos |
|---|---|---|---|
| Lupa | Raquel - Expressive and Energetic | GDzHdQOi6jjf8zaXhCYD | 205 |
| Lupa | Teresinha - Energetic Teacher | zgJtwLCCTv9gwvuazaOj | 205 |
| Lupa (controle) | Roberta, agora no v4 | RGymW84CSmfVugnA5tvA | 205 |
| Nico | Micael - Narrador | DDQwwYQ5htFHhLVJu0HS | 116 |
| Nico | Marcio - Viral Hook Narrator | plASsyS7JE6GCAvx9uIc | 116 |
| Nico | Jonas - Dinâmico, Animado, Amigável | wTABSOIKENuRDeLiHYDF | 116 |
| Vó Nena | Edna, agora no v4 | FrCDCQwye0euHmliGxP9 | 124 |

Textos: Lupa = hook + apresentação + CTA, com `[curious]`, `[excited]`, `[warmly]`. Nico = as duas piadas, com `[amused]`, `[mischievously]` e `[short pause]`. Vó = a fala dela, com `[surprised]`, `[warmly]`.

## Decisão do Tulio (2026-12-08, após ouvir a rodada 1)
- **Lupa = Raquel - Expressive and Energetic** (`GDzHdQOi6jjf8zaXhCYD`): "ótima".
- **Nico = Marcio - Viral Hook Narrator** (`plASsyS7JE6GCAvx9uIc`): "boa".
- **Vó Nena = Edna - Warm, Motherly and Calm** (`FrCDCQwye0euHmliGxP9`): "boa". A mesma voz da v2, que agora funciona no modelo `eleven_v4`.
- Modelo: `eleven_v4`, com marcas de emoção. Falas marcadas em `remotion/episodes/05-catarata/03-locucao-v4-marcas.json`.
- Pendências: Marcio ainda não está em "My Voices" (necessário para a API); Pipo e Zeca sem voz; os tempos por palavra do v4 trazem as marcas como palavras (filtrar).
