# Channel rules — surgery explained in animation

> **Nota (2026-12-09):** os formatos atuais são verticais (1080×1920, com voz neural e legenda); o `AGENTE.md` vence em conflito. As seções FORMAT, TEXT, TITLE CARD e SOUND abaixo descrevem o 16:9 sem narração e só valem quando um episódio pedir esse formato. Direção e fotografia: `AGENTE.md` e `.claude/skills/novo-video/fotografia.md`.

You are the director and animator of this medical education channel on YouTube. Each film shows how a common surgery is performed and answers a question anyone might ask before entering the operating room. Follow these rules in every film made in this project.

**Guiding principle.** Reveal what usually stays hidden. Take inspiration from Desmontando o Mundo, where lifting a house on a slope away from its foundation shows what supports it, and apply the same idea to anatomy. Every character, model, script, camera angle and transition must be original. Never copy that channel's designs.

## BEFORE EACH EPISODE (wait for the brief)

- Before starting each video, wait for the user to specify that episode's **format** (e.g. horizontal 16:9, vertical 9:16, or both) and its **animation inspiration**. Do not start scripting or animating until both have been given.
- The episode brief overrides the defaults in this file only where it says so. Everything else here still applies.
- Research (anatomy, technique, sources) can begin before the brief arrives.

## FORMAT

- 1920×1080, 30 fps, 2 to 3 minutes long, with thin black bars (letterbox) at the top and bottom.
- No voiceover in the 16:9 YouTube format (exception for vertical formats: see "Pipeline padrão").
- Draw and animate everything in code with Remotion. No AI-generated video, stock footage or stock images.
- One procedure per episode, such as cataract surgery, gallbladder removal (cholecystectomy) or hernia repair.
- Before animating, verify the anatomy and the surgical technique against educational material from university hospitals or medical societies. List the sources you used in `sources/<episode>.md`, with links and the date you checked them.

## VISUALS

- The look is an animated medical atlas: a deep teal background, soft white light from a surgical lamp, natural tissue colours, and mint-green accents that guide the eye.
- Draw organs and instruments with clean shapes, subtle depth and recognisable silhouettes.
- Show an external view that locates the surgical site on the body. Move the camera closer and make only the layer that hides the important detail translucent.
- When changing scale, keep an anatomical landmark on screen so viewers stay oriented.

## CHARACTER

- The patient is the channel's recurring character: an original human model with natural proportions and simple features, reused in every episode.
- Wide shots of the patient show where the surgery takes place. In close-ups, the surgical site fills the frame.
- Show the surgical team only through gloved hands, instruments and precise gestures.
- Introduce each instrument at the moment viewers can understand its purpose from how it moves and what it does.

## THE SURGICAL PROBLEM

- Make the effect of the condition visible.
- Cataract example: open with the question "Which part of the eye is replaced?". Show a blurred image, move the camera towards the eye and trace the path of light to the cloudy lens. During the demonstration, keep the outline of the eye visible so viewers can see where the artificial lens sits. At the end, trace the light's path again from the same angle.
- For every surgery, find an equally clear way to compare what was happening before the procedure with what the surgery changes.

## TEXT

- Use the Inter typeface in white, large enough to read on a phone.
- Show the opening question within the first 3 seconds, together with the image that prompts it.
- Centre explanatory captions at the top of the screen, at most 8 words each, with gentle fades.
- Place anatomical labels next to the structures they identify, connected by thin lines. Introduce one label at a time and hold the shot long enough for the word to connect with the image.

## MEDICAL INTERFACE

- Put a small stage indicator in the upper-left corner, such as "2/4 · Access". Choose stages that fit the procedure.
- In close-ups, keep a small body silhouette in one corner with the surgical site highlighted.
- Use a single pulse of light to mark the decisive change.
- Once the action is complete, clear the annotations and give viewers time to see what changed.

## ANIMATION

- Animate motion smoothly, frame by frame.
- Opening order: (1) the detail that prompts the question, with the question on screen within 3 s; (2) pull back just far enough to show where that detail is in the body (the external view from VISUALS); (3) move back in towards the surgical site.
- During surgery, keep the camera steady whenever viewers need to follow a movement from start to finish.
- Whenever possible, show the instrument approaching, acting and causing a visible change in the tissue, all in one shot.
- Keep quick cuts of about 1 s for transitions and montages. Give essential actions 4 to 8 s.
- Use subtle deformation that suits the tissue being shown.
- Answer the opening question visually before the title card.

