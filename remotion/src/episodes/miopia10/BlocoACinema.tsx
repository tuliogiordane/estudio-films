// Ep. 10 (miopia a laser), BLOCO A · cenas 3, 4 e 5 (surpresa1a, surpresa1b, surpresa1c) = "O cinema dentro do olho", em plano
// contínuo (as três falas da Lupa seguem sem corte, como no plano 04c).
//  3 · "Pensa no olho como um cinema: a córnea é a janela, a retina é a tela."  PG lateral; travelling com o feixe.
//  4 · "Na miopia, a imagem fica nítida antes de chegar na tela."               PC lateral, estático.
//  5 · "A causa pode ser um olho comprido demais ou uma córnea curva demais."   PG, estático (a deformação é a ação).
// Leitura de CINEMA sem poluir a anatomia (ponto fraco pedido pelo Tulio):
//  - o FILME: a imagem da rua com o ponto de ônibus é projetada NA TELA (a parede de dentro da retina), borrada, quando o feixe chega;
//  - o FACHO: o feixe menta + um cone suave, como a luz de um projetor atravessando a sala escura;
//  - um LETREIRO de cinema discreto no alto ("CINEMA", lâmpadas acesas, sem piscar), que pipoca na palavra "cinema";
//  - na cena 4, um quadrinho NÍTIDO do filme flutua no ponto de foco ("nítida aqui"), e a tela continua borrada.
// A câmera vê o olho um pouco de frente-lado (guinada ~18°), para a tela do fundo aparecer; córnea = janela, retina = tela.
// O olho é o do Nico: comprido (28 mm, esquema exagerado) e o foco cai ~4 mm antes da tela. Na cena 5 o contorno tracejado do olho
// normal entra para comparar; o olho volta a 24 mm enquanto a córnea fica curva (o foco continua antes da tela, sem nunca acertar:
// o acerto e o PULSO ÚNICO ficam para a surpresa2b, no bloco B).
// `adianta` = quadros antes do início da fala 3 em que a cena já aparece (dissolve com o olho do Nico na lupa, cena 2).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { MiniPerfil } from "./Adesivos10";
import { EtapaB } from "./BlocoBComum";
import { FALAS, framesDe, lerp, qPal, SombraBase, SombraTopo, TituloA } from "./BlocoAComum";
import { CamProps, clamp01, FundoAtlas, LigaRecorte, LuzesAtlas, MENTA, naTela, type Cam, type V3 } from "./comum";
import { OLHO, OlhoCinema, pontosOlho } from "./OlhoCinema";

const fA = FALAS.s1a, fB = FALAS.s1b, fC = FALAS.s1c;
export const S1A_FRAMES = framesDe(fA); // 180
export const S1B_FRAMES = framesDe(fB); // 132
export const S1C_FRAMES = framesDe(fC); // 156
const B0 = S1A_FRAMES, C0 = S1A_FRAMES + S1B_FRAMES;
export const CINEMA_FRAMES = C0 + S1C_FRAMES; // 468

/** Tempos (quadros da cena contínua), presos às palavras. */
export const TC = {
  cinema: qPal(fA, 5), // "cinema:"
  cornea: qPal(fA, 7), // "córnea"
  janela: qPal(fA, 10),
  retina: qPal(fA, 12),
  tela: qPal(fA, 15),
  miopia: B0 + qPal(fB, 1),
  nitida: B0 + qPal(fB, 5),
  antes: B0 + qPal(fB, 6),
  telaB: B0 + qPal(fB, 10),
  comprido: C0 + qPal(fC, 6),
  ou: C0 + qPal(fC, 8),
  corneaC: C0 + qPal(fC, 10),
  curva: C0 + qPal(fC, 11),
};

/* ───────────── medidas repetidas do OlhoCinema (o arquivo compartilhado não exporta estas) ───────────── */
const sag = (R: number, r: number) => R - Math.sqrt(Math.max(0, R * R - r * r));
const XL = sag(OLHO.raioCorneaNormal, OLHO.raioLimbo);
const estica = (a: number, L: number) => (a <= XL ? a : XL + (a - XL) * ((L - XL) / (OLHO.comprimentoNormal - XL)));

