// Ep. 14: HUD e adesivos 2D (SVG próprio, traço do canal: branco grosso + petróleo + menta). Textos sempre vêm de text.ts.
// Zonas: chamadas e aviso no alto; legenda y1240 a 1350 (fica com a montagem); nada essencial abaixo de y1380.
import React from "react";
import { FONT } from "../../common/fonts";
import { AMARELO, clamp01, MENTA } from "./comum";

const PET = "#0b3a40";
const sombra = "drop-shadow(0 8px 14px rgba(0,0,0,.45))";

/** Indicador de etapa (alto, à esquerda). */
export const Etapa: React.FC<{ texto: string; o?: number }> = ({ texto, o = 1 }) => (
  <div style={{ position: "absolute", left: 48, top: 120, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#fff", background: "rgba(6,45,51,.72)", border: `3px solid ${MENTA}`, borderRadius: 40, padding: "10px 26px", letterSpacing: 0.5 }}>{texto}</div>
);

/** Pergunta da capa (quadro 0): grande, centralizada na largura, no alto (y 330 a 560). */
export const TituloCapa: React.FC<{ texto: string; top?: number; o?: number }> = ({ texto, top = 330, o = 1 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, height: 230, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", opacity: o }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: texto.length > 22 ? 92 : 104, lineHeight: 1.02, color: "#fff", textShadow: `0 4px 0 ${PET}, 0 -2px 0 ${PET}, 3px 0 0 ${PET}, -3px 0 0 ${PET}, 0 10px 26px rgba(0,0,0,.55)` }}>{texto}</div>
  </div>
);

/** Chamada do alto (callout do roteiro). */
export const Chamada: React.FC<{ texto: string; top?: number; o?: number }> = ({ texto, top = 190, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: PET, background: MENTA, borderRadius: 18, padding: "10px 30px", filter: sombra, border: "5px solid #fff" }}>{texto}</div>
  </div>
);

/** Rótulo anatômico ligado por linha fina ao ponto (ax, ay) da estrutura. */
export const Rotulo: React.FC<{ texto: string; x: number; y: number; ax: number; ay: number; o?: number; cor?: string }> = ({ texto, x, y, ax, ay, o = 1, cor = "#fff" }) => (
  <>
    <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={1080} height={1920}>
      <line x1={x} y1={y} x2={ax} y2={ay} stroke="#fff" strokeWidth={3} />
      <circle cx={ax} cy={ay} r={7} fill={MENTA} stroke="#fff" strokeWidth={3} />
    </svg>
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${x > ax ? "0" : "-100%"}, -50%)`, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: cor, background: "rgba(6,45,51,.78)", borderRadius: 12, padding: "6px 16px", whiteSpace: "nowrap", border: "2px solid rgba(255,255,255,.6)" }}>{texto}</div>
  </>
);

/** Marcas COSTAS / FRENTE nas laterais do perfil (y do meio do tronco). */
export const MarcasLado: React.FC<{ costas: string; frente: string; xCostas: number; xFrente: number; y: number; o?: number }> = ({ costas, frente, xCostas, xFrente, y, o = 1 }) => {
  const caixa = (t: string, x: number, seta: "esq" | "dir") => (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", display: "flex", alignItems: "center", gap: 8, letterSpacing: 1 }}>
      {seta === "esq" && <span style={{ color: MENTA, fontSize: 40 }}>◀</span>}{t}{seta === "dir" && <span style={{ color: MENTA, fontSize: 40 }}>▶</span>}
    </div>
  );
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>{caixa(costas, xCostas, xCostas > xFrente ? "dir" : "esq")}{caixa(frente, xFrente, xFrente > xCostas ? "dir" : "esq")}</div>;
};

/** Arco tracejado menta (trajeto do rim novo), de (x0,y0) a (x1,y1) passando pelo controle (cx,cy). `p` 0..1 desenha. Seta na ponta. */
export const ArcoTracejado: React.FC<{ x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; p?: number; o?: number }> = ({ x0, y0, cx, cy, x1, y1, p = 1, o = 1 }) => {
  const P = clamp01(p);
  const b = (t: number) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  const n = 40;
  const pts = Array.from({ length: Math.max(2, Math.round(n * P)) + 1 }, (_, i) => b((i / Math.max(1, Math.round(n * P))) * P));
  const [ex, ey] = pts[pts.length - 1];
  const [px, py] = pts[Math.max(0, pts.length - 3)];
  const a = Math.atan2(ey - py, ex - px);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={1080} height={1920}>
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={PET} strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={MENTA} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" />
      {P > 0.05 && <polygon points="0,-16 30,0 0,16" transform={`translate(${ex},${ey}) rotate(${(a * 180) / Math.PI})`} fill={MENTA} stroke={PET} strokeWidth={4} />}
    </svg>
  );
};

/** Trajeto tracejado por pontos de tela já projetados (o caminho 3D do rim, projetado com naTela). Seta na ponta. */
export const TrajetoTracejado: React.FC<{ pts: [number, number][]; o?: number }> = ({ pts, o = 1 }) => {
  if (pts.length < 2) return null;
  const [ex, ey] = pts[pts.length - 1];
  const [px, py] = pts[Math.max(0, pts.length - 3)];
  const a = Math.atan2(ey - py, ex - px);
  const s = pts.map((q) => q.join(",")).join(" ");
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={1080} height={1920}>
      <polyline points={s} fill="none" stroke={PET} strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />
      <polyline points={s} fill="none" stroke={MENTA} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" />
      <polygon points="0,-16 30,0 0,16" transform={`translate(${ex},${ey}) rotate(${(a * 180) / Math.PI})`} fill={MENTA} stroke={PET} strokeWidth={4} />
    </svg>
  );
};

/** Mostrador analógico: o ponteiro pinta a fatia de 2 h a 4 h (amarelo) com `p` 0..1. Sem números além de 2 h e 4 h. */
export const Mostrador: React.FC<{ cx?: number; cy?: number; r?: number; p?: number; h2: string; h4: string }> = ({ cx = 540, cy = 820, r = 300, p = 1, h2, h4 }) => {
  const P = clamp01(p);
  const ang = (h: number) => (h / 12) * Math.PI * 2 - Math.PI / 2;
  const a0 = ang(2), a1 = ang(2 + 2 * P);
  const pt = (a: number, rr: number) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  const [x0, y0] = pt(a0, r * 0.86), [x1, y1] = pt(a1, r * 0.86);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, filter: sombra }} width={1080} height={1920}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={PET} strokeWidth={14} />
      {P > 0.01 && <path d={`M${cx},${cy} L${x0},${y0} A${r * 0.86},${r * 0.86} 0 0 1 ${x1},${y1} Z`} fill={AMARELO} opacity={0.9} />}
      {Array.from({ length: 12 }, (_, i) => { const [a, b] = pt(ang(i), r * 0.9); const [c, d] = pt(ang(i), r * (i % 3 === 0 ? 0.76 : 0.82)); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={PET} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" />; })}
      {(() => { const [hx, hy] = pt(a1, r * 0.72); return <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={PET} strokeWidth={16} strokeLinecap="round" />; })()}
      <circle cx={cx} cy={cy} r={20} fill={MENTA} stroke={PET} strokeWidth={6} />
      {[[2, h2], [4, h4]].map(([h, t]) => { const [tx, ty] = pt(ang(h as number), r * 1.22); return <text key={h as number} x={tx} y={ty + 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff" stroke={PET} strokeWidth={8} paintOrder="stroke">{t as string}</text>; })}
    </svg>
  );
};

/** Contador 1, 2, 3 (plano 9): `n` = quantos acesos (pode ser fracionário: o próximo entra crescendo). */
export const Contador: React.FC<{ n: number; top?: number }> = ({ n, top = 300 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", gap: 34 }}>
    {[1, 2, 3].map((k) => {
      const a = clamp01(n - (k - 1));
      return (
        <div key={k} style={{ width: 120, height: 120, borderRadius: 60, background: a > 0.5 ? MENTA : "rgba(6,45,51,.6)", border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * a + (a > 0 && a < 1 ? 0.15 * Math.sin(a * Math.PI) : 0)})`, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: a > 0.5 ? PET : "rgba(255,255,255,.5)", filter: sombra }}>{k}</div>
      );
    })}
  </div>
);

