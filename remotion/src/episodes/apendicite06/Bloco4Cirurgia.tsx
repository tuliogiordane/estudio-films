// Ep. 06 (Apendicite), BLOCO 4 ("C4 · A cirurgia pequena"): cenas 15 e 16, UM plano contínuo (esquema limpo, sem sangue).
// CENA 15 · surpresa3b (Lupa, popup): "Na cirurgia, em geral, bastam poucos cortes pequenos."
//   PD ZENITAL do tronco de vidro do Pipo (rosto fora do quadro, coberto pelo campo), campo cirúrgico azul-claro em volta com uma
//   janela sobre a barriga. Mesma barriga de vidro das cenas 4 e 5 (PipoVidro), só o intestino grosso e o apêndice (amarelo-claro,
//   inflamado). Estático e dolly in lento de 4%. Título "POUCOS CORTES PEQUENOS" no "bastam"; os três furos menta aparecem um a
//   um, cada um numa palavra ("poucos", "cortes", "pequenos"), com `tick`: umbigo, acima do púbis e lado esquerdo de baixo (o
//   desenho de triângulo usado na apendicectomia por vídeo; fonte C do 01-pesquisa: um corte perto do umbigo).
// CENA 16 · surpresa3c (Lupa, popup): "Por um deles entra uma câmera fina, que mostra lá dentro."
//   Continuidade (mesma câmera, parada). A mão de luva lilás entra pelo alto, à direita, já segurando a câmera fina, e encosta a
//   ponta no furo do umbigo no "entra" (`tap`); depois empurra em LINHA RETA ao longo da haste (sem girar o punho) e a ponta,
//   vista pelo vidro, para logo acima do apêndice. No fim do empurrão a ponta acende e o popup do MONITOR abre no canto superior
//   esquerdo (som `camera`) mostrando o apêndice de perto (render ao vivo do mesmo órgão), com uma linha tracejada do furo até ele.
// Popup da Lupa (voz) no canto inferior esquerdo: o alto direito é da mão e o alto esquerdo é do monitor.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala15 from "../../../public/voice/apendicite/pt-v4/surpresa3b.words.json";
import fala16 from "../../../public/voice/apendicite/pt-v4/surpresa3c.words.json";
import { Cenario3D, naMacaMundo } from "../../brand/CenarioTeste";
import { visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Legenda } from "../catarata05/Legendas";
import { CamZenital, ENCOSTO_PIPO, LigaRecorte, MENTA, PipoVidro, UMBIGO_MUNDO } from "./BarrigaVidro";
import { AP, CamFrente, Luzes, OrgaosB3 } from "./Bloco3Apendice";
import { CampoCirurgico, Furo, LAPARO, Laparoscopio, MaoSegurando, matrizMao } from "./Bloco4Modelos";

const FPS = 30;
type V3 = [number, number, number];
const RESPIRO = 0.3;
export const B4_CENA15_FRAMES = Math.ceil((fala15.duration + RESPIRO) * FPS);
export const B4_CENA16_FRAMES = Math.ceil((fala16.duration + 0.45) * FPS);
export const B4_CIRURGIA_FRAMES = B4_CENA15_FRAMES + B4_CENA16_FRAMES;

