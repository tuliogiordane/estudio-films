// Ep. 08 (pedra no rim): adesivos e popups 2D (SVG próprio) no estilo do canal: contorno branco grosso, traço petróleo,
// "pop" com folga. `t` = quadros desde que o adesivo apareceu (negativo = escondido). Animações internas por PROGRESSO (0..1).
// Adereços só aqui, em 2D (regra do Tulio). Nada de sangue nem urina realista.
//  - <AdesivoEnjoo>       cena 6: carinha enjoada (olhos em espiral, boca ondulada, gotinha de suor).
//  - <SetaFina>           cena 6: seta fina desenhada de `de` até `ate` (do flanco até a virilha), sem rótulo.
//  - <AdesivoExame>       cenas 7-8: tela de exame de imagem (rim em cinza e a pedrinha clara); `acende` 0..1. Pode crescer até encher a tela.
//  - <PoteColecao>        cena 10 (piada do Zeca): pote "COLEÇÃO DO NICO"; `cai` 0..1 faz uma pedrinha cair dentro.
//  - <Termometro>         cena 14: termômetro que sobe (`sobe` 0..1) até a faixa de febre.
//  - <PlacaPronto>        cena 14: placa "PRONTO ATENDIMENTO" com seta; `seta` 0..1 empurra a seta.
//  - <CaixaComentario>    cena 15 (CTA): digita "PEDRINHA" com `digitado` 0..1.
//  - <MiniCostas>         cenas 2-5: silhueta de COSTAS no canto superior direito com o rim direito aceso (à direita, porque estamos atrás).
import React from "react";
import { FONT } from "../../common/fonts";
import { clamp01, CONTORNO, MENTA, PEDRA, pop, suave } from "./comum";

