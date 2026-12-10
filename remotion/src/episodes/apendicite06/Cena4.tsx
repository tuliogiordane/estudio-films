// Ep. 06 (Apendicite), CENA 4 = "surpresa1a" (plano 04c, "C1 · A dor", cena 4; decupagem beat "surpresa1a").
// Fala da Lupa (fora de quadro): "A dor costuma começar perto do umbigo." (~3,2 s).
// Primeiro uso da BARRIGA DE VIDRO (BarrigaVidro.tsx): corte seco para PD ZENITAL (câmera por cima, olhando reto para baixo,
// cabeça do Pipo no topo do quadro). A lupa quadrada da Lupa entra pela direita e pousa sobre o umbigo; o quadrado de vidro se
// espalha do aro da lupa para o corpo (sem mergulho: a câmera não atravessa a lente). O corpo vira vidro menta (só a cabeça fica
// opaca) e aparece o tronco cheio (BodyParts3D, escala de criança): cólon e apêndice em destaque, os outros órgãos discretos. A lupa sai, o ponto menta acende no
// umbigo (brilho fixo). Câmera estática por 1 s, depois pan/tilt leve para centralizar o umbigo.
// Braços ao lado do corpo (a mão no umbigo taparia o ponto). A Lupa fica fora de quadro: de pé ao lado da maca o braço dela não
// alcança a barriga com a lupa deitada; só a lupa entra, com o cabo saindo pela direita (a mão está fora do quadro).
//   npx remotion still src/index.ts Apendicite-Cena4 out/ep06/cena4-f0.png --frame=0
// TODO(voz): a fala da Lupa ainda não foi gerada. A legenda usa uma temporização estimada (3,2 s).
//   Quando houver public/voice/apendicite/pt-v4/surpresa1a.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, type Morphs, type WordTiming } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { BordaVidro, CamZenital, ENCOSTO_PIPO, LigaRecorte, LupaDeitada, MEIO_VIDRO_LUPA, MiniSilhueta, PipoVidro, PontoDor, UMBIGO_MUNDO } from "./BarrigaVidro";
import { UMBIGO_PIPO } from "./Cena3";

const FPS = 30;
export const APENDICITE_CENA4_FRAMES = 96;
type V3 = [number, number, number];

