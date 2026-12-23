// Ep. 20: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta). `t` = quadros desde que apareceu.
// Textos SEMPRE de text.ts. O sorvete reaproveita o do Ep. 19 (import, sem editar).
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(2)));
const Caixa: React.FC<{ t: number; x: number; y: number; w: number; rot?: number; children: React.ReactNode }> = ({ t, x, y, w, rot = 0, children }) => {
  if (t < 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${pop(t)}) rotate(${rot}deg)`, transformOrigin: "center", filter: SOMBRA }}>{children}</div>;
};

/** Página do caderno vista de cima: SETE tracinhos (acendem um a um com `tracinhos` 0..7) e a régua "7 NUM ANO". */
export const PaginaSete: React.FC<{ x?: number; y?: number; w?: number; titulo: string; marca7: string; rotulo: string; tracinhos?: number; regua?: number }> = ({ x = 90, y = 330, w = 900, titulo, marca7, rotulo, tracinhos = 7, regua = 1 }) => {
  const h = w * 1.2, R0 = 90, R1 = w - 70, passo = (R1 - R0) / 8, ry = h * 0.66;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: SOMBRA }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        <rect x={6} y={6} width={w - 12} height={h - 12} rx={26} fill="#fffdf5" stroke={PET} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={60} x2={w - 40} y1={170 + i * 60} y2={170 + i * 60} stroke="#cfe3e4" strokeWidth={3} />)}
        <line x1={70} x2={70} y1={20} y2={h - 20} stroke="#f4a7a5" strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={26} cy={80 + i * ((h - 160) / 8)} r={9} fill={PET} />)}
        {Array.from({ length: 7 }, (_, i) => {
          const o = clamp01(tracinhos - i);
          return <line key={i} x1={150 + i * 95} x2={150 + i * 95} y1={210} y2={330} stroke={o >= 1 && tracinhos >= 7 ? "#e0564f" : PET} strokeWidth={14} strokeLinecap="round" opacity={o} />;
        })}
        <rect x={R0 - 20} y={ry - 40} width={R1 - R0 + 40} height={80} rx={14} fill="#fff" stroke={PET} strokeWidth={6} />
        <rect x={R0} y={ry - 18} width={(R1 - R0) * (7 / 8) * clamp01(regua)} height={36} rx={10} fill="#bfeee0" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={R0 + i * passo} x2={R0 + i * passo} y1={ry - 36} y2={ry - (i % 7 === 0 ? 6 : 20)} stroke={PET} strokeWidth={4} />)}
        <circle cx={R0 + 7 * passo} cy={ry} r={30} fill={regua >= 0.99 ? MENTA : "#fff"} stroke={PET} strokeWidth={6} />
        <text x={R0 + 7 * passo} y={ry + 13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={PET}>7</text>
      </svg>
      <div style={{ position: "absolute", left: 100, right: 40, top: 50, fontFamily: FONT, fontWeight: 900, fontSize: w * 0.06, color: PET }}>{titulo}</div>
      <div style={{ position: "absolute", left: 150, top: 350, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: PET, opacity: clamp01(tracinhos / 7) }}>{rotulo}</div>
      <div style={{ position: "absolute", left: R0 + 7 * passo - 140, width: 280, top: ry + 46, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 36, color: PET, opacity: clamp01(regua * 2 - 1) }}>{marca7}</div>
    </div>
  );
};

/** Última página do caderno com o adesivo "TCHAU, AMÍGDALAS!" e a capa que fecha (`fecha` 0..1, a capa gira por cima). */
export const UltimaPagina: React.FC<{ x?: number; y?: number; w?: number; texto: string; adesivo?: number; fecha?: number }> = ({ x = 140, y = 420, w = 800, texto, adesivo = 1, fecha = 0 }) => {
  const h = w * 1.2;
  const f = clamp01(fecha);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: SOMBRA, perspective: 2000 }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ position: "absolute" }}>
        <rect x={6} y={6} width={w - 12} height={h - 12} rx={26} fill="#fffdf5" stroke={PET} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={60} x2={w - 40} y1={170 + i * 60} y2={170 + i * 60} stroke="#cfe3e4" strokeWidth={3} />)}
      </svg>
      {adesivo > 0 && (
        <div style={{ position: "absolute", left: w * 0.1, top: h * 0.32, width: w * 0.8, transform: `scale(${pop(30 * adesivo)}) rotate(-6deg)` }}>
          <div style={{ background: MENTA, border: `8px solid ${PET}`, borderRadius: 40, padding: "36px 10px", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: w * 0.075, color: PET }}>{texto}</div>
        </div>
      )}
      {f > 0 && (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "left center", transform: `rotateY(${-180 + 180 * f}deg)`, backfaceVisibility: "hidden" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "#ff8a5c", border: `8px solid ${PET}`, boxSizing: "border-box" }} />
        </div>
      )}
    </div>
  );
};

const Svg: React.FC<{ vb: string; children: React.ReactNode }> = ({ vb, children }) => <svg viewBox={vb} width="100%" style={{ display: "block" }}>{children}</svg>;

/** Estrelinhas de sono (anestesia: dorme e não sente). */
export const EstrelasSono: React.FC<{ t: number; x: number; y: number; w?: number; fase?: number }> = ({ t, x, y, w = 260, fase = 0 }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <Svg vb="0 0 200 160">
      {[[40, 110, 26], [110, 70, 36], [165, 30, 22]].map(([cx, cy, r], i) => {
        const s = 1 + 0.08 * Math.sin(fase * 6 + i * 2);
        const pts = Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2 - Math.PI / 2; const rr = k % 2 ? r * 0.45 : r; return `${cx + Math.cos(a) * rr * s},${cy + Math.sin(a) * rr * s}`; }).join(" ");
        return <polygon key={i} points={pts} fill="#fff6c8" stroke={PET} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </Svg>
  </Caixa>
);

/** Casinha (vai para casa no mesmo dia/no dia seguinte). */
export const Casinha: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 200 }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <Svg vb="0 0 200 180">
      <path d="M20 90 L100 20 L180 90" fill="none" stroke={PET} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={40} y={85} width={120} height={85} rx={8} fill="#fff" stroke={PET} strokeWidth={8} />
      <rect x={85} y={115} width={32} height={55} rx={5} fill={MENTA} stroke={PET} strokeWidth={6} />
      <path d="M100 20 L180 90 L20 90Z" fill="#ff8a5c" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
    </Svg>
  </Caixa>
);

/** Copo d'água que enche (`nivel` 0..1). */
export const Copo: React.FC<{ t: number; x: number; y: number; w?: number; nivel?: number }> = ({ t, x, y, w = 170, nivel = 1 }) => {
  const n = clamp01(nivel);
  return (
    <Caixa t={t} x={x} y={y} w={w}>
      <Svg vb="0 0 140 200">
        <defs><clipPath id="copo20"><path d="M20 20 L120 20 L108 185 L32 185Z" /></clipPath></defs>
        <g clipPath="url(#copo20)"><rect x={0} y={185 - 160 * n} width={140} height={200} fill="#8fd3e8" /><rect x={0} y={185 - 160 * n} width={140} height={8} fill="#c9eef7" /></g>
        <path d="M20 20 L120 20 L108 185 L32 185Z" fill="none" stroke={PET} strokeWidth={9} strokeLinejoin="round" />
      </Svg>
    </Caixa>
  );
};

/** Picolé (gelado alivia). */
export const Picole: React.FC<{ t: number; x: number; y: number; w?: number; rot?: number }> = ({ t, x, y, w = 150, rot = -8 }) => (
  <Caixa t={t} x={x} y={y} w={w} rot={rot}>
    <Svg vb="0 0 120 220">
      <rect x={52} y={150} width={16} height={62} rx={8} fill="#e8c48f" stroke={PET} strokeWidth={6} />
      <path d="M15 60 Q15 10 60 10 Q105 10 105 60 L105 150 Q105 160 95 160 L25 160 Q15 160 15 150Z" fill="#ff9ec0" stroke={PET} strokeWidth={8} />
      <path d="M15 95 L105 95" stroke="#ffd2e2" strokeWidth={14} />
    </Svg>
  </Caixa>
);

/** Gelatina (tremidinha com `treme`). */
export const Gelatina: React.FC<{ t: number; x: number; y: number; w?: number; treme?: number }> = ({ t, x, y, w = 190, treme = 0 }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <Svg vb="0 0 180 150">
      <ellipse cx={90} cy={130} rx={80} ry={14} fill="#fff" stroke={PET} strokeWidth={6} />
      <g transform={`translate(90 125) skewX(${6 * Math.sin(treme * 8)}) translate(-90 -125)`}>
        <path d="M35 125 L45 40 Q90 25 135 40 L145 125Z" fill="#7fd6a8" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
        <path d="M58 55 L62 110" stroke="#c6f1da" strokeWidth={10} strokeLinecap="round" />
      </g>
    </Svg>
  </Caixa>
);

/** Salgadinho crocante com a plaquinha "DEPOIS" (comida dura só depois). */
export const Salgadinho: React.FC<{ t: number; x: number; y: number; w?: number; placa: string }> = ({ t, x, y, w = 220, placa }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <Svg vb="0 0 200 220">
      <path d="M40 40 L160 40 L150 190 L50 190Z" fill="#ffd84a" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
      <path d="M40 40 Q100 15 160 40" fill="none" stroke={PET} strokeWidth={8} />
      {[[80, 100], [120, 130], [90, 155]].map(([cx, cy], i) => <path key={i} d={`M${cx - 18} ${cy} L${cx} ${cy - 16} L${cx + 18} ${cy} L${cx} ${cy + 12}Z`} fill="#f39b3d" stroke={PET} strokeWidth={5} />)}
    </Svg>
    <div style={{ position: "absolute", left: -20, right: -20, bottom: -36, background: "#fff", border: `6px solid ${PET}`, borderRadius: 16, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: w * 0.17, color: PET, padding: "6px 0" }}>{placa}</div>
  </Caixa>
);

/** Ponto de interrogação (piada do Zeca). */
export const Interrogacao: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 140 }) => (
  <Caixa t={t} x={x} y={y} w={w} rot={10}>
    <div style={{ width: w, height: w, borderRadius: "50%", background: "#fff", border: `8px solid ${PET}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: w * 0.7, color: PET, boxSizing: "border-box" }}>?</div>
  </Caixa>
);

