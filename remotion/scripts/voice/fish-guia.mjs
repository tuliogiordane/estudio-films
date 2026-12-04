// Voz-GUIA de um episódio com uma voz por personagem (Fish Audio), para medir tempos na decupagem.
// Usa SEMPRE o modelo gratuito "s3-pro-free" (teste e desenvolvimento): não é a locução final.
// A chave vem de FISH_API_KEY e nunca é escrita em tela nem em arquivo. Não altera o gerador atual.
//
//   node scripts/voice/fish-guia.mjs episodes/05-catarata/02-roteiro.json public/voice/catarata-guia
//
// Saída: <out>/pt/<beat>.mp3 + <beat>.words.json + <out>/manifest.json
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const MODEL = "s3-pro-free"; // não trocar: os modelos pagos gastam crédito
const key = process.env.FISH_API_KEY?.trim();
if (!key) {
  console.error("FISH_API_KEY não encontrada.");
  process.exit(1);
}
const [roteiro, out] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(roteiro, "utf8"));
const dir = path.join(out, "pt");
fs.mkdirSync(dir, { recursive: true });
const manifest = { pt: {} };

for (const b of r.beats) {
  const voz = r.vozesFishEscolhidas?.[b.quem]?.id;
  if (!voz) throw new Error(`beat ${b.id}: sem voz para "${b.quem}"`);
  const file = path.join(dir, `${b.id}.mp3`);
  const wordsFile = path.join(dir, `${b.id}.words.json`);
  // já gerado com o mesmo texto e voz: não pede de novo
  let cache = null;
  try { cache = JSON.parse(fs.readFileSync(wordsFile, "utf8")); } catch {}
  if (!(cache?.text === b.pt && cache?.voice === voz && fs.existsSync(file))) {
    const res = await fetch("https://api.fish.audio/v1/tts/stream/with-timestamp", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", model: MODEL },
      body: JSON.stringify({ text: b.pt, reference_id: voz, format: "mp3", mp3_bitrate: 128, latency: "normal", normalize: true, language: "pt-BR" }),
    });
    if (!res.ok) {
      console.error(`Erro HTTP ${res.status} em ${b.id}: ${(await res.text()).slice(0, 300).replaceAll(key, "***")}`);
      process.exit(1);
    }
    const audio = [];
    const snap = new Map(); // último alinhamento de cada trecho
    for (const line of (await res.text()).split("\n")) {
      if (!line.startsWith("data:")) continue;
      const ev = JSON.parse(line.slice(5).trim());
      if (ev.audio_base64) audio.push(Buffer.from(ev.audio_base64, "base64"));
      if (ev.alignment) snap.set(ev.chunk_seq, { off: ev.chunk_audio_offset_sec ?? 0, ...ev.alignment });
    }
    const words = [...snap.keys()]
      .sort((a, c) => a - c)
      .flatMap((k) => snap.get(k).segments.map((s) => ({ t: snap.get(k).off + s.start, d: s.end - s.start, text: s.text })));
    fs.writeFileSync(file, Buffer.concat(audio));
    cache = { text: b.pt, voice: voz, words };
  }
  const duration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
  const first = cache.words[0]?.t ?? 0;
  const last = cache.words.at(-1);
  const speechEnd = last ? last.t + last.d : duration;
  const round = (n) => Math.round(n * 1000) / 1000;
  fs.writeFileSync(wordsFile, JSON.stringify({ ...cache, duration: round(duration) }, null, 1));
  manifest.pt[b.id] = { quem: b.quem, duration: round(duration), fala: [round(first), round(speechEnd)], palavras: cache.words.length };
  console.log(`${b.id.padEnd(18)} ${b.quem.padEnd(5)} arquivo ${duration.toFixed(2)} s  fala ${first.toFixed(2)}–${speechEnd.toFixed(2)}  ${cache.words.length} palavras`);
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
}
const soma = Object.values(manifest.pt).reduce((s, m) => s + m.duration, 0);
console.log(`Total de áudio: ${soma.toFixed(2)} s`);
