// Ep. 22: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta), o VISOR da câmera da Bel, a polaroide
// e o popup do bebê (bebe_v4 3D dentro de um círculo, de manta e touca). `t` = quadros desde que apareceu. Textos SEMPRE de text.ts.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Bebe } from "../cesarea07v2/Bebe";
import { CamProps } from "../miopia10/comum";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(2)));

const Caixa: React.FC<{ t: number; x: number; y: number; w: number; rot?: number; children: React.ReactNode }> = ({ t, x, y, w, rot = 0, children }) => {
  if (t < 0) return null;
  const s = pop(t);
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "center", filter: SOMBRA }}>{children}</div>;
};

/** Moldura do VISOR (por cima de um Palco de tela cheia): corpo escuro da câmera em volta de uma janela arredondada, cantos de foco
 * menta, ponto REC e botão. `obturador` 0..1 fecha a janela com duas lâminas (clique de entrada/saída). */
export const Visor: React.FC<{ x?: number; y?: number; w?: number; h?: number; obturador?: number; foco?: number }> = ({ x = 90, y = 330, w = 900, h = 1000, obturador = 0, foco = 1 }) => {
  const r = 46, c = 70, e = 12, ins = 30 - 10 * foco;
  const ob = clamp01(obturador) * (h / 2 + 4);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <path fillRule="evenodd" fill="#12191d" d={`M0 0H1080V1920H0Z M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`} />
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={r + 4} fill="none" stroke="#2f3a40" strokeWidth={10} />
      {/* lâminas do obturador */}
      {ob > 0 && <>
        <rect x={x} y={y} width={w} height={ob} fill="#0a0f12" />
        <rect x={x} y={y + h - ob} width={w} height={ob} fill="#0a0f12" />
      </>}
      {/* cantos de foco */}
      {[[x + ins, y + ins, 1, 1], [x + w - ins, y + ins, -1, 1], [x + ins, y + h - ins, 1, -1], [x + w - ins, y + h - ins, -1, -1]].map(([px, py, sx, sy], i) => (
        <path key={i} d={`M${px} ${py + sy * c}V${py}H${px + sx * c}`} stroke={MENTA} strokeWidth={e} fill="none" strokeLinecap="round" opacity={0.95} />
      ))}
      {/* ponto REC e botão do obturador no corpo da câmera */}
      <circle cx={x + 40} cy={y - 60} r={14} fill="#ff6b5e" />
      <circle cx={x + w - 70} cy={y - 62} r={30} fill="#2f3a40" stroke={MENTA} strokeWidth={6} />
      <rect x={x + 90} y={y - 76} width={180} height={30} rx={15} fill="#2f3a40" />
    </svg>
  );
};

/** Silhueta leve do rosto (contorno do nariz e das narinas) por cima do diorama, só de referência. */
export const SilhuetaRosto: React.FC<{ o?: number; cx?: number; cy?: number; s?: number }> = ({ o = 0.35, cx = 540, cy = 820, s = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: o }}>
    <g transform={`translate(${cx} ${cy}) scale(${s})`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16">
      <ellipse cx={0} cy={-40} rx={360} ry={470} />
      <path d="M-40 -330 C-50 -150 -110 40 -150 140 C-160 190 -110 220 -60 205 M40 -330 C50 -150 110 40 150 140 C160 190 110 220 60 205" />
    </g>
  </svg>
);

/** Polaroide (moldura branca, faixa de baixo mais larga). O conteúdo vai em `children` (desenho 2D) e a legenda opcional. */
export const Polaroide: React.FC<{ t: number; x: number; y: number; w?: number; rot?: number; legenda?: string; children?: React.ReactNode }> = ({ t, x, y, w = 420, rot = -4, legenda, children }) => (
  <Caixa t={t} x={x} y={y} w={w} rot={rot}>
    <div style={{ background: "#fbfaf6", padding: `${w * 0.06}px ${w * 0.06}px ${w * 0.2}px`, borderRadius: 8, border: `5px solid ${PET}`, position: "relative" }}>
      <div style={{ width: "100%", aspectRatio: "1 / 1", background: "#bfe9f2", overflow: "hidden", position: "relative", borderRadius: 4 }}>{children}</div>
      {legenda && <div style={{ position: "absolute", left: 0, right: 0, bottom: w * 0.05, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: w * 0.075, color: PET }}>{legenda}</div>}
    </div>
  </Caixa>
);

