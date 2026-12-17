// Ep. 06 (Apendicite), BLOCO 5: CENA 20 = "fecho" (plano 04c, cena 20) + cartão final da marca.
// Fala da Lupa: "Este vídeo não substitui consulta médica. Sutura em Pixel."
// Corte seco. PM, nível do olhar, dolly out leve. A Lupa (de jaleco) acena com a lupa (o braço balança do ombro e do
// cotovelo; a lupa não gira); ao fundo, pequenos, o Zeca com o Pipo no colo (mesma pose do gancho = bookend), os dois
// sorrindo e o Pipo acenando. O aviso "Este vídeo não substitui consulta médica." fica no alto, em caixa escura com borda
// menta, grande e legível, do quadro 8 até o fim (atravessa o cartão).
// No "Sutura" entra o cartão da marca (padrão do Ep. 05: fundo petróleo radial, "SUTURA EM PIXEL" letra a letra no ritmo da
// voz, sublinhado ondulado menta, linha de transparência sobre IA) e o fim escurece devagar (~1 s). Sem @ no cartão.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/apendicite/en-v4/fecho.words.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { MAOS_BANDEJA, PIPO_NO_COLO } from "./Cena1";
import { LUPA_ESCALA } from "./Cena2";
import { bocaTriste } from "./rostoZeca";

const FPS = 30;
type V3 = [number, number, number];
export const B5_CENA20_FRAMES = Math.ceil((fala.duration + 1.0) * FPS);
const q = (i: number) => Math.round(fala.words[i].t * FPS);
const fimDe = (i: number) => (fala.words[i].t + fala.words[i].d) * FPS;
export const T20 = { aviso: 8, sutura: q(8), fimFala: Math.round(fimDe(10)) };

const MENTA = "#5fe3b5";
const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 60;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const doPersonagem = (p: V3, pos: V3, rotY: number): V3 => {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  return [pos[0] + p[0] * c + p[2] * s, pos[1] + p[1], pos[2] - p[0] * s + p[2] * c];
};

/** Pipo sentado nos antebraços do Zeca (igual às cenas 1 e 2). */
const PIPO_SENTADO: Pose = {
  "thigh.L": [-88, 0, 4], "thigh.R": [-88, 0, -4],
  "shin.L": [80, 0, 0], "shin.R": [74, 0, 0],
  "foot.L": [-10, 0, 0], "foot.R": [-10, 0, 0],
  spine: [-6, 0, 0],
  head: [6, 0, -6],
};

export type AjusteC20 = {
  lupaPos: V3; lupaRotY: number; vidro: V3; normal: V3; polo: V3; rolo: number; torcao: number; aceno: number;
  zecaPos: V3; zecaRotY: number; pipoMao: V3; pipoPolo: V3;
  cam0: { position: V3; target: V3; fov: number }; cam1: V3;
};
export const AJ20: AjusteC20 = {
  lupaPos: [0.72, 0, 0.6],
  lupaRotY: -0.18,
  // lupa erguida ao lado da cabeça, do lado direito dela (espaço do personagem, metros do mundo); acena de lado a lado
  vidro: [-0.58, 2.02, 0.42],
  normal: [-0.15, 0.1, 1],
  polo: [-0.6, -0.6, -0.6],
  rolo: 1.2,
  torcao: 0,
  aceno: 0.1,
  zecaPos: [-0.6, 0, -2.0],
  zecaRotY: 0.32,
  // mão DIREITA do Pipo (espaço do modelo do Pipo), a do lado de fora (longe do Zeca), erguida para acenar
  pipoMao: [-0.33, 0.95, 0.2],
  pipoPolo: [-0.45, 0.6, -0.2],
  cam0: { position: [0.3, 2.0, 6.2], target: [0.3, 1.85, 0], fov: 34 },
  cam1: [0.3, 2.02, 6.55],
};