const TEXTO = "A dor costuma começar perto do umbigo.";
/** Temporização estimada (sem voz ainda): mesma regra das cenas 1 a 3. */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.15;
  const fim = 2.95;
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
export const T4 = {
  lupaPousa: 12, // a lupa entra pela direita (0 → 12) e pousa
  vidroEnche: 16, // o vidro aparece dentro do aro (12 → 16)
  vidroEspalha: 38, // e se espalha para o corpo (16 → 38)
  titulo: 14,
  lupaSai: [36, 48] as [number, number],
  ponto: 46,
  camera: [30, 74] as [number, number], // estática 1 s, depois pan/tilt leve
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Câmera: ~1150 px por metro do mundo na altura da barriga (lente normal, fov 40°). Início: umbigo em (485, 1070) px;
 * fim: umbigo no centro do quadro (540, 960). A câmera não muda de lugar (pan/tilt de ~4°). */
export const PX_M = 1900; // PD do tronco: o tronco ocupa a largura, o queixo fica no alto
export const FOV = 40;
export const ALT = (1920 / PX_M / 2) / Math.tan(((FOV / 2) * Math.PI) / 180);
const alvoTela = (x: number, y: number): V3 => [UMBIGO_MUNDO[0] + (540 - x) / PX_M, UMBIGO_MUNDO[1], UMBIGO_MUNDO[2] - (y - 960) / PX_M];
const ALVO_INI = alvoTela(485, 1070);
export const ALVO_FIM = alvoTela(540, 960);
export const CAM_POS: V3 = [ALVO_INI[0], ALVO_INI[1] + ALT, ALVO_INI[2]];

/** Altura do vidro da lupa acima do umbigo (m do mundo): o peito sobe com o encosto, a lupa passa por cima sem encostar. */
const LUPA_ALTURA = 0.085;

export const ApendiciteCena4: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; vistaLado?: boolean }> = ({ debugCam: dc, vistaLado }) => {
  // conferência: vista de lado (do lado esquerdo do Pipo), na altura da barriga
  const debugCam = vistaLado ? { position: [UMBIGO_MUNDO[0] + 1.6, UMBIGO_MUNDO[1] + 0.05, UMBIGO_MUNDO[2]] as V3, target: UMBIGO_MUNDO, fov: 30 } : dc;
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // lupa: entra pela direita desacelerando e desce um pouco ao pousar; sai pela direita subindo
  const entra = lerp(f, 0, T4.lupaPousa, 1, 0, Easing.out(Easing.cubic));
  const sai = lerp(f, T4.lupaSai[0], T4.lupaSai[1], 0, 1, Easing.in(Easing.cubic));
  const lupaX = UMBIGO_MUNDO[0] + 0.8 * entra + 0.95 * sai;
  const lupaY = UMBIGO_MUNDO[1] + LUPA_ALTURA + 0.05 * entra + 0.12 * sai;
  const lupaVisivel = f < T4.lupaSai[1];

  // quadrado de vidro: enche o aro, depois cresce até cobrir o corpo todo
  const meio = f < T4.vidroEnche ? lerp(f, T4.lupaPousa, T4.vidroEnche, 0, MEIO_VIDRO_LUPA) : lerp(f, T4.vidroEnche, T4.vidroEspalha, MEIO_VIDRO_LUPA, 1.7, Easing.bezier(0.5, 0, 0.6, 1));
  const borda = f < T4.vidroEnche ? 0 : lerp(f, T4.vidroEnche, T4.vidroEnche + 14, 0.95, 0);
  const centro: [number, number] = [UMBIGO_MUNDO[0], UMBIGO_MUNDO[2]];

  // ponto: acende com um "pop" curto e fica fixo
  const ponto = f < T4.ponto ? 0 : lerp(f, T4.ponto, T4.ponto + 6, 0.4, 1, Easing.out(Easing.back(2)));

  const alvo: V3 = [0, 1, 2].map((i) => lerp(f, T4.camera[0], T4.camera[1], ALVO_INI[i], ALVO_FIM[i])) as V3;

  // Pipo: rosto calmo e curioso, olhando para a barriga (a lupa)
  const rosto: Morphs = { browSad: 0.8, small: 0.5, frown: 0.5, squint: 0.25, lookDown: 0.6, blink: autoBlink(f, FPS, 23) };

  const titulo = lerp(f, T4.titulo, T4.titulo + 7, 0, 1, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <LigaRecorte />
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <CamZenital {...debugCam} /> : <CamZenital position={CAM_POS} target={alvo} fov={FOV} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
        <ambientLight intensity={0.34} />
        {/* luz principal de cima, um pouco da cabeceira e da direita: a sombra da lupa cai para baixo e para a esquerda */}
        {/* luz principal quase a pino (alvo = origem do mundo), um pouco da direita: a sombra da lupa cai para a esquerda */}
        <directionalLight position={[1.4, 8, -0.9]} intensity={1.35} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-camera-far={20} shadow-bias={-0.0004} />
        {/* luz suave e quente sobre o rosto (que fica no alto do quadro) */}
        <pointLight position={[UMBIGO_MUNDO[0], UMBIGO_MUNDO[1] + 1.2, UMBIGO_MUNDO[2] - 0.9]} intensity={1.4} distance={3} color="#ffe9c4" />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={ENCOSTO_PIPO} />
        <PipoVidro centro={centro} meio={meio} morphs={rosto}>
          <PontoDor pos={[UMBIGO_PIPO[0], UMBIGO_PIPO[1], UMBIGO_PIPO[2] + 0.015]} escala={ponto} />
        </PipoVidro>
        <BordaVidro centro={centro} meio={meio} y={UMBIGO_MUNDO[1] + 0.04} opacidade={borda} />
        {lupaVisivel ? <LupaDeitada centroVidro={[lupaX, lupaY, UMBIGO_MUNDO[2]]} /> : null}
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 15%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <div style={{ position: "absolute", top: 120, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: titulo, transform: `scale(${0.92 + 0.08 * titulo})` }}>
        <div style={{ fontSize: 100 }}>a dor começa</div>
        <div style={{ fontSize: 124, letterSpacing: -2 }}>
          no <span style={{ color: "#ffd84a" }}>umbigo</span>
        </div>
      </div>
      <MiniSilhueta entra={T4.titulo} />
      <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} />
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.3} /></Sequence>
      <Sequence from={T4.lupaPousa} layout="none"><Audio src={staticFile("sfx/shimmer.wav")} volume={0.28} /></Sequence>
      <Sequence from={T4.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.32} /></Sequence>
      <Sequence from={T4.ponto} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
