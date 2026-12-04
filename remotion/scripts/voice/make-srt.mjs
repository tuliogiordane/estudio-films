// Generates an .srt from a narration JSON + its voice manifest.
// Run: node scripts/voice/make-srt.mjs --narration episodes/03-stent/02-roteiro.json --manifest public/voice/stent/manifest.json --lang pt --out ../Shorts/Stent-roteiro-dublagem-PT.srt
// Timing mirrors src/reels/reelsTimeline.ts: each line starts LEAD frames after its slot start.
import fs from "node:fs";
import path from "node:path";

const arg = (n, d) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const ROOT = process.cwd();
const narration = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg("narration", "src/reels/narration.json")), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg("manifest", "public/voice/manifest.json")), "utf8"));
const lang = arg("lang", "pt");
const out = path.resolve(ROOT, arg("out", `${lang}.srt`));

const FPS = 30, CPS = 15, PAD = 0.35, MIN = 2.6, LEAD = 4;
const ts = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, w) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000), 2)}:${p(Math.floor(ms / 60000) % 60, 2)}:${p(Math.floor(ms / 1000) % 60, 2)},${p(ms % 1000, 3)}`;
};

let cursor = 0, n = 0, lines = [];
for (const b of narration.beats) {
  const sec = Math.max(MIN, Math.max(b.pt.length, b.en.length) / CPS + PAD) + (b.slotExtra ?? 0);
  const len = Math.round(sec * FPS) + LEAD;
  const dur = manifest[lang]?.[b.id]?.duration;
  if (dur == null) throw new Error(`Sem duração no manifest para ${lang}/${b.id}`);
  const start = (cursor + LEAD) / FPS;
  lines.push(`${++n}\n${ts(start)} --> ${ts(start + dur)}\n${b[lang]}\n`);
  cursor += len;
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join("\n"));
console.log(`${n} legendas -> ${out}`);
