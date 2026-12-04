// Trilha sonora do teste "Mergulho-Lupa-Teste" (300 quadros a 30 fps = 10 s).
// Tudo sintetizado aqui, sem amostras nem áudio de terceiros. Arquivo NOVO: não mexe nos sons já aprovados.
//
// Rodar:  node scripts/sfx/generate-mergulho.mjs
// Saída:  public/sfx/mergulho-trilha.wav (44,1 kHz, 16 bits, mono)

import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const FPS = 30;
const DUR = 10;
const N = DUR * SR;
const out = new Float32Array(N);

let seed = 987654;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const noise = () => rnd() * 2 - 1;
const fr = (f) => f / FPS; // quadro -> segundos
const lowpass = (cutoff) => {
  let y = 0;
  const a = Math.exp((-2 * Math.PI * cutoff) / SR);
  return (x) => (y = (1 - a) * x + a * y);
};
const add = (start, len, fn) => {
  const s0 = Math.round(start * SR);
  const l = Math.round(len * SR);
  for (let i = 0; i < l && s0 + i < N; i++) out[s0 + i] += fn(i / SR, i / l);
};
const sine = (f, t) => Math.sin(2 * Math.PI * f * t);

// 1) Ambiente de sala (0–300): ar grave + zumbido suave de 55 Hz
{
  const l1 = lowpass(180);
  const l2 = lowpass(700);
  add(0, DUR, (t) => (l1(noise()) * 0.55 + l2(noise()) * 0.05 + sine(55, t) * 0.03));
}

// 2) Bipe de monitor a cada 1,1 s (880 Hz, 60 ms)
for (let s = 0.5; s < DUR - 0.3; s += 1.1) add(s, 0.08, (t) => sine(880, t) * Math.min(1, t / 0.004) * Math.exp(-t / 0.025) * 0.1);

// 3) Toque leve no jaleco / cabo (quadros 0–40)
{
  const lp = lowpass(900);
  add(fr(6), 0.35, (t) => lp(noise()) * Math.exp(-t / 0.07) * Math.min(1, t / 0.01) * 0.28);
  add(fr(28), 0.25, (t) => lp(noise()) * Math.exp(-t / 0.05) * Math.min(1, t / 0.01) * 0.18);
}

// 4) Whoosh suave: câmera por cima do ombro (quadros 40–100)
{
  let y = 0;
  add(fr(40), fr(60), (t, p) => {
    const cutoff = 250 + 1500 * Math.sin(Math.PI * p);
    const a = Math.exp((-2 * Math.PI * cutoff) / SR);
    y = (1 - a) * noise() + a * y;
    return y * Math.sin(Math.PI * p) ** 2 * 1.1;
  });
}

// 5) Whoosh mais agudo com tom subindo: câmera desce até a lente (quadros 110–190)
{
  let y = 0;
  let ph = 0;
  add(fr(110), fr(80), (t, p) => {
    const cutoff = 350 + 2200 * p;
    const a = Math.exp((-2 * Math.PI * cutoff) / SR);
    y = (1 - a) * noise() + a * y;
    ph += (2 * Math.PI * (300 + 400 * p)) / SR;
    const env = Math.sin(Math.PI * Math.min(1, p * 1.05)) ** 1.5;
    return (y * 1.0 + Math.sin(ph) * 0.12) * env;
  });
}

// 6) Tom cristalino de vidro quando a câmera chega na lente (quadro 190)
add(fr(190), 1.6, (t) => (sine(1046.5, t) * 0.5 + sine(1568, t) * 0.3 + sine(2093, t) * 0.12) * Math.min(1, t / 0.004) * Math.exp(-t / 0.5) * 0.35);

// 7) Onda de luz subindo: revelação dos órgãos (quadros 235–275)
add(fr(235), fr(45), (t, p) => {
  let s = 0;
  for (let k = 0; k < 5; k++) s += sine(500 * (1 + k * 0.5) * (1 + 0.8 * p), t + k * 0.001) / (k + 1);
  return s * Math.sin(Math.PI * p) ** 2 * 0.22;
});

// 8) Batimento duplo bem grave (quadros 275–300)
for (const [fStart, vol] of [[276, 0.7], [283, 0.5], [292, 0.7], [299 - 1, 0]]) {
  if (!vol) continue;
  add(fr(fStart), 0.25, (t) => sine(62 - 18 * t, t) * Math.min(1, t / 0.006) * Math.exp(-t / 0.07) * vol * 0.55);
}

// fade-out junto com a saída para o preto (último 0,6 s) e fade-in curto
for (let i = 0; i < N; i++) {
  const t = i / SR;
  out[i] *= Math.min(1, t / 0.25) * Math.min(1, (DUR - t) / 0.6);
}

// normaliza em -3 dBFS
let peak = 0;
for (const s of out) peak = Math.max(peak, Math.abs(s));
const gain = peak > 0 ? 0.707 / peak : 1;
const data = Buffer.alloc(N * 2);
out.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), i * 2));
const h = Buffer.alloc(44);
h.write("RIFF", 0);
h.writeUInt32LE(36 + data.length, 4);
h.write("WAVE", 8);
h.write("fmt ", 12);
h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20);
h.writeUInt16LE(1, 22);
h.writeUInt32LE(SR, 24);
h.writeUInt32LE(SR * 2, 28);
h.writeUInt16LE(2, 32);
h.writeUInt16LE(16, 34);
h.write("data", 36);
h.writeUInt32LE(data.length, 40);
const dest = path.join(process.cwd(), "public", "sfx", "mergulho-trilha.wav");
fs.writeFileSync(dest, Buffer.concat([h, data]));
console.log(`wrote ${dest} (${DUR} s, pico antes da normalização ${peak.toFixed(2)})`);
