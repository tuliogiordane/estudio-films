// Ep. 08: HUD DAS ONDAS DE DOR (cenas 5, 6 e 7). Painel 2D no alto: a linha da dor desenha 3 picos (cólica em ondas);
// a chave "20 a 60 min" marca a duração de uma onda; no modo calmo (`reta`) a linha vira uma reta menta (pedra que nem dói).
import React from "react";
import { FONT } from "../../common/fonts";
import { AMARELO, clamp01, CONTORNO, MENTA, pop, suave } from "./comum";

export type HudOndasProps = {
  /** Quadros desde que o painel apareceu (negativo = escondido). */
  t: number;
  /** Canto superior esquerdo e largura (px). Altura = 0,42 · w. */
  x?: number;
  y?: number;
  w?: number;
  /** Quanto da linha já foi desenhado (0..1, da esquerda para a direita). Cada pico ocupa ~1/3. */
  desenho?: number;
  /** Número de picos. */
  picos?: number;
  /** 0 = linha das ondas · 1 = reta calma (menta). */
  reta?: number;
  /** Chave "20 a 60 min" sobre o 2º pico (0..1). */
  rotulo?: number;
  texto?: string;
};

const onda = (x: number, c: number) => {
  // subida rápida, platô curto, descida mais lenta
  const d = x - c;
  if (d < -0.07) return 0;
  if (d < 0) return Math.pow(suave(-0.07, 0, d), 1.2);
  return Math.exp(-((d / 0.1) ** 2));
};

export const HudOndas: React.FC<HudOndasProps> = ({ t, x = 90, y = 400, w = 900, desenho = 1, picos = 3, reta = 0, rotulo = 0, texto = "20 to 60 min" }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 1.6);
  const h = w * 0.42;
  const px = 70, py = 46, gw = w - px - 40, gh = h - py - 64;
  const centros = Array.from({ length: picos }, (_, k) => (k + 0.42) / picos);
  const N = 220;
  const fim = clamp01(desenho);
  const pts: string[] = [];
  let ult: [number, number] = [px, py + gh];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    if (u > fim) break;
    const yo = Math.max(...centros.map((c) => onda(u, c))) * 0.92 + 0.05;
    const yv = yo * (1 - reta) + 0.12 * reta;
    const X = px + u * gw;
    const Y = py + gh - yv * gh;
    pts.push(`${X.toFixed(1)},${Y.toFixed(1)}`);
    ult = [X, Y];
  }
  const cor = reta > 0.5 ? MENTA : "#ff9a5c";
  // chave sobre o 2º pico (ou o do meio)
  const c2 = centros[Math.min(1, picos - 1)];
  const a = px + (c2 - 0.085) * gw, b = px + (c2 + 0.2) * gw;
  const yb = py - 8;
  const ro = clamp01(rotulo) * (1 - reta);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 0%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.5))" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(4,36,40,.82)", border: `5px solid ${MENTA}`, borderRadius: 34 }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="hudOndaGr" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={AMARELO} />
            <stop offset="1" stopColor="#ff7a5c" />
          </linearGradient>
        </defs>
        {/* eixos */}
        <line x1={px} y1={py - 6} x2={px} y2={py + gh} stroke="#9fd9cb" strokeWidth={4} strokeLinecap="round" />
        <line x1={px} y1={py + gh} x2={px + gw} y2={py + gh} stroke="#9fd9cb" strokeWidth={4} strokeLinecap="round" />
        <text x={px - 30} y={py + gh / 2 + 10} fill="#cfeee6" fontFamily={FONT} fontWeight={900} fontSize={28} textAnchor="middle" transform={`rotate(-90 ${px - 30} ${py + gh / 2})`}>
          PAIN
        </text>
        <text x={px + gw} y={py + gh + 44} fill="#cfeee6" fontFamily={FONT} fontWeight={800} fontSize={28} textAnchor="end">
          TIME →
        </text>
        {/* linha */}
        {pts.length > 1 ? (
          <>
            <polyline points={pts.join(" ")} fill="none" stroke={CONTORNO} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={pts.join(" ")} fill="none" stroke={reta > 0.5 ? MENTA : "url(#hudOndaGr)"} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={ult[0]} cy={ult[1]} r={12} fill={cor} stroke="#fff" strokeWidth={4} />
          </>
        ) : null}
        {/* chave "20 a 60 min" */}
        {ro > 0.01 ? (
          <g opacity={ro}>
            <path d={`M${a} ${yb + 18} Q${a} ${yb} ${a + 18} ${yb} L${(a + b) / 2 - 14} ${yb} L${(a + b) / 2} ${yb - 14} L${(a + b) / 2 + 14} ${yb} L${b - 18} ${yb} Q${b} ${yb} ${b} ${yb + 18}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
      {ro > 0.01 ? (
        <div style={{ position: "absolute", left: (a + b) / 2 - 220, width: 440, top: -96, textAlign: "center", opacity: ro, transform: `translateY(${(1 - ro) * 12}px)` }}>
          <span style={{ display: "inline-block", background: "#fff", color: CONTORNO, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: "6px 26px", borderRadius: 40, border: `5px solid ${CONTORNO}` }}>{texto}</span>
        </div>
      ) : null}
    </div>
  );
};
