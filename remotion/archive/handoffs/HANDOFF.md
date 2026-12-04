# HANDOFF — state of the project (written 2026-11-23 from a Claude chat session)

Read this together with CLAUDE.md (channel rules) and episodes/*.md (per-episode briefs).

## The user
- Brazilian, writes in Portuguese — answer in Portuguese. NOT a developer: give any manual step as short, numbered, simple instructions (double-click this file, close that window...).
- Wants a critical partner: point out weak spots, verify facts on the web before stating them, say when unsure.
- Machine: Windows (x64), user folder C:\Users\Tulio\Desktop\Films. Node.js installed. The user runs things by double-clicking .bat files in Films\.
- When asked to delete files, the user declined once — prefer moving to my-film\_to_delete\ instead of deleting.

## What exists
Remotion 4.0.546 project in Films\my-film (React 19, three.js via @remotion/three, @react-three/fiber 9, @remotion/media, @remotion/fonts, msedge-tts).

### Episode 01 — Cataract, YouTube 16:9 (DONE, user approved: "Ficou ótimo")
- Compositions: Catarata-PT, Cataract-EN (1920×1080, 30 fps, 4500 frames = 2:30).
- Code: src/cataract/
  - timeline.ts — every frame range (T), CAPTION_TIMES, LABEL_TIMES. type Timeline = typeof T.
  - tl.tsx — TLProvider/useTL: lets the 3D worlds run on other timelines (used by Reels).
  - text.ts — all EN/PT text (captions ≤ 8 words each language, labels, UI).
  - BlockKit.tsx — blocky toy-style patient (original character; props: shield, glasses, mouth, cloudy, highlight), rooms, glove, lamp, lights.
  - ClinicWorld.tsx (eye chart clinic; intro + recovery), SurgeryWorld.tsx (OR, patient lying, numbing drops, microscope), EyeWorld.tsx (medical-atlas cross-section of the eye: cornea, iris, lens, capsule, retina, optic nerve; keratome, viscoelastic gel, cystotome/capsulorhexis, hydrodissection cannula, phaco probe + fragments, injector + foldable IOL with haptics, light rays cloudy/clear). Worlds accept optional `cam` overrides.
  - Overlays.tsx — captions, stage indicator (1/5…5/5), body-map silhouette, labels with lines, front-view inset, 12 s title card, letterbox.
  - Sound.tsx — synthesized SFX placement. CataractEpisode.tsx — assembles everything.
- Rendered MP4s are in Films\ (Catarata-PT.mp4, Cataract-EN.mp4; also an old 30 s vertical test).
- Research + sources: sources/cataract.md (Iowa EyeRounds, BU Phaco Primer, Columbia, AAO EyeWiki, StatPearls, Mayo, Cleveland, CBO guideline, Einstein…).

### Episode 02 — Cataract, Instagram Reels 9:16 (DONE visually; user said "Ficou ÓTIMO")
- Brief: episodes/02-reels-catarata.md. Inspired by a reference reel (blocky 3D greenhouse video): "você" hook, problem → solution → "mas…" chain, ONE word on screen at a time, yellow tilted callouts for technical terms, HUD meter (VISÃO %), rewind effect, reaction close-up, cut ≈ every 4 s, whoosh/pop SFX, music loop, CTA to comment + send. Copy techniques only, never the reference's characters/designs.
- Code: src/reels/ — narration.json (31 beats: id, scene, pt, en, optional callout + 3D point), reelsTimeline.ts (slot per beat from text length, CPS=15, PAD 0.35 s, LEAD 4 frames; builds TR timeline for the shared worlds), ReelsOverlays.tsx, ReelsEpisode.tsx (scenes per beat, soundtrack, calculateMetadata reads public/voice/manifest.json).
- Compositions: Reels-Catarata-PT-Voz, Reels-Catarata-PT-Legendas, Reels-Cataract-EN-Voice, Reels-Cataract-EN-Captions (1080×1920, ~150 s).
- Dub scripts with exact timings: Films\Reels-Catarata-roteiro-dublagem-PT.srt / -EN.srt.

### Sound
- scripts/sfx/generate-sfx.mjs synthesizes every effect + a music loop into public/sfx/*.wav (no stock audio). `npm run sfx`.

### Fonts
- Inter woff2 bundled in public/fonts (OFL), loaded in src/common/fonts.ts.

## RESOLVED 2026-11-23: neural voice
- Cause: generate-voice.mjs wrote manifest.json only at the very end; the Edge service closed the WebSocket mid-run ("Stream closed before the synthesis completed (no turn.end received)") during the EN pass, the script crashed, no manifest → no voice played. The service itself works from the user's PC.
- Fix: the script now reconnects and retries up to 5 times per line and saves the manifest after every line. `npm run voice` now produces 31 PT + 31 EN mp3 and public/voice/manifest.json. NOT yet re-rendered/listened to.
- Open quality point: many PT lines are sped up +30–42% to fit slots (listed with rate in the log) — may sound rushed; consider longer slots or shorter text.
- Reference-video lessons: episodes/aprendizados-video-referencia.md.

## Added 2026-11-23: automation base
- Skill .claude/skills/novo-video (asks platform FIRST), config/platforms.json + niches.json, brand/identidade.md + cast.json, scripts/publish/validate.mjs (`npm run validate -- --platform youtube-shorts`).
- Covers: src/covers/Cover.tsx + covers.json, `npm run covers` → Films\Capas\<id>-<lang>-<vertical|wide>.png (checked visually for catarata).
- Not built yet: upload.mjs (YouTube API; unverified projects upload as private until audited), analytics report, guide character.
- `npx tsc --noEmit` reports errors only inside _to_delete/ (old moved files); src/ is clean.

## Added 2026-11-23: model team + crew
- Crew approved: Nico, Lupa, Pipo, Vó Nena, Zeca, Pixel (src/brand/Crew.tsx, Guide.tsx; sheets in Films\Marca\).
- /novo-video now orchestrates a model team (config/equipe.json; briefs in .claude/skills/novo-video/papeis/): Haiku medium = research+script, Sonnet medium = shot list+voice+assembly, Opus medium = modelling+direction, with two quality gates. NOT yet run end to end.

## Episode 03 — Stent (Shorts, PT) — DONE technically, NOT published (2026-11-23)
- First end-to-end run of /novo-video with the model team. Files: episodes/03-stent/ (01..07), src/episodes/stent/*, Films\Shorts\Stent-PT-Voz.mp4, Stent-PT-Legendas.mp4, SRT, Films\Capas\stent-pt-*.png.
- Reels engine is now per-episode (src/episodes/index.ts registry; catarata verified pixel-identical). Voice: `npm run voice:stent`; beat field `slotExtra` (seconds) lengthens a slot.
- PENDING before publishing: cardiologist review (balloon→stent order simplified; catheter route simplified; "stent does not prevent infarct" wording; "não pare sozinho"; radial access in Brazil), listen for voice/SFX sync, answer YouTube "AI use" question manually. See 07-postagem.md.
- Known weak spots: wrist close-up flat (gown fills background), hand looks mitten-like, health banner small on phones.
- Cost note: the 9 subagent runs used ~1.8M tokens in total.

## (old) OPEN PROBLEM
- **Neural voice did not come out** in the Reels "Voz/Voice" renders. Voice generator: scripts/voice/generate-voice.mjs (`npm run voice`) using msedge-tts 2.1.1 (unofficial Microsoft Edge read-aloud service; voices pt-BR-AntonioNeural, en-US-AndrewNeural; fits each line into its slot by raising the rate; writes public/voice/<lang>/<id>.mp3 + public/voice/manifest.json). It was never tested (the chat sandbox could not reach Microsoft). Debug on the user's PC: run `npm run voice` in my-film and read the error; check public/voice/ exists; check manifest; check the Audio components in ReelsEpisode.tsx (voice only plays for beats present in the manifest). Fallbacks if the service is blocked: Windows SAPI via PowerShell (offline, robotic) or the user records/dubs using the SRT files.

## Helper .bat files in Films\ (Portuguese UI, UTF-8 with chcp 65001)
- Iniciar preview.bat — npm run dev (Studio at http://localhost:3000). Preview is laggy because of live 3D; final renders are smooth.
- Atualizar projeto.bat — npm install + preview.
- Renderizar videos.bat — renders the YouTube episode (PT + EN) into Films\.
- Gerar Reels.bat — npm install, npm run voice, renders the 4 Reels into Films\Reels\.
- (Setup/Configurar/Start preview .bat are from the initial setup; English duplicates can be ignored.)

## Next episode ideas (ranking given to the user, not yet chosen)
1 Stent/cateterismo (catheter through the wrist to the heart) · 2 Cesárea (layers) · 3 Vesícula por videolaparoscopia · 4 Pedra no rim (litotripsia) · 5 Apendicite · 6 Implante dentário · 7 Miopia a laser (reuses eye model) · 8 Prótese de joelho · 9 Hérnia inguinal. Bariatric left out on purpose (weight/diet sensitivity). Recommended next: stent.
Before each new episode, WAIT for the user's brief (format + animation inspiration) — see CLAUDE.md.

## Verification habit used so far
Render stills with @remotion/renderer to check framing before handing over (labels/captions overlapping, camera cutting the patient, etc.). Run `npx tsc --noEmit` before delivering.
