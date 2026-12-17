// Ep. 10 (miopia a laser): adesivos 2D (SVG próprio) no estilo do canal (família `Adesivo` do Ep. 03/06: contorno branco grosso,
// traço petróleo, "pop" com folga). `t` = quadros desde que o adesivo apareceu (negativo = ainda não). As animações internas são
// por PROGRESSO (0..1), para casar com os tempos finais das falas.
//  - <AdesivoAlfinete>    fala 7 (piada "Cadê o 'você está aqui'?"): alfinete de mapa que cai e quica; a PONTA fica em (x, y).
//  - <AdesivoColirio>     fala 12 (olho seco): frasco de colírio de cabeça para baixo; `gota` 0..1 forma e solta a gota.
//  - <AdesivoLampada>     fala 12 (luzes com brilho em volta): lâmpada acesa; `brilho` 0..1 abre os anéis de luz em volta.
//  - <AdesivoLenteDedo>   o Nico usava lentes de contato: lente na ponta do dedo (guia 10-3-2).
//  - <AdesivoEstojoLente> estojo de lentes (guia 10-3-1), tampas E e D; `abre` 0..1 levanta a tampa da esquerda.
//  - <AdesivoCalendario>  fala 11: folha vira de `frente` para `verso` com `virada` 0..1 (ex.: DIAS → MESES).
//  - <SeloIdade>          fala 15: selo menta (texto curto, padrão "18+").
//  - <CaixaComentario>    fala 16 (CTA): caixa de comentário que digita `texto` com `digitado` 0..1.
//  - <MiniPerfil>         canto da tela nos closes: perfil do Nico em 2D com o olho aceso (onde estamos).
// Nada de óculos em lugar nenhum (pedido do Tulio, 2026-12-10).
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Adesivo } from "../stent03/PopupsCorte";
import { clamp01, MENTA } from "./comum";

const CONTORNO = "#0b3a40";
const pop = (t: number, dur = 12, folga = 2.2) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));

/* ───────────── alfinete de mapa ───────────── */
/** A ponta do alfinete fica em (x, y) da tela. Cai de cima, quica 2 vezes e balança de leve. */
export const AdesivoAlfinete: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 190 }) => {
  if (t < 0) return null;
  const queda = tween(t, 0, 9, -260, 0, Easing.in(Easing.quad));
  const quique = t < 9 ? 0 : t < 19 ? -34 * Math.sin(((t - 9) / 10) * Math.PI) : t < 27 ? -12 * Math.sin(((t - 19) / 8) * Math.PI) : 0;
  const amassa = (t >= 8 && t < 11) || (t >= 18 && t < 20) ? 0.1 : 0;
  const giro = Math.sin(t / 7) * 3 * Math.min(1, Math.max(0, (t - 20) / 20));
  const h = w * 1.25;
  const sombra = clamp01(1 + queda / 260);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h + 30, pointerEvents: "none" }}>
      {/* sombra no chão (no ponto) */}
      <svg style={{ position: "absolute", left: 0, top: h - 14 }} width={w} height={30} viewBox={`0 0 ${w} 30`}>
        <ellipse cx={w / 2} cy={14} rx={(w * 0.22 * (0.6 + 0.4 * sombra))} ry={8 * (0.6 + 0.4 * sombra)} fill="rgba(0,0,0,.35)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, height: h, transform: `translateY(${queda + quique}px) scale(${1 + amassa}, ${1 - amassa}) rotate(${giro}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" }}>
        <svg viewBox="0 0 160 200" width={w} height={h}>
          {/* contorno branco */}
          <path d="M80 194 C70 160 26 128 26 80 A54 54 0 1 1 134 80 C134 128 90 160 80 194 Z" fill="#fff" stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
          {/* corpo (gota invertida) */}
          <path d="M80 194 C70 160 26 128 26 80 A54 54 0 1 1 134 80 C134 128 90 160 80 194 Z" fill="#ff6a5c" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
          <path d="M80 186 C74 162 44 136 36 102" fill="none" stroke="#d94a40" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
          <circle cx={80} cy={78} r={22} fill="#fff" stroke={CONTORNO} strokeWidth={6} />
          <path d="M46 56 Q56 36 78 32" fill="none" stroke="#ffd0ca" strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

