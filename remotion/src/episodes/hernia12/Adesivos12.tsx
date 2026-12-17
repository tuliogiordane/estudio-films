// Ep. 12: adesivos 2D: círculo do caroço (menta pulsando / âmbar parado), carocinho personagem, máscara de anestesia,
// ícones de alerta, cruz menta, janela redonda da lupa (moldura) e seta de pressão.
import React from "react";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b4a50";
const AMBAR = "#ffb020";
const SOMBRA = "drop-shadow(0 8px 14px rgba(0,0,0,.35))";

export const CirculoCaroco: React.FC<{ x: number; y: number; r?: number; pulso?: number; ambar?: boolean; o?: number }> = ({ x, y, r = 70, pulso = 0, ambar, o = 1 }) => {
  const k = 1 + 0.12 * Math.sin(pulso * Math.PI * 2);
  const cor = ambar ? AMBAR : MENTA;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, filter: SOMBRA }}>
      <circle cx={x} cy={y} r={r * (ambar ? 1 : k)} fill="none" stroke={PET} strokeWidth={16} />
      <circle cx={x} cy={y} r={r * (ambar ? 1 : k)} fill="none" stroke={cor} strokeWidth={9} />
    </svg>
  );
};

/** Carocinho: feijãozinho bege com olhos; `dorme` fecha os olhos; `espia` mostra só metade (atrás da almofada). */
export const Carocinho: React.FC<{ x: number; y: number; s?: number; dorme?: boolean; espia?: boolean; o?: number }> = ({ x, y, s = 1, dorme, espia, o = 1 }) => (
  <svg width={220 * s} height={180 * s} viewBox="0 0 220 180" style={{ position: "absolute", left: x - 110 * s, top: y - 90 * s, opacity: o, filter: SOMBRA, clipPath: espia ? "inset(0 0 45% 0)" : undefined }}>
    <path d="M40 110 C 20 50, 90 20, 130 40 C 190 60, 200 140, 140 150 C 100 158, 55 150, 40 110 Z" fill="#e9c9a2" stroke={PET} strokeWidth={7} />
    {dorme ? (
      <g stroke={PET} strokeWidth={6} fill="none" strokeLinecap="round"><path d="M85 85 Q 95 95 105 85" /><path d="M125 85 Q 135 95 145 85" /></g>
    ) : (
      <g fill={PET}><circle cx={95} cy={84} r={9} /><circle cx={135} cy={84} r={9} /><circle cx={98} cy={80} r={3} fill="#fff" /><circle cx={138} cy={80} r={3} fill="#fff" /></g>
    )}
    <path d="M105 110 Q 115 118 125 110" stroke={PET} strokeWidth={5} fill="none" strokeLinecap="round" />
    {dorme && <text x={170} y={50} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" stroke={PET} strokeWidth={2}>z</text>}
  </svg>
);

export const MascaraAnestesia: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: "absolute", left: x - 100, top: y - 100, opacity: o, filter: SOMBRA }}>
    <circle cx={100} cy={100} r={92} fill="rgba(6,45,51,.78)" stroke={MENTA} strokeWidth={6} />
    <path d="M60 85 Q 100 55 140 85 L 132 130 Q 100 150 68 130 Z" fill="#dff6ef" stroke={PET} strokeWidth={6} />
    <rect x={88} y={140} width={24} height={30} rx={6} fill={MENTA} stroke={PET} strokeWidth={5} />
    <path d="M60 90 L 30 80 M140 90 L 170 80" stroke={PET} strokeWidth={5} />
  </svg>
);

/** Ícone de alerta com rótulo (DURO, DOR, NÃO VOLTA, VÔMITO): só símbolo, nada de mostrar dor. */
export const IconeAlerta: React.FC<{ x: number; y: number; texto: string; tipo: "duro" | "dor" | "naoVolta" | "vomito"; o?: number }> = ({ x, y, texto, tipo, o = 1 }) => (
  <div style={{ position: "absolute", left: x - 140, top: y - 90, width: 280, opacity: o, display: "flex", flexDirection: "column", alignItems: "center", filter: SOMBRA }}>
    <svg width={130} height={130} viewBox="0 0 130 130">
      <circle cx={65} cy={65} r={58} fill="#fff" stroke={AMBAR} strokeWidth={9} />
      {tipo === "duro" && <rect x={38} y={38} width={54} height={54} rx={8} fill="#c7b9a6" stroke={PET} strokeWidth={6} />}
      {tipo === "dor" && <path d="M65 28 L 52 62 L 72 62 L 58 102" stroke={AMBAR} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      {tipo === "naoVolta" && <g stroke={PET} strokeWidth={8} fill="none" strokeLinecap="round"><path d="M88 50 A 28 28 0 1 0 92 78" /><path d="M82 38 L 90 52 L 74 56" /><path d="M30 100 L 100 30" stroke={AMBAR} /></g>}
      {tipo === "vomito" && <g><circle cx={65} cy={60} r={30} fill="#cdeccc" stroke={PET} strokeWidth={6} /><path d="M52 70 Q 65 60 78 70" stroke={PET} strokeWidth={5} fill="none" /><circle cx={55} cy={52} r={4} fill={PET} /><circle cx={75} cy={52} r={4} fill={PET} /></g>}
    </svg>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PET, background: "#fff", border: `5px solid ${AMBAR}`, borderRadius: 14, padding: "4px 16px", marginTop: 8 }}>{texto}</div>
  </div>
);

export const CruzMenta: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <svg width={300 * s} height={300 * s} viewBox="0 0 300 300" style={{ position: "absolute", left: x - 150 * s, top: y - 150 * s, opacity: o }}>
    <path d="M110 20 H190 V110 H280 V190 H190 V280 H110 V190 H20 V110 H110 Z" fill={MENTA} stroke="#fff" strokeWidth={10} opacity={0.85} />
  </svg>
);

/** Moldura (aro) da janela redonda da lupa. */
export const AroJanela: React.FC<{ cx: number; cy: number; r: number; o?: number }> = ({ cx, cy, r, o = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, filter: SOMBRA }}>
    <circle cx={cx} cy={cy} r={r + 10} fill="none" stroke={PET} strokeWidth={26} />
    <circle cx={cx} cy={cy} r={r + 10} fill="none" stroke={MENTA} strokeWidth={14} />
  </svg>
);

/** Seta de pressão (para baixo, na barriga do mini Pipo). */
export const SetaPressao: React.FC<{ x: number; y: number; p?: number; o?: number }> = ({ x, y, p = 1, o = 1 }) => (
  <svg width={120} height={160} viewBox="0 0 120 160" style={{ position: "absolute", left: x - 60, top: y - 80 + 14 * clamp01(p), opacity: o, filter: SOMBRA }}>
    <path d="M45 10 H75 V90 H105 L60 150 L15 90 H45 Z" fill={AMBAR} stroke={PET} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
