// Painel de uso de tokens: lê as transcrições do Claude Code (somente leitura) e imprime métricas.
// Não usa IA e não altera nada.
//
// Uso:  npm run usage
//       npm run usage -- --since 2026-11-23 --project C--Users-Tulio-Desktop-Films
//
// Unidade "eq" = tokens equivalentes de entrada (leitura de cache 0,1x; escrita de cache 1,25x;
// saída 5x). NÃO é custo em dinheiro: o preço por token difere entre modelos.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const project = arg("project", "C--Users-Tulio-Desktop-Films");
const since = arg("since") ? new Date(arg("since")).getTime() : 0;
const root = path.join(os.homedir(), ".claude", "projects", project);
if (!fs.existsSync(root)) {
  console.error(`Pasta não encontrada: ${root}`);
  process.exit(2);
}

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith(".jsonl") ? [p] : [];
  });

const files = walk(root).filter((f) => fs.statSync(f).mtimeMs >= since);
const W = { read: 0.1, write: 1.25, out: 5 };
const eqOf = (c) => c.read * W.read + c.create * W.write + c.input + c.out * W.out;
const blank = () => ({ turns: 0, input: 0, create: 0, read: 0, out: 0 });

const total = blank();
const byModel = {};
const perFile = [];
const seen = new Set();
const toolNames = new Map();
const readCount = {};
const readChars = {};
let readCharsTotal = 0;
let readCalls = 0;

for (const f of files) {
  const fc = blank();
  const models = {};
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    if (!line) continue;
    let r;
    try {
      r = JSON.parse(line);
    } catch {
      continue;
    }
    const m = r.message || {};
    const u = m.usage;
    if (u && r.type === "assistant") {
      const key = `${m.id}|${r.requestId}`;
      if (m.id && seen.has(key)) continue;
      seen.add(key);
      const model = (m.model || "?").replace("claude-", "");
      if (model !== "<synthetic>") {
        const add = (c) => {
          c.turns++;
          c.input += u.input_tokens || 0;
          c.create += u.cache_creation_input_tokens || 0;
          c.read += u.cache_read_input_tokens || 0;
          c.out += u.output_tokens || 0;
        };
        add(total);
        add(fc);
        add((byModel[model] ||= blank()));
        models[model] = (models[model] || 0) + 1;
      }
    }
    if (Array.isArray(m.content)) {
      for (const b of m.content) {
        if (b?.type === "tool_use" && b.name === "Read") {
          const p = b.input?.file_path || "?";
          toolNames.set(b.id, p);
          readCount[p] = (readCount[p] || 0) + 1;
          readCalls++;
        } else if (b?.type === "tool_result" && toolNames.has(b.tool_use_id)) {
          const c = b.content;
          const n = Array.isArray(c)
            ? c.reduce((s, x) => s + (x?.type === "text" ? (x.text || "").length : 3000), 0)
            : String(c ?? "").length;
          const p = toolNames.get(b.tool_use_id);
          readChars[p] = (readChars[p] || 0) + n;
          readCharsTotal += n;
        }
      }
    }
  }
  if (fc.turns) {
    perFile.push({ name: path.basename(f), models, turns: fc.turns, ctx: (fc.read + fc.create + fc.input) / fc.turns, eq: eqOf(fc) });
  }
}

const M = (n) => (n / 1e6).toFixed(2) + " M";
const K = (n) => Math.round(n / 1000) + "k";
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "-");
const totalEq = eqOf(total);

console.log(`Projeto: ${project}  |  transcrições: ${files.length}${since ? `  |  desde ${arg("since")}` : ""}`);
console.log(`Turnos: ${total.turns}  | leitura de cache: ${M(total.read)}  | escrita de cache: ${M(total.create)}  | saída: ${M(total.out)}`);
console.log(`Acerto de cache: ${pct(total.read, total.read + total.create + total.input)}  | total ponderado: ${M(totalEq)} eq`);
console.log(`Divisão do total: leitura ${pct(total.read * W.read, totalEq)}, escrita ${pct(total.create * W.write, totalEq)}, saída ${pct(total.out * W.out, totalEq)}`);
console.log("\nPor modelo (eq, turnos):");
for (const [k, v] of Object.entries(byModel).sort((a, b) => eqOf(b[1]) - eqOf(a[1]))) {
  console.log(`  ${k.padEnd(14)} ${M(eqOf(v)).padStart(9)} eq  ${pct(eqOf(v), totalEq).padStart(6)}  ${v.turns} turnos`);
}
console.log("\nMaiores contextos médios por turno (arquivo, modelo, turnos):");
for (const f of perFile.sort((a, b) => b.eq - a.eq).slice(0, 8)) {
  console.log(`  ${f.name.slice(0, 26).padEnd(26)} ${K(f.ctx).padStart(5)}  ${f.turns} turnos  ${JSON.stringify(f.models)}`);
}
console.log(`\nLeituras (Read): ${readCalls} chamadas, ${K(readCharsTotal)} caracteres`);
console.log("Mais relidos:");
for (const [p, n] of Object.entries(readCount).sort((a, b) => b[1] - a[1]).slice(0, 8)) {
  console.log(`  ${String(n).padStart(3)}x ${K(readChars[p] || 0).padStart(5)} chars  ${p.slice(-70)}`);
}