/** Cartão de alerta em tela cheia: gotinha vermelha LISA (sem respingo) + seta que se desenha até a placa HOSPITAL. */
export const CartaoAlerta: React.FC<{ texto: string; hospital: string; seta?: number }> = ({ texto, hospital, seta = 1 }) => {
  const s = clamp01(seta);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 330, background: "#fff", border: `10px solid ${PET}`, borderRadius: 40, height: 900, filter: SOMBRA }}>
        <svg viewBox="0 0 900 900" width="100%" height="100%">
          <path d="M220 230 C220 230 130 360 130 430 A90 90 0 0 0 310 430 C310 360 220 230 220 230Z" fill="#e0564f" stroke={PET} strokeWidth={10} />
          <ellipse cx={190} cy={420} rx={18} ry={30} fill="#f7a39d" />
          <path d={`M330 420 H${330 + 250 * s}`} stroke={PET} strokeWidth={16} strokeLinecap="round" fill="none" />
          {s > 0.95 && <path d="M560 385 L600 420 L560 455" stroke={PET} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <g opacity={clamp01((s - 0.6) * 3)}>
            <rect x={615} y={330} width={180} height={180} rx={24} fill="#fff" stroke={PET} strokeWidth={10} />
            <path d="M705 365 V475 M650 420 H760" stroke="#e0564f" strokeWidth={28} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 615 * 0.9 - 40, top: 520, width: 260, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PET, opacity: clamp01((s - 0.6) * 3) }}>{hospital}</div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 120, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: PET }}>{texto}</div>
      </div>
    </div>
  );
};
