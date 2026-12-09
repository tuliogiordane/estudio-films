// Ep. 06 (Apendicite), CENA 2 = "acolhe" (plano 04c, "C1 · A dor", cena 2; decupagem beat "acolhe").
// A Lupa (mãe, de jaleco) acabou de abrir a porta do consultório; o Zeca chega ofegante com o Pipo no colo.
// PM two-shot, nível do olhar, estático e depois dolly in de 4% quando a Lupa fala. Lente ~35 mm.
// "Filho": a Lupa pousa a mão direita no ombro esquerdo do Zeca (quadros ~60 a 84). Para isso a lupa dela fica fora
// (hide "mag", como o `lupaSolta` do Stent): o rig só prende a lupa na mão direita, e com ela a mão não pousa no ombro.
// Escala: a Lupa entra a 1,3 (no GLB ela é menor que o Zeca); usar a mesma relação nas próximas cenas com os dois.
//   npx remotion still src/index.ts Apendicite-Cena2 out/ep06/cena2-f0.png --frame=0
// TODO(voz): a fala da Lupa ainda não foi gerada. A legenda e a boca usam uma temporização estimada (3,2 s).
//   Quando houver public/voice/apendicite/pt-v4/acolhe.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
// TODO(montagem): o whip pan vem do fim da cena 1. Aqui só a chegada: a câmera entra girando rápido da esquerda e assenta
//   no quadro 6 (sem desfoque). Se a montagem pedir, somar um desfoque de movimento nos quadros 0 a 4.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs, type WordTiming } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { MAOS_BANDEJA, PIPO_NO_COLO } from "./Cena1";
import { Entrada } from "./Entrada";
import { aberturaDaBoca, bocaTriste, ZECA_PREOCUPADO } from "./rostoZeca";

const FPS = 30;
export const APENDICITE_CENA2_FRAMES = 96;
type V3 = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const TEXTO = "Fez bem em trazer seu irmão logo, filho.";
/** Temporização estimada (sem voz ainda): mesma regra da cena 1 (peso pelas letras, pausa depois da vírgula). */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.25;
  const fim = 3.0;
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
/** Quadro em que ela diz "filho" (para o olhar/cabeça acompanharem). */
const F_FILHO = Math.round(FALA_ESTIMADA.words[FALA_ESTIMADA.words.length - 1].t * FPS);

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 120;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

/** A Lupa é adulta: um pouco maior que o Zeca (no GLB ela mede 1,83 e o Zeca 1,95). */
export const LUPA_ESCALA = 1.3;
/** Lupa na soleira, virada para o Zeca. */
const LUPA = { pos: [0.95, 0, 0.0] as V3, rotY: -0.65 };
/** Zeca no corredor, virado para a mãe (o Pipo fica no braço direito dele, do lado da câmera). */
const ZECA = { pos: [0.28, 0, 0.37] as V3, rotY: 0.55 };

/** Pipo sentado nos antebraços do Zeca (igual à cena 1). */
const PIPO_SENTADO: Pose = {
  "thigh.L": [-88, 0, 4], "thigh.R": [-88, 0, -4],
  "shin.L": [80, 0, 0], "shin.R": [74, 0, 0],
  "foot.L": [-10, 0, 0], "foot.R": [-10, 0, 0],
  spine: [-6, 0, 0],
  head: [6, 0, -6],
};

/** Ponto do mundo → espaço do modelo de um personagem (pos, rotY, escala), para alvos de IK. */
const paraModelo = (w: V3, pos: V3, rotY: number, s: number): V3 => {
  const dx = w[0] - pos[0], dy = w[1] - pos[1], dz = w[2] - pos[2];
  const c = Math.cos(-rotY), sn = Math.sin(-rotY);
  return [(dx * c + dz * sn) / s, dy / s, (-dx * sn + dz * c) / s];
};

