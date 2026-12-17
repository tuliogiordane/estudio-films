// Ep. 13: adesivos e HUD 2D (SVG/HTML), todos com texto vindo do text.ts. Sem animação própria: o pai passa `t` (0..1) quando
// precisar de entrada/saída. Paleta: amarelo = função; menta = sem dor; branco = toque; cinza-arroxeado = tumor.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { EXPRESSIONS } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { AMARELO, MENTA, TUMOR } from "./Cerebro";
import { Camera } from "./Palco";

const SOMBRA = "0 4px 14px rgba(0,0,0,.85)";
const pop = (t: number) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 4.2)); // "pipoca" com leve sobra

/* ───────────── Ícones das funções (fala, mão, sentir), traço branco sobre disco amarelo ───────────── */
export const IconeFuncao: React.FC<{ tipo: "fala" | "mao" | "sentir"; tam?: number; t?: number }> = ({ tipo, tam = 120, t = 1 }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100" style={{ transform: `scale(${pop(t)})`, overflow: "visible" }}>
    <circle cx="50" cy="50" r="46" fill={AMARELO} stroke="#0b4a50" strokeWidth="5" />
    {tipo === "fala" && <>
      <path d="M24 30 h44 a8 8 0 0 1 8 8 v18 a8 8 0 0 1 -8 8 h-24 l-12 10 v-10 h-8 a8 8 0 0 1 -8 -8 v-18 a8 8 0 0 1 8 -8z" fill="#0b4a50" />
      <circle cx="36" cy="47" r="4" fill={AMARELO} /><circle cx="48" cy="47" r="4" fill={AMARELO} /><circle cx="60" cy="47" r="4" fill={AMARELO} />
    </>}
    {tipo === "mao" && <>
      <path d="M34 78 q-8 -10 -10 -24 q-1 -6 5 -6 q4 0 6 6 l2 6 v-28 q0 -5 5 -5 q5 0 5 5 v20 v-26 q0 -5 5 -5 q5 0 5 5 v26 v-22 q0 -5 5 -5 q5 0 5 5 v24 v-16 q0 -5 5 -5 q5 0 5 5 v24 q0 14 -10 22z" fill="#0b4a50" />
      <path d="M78 22 q6 4 6 12 M84 16 q9 6 9 18" stroke="#0b4a50" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>}
    {tipo === "sentir" && <>
      <path d="M30 80 q-8 -10 -10 -24 q-1 -6 5 -6 q4 0 6 6 l2 6 v-28 q0 -5 5 -5 q5 0 5 5 v20 v-26 q0 -5 5 -5 q5 0 5 5 v26 v-22 q0 -5 5 -5 q5 0 5 5 v24 q0 14 -10 22z" fill="#0b4a50" />
      <circle cx="72" cy="30" r="5" fill="#fff" /><circle cx="80" cy="46" r="4" fill="#fff" /><circle cx="70" cy="58" r="3" fill="#fff" />
    </>}
  </svg>
);

/* ───────────── Rótulo com fio (rótulo anatômico ao lado da estrutura) ───────────── */
export const Rotulo: React.FC<{ texto: string; x: number; y: number; ax: number; ay: number; cor?: string; t?: number }> = ({ texto, x, y, ax, ay, cor = "#fff", t = 1 }) => (
  <>
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity: t }} width="1080" height="1920">
      <line x1={x} y1={y} x2={ax} y2={ay} stroke={cor} strokeWidth="3" strokeDasharray={`${400 * t} 400`} />
      <circle cx={ax} cy={ay} r="7" fill={cor} />
    </svg>
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -110%)", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: cor, textShadow: SOMBRA, opacity: t, whiteSpace: "nowrap" }}>{texto}</div>
  </>
);