/* ───────────── colírio ───────────── */
/** Frasco de colírio de cabeça para baixo; a gota cresce no bico (gota 0..0,45), solta e cai (0,45..1). */
export const AdesivoColirio: React.FC<{ t: number; x: number; y: number; w?: number; gota?: number }> = ({ t, x, y, w = 240, gota = 0 }) => {
  const g = clamp01(gota);
  const cresce = Math.min(1, g / 0.45);
  const cai = g < 0.45 ? 0 : (g - 0.45) / 0.55;
  const gy = 158 + cai * cai * 46;
  const rg = 5 + 7 * cresce;
  const frasco = "M70 18 Q70 8 82 8 L118 8 Q130 8 130 18 L130 92 Q130 104 118 106 L82 106 Q70 104 70 92 Z";
  const tampa = "M80 104 L120 104 L116 124 L84 124 Z";
  const bico = "M90 122 L110 122 L104 146 Q100 152 96 146 Z";
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-4} balanco={3}>
      <path d={frasco} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={tampa} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={bico} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={frasco} fill="#eef6f6" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {/* rótulo sem marca: faixa menta com uma gota desenhada */}
      <rect x={70} y={40} width={60} height={36} fill={MENTA} stroke={CONTORNO} strokeWidth={5} />
      <path d="M100 48 Q92 60 92 64 A8 8 0 0 0 108 64 Q108 60 100 48 Z" fill="#fff" stroke={CONTORNO} strokeWidth={3} />
      <path d={tampa} fill="#cfe3e4" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      <path d={bico} fill="#eef6f6" stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" />
      <path d="M80 20 Q80 14 88 14" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      {/* gota */}
      {g > 0.02 && cai < 1 ? (
        <path d={`M100 ${gy - rg * 2} Q${100 - rg} ${gy - rg * 0.4} ${100 - rg} ${gy} A${rg} ${rg} 0 0 0 ${100 + rg} ${gy} Q${100 + rg} ${gy - rg * 0.4} 100 ${gy - rg * 2} Z`} fill="#9be7ff" stroke={CONTORNO} strokeWidth={4} opacity={1 - Math.max(0, cai - 0.85) / 0.15} />
      ) : null}
      {cai > 0.85 ? (
        <g opacity={1 - (cai - 0.85) / 0.15} stroke="#9be7ff" strokeWidth={5} strokeLinecap="round">
          <line x1={86} y1={198} x2={78} y2={190} />
          <line x1={114} y1={198} x2={122} y2={190} />
          <line x1={100} y1={196} x2={100} y2={186} />
        </g>
      ) : null}
    </Adesivo>
  );
};