/** Moldura padrão de adesivo: pop + balanço leve. `w` = lado do quadro SVG 200x200. */
export const Adesivo: React.FC<{ t: number; x: number; y: number; w: number; giro?: number; balanco?: number; vb?: string; h?: number; children: React.ReactNode }> = ({ t, x, y, w, giro = 0, balanco = 2, vb = "0 0 200 200", h, children }) => {
  if (t < 0) return null;
  const s = pop(t);
  const r = giro + Math.sin(t / 6) * balanco * Math.min(1, t / 20);
  const hh = h ?? w;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: hh, transform: `scale(${s}) rotate(${r}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.5))" }}>
      <svg viewBox={vb} width={w} height={hh}>
        {children}
      </svg>
    </div>
  );
};

/* ───────────── enjoo ───────────── */
export const AdesivoEnjoo: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 230 }) => {
  const gira = (t * 9) % 360;
  const espiral = (cx: number, cy: number) => (
    <path transform={`rotate(${gira} ${cx} ${cy})`} d={`M${cx} ${cy} m0 -2 a2 2 0 1 1 -2 2 a5 5 0 1 1 5 5 a9 9 0 1 1 -9 -9 a13 13 0 1 1 13 13`} fill="none" stroke={CONTORNO} strokeWidth={4} strokeLinecap="round" />
  );
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-6} balanco={4}>
      <circle cx={100} cy={100} r={84} fill="#fff" />
      <circle cx={100} cy={100} r={74} fill="#c9ecb4" stroke={CONTORNO} strokeWidth={6} />
      {espiral(72, 88)}
      {espiral(128, 88)}
      <path d="M62 136 Q72 124 82 136 T102 136 T122 136 T142 136" fill="none" stroke={CONTORNO} strokeWidth={6} strokeLinecap="round" />
      <path d="M160 60 Q152 74 152 80 A8 8 0 0 0 168 80 Q168 74 160 60 Z" fill="#9be7ff" stroke={CONTORNO} strokeWidth={4} />
    </Adesivo>
  );
};

/* ───────────── seta fina ───────────── */
/** Seta fina curva desenhada de `de` até `ate` (px da tela) com `progresso` 0..1. Tela cheia, não captura cliques. */
export const SetaFina: React.FC<{ de: [number, number]; ate: [number, number]; progresso: number; curva?: number; cor?: string }> = ({ de, ate, progresso, curva = 0.3, cor = "#fff" }) => {
  const p = clamp01(progresso);
  if (p <= 0.001) return null;
  const mx = (de[0] + ate[0]) / 2 + (ate[1] - de[1]) * curva;
  const my = (de[1] + ate[1]) / 2 - (ate[0] - de[0]) * curva;
  const d = `M${de[0]} ${de[1]} Q${mx} ${my} ${ate[0]} ${ate[1]}`;
  const L = 2000;
  // ponta: tangente no fim
  const tx = ate[0] - mx, ty = ate[1] - my;
  const k = Math.hypot(tx, ty) || 1;
  const ux = tx / k, uy = ty / k;
  const ponta = `M${ate[0]} ${ate[1]} L${ate[0] - ux * 34 - uy * 20} ${ate[1] - uy * 34 + ux * 20} M${ate[0]} ${ate[1]} L${ate[0] - ux * 34 + uy * 20} ${ate[1] - uy * 34 - ux * 20}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={CONTORNO} strokeWidth={14} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} pathLength={L} />
      <path d={d} fill="none" stroke={cor} strokeWidth={7} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} pathLength={L} />
      {p > 0.97 ? (
        <>
          <path d={ponta} fill="none" stroke={CONTORNO} strokeWidth={14} strokeLinecap="round" />
          <path d={ponta} fill="none" stroke={cor} strokeWidth={7} strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
};

/* ───────────── exame de imagem ───────────── */
/** Tela de exame (monitor): rim em tons de cinza e a pedrinha clara marcada por um círculo menta. `acende` liga a tela e o círculo. */
export const AdesivoExame: React.FC<{ t: number; x: number; y: number; w?: number; acende?: number; semMoldura?: boolean }> = ({ t, x, y, w = 300, acende = 1, semMoldura = false }) => {
  const a = clamp01(acende);
  const marca = suave(0.5, 1, a);
  const corpo = (
    <g>
      {!semMoldura ? <rect x={14} y={24} width={172} height={136} rx={18} fill="#fff" /> : null}
      <rect x={24} y={34} width={152} height={116} rx={12} fill="#1c2b2e" stroke={CONTORNO} strokeWidth={6} />
      <g opacity={0.25 + 0.75 * a}>
        <rect x={30} y={40} width={140} height={104} rx={8} fill="#0d1416" />
        {/* coluna e costelas esmaecidas */}
        <rect x={62} y={46} width={10} height={92} rx={4} fill="#5d6b6d" />
        <path d="M72 60 Q110 52 140 66 M72 76 Q108 70 134 84" stroke="#4d5a5c" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* rim (cinza) */}
        <path d="M118 66 C140 62 152 84 148 104 C144 126 120 132 110 118 C118 110 120 100 110 92 C104 82 106 70 118 66 Z" fill="#a9b6b8" />
        <path d="M110 96 Q100 110 96 140" stroke="#8a9799" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* pedrinha (branca no exame) */}
        <circle cx={118} cy={98} r={5} fill="#ffffff" />
      </g>
      {marca > 0.01 ? <circle cx={118} cy={98} r={11 + 4 * (1 - marca)} fill="none" stroke={MENTA} strokeWidth={4} opacity={marca} /> : null}
      {!semMoldura ? (
        <>
          <rect x={86} y={160} width={28} height={16} fill="#cfe3e4" stroke={CONTORNO} strokeWidth={5} />
          <rect x={64} y={174} width={72} height={10} rx={5} fill="#cfe3e4" stroke={CONTORNO} strokeWidth={5} />
        </>
      ) : null}
    </g>
  );
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={2} balanco={1.5}>
      {corpo}
    </Adesivo>
  );
};