const q = (w: { t: number }[], i: number, base = 0) => base + Math.round(w[i].t * FPS);
const C16 = B4_CENA15_FRAMES;
/** Tempos (quadros do plano contínuo 15+16). */
export const T15 = {
  titulo: q(fala15.words, 4), // "bastam"
  furos: [q(fala15.words, 5), q(fala15.words, 6), q(fala15.words, 7)], // "poucos", "cortes", "pequenos"
};
export const T16 = {
  tituloSai: [C16, C16 + 10] as [number, number],
  entra: [C16 - 2, q(fala16.words, 3, C16)] as [number, number], // a mão chega e a ponta encosta no furo no "entra"
  empurra: [q(fala16.words, 3, C16) + 3, q(fala16.words, 6, C16) + 4] as [number, number], // "entra" → "fina"
  monitor: q(fala16.words, 6, C16) + 6, // logo depois do "fina", antes do "que mostra"
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ───────────── geometria (modelo do Pipo) ───────────── */
/** Furos: umbigo (o "do meio", por onde entra a câmera), acima do púbis e lado esquerdo de baixo (direita da tela). */
const FUROS: V3[] = [
  [0, 0.545, 0.092],
  [0.004, 0.462, 0.084],
  [0.056, 0.494, 0.086],
];
const PORTA = new THREE.Vector3(...FUROS[0]);
/** Eixo da câmera (para dentro): do umbigo para baixo e para o lado direito do Pipo, rumo ao apêndice, ~40° da pele. */
const EIXO = new THREE.Vector3(-0.03, -0.045, -0.045).normalize();
/** Mão um pouco menor que a do maos.glb (adulto): ao lado do tronco de criança, em escala real ela tomava o quadro. */
const ESCALA_MAO = 0.82;
/** Direção aproximada do cotovelo a partir da mão: para a direita da tela, deitado e um pouco para cima (fora do quadro, sem
 * descer para o campo). A pegada oblíqua (matrizMao) deixa o antebraço assim com a câmera inclinada para o apêndice. */
const COTOVELO = new THREE.Vector3(0.8, 0.3, 0.3).normalize();
/** Lado de onde a mão chega (perpendicular ao eixo, para o alto e a direita da tela). */
const DEDOS = COTOVELO.clone().sub(EIXO.clone().multiplyScalar(COTOVELO.dot(EIXO))).normalize().negate();
/** Quanto a ponta entra (m, ao longo do eixo) no fim do empurrão: para acima do apêndice, sem tocar nele. */
const FUNDO = 0.074;
const QUAT_LAPARO = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), EIXO.clone().negate());

/** Posição da ponta da câmera: `s` = quanto já entrou (negativo = ainda fora), `fora` = afastamento extra para o lado do cotovelo. */
const pontaEm = (s: number, fora: number) => PORTA.clone().add(EIXO.clone().multiplyScalar(s)).add(DEDOS.clone().multiplyScalar(-fora));

/* ───────────── câmera zenital ───────────── */
const PX_M = 2400; // px por metro do mundo na altura da barriga
const FOV = 40;
const ALT = (1920 / PX_M / 2) / Math.tan(((FOV / 2) * Math.PI) / 180);
const UMB_TELA: [number, number] = [540, 830];
const ALVO: V3 = [UMBIGO_MUNDO[0] + (540 - UMB_TELA[0]) / PX_M, UMBIGO_MUNDO[1], UMBIGO_MUNDO[2] - (UMB_TELA[1] - 960) / PX_M];
const POS0: V3 = [ALVO[0], ALVO[1] + ALT, ALVO[2]];
const camEm = (f: number) => {
  const k = lerp(f, 0, B4_CENA15_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const pos = [0, 1, 2].map((i) => POS0[i] + (ALVO[i] - POS0[i]) * 0.04 * k) as V3;
  return { position: pos, target: ALVO, fov: FOV };
};
/** Ponto do modelo do Pipo → tela (px), pela câmera zenital (up = −z do mundo). */
const naTela = (p: V3, cam: { position: V3; target: V3; fov: number }): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 80);
  c.up.set(0, 0, -1);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...naMacaMundo("pipo_v3", p, ENCOSTO_PIPO)).project(c);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
};

/* ───────────── título (mesmo estilo dos blocos 1 a 3) ───────────── */
const Titulo: React.FC<{ linhas: [string, number, boolean][]; o: number; topo?: number }> = ({ linhas, o, topo = 110 }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", top: topo, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: o, transform: `scale(${0.92 + 0.08 * o})` }}>
      {linhas.map(([t, s, am], i) => (
        <div key={i} style={{ fontSize: s, letterSpacing: s > 110 ? -2 : 0, color: am ? "#ffd84a" : "#fff" }}>{t}</div>
      ))}
    </div>
  );
};

/* ───────────── popup do monitor ("o que a câmera vê") ───────────── */
const MON = { x: 40, y: 320, w: 430 };
const TELA = MON.w - 44;
/** Câmera do monitor: perto do apêndice, um pouco de cima e de lado (como o olhar da câmera fina que desce do umbigo). */
const CAM_MON = { position: [AP[0] + 0.5, AP[1] + 0.9, AP[2] + 4.4] as V3, target: [AP[0] + 0.05, AP[1] + 0.1, AP[2]] as V3, fov: 34 };

