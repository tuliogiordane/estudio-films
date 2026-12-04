// Teste de fala (boca sincronizada): gera falas com a voz neural E os tempos de cada palavra (word boundary).
// Rodar: node scripts/voice/speech-test.mjs            (Nico PT + EN)
//        node scripts/voice/speech-test.mjs elenco     (uma fala de cada personagem, PT)
// Saída: public/voice/fala-teste/<id>.mp3 + <id>.words.json  ({ text, duration, words: [{ t, d, text }] } em segundos)
import fs from "node:fs";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT = path.resolve(process.cwd(), "public/voice/fala-teste");
const SETS = {
  nico: [
    { id: "nico-pt", voice: "pt-BR-AntonioNeural", rate: 12, text: "Oi! Eu sou o Nico. Você já pensou no que acontece dentro da barriga numa cirurgia? Vem ver comigo." },
    { id: "nico-en", voice: "en-US-AndrewNeural", rate: 12, text: "Hi! I'm Nico. Have you ever wondered what happens inside your belly during surgery? Come and see." },
  ],
  // vozes de TESTE (só o Nico tem voz definida no canal); tom/velocidade ajustados para cada idade
  elenco: [
    { id: "elenco-nico", voice: "pt-BR-AntonioNeural", rate: 12, pitch: 0, text: "Oi! Eu sou o Nico. Hoje a gente vai descobrir o que acontece numa cirurgia." },
    { id: "elenco-lupa", voice: "pt-BR-ThalitaMultilingualNeural", rate: 8, pitch: 0, text: "Eu sou a Lupa. Com esta lente, eu mostro o que fica escondido." },
    { id: "elenco-nena", voice: "pt-BR-FranciscaNeural", rate: -8, pitch: -10, text: "Ai, meu querido... Eu sou a Vó Nena. Senta aqui, que eu te conto uma história." },
    { id: "elenco-pipo", voice: "pt-BR-ThalitaMultilingualNeural", rate: 10, pitch: 22, text: "Eu sou o Pipo! E por quê? Por quê? Por quê?" },
    { id: "elenco-zeca", voice: "pt-BR-AntonioNeural", rate: 20, pitch: 12, text: "E aí, galera! Zeca na área. Segura essa, que lá vem piada!" },
    { id: "elenco-pixel", voice: "pt-BR-ThalitaMultilingualNeural", rate: 0, pitch: 30, text: "Au! Au au!" },
  ],
  // fala de cada personagem deitado na maca (teste Fala-Maca; Pixel fora). Vozes de TESTE, mesmos ajustes do set "elenco".
  maca: [
    { id: "maca-nico", voice: "pt-BR-AntonioNeural", rate: 12, pitch: 0, text: "Oi, eu sou o Nico. Hoje eu sou o paciente, e estou bem confortável nesta maca." },
    { id: "maca-lupa", voice: "pt-BR-ThalitaMultilingualNeural", rate: 8, pitch: 0, text: "Eu sou a doutora Lupa, chefe da equipe. Agora eu vou explicar cada etapa com muito cuidado." },
    { id: "maca-nena", voice: "pt-BR-FranciscaNeural", rate: -8, pitch: -10, text: "Ai, meu querido, eu fico bem quietinha. A doutora cuida de tudo." },
    { id: "maca-pipo", voice: "pt-BR-ThalitaMultilingualNeural", rate: 10, pitch: 22, text: "Eu sou o Pipo! Esta cama é gigante! E por que ela sobe e desce? Por quê?" },
    { id: "maca-zeca", voice: "pt-BR-AntonioNeural", rate: 20, pitch: 12, text: "E aí, galera! Zeca na maca! Se eu rir durante a cirurgia, a culpa é da piada!" },
  ],
  // alternativa para comparar: Vó Nena ainda mais grave e lenta
  nena2: [
    { id: "elenco-nena-grave", voice: "pt-BR-FranciscaNeural", rate: -24, pitch: -30, text: "Ai, meu querido... Eu sou a Vó Nena. Senta aqui, que eu te conto uma história." },
  ],
};
const set = process.argv[2] ?? "nico";
const LINES = SETS[set];
const sgn = (n) => (n >= 0 ? `+${n}` : `${n}`);

fs.mkdirSync(OUT, { recursive: true });
for (const l of LINES) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(l.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  const opts = { rate: `${sgn(l.rate)}%` };
  if (l.pitch) opts.pitch = `${sgn(l.pitch)}%`;
  const { audioStream, metadataStream } = tts.toStream(l.text, opts);
  const audio = [];
  const words = [];
  metadataStream?.on("data", (c) => {
    try {
      const j = JSON.parse(c.toString());
      for (const m of j.Metadata ?? []) {
        if (m.Type !== "WordBoundary") continue;
        words.push({ t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7, text: m.Data.text?.Text ?? "" });
      }
    } catch (e) {
      console.log("metadata?", c.toString().slice(0, 200));
    }
  });
  await new Promise((res, rej) => {
    audioStream.on("data", (c) => audio.push(c));
    audioStream.on("end", res);
    audioStream.on("error", rej);
  });
  await new Promise((r) => setTimeout(r, 300));
  const buf = Buffer.concat(audio);
  fs.writeFileSync(path.join(OUT, `${l.id}.mp3`), buf);
  fs.writeFileSync(path.join(OUT, `${l.id}.words.json`), JSON.stringify({ text: l.text, duration: (buf.length * 8) / 48000, words }, null, 1));
  console.log(l.id, ((buf.length * 8) / 48000).toFixed(2), "s", words.length, "palavras", words.slice(0, 4).map((w) => `${w.text}@${w.t.toFixed(2)}`).join(" "));
  try { tts.close(); } catch {}
}