/* ───────────── lâmpada com brilho em volta ───────────── */
/** Lâmpada acesa; `brilho` 0..1 abre os anéis de luz em volta (como a pessoa vê à noite logo depois da cirurgia). */
export const AdesivoLampada: React.FC<{ t: number; x: number; y: number; w?: number; brilho?: number }> = ({ t, x, y, w = 260, brilho = 1 }) => {
  if (t < 0) return null;
  const s = pop(t);
  const b = clamp01(brilho);
  const pulsa = 0.92 + 0.08 * Math.sin(t / 6);
  const vidro = "M100 22 C66 22 46 46 46 76 C46 98 60 110 70 122 C76 130 78 138 78 146 L122 146 C122 138 124 130 130 122 C140 110 154 98 154 76 C154 46 134 22 100 22 Z";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w, transform: `scale(${s}) rotate(${-6 + Math.sin(t / 8) * 2}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.5))" }}>
      <svg viewBox="0 0 200 200" width={w} height={w} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="ep10-brilho-lamp">
            <stop offset="0%" stopColor="#fff6c8" stopOpacity={0.95} />
            <stop offset="45%" stopColor="#ffe58a" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#ffd84a" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* brilho em volta: névoa + dois anéis claros */}
        <circle cx={100} cy={78} r={40 + 70 * b * pulsa} fill="url(#ep10-brilho-lamp)" opacity={b} />
        <circle cx={100} cy={78} r={62 + 34 * b} fill="none" stroke="#fff3b0" strokeWidth={7} opacity={0.55 * b * pulsa} />
        <circle cx={100} cy={78} r={80 + 40 * b} fill="none" stroke="#ffe27a" strokeWidth={4} opacity={0.35 * b} />
        {/* adesivo: contorno branco */}
        <path d={vidro} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
        <rect x={76} y={144} width={48} height={40} rx={8} fill="#fff" stroke="#fff" strokeWidth={22} />
        {/* vidro aceso */}
        <path d={vidro} fill="#ffe36e" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
        <path d="M86 140 L86 104 Q86 92 94 92 Q100 92 100 104 Q100 92 106 92 Q114 92 114 104 L114 140" fill="none" stroke="#e8a92a" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M66 70 Q68 48 88 38" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
        {/* rosca */}
        <rect x={76} y={144} width={48} height={40} rx={8} fill="#c9d3d6" stroke={CONTORNO} strokeWidth={6} />
        <line x1={78} y1={157} x2={122} y2={153} stroke={CONTORNO} strokeWidth={4} />
        <line x1={78} y1={170} x2={122} y2={166} stroke={CONTORNO} strokeWidth={4} />
        <path d="M90 184 L110 184 L104 194 L96 194 Z" fill={CONTORNO} />
      </svg>
    </div>
  );
};

/* ───────────── lente de contato na ponta do dedo ───────────── */
export const AdesivoLenteDedo: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 250 }) => {
  const dedo = "M150 200 L150 120 C150 92 132 78 112 78 C92 78 76 92 76 120 L76 200 Z";
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={14} balanco={4}>
      <path d={dedo} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <ellipse cx={112} cy={70} rx={50} ry={26} fill="#fff" stroke="#fff" strokeWidth={22} />
      <path d={dedo} fill="#e8b48f" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {/* unha não aparece (vista da polpa); dobrinha */}
      <path d="M84 176 Q112 166 142 176" fill="none" stroke="#c88c68" strokeWidth={5} strokeLinecap="round" />
      <path d="M90 120 Q90 100 104 92" fill="none" stroke="#f6d2b6" strokeWidth={7} strokeLinecap="round" />
      {/* a lente: cúpula fina, transparente, borda azul-clara, um pouco maior que a ponta do dedo (guia 10-3-2) */}
      <g transform="translate(112 80) scale(0.8) translate(-112 -80)">
        <path d="M64 78 Q66 40 112 38 Q158 40 160 78 Q112 96 64 78 Z" fill="#cdeffd" fillOpacity={0.55} stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" />
        <path d="M64 78 Q112 96 160 78" fill="none" stroke="#7fd3f2" strokeWidth={5} />
        <path d="M84 62 Q92 48 112 46" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        <path d="M136 52 Q144 58 146 66" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      </g>
    </Adesivo>
  );
};

/* ───────────── estojo de lentes ───────────── */
/** Estojo de dois potinhos (E e D). `abre` 0..1 levanta e deita a tampa da esquerda, mostrando a lente no líquido. */
export const AdesivoEstojoLente: React.FC<{ t: number; x: number; y: number; w?: number; abre?: number }> = ({ t, x, y, w = 300, abre = 0 }) => {
  const a = clamp01(abre);
  const base = "M18 120 Q18 92 52 92 Q78 92 86 106 L114 106 Q122 92 148 92 Q182 92 182 120 L182 140 Q182 168 148 168 Q122 168 114 154 L86 154 Q78 168 52 168 Q18 168 18 140 Z";
  const tampaD = (
    <g>
      <ellipse cx={148} cy={112} rx={32} ry={13} fill="#0e5c62" stroke={CONTORNO} strokeWidth={5} />
      <path d="M116 112 L116 98 A32 13 0 0 1 180 98 L180 112" fill="#13727a" stroke={CONTORNO} strokeWidth={5} />
      <ellipse cx={148} cy={98} rx={32} ry={13} fill="#1a8790" stroke={CONTORNO} strokeWidth={5} />
      <text x={148} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">D</text>
    </g>
  );
  // tampa E: sobe, gira e deita ao lado
  const tx = -10 * a, ty = -46 * a, rot = -24 * a;
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-5} balanco={3}>
      <path d={base} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={base} fill="#f3f8f8" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      <path d="M30 140 Q34 158 52 160" fill="none" stroke="#d3e2e3" strokeWidth={6} strokeLinecap="round" />
      {/* potinho E aberto: líquido + lente */}
      <ellipse cx={52} cy={112} rx={30} ry={12} fill="#bfe9f2" stroke={CONTORNO} strokeWidth={5} opacity={a > 0.05 ? 1 : 0} />
      <path d="M36 112 Q52 98 68 112" fill="#e8fbff" stroke="#7fd3f2" strokeWidth={3} opacity={a > 0.3 ? 1 : 0} />
      {tampaD}
      <g transform={`translate(${tx} ${ty}) rotate(${rot} 52 104)`}>
        <ellipse cx={52} cy={112} rx={32} ry={13} fill={MENTA} stroke={CONTORNO} strokeWidth={5} />
        <path d="M20 112 L20 98 A32 13 0 0 1 84 98 L84 112" fill="#8af0cb" stroke={CONTORNO} strokeWidth={5} />
        <ellipse cx={52} cy={98} rx={32} ry={13} fill="#a9f5d8" stroke={CONTORNO} strokeWidth={5} />
        <text x={52} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill={CONTORNO}>E</text>
      </g>
    </Adesivo>
  );
};

/* ───────────── calendário ───────────── */
/** Folha que vira para cima (como bloco de parede): mostra `frente` e, virada, `verso`. */
export const AdesivoCalendario: React.FC<{ t: number; x: number; y: number; w?: number; virada?: number; frente?: string; verso?: string }> = ({ t, x, y, w = 260, virada = 0, frente = "DIAS", verso = "MESES" }) => {
  const v = clamp01(virada);
  const e = Easing.inOut(Easing.cubic)(v);
  const folha = (texto: string, cor: string) => (
    <>
      <rect x={30} y={54} width={140} height={116} rx={14} fill="#f7fbfb" stroke={CONTORNO} strokeWidth={6} />
      <text x={100} y={126} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={texto.length > 4 ? 34 : 40} fill={cor}>{texto}</text>
    </>
  );
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={6} balanco={3}>
      <rect x={30} y={30} width={140} height={140} rx={16} fill="#fff" stroke="#fff" strokeWidth={22} />
      {/* folha de baixo (o verso) */}
      {folha(verso, "#0e5c62")}
      {/* folha de cima: dobra para cima em volta das argolas */}
      <g transform={`translate(0 54) scale(1 ${Math.cos(e * Math.PI) >= 0 ? Math.cos(e * Math.PI) : 0}) translate(0 -54)`} opacity={e < 0.5 ? 1 : 0}>
        {folha(frente, CONTORNO)}
      </g>
      {/* cabeçalho menta com argolas */}
      <rect x={30} y={30} width={140} height={34} rx={12} fill={MENTA} stroke={CONTORNO} strokeWidth={6} />
      <circle cx={66} cy={30} r={7} fill="#fff" stroke={CONTORNO} strokeWidth={4} />
      <circle cx={134} cy={30} r={7} fill="#fff" stroke={CONTORNO} strokeWidth={4} />
    </Adesivo>
  );
};

/* ───────────── selo de idade ───────────── */
export const SeloIdade: React.FC<{ t: number; cx: number; cy: number; d?: number; texto?: string }> = ({ t, cx, cy, d = 220, texto = "18+" }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 2.4);
  const r = -8 + Math.sin(t / 8) * 3 * Math.min(1, t / 20);
  const pts = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const rr = 86 + 6 * Math.cos(a * 16);
    return `${(100 + rr * Math.cos(a)).toFixed(1)},${(100 + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2, width: d, height: d, transform: `scale(${s}) rotate(${r}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <svg viewBox="0 0 200 200" width={d} height={d}>
        <polygon points={pts} fill="#fff" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
        <polygon points={pts} fill={MENTA} stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={100} cy={100} r={64} fill="none" stroke={CONTORNO} strokeWidth={4} strokeDasharray="6 8" opacity={0.6} />
        <text x={100} y={124} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={texto.length > 3 ? 52 : 70} fill={CONTORNO}>{texto}</text>
      </svg>
    </div>
  );
};

/* ───────────── caixa de comentário (CTA) ───────────── */
export const CaixaComentario: React.FC<{ t: number; x: number; y: number; w?: number; digitado?: number; texto?: string }> = ({ t, x, y, w = 760, digitado = 1, texto = "FOCUS" }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 1.8);
  const n = Math.round(clamp01(digitado) * texto.length);
  const cursor = Math.floor(t / 8) % 2 === 0 || n < texto.length;
  const h = w * 0.2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 50%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.55))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", borderRadius: h / 2, padding: 8, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: h / 2, border: `5px solid ${CONTORNO}`, background: "#f4fbfa", boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: h * 0.18, gap: h * 0.16 }}>
          {/* avatar genérico */}
          <svg width={h * 0.56} height={h * 0.56} viewBox="0 0 40 40">
            <circle cx={20} cy={20} r={19} fill={MENTA} stroke={CONTORNO} strokeWidth={2.5} />
            <circle cx={20} cy={16} r={7} fill="#fff" />
            <path d="M8 33 Q20 20 32 33" fill="#fff" />
          </svg>
          <div style={{ flex: 1, fontFamily: FONT, fontWeight: 900, fontSize: h * 0.4, color: CONTORNO, letterSpacing: 2, whiteSpace: "nowrap" }}>
            {texto.slice(0, n)}
            <span style={{ display: "inline-block", width: 5, height: h * 0.42, background: MENTA, marginLeft: 4, verticalAlign: "-10%", opacity: cursor ? 1 : 0 }} />
          </div>
          {/* botão de enviar */}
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

/* ───────────── mini perfil (onde estamos) ───────────── */
/** Cartão no canto: cabeça de perfil (olhando para a esquerda, como o olho-cinema: a luz vem da esquerda) com o olho aceso. */
export const MiniPerfil: React.FC<{ o: number; top?: number; right?: number; pulsa?: number }> = ({ o, top = 400, right = 34, pulsa = 0 }) => {
  if (o <= 0.001) return null;
  const e = 1 - Math.pow(1 - clamp01(o), 3);
  const W = 170, H = 210;
  const pele = "rgba(233,255,251,.92)";
  const cabeca = "M120 196 L120 170 Q150 160 150 118 Q154 70 120 44 Q92 24 66 34 Q40 44 36 72 Q34 84 30 92 L22 108 Q20 114 28 116 L34 118 Q32 128 36 134 Q32 140 38 146 Q36 156 46 160 Q58 164 70 162 L74 196 Z";
  return (
    <div style={{ position: "absolute", top, right, width: W + 24, height: H + 24, opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: "top right", background: "rgba(4,36,40,.72)", border: `3px solid ${MENTA}`, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={H} viewBox="0 0 170 210">
        <defs>
          <radialGradient id="ep10-olho-aceso">
            <stop offset="0%" stopColor={MENTA} stopOpacity={0.95} />
            <stop offset="100%" stopColor={MENTA} stopOpacity={0} />
          </radialGradient>
        </defs>
        <path d={cabeca} fill={pele} />
        {/* cabelo (bloco simples) */}
        <path d="M60 30 Q96 14 128 40 Q146 60 146 84 Q130 70 110 70 Q96 52 64 52 Q50 52 40 60 Q44 38 60 30 Z" fill="rgba(160,214,206,.95)" />
        {/* olho aceso */}
        <circle cx={50} cy={86} r={20 + 4 * pulsa} fill="url(#ep10-olho-aceso)" />
        <circle cx={50} cy={86} r={7} fill={MENTA} stroke="#eafff7" strokeWidth={2.5} />
        {/* feixe chegando de fora */}
        <line x1={4} y1={86} x2={38} y2={86} stroke={MENTA} strokeWidth={4} strokeLinecap="round" strokeDasharray="6 6" />
      </svg>
    </div>
  );
};
