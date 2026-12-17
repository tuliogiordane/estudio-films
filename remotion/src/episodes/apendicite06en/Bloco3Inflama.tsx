// Ep. 06 (Apendicite), BLOCO 3: cenas 11 e 12 (UM plano contínuo) e cena 14.
// CENA 11 · inflamado1 (Lupa, popup): "Quando ele inflama, às vezes com infecção, é apendicite."
//   PD, nível do olhar, câmera estável com push-in de 3%, tele curta (fov 30). Apêndice no centro, preso ao ceco (marco à
//   esquerda, o lado direito do Pipo), e a FATIA numa janela redonda de vidro de apoio (embaixo, à direita).
//   No "inflama": o ÚNICO PULSO DE LUZ do vídeo (menta, um só) e a mudança decisiva: o apêndice engrossa e vira amarelo-claro,
//   a parede da fatia engrossa e a luz estreita. Título "APENDICITE" (amarelo) no "apendicite".
// CENA 12 · inflamado2 (Lupa, popup): "Sem cuidado, ele pode estourar, e isso é grave."
//   Continuidade. "PD do anel": a janela da fatia cresce para o meio; a parede engrossa mais; no "estourar" abre uma
//   RACHADURA fina na parede (entalhe na própria forma) e o triângulo de alerta pula. No "grave" a janela volta ao canto e
//   o quadro abre para o apêndice inteiro. Sem líquido, sem pus, sem explosão.
// CENA 14 · leve (Lupa, popup): "Em alguns casos leves, o médico tenta só antibiótico. Mas a inflamação pode voltar."
//   Corte seco. PD, nível do olhar, estático. Começa inflamado; título "QUEM DECIDE É O MÉDICO" no "médico"; cartela de
//   comprimidos 2D no "antibiótico" e o amarelo some (o apêndice desincha); no "Mas" uma seta curva volta e o amarelo
//   reaparece DE LEVE no "voltar". Sem novo pulso de luz (o amarelo volta devagar, sem brilho).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala11 from "../../../public/voice/apendicite/en-v4/inflamado1.words.json";
import fala12 from "../../../public/voice/apendicite/en-v4/inflamado2.words.json";
import fala14 from "../../../public/voice/apendicite/en-v4/leve.words.json";
import { visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Legenda } from "../catarata05/Legendas";
import { AdesivoComprimidos } from "../stent03/PopupsCorte";
import { AlertaTriangulo, Etiqueta, SetaVolta } from "./AdesivosBloco3";
import { MiniSilhueta } from "./BarrigaVidro";
import { AP, camPD, CamFrente, JanelaFatia, Luzes, MENTA, OrgaosB3, projeta } from "./Bloco3Apendice";

const FPS = 30;
const RESPIRO = 0.3;
export const B3_CENA11_FRAMES = Math.ceil((fala11.duration + RESPIRO) * FPS);
export const B3_CENA12_FRAMES = Math.ceil((fala12.duration + RESPIRO) * FPS);
export const B3_INFLAMA_FRAMES = B3_CENA11_FRAMES + B3_CENA12_FRAMES;
export const B3_CENA14_FRAMES = Math.ceil((fala14.duration + 0.4) * FPS);

const q = (w: { t: number }[], i: number, base = 0) => base + Math.round(w[i].t * FPS);
const C12 = B3_CENA11_FRAMES;
/** Tempos (quadros do plano contínuo 11+12). */
export const T11 = {
  janela: 6,
  pulso: q(fala11.words, 3), // "inflama"
  titulo: q(fala11.words, 8), // "apendicite"
};
export const T12 = {
  cresce: [C12, C12 + 14] as [number, number],
  engrossa: [C12 + 8, C12 + 36] as [number, number],
  racha: q(fala12.words, 4, C12), // "estourar"
  volta: [q(fala12.words, 8, C12) - 4, q(fala12.words, 8, C12) + 10] as [number, number], // "grave"
};
export const T14 = {
  titulo: q(fala14.words, 5), // "médico"
  comprimido: q(fala14.words, 7), // "antibiótico"
  mas: q(fala14.words, 9), // "Mas"
  volta: [q(fala14.words, 11), q(fala14.words, 14) + 8] as [number, number], // "inflamação" → "voltar"
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Título no alto (mesmo estilo das cenas 4, 6, 8 e 9): linhas [texto, tamanho, amarelo?]. */
export const Titulo: React.FC<{ linhas: [string, number, boolean][]; o: number; topo?: number }> = ({ linhas, o, topo = 110 }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", top: topo, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: o, transform: `scale(${0.92 + 0.08 * o})` }}>
      {linhas.map(([t, s, am], i) => (
        <div key={i} style={{ fontSize: s, letterSpacing: s > 110 ? -2 : 0, color: am ? "#ffd84a" : "#fff" }}>{t}</div>
      ))}
    </div>
  );
};

