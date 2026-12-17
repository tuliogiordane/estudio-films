// Ep. 17: adesivos 2D (humor e apoio): cartinha "tchau" com fio de mochila, folhas caindo, vasinhos de fundo, silhueta da cabeça.
import React from "react";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b4a50";
const SOMBRA = "drop-shadow(0 8px 14px rgba(0,0,0,.35))";
const pop = (t: number, dur = 10) => { const x = clamp01(t / dur); return x < 1 ? 1 - (1 - x) ** 3 * Math.cos(x * 7) : 1; };

/** Cartinha de demissão "TCHAU!" levada por um fio de cabelo de mochila nas costas (piada do plano 9). */
export const CartinhaTchau: React.FC<{ t: number; x: number; y: number; texto: string; anda?: number }> = ({ t, x, y, texto, anda = 0 }) => {
  if (t < 0) return null;
  const s = pop(t);
  return (
    <div style={{ position: "absolute", left: x - 170 + anda * 260, top: y - 150, width: 340, height: 300, transform: `scale(${s}) rotate(${-5 + 4 * Math.sin(anda * 9)}deg)`, filter: SOMBRA }}>
      <svg viewBox="0 0 340 300" width={340} height={300}>
        {/* o fio de cabelo, de perninhas, com mochila */}
        <path d="M250 250 C 255 190, 245 140, 262 70" stroke="#3a2a1f" strokeWidth={9} fill="none" strokeLinecap="round" />
        <circle cx={262} cy={66} r={9} fill={MENTA} stroke={PET} strokeWidth={3} />
        <rect x={262} y={120} width={44} height={54} rx={12} fill="#ffd84a" stroke={PET} strokeWidth={5} />
        <path d="M262 128 Q 250 140 252 160" stroke={PET} strokeWidth={4} fill="none" />
        <path d="M250 250 L 238 290 M250 250 L 266 290" stroke="#3a2a1f" strokeWidth={7} strokeLinecap="round" />
        {/* cartinha */}
        <rect x={20} y={70} width={200} height={140} rx={14} fill="#fff" stroke={PET} strokeWidth={6} />
        <path d="M20 84 L120 150 L220 84" stroke={PET} strokeWidth={5} fill="none" />
        <text x={120} y={196} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={PET}>{texto}</text>
        <path d="M220 150 L250 190" stroke="#3a2a1f" strokeWidth={6} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/** Folhas de outono caindo (2D), para a queda dos fios plantados. `p` 0..1. */
export const FolhasCaindo: React.FC<{ p: number; o?: number }> = ({ p, o = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, filter: SOMBRA }}>
    {Array.from({ length: 7 }, (_, i) => {
      const x = 160 + i * 130 + 50 * Math.sin(p * 6 + i);
      const y = 380 + ((p * 900 + i * 117) % 900);
      const r = (p * 360 + i * 50) % 360;
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
          <path d="M0 -26 C 20 -18, 22 12, 0 26 C -22 12, -20 -18, 0 -26 Z" fill={["#f2a65a", "#e8834e", "#ffd84a"][i % 3]} stroke={PET} strokeWidth={4} />
          <path d="M0 -22 L0 24" stroke={PET} strokeWidth={3} />
        </g>
      );
    })}
  </svg>
);

/** Vasinhos menta de fundo (plano 12A), em 2D, atrás da Lupa. */
export const VasinhosFundo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {[160, 400, 680, 920].map((x, i) => (
      <g key={x} transform={`translate(${x},${1040 - (i % 2) * 60})`} opacity={0.55}>
        <rect x={-50} y={0} width={100} height={80} rx={12} fill="#2c8f80" />
        {[-24, 0, 24].map((dx) => <path key={dx} d={`M${dx} 0 C ${dx - 10} -40, ${dx + 12} -70, ${dx + 4} -100`} stroke={MENTA} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </g>
    ))}
  </svg>
);

/** Silhueta pequena da cabeça vista de lado, com a parte marcada (frente ou trás) acesa. */
export const MiniCabeca: React.FC<{ lado: "frente" | "tras"; o?: number; top?: number; right?: number }> = ({ lado, o = 1, top = 640, right = 40 }) => (
  <div style={{ position: "absolute", top, right, width: 170, height: 190, opacity: o, background: "rgba(6,45,51,.78)", border: `3px solid ${MENTA}`, borderRadius: 18 }}>
    <svg viewBox="0 0 85 95" width={170} height={190}>
      <path d="M22 78 L22 64 C 10 58, 10 28, 30 16 C 50 6, 72 18, 72 40 L 78 52 L 71 55 L 70 66 L 58 68 L 58 78 Z" fill="#d6eeee" />
      {lado === "tras"
        ? <path d="M16 46 C 14 36, 18 26, 26 20" stroke={MENTA} strokeWidth={7} fill="none" strokeLinecap="round" />
        : <path d="M52 12 C 62 14, 68 20, 71 28" stroke={MENTA} strokeWidth={7} fill="none" strokeLinecap="round" />}
    </svg>
  </div>
);