/* ───────────── o filme: a rua com o ponto de ônibus, desenhada em 2D (borrável) ───────────── */
const cacheFilme = new Map<number, HTMLCanvasElement>();
export const desenhaFilme = (blur: number) => {
  const k = Math.round(blur * 2) / 2;
  const achado = cacheFilme.get(k);
  if (achado) return achado;
  const W = 512, H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  // fundo nítido num canvas à parte; depois copia com filtro de desfoque
  const n = document.createElement("canvas");
  n.width = W;
  n.height = H;
  const h = n.getContext("2d")!;
  const ceu = h.createLinearGradient(0, 0, 0, H * 0.62);
  ceu.addColorStop(0, "#8fcbe6");
  ceu.addColorStop(1, "#d8eff3");
  h.fillStyle = ceu;
  h.fillRect(0, 0, W, H);
  // prédios dos dois lados (blocos coloridos com janelas)
  const predio = (x: number, y: number, w: number, hh: number, cor: string) => {
    h.fillStyle = cor;
    h.fillRect(x, y, w, hh);
    h.fillStyle = "rgba(70,120,140,.55)";
    for (let jy = y + 16; jy < y + hh - 30; jy += 34) for (let jx = x + 12; jx < x + w - 18; jx += 30) h.fillRect(jx, jy, 16, 20);
  };
  predio(-10, 70, 120, 300, "#f3c6b0");
  predio(95, 150, 80, 220, "#f2e3c6");
  predio(380, 40, 140, 330, "#cfe7dc");
  predio(330, 160, 70, 210, "#e6d1e8");
  // rua e calçada
  h.fillStyle = "#5b6670";
  h.beginPath();
  h.moveTo(0, H);
  h.lineTo(150, 340);
  h.lineTo(250, 340);
  h.lineTo(300, H);
  h.fill();
  h.fillStyle = "#d8d6cf";
  h.beginPath();
  h.moveTo(300, H);
  h.lineTo(250, 340);
  h.lineTo(330, 340);
  h.lineTo(W, 430);
  h.lineTo(W, H);
  h.fill();
  // árvore
  h.fillStyle = "#8a6648";
  h.fillRect(430, 300, 12, 110);
  h.fillStyle = "#5fb06e";
  h.beginPath();
  h.arc(436, 280, 52, 0, Math.PI * 2);
  h.fill();
  // poste e PLACA do ponto de ônibus (azul em cima com o ônibus, branca embaixo com a linha)
  h.fillStyle = "#8d969c";
  h.fillRect(281, 250, 9, 230);
  const px = 220, py = 96, pw = 130, ph = 190;
  h.fillStyle = "#f4f6f6";
  h.beginPath();
  h.roundRect(px, py, pw, ph, 12);
  h.fill();
  h.fillStyle = "#1f5fae";
  h.beginPath();
  h.roundRect(px + 5, py + 5, pw - 10, 100, 9);
  h.fill();
  h.fillStyle = "#fff";
  h.beginPath();
  h.roundRect(px + 42, py + 16, 46, 46, 8);
  h.fill();
  h.fillStyle = "#1f5fae";
  h.fillRect(px + 48, py + 23, 34, 18);
  h.fillStyle = "#fff";
  h.font = `900 21px ${FONT}`;
  h.textAlign = "center";
  h.fillText("PONTO", px + pw / 2, py + 90);
  h.fillStyle = "#0b3a40";
  h.font = `900 64px ${FONT}`;
  h.fillText("107", px + pw / 2, py + 170);
  g.filter = k > 0.01 ? `blur(${k}px)` : "none";
  g.drawImage(n, 0, 0);
  g.filter = "none";
  cacheFilme.set(k, c);
  return c;
};