export const ApendiciteCena2: React.FC<{ debugCam?: { position: V3; target: V3; fov: number } }> = ({ debugCam }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // --- porta: termina de abrir para dentro (atrás da Lupa); "tap" no quadro 14 quando para
  const angulo = 36 + 44 * tween(f, 0, 14, 0, 1, Easing.out(Easing.cubic));

  // --- Zeca: ofegante (respiração curta e rápida que vai acalmando) e, depois do "filho", um suspiro de alívio
  const calma = suave(f, 20, 80);
  const alivio = suave(f, F_FILHO - 4, F_FILHO + 14);
  const freq = 2.6 - 1.0 * calma; // respirações por segundo
  const fol = Math.sin((f / FPS) * freq * 2 * Math.PI) * (1 - 0.6 * calma);
  const suspiro = Math.sin(alivio * Math.PI); // sobe e desce uma vez
  const zecaPose: Pose = {
    spine: [-3 + 1.8 * fol - 2.5 * suspiro, 0, 0],
    neck: [0, 0, 0],
    head: [-4 - 1.2 * fol + 2 * alivio, 16, 3], // virado para a mãe e olhando para cima (ela é mais alta)
    "thigh.L": [0, 0, 3], "thigh.R": [-4, 0, -3],
    "shin.R": [6, 0, 0],
  };
  const zecaMorphs: Morphs = {
    ...ZECA_PREOCUPADO,
    browSad: 1 - 0.35 * alivio,
    browDown: 0.6 - 0.25 * alivio,
    squint: 0.32 - 0.12 * alivio,
    frown: 0.8 - 0.35 * alivio,
    lookDown: 0.15,
    lookRight: 0.12,
    blink: autoBlink(f, FPS, 40), // piscadas nos quadros 59 a 64 (fora dos quadros de conferência 0/45/90)
  };
  // boca entreaberta de quem chegou correndo: abre junto com a respiração e fecha no alívio
  const aberturaZeca = Math.max(0, 0.35 + 0.25 * fol) * (1 - 0.7 * alivio);
  const zeca = { ...zecaMorphs, openSmall: 0.75 * aberturaZeca };

  // --- Pipo: desconforto leve, mãos na barriga (como na cena 1), olha a mãe
  const pipo: Morphs = { browSad: 0.75, small: 0.55, frown: 0.25, lookUp: 0.25, lookRight: 0.35, blink: autoBlink(f, FPS, 31) };

  // --- Lupa: calorosa e aliviada; cabeça inclinada para o Zeca, olhar para baixo nele; fala com a boca sorrindo
  const BOCA = visemesFromWords(FALA_ESTIMADA.words, FPS);
  const lupaBase: Morphs = { smile: 0.6 + 0.2 * alivio, browUp: 0.25, browSad: 0.25, lookDown: 0.35, lookLeft: 0.25, blink: autoBlink(f, FPS, 23) };
  const lupa = falando(lupaBase, f, BOCA);
  const entra = suave(f, 0, 16); // termina o passo para a soleira
  const lupaPos: V3 = mix([1.02, 0, -0.3], LUPA.pos, entra);
  const toca = suave(f, F_FILHO - 22, F_FILHO + 2);
  const lupaPose: Pose = {
    spine: [3 + 2 * suave(f, 30, 70), -6, 0], // inclina o tronco para o filho
    neck: [0, 0, 0], // pescoço reto: girar o pescoço faz o cachecol furar o queixo
    head: [-2, -12, 9 * suave(f, F_FILHO - 10, F_FILHO + 6) + 4], // inclina a cabeça no "filho"
    "hand.R": [0, -70 * toca, 0],
  };
  // mão direita: sai do lado do corpo e pousa no ombro esquerdo do Zeca no "filho".
  // O alvo é o PULSO: a palma se estende ~0,12 além dele, até o alto do ombro (junta do ombro do Zeca em 0,43 / 1,53 / 0,25).
  const pulsoNoOmbro: V3 = [0.55, 1.535, 0.21];
  const maoSolta: V3 = [0.76, 1.02, 0.02];
  // cotovelo para fora e para a frente (lado da câmera), na altura do peito: o antebraço deita e a mão pousa de cima
  const COTOVELO: V3 = [0.9, 1.3, 0.5];
  const lupaIk = {
    "hand.R": { target: paraModelo(mix(maoSolta, pulsoNoOmbro, toca), lupaPos, LUPA.rotY, LUPA_ESCALA), pole: paraModelo(COTOVELO, lupaPos, LUPA.rotY, LUPA_ESCALA) },
  };

  // --- câmera: chegada do whip pan (gira da esquerda e assenta no quadro 6), estática, e dolly in de 4% a partir da fala
  const CAM_POS: V3 = [0.46, 1.72, 4.3];
  const CAM_ALVO: V3 = [0.5, 1.5, 0.2];
  const chicote = 1 - tween(f, 0, 6, 0, 1, Easing.out(Easing.cubic));
  const alvo: V3 = [CAM_ALVO[0] - 0.22 * chicote, CAM_ALVO[1], CAM_ALVO[2]];
  const dolly = suave(f, 8, APENDICITE_CENA2_FRAMES);
  const camPos = mix(CAM_POS, CAM_ALVO, 0.04 * dolly);

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <Cam {...debugCam} /> : <Cam position={camPos} target={alvo} fov={36} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[-2.5, 6, 5]} intensity={1.45} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={30} shadow-bias={-0.0004} />
        {/* luz quente saindo do consultório: contorna a Lupa ("a mãe chegou") */}
        <pointLight position={[0.8, 2.4, -1.4]} intensity={3.2} distance={5} color="#ffe9c4" />
        <pointLight position={[-0.2, 2.4, 3.2]} intensity={0.9} distance={7} color="#fffdf2" />
        <Entrada angulo={angulo} />
        <group position={lupaPos}>
          <Cast3D id="lupa_v3" scale={LUPA_ESCALA} rotY={LUPA.rotY} hide={["mag"]} morphs={lupa} pose={lupaPose} ik={lupaIk} />
        </group>
        <group position={ZECA.pos} rotation={[0, ZECA.rotY, 0]}>
          <Cast3D
            id="zeca_v3"
            scale={1}
            rotY={0}
            hide={SKATE}
            morphs={zeca}
            onPosed={bocaTriste(aberturaDaBoca(zeca), 1 - 0.3 * alivio)}
            pose={zecaPose}
            ik={{ "hand.R": { target: MAOS_BANDEJA.R, pole: [-0.35, 0.9, -0.35] }, "hand.L": { target: MAOS_BANDEJA.L, pole: [0.4, 0.9, -0.3] } }}
          />
          <group position={PIPO_NO_COLO.pos}>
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
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.35) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} />
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>
      <Sequence from={14} layout="none"><Audio src={staticFile("sfx/tap.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