const Monitor: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0) return null;
  const s = interpolate(t, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  // a imagem "liga": clareia do escuro e a câmera do monitor chega um pouco mais perto (a ponta parando)
  const liga = interpolate(t, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chega = interpolate(t, [4, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cam = {
    ...CAM_MON,
    position: CAM_MON.position.map((v, i) => v + (CAM_MON.target[i] - v) * 0.12 * chega) as V3,
  };
  return (
    <div style={{ position: "absolute", left: MON.x, top: MON.y, width: MON.w, transform: `scale(${s}) rotate(-3deg)`, transformOrigin: "85% 100%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.6))" }}>
      {/* carcaça: contorno branco grosso (adesivo) + petróleo + borda menta */}
      <div style={{ width: MON.w, height: MON.w, borderRadius: 34, background: "#fff", padding: 9, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "#0b3a40", padding: 9, boxSizing: "border-box" }}>
          <div style={{ position: "relative", width: TELA, height: TELA, borderRadius: 18, overflow: "hidden", border: `5px solid ${MENTA}`, boxSizing: "border-box", background: "radial-gradient(circle at 50% 48%, #1d7479 0%, #0e555b 45%, #052a30 100%)" }}>
            <div style={{ position: "absolute", inset: 0, opacity: liga }}>
              <ThreeCanvas width={TELA - 10} height={TELA - 10} gl={{ alpha: true, antialias: true }}>
                <CamFrente {...cam} />
                <Luzes />
                <pointLight position={[cam.position[0], cam.position[1], cam.position[2]]} intensity={1.2} distance={8} color="#fff6e0" />
                <OrgaosB3 inflama={1} cor={1} />
              </ThreeCanvas>
            </div>
            {/* visão redonda da câmera fina: cantos escuros e um brilho de lente */}
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(5,42,48,0) 52%, rgba(5,42,48,.75) 66%, rgba(5,30,34,.98) 74%)" }} />
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 38% 34%, rgba(255,250,232,.16) 0%, rgba(255,250,232,0) 30%)", opacity: liga }} />
            {/* "acende" ao ligar */}
            <div style={{ position: "absolute", inset: 0, background: "#eafff7", opacity: Math.max(0, 1 - liga) * (t > 3 ? 0.5 : 0) }} />
          </div>
        </div>
      </div>
      {/* pé do monitor */}
      <svg width={MON.w} height={46} viewBox={`0 0 ${MON.w} 46`} style={{ display: "block", marginTop: -4 }}>
        <path d={`M${MON.w / 2 - 22} 0 L${MON.w / 2 + 22} 0 L${MON.w / 2 + 30} 30 L${MON.w / 2 - 30} 30 Z`} fill="#0b3a40" stroke="#fff" strokeWidth={8} strokeLinejoin="round" paintOrder="stroke" />
        <rect x={MON.w / 2 - 80} y={28} width={160} height={14} rx={7} fill="#0b3a40" stroke="#fff" strokeWidth={6} paintOrder="stroke" />
      </svg>
    </div>
  );
};

/* ───────────── a cena ───────────── */
export const B4Cirurgia: React.FC<{ legenda?: boolean; debugCam?: { position: V3; target: V3; fov: number }; quadro?: number; lado?: boolean }> = ({ legenda = true, debugCam: dc, quadro, lado }) => {
  // conferência: vista de lado (do lado esquerdo do Pipo), na altura da barriga
  const debugCam = lado ? { position: [UMBIGO_MUNDO[0] + 1.6, UMBIGO_MUNDO[1] + 0.2, UMBIGO_MUNDO[2] - 0.1] as V3, target: [UMBIGO_MUNDO[0], UMBIGO_MUNDO[1] + 0.2, UMBIGO_MUNDO[2] - 0.1] as V3, fov: 34 } : dc;
  const fAtual = useCurrentFrame();
  const f = quadro ?? fAtual;
  const { width, height } = useVideoConfig();
  const cam = camEm(f);

  // furos: pop um a um
  const furo = (i: number) => (f < T15.furos[i] ? 0 : lerp(f, T15.furos[i], T15.furos[i] + 9, 0.2, 1, Easing.out(Easing.back(2.4))));
  const titulo = lerp(f, T15.titulo, T15.titulo + 7, 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, T16.tituloSai[0], T16.tituloSai[1], 0, 1));

  // mão + câmera fina: chega do alto/direita (desacelerando), encosta no furo, e empurra em linha reta
  const chega = lerp(f, T16.entra[0], T16.entra[1], 1, 0, Easing.out(Easing.cubic));
  const s = f < T16.empurra[0] ? -0.004 : lerp(f, T16.empurra[0], T16.empurra[1], -0.004, FUNDO, Easing.inOut(Easing.sin));
  const ponta = pontaEm(s - 0.12 * chega, 0.3 * chega);
  const pegada = ponta.clone().add(EIXO.clone().multiplyScalar(-(LAPARO.haste + 0.01 + LAPARO.cabeca / 2)));
  const matriz = useMemo(() => matrizMao(EIXO, COTOVELO, pegada, ESCALA_MAO), [pegada.x, pegada.y, pegada.z]); // eslint-disable-line react-hooks/exhaustive-deps
  const maoVisivel = f >= T16.entra[0];
  const luz = lerp(f, T16.empurra[1] - 4, T16.empurra[1] + 6, 0, 1);

  // linha tracejada do furo até o monitor
  const furoTela = naTela(FUROS[0], cam);
  const linha = lerp(f, T16.monitor + 6, T16.monitor + 16, 0, 1);

  const cues = [...visemesFromWords(fala15.words, FPS), ...visemesFromWords(fala16.words, FPS, C16)];

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <LigaRecorte />
        <color attach="background" args={["#0b4a50"]} />
        {lado && debugCam ? <CamFrente {...debugCam} /> : <CamZenital {...(debugCam ?? cam)} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
        <ambientLight intensity={0.34} />
        <directionalLight position={[1.4, 8, -0.9]} intensity={1.35} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-1.5} shadow-camera-right={1.5} shadow-camera-top={1.5} shadow-camera-bottom={-1.5} shadow-camera-far={20} shadow-bias={-0.0004} />
        <pointLight position={[UMBIGO_MUNDO[0], UMBIGO_MUNDO[1] + 1.2, UMBIGO_MUNDO[2] - 0.6]} intensity={1.2} distance={3} color="#ffe9c4" />
        {/* a maca por baixo (como nas cenas 4 e 5): o vidro fica claro em vez de escuro */}
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={ENCOSTO_PIPO} />
        <PipoVidro centro={[UMBIGO_MUNDO[0], UMBIGO_MUNDO[2]]} meio={1.7} morphs={{ blink: 1 }} tronco={0} inflamado>
          <CampoCirurgico />
          {FUROS.map((p, i) => <Furo key={i} pos={p} s={furo(i)} />)}
          {maoVisivel ? (
            <>
              <group position={ponta.toArray() as V3} quaternion={QUAT_LAPARO}>
                <Laparoscopio luz={luz} />
              </group>
              <MaoSegurando matriz={matriz} />
            </>
          ) : null}
        </PipoVidro>
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 15%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <Titulo o={titulo} linhas={[["poucos cortes", 100, false], ["pequenos", 132, true]]} />
      {linha > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: linha }}>
          <line x1={furoTela[0] - 14} y1={furoTela[1] - 14} x2={MON.x + MON.w - 40} y2={MON.y + MON.w - 20} stroke={MENTA} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round" />
          <circle cx={furoTela[0] - 14} cy={furoTela[1] - 14} r={8} fill={MENTA} stroke="#0b3a40" strokeWidth={3} />
        </svg>
      ) : null}
      <Monitor t={f - T16.monitor} />
      <JanelaLupa cues={cues} de={3} ate={B4_CIRURGIA_FRAMES + 30} topo={1000} />
      {legenda ? (
        <>
          <Legenda texto={fala15.text} palavras={fala15.words} />
          <Sequence from={C16} layout="none"><Legenda texto={fala16.text} palavras={fala16.words} /></Sequence>
        </>
      ) : null}
      <Audio src={staticFile("voice/apendicite/pt-v4/surpresa3b.mp3")} />
      <Sequence from={C16} layout="none"><Audio src={staticFile("voice/apendicite/pt-v4/surpresa3c.mp3")} /></Sequence>
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.22} /></Sequence>
      <Sequence from={T15.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.38} /></Sequence>
      {T15.furos.map((fr, i) => <Sequence key={i} from={fr} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.4} /></Sequence>)}
      <Sequence from={T16.entra[0]} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.18} /></Sequence>
      <Sequence from={T16.entra[1]} layout="none"><Audio src={staticFile("sfx/tap.wav")} volume={0.28} /></Sequence>
      <Sequence from={T16.monitor} layout="none"><Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.45} /></Sequence>
    </AbsoluteFill>
  );
};