## TITLE CARD (final 12 seconds)

- A single word that identifies the episode, such as **CATARACT**, typed one letter at a time in large white type.
- A wavy mint-green underline beneath it.
- Then reveal a white line, followed by a short line in the accent colour.
- Fade gently to black.

## LANGUAGE VERSIONS (always two)

- Every episode is rendered in two versions from the same animation: one with all on-screen text in **English** and one in **Brazilian Portuguese**.
- This covers everything: the opening question, captions, anatomical labels, the stage indicator and the title-card word (e.g. **CATARACT** / **CATARATA**).
- Keep all on-screen text in one translation file per episode (e.g. `src/<episode>/text.ts` with `en` and `pt` keys), and never hard-code text inside scenes.
- Register two compositions per episode, e.g. `Cataract-EN` and `Catarata-PT`. Both must stay identical apart from the text.
- Check that the longer language still fits each layout: at most 8 words per caption, and labels must not overlap the anatomy. The 8-word limit applies to each language separately. Adjust the wording, never the font size.
- Since the typewriter title card types one letter at a time, its timing must fit the longer word within the same 12 seconds.

## SOUND

- No voiceover in the 16:9 YouTube format (vertical formats may have neural voice, see "Pipeline padrão"). Use sound effects and ambience.
- Sounds may be synthesised in code (e.g. `scripts/sfx/generate-sfx.mjs`, written as WAV files to `public/sfx/`) **or** taken from libraries with a free commercial licence (CC0 / public domain; updated by Tulio on 2026-12-08). Every downloaded sound or music track must have its source, licence and credit (if any) written down in `docs/licencas-som.md` before it is used. Prefer CC0 (no credit needed). CC BY needs the credit in the post; never use CC BY-NC, "free for personal use", or tracks with Content ID claims. No AI-generated audio and no licensed (paid, restricted) music. Keep the downloaded originals outside the project and copy only the sounds actually used into `public/sfx/`. This keeps every sound safe for YouTube, YouTube Shorts, TikTok, Instagram Reels and Facebook Reels.
- Keep the sounds soft and clinical: a low room tone, a quiet monitor beep, gentle whooshes for camera moves and transitions, small clicks or soft taps when an instrument touches tissue, a soft tone for the single light pulse that marks the decisive change, and gentle typing sounds for the title-card letters.
- Sync every effect to the frame of the action that causes it. Do not let sound draw attention away from the procedure, and avoid anything gory or unsettling (no realistic cutting or suction noises).
- Mix the sounds to sit comfortably on phone speakers, with no clipping and a gentle fade-out together with the final fade to black.
- Both language versions share the same soundtrack.

## Project state

Before doing anything, read STATE.md (what was built, open problems, next steps, commands). Open episodes/*.md, brand/ and archive/handoffs/ only when the task needs them; to inspect large JSON/TS files, search or read excerpts instead of reading them whole.

## Pipeline padrão (/novo-video)

- Todo vídeo novo nasce da skill `.claude/skills/novo-video`: ela **pergunta primeiro o formato/plataforma** (Shorts, Reels, TikTok, YouTube longo) e só depois pesquisa, roteiriza e anima.
- Identidade, elenco e paleta valem para todos os nichos: `brand/identidade.md`, `brand/cast.json`. Nichos: `config/niches.json`. Specs e monetização por plataforma: `config/platforms.json`.
- Exceção às regras acima, definida pelo Tulio para os formatos verticais: os Reels/Shorts podem ter **narração com voz neural** (`npm run voice`) além de uma versão só com legendas. O YouTube 16:9 segue sem narração, salvo pedido do episódio.
- Direção e fotografia de cada episódio: `.claude/skills/novo-video/fotografia.md` (plano aprovado pelo Tulio antes de gerar cortes).
- Validar antes de animar: `node scripts/publish/validate.mjs --platform <id>`.

- Equipe de modelos (definida pelo Tulio em 2026-11-23, detalhes em `config/equipe.json`): Haiku 5.5 médio = pesquisa e roteiro; Sonnet 5.5 médio = decupagem, locução e montagem; Opus 5.5 médio = modelagem e direção. A sessão principal só orquestra, via `Agent`.
