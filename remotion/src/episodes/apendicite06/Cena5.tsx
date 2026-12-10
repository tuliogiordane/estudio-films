// Ep. 06 (Apendicite), CENA 5 = "surpresa1b" (plano 04c, "C1 · A dor", cena 5; decupagem beat "surpresa1b").
// Fala da Lupa (fora de quadro): "Depois, ela desce para o lado direito de baixo." (~3,6 s).
// CONTINUIDADE DIRETA da cena 4 (sem corte): o quadro 0 é o último quadro da cena 4 (mesma câmera, vidro, órgãos, ponto no umbigo,
// mini-silhueta), só a legenda muda. O título "A DOR COMEÇA NO UMBIGO" some nos primeiros quadros (a dor agora sai do umbigo:
// manter o título contradiria a imagem). O ponto menta desce em curva do umbigo até o apêndice (lado DIREITO de baixo do Pipo =
// esquerda da tela), deixa um rastro fino, chega e PARA: vira um anel em volta do apêndice e do ceco (o tubinho fica visível
// dentro do anel) e o rastro ganha uma ponta de seta. Enquanto ele desce, os outros órgãos apagam (fica só o intestino grosso).
// Câmera: PD zenital, tilt + aproximação muito lenta acompanhando o ponto, parando junto com ele (apêndice sobe para y≈1000).
// Nada de pulso de luz (o único é na cena 11).
//   npx remotion still src/index.ts Apendicite-Cena5 out/ep06/cena5-f0.png --frame=0
// TODO(voz): a fala da Lupa ainda não foi gerada. A legenda usa uma temporização estimada (3,6 s).
//   Quando houver public/voice/apendicite/pt-v4/surpresa1b.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cenario3D, naMacaMundo } from "../../brand/CenarioTeste";
import { autoBlink, type Morphs, type WordTiming } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { CamZenital, ENCOSTO_PIPO, LigaRecorte, MENTA, MiniSilhueta, ORGAOS, PipoVidro, PontoDor, UMBIGO_MUNDO } from "./BarrigaVidro";
import { UMBIGO_PIPO } from "./Cena3";
import { ALT, ALVO_FIM, APENDICITE_CENA4_FRAMES, CAM_POS, FOV, PX_M } from "./Cena4";

const FPS = 30;
export const APENDICITE_CENA5_FRAMES = 108;
type V3 = [number, number, number];

const TEXTO = "Depois, ela desce para o lado direito de baixo.";
/** Temporização estimada (sem voz ainda): mesma regra das cenas 1 a 4. */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.15;
  const fim = 3.35;
  const peso = ws.map((w) => w.replace(/[^\p{L}]/gu, "").length + 1.5 + (/[,.]$/.test(w) ? 3 : 0));
  const tot = peso.reduce((a, b) => a + b, 0);
  let t = ini;
  return {
    text: TEXTO,
    words: ws.map((w, i) => {
      const d = ((fim - ini) * peso[i]) / tot;
      const pausa = /[,.]$/.test(w) ? 0.22 : 0.04;
      const out = { t, d: d - pausa, text: w.replace(/[,.?]/g, "") };
      t += d;
      return out;
    }),
  };
})();