/** Cartão da marca (padrão do Ep. 05): "SUTURA EM PIXEL" no ritmo da voz, sublinhado ondulado e linha sobre IA. */
const CartaoMarca: React.FC<{ f: number }> = ({ f }) => {
  // cada letra entra dentro do tempo da palavra falada ("Sutura" · "em" · "Pixel")
  const palavras = [{ txt: "SUTURE", i: 8 }, { txt: "IN", i: 9 }, { txt: "PIXELS", i: 10 }];
  const letra = (w: { txt: string; i: number }, k: number) => {
    const t0 = fala.words[w.i].t * FPS;
    const d = Math.max(4, fala.words[w.i].d * FPS - 2);
    return t0 + (d * k) / w.txt.length;
  };
  const Palavra: React.FC<{ w: { txt: string; i: number } }> = ({ w }) => (
    <span>
      {w.txt.split("").map((c, k) => {
        const t = f - letra(w, k);
        const o = t < 0 ? 0 : Math.min(1, t / 2);
        const s = t < 0 ? 0.6 : interpolate(t, [0, 5], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
        return <span key={k} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - s) * 26}px) scale(${s})` }}>{c}</span>;
      })}
    </span>
  );
  // o sublinhado e a linha sobre IA entram já no "Pixel", para ficarem ~1 s inteiros antes do escurecimento
  const onda = lerp(f, q(10) - 2, q(10) + 12, 0, 1, Easing.inOut(Easing.sin));
  const ia = lerp(f, q(10) + 4, q(10) + 14, 0, 1);
  const caminho = `M0 20 ${Array.from({ length: 6 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 40 : 0} ${i * 100 + 100} 20`).join(" ")}`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1.06, color: "#fff", letterSpacing: -2, textShadow: "0 8px 26px rgba(0,0,0,.6)" }}>
        <div><Palavra w={palavras[0]} /></div>
        <div><Palavra w={palavras[1]} /> <span style={{ color: MENTA }}><Palavra w={palavras[2]} /></span></div>
      </div>
      <svg width={600} height={44} style={{ position: "absolute", left: 240, top: 958 }}>
        <path d={caminho} fill="none" stroke={MENTA} strokeWidth={11} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - onda)} opacity={onda > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 1060, left: 70, right: 70, textAlign: "center", opacity: ia, fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6" }}>
        Video made with AI tools,<br />with human writing, direction and review.
      </div>
    </AbsoluteFill>
  );
};