/* ───────────── pote "COLEÇÃO DO NICO" ───────────── */
const pedrinha = (cx: number, cy: number, r: number, k = 0) => (
  <path key={`${cx}-${cy}`} d={`M${cx - r} ${cy} L${cx - r * 0.4} ${cy - r * 0.9} L${cx + r * 0.6} ${cy - r * 0.8} L${cx + r} ${cy + r * 0.1} L${cx + r * 0.3} ${cy + r * 0.9} L${cx - r * 0.7} ${cy + r * 0.7} Z`} fill={PEDRA} stroke={CONTORNO} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${k * 37} ${cx} ${cy})`} />
);
export const PoteColecao: React.FC<{ t: number; x: number; y: number; w?: number; cai?: number }> = ({ t, x, y, w = 340, cai = 0 }) => {
  const c = clamp01(cai);
  const queda = c < 0.75 ? -60 + (172 + 60) * Math.pow(c / 0.75, 2) : 172 - 10 * Math.sin(((c - 0.75) / 0.25) * Math.PI);
  return (
    <Adesivo t={t} x={x} y={y} w={w} h={w * 1.15} vb="0 0 200 230" giro={-3} balanco={2}>
      {/* contorno branco */}
      <path d="M50 60 L150 60 L158 80 Q166 92 166 110 L166 196 Q166 216 146 216 L54 216 Q34 216 34 196 L34 110 Q34 92 42 80 Z" fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <rect x={46} y={34} width={108} height={30} rx={8} fill="#fff" stroke="#fff" strokeWidth={22} />
      {/* vidro */}
      <path d="M50 60 L150 60 L158 80 Q166 92 166 110 L166 196 Q166 216 146 216 L54 216 Q34 216 34 196 L34 110 Q34 92 42 80 Z" fill="#dff4f1" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {/* pedrinhas da coleção */}
      {pedrinha(70, 200, 11, 1)}
      {pedrinha(98, 203, 9, 2)}
      {pedrinha(126, 199, 12, 3)}
      {pedrinha(84, 186, 8, 4)}
      {pedrinha(144, 190, 8, 5)}
      {/* pedrinha que cai */}
      {c > 0.001 ? pedrinha(108, queda, 10, 6) : null}
      {/* tampa (aberta, de lado) */}
      <rect x={46} y={34} width={108} height={30} rx={8} fill={MENTA} stroke={CONTORNO} strokeWidth={6} />
      {/* etiqueta */}
      <rect x={46} y={104} width={108} height={56} rx={8} fill="#fffbe9" stroke={CONTORNO} strokeWidth={5} />
      <text x={100} y={127} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={17} fill={CONTORNO}>
        COLEÇÃO
      </text>
      <text x={100} y={149} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={17} fill={CONTORNO}>
        DO NICO
      </text>
      <path d="M48 76 Q44 100 46 120" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
    </Adesivo>
  );
};

/* ───────────── termômetro ───────────── */
export const Termometro: React.FC<{ t: number; x: number; y: number; w?: number; sobe?: number }> = ({ t, x, y, w = 170, sobe = 0 }) => {
  const s = clamp01(sobe);
  const topo = 168 - s * 120;
  const febre = s > 0.75;
  return (
    <Adesivo t={t} x={x} y={y} w={w} h={w * 2} vb="0 0 100 200" giro={8} balanco={3}>
      <rect x={34} y={10} width={32} height={160} rx={16} fill="#fff" stroke="#fff" strokeWidth={18} />
      <circle cx={50} cy={172} r={22} fill="#fff" stroke="#fff" strokeWidth={18} />
      <rect x={34} y={10} width={32} height={160} rx={16} fill="#eef6f6" stroke={CONTORNO} strokeWidth={5} />
      <rect x={43} y={topo} width={14} height={172 - topo} rx={7} fill={febre ? "#ff6a4c" : "#ff9a5c"} />
      <circle cx={50} cy={172} r={22} fill={febre ? "#ff6a4c" : "#ff9a5c"} stroke={CONTORNO} strokeWidth={5} />
      {[40, 70, 100, 130].map((yy) => (
        <line key={yy} x1={66} y1={yy} x2={74} y2={yy} stroke={CONTORNO} strokeWidth={4} strokeLinecap="round" />
      ))}
      {/* faixa da febre */}
      <rect x={66} y={34} width={22} height={28} rx={6} fill="#ffd2c4" stroke={CONTORNO} strokeWidth={3} opacity={0.4 + 0.6 * suave(0.6, 1, s)} />
    </Adesivo>
  );
};

/* ───────────── placa de pronto atendimento ───────────── */
/** Placa genérica (sem símbolo protegido: cruz branca em fundo menta, não cruz vermelha). */
export const PlacaPronto: React.FC<{ t: number; x: number; y: number; w?: number; seta?: number }> = ({ t, x, y, w = 520, seta = 0 }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 1.8);
  const dx = 14 * Math.sin(clamp01(seta) * Math.PI * 4);
  const h = w * 0.36;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 50%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.5))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", borderRadius: 28, padding: 8, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 22, background: "#0f6b62", border: `5px solid ${CONTORNO}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: h * 0.12, padding: `0 ${h * 0.14}px` }}>
          <svg width={h * 0.56} height={h * 0.56} viewBox="0 0 40 40">
            <rect x={0} y={0} width={40} height={40} rx={8} fill="#fff" />
            <path d="M15 6 H25 V15 H34 V25 H25 V34 H15 V25 H6 V15 H15 Z" fill={MENTA} stroke={CONTORNO} strokeWidth={2} />
          </svg>
          <div style={{ flex: 1, fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: h * 0.2, lineHeight: 1.05 }}>
            PRONTO
            <br />
            ATENDIMENTO
          </div>
          <svg width={h * 0.4} height={h * 0.4} viewBox="0 0 40 40" style={{ transform: `translateX(${dx}px)` }}>
            <path d="M4 20 H30 M20 9 L32 20 L20 31" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ───────────── caixa de comentário ───────────── */