/** Lembrança do vôlei (dentro da polaroide): rede, bola chegando e a Bel de perfil simples, sem dor nem impacto. `chega` 0..1. */
export const FotoVolei: React.FC<{ chega?: number }> = ({ chega = 0.7 }) => {
  const bx = 300 - 150 * clamp01(chega), by = 120 + 40 * clamp01(chega);
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%">
      <rect width={400} height={400} fill="#9fdcf0" />
      <rect y={300} width={400} height={100} fill="#f2d48a" />
      {/* rede */}
      <rect x={330} y={130} width={8} height={200} fill={PET} />
      <rect x={330} y={130} width={70} height={60} fill="none" stroke="#fff" strokeWidth={4} />
      {[0, 1, 2].map((i) => <line key={i} x1={330} y1={145 + i * 15} x2={400} y2={145 + i * 15} stroke="#fff" strokeWidth={2} />)}
      {/* Bel de perfil (cabelo preto com mecha azul), olhando para a bola, surpresa */}
      <g transform="translate(110 210)">
        <path d="M-60 190 C-60 100 -40 60 0 60 C40 60 60 100 60 190Z" fill="#f4f0e6" stroke={PET} strokeWidth={5} />
        <circle cx={0} cy={0} r={62} fill="#d9a77e" stroke={PET} strokeWidth={5} />
        <path d="M-62 -6 C-70 -70 40 -90 62 -20 C30 -40 -10 -30 -62 -6Z" fill="#1e1a1c" />
        <path d="M-58 -20 C-80 30 -70 90 -50 120" stroke="#1e1a1c" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M-52 -2 C-70 40 -64 80 -48 110" stroke="#3d7bd8" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={28} cy={-6} r={7} fill={PET} />
        <ellipse cx={34} cy={30} rx={7} ry={9} fill={PET} />
      </g>
      {/* bola chegando, com tracinhos de movimento */}
      <g transform={`translate(${bx} ${by})`}>
        {[0, 1, 2].map((i) => <line key={i} x1={40 + i * 6} y1={-20 + i * 20} x2={90 + i * 6} y2={-30 + i * 20} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
        <circle r={34} fill="#fff7e0" stroke={PET} strokeWidth={5} />
        <path d="M-34 0 C-10 -10 10 -30 12 -32 M-20 26 C0 0 20 -4 33 -8 M2 34 C4 10 -6 -10 -24 -24" stroke="#3d7bd8" strokeWidth={5} fill="none" />
      </g>
    </svg>
  );
};

/** Spray nasal que MURCHA como balão (0 = cheio, 1 = murcho e caído). */
export const SprayMurcho: React.FC<{ t: number; x: number; y: number; w?: number; murcha?: number; texto: string }> = ({ t, x, y, w = 230, murcha = 0, texto }) => {
  const m = clamp01(murcha);
  return (
    <Caixa t={t} x={x} y={y} w={w}>
      <svg viewBox="0 0 200 300" width="100%">
        <g transform={`translate(100 280) rotate(${-18 * m}) scale(${1 + 0.18 * m} ${1 - 0.38 * m}) translate(-100 -280)`}>
          <path d="M70 70 L80 20 Q100 4 120 20 L130 70Z" fill="#eaf6f4" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
          <rect x={60} y={70} width={80} height={24} rx={8} fill={MENTA} stroke={PET} strokeWidth={8} />
          <path d={`M50 94 Q${40 - 14 * m} 200 50 270 Q100 ${290 - 10 * m} 150 270 Q${160 + 14 * m} 200 150 94Z`} fill="#ffffff" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
          <text x={100} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={PET}>{texto}</text>
        </g>
        {m > 0.3 && <path d="M160 40 q14 -6 22 4 M168 64 q12 0 16 10" stroke={PET} strokeWidth={6} fill="none" strokeLinecap="round" opacity={clamp01((m - 0.3) * 3)} />}
      </svg>
    </Caixa>
  );
};

/** Cartão FORMATO / RESPIRAÇÃO com vistos. */
export const CartaoFormato: React.FC<{ t: number; x: number; y: number; w?: number; formato: string; resp: string; vF?: number; vR?: number; destaqueR?: number }> = ({ t, x, y, w = 640, formato, resp, vF = 0, vR = 0, destaqueR = 0 }) => {
  const linha = (txt: string, v: number, d = 0) => (
    <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "18px 26px", borderRadius: 18, background: d > 0 ? `rgba(95,227,181,${0.25 * d})` : "transparent", transform: `scale(${1 + 0.06 * d})`, transformOrigin: "left center" }}>
      <svg width={78} height={78} viewBox="0 0 80 80">
        <rect x={5} y={5} width={70} height={70} rx={14} fill="#fff" stroke={PET} strokeWidth={7} />
        {v > 0 && <path d="M18 42 L34 58 L64 22" stroke={MENTA} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - clamp01(v))} />}
      </svg>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: PET }}>{txt}</span>
    </div>
  );
  return (
    <Caixa t={t} x={x} y={y} w={w}>
      <div style={{ background: "#f7fbfa", border: `7px solid ${PET}`, borderRadius: 28, padding: 20 }}>
        {linha(formato, vF)}
        {linha(resp, vR, destaqueR)}
      </div>
    </Caixa>
  );
};

