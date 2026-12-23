// Peças comuns das montagens dos Eps. 18, 19 e 11: cartão final, caixa do título da capa, chamada menor e lupa 2D.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CartaoFinal, Chamada, TituloCapa } from "../rim14/Hud";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
export const cartaoDe = (palavra: string, arroba: string, avisoIA: string): React.FC => () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, f / 6) }}>
      <CartaoFinal palavra={palavra} arroba={arroba} avisoIA={avisoIA} letras={clamp01((f - 3) / 16)} />
    </AbsoluteFill>
  );
};

/** Pergunta da capa numa caixa petróleo com borda menta (y 318 a 568). */
export const Capa: React.FC<{ texto: string }> = ({ texto }) => (
  <>
    <div style={{ position: "absolute", left: 80, right: 80, top: 318, height: 250, background: "rgba(6,45,51,.9)", border: `5px solid ${MENTA}`, borderRadius: 34 }} />
    <TituloCapa texto={texto} top={330} />
  </>
);

/** Chamada comprida: encolhe para não encostar nas bordas. */
export const ChamadaLarga: React.FC<{ texto: string; o?: number; s?: number }> = ({ texto, o, s = 0.86 }) => (
  <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "540px 235px" }}><Chamada texto={texto} o={o} /></div>
);

/** Lupa 2D (aro menta + cabo que sai pela borda do quadro, como se a mão estivesse fora dele). `ang` = direção do cabo em graus. */
export const Lupa2D: React.FC<{ x: number; y: number; r: number; ang?: number; aro?: boolean }> = ({ x, y, r, ang = 40, aro = true }) => {
  const a = (ang * Math.PI) / 180;
  const p = (d: number) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const [x0, y0] = p(r + 8), [x1, y1] = p(r + 90), [x2, y2] = p(r + 1500);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.45))" }} width={1080} height={1920}>
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={PET} strokeWidth={34} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={MENTA} strokeWidth={22} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={PET} strokeWidth={66} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#24565c" strokeWidth={46} strokeLinecap="round" />
      {aro && <><circle cx={x} cy={y} r={r} fill="rgba(207,238,230,.12)" stroke={PET} strokeWidth={34} /><circle cx={x} cy={y} r={r} fill="none" stroke={MENTA} strokeWidth={22} /></>}
      {aro && <path d={`M${x - r * 0.7},${y - r * 0.15} A${r * 0.72},${r * 0.72} 0 0 1 ${x - r * 0.15},${y - r * 0.7}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />}
    </svg>
  );
};