export const CaixaComentario: React.FC<{ t: number; x: number; y: number; w?: number; digitado?: number; texto?: string }> = ({ t, x, y, w = 820, digitado = 1, texto = "PEDRINHA" }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 1.8);
  const n = Math.round(clamp01(digitado) * texto.length);
  const cursor = Math.floor(t / 8) % 2 === 0 || n < texto.length;
  const h = w * 0.2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 50%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.55))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", borderRadius: h / 2, padding: 8, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: h / 2, border: `5px solid ${CONTORNO}`, background: "#f4fbfa", boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: h * 0.18, gap: h * 0.16 }}>
          <svg width={h * 0.56} height={h * 0.56} viewBox="0 0 40 40">
            <circle cx={20} cy={20} r={19} fill={MENTA} stroke={CONTORNO} strokeWidth={2.5} />
            <circle cx={20} cy={16} r={7} fill="#fff" />
            <path d="M8 33 Q20 20 32 33" fill="#fff" />
          </svg>
          <div style={{ flex: 1, fontFamily: FONT, fontWeight: 900, fontSize: h * 0.38, color: CONTORNO, letterSpacing: 2, whiteSpace: "nowrap" }}>
            {texto.slice(0, n)}
            <span style={{ display: "inline-block", width: 5, height: h * 0.42, background: MENTA, marginLeft: 4, verticalAlign: "-10%", opacity: cursor ? 1 : 0 }} />
          </div>
          <div style={{ width: h * 0.62, height: h * 0.62, borderRadius: "50%", background: n >= texto.length ? MENTA : "#cfe3e4", border: `4px solid ${CONTORNO}`, marginRight: h * 0.14, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={h * 0.32} height={h * 0.32} viewBox="0 0 20 20">
              <path d="M3 10 L17 3 L12 17 L10 11 Z" fill={CONTORNO} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────────── mini-silhueta de costas ───────────── */
/** Silhueta de costas no canto (onde estamos). O rim direito do Nico fica à DIREITA (estamos atrás dele). */
export const MiniCostas: React.FC<{ o: number; top?: number; right?: number; pulsa?: number }> = ({ o, top = 330, right = 34, pulsa = 0 }) => {
  if (o <= 0.001) return null;
  const e = 1 - Math.pow(1 - clamp01(o), 3);
  const W = 170, H = 300;
  const pele = "rgba(233,255,251,.92)";
  const r = 11 + 3 * Math.sin(pulsa * Math.PI * 2);
  return (
    <div style={{ position: "absolute", top, right, width: W + 24, height: H + 24, opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: "top right", background: "rgba(4,36,40,.72)", border: `3px solid ${MENTA}`, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* cabeça (nuca, cabelo) */}
        <circle cx={85} cy={40} r={26} fill={pele} />
        <path d="M60 34 Q64 12 85 12 Q106 12 110 34 Q98 26 85 28 Q72 26 60 34 Z" fill="#9fd9cb" />
        {/* tronco e braços */}
        <path d="M44 78 Q85 64 126 78 L134 150 Q136 196 124 206 L46 206 Q34 196 36 150 Z" fill={pele} />
        <path d="M44 80 Q28 96 26 150 L22 196 L36 198 L42 150 Z M126 80 Q142 96 144 150 L148 196 L134 198 L128 150 Z" fill={pele} />
        {/* pernas */}
        <path d="M48 206 L82 206 L80 290 L56 290 Z M88 206 L122 206 L114 290 L90 290 Z" fill={pele} />
        {/* coluna */}
        <line x1={85} y1={76} x2={85} y2={200} stroke="#9fd9cb" strokeWidth={3} strokeDasharray="5 5" />
        {/* rins (o direito aceso, à direita) */}
        <ellipse cx={62} cy={150} rx={9} ry={14} fill="#c9d7d4" />
        <ellipse cx={108} cy={150} rx={9} ry={14} fill={MENTA} />
        <circle cx={108} cy={150} r={r + 8} fill="none" stroke={MENTA} strokeWidth={3} opacity={0.6} />
        <text x={108} y={192} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill={CONTORNO}>
          D
        </text>
      </svg>
    </div>
  );
};
