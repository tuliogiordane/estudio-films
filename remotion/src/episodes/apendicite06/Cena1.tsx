// Ep. 06 (Apendicite), CENA 1 = gancho (plano 04c, "C1 · A dor", cena 1; decupagem beat "gancho").
// Zeca anda depressa no caminho do parque com o Pipo no colo (braços em bandeja), Pixel trotando atrás.
// PA/PM, nível do olhar com contra-plongée de ~5°, travelling de frente (a câmera recua junto com o Zeca), lente ~35 mm.
// Quadro 0 = capa ("SERÁ APENDICITE?" inteiro no alto).
//   npx remotion still src/index.ts Apendicite-Cena1 out/ep06/cena1-f0.png --frame=0
// TODO(voz): a fala do Zeca ainda não foi gerada. A legenda e a boca usam uma temporização estimada (4,6 s).
//   Quando houver public/voice/apendicite/pt-v4/gancho.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs, type WordTiming } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Parque, PARQUE } from "./Parque";

const FPS = 30;
export const APENDICITE_CENA1_FRAMES = 138;
type V3 = [number, number, number];

/** Andar depressa (não correr): ~2 passos por segundo, ~0,55 m por passo. */
const VEL = 1.1; // m/s
const CICLO = 30; // quadros por ciclo (2 passos)

const TEXTO = "Mãe, o Pipo está reclamando de uma dor estranha na barriga. Será apendicite?";
/** Temporização estimada (sem voz ainda): palavras distribuídas pelo número de letras, com pausa depois da vírgula e do ponto. */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.12;
  const fim = 4.45;
  const peso = ws.map((w) => w.replace(/[^\p{L}]/gu, "").length + 1.5 + (/[,.]$/.test(w) ? 3 : 0));
  const tot = peso.reduce((a, b) => a + b, 0);
  let t = ini;
  return {
    text: TEXTO,
    words: ws.map((w, i) => {
      const d = ((fim - ini) * peso[i]) / tot;
      const pausa = /[,.]$/.test(w) ? 0.22 : 0.02;
      const out = { t, d: d - pausa, text: w.replace(/[,.?]/g, "") };
      t += d;
      return out;
    }),
  };
})();

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 120;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

/** Passada do Zeca (fase 0..1 do ciclo). Coxa para a frente = rotação x negativa; joelho dobra com x positivo. */
const passada = (fase: number): Pose => {
  const s = Math.sin(fase * 2 * Math.PI);
  const c = Math.cos(fase * 2 * Math.PI);
  // a perna que vai para trás dobra o joelho ao sair do chão (balanço); a da frente quase estica ao pousar
  const joelho = (x: number) => 6 + 26 * Math.max(0, x);
  return {
    "thigh.L": [-20 * s, 0, 0],
    "thigh.R": [20 * s, 0, 0],
    "shin.L": [joelho(-c), 0, 0],
    "shin.R": [joelho(c), 0, 0],
    "foot.L": [8 * s, 0, 0],
    "foot.R": [-8 * s, 0, 0],
    // tronco: leve balanço lateral e torção contra o passo; inclinado 3° para trás (peso do Pipo na frente)
    spine: [-3, 2 * s, 1.5 * s],
    head: [4, -2 * s, -1.5 * s],
  };
};

/** Pipo sentado nos antebraços do Zeca: coxas para a frente, canelas penduradas. */
const PIPO_SENTADO: Pose = {
  "thigh.L": [-88, 0, 4], "thigh.R": [-88, 0, -4],
  "shin.L": [80, 0, 0], "shin.R": [74, 0, 0],
  "foot.L": [-10, 0, 0], "foot.R": [-10, 0, 0],
  spine: [-6, 0, 0], // recosta no peito do Zeca
  head: [6, 0, -6],
};

/** Onde o Pipo fica (espaço do Zeca: x = esquerda do Zeca, y = cima, z = frente) e para onde ele está virado. */
export const PIPO_NO_COLO = { pos: [-0.3, 0.69, 0.13] as V3, rotY: 0.6 };
/** Mãos do Zeca em bandeja (espaço do Zeca): a direita sob o assento do Pipo, a esquerda sob as coxas. */
export const MAOS_BANDEJA = { R: [-0.26, 1.14, 0.3] as V3, L: [-0.08, 1.19, 0.3] as V3 };

