// Efeitos do mergulho do ep. 05 (composição Mergulho05, 380 quadros). Tudo sintetizado aqui; arquivo novo.
// Rodar:  node scripts/sfx/generate-mergulho05.mjs  →  public/sfx/ep05-mergulho.wav

import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const FPS = 30;
const T2 = 119;
const T3 = 248;
const DUR = (T3 + 132) / FPS;
const N = Math.round(DUR * SR);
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

// 1) ambiente de sala: ar grave + zumbido suave
{
  const l1 = lowpass(180);
  const l2 = lowpass(700);
  add(0, DUR, (t) => l1(noise()) * 0.5 + l2(noise()) * 0.045 + sine(55, t) * 0.028);
}
// 2) bipe de monitor a cada 1,1 s, só nos planos da sala (some quando entramos no olho)
for (let s = 0.5; s < fr(T3 + 30); s += 1.1) add(s, 0.08, (t) => sine(880, t) * Math.min(1, t / 0.004) * Math.exp(-t / 0.025) * 0.085);
// 3) jaleco/cabo quando a Lupa se mexe
{
  const lp = lowpass(900);
  add(fr(34), 0.35, (t) => lp(noise()) * Math.exp(-t / 0.07) * Math.min(1, t / 0.01) * 0.24);
  add(fr(78), 0.25, (t) => lp(noise()) * Math.exp(-t / 0.05) * Math.min(1, t / 0.01) * 0.16);
}
const sopro = (ini, quadros, c0, c1, vol) => {
  let y = 0;
  add(fr(ini), fr(quadros), (t, p) => {
    const cutoff = c0 + (c1 - c0) * Math.sin((Math.PI / 2) * p);
    const a = Math.exp((-2 * Math.PI * cutoff) / SR);
    y = (1 - a) * noise() + a * y;
    return y * Math.sin(Math.PI * p) ** 2 * vol;
  });
};
sopro(40, 72, 250, 1700, 0.85); // câmera por cima do ombro
// 4) "pop" do corte para o rosto
add(fr(T2), 0.12, (t) => sine(420 + 2600 * t, t) * Math.min(1, t / 0.002) * Math.exp(-t / 0.028) * 0.3);
// 5) mergulho: sopro grave subindo enquanto a lupa cresce
sopro(T3, 62, 220, 2300, 1.15);
// 6) vidro quando a lupa para sobre o olho
add(fr(T3 + 22), 1.4, (t) => (sine(1046.5, t) * 0.5 + sine(1568, t) * 0.3 + sine(2093, t) * 0.12) * Math.min(1, t / 0.004) * Math.exp(-t / 0.42) * 0.26);
// 7) onda de luz: o rosto vira o olho em corte
add(fr(T3 + 26), fr(32), (t, p) => {
  let s = 0;
  for (let k = 0; k < 5; k++) s += sine(430 * (1 + k * 0.5) * (1 + 0.7 * p), t + k * 0.001) / (k + 1);
  return s * Math.sin(Math.PI * p) ** 2 * 0.15;
});
// 8) toque do rótulo CRISTALINO
add(fr(T3 + 92), 0.2, (t) => (sine(1320, t) * 0.7 + sine(1980, t) * 0.3) * Math.min(1, t / 0.002) * Math.exp(-t / 0.045) * 0.25);

// fade-out junto com a saída para o preto (fim curto: a trilha seguinte continua) e fade-in curto
for (let i = 0; i < N; i++) {
  const t = i / SR;
  out[i] *= Math.min(1, t / 0.25) * Math.min(1, (DUR - t) / 0.2);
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
const dest = path.join(process.cwd(), "public", "sfx", "ep05-mergulho.wav");
fs.writeFileSync(dest, Buffer.concat([h, data]));
console.log(`wrote ${dest} (${DUR} s, pico antes da normalização ${peak.toFixed(2)})`);