const FUNDO = "radial-gradient(ellipse 90% 55% at 50% 48%, #17686d 0%, #0b4a50 45%, #052a30 100%)";
const SOMBRA_TOPO = "linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 15%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)";
const SOMBRA_BASE = "linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)";

/** Mini-silhueta do Bloco 2 (ponto parado no lado direito de baixo), no mesmo lugar e tamanho. */
const silPt = (t: number): [number, number] => {
  const a: [number, number] = [0.5, 0.5], c: [number, number] = [0.52, 0.6], b: [number, number] = [0.37, 0.61];
  const u = (1 - t) * (1 - t), v = 2 * (1 - t) * t, w = t * t;
  return [u * a[0] + v * c[0] + w * b[0], u * a[1] + v * c[1] + w * b[1]];
};
const SIL_RASTRO = Array.from({ length: 16 }, (_, i) => silPt(i / 15));
const Silhueta: React.FC = () => (
  <AbsoluteFill style={{ transform: "translateY(70px) scale(0.8)", transformOrigin: "1046px 400px" }}>
    <MiniSilhueta entra={-100} ponto={silPt(1)} rastro={SIL_RASTRO} />
  </AbsoluteFill>
);

/** O único pulso de luz: um anel menta que se abre a partir do apêndice e some (16 quadros). */
const PulsoLuz: React.FC<{ t: number; cx: number; cy: number }> = ({ t, cx, cy }) => {
  if (t < 0 || t > 20) return null;
  const k = t / 20;
  const r = 120 + 520 * Easing.out(Easing.cubic)(k);
  const o = Math.sin(Math.min(1, t / 16) * Math.PI) * (t < 16 ? 1 : 0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: o * 0.9, background: `radial-gradient(circle, rgba(95,227,181,.0) 38%, rgba(95,227,181,.55) 60%, rgba(95,227,181,0) 72%)` }} />
      <div style={{ position: "absolute", left: cx - 260, top: cy - 260, width: 520, height: 520, borderRadius: "50%", opacity: o * 0.7, background: "radial-gradient(circle, rgba(170,255,225,.65) 0%, rgba(95,227,181,.25) 40%, rgba(95,227,181,0) 70%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENAS 11 + 12 ───────────────────────── */
const JANELA_PEQ = { cx: 846, cy: 1050, raio: 150 };
const JANELA_GRD = { cx: 560, cy: 880, raio: 290 };

export const camInflama = (f: number) => {
  const push = lerp(f, 0, B3_CENA11_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  return camPD(600, 820, 330 * (1 + 0.03 * push));
};

export const B3Inflama: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camInflama(f);

  // cena 11: pulso único e inflamação
  const p = f >= T11.pulso && f <= T11.pulso + 16 ? Math.sin(((f - T11.pulso) / 16) * Math.PI) : 0;
  const k11 = lerp(f, T11.pulso + 2, T11.pulso + 40, 0, 1, Easing.inOut(Easing.cubic));
  // cena 12: mais grossa, racha
  const k12 = lerp(f, T12.engrossa[0], T12.engrossa[1], 0, 1);
  const inflama = k11 + 0.12 * k12;
  const R = 1 + 0.55 * k11 + 0.17 * k12;
  const r = 0.68 - 0.16 * k11 - 0.08 * k12;
  const racha = lerp(f, T12.racha, T12.racha + 9, 0, 1, Easing.out(Easing.cubic));

  // janela da fatia: entra pequena (cena 11), cresce (cena 12, "PD do anel") e volta no "grave"
  const jo = lerp(f, T11.janela, T11.janela + 8, 0, 1, Easing.out(Easing.cubic));
  const g = lerp(f, T12.cresce[0], T12.cresce[1], 0, 1) * (1 - lerp(f, T12.volta[0], T12.volta[1], 0, 1));
  const jan = {
    cx: JANELA_PEQ.cx + (JANELA_GRD.cx - JANELA_PEQ.cx) * g,
    cy: JANELA_PEQ.cy + (JANELA_GRD.cy - JANELA_PEQ.cy) * g,
    raio: JANELA_PEQ.raio + (JANELA_GRD.raio - JANELA_PEQ.raio) * g,
  };
  const apTela = projeta(AP, cam);
  const titulo = lerp(f, T11.titulo, T11.titulo + 7, 0, 1, Easing.out(Easing.cubic));
  const cues = [...visemesFromWords(fala11.words, FPS), ...visemesFromWords(fala12.words, FPS, C12)];

  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
        <CamFrente {...cam} />
        <Luzes />
        <OrgaosB3 inflama={inflama} cor={k11} pulso={p} />
      </ThreeCanvas>
      <PulsoLuz t={f - T11.pulso} cx={apTela[0]} cy={apTela[1]} />
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      <Titulo o={titulo} linhas={[["apendicite", 140, true]]} topo={150} />
      {/* linha fina do apêndice até a janela (de onde vem a fatia) */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: jo * (1 - g) }}>
        <line x1={apTela[0] + 70} y1={apTela[1] + 10} x2={jan.cx - jan.raio * 0.62} y2={jan.cy - jan.raio * 0.62} stroke={MENTA} strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />
        <circle cx={apTela[0] + 70} cy={apTela[1] + 10} r={9} fill={MENTA} stroke="#0b3a40" strokeWidth={3} />
      </svg>
      <JanelaFatia cx={jan.cx} cy={jan.cy} raio={jan.raio} o={jo} R={R} r={r} cor={k11} racha={racha} pulso={p} />
      <Etiqueta texto="cross-section" cx={jan.cx} y={jan.cy - jan.raio - 26} o={jo} tamanho={28 + 8 * g} />
      <AlertaTriangulo t={f - T12.racha - 2} cx={jan.cx + jan.raio * (0.95 - 0.41 * g)} cy={jan.cy - jan.raio * (0.35 + 0.49 * g)} w={130 + 70 * g} />
      <JanelaLupa cues={cues} de={4} ate={B3_INFLAMA_FRAMES + 30} topo={470} />
      <Silhueta />
      {legenda ? (
        <>
          <Legenda texto={fala11.text} palavras={fala11.words} />
          <Sequence from={C12} layout="none"><Legenda texto={fala12.text} palavras={fala12.words} /></Sequence>
        </>
      ) : null}
      <Audio src={staticFile("voice/apendicite/en-v4/inflamado1.mp3")} />
      <Sequence from={C12} layout="none"><Audio src={staticFile("voice/apendicite/en-v4/inflamado2.mp3")} /></Sequence>
      <Sequence from={T11.janela} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.25} /></Sequence>
      <Sequence from={T11.pulso} layout="none"><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.5} /></Sequence>
      <Sequence from={T11.pulso + 4} layout="none"><Audio src={staticFile("sfx/gel.wav")} volume={0.25} /></Sequence>
      <Sequence from={T11.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.4} /></Sequence>
      <Sequence from={T12.cresce[0]} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.25} /></Sequence>
      <Sequence from={T12.racha} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.35} /></Sequence>
      <Sequence from={T12.racha + 2} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>
      <Sequence from={T12.racha + 3} layout="none"><Audio src={staticFile("sfx/error.wav")} volume={0.12} /></Sequence>
      <Sequence from={T12.volta[0]} layout="none"><Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.22} /></Sequence>
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 14 ───────────────────────── */
const CAM14 = camPD(640, 860, 330);

