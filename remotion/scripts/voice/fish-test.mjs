// Teste de vozes do Fish Audio (autorizado pelo Tulio em 2026-12-03). NÃO altera o gerador de voz atual.
// Usa SEMPRE o modelo gratuito "s3-pro-free" (teste e desenvolvimento): estes áudios não são para publicar.
// A chave vem da variável de ambiente FISH_API_KEY e nunca é escrita em tela nem em arquivo.
//
//   node scripts/voice/fish-test.mjs list                      → lista vozes em português (filtro "licensed")
//   node scripts/voice/fish-test.mjs gen lupa=<id> nena=<id> nico=<id>
// Saída: public/voice/fish-teste/<quem>.mp3 + <quem>.words.json (mesmo formato do gerador atual)

import fs from "node:fs";
import path from "node:path";

const MODEL = "s3-pro-free"; // não trocar: os modelos pagos gastam crédito
const API = "https://api.fish.audio";
const key = process.env.FISH_API_KEY?.trim();
if (!key) {
  console.error("FISH_API_KEY não encontrada.");
  process.exit(1);
}
const auth = { Authorization: `Bearer ${key}` };
const [cmd, ...rest] = process.argv.slice(2);

const fail = async (res) => {
  const body = (await res.text()).slice(0, 300).replaceAll(key, "***");
  console.error(`Erro HTTP ${res.status}: ${body}`);
  process.exit(1);
};

if (cmd === "list") {
  for (const licensed of [true, false]) {
    const q = new URLSearchParams({ page_size: "40", language: "pt", sort_by: "score", licensed: String(licensed) });
    const res = await fetch(`${API}/model?${q}`, { headers: auth });
    if (!res.ok) await fail(res);
    const j = await res.json();
    console.log(`\n== licensed=${licensed}: ${j.total} vozes`);
    for (const m of j.items ?? []) {
      console.log(`${m._id} | ${m.title} | ${(m.languages ?? []).join(",")} | ${(m.tags ?? []).slice(0, 8).join(",")} | lic=${m.licensed}`);
    }
    if (licensed && (j.items ?? []).length >= 6) break;
  }
} else if (cmd === "idosa") {
  // procura vozes femininas idosas: por etiqueta e por palavra no título/descrição, com e sem o filtro "licensed"
  const seen = new Map();
  const queries = [{ tag: "old" }, { tag: "elderly" }, { title: "idosa" }, { title: "avó" }, { title: "vovó" }, { title: "vó" }, { title: "senhora" }, { title: "velha" }, { title: "grandma" }];
  for (const licensed of [true, false]) {
    for (const extra of queries) {
      const q = new URLSearchParams({ page_size: "40", language: "pt", sort_by: "score", licensed: String(licensed), ...extra });
      const res = await fetch(`${API}/model?${q}`, { headers: auth });
      if (!res.ok) await fail(res);
      for (const m of (await res.json()).items ?? []) {
        const tags = m.tags ?? [];
        if (tags.includes("male") || seen.has(m._id)) continue;
        seen.set(m._id, `${m._id} | lic=${licensed || m.licensed} | ${m.title} | ${tags.slice(0, 7).join(",")} | usos=${m.task_count} | autor=${m.author?.nickname} | ${(m.description ?? "").replace(/\s+/g, " ").slice(0, 110)}`);
      }
    }
  }
  const all = [...seen.values()];
  console.log(`${all.length} candidatas\n` + all.slice(0, 60).join("\n"));
} else if (cmd === "one") {
  // uma fala, várias vozes: one <quem> <id> [<id> ...]  → public/voice/fish-teste/<quem>-<id curto>.mp3
  const [who, ...voices] = rest;
  const text = { lupa: "Imagina trocarem uma lente dentro do seu olho, com você acordado.", nena: "Acordada? Trocar uma lente? Me explica isso direitinho." }[who];
  const out = path.join(process.cwd(), "public", "voice", "fish-teste");
  fs.mkdirSync(out, { recursive: true });
  for (const id of voices) {
    const res = await fetch(`${API}/v1/tts`, { method: "POST", headers: { ...auth, "Content-Type": "application/json", model: MODEL }, body: JSON.stringify({ text, reference_id: id, format: "mp3", mp3_bitrate: 128, latency: "normal", language: "pt-BR" }) });
    if (!res.ok) await fail(res);
    const file = path.join(out, `${who}-${id.slice(0, 6)}.mp3`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log(file);
  }
} else if (cmd === "gen") {
  const lines = {
    lupa: "Imagina trocarem uma lente dentro do seu olho, com você acordado.",
    nena: "Acordada? Trocar uma lente? Me explica isso direitinho.",
    nico: "Ah, então a janelinha da Vó embaçou!",
  };
  const ids = Object.fromEntries(rest.map((a) => a.split("=")));
  const out = path.join(process.cwd(), "public", "voice", "fish-teste");
  fs.mkdirSync(out, { recursive: true });
  for (const [who, text] of Object.entries(lines)) {
    if (!ids[who]) continue;
    const res = await fetch(`${API}/v1/tts/stream/with-timestamp`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json", model: MODEL },
      body: JSON.stringify({ text, reference_id: ids[who], format: "mp3", mp3_bitrate: 128, latency: "normal", normalize: true, language: "pt-BR" }),
    });
    if (!res.ok) await fail(res);
    const audio = [];
    const snap = new Map(); // último alinhamento de cada trecho
    for (const line of (await res.text()).split("\n")) {
      if (!line.startsWith("data:")) continue;
      const ev = JSON.parse(line.slice(5).trim());
      if (ev.audio_base64) audio.push(Buffer.from(ev.audio_base64, "base64"));
      if (ev.alignment) snap.set(ev.chunk_seq, { off: ev.chunk_audio_offset_sec ?? 0, ...ev.alignment });
    }
    const words = [...snap.keys()]
      .sort((a, b) => a - b)
      .flatMap((k) => snap.get(k).segments.map((s) => ({ t: snap.get(k).off + s.start, d: s.end - s.start, text: s.text })));
    const last = words.at(-1);
    const buf = Buffer.concat(audio);
    fs.writeFileSync(path.join(out, `${who}.mp3`), buf);
    fs.writeFileSync(path.join(out, `${who}.words.json`), JSON.stringify({ text, duration: last ? Math.round((last.t + last.d) * 1000) / 1000 : null, words }, null, 1));
    console.log(`${who}: ${buf.length} bytes, ${words.length} palavras com tempo, voz ${ids[who]}`);
  }
} else {
  console.error("Uso: node scripts/voice/fish-test.mjs list | gen lupa=<id> nena=<id> nico=<id>");
  process.exit(1);
}