export const B5Fecho: React.FC<{ legenda?: boolean; aj?: Partial<AjusteC20>; log?: boolean }> = ({ legenda = true, aj: ajIn, log }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ20, ...ajIn };

  // --- Lupa: calma, sorriso; acena com a lupa (balanço lateral do antebraço) enquanto fala
  const cues = visemesFromWords(fala.words, FPS);
  const base: Morphs = { smile: 0.6, browUp: 0.25, squint: 0.1, blink: autoBlink(f, FPS, 23) };
  const lupa = falando(base, f, cues);
  const ergue = lerp(f, 0, 14, 0.55, 1, Easing.out(Easing.cubic));
  const balanco = Math.sin((f / FPS) * 1.6 * 2 * Math.PI) * aj.aceno * lerp(f, 6, 16, 0, 1);
  const vidroP: V3 = [aj.vidro[0] + balanco, aj.vidro[1] - 0.45 * (1 - ergue), aj.vidro[2]];
  const vidroMundo = new THREE.Vector3(...doPersonagem(vidroP, aj.lupaPos, aj.lupaRotY));
  const nMundo = new THREE.Vector3(...doPersonagem(aj.normal, [0, 0, 0], aj.lupaRotY));
  const resp = Math.sin((f / FPS) * 0.45 * 2 * Math.PI);
  const lupaPose: Pose = { spine: [0.6 * resp, -3, 0], neck: [0, 0, 0], head: [-2, -4, 4 + 2 * Math.sin((f / FPS) * 0.8 * 2 * Math.PI)] };
  const posar = (root: THREE.Object3D) => {
    const r = segurarLupa(root, vidroMundo, nMundo, aj.polo as [number, number, number], [0, 0, 0], { torcao: aj.torcao, rolo: aj.rolo });
    if (log) {
      const h = root.getObjectByName("head");
      console.log(`[c20] vidro ${r.c.toArray().map((v) => v.toFixed(2))} cabeça ${h ? h.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)) : "?"}`);
    }
  };

  // --- Zeca e Pipo ao fundo, felizes (bookend do gancho); o Pipo acena
  const zeca: Morphs = { browUp: 0.45, squint: 0.15, blink: autoBlink(f, FPS, 40) };
  const pipo: Morphs = { smile: 0.8, browUp: 0.4, squint: 0.15, blink: autoBlink(f, FPS, 31) };
  const acenoPipo = Math.sin((f / FPS) * 2.0 * 2 * Math.PI) * 0.06 * lerp(f, 4, 14, 0, 1);
  const pipoMao: V3 = [aj.pipoMao[0] + acenoPipo, aj.pipoMao[1], aj.pipoMao[2]];

  // --- câmera: dolly out leve
  const k = lerp(f, 0, T20.sutura, 0, 1, Easing.inOut(Easing.sin));
  const camPos = mix(aj.cam0.position, aj.cam1, k);

  // --- cartão da marca e escurecimento final
  const cartao = lerp(f, T20.sutura - 3, T20.sutura + 4, 0, 1);
  const escuro = lerp(f, T20.fimFala + 6, B5_CENA20_FRAMES - 1, 0, 1, Easing.inOut(Easing.sin));
  const aviso = lerp(f, T20.aviso, T20.aviso + 10, 0, 1);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      {cartao < 1 ? (
        <AbsoluteFill>
          <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true }}>
            <Cam position={camPos} target={aj.cam0.target} fov={aj.cam0.fov} />
            <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
            <ambientLight intensity={0.35} />
            <color attach="background" args={["#0d5358"]} />
            <fog attach="fog" args={["#0d5358", 8, 20]} />
            <directionalLight position={[2.5, 6, 6]} intensity={1.45} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={30} shadow-bias={-0.0004} />
            {/* chão liso petróleo (some no fundo pela névoa): os pés do Zeca não flutuam */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow><planeGeometry args={[120, 80]} /><meshStandardMaterial color="#0f5f64" emissive="#0f5f64" emissiveIntensity={0.25} roughness={1} /></mesh>
            <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#5fe3b5" />
            <group position={aj.lupaPos}>
              <Cast3D id="lupa_v3" scale={LUPA_ESCALA} rotY={aj.lupaRotY} morphs={lupa} pose={lupaPose} onPosed={posar} />
            </group>
            <group position={aj.zecaPos} rotation={[0, aj.zecaRotY, 0]}>
              <Cast3D
                id="zeca_v3"
                scale={1}
                rotY={0}
                hide={SKATE}
                morphs={zeca}
                onPosed={bocaTriste(0, 0)}
                pose={{ head: [2, -6, 0] }}
                ik={{ "hand.R": { target: MAOS_BANDEJA.R, pole: [-0.35, 0.9, -0.35] }, "hand.L": { target: MAOS_BANDEJA.L, pole: [0.4, 0.9, -0.3] } }}
              />
              <group position={PIPO_NO_COLO.pos}>
                <Cast3D
                  id="pipo_v3"
                  scale={1}
                  rotY={PIPO_NO_COLO.rotY - 0.2}
                  hide={["balloon"]}
                  morphs={pipo}
                  pose={{ ...PIPO_SENTADO, head: [2, -8, -4] }}
                  ik={{ "hand.R": { target: pipoMao, pole: aj.pipoPolo }, "hand.L": { target: [0.035, 0.575, 0.105], pole: [0.4, 0.5, -0.1] } }}
                />
              </group>
            </group>
          </ThreeCanvas>
          <Sombra css="radial-gradient(ellipse 95% 70% at 50% 45%, rgba(3,40,44,0) 55%, rgba(3,30,34,.55) 100%)" />
          <Sombra css="linear-gradient(180deg, rgba(3,40,44,.55) 0%, rgba(3,40,44,.2) 20%, rgba(3,40,44,0) 32%, rgba(3,40,44,0) 76%, rgba(3,40,44,.45) 100%)" />
        </AbsoluteFill>
      ) : null}
      {cartao > 0 ? <AbsoluteFill style={{ opacity: cartao }}><CartaoMarca f={f} /></AbsoluteFill> : null}
      {/* aviso: no alto, legível, do quadro 8 até o fim */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, textAlign: "center", opacity: aviso, transform: `translateY(${(1 - aviso) * -16}px)` }}>
        <div style={{ display: "inline-block", background: "rgba(4,36,40,.9)", border: `4px solid ${MENTA}`, borderRadius: 30, padding: "20px 40px 24px", fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.22, color: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,.35)" }}>
          This video <span style={{ color: MENTA }}>does not replace</span><br />a medical consultation.
        </div>
      </div>
      {legenda ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <AbsoluteFill style={{ background: "#021417", opacity: escuro }} />
      <Audio src={staticFile("voice/apendicite/en-v4/fecho.mp3")} />
      <Sequence from={T20.aviso} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.25} /></Sequence>
      <Sequence from={T20.sutura - 3} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.15} /></Sequence>
      <Sequence from={q(10) - 2} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