export const B3Leve: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // começa inflamado; o remédio acalma (desincha e o amarelo some); no "voltar" o amarelo volta de leve
  const acalma = lerp(f, T14.comprimido + 6, T14.comprimido + 34, 0, 1, Easing.inOut(Easing.cubic));
  const volta = lerp(f, T14.volta[0], T14.volta[1], 0, 1, Easing.inOut(Easing.sin));
  const nivel = 1 - acalma + 0.4 * volta;
  const titulo = lerp(f, T14.titulo, T14.titulo + 7, 0, 1, Easing.out(Easing.cubic));
  const ap = projeta(AP, CAM14);
  const cues = visemesFromWords(fala14.words, FPS);
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
        <CamFrente {...CAM14} />
        <Luzes />
        <OrgaosB3 inflama={nivel} cor={nivel} />
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      <Titulo o={titulo} linhas={[["who decides", 100, false], ["the doctor", 112, true]]} />
      <AdesivoComprimidos t={f - T14.comprimido} x={80} y={950} w={250} />
      <SetaVolta t={f - T14.mas} cx={ap[0] + 90} cy={ap[1] + 210} r={100} />
      <JanelaLupa cues={cues} de={4} ate={B3_CENA14_FRAMES + 30} topo={470} />
      <Silhueta />
      {legenda ? <Legenda texto={fala14.text} palavras={fala14.words} /> : null}
      <Audio src={staticFile("voice/apendicite/en-v4/leve.mp3")} />
      <Sequence from={T14.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.35} /></Sequence>
      <Sequence from={T14.comprimido} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>
      <Sequence from={T14.comprimido + 10} layout="none"><Audio src={staticFile("sfx/chime.wav")} volume={0.14} /></Sequence>
      <Sequence from={T14.mas} durationInFrames={14} layout="none"><Audio src={staticFile("sfx/rewind.wav")} volume={(t) => 0.2 * Math.min(1, (14 - t) / 5)} /></Sequence>
    </AbsoluteFill>
  );
};