/** A imagem na TELA: um retalho da parede de dentro da retina (metade de longe), com o filme. */
const A0 = (12 * Math.PI) / 180, A1 = (74 * Math.PI) / 180, B_ = (31 * Math.PI) / 180;
const pontoTela = (a: number, b: number, L: number, R: number): V3 => [
  estica(OLHO.centro + R * Math.cos(b) * Math.cos(a), L),
  R * Math.sin(b),
  -R * Math.cos(b) * Math.sin(a),
];
const ImagemNaTela: React.FC<{ L: number; blur: number; opacidade: number }> = ({ L, blur, opacidade }) => {
  const geo = useMemo(() => {
    const nu = 40, nv = 30, R = OLHO.rTela - 0.3;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv;
        const a = A1 + (A0 - A1) * u; // u = 0 à esquerda (mais fundo), u = 1 perto do polo (direita da tela)
        const b = -B_ + 2 * B_ * v;
        pos.push(...pontoTela(a, b, L, R));
        uv.push(u, v);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const p = j * (nu + 1) + i;
      idx.push(p, p + 1, p + nu + 1, p + 1, p + nu + 2, p + nu + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, [L]);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(desenhaFilme(blur));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [blur]);
  if (opacidade <= 0.001) return null;
  return (
    <mesh geometry={geo} renderOrder={4}>
      <meshBasicMaterial map={tex} transparent opacity={opacidade} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/* ───────────── 2D: letreiro, rótulos, quadrinho do foco ───────────── */
const SOMBRA = "0 4px 14px rgba(0,0,0,.85), 0 2px 3px rgba(0,0,0,.9)";

/** Letreiro de cinema (marquise) discreto, lâmpadas acesas fixas (não pisca: o pulso de luz é só um no vídeo). */
const Letreiro: React.FC<{ t: number; o: number; topo?: number }> = ({ t, o, topo = 138 }) => {
  if (t < 0 || o <= 0.001) return null;
  const s = lerp(t, 0, 12, 0, 1, Easing.out(Easing.back(2)));
  const W = 560, H = 168;
  const lamp: [number, number][] = [];
  for (let i = 0; i < 15; i++) lamp.push([22 + (i * (W - 44)) / 14, 16], [22 + (i * (W - 44)) / 14, H - 16]);
  for (let i = 1; i < 4; i++) lamp.push([16, 16 + (i * (H - 32)) / 4], [W - 16, 16 + (i * (H - 32)) / 4]);
  return (
    <div style={{ position: "absolute", top: topo, left: (1080 - W) / 2, width: W, height: H, opacity: o, transform: `scale(${s})`, filter: "drop-shadow(0 14px 22px rgba(0,0,0,.55))" }}>
      <svg width={W} height={H}>
        <rect x={3} y={3} width={W - 6} height={H - 6} rx={22} fill="#7a1f2b" stroke="#ffd84a" strokeWidth={5} />
        <rect x={34} y={34} width={W - 68} height={H - 68} rx={10} fill="#0b3a40" />
        {lamp.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill="#ffd84a" opacity={0.35} />
            <circle cx={x} cy={y} r={5} fill="#fff6c8" />
          </g>
        ))}
        <text x={W / 2} y={H / 2 + 24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} letterSpacing={10} fill="#fff">CINEMA</text>
      </svg>
    </div>
  );
};

/** Rótulo com linha fina até a estrutura (estilo do Ep. 05/06), com uma segunda linha menta ("= janela"). */
const RotuloA: React.FC<{ t: number; o?: number; x: number; y: number; alvo: [number, number]; titulo: string; sub?: string; alinha?: "left" | "right" | "center" }> = ({ t, o = 1, x, y, alvo, titulo, sub, alinha = "center" }) => {
  if (t < 0 || o <= 0.001) return null;
  const a = lerp(t, 0, 9, 0, 1) * o;
  const p = lerp(t, 0, 14, 0, 1);
  const ly = y + (sub ? 128 : 82);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={x} y1={ly} x2={x + (alvo[0] - x) * p} y2={ly + (alvo[1] - ly) * p} stroke="#fff" strokeWidth={4} />
        {p > 0.98 ? <circle cx={alvo[0]} cy={alvo[1]} r={11} fill={MENTA} stroke="#fff" strokeWidth={4} /> : null}
      </svg>
      <div style={{ position: "absolute", top: y, left: x - 300, width: 600, textAlign: alinha, fontFamily: FONT, fontWeight: 900, color: "#fff", textShadow: SOMBRA, lineHeight: 1.0 }}>
        <div style={{ fontSize: 70, letterSpacing: 1 }}>{titulo}</div>
        {sub ? <div style={{ fontSize: 48, color: MENTA, marginTop: 6 }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Quadrinho do filme NÍTIDO flutuando no ponto de foco (cena 4). */
const QuadroFoco: React.FC<{ t: number; o: number; foco: [number, number] }> = ({ t, o, foco }) => {
  if (t < 0 || o <= 0.001) return null;
  const s = lerp(t, 0, 12, 0, 1, Easing.out(Easing.back(1.8)));
  const W = 210;
  const cx = foco[0] - 140, cy = foco[1] + 250;
  const src = desenhaFilme(0).toDataURL();
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={cx} y1={cy - W / 2 - 8} x2={foco[0]} y2={foco[1] + 22} stroke={MENTA} strokeWidth={5} strokeDasharray="10 8" opacity={s} />
      </svg>
      <div style={{ position: "absolute", left: cx - W / 2, top: cy - W / 2, width: W, height: W, transform: `scale(${s})`, borderRadius: 16, border: `6px solid ${MENTA}`, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,.55)", background: "#fff" }}>
        <img src={src} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", left: cx - 200, width: 400, top: cy + W / 2 + 10, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: MENTA, textShadow: SOMBRA, transform: `scale(${s})` }}>NÍTIDA AQUI</div>
    </AbsoluteFill>
  );
};

/* ───────────── câmera ───────────── */
/** Câmera do olho-cinema: centro (mm), distância e guinada (graus; positivo = vê a tela do fundo mais de frente). */
const camOlho = (cx: number, cy: number, d: number, guinada: number, fov = 22): Cam => {
  const g = (guinada * Math.PI) / 180;
  return { position: [cx - d * Math.sin(g), cy + d * 0.07, d * Math.cos(g)], target: [cx, cy, 0], fov };
};
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  position: [0, 1, 2].map((i) => a.position[i] + (b.position[i] - a.position[i]) * t) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * t) as V3,
  fov: a.fov + (b.fov - a.fov) * t,
});

const GUINADA = 18;
// PG do olho comprido inteiro (centro um pouco abaixo do meio da tela: o alto é dos letreiros/rótulos)
const PG = camOlho(13.6, -4.3, 150, GUINADA);
const PERTO = camOlho(13.0, 0.6, 62, GUINADA); // dissolve com o olho do Nico: o globo enche a tela
const JANELA = camOlho(4.5, -4.0, 108, GUINADA);
const FUNDO = camOlho(19.5, -4.0, 108, GUINADA);

export const BlocoACinema: React.FC<{ adianta?: number; cam?: Cam }> = ({ adianta = 0, cam: camDebug }) => {
  const f = useCurrentFrame() - adianta;
  const { width, height } = useVideoConfig();

  // --- forma do olho: comprido (28) até a cena 5; na cena 5 estica um tico no "comprido" e depois troca para córnea curva
  const respira = f > TC.comprido - 4 && f < TC.ou ? Math.sin(((f - (TC.comprido - 4)) / (TC.ou - TC.comprido + 4)) * Math.PI) : 0;
  const troca = lerp(f, TC.ou, TC.curva + 6, 0, 1, Easing.inOut(Easing.cubic));
  const comprimento = 28 + 0.9 * respira - 4 * troca;
  const raioCornea = 7.8 - 1.65 * troca;

  // --- feixe: entra pela janela e atravessa a sala (travelling junto)
  const feixe = lerp(f, 18, 140, 0, 1, Easing.inOut(Easing.sin));
  const tela = lerp(f, 118, 150, 0, 1); // o filme aparece quando a luz chega
  const blurFilme = 11;

  // --- câmera: perto (dissolve) → janela → acompanha o feixe → PG; cena 4/5 estática no PG
  let cam: Cam;
  if (f < 22) cam = mixCam(PERTO, JANELA, lerp(f, -8, 22, 0, 1, Easing.inOut(Easing.cubic)));
  else if (f < 118) cam = mixCam(JANELA, FUNDO, lerp(f, 22, 118, 0, 1, Easing.inOut(Easing.sin)));
  else cam = mixCam(FUNDO, PG, lerp(f, 118, 162, 0, 1, Easing.inOut(Easing.cubic)));
  if (camDebug) cam = camDebug;

  const pt = pontosOlho({ comprimento, raioCornea });
  const janela2d = naTela([pt.apice[0] + 0.9, 3.2, 0.3], cam, width, height);
  const tela2d = naTela(pontoTela((40 * Math.PI) / 180, (12 * Math.PI) / 180, comprimento, OLHO.rTela - 0.1), cam, width, height);
  const foco2d = naTela(pt.foco, cam, width, height);

  // --- textos (um de cada vez no alto)
  const saiA = lerp(f, B0 - 6, B0 + 4, 1, 0);
  const letreiro = saiA;
  const tituloB = lerp(f, TC.miopia, TC.miopia + 7, 0, 1, Easing.out(Easing.cubic)) * lerp(f, C0 - 4, C0 + 4, 1, 0);
  const tituloC1 = lerp(f, TC.comprido, TC.comprido + 7, 0, 1, Easing.out(Easing.cubic)) * lerp(f, TC.corneaC - 6, TC.corneaC, 1, 0);
  const tituloC2 = lerp(f, TC.corneaC, TC.corneaC + 7, 0, 1, Easing.out(Easing.cubic));
  const quadroFoco = lerp(f, C0 - 6, C0 + 4, 1, 0);
  const contorno = lerp(f, C0 + 4, C0 + 24, 0, 1);
  const sombraTopo = Math.max(letreiro * (f >= TC.cinema ? 1 : 0), tituloB, tituloC1, tituloC2);

  return (
    <FundoAtlas cy="50%">
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 52%, rgba(0,0,0,0) 40%, rgba(2,20,24,.55) 100%)" }} />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true, localClippingEnabled: true } as never}>
        <LigaRecorte />
        <CamProps {...cam} />
        <LuzesAtlas forca={0.92} />
        <OlhoCinema comprimento={comprimento} raioCornea={raioCornea} feixe={feixe} brilhoFoco={lerp(f, TC.nitida - 6, TC.nitida + 6, 0.35, 1)} telaAcesa={0.25 + 0.35 * tela} contornoNormal={contorno} raios={7} />
        <ImagemNaTela L={Math.round(comprimento * 20) / 20} blur={blurFilme} opacidade={0.93 * tela} />
      </ThreeCanvas>
      <SombraTopo o={sombraTopo} ate={22} />
      <SombraBase />
      <EtapaB texto="1/4 · O problema" o={lerp(f, 8, 18, 0, 1)} />
      {/* cena 3: letreiro + rótulos */}
      <Letreiro t={f - TC.cinema} o={letreiro} />
      <RotuloA t={f - TC.cornea} o={saiA} x={260} y={326} alvo={janela2d} titulo="CÓRNEA" sub="= janela" />
      <RotuloA t={f - TC.retina} o={saiA} x={780} y={326} alvo={tela2d} titulo="RETINA" sub="= tela" />
      {/* cena 4 */}
      <TituloA o={tituloB} linhas={[["miopia:", 84, true], ["foco antes", 88, false], ["da retina", 88, false]]} />
      <QuadroFoco t={f - TC.nitida} o={quadroFoco} foco={foco2d} />
      {/* cena 5 */}
      <TituloA o={tituloC1} topo={142} linhas={[["olho", 88, false], ["comprido", 104, true], ["demais", 88, false]]} />
      <TituloA o={tituloC2} topo={142} linhas={[["córnea", 88, false], ["curva", 104, true], ["demais", 88, false]]} />
      <AbsoluteFill style={{ transform: "scale(0.78)", transformOrigin: "1050px 84px" }}><MiniPerfil o={lerp(f, TC.cornea - 10, TC.cornea, 0, 1) * (1 - Math.max(tituloB, tituloC1, tituloC2) * 0)} top={84} right={30} pulsa={0.5 + 0.5 * Math.sin(f / 9)} /></AbsoluteFill>
      {/* legendas e voz das três falas */}
      <Sequence from={adianta} layout="none">
        <Sequence durationInFrames={B0} layout="none">
          <Legenda texto={fA.text} palavras={fA.words} />
          <Audio src={staticFile("voice/miopia/pt-v4/surpresa1a.mp3")} />
        </Sequence>
        <Sequence from={B0} durationInFrames={S1B_FRAMES} layout="none">
          <Legenda texto={fB.text} palavras={fB.words} />
          <Audio src={staticFile("voice/miopia/pt-v4/surpresa1b.mp3")} />
        </Sequence>
        <Sequence from={C0} durationInFrames={S1C_FRAMES} layout="none">
          <Legenda texto={fC.text} palavras={fC.words} />
          <Audio src={staticFile("voice/miopia/pt-v4/surpresa1c.mp3")} />
        </Sequence>
        <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.3} /></Sequence>
        <Sequence from={22} layout="none"><Audio src={staticFile("sfx/shimmer.wav")} volume={0.22} /></Sequence>
        <Sequence from={TC.cinema} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>
        <Sequence from={TC.cornea} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
        <Sequence from={TC.retina} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
        <Sequence from={TC.miopia} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
        <Sequence from={TC.nitida} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.35} /></Sequence>
        <Sequence from={TC.comprido - 4} layout="none"><Audio src={staticFile("sfx/unfold.wav")} volume={0.3} /></Sequence>
        <Sequence from={TC.ou} layout="none"><Audio src={staticFile("sfx/unfold.wav")} volume={0.3} /></Sequence>
      </Sequence>
    </FundoAtlas>
  );
};

export const clampCinema = clamp01;
