// Valida um roteiro (narration.json) contra as regras da plataforma escolhida.
//
// Uso:  node scripts/publish/validate.mjs --platform youtube-shorts [--narration src/reels/narration.json]
//                                          [--title "E se sua mãe te desse 10 SEGUNDOS?"] [--lang pt]
// Sai com código 1 se houver ERRO (avisos não bloqueiam).

import fs from "node:fs";
import path from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const ROOT = process.cwd();
const platformId = arg("platform");
const lang = arg("lang", "pt");
const narrationPath = path.resolve(ROOT, arg("narration", "src/reels/narration.json"));
const title = arg("title");

const platforms = JSON.parse(fs.readFileSync(path.join(ROOT, "config/platforms.json"), "utf8"));
const ids = Object.keys(platforms).filter((k) => !k.startsWith("_"));
if (!platformId || !platforms[platformId]) {
  console.error(`Informe --platform. Opções: ${ids.join(", ")}`);
  process.exit(2);
}
const P = platforms[platformId];
const narration = JSON.parse(fs.readFileSync(narrationPath, "utf8"));
const beats = narration.beats;

// Mesma conta de src/reels/reelsTimeline.ts / generate-voice.mjs
const CPS = 15;
const PAD = 0.35;
const MIN = 2.6;
const slot = (b) => Math.max(MIN, Math.max(b.pt?.length ?? 0, b.en?.length ?? 0) / CPS + PAD) + (b.slotExtra ?? 0);

const errors = [];
const warnings = [];
const ok = [];

// 1. Duração
const total = beats.reduce((s, b) => s + slot(b), 0);
const [minIdeal, maxIdeal] = P.duracao.idealSeg;
if (total > P.duracao.maxSeg) errors.push(`Duração ${total.toFixed(0)} s passa do máximo da plataforma (${P.duracao.maxSeg} s).`);
else if (total < minIdeal || total > maxIdeal) warnings.push(`Duração ${total.toFixed(0)} s fora da faixa ideal (${minIdeal}-${maxIdeal} s) para ${P.nome}.`);
else ok.push(`Duração ${total.toFixed(0)} s dentro da faixa ideal.`);

// 2. Gancho no primeiro beat
const first = beats[0];
const hookText = first[lang];
const hasSecondPerson = /(^|[^\p{L}])(você|voce|vc|you|your)(?![\p{L}])/iu.test(hookText);
const hasQuestion = hookText.includes("?") || (first.callout && first.callout[lang]?.includes("?"));
if (!hasSecondPerson && !hasQuestion) errors.push(`Beat 0 ("${first.id}") não tem gancho: use segunda pessoa ("você") ou uma pergunta.`);
else ok.push(`Gancho presente no beat 0 (${hasSecondPerson ? "segunda pessoa" : "pergunta"}).`);
if (!first.callout) warnings.push("Beat 0 sem callout: a pergunta deveria estar na tela nos primeiros 3 s.");
if (slot(first) > 5.5) warnings.push(`Beat 0 dura ${slot(first).toFixed(1)} s; o gancho deve ser curto.`);

// 3. CTA só no fim
const CTA = /(comenta|comente|manda|envia|compartilha|inscreve|segue|siga|follow|subscribe|comment|share|send this)/i;
beats.forEach((b, i) => {
  const isEnd = i >= beats.length - 2;
  if (CTA.test(b[lang]) && !isEnd) errors.push(`CTA no meio do vídeo (beat "${b.id}", posição ${i + 1}/${beats.length}): cortar ou mover para os 2 últimos beats.`);
});
if (!beats.slice(-2).some((b) => CTA.test(b[lang]))) warnings.push("Nenhum pedido de comentário/envio nos dois últimos beats.");
else ok.push("CTA concentrado nos dois últimos beats.");

// 4. Texto por beat
beats.forEach((b) => {
  const words = b[lang].trim().split(/\s+/).length;
  if (words > 22) warnings.push(`Beat "${b.id}" tem ${words} palavras; frase longa demais para ~4 s.`);
  if (slot(b) > 6.5) warnings.push(`Beat "${b.id}" dura ${slot(b).toFixed(1)} s; difícil manter corte a cada ~4 s.`);
});

// 5. Ritmo de cenas: o mesmo cenário muitos beats seguidos
let run = 1;
for (let i = 1; i < beats.length; i++) {
  run = beats[i].scene === beats[i - 1].scene ? run + 1 : 1;
  if (run === 5) warnings.push(`5 beats seguidos na cena "${beats[i].scene}" (a partir de "${beats[i - 4].id}"): varie o plano.`);
}

// 6. PT e EN completos
beats.forEach((b) => {
  // Desde 2026-12-03 o inglês é uma adaptação escrita à parte e só começa depois dos 3 primeiros episódios: roteiro só PT é aceito.
  // Para exigir as duas línguas, use --lang en (exige "en" em todos os beats).
  if (!b[lang]) errors.push(`Beat "${b.id}" sem texto em ${lang.toUpperCase()}.`);
});

// 7. Título (se informado)
if (title) {
  const max = P.titulo.maxCaracteres;
  if (title.length > max) errors.push(`Título tem ${title.length} caracteres; máximo para ${P.nome}: ${max}.`);
  if (P.titulo.palavraEmMaiuscula) {
    const caps = title.split(/\s+/).filter((w) => w.length > 2 && w === w.toUpperCase() && /[A-ZÀ-Ú]/.test(w));
    if (caps.length !== P.titulo.palavraEmMaiuscula) warnings.push(`Título deveria ter exatamente ${P.titulo.palavraEmMaiuscula} palavra em maiúscula (tem ${caps.length}).`);
  }
  if (!errors.some((e) => e.startsWith("Título"))) ok.push(`Título com ${title.length} caracteres.`);
} else {
  warnings.push("Título não informado (use --title) — não validado.");
}

// Relatório
console.log(`\nValidação: ${P.nome} · ${beats.length} beats · ${path.relative(ROOT, narrationPath)}\n`);
ok.forEach((m) => console.log(`  ✔ ${m}`));
warnings.forEach((m) => console.log(`  ! ${m}`));
errors.forEach((m) => console.log(`  ✘ ${m}`));
console.log(`\n${errors.length} erro(s), ${warnings.length} aviso(s).`);
process.exit(errors.length ? 1 : 0);