/* ───────────── Balão de fala 2D (do Nico) ───────────── */
export const Balao: React.FC<{ texto: string; x: number; y: number; t?: number; travado?: boolean; rabo?: "esq" | "dir" }> = ({ texto, x, y, t = 1, travado = false, rabo = "esq" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${pop(t)})`, transformOrigin: rabo === "esq" ? "10% 110%" : "90% 110%" }}>
    <div style={{ position: "relative", background: "#fff", borderRadius: 40, padding: "20px 38px", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#0b4a50", boxShadow: "0 10px 26px rgba(0,0,0,.45)", border: travado ? `6px dashed ${AMARELO}` : "6px solid #fff", whiteSpace: "nowrap" }}>
      {texto}
      <svg width="60" height="44" viewBox="0 0 60 44" style={{ position: "absolute", bottom: -38, [rabo === "esq" ? "left" : "right"]: 40 }}>
        <path d={rabo === "esq" ? "M0 0 L60 0 L8 44z" : "M0 0 L60 0 L52 44z"} fill="#fff" />
      </svg>
    </div>
  </div>
);
/** Reticências do balão da capa ("está falando"). */
export const BalaoReticencias: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)" }}>
    <div style={{ background: "#fff", borderRadius: 50, padding: "18px 30px", display: "flex", gap: 14, boxShadow: "0 10px 26px rgba(0,0,0,.45)" }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: "#0b4a50", opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f / 6) - i * 0.9)) }} />)}
    </div>
  </div>
);

/* ───────────── Banana (adesivo) ───────────── */
export const Banana: React.FC<{ tam?: number; t?: number }> = ({ tam = 200, t = 1 }) => (
  <svg width={tam} height={tam * 0.6} viewBox="0 0 200 120" style={{ transform: `scale(${pop(t)}) rotate(-8deg)`, overflow: "visible" }}>
    <path d="M12 30 Q100 180 188 30 Q170 46 100 54 Q30 46 12 30z" fill={AMARELO} stroke="#b8860b" strokeWidth="6" strokeLinejoin="round" />
    <path d="M42 62 Q100 112 158 62" stroke="#e9b80c" strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="12" cy="30" r="7" fill="#6b4a1e" /><rect x="180" y="16" width="14" height="18" rx="4" fill="#6b4a1e" />
  </svg>
);

/* ───────────── Bandeirinha com escudo (área protegida) ───────────── */
export const BandeiraEscudo: React.FC<{ tam?: number; t?: number }> = ({ tam = 150, t = 1 }) => (
  <svg width={tam} height={tam * 1.3} viewBox="0 0 100 130" style={{ transform: `scale(${pop(t)})`, transformOrigin: "10% 100%", overflow: "visible" }}>
    <rect x="8" y="10" width="6" height="118" rx="3" fill="#eef3f4" />
    <path d="M14 12 h74 l-12 22 l12 22 h-74z" fill="#fff" stroke="#0b4a50" strokeWidth="3" />
    <path d="M48 20 l14 5 v9 q0 10 -14 16 q-14 -6 -14 -16 v-9z" fill={MENTA} stroke="#0b4a50" strokeWidth="3" />
    <path d="M42 33 l5 5 l9 -10" stroke="#0b4a50" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ───────────── Contador "RECEPTORES DE DOR: 0" (HUD) ───────────── */
export const Contador: React.FC<{ texto: string; top?: number; t?: number }> = ({ texto, top = 330, t = 1 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: t }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#0b4a50", background: MENTA, borderRadius: 18, padding: "10px 28px", boxShadow: "0 8px 22px rgba(0,0,0,.4)" }}>{texto}</div>
  </div>
);

/* ───────────── Indicador de etapa (alto à esquerda) e mini-cabeça (canto, com o lado operado aceso) ───────────── */
export const Etapa: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", top: 70, left: 48, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#fff", background: "rgba(3,32,35,.55)", border: `3px solid ${MENTA}`, borderRadius: 14, padding: "6px 18px", textShadow: SOMBRA }}>{texto}</div>
);
/** Mini-cabeça de perfil (lado esquerdo), com a área do mapa em amarelo. */
export const MiniCabeca: React.FC<{ top?: number; right?: number; tam?: number }> = ({ top = 60, right = 48, tam = 150 }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100" style={{ position: "absolute", top, right }}>
    <circle cx="50" cy="50" r="48" fill="rgba(3,32,35,.55)" stroke={MENTA} strokeWidth="3" />
    <path d="M70 84 v-10 q10 -2 10 -10 l4 -6 l-5 -3 q2 -18 -12 -28 q-14 -10 -30 -4 q-16 7 -16 26 q0 14 10 22 v13z" fill="#e7b48f" />
    <path d="M30 40 q8 -16 28 -14 q12 2 14 12 q-10 6 -22 6 q-12 0 -20 -4z" fill={AMARELO} opacity="0.9" />
    <path d="M44 56 q-4 2 -3 7 q2 4 6 2" stroke="#b9845e" strokeWidth="3" fill="none" />
  </svg>
);

/* ───────────── Linha do tempo: começo · testes · fim (lua = dormindo, sol = acordado) ───────────── */
const Lua: React.FC = () => <path d="M14 -18 a20 20 0 1 0 6 30 a16 16 0 1 1 -6 -30z" fill="#dfe8ff" />;
const Sol: React.FC = () => (
  <g>{[...Array(8)].map((_, i) => <line key={i} x1="0" y1="-24" x2="0" y2="-32" stroke={AMARELO} strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}<circle r="17" fill={AMARELO} /></g>
);
/** `pontas`: 0 = lua, 1 = sol (o pai alterna para mostrar que varia); o bloco do meio é sempre "acordado/testes", amarelo e fixo. */
export const LinhaTempo: React.FC<{ txt: { comeco: string; testes: string; fim: string; acordado: string; dormindo: string }; pontas: number; largura?: number; t?: number }> = ({ txt, pontas, largura = 960, t = 1 }) => {
  const w = largura / 3;
  const bloco = (i: number, meio: boolean) => (
    <g key={i} transform={`translate(${i * w + w / 2} 0)`}>
      <rect x={-w / 2 + 10} y="0" width={w - 20} height="190" rx="26" fill={meio ? AMARELO : "rgba(255,255,255,.12)"} stroke={meio ? "#fff" : "#bfeee0"} strokeWidth="5" strokeDasharray={meio ? "0" : "16 10"} />
      <g transform="translate(0 70)">{meio ? <g><circle r="34" fill="#0b4a50" /><Sol /></g> : pontas > 0.5 ? <Sol /> : <Lua />}</g>
      <text x="0" y="160" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="36" fill={meio ? "#0b4a50" : "#fff"}>{meio ? txt.acordado : pontas > 0.5 ? txt.acordado : txt.dormindo}</text>
      <text x="0" y="240" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="34" fill="#fff">{[txt.comeco, txt.testes, txt.fim][i]}</text>
    </g>
  );
  return (
    <svg width={largura} height={260} viewBox={`0 0 ${largura} 260`} style={{ opacity: t, overflow: "visible" }}>
      {[0, 1, 2].map((i) => bloco(i, i === 1))}
    </svg>
  );
};

/* ───────────── Caixa de comentário (CTA) ───────────── */
export const CaixaComentario: React.FC<{ texto: string; t?: number; cursor?: boolean }> = ({ texto, t = 1, cursor = true }) => (
  <div style={{ transform: `scale(${pop(t)})`, display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 26, padding: "22px 30px", boxShadow: "0 12px 30px rgba(0,0,0,.45)", width: 620 }}>
    <div style={{ width: 70, height: 70, borderRadius: 35, background: MENTA, flex: "none" }} />
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#0b4a50" }}>{texto}{cursor && <span style={{ color: MENTA }}>|</span>}</div>
  </div>
);

/* ───────────── Título da capa: só a pergunta, grande e centralizada (decisão do Tulio, 2026-12-16) ───────────── */
export const TituloCapa: React.FC<{ texto: string; top?: number }> = ({ texto, top = 330 }) => (
  <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: texto.length > 16 ? 118 : 138, lineHeight: 1.02, color: "#fff", textShadow: "0 6px 0 #0b4a50, 0 10px 30px rgba(0,0,0,.8)", letterSpacing: -1 }}>
    {texto}
  </div>
);

/* ───────────── Popup mudo do Zeca espantado (no "sem receptores de dor") ─────────────
 * Janela redonda de borda menta, como os popups do canal; sem fala (boca aberta de espanto, sobrancelhas altas). */
export const PopupZecaEspanto: React.FC<{ t?: number; esq?: number; topo?: number; D?: number; f?: number }> = ({ t = 1, esq = 740, topo = 900, D = 280, f = 0 }) => (
  <div style={{ position: "absolute", left: esq, top: topo, width: D, height: D, transform: `scale(${pop(t)})`, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
    <ThreeCanvas width={D} height={D}>
      <color attach="background" args={["#8fc9c2"]} />
      <Camera position={[0.1 * CAST_SCALE, 1.76 * CAST_SCALE, 0.95 * CAST_SCALE]} target={[0, 1.73 * CAST_SCALE, 0]} fov={20} />
      <hemisphereLight args={["#ffffff", "#2d6b6b", 1.1]} />
      <directionalLight position={[1, 4, 3]} intensity={1.4} />
      <group scale={CAST_SCALE}>
        <Cast3D id="zeca_v3" scale={1} rotY={0} morphs={{ ...EXPRESSIONS.surprised, blink: 0 }} hide={["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"]} pose={{ head: [-4, 6 * Math.sin(f / 10), 0] }} />
      </group>
    </ThreeCanvas>
  </div>
);

export { TUMOR };
