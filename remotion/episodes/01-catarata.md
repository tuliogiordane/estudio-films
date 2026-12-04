# Episode 01 — Catarata / Cataract

## Brief (from the user)
- Final format: YouTube, horizontal 1920×1080, 30 fps, 2 min 30 s (4500 frames).
- Animation inspiration: blocky, toy-like low-poly 3D (box characters, solid colours, soft shadows, cutaways, bold white captions with dark outline). The block world is mixed with the medical-atlas cross-section of the eye.
- Captions must explain the surgery in detail for a lay audience: keep max 8 words per caption, but use more captions in sequence.
- Transitions between the block world and the atlas are announced in the caption ("Vamos abrir o olho em corte", "Agora, o dia da cirurgia", "Agora, vamos acompanhar por dentro do olho", "E depois da cirurgia?").
- Include: numbing eye drops, recovery at home, before/after with the same eye chart, and the full surgery.
- A 30 s vertical test was made first (Catarata-PT-teste.mp4) — superseded.

## Structure (frames in src/cataract/timeline.ts)
1. Clinic, blurry eye chart + question (0–9 s) → patient → push into the milky pupil.
2. Atlas: cornea, iris, lens, retina; light scatters in the cloudy lens. Stage 1/5.
3. Operating room: patient lying awake, numbing drops. Stage 2/5.
4. Atlas: incision 2–3 mm at the limbus, protective gel, capsule, capsulorhexis (with front-view inset), hydrodissection. Stage 3/5.
5. Phacoemulsification: probe, fragments aspirated, empty intact capsule. Stage 4/5.
6. Folded IOL injected through the same cut, unfolds, haptics hold it, single light pulse; gel removed, cut self-seals. Stage 5/5.
7. Light focused on the retina again; answer caption.
8. Recovery: eye shield, drops, same eye chart now sharp.
9. Title card, 12 s.

## Render
Double-click Films/"Renderizar videos.bat" → Films/Catarata-PT.mp4 and Films/Cataract-EN.mp4.