/** Tempos (quadros). */
export const T5 = {
  titulo: [0, 12] as [number, number], // título da cena 4 some
  desce: [8, 72] as [number, number], // o ponto desce
  apaga: [10, 58] as [number, number], // os outros órgãos apagam
  camera: [6, 78] as [number, number], // tilt + aproximação, para junto com o ponto
  anel: [68, 80] as [number, number], // o ponto vira anel em volta do apêndice
  tick: 72,
  seta: [82, 92] as [number, number],
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ── Onde está o apêndice (espaço do modelo do Pipo) ──
 * Centro da caixa do "Apendice" no GLB (BodyParts3D): (0,208; 0,357; −0,399) → modelo do Pipo pela mesma conta do EspacoOrgaos. */
const AP_GLB: V3 = [0.208, 0.357, -0.399];
const AP_PIPO: V3 = [ORGAOS.s * (AP_GLB[0] - ORGAOS.centroX), ORGAOS.ceco + ORGAOS.s * AP_GLB[2], ORGAOS.profundidade - ORGAOS.sProf * AP_GLB[1]];
const AP_MUNDO = naMacaMundo("pipo_v3", AP_PIPO, ENCOSTO_PIPO);

/** Caminho do ponto (modelo do Pipo): do umbigo (onde a cena 4 deixou o ponto) até o apêndice, em curva (desce e depois vai para a
 * direita do Pipo). A altura (z) desce da pele até o nível do apêndice para o anel cair exatamente em volta dele, visto de cima. */
const P0 = new THREE.Vector3(UMBIGO_PIPO[0], UMBIGO_PIPO[1], UMBIGO_PIPO[2] + 0.015);
const P2 = new THREE.Vector3(AP_PIPO[0], AP_PIPO[1], AP_PIPO[2] + 0.02);
const P1 = new THREE.Vector3(0.006, 0.5, 0.07);
const CURVA = new THREE.QuadraticBezierCurve3(P0, P1, P2);
/** Raio do anel (modelo): abraça o apêndice (meio-comprimento ~0,025) e a base do ceco. */
const R_ANEL = 0.031;

/** Câmera no fim: apêndice em (505, 990) px, 12% mais perto, zenital pura (o cólon inteiro cabe sem passar por baixo da mini-silhueta). */
const ZOOM = 1.12;
const PX_FIM = PX_M * ZOOM;
const ALVO_FINAL: V3 = [AP_MUNDO[0] + (540 - 505) / PX_FIM, UMBIGO_MUNDO[1], AP_MUNDO[2] - (990 - 960) / PX_FIM];
const POS_FINAL: V3 = [ALVO_FINAL[0], ALVO_FINAL[1] + ALT / ZOOM, ALVO_FINAL[2]];

/** Rastro fino + ponta de seta (modelo do Pipo), desenhados por cima de tudo. */
const Rastro: React.FC<{ ate: number; seta: number }> = ({ ate, seta }) => {
  const { geo, fim, dir } = useMemo(() => {
    // pontos do caminho até onde o ponto já foi, cortados na borda do anel
    const pts: THREE.Vector3[] = [];
    const N = 80;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * ate;
      const p = CURVA.getPoint(t);
      if (Math.hypot(p.x - P2.x, p.y - P2.y) < R_ANEL + 0.002) break;
      pts.push(p);
    }
    if (pts.length < 2) return { geo: null, fim: null, dir: null };
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(4, pts.length * 2), 0.0011, 6, false);
    const a = pts[pts.length - 2];
    const b = pts[pts.length - 1];
    return { geo: g, fim: b, dir: Math.atan2(b.y - a.y, b.x - a.x) };
  }, [ate]);
  if (!geo || !fim || dir === null) return null;
  return (
    <group>
      <mesh geometry={geo} renderOrder={58}>
        <meshBasicMaterial color={MENTA} transparent opacity={0.95} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      {seta > 0.01 ? (
        <group position={[fim.x, fim.y, fim.z]} rotation={[0, 0, dir]} scale={seta}>
          {/* ponta de seta: triângulo fino apontando no sentido do caminho */}
          <mesh renderOrder={59} position={[-0.004, 0, 0]}>
            <shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(0.006, 0); s.lineTo(-0.007, 0.0055); s.lineTo(-0.004, 0); s.lineTo(-0.007, -0.0055); s.closePath(); return s; })()]} />
            <meshBasicMaterial color={MENTA} transparent opacity={0.95} depthTest={false} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/** Anel em volta do apêndice (o tubinho fica visível dentro dele). `r` = raio atual, `o` = opacidade. */