/** Fala com a boca triste: o `frown` da base cede parte do lugar quando a boca abre (senão o lábio de baixo deforma),
 * mas nunca some — entre as palavras o canto da boca volta para baixo. Local a esta cena. */
const falandoTriste = (base: Morphs, f: number, cues: Parameters<typeof falando>[2]): Morphs => {
  const m = falando({ ...base, frown: 0 }, f, cues);
  const abertura = Math.min(1, ["open", "openSmall", "openWide", "oh", "oo", "ee", "small", "mbp"].reduce((a, k) => a + (m[k] ?? 0), 0));
  return { ...m, frown: (base.frown ?? 0) * (1 - 0.3 * abertura) };
};

/** A boca do zeca_v3 tem o sorriso feliz ASSADO na forma base (blender/zeca_feliz.py: smile 1.75, open 0.62, openWide 0.2),
 * então `frown` (≈ -smile) sozinho não chega à boca triste da ficha. Aqui, só nesta cena, desfazemos o assado com pesos
 * negativos na malha da boca (o Cast3D limita a 0..1, por isso entra pelo `onPosed`, depois dele). Sem mexer no GLB.
 * `abertura` (0..1) = quanto a fala está abrindo a boca: a boca só fecha entre as palavras; na fala abre como antes. */
const bocaTriste = (abertura: number, tristeza: number) => (root: THREE.Object3D) => {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const dict = mesh.morphTargetDictionary;
    const inf = mesh.morphTargetInfluences;
    if (!mesh.isMesh || !dict || !inf || !("mbp" in dict)) return;
    const fecha = 1 - abertura;
    inf[dict.open] -= 0.62 * fecha;
    inf[dict.openWide] -= 0.2 * fecha;
    inf[dict.smile] -= 1.75 * tristeza; // tira o sorriso da base; o `frown` das morphs (0..1) abaixa os cantos por cima
    inf[dict.frown] += 0.35 * tristeza * (0.5 + 0.5 * fecha); // um pouco além do limite 1 do frown (metade dele na fala)
  });
};

const Pixel: React.FC<{ f: number }> = ({ f }) => {
  // trote: mais rápido que o passo do Zeca (patas curtas), diagonal: dianteira E com traseira D
  const fase = (f / 16) * 2 * Math.PI;
  const s = Math.sin(fase);
  const pose: Pose = {
    "foreleg.L": [28 * s, 0, 0], "hindleg.R": [28 * s, 0, 0],
    "foreleg.R": [-28 * s, 0, 0], "hindleg.L": [-28 * s, 0, 0],
    tail1: [0, 18 * Math.sin(fase * 0.5), 0],
    head: [-4, 0, 0],
  };
  const quica = 0.03 * Math.abs(Math.sin(fase));
  return (
    <group position={[0.75, quica, -3.2]}>
      <Cast3D id="pixel_v2" scale={0.9} rotY={-0.08} pose={pose} morphs={{ smile: 0.4, browUp: 0.5, open: 0.35, blink: autoBlink(f, FPS, 11) }} />
    </group>
  );
};

