// Synthesises every sound effect for the channel from scratch (no samples,
// no stock audio), so the files are original and safe on YouTube, Shorts,
// TikTok, Instagram and Facebook Reels.
//
// Run:  node scripts/sfx/generate-sfx.mjs
// Output: public/sfx/*.wav (44.1 kHz, 16-bit, mono)

import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.join(process.cwd(), "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

// Deterministic noise so every run produces identical files.
let seed = 1234567;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;

const writeWav = (name, samples) => {
  // normalise to -3 dBFS peak to avoid clipping on phones
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.707 / peak : 1;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), i * 2));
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
  fs.writeFileSync(path.join(OUT, `${name}.wav`), Buffer.concat([h, data]));
  console.log(`wrote ${name}.wav (${(samples.length / SR).toFixed(2)} s)`);
};

const make = (seconds, fn) => {
  const n = Math.round(seconds * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, i, n);
  return out;
};

// One-pole low-pass filter factory
const lowpass = (cutoff) => {
  let y = 0;
  const a = Math.exp((-2 * Math.PI * cutoff) / SR);
  return (x) => (y = (1 - a) * x + a * y);
};
const env = (t, attack, decay) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay));
const fadeEdges = (t, dur, f = 0.01) => Math.min(1, t / f, (dur - t) / f);

// Room tone: soft, low, steady air of an operating room (30 s, loop-safe edges)
{
  const lp1 = lowpass(180);
  const lp2 = lowpass(600);
  const dur = 30;
  // short edge fades so the file can loop without a click
  writeWav("room", make(dur, (t) => (lp1(noise()) * 1.0 + lp2(noise()) * 0.08 + 0.05 * Math.sin(2 * Math.PI * 60 * t)) * fadeEdges(t, dur, 0.03)));
}

// Monitor beep: short, rounded sine
writeWav("beep", make(0.16, (t) => Math.sin(2 * Math.PI * 1046 * t) * Math.min(1, t / 0.005) * Math.exp(-t / 0.05)));

// Whooshes: filtered noise with a rising-then-falling cutoff
const whoosh = (dur, from, to) => {
  let y = 0;
  return make(dur, (t) => {
    const p = t / dur;
    const cutoff = from + (to - from) * Math.sin(Math.PI * p);
    const a = Math.exp((-2 * Math.PI * cutoff) / SR);
    y = (1 - a) * noise() + a * y;
    return y * Math.sin(Math.PI * p) ** 2;
  });
};
writeWav("whoosh", whoosh(0.8, 300, 2400));
writeWav("whoosh-low", whoosh(1.1, 120, 900));

// Label tick: tiny wooden click
writeWav("tick", make(0.08, (t) => (Math.sin(2 * Math.PI * 1800 * t) * 0.6 + noise() * 0.25) * Math.exp(-t / 0.012)));

// Soft tap (instrument touching tissue)
{
  const lp = lowpass(900);
  writeWav("tap", make(0.25, (t) => (lp(noise()) * 1.5 + Math.sin(2 * Math.PI * 220 * t) * 0.5) * env(t, 0.003, 0.04)));
}

// Phaco: gentle high hum with a slow wobble (ultrasound), no realistic suction noise
{
  const lp = lowpass(2500);
  const dur = 10.5;
  writeWav(
    "phaco",
    make(dur, (t) => {
      const wobble = 0.8 + 0.2 * Math.sin(2 * Math.PI * 6 * t);
      const tone = Math.sin(2 * Math.PI * 880 * t) * 0.35 + Math.sin(2 * Math.PI * 1760 * t) * 0.12;
      return (tone * wobble + lp(noise()) * 0.25) * fadeEdges(t, dur, 0.15);
    }),
  );
}

// Unfold: soft rising "bloop"
writeWav(
  "unfold",
  make(0.6, (t) => {
    const f = 300 + 500 * (t / 0.6);
    return Math.sin(2 * Math.PI * f * t) * env(t, 0.03, 0.18) * 0.8;
  }),
);

// Chime: the single pulse of light (decisive change)
writeWav(
  "chime",
  make(2.2, (t) =>
    [523.25, 659.25, 783.99, 1046.5].reduce((acc, f, k) => acc + Math.sin(2 * Math.PI * f * t) * Math.exp(-t / (0.9 - k * 0.15)) / (k + 1), 0) *
    Math.min(1, t / 0.004),
  ),
);

// Shimmer: light travelling cleanly to the retina
writeWav(
  "shimmer",
  make(1.8, (t) => {
    let s = 0;
    for (let k = 0; k < 6; k++) s += Math.sin(2 * Math.PI * (1200 + k * 310) * t + k) * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.4 - k * 0.08)));
    return (s / 6) * Math.sin((Math.PI * t) / 1.8);
  }),
);

