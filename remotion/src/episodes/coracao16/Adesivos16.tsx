// Ep. 16: adesivos 2D (SVG próprio, traço do canal: contorno branco grosso, linha petróleo, menta). `t` = quadros desde que apareceu
// (negativo = ainda não); animações internas por progresso 0..1. Textos vêm de text.ts.
//  - <AdesivoCaderno>   piada 1: caderno de lição com um braço mecânico de desenho escrevendo; `fecha` 0..1 fecha a capa.
//  - <CaixinhaRemedio>  remédio: caixinha de 7 dias; `acesos` 0..7 (fracionário = o próximo acendendo); `pisca` = sáb/dom piscando.
//  - <SinalBatida>      CTA: traço de batimento menta (não é o pulso de luz).
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const pop = (t: number, dur = 12, folga = 2.0) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";

export const AdesivoCaderno: React.FC<{ t: number; x: number; y: number; w?: number; escreve?: number; fecha?: number }> = ({ t, x, y, w = 330, escreve = 0.6, fecha = 0 }) => {
  if (t < 0) return null;
  const s = pop(t);
  const f = clamp01(fecha);
  const ang = 8 * Math.sin(escreve * 18);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.45, width: w, height: w * 0.9, transform: `scale(${s}) rotate(-6deg)`, filter: SOMBRA }}>
      <svg viewBox="0 0 200 180" width={w} height={w * 0.9}>
        {/* páginas */}
        <rect x={20} y={30} width={150} height={130} rx={10} fill="#fff" stroke={PET} strokeWidth={6} />
        {[60, 82, 104, 126].map((yy, i) => <line key={yy} x1={36} y1={yy} x2={36 + 110 * clamp01(escreve * 4 - i)} y2={yy} stroke="#7aa8ad" strokeWidth={5} strokeLinecap="round" />)}
        {[45, 70, 95, 120, 145].map((yy) => <circle key={yy} cx={20} cy={yy} r={5} fill={PET} />)}
        {/* capa que fecha (gira em volta da espiral) */}
        <g transform={`translate(20 0) scale(${1 - 2 * f} 1) translate(-20 0)`} opacity={f > 0.02 ? 1 : 0}>
          <rect x={20} y={30} width={150} height={130} rx={10} fill={MENTA} stroke={PET} strokeWidth={6} />
          <rect x={60} y={70} width={70} height={26} rx={6} fill="#fff" stroke={PET} strokeWidth={4} />
        </g>
        {/* braço mecânico com lápis (some quando fecha) */}
        <g opacity={1 - f} transform={`rotate(${ang} 175 20)`}>
          <rect x={160} y={8} width={30} height={22} rx={6} fill="#b0bec5" stroke={PET} strokeWidth={5} />
          <line x1={172} y1={28} x2={150} y2={70} stroke="#90a4ae" strokeWidth={10} strokeLinecap="round" />
          <circle cx={150} cy={70} r={8} fill="#b0bec5" stroke={PET} strokeWidth={4} />
          <line x1={150} y1={70} x2={122} y2={98} stroke="#90a4ae" strokeWidth={9} strokeLinecap="round" />
          <polygon points="118,94 128,104 108,118" fill="#ffd23f" stroke={PET} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
};

export const CaixinhaRemedio: React.FC<{ t: number; x: number; y: number; w?: number; dias: string; acesos?: number; pisca?: number }> = ({ t, x, y, w = 900, dias, acesos = 0, pisca = 0 }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 1.6);
  const cel = (w - 60) / 7;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: cel * 1.55, transform: `scale(${s})`, filter: SOMBRA }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", borderRadius: 30, padding: 10, boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 6, height: "100%", border: `6px solid ${PET}`, borderRadius: 22, padding: 8, boxSizing: "border-box", background: "#e8f4f4" }}>
          {dias.split("").map((d, i) => {
            const a = clamp01(acesos - i);
            const fim = i >= 5 ? pisca : 0;
            const luz = Math.max(a, fim);
            return (
              <div key={i} style={{ flex: 1, borderRadius: 14, border: `5px solid ${PET}`, background: luz > 0.5 ? MENTA : "#cfe3e4", boxShadow: luz > 0.5 ? `0 0 ${24 * luz}px ${MENTA}` : "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "10px 0" }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: cel * 0.4, color: PET }}>{d}</div>
                <div style={{ width: cel * 0.34, height: cel * 0.22, borderRadius: cel, background: "#fff", border: `4px solid ${PET}`, opacity: 0.4 + 0.6 * luz }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SinalBatida: React.FC<{ x: number; y: number; w?: number; p?: number; o?: number }> = ({ x, y, w = 220, p = 1, o = 1 }) => (
  <svg style={{ position: "absolute", left: x - w / 2, top: y - w * 0.25, opacity: o, filter: `drop-shadow(0 0 10px ${MENTA})` }} width={w} height={w * 0.5} viewBox="0 0 100 50">
    <path d="M2 28 L30 28 L38 12 L48 42 L56 6 L64 28 L98 28" fill="none" stroke={MENTA} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(p)} />
  </svg>
);

/** Silhueta pequena no canto (closes da cirurgia): corpo inteiro com o PEITO aceso (onde estamos). */
export const MiniPeito: React.FC<{ o?: number; top?: number; right?: number }> = ({ o = 1, top = 640, right = 40 }) => (
  <div style={{ position: "absolute", top, right, width: 150, height: 300, opacity: o, background: "rgba(6,45,51,.78)", border: `3px solid ${MENTA}`, borderRadius: 18 }}>
    <svg viewBox="0 0 60 120" width={150} height={300}>
      <circle cx={30} cy={17} r={9} fill="#d6eeee" />
      <path d="M17 30 Q30 26 43 30 L45 64 L38 66 L37 108 L31 108 L30 72 L29 108 L23 108 L22 66 L15 64 Z" fill="#d6eeee" />
      <circle cx={32} cy={41} r={5.5} fill={MENTA} stroke="#fff" strokeWidth={1.6} />
    </svg>
  </div>
);