/** Floco de neve (gelo), adesivo simples. */
export const Floco: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 1, rot = 0, o = 1 }) => (
  <svg style={{ position: "absolute", left: x - 60 * s, top: y - 60 * s, opacity: o, filter: sombra }} width={120 * s} height={120 * s} viewBox="-60 -60 120 120">
    <g transform={`rotate(${rot})`} stroke={PET} strokeWidth={14} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-46} x2={0} y2={46} transform={`rotate(${a})`} />)}</g>
    <g transform={`rotate(${rot})`} stroke="#dff6ff" strokeWidth={7} strokeLinecap="round">{[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-46} x2={0} y2={46} /><line x1={0} y1={-30} x2={-12} y2={-42} /><line x1={0} y1={-30} x2={12} y2={-42} /><line x1={0} y1={30} x2={-12} y2={42} /><line x1={0} y1={30} x2={12} y2={42} /></g>
    ))}</g>
  </svg>
);

/** Termômetro sem número (frio). */
export const Termometro: React.FC<{ x: number; y: number; nivel?: number; o?: number }> = ({ x, y, nivel = 0.25, o = 1 }) => (
  <svg style={{ position: "absolute", left: x, top: y, opacity: o, filter: sombra }} width={70} height={220} viewBox="0 0 70 220">
    <rect x={20} y={8} width={30} height={160} rx={15} fill="#fff" stroke={PET} strokeWidth={6} />
    <circle cx={35} cy={182} r={28} fill="#7fd0ff" stroke={PET} strokeWidth={6} />
    <rect x={29} y={160 - 140 * nivel} width={12} height={140 * nivel + 20} fill="#7fd0ff" />
  </svg>
);