// Dull shimmer: light scattering in the cloudy lens (lower, muffled)
{
  const lp = lowpass(700);
  writeWav(
    "shimmer-dull",
    make(1.8, (t) => {
      let s = 0;
      for (let k = 0; k < 5; k++) s += Math.sin(2 * Math.PI * (420 + k * 37) * t + k);
      return lp(s / 5 + noise() * 0.3) * Math.sin((Math.PI * t) / 1.8);
    }),
  );
}

// Typewriter-style key for the title card
{
  const lp = lowpass(3000);
  writeWav("type", make(0.07, (t) => (lp(noise()) * 0.9 + Math.sin(2 * Math.PI * 2400 * t) * 0.3) * env(t, 0.001, 0.012)));
}

// Drip: a single eye drop landing
writeWav("drip", make(0.3, (t) => Math.sin(2 * Math.PI * (900 - 1400 * t) * t) * env(t, 0.002, 0.05)));

// Gel / fluid: soft, smooth swell (viscoelastic and hydrodissection)
{
  const lp = lowpass(500);
  writeWav("gel", make(2.4, (t) => (lp(noise()) * 1.2 + Math.sin(2 * Math.PI * 180 * t) * 0.15) * Math.sin((Math.PI * t) / 2.4) ** 2));
}

// ---------- Reels extras ----------
// Pop: callout appearing
writeWav("pop", make(0.12, (t) => Math.sin(2 * Math.PI * (500 + 1800 * t) * t) * env(t, 0.002, 0.03)));

// Rewind: falling, wobbling sweep (tape rewinding)
writeWav(
  "rewind",
  make(1.0, (t) => {
    const f = 1400 - 1100 * t + 120 * Math.sin(2 * Math.PI * 14 * t);
    return (Math.sin(2 * Math.PI * f * t) * 0.6 + noise() * 0.15) * Math.sin(Math.PI * t);
  }),
);

// Error: short low double buzz (problem moment)
writeWav(
  "error",
  make(0.45, (t) => {
    const on = t < 0.18 || (t > 0.24 && t < 0.42) ? 1 : 0;
    return (Math.sign(Math.sin(2 * Math.PI * 140 * t)) * 0.4 + Math.sin(2 * Math.PI * 280 * t) * 0.3) * on * 0.7;
  }),
);

// Ding: vision back to 100%
writeWav("ding", make(1.2, (t) => (Math.sin(2 * Math.PI * 1318.5 * t) + 0.5 * Math.sin(2 * Math.PI * 1975.5 * t)) * Math.exp(-t / 0.35) * Math.min(1, t / 0.003)));

// Music loop: light, curious pluck groove (110 BPM, 8 bars, loopable)
{
  const bpm = 110;
  const beat = 60 / bpm;
  const bars = 8;
  const dur = bars * 4 * beat;
  const n = Math.round(dur * SR);
  const out = new Float32Array(n);
  const add = (start, len, fn) => {
    const s0 = Math.round(start * SR);
    const l = Math.round(len * SR);
    for (let i = 0; i < l && s0 + i < n; i++) out[s0 + i] += fn(i / SR);
  };
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pluck = (freq, vol) => (t) => (Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(4 * Math.PI * freq * t)) * Math.exp(-t / 0.18) * Math.min(1, t / 0.004) * vol;
  const chords = [
    [57, 60, 64, 67], // Am7
    [53, 57, 60, 64], // Fmaj7
    [48, 52, 55, 59], // Cmaj7
    [55, 59, 62, 65], // G7
  ];
  for (let bar = 0; bar < bars; bar++) {
    const ch = chords[bar % 4];
    const t0 = bar * 4 * beat;
    // arpeggio in eighths
    for (let k = 0; k < 8; k++) add(t0 + k * beat * 0.5, 0.6, pluck(midi(ch[k % 4] + 12), 0.22));
    // bass
    add(t0, beat * 2, (t) => Math.sin(2 * Math.PI * midi(ch[0] - 12) * t) * Math.exp(-t / 0.6) * 0.35);
    add(t0 + 2 * beat, beat * 2, (t) => Math.sin(2 * Math.PI * midi(ch[0] - 12) * t) * Math.exp(-t / 0.6) * 0.3);
    // soft kick on 1 and 3, shaker on off-beats
    for (const k of [0, 2]) add(t0 + k * beat, 0.25, (t) => Math.sin(2 * Math.PI * (110 * Math.exp(-t * 30) + 45) * t) * Math.exp(-t / 0.08) * 0.5);
    const hp = (() => { let prev = 0, y = 0; return (x) => { y = 0.85 * (y + x - prev); prev = x; return y; }; })();
    for (let k = 0; k < 4; k++) add(t0 + (k + 0.5) * beat, 0.08, (t) => hp(noise()) * Math.exp(-t / 0.02) * 0.12);
  }
  writeWav("music-loop", out);
}
