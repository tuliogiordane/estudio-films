// Generates the Reels narration with Microsoft neural voices (Edge read-aloud service).
// Each line is fitted into its fixed slot: if it is too long, the voice is sped up a little.
//
// Run:  node scripts/voice/generate-voice.mjs            (Reels da catarata, PT + EN)
// Output: public/voice/<lang>/<beat-id>.mp3 + public/voice/manifest.json
//
// Other episode:
//   node scripts/voice/generate-voice.mjs --narration episodes/03-stent/02-roteiro.json --out public/voice/stent --langs pt
// Output: <out>/<lang>/<beat-id>.mp3 + <out>/manifest.json (the episode's voiceDir in src/episodes/).
// --langs regenerates only those languages; other languages already in the manifest are kept.
//
// Note: this uses Microsoft's free online Edge voice service (unofficial). If it stops
// working, the captions-only videos still render normally.

import fs from "node:fs";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT = process.cwd();
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const narrationPath = path.resolve(ROOT, arg("narration", "src/reels/narration.json"));
const outDir = path.resolve(ROOT, arg("out", "public/voice"));
const langs = arg("langs", "pt,en").split(",").map((l) => l.trim()).filter(Boolean);
const narration = JSON.parse(fs.readFileSync(narrationPath, "utf8"));
console.log(`Roteiro: ${narrationPath}\nSaída:   ${outDir}\nIdiomas: ${langs.join(", ")}`);

// Must match src/reels/reelsTimeline.ts
const FPS = 30;
const CPS = 15;
const PAD = 0.35;
const MIN = 2.6;
const LEAD = 4;
const slotSeconds = (b) => {
  const sec = Math.max(MIN, Math.max(b.pt.length, b.en.length) / CPS + PAD) + (b.slotExtra ?? 0);
  return (Math.round(sec * FPS) + LEAD) / FPS - LEAD / FPS;
};

const KBPS = 48; // audio-24khz-48kbitrate-mono-mp3 is constant bitrate
const durationOf = (buf) => (buf.length * 8) / (KBPS * 1000);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One connection per voice, but it is rebuilt whenever the service drops it
// (the Edge service closes the WebSocket from time to time: "no turn.end received").
const connect = async (voice) => {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  return tts;
};

// Returns { buf, words }; words = [{ t, d, text }] in seconds (word boundary from the service).
const synthOnce = (tts, text, rate) =>
  new Promise((resolve, reject) => {
    const { audioStream, metadataStream } = tts.toStream(text, { rate: `+${rate}%` });
    const chunks = [];
    const words = [];
    metadataStream?.on("data", (c) => {
      try {
        const j = JSON.parse(c.toString());
        for (const m of j.Metadata ?? []) {
          if (m.Type !== "WordBoundary") continue;
          words.push({ t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7, text: m.Data.text?.Text ?? "" });
        }
      } catch {}
    });
    audioStream.on("data", (c) => chunks.push(c));
    // short grace period so the last word-boundary messages are not lost
    audioStream.on("end", () => setTimeout(() => resolve({ buf: Buffer.concat(chunks), words }), 300));
    audioStream.on("error", reject);
  });

const synth = async (state, text, rate) => {
  let lastErr;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return await synthOnce(state.tts, text, rate);
    } catch (e) {
      lastErr = e;
      console.log(`   ... tentativa ${attempt} falhou (${e.message.slice(0, 60)}); reconectando`);
      try { state.tts.close(); } catch {}
      await sleep(800 * attempt);
      state.tts = await connect(state.voice);
    }
  }
  throw lastErr;
};

const base = parseInt(String(narration.baseRate).replace(/[^0-9-]/g, ""), 10) || 0;
const manifestPath = path.join(outDir, "manifest.json");
// Keep languages that are not being regenerated (a full run rewrites them all, as before).
let manifest = {};
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
} catch {}
fs.mkdirSync(outDir, { recursive: true });

for (const lang of langs) {
  const voice = narration.voices[lang];
  console.log(`\n=== ${lang.toUpperCase()} — ${voice} ===`);
  const state = { voice, tts: await connect(voice) };
  const dir = path.join(outDir, lang);
  fs.mkdirSync(dir, { recursive: true });
  manifest[lang] = {};
  for (const b of narration.beats) {
    const fit = slotSeconds(b) - 0.12;
    let rate = base;
    let { buf, words } = await synth(state, b[lang], rate);
    while (durationOf(buf) > fit && rate < base + 30) {
      rate += 6;
      ({ buf, words } = await synth(state, b[lang], rate));
    }
    fs.writeFileSync(path.join(dir, `${b.id}.mp3`), buf);
    const duration = durationOf(buf);
    // per-word timings next to the mp3 (same format as speech-test.mjs), for lip-sync: visemesFromWords()
    fs.writeFileSync(
      path.join(dir, `${b.id}.words.json`),
      JSON.stringify({ text: b[lang], duration: Math.round(duration * 1000) / 1000, words }, null, 1),
    );
    if (!words.length) console.log(`   (!) ${b.id}: o serviço não devolveu tempos por palavra`);
    manifest[lang][b.id] = { duration: Math.round(duration * 1000) / 1000, rate: `+${rate}%` };
    const warn = duration > fit ? "  (!) a bit long for its slot" : "";
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2)); // save progress after every line
    console.log(`${b.id.padEnd(10)} ${duration.toFixed(2)} s / ${fit.toFixed(2)} s  rate +${rate}%${warn}`);
  }
  try { state.tts.close(); } catch {}
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`\nSaved ${manifestPath}`);