/** Mini-silhueta do corpo (canto) com o ponto do rim novo aceso, no lado DIREITO do paciente (esquerda da tela), sem letra de lado. */
export const MiniSilhueta: React.FC<{ o?: number; top?: number; right?: number; ponto?: number }> = ({ o = 1, top = 640, right = 40, ponto = 1 }) => (
  <svg style={{ position: "absolute", right, top, opacity: o, filter: sombra }} width={150} height={300} viewBox="0 0 150 300">
    <rect x={0} y={0} width={150} height={300} rx={22} fill="rgba(6,45,51,.7)" stroke={MENTA} strokeWidth={4} />
    <g fill="#cfe9e5" stroke={PET} strokeWidth={3}>
      <circle cx={75} cy={46} r={24} />
      <path d="M45 78 Q75 70 105 78 L112 168 Q75 176 38 168 Z" />
      <path d="M48 170 L60 272 L72 272 L75 186 L78 272 L90 272 L102 170 Z" />
    </g>
    <circle cx={92} cy={112} r={7} fill="#9b8f8a" /><circle cx={58} cy={112} r={7} fill="#9b8f8a" />
    <circle cx={54} cy={150} r={11 * clamp01(ponto)} fill={MENTA} stroke="#fff" strokeWidth={3} />
  </svg>
);

/** Ponto de encaixe 2D (três pontos que acendem, plano 6B/7) */
export const PontoEncaixe: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (a <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: MENTA, border: "5px solid #fff", transform: `scale(${0.6 + 0.4 * clamp01(a)})`, boxShadow: `0 0 ${30 * a}px ${MENTA}` }} />
));

/** Cartão final (parado): palavra do episódio, linha menta ondulada, @ e aviso de IA. Capa = quadro 0 (fica com a montagem). */
export const CartaoFinal: React.FC<{ palavra: string; arroba: string; avisoIA: string; letras?: number }> = ({ palavra, arroba, avisoIA, letras = 1 }) => {
  const n = Math.round(clamp01(letras) * palavra.length);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #145f64 0%, #062d33 75%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: Math.min(170, Math.floor(1380 / palavra.length)), color: "#fff", letterSpacing: palavra.length > 8 ? 0 : 6, marginTop: -180, whiteSpace: "nowrap" }}>{palavra.slice(0, n)}<span style={{ opacity: 0 }}>{palavra.slice(n)}</span></div>
      <svg width={560} height={50} viewBox="0 0 560 50"><path d="M10 25 Q45 5 80 25 T150 25 T220 25 T290 25 T360 25 T430 25 T500 25 T550 25" fill="none" stroke={MENTA} strokeWidth={10} strokeLinecap="round" /></svg>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: MENTA, marginTop: 50 }}>{arroba}</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,.85)", marginTop: 40, maxWidth: 820, textAlign: "center", lineHeight: 1.3 }}>{avisoIA}</div>
    </div>
  );
};

/** Aviso escrito no alto (y 150 a 260). */
export const Aviso: React.FC<{ texto: string; o?: number }> = ({ texto, o = 1 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 150, height: 110, display: "flex", alignItems: "center", justifyContent: "center", opacity: o, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#fff", textAlign: "center", background: "rgba(6,45,51,.7)", borderRadius: 20 }}>{texto}</div>
);