/** Duas setas de ar (uma de cada lado do nariz), 2D. */
export const SetasAr: React.FC<{ t: number; cx: number; cy: number; abre?: number }> = ({ t, cx, cy, abre = 1 }) => {
  if (t < 0) return null;
  const s = pop(t);
  const seta = (sx: number) => (
    <g transform={`translate(${cx + sx * 110} ${cy}) scale(${sx * s} ${s})`}>
      <path d={`M0 0 C40 -10 70 -50 ${90 * abre} -110`} stroke={MENTA} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={`M${90 * abre - 30} -112 L${90 * abre} -112 L${90 * abre + 4} -80`} stroke={MENTA} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: SOMBRA }}>{seta(-1)}{seta(1)}</svg>;
};

/** Régua do tempo: barra que se estica (`estica` 0..1) da marca curta (semanas) até a longa (até 1 ano), com folhinhas de calendário. */
export const Regua22: React.FC<{ t: number; x: number; y: number; w?: number; estica?: number; curta: string; longa?: string; folhas?: string[] }> = ({ t, x, y, w = 900, estica = 0, curta, longa, folhas = [] }) => {
  if (t < 0) return null;
  const s = pop(t);
  const e = clamp01(estica);
  const xc = 0.22 * w, xl = mixN(0.22, 0.96, e) * w;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 260, transform: `scale(${s})`, transformOrigin: "left center", filter: SOMBRA }}>
      <div style={{ position: "absolute", left: 0, top: 110, width: w, height: 40, borderRadius: 20, background: "#f7fbfa", border: `6px solid ${PET}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 6, top: 116, width: Math.max(xc, xl) - 12, height: 28, borderRadius: 14, background: MENTA }} />
      {Array.from({ length: 13 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i / 12) * (w - 12) + 4, top: 150, width: 5, height: i % 3 === 0 ? 30 : 18, background: PET, borderRadius: 3 }} />)}
      <div style={{ position: "absolute", left: xc - 150, top: 24, width: 300, textAlign: "center", whiteSpace: "nowrap", display: "flex", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", textShadow: "0 4px 10px rgba(0,0,0,.5)" }}>{curta}</div>
      {longa && e > 0.05 && <div style={{ position: "absolute", left: xl - 300, top: 196, width: 330, textAlign: "right", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", textShadow: "0 4px 10px rgba(0,0,0,.5)", opacity: clamp01((e - 0.05) * 4) }}>{longa}</div>}
      {folhas.map((f, i) => {
        const fx = ((i + 1) / (folhas.length + 1)) * 0.74 + 0.22;
        if (e < (fx - 0.22) / 0.74) return null;
        return <div key={i} style={{ position: "absolute", left: fx * w - 60, top: -120, width: 130, height: 110, background: "#fff", border: `5px solid ${PET}`, borderRadius: 12, overflow: "hidden", fontFamily: FONT, fontWeight: 900, fontSize: 21, color: PET, textAlign: "center" }}>
          <div style={{ background: "#ff6b5e", height: 28 }} /><div style={{ paddingTop: 18 }}>{f}</div></div>;
      })}
    </div>
  );
};
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

/** Popup redondo do bebê (bebe_v4: manta, touca e gola; sempre vestido), esticando a mãozinha. */
export const PopupBebe: React.FC<{ t: number; x: number; y: number; D?: number; estica?: number; olhos?: "abertos" | "fechados" }> = ({ t, x, y, D = 300, estica = 1, olhos = "abertos" }) => {
  if (t < 0) return null;
  const s = Easing.out(Easing.back(1.5))(clamp01(t / 9));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: D, height: D, transform: `scale(${s})`, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxSizing: "border-box", boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#f6e7c8" }}>
      <ThreeCanvas width={D - 16} height={D - 16}>
        <color attach="background" args={["#f6e7c8"]} />
        <CamProps position={[0.05, 0.22, 0.55]} target={[0, 0.2, 0]} fov={30} />
        <hemisphereLight args={["#ffffff", "#7a6a5a", 1.1]} />
        <directionalLight position={[1, 3, 3]} intensity={1.3} />
        <Bebe olhos={olhos} bracos={[0, clamp01(estica)]} rotation={[0, -0.25, 0]} />
      </ThreeCanvas>
    </div>
  );
};

/** Placa adesiva de uma palavra (ex.: MÃO ÚNICA no alto do plano 2). */
export const PlacaTexto: React.FC<{ t: number; x: number; y: number; texto: string; cor?: string }> = ({ t, x, y, texto, cor = "#f4f7f8" }) => (
  <Caixa t={t} x={x} y={y} w={460} rot={-3}>
    <div style={{ background: cor, border: `7px solid ${PET}`, borderRadius: 20, padding: "16px 0", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: PET }}>{texto}</div>
  </Caixa>
);
