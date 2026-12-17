import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { BelSentada, LupaEmPe, Palco, PipoEmPe } from "./Cenarios07";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import decisao from "../../../public/voice/cesarea/pt-v4/decisao.words.json";
import cta from "../../../public/voice/cesarea/pt-v4/cta.words.json";
import fecho from "../../../public/voice/cesarea/pt-v4/fecho.words.json";

const FPS = 30;
const tempo = (duration: number) => Math.ceil((duration + 0.3) * FPS);
const D = tempo(decisao.duration);
const C = tempo(cta.duration);
const F = tempo(fecho.duration) + 42; // +30 quadros para o cartão da marca respirar
export const CORTE4_FRAMES = D + C + F;
/** Cartão da marca (cópia do cartão do Ep. 08, rim08/BlocoCFecho, com os índices desta fala: Sutura=6, em=7, Pixel=8). */
const MENTA = "#5fe3b5";
const CartaoFecho: React.FC<{ f: number }> = ({ f }) => {
  const q = (i: number) => Math.round(fecho.words[i].t * FPS);
  const lerp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const cartao = lerp(f, q(6) - 3, q(6) + 4);
  if (cartao <= 0) return null;
  const palavras = [{ txt: "SUTURA", i: 6 }, { txt: "EM", i: 7 }, { txt: "PIXEL", i: 8 }];
  const letra = (w: { txt: string; i: number }, k: number) => {
    const t0 = fecho.words[w.i].t * FPS;
    const d = Math.max(4, fecho.words[w.i].d * FPS - 2);
    return t0 + (d * k) / w.txt.length;
  };
  const Palavra: React.FC<{ w: { txt: string; i: number } }> = ({ w }) => (
    <span>
      {w.txt.split("").map((c, k) => {
        const t = f - letra(w, k);
        const o = t < 0 ? 0 : Math.min(1, t / 2);
        const s = t < 0 ? 0.6 : interpolate(t, [0, 5], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
        return <span key={k} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - s) * 26}px) scale(${s})` }}>{c}</span>;
      })}
    </span>
  );
  const onda = Easing.inOut(Easing.sin)(lerp(f, q(8) - 2, q(8) + 12));
  const ia = lerp(f, q(8) + 4, q(8) + 14);
  const caminho = `M0 20 ${Array.from({ length: 6 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 40 : 0} ${i * 100 + 100} 20`).join(" ")}`;
  return (
    <AbsoluteFill style={{ opacity: cartao, background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1.06, color: "#fff", letterSpacing: -2, textShadow: "0 8px 26px rgba(0,0,0,.6)" }}>
        <div><Palavra w={palavras[0]} /></div>
        <div><Palavra w={palavras[1]} /> <span style={{ color: MENTA }}><Palavra w={palavras[2]} /></span></div>
      </div>
      <svg width={600} height={44} style={{ position: "absolute", left: 240, top: 958 }}>
        <path d={caminho} fill="none" stroke={MENTA} strokeWidth={11} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - onda)} opacity={onda > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 1060, left: 70, right: 70, textAlign: "center", opacity: ia, fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6" }}>
        Vídeo produzido com ferramentas de IA,<br />com roteiro, direção e revisão humanos.
      </div>
    </AbsoluteFill>
  );
};

const Heading: React.FC<{ children: React.ReactNode; small?: boolean }> = ({ children, small }) => (
  <div style={{ position: "absolute", top: 150, left: 50, right: 80, fontFamily: FONT, fontWeight: 900,
    fontSize: small ? 58 : 79, lineHeight: 1.08, textAlign: "center", color: "#fff",
    textShadow: "0 4px 14px rgba(0,0,0,.9)" }}>{children}</div>
);

const Cena: React.FC<{ id: "decisao" | "cta" | "fecho" }> = ({ id }) => {
  const frame = useCurrentFrame();
  const fala = id === "decisao" ? decisao : id === "cta" ? cta : fecho;
  const duration = id === "decisao" ? D : id === "cta" ? C : F;
  const breath = Math.sin(frame / 30 * 1.8) * 0.35;
  const dolly = 1 + Math.min(frame / duration, 1) * 0.04;
  const bel = { smile: 0.25, blink: autoBlink(frame + 19, FPS, 7) };
  const lupa = falando({ smile: 0.12, blink: autoBlink(frame + 7, FPS, 6) }, frame, visemesFromWords(fala.words, FPS));
  const pipo = falando({ browUp: 0.35, smile: 0.30, blink: autoBlink(frame + 13, FPS, 5) }, frame, visemesFromWords(fala.words, FPS));
  const target: [number, number, number] = id === "decisao" ? [1.7, 2.6, -0.5] : id === "cta" ? [1.8, 1.85, 0.45] : [1.75, 2.55, -0.15];
  const base: [number, number, number] = id === "decisao" ? [5.8, 2.5, -0.5] : id === "cta" ? [5.2, 2.0, 1.5] : [7.0, 2.55, -0.1];
  const k = 2 - dolly; // aproxima ~4%
  const camPosition: [number, number, number] = [target[0] + (base[0] - target[0]) * k, target[1] + (base[1] - target[1]) * k, target[2] + (base[2] - target[2]) * k];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Palco cen="sala" cam={{ position: camPosition, target, fov: id === "cta" ? 36 : 46 }}>
        <BelSentada morphs={bel} pose={{ spine: [breath, 0, 0], head: id === "cta" ? [10, 15, 0] : [3, -16, 0] }} />
        <PipoEmPe morphs={id === "cta" ? pipo : { smile: 0.3, blink: autoBlink(frame, 30, 5) }} pose={{ head: [-8, id === "cta" ? 0 : -25, 0] }} />
        <LupaEmPe morphs={id === "cta" ? { smile: 0.3, blink: autoBlink(frame + 7, FPS, 6) } : lupa} pose={{ spine: [breath, 0, 0], head: [3, -10, 0] }} />
      </Palco>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(3,32,35,.7),transparent 27%,transparent 70%,rgba(3,32,35,.45))" }} />
      {id === "decisao" ? <Heading>DECIDA COM<br /><span style={{ color: "#5fe3b5" }}>O OBSTETRA</span></Heading>
        : id === "cta" ? <><Heading>COMENTE <span style={{ color: "#ffd84a" }}>BEBÊ</span></Heading>
          <div style={{ position: "absolute", top: 300, left: 220, right: 180, padding: "22px 26px", borderRadius: 35,
            border: "4px solid #5fe3b5", background: "#f7fbf4", fontFamily: FONT, fontSize: 53, fontWeight: 800, color: "#174a4b", textAlign: "center" }}>Seu comentário… 💬</div></>
          : <Heading small>Este vídeo não substitui<br />consulta médica.</Heading>}
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(`voice/cesarea/pt-v4/${id}.mp3`)} />
      <Audio src={staticFile(`sfx/identidade/${id === "decisao" ? "rotulo" : id === "cta" ? "zoom-sai" : "marca"}.wav`)} volume={0.20} />
      {id === "fecho" && <CartaoFecho f={frame} />}
      {id === "fecho" && <AbsoluteFill style={{ background: "#0b4a50",
        opacity: interpolate(frame, [F - 12, F - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />}
    </AbsoluteFill>
  );
};

export const Corte4: React.FC<{ trilha?: boolean }> = ({ trilha = true }) => (
  <AbsoluteFill>
    <Sequence durationInFrames={D}><Cena id="decisao" /></Sequence>
    <Sequence from={D} durationInFrames={C}><Cena id="cta" /></Sequence>
    <Sequence from={D + C} durationInFrames={F}><Cena id="fecho" /></Sequence>
    {trilha && <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.11} loop />}
  </AbsoluteFill>
);

export const CORTE4_STARTS = { decisao: 0, cta: D, fecho: D + C };
