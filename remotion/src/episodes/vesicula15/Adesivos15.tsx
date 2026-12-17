// Ep. 15: adesivos 2D (traço chapado do canal: petróleo grosso + branco + menta). Textos sempre vêm de text.ts.
// Interrogação (capa), moldura quadrada da lupa (segue a ponta da bile), prato (refeição), dois pratos (pouco × muito), cartão VIDA,
// barriga inquieta (encolhe com os dias) e silhueta com o ponto da vesícula. Calendário e caixa de comentário vêm do Ep. 10.
import React from "react";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const sombra = "drop-shadow(0 8px 14px rgba(0,0,0,.45))";

export const Interrogacao: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 75 * s, width: 120 * s, height: 150 * s, opacity: o, filter: sombra, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150 * s, color: MENTA, WebkitTextStroke: `${6 * s}px ${PET}` }}>?</div>
);

/** Moldura quadrada da lupa (2D), centrada em (x, y). */
export const MolduraLupa: React.FC<{ x: number; y: number; lado?: number; o?: number }> = ({ x, y, lado = 220, o = 1 }) => (
  <svg style={{ position: "absolute", left: x - lado / 2 - 20, top: y - lado / 2 - 20, opacity: o, filter: sombra }} width={lado + 140} height={lado + 140}>
    <rect x={20} y={20} width={lado} height={lado} rx={lado * 0.18} fill="none" stroke={PET} strokeWidth={22} />
    <rect x={20} y={20} width={lado} height={lado} rx={lado * 0.18} fill="none" stroke={MENTA} strokeWidth={12} />
    <line x1={lado + 12} y1={lado + 12} x2={lado + 100} y2={lado + 100} stroke={PET} strokeWidth={30} strokeLinecap="round" />
    <line x1={lado + 12} y1={lado + 12} x2={lado + 100} y2={lado + 100} stroke="#f4efe2" strokeWidth={16} strokeLinecap="round" />
  </svg>
);

/** Prato com comida em blocos. `muito` 0..1: de pouca (menta) a muita (cinza). */
export const Prato: React.FC<{ x: number; y: number; w?: number; muito?: number; o?: number }> = ({ x, y, w = 260, muito = 0, o = 1 }) => {
  const n = 2 + Math.round(5 * clamp01(muito));
  const cor = muito > 0.5 ? "#9aa5a5" : MENTA;
  return (
    <svg style={{ position: "absolute", left: x - w / 2, top: y - w * 0.4, opacity: o, filter: sombra }} width={w} height={w * 0.8} viewBox="0 0 260 208">
      <ellipse cx={130} cy={130} rx={122} ry={62} fill="#fff" stroke={PET} strokeWidth={8} />
      <ellipse cx={130} cy={126} rx={84} ry={38} fill="#eef5f3" stroke={PET} strokeWidth={4} />
      {Array.from({ length: n }, (_, i) => {
        const cx = 130 + ((i % 4) - 1.5) * 34 + (i > 3 ? 17 : 0);
        const cy = 112 - Math.floor(i / 4) * 30;
        return <rect key={i} x={cx - 16} y={cy - 14} width={32} height={28} rx={8} fill={cor} stroke={PET} strokeWidth={5} />;
      })}
    </svg>
  );
};

export const CartaoVida: React.FC<{ texto: string; x: number; y: number; o?: number; s?: number }> = ({ texto, x, y, o = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(-4deg)`, opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 84, color: PET, background: MENTA, border: "8px solid #fff", borderRadius: 26, padding: "14px 46px", filter: sombra, letterSpacing: 3 }}>{texto}</div>
);

/** Barriga inquieta: tronco com umbigo e ondinhas; `s` 0..1 (encolhe até sumir com os dias). */
export const BarrigaInquieta: React.FC<{ x: number; y: number; s?: number; fase?: number }> = ({ x, y, s = 1, fase = 0 }) => (s <= 0.01 ? null : (
  <svg style={{ position: "absolute", left: x - 190 * s, top: y - 190 * s, filter: sombra }} width={380 * s} height={380 * s} viewBox="0 0 220 220">
    <circle cx={110} cy={110} r={104} fill="#fff" stroke={PET} strokeWidth={8} />
    <path d="M70 26 Q84 70 68 112 Q52 158 72 196 L148 196 Q168 158 152 112 Q136 70 150 26 Z" fill="#f2c9b4" stroke={PET} strokeWidth={7} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M82 ${104 + i * 24} q14 ${-14 + 9 * Math.sin(fase + i)} 28 0 t28 0`} fill="none" stroke="#c0574a" strokeWidth={7} strokeLinecap="round" />)}
    <circle cx={110} cy={82} r={5} fill={PET} />
  </svg>
));

/** Folha de calendário sem números. */
export const FolhaDia: React.FC<{ x: number; y: number; w?: number; rot?: number; o?: number }> = ({ x, y, w = 250, rot = 0, o = 1 }) => (
  <svg style={{ position: "absolute", left: x - w / 2, top: y - w / 2, opacity: o, transform: `rotate(${rot}deg)`, filter: sombra }} width={w} height={w} viewBox="0 0 200 200">
    <rect x={8} y={18} width={184} height={174} rx={20} fill="#fff" stroke={PET} strokeWidth={8} />
    <path d="M8 62 L8 38 Q8 18 28 18 L172 18 Q192 18 192 38 L192 62 Z" fill={MENTA} stroke={PET} strokeWidth={8} />
    {[56, 144].map((cx) => <rect key={cx} x={cx - 8} y={4} width={16} height={34} rx={8} fill="#fff" stroke={PET} strokeWidth={6} />)}
    {[0, 1, 2, 3].map((c) => [0, 1, 2].map((l) => <rect key={`${c}${l}`} x={32 + c * 36} y={80 + l * 32} width={26} height={22} rx={5} fill="#d5e8e6" />))}
  </svg>
);

/** Silhueta pequena com o ponto da vesícula (lado direito do paciente = esquerda da tela, logo abaixo das costelas). */
export const SilhuetaVesicula: React.FC<{ o?: number; top?: number; right?: number }> = ({ o = 1, top = 640, right = 40 }) => (
  <svg style={{ position: "absolute", right, top, opacity: o, filter: sombra }} width={150} height={300} viewBox="0 0 150 300">
    <rect x={0} y={0} width={150} height={300} rx={22} fill="rgba(6,45,51,.7)" stroke={MENTA} strokeWidth={4} />
    <g fill="#cfe9e5" stroke={PET} strokeWidth={3}>
      <circle cx={75} cy={46} r={24} />
      <path d="M45 78 Q75 70 105 78 L112 168 Q75 176 38 168 Z" />
      <path d="M48 170 L60 272 L72 272 L75 186 L78 272 L90 272 L102 170 Z" />
    </g>
    <path d="M44 100 Q70 92 100 104 L96 116 Q70 112 46 116 Z" fill="#b9877f" opacity={0.8} />
    <circle cx={60} cy={120} r={9} fill={MENTA} stroke="#fff" strokeWidth={3} />
  </svg>
);
