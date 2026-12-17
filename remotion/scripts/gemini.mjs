// Chama a API do Gemini com a chave guardada na variável de ambiente GEMINI_API_KEY (nunca escreva a chave aqui).
//
// uso:
//   node scripts/gemini.mjs modelos                         -> lista os modelos (sem custo)
//   node scripts/gemini.mjs texto "pergunta" [modelo]       -> resposta em texto
//   node scripts/gemini.mjs imagem "descrição" saida.png [modelo] [proporcao]
//                                                           -> gera imagem (pode gerar cobrança: pergunte ao Tulio antes)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE = "https://generativelanguage.googleapis.com/v1beta";

const chave = () => {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  try {
    // o app pode ter sido aberto antes de a variável existir: lê direto do Windows
    const v = execFileSync("powershell", ["-NoProfile", "-Command", '[Environment]::GetEnvironmentVariable("GEMINI_API_KEY","User")'], { encoding: "utf8" }).trim();
    if (v) return v;
  } catch {}
  console.error("GEMINI_API_KEY não encontrada. Defina a variável de ambiente e reabra o terminal.");
  process.exit(1);
};

const chamar = async (rota, corpo) => {
  const r = await fetch(`${BASE}/${rota}`, {
    method: corpo ? "POST" : "GET",
    headers: { "x-goog-api-key": chave(), "Content-Type": "application/json" },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error(`Erro ${r.status}: ${j.error?.message ?? JSON.stringify(j).slice(0, 400)}`);
    process.exit(1);
  }
  return j;
};

const [cmd, a, b, c, d] = process.argv.slice(2);

if (cmd === "modelos") {
  const j = await chamar("models?pageSize=200");
  for (const m of j.models ?? []) console.log(m.name.replace("models/", ""), "-", (m.supportedGenerationMethods ?? []).join(","));
} else if (cmd === "texto" && a) {
  const j = await chamar(`models/${b ?? "gemini-2.5-flash"}:generateContent`, { contents: [{ parts: [{ text: a }] }] });
  console.log(j.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ?? JSON.stringify(j));
} else if (cmd === "imagem" && a && b) {
  const modelo = c ?? "gemini-2.5-flash-image";
  const corpo = { contents: [{ parts: [{ text: a }] }], generationConfig: { responseModalities: ["IMAGE"] } };
  if (d) corpo.generationConfig.imageConfig = { aspectRatio: d };
  const j = await chamar(`models/${modelo}:generateContent`, corpo);
  const img = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!img) {
    console.error("O modelo não devolveu imagem:", JSON.stringify(j).slice(0, 500));
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(path.resolve(b)), { recursive: true });
  fs.writeFileSync(b, Buffer.from(img.inlineData.data, "base64"));
  console.log("imagem salva em", b);
} else {
  console.log('uso: node scripts/gemini.mjs modelos | texto "pergunta" [modelo] | imagem "descrição" saida.png [modelo] [proporcao]');
}
