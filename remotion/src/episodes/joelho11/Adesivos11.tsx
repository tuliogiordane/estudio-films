// Ep. 11: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta). `t` = quadros desde que apareceu.
// Cartão com visto, comprimido, faixa elástica, brilho de robô, ícones de salto e corrida com traço suave, confete, rótulos da régua.
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(2)));
const Caixa: React.FC<{ t: number; x: number; y: number; w: number; h: number; rot?: number; murcha?: number; children: React.ReactNode }> = ({ t, x, y, w, h, rot = 0, murcha = 0, children }) =>
  t < 0 ? null : (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${pop(t) * (1 - 0.35 * clamp01(murcha))}) rotate(${rot}deg)`, opacity: 1 - 0.5 * clamp01(murcha), filter: SOMBRA }}>{children}</div>
  );

export const CartaoVisto: React.FC<{ t: number; x: number; y: number; texto: string; visto?: number }> = ({ t, x, y, texto, visto = 1 }) => (
  <Caixa t={t} x={x} y={y} w={560} h={150} rot={-3}>
    <div style={{ width: "100%", height: "100%", background: "#fff", border: `8px solid ${PET}`, borderRadius: 26, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", boxSizing: "border-box" }}>
      <svg width={84} height={84} viewBox="0 0 100 100"><rect x={8} y={8} width={84} height={84} rx={18} fill="#e9f7f2" stroke={PET} strokeWidth={8} />
        <path d="M24 52 L44 72 L80 30" fill="none" stroke={MENTA} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - clamp01(visto))} /></svg>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: PET, whiteSpace: "nowrap" }}>{texto}</div>
    </div>
  </Caixa>
);

export const Comprimido: React.FC<{ t: number; x: number; y: number; murcha?: number }> = ({ t, x, y, murcha }) => (
  <Caixa t={t} x={x} y={y} w={200} h={110} rot={-18} murcha={murcha}>
    <svg viewBox="0 0 200 110" width={200} height={110}><rect x={8} y={8} width={184} height={94} rx={47} fill="#fff" stroke={PET} strokeWidth={8} />
      <path d="M100 8 L100 102" stroke={PET} strokeWidth={6} /><rect x={104} y={12} width={84} height={86} rx={40} fill={MENTA} /></svg>
  </Caixa>
);

export const Faixa: React.FC<{ t: number; x: number; y: number; murcha?: number }> = ({ t, x, y, murcha }) => (
  <Caixa t={t} x={x} y={y} w={240} h={140} rot={10} murcha={murcha}>
    <svg viewBox="0 0 240 140" width={240} height={140}><path d="M14 100 C 60 20, 120 140, 170 50 S 230 40, 226 40" fill="none" stroke={PET} strokeWidth={34} strokeLinecap="round" />
      <path d="M14 100 C 60 20, 120 140, 170 50 S 230 40, 226 40" fill="none" stroke="#ffb3c1" strokeWidth={20} strokeLinecap="round" /></svg>
  </Caixa>
);

/** Brilho de robô (estrelinha de 4 pontas + porquinha). */
export const BrilhoRobo: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <Caixa t={t} x={x} y={y} w={190} h={190} rot={8}>
    <svg viewBox="0 0 100 100" width={190} height={190}>
      <path d="M50 4 L60 40 L96 50 L60 60 L50 96 L40 60 L4 50 L40 40 Z" fill="#e7f0f4" stroke={PET} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={50} cy={50} r={12} fill="#c9d3da" stroke={PET} strokeWidth={4} />
      {[0, 60, 120].map((a) => <rect key={a} x={48} y={38} width={4} height={24} fill={PET} transform={`rotate(${a} 50 50)`} />)}
    </svg>
  </Caixa>
);

/** Ícone de salto ou corrida (bonequinho), com traço suave diagonal por cima. */
export const IconeLimite: React.FC<{ t: number; x: number; y: number; tipo: "salto" | "corrida"; traco?: number }> = ({ t, x, y, tipo, traco = 1 }) => (
  <Caixa t={t} x={x} y={y} w={190} h={190}>
    <svg viewBox="0 0 100 100" width={190} height={190}>
      <circle cx={50} cy={50} r={44} fill="#fff" stroke={PET} strokeWidth={6} />
      <circle cx={tipo === "salto" ? 50 : 56} cy={24} r={7} fill={PET} />
      {tipo === "salto" ? (
        <path d="M50 32 L50 56 M50 40 L36 30 M50 40 L64 30 M50 56 L40 68 M50 56 L60 68 M30 82 L70 82" stroke={PET} strokeWidth={6} strokeLinecap="round" fill="none" />
      ) : (
        <path d="M54 32 L48 54 M52 38 L66 46 M52 38 L38 44 M48 54 L60 66 L56 78 M48 54 L36 66 L26 64" stroke={PET} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      <path d="M22 78 L78 22" stroke="#ef8a87" strokeWidth={8} strokeLinecap="round" strokeDasharray={80} strokeDashoffset={80 * (1 - clamp01(traco))} opacity={0.9} />
    </svg>
  </Caixa>
);

export const Confete: React.FC<{ t: number; seed?: number }> = ({ t, seed = 1 }) => {
  if (t < 0) return null;
  const cores = [MENTA, "#ffd36b", "#ff9fb0", "#8fd0ff", "#fff"];
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 36 }, (_, i) => {
        const r = Math.sin(i * 12.9898 * seed) * 43758.5453, f = r - Math.floor(r);
        const x = 80 + ((i * 197) % 920), y = 260 + ((t * (3 + f * 3) + i * 53) % 1000);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: cores[i % 5], borderRadius: 4, border: `3px solid ${PET}`, transform: `rotate(${(t * 7 + i * 40) % 360}deg)` }} />;
      })}
    </div>
  );
};

/** Rótulo de chão da régua (placa branca com texto). */
export const PlacaRegua: React.FC<{ x: number; y: number; texto: string; acesa?: boolean }> = ({ x, y, texto, acesa }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", background: acesa ? MENTA : "#fff", border: `6px solid ${PET}`, borderRadius: 18, padding: "8px 22px", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PET, filter: SOMBRA, whiteSpace: "nowrap" }}>{texto}</div>
);