export const ApendiciteCena1: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; semPipo?: boolean }> = ({ debugCam, semPipo }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / FPS;
  // fase deslocada para o quadro 0 já estar no meio do passo (movimento visível na capa)
  const fase = ((f + 7) % CICLO) / CICLO;
  const quique = 0.022 * Math.abs(Math.cos(fase * 2 * Math.PI)); // sobe no meio de cada passo
  const avanco = VEL * t;

  const BOCA = visemesFromWords(FALA_ESTIMADA.words, FPS);
  // Rosto "triste/preocupado" das fichas de expressão do Zeca (2026-12-09): ponta de dentro da sobrancelha levantada (browSad),
  // canto da boca para baixo (frown) e pálpebra um pouco caída (squint leve). Sem lágrima e sem testa franzida: preocupação de irmão, não choro.
  // browDown baixa a sobrancelha inteira para a inclinação do browSad não sumir sob a aba do boné.
  const zecaBase: Morphs = { browSad: 1, browDown: 0.6, frown: 0.8, squint: 0.32, lookDown: 0.15, blink: autoBlink(f, FPS, 13) };
  // capa: olhar de canto para o Pipo (no colo, à esquerda da tela) = preocupação com o irmão
  const zeca = f === 0 ? { ...zecaBase, frown: 1, lookLeft: 0.55, lookDown: 0.25 } : falandoTriste(zecaBase, f, BOCA);
  const aberturaZeca = Math.min(1, ["open", "openSmall", "openWide", "oh", "oo", "ee"].reduce((a, k) => a + (zeca[k] ?? 0), 0) / 0.75);
  const pipo: Morphs = { browSad: 0.75, small: 0.55, frown: 0.25, lookUp: 0.15, blink: autoBlink(f, FPS, 31) };

  // câmera: a 2,25 m na frente, 1,2 m de altura, olhando 5° para cima; um balanço mínimo de gimbal
  const sway = 0.02 * Math.sin((f / 90) * 2 * Math.PI);
  const camPos: V3 = [-0.05 + sway, 1.2, 2.25];
  const camAlvo: V3 = [-0.12, 1.2 + 2.25 * Math.tan((5 * Math.PI) / 180), 0];

  return (
    <AbsoluteFill style={{ background: PARQUE.ceu }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[PARQUE.ceu]} />
        <fog attach="fog" args={[PARQUE.ceu, 9, 34]} />
        {debugCam ? <Cam {...debugCam} /> : <Cam position={camPos} target={camAlvo} fov={46} />}
        <hemisphereLight args={["#e9fffb", "#2d6b5a", 0.95]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[2.5, 7, 4]} intensity={1.7} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={30} shadow-bias={-0.0004} />
        <pointLight position={[0.4, 2.6, 2.2]} intensity={1.2} distance={6} color="#fffdf2" />
        <Parque avanco={avanco} />
        <group position={[0, quique, 0]}>
          <Cast3D
            id="zeca_v3"
            scale={1}
            rotY={0}
            hide={SKATE}
            morphs={zeca}
            onPosed={bocaTriste(aberturaZeca, 1)}
            pose={passada(fase)}
            ik={{ "hand.R": { target: MAOS_BANDEJA.R, pole: [-0.35, 0.9, -0.35] }, "hand.L": { target: MAOS_BANDEJA.L, pole: [0.4, 0.9, -0.3] } }}
          />
          <group position={PIPO_NO_COLO.pos} visible={!semPipo}>
            <Cast3D
              id="pipo_v3"
              scale={1}
              rotY={PIPO_NO_COLO.rotY}
              hide={["balloon"]}
              morphs={pipo}
              pose={PIPO_SENTADO}
              ik={{ "hand.R": { target: [-0.03, 0.62, 0.11], pole: [-0.4, 0.5, -0.1] }, "hand.L": { target: [0.035, 0.575, 0.105], pole: [0.4, 0.5, -0.1] } }}
            />
          </group>
        </group>
        <Pixel f={f} />
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.78) 0%, rgba(3,40,44,.55) 17%, rgba(3,40,44,0) 30%, rgba(3,40,44,0) 72%, rgba(3,40,44,.55) 100%)" />
      <div style={{ position: "absolute", top: 140, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        <div style={{ fontSize: 104 }}>será</div>
        <div style={{ fontSize: 132, color: "#ffd84a", letterSpacing: -3 }}>apendicite?</div>
      </div>
      {f > 0 ? <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} /> : null}
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.05} /></Sequence>
      {Array.from({ length: 10 }, (_, i) => {
        // um "tap" bem baixo a cada pouso de pé (meio ciclo)
        const q = Math.round(i * (CICLO / 2) + (CICLO / 4 - 7 + CICLO)) % 1000;
        return q < APENDICITE_CENA1_FRAMES ? <Sequence key={i} from={q} layout="none"><Audio src={staticFile("sfx/tap.wav")} volume={0.05} /></Sequence> : null;
      })}
    </AbsoluteFill>
  );
};