const Anel: React.FC<{ pos: V3; r: number; o: number }> = ({ pos, r, o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={pos}>
      <mesh renderOrder={62}>
        <ringGeometry args={[Math.max(0, r - 0.0065), r + 0.0065, 72]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.16 * o} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={63}>
        <ringGeometry args={[Math.max(0, r - 0.0017), r + 0.0017, 72]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.95 * o} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const ApendiciteCena5: React.FC<{ debugCam?: { position: V3; target: V3; fov: number } }> = ({ debugCam }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // câmera: do último quadro da cena 4 até a zenital mais perto do apêndice
  const k = lerp(f, T5.camera[0], T5.camera[1], 0, 1);
  const alvo = [0, 1, 2].map((i) => ALVO_FIM[i] + (ALVO_FINAL[i] - ALVO_FIM[i]) * k) as V3;
  const pos = [0, 1, 2].map((i) => CAM_POS[i] + (POS_FINAL[i] - CAM_POS[i]) * k) as V3;

  // ponto: desce pela curva; no fim encolhe enquanto o anel abre em volta do apêndice
  const u = lerp(f, T5.desce[0], T5.desce[1], 0, 1, Easing.bezier(0.42, 0, 0.25, 1));
  const p = CURVA.getPoint(u);
  const virar = lerp(f, T5.anel[0], T5.anel[1], 0, 1, Easing.inOut(Easing.cubic));
  const escalaPonto = 1 - virar;
  const anelR = 0.019 + (R_ANEL - 0.019) * Easing.out(Easing.cubic)(virar);
  const seta = lerp(f, T5.seta[0], T5.seta[1], 0, 1, Easing.out(Easing.back(1.6)));

  // outros órgãos apagam (fica o intestino grosso com o ceco e o apêndice)
  const tronco = lerp(f, T5.apaga[0], T5.apaga[1], 1, 0, Easing.inOut(Easing.quad));

  // Pipo: mesmo rosto da cena 4, piscar continua de onde parou
  const rosto: Morphs = { browSad: 0.8, small: 0.5, frown: 0.5, squint: 0.25, lookDown: 0.6, blink: autoBlink(f + APENDICITE_CENA4_FRAMES, FPS, 23) };

  const titulo = lerp(f, T5.titulo[0], T5.titulo[1], 1, 0, Easing.in(Easing.quad));

  // mini-silhueta: o ponto também desce do umbigo até o lado D de baixo
  const silIni: [number, number] = [0.5, 0.5];
  const silFim: [number, number] = [0.37, 0.61];
  const silPt = (t: number): [number, number] => {
    // mesma ideia de curva: desce e depois vai para a direita do Pipo (esquerda da tela)
    const c: [number, number] = [0.52, 0.6];
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const d = t * t;
    return [a * silIni[0] + b * c[0] + d * silFim[0], a * silIni[1] + b * c[1] + d * silFim[1]];
  };
  const silRastro = u > 0.02 ? Array.from({ length: 16 }, (_, i) => silPt((i / 15) * u)) : undefined;

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <LigaRecorte />
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <CamZenital {...debugCam} /> : <CamZenital position={pos} target={alvo} fov={FOV} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
        <ambientLight intensity={0.34} />
        <directionalLight position={[1.4, 8, -0.9]} intensity={1.35} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-camera-far={20} shadow-bias={-0.0004} />
        <pointLight position={[UMBIGO_MUNDO[0], UMBIGO_MUNDO[1] + 1.2, UMBIGO_MUNDO[2] - 0.9]} intensity={1.4} distance={3} color="#ffe9c4" />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={ENCOSTO_PIPO} />
        <PipoVidro centro={[UMBIGO_MUNDO[0], UMBIGO_MUNDO[2]]} meio={1.7} morphs={rosto} tronco={tronco}>
          <Rastro ate={u} seta={seta} />
          <Anel pos={[P2.x, P2.y, P2.z]} r={anelR} o={virar} />
          <PontoDor pos={[p.x, p.y, p.z]} escala={escalaPonto} />
        </PipoVidro>
      </ThreeCanvas>
      {titulo > 0.001 ? (
        <>
          <AbsoluteFill style={{ opacity: titulo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 15%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
          <div style={{ position: "absolute", top: 120, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: titulo }}>
            <div style={{ fontSize: 100 }}>a dor começa</div>
            <div style={{ fontSize: 124, letterSpacing: -2 }}>
              no <span style={{ color: "#ffd84a" }}>umbigo</span>
            </div>
          </div>
        </>
      ) : null}
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <MiniSilhueta entra={-100} ponto={silPt(u)} rastro={silRastro} />
      <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} />
      <Sequence from={T5.desce[0]} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.25} /></Sequence>
      <Sequence from={T5.tick} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
