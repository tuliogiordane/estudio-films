// Ep. 05, trecho "calmante": a Vó Nena tranquila na mesa; monitor com batimento regular; câmera chega um pouco ao rosto.
// Sem seringa, sem nome de remédio e sem números no monitor.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cenario3D } from "../../brand/CenarioTeste";
import fala from "../../../public/voice/catarata-guia/pt-eleven/calmante.words.json";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Etapa, Legenda } from "./Legendas";
import { NenaPaciente } from "./Paciente";
import { TEXTO, type Lingua } from "./text";

export const CALMANTE05_FRAMES = 97; // duração da decupagem
type V = [number, number, number];
const BATIDA = 30; // um batimento por segundo
const PRIMEIRA = 12; // quadro do primeiro bipe

/** O monitor e o aparelho da sala saem (traços parados pareceriam coração parado; o fole tapa o rosto). */
const FORA = ["Ceiling", "CeilPanel", "AnScreen", "AnTrace", "AnBellows", "AnHose"];

const onda = (u: number) => {
  const p = (c: number, l: number, a: number) => a * Math.exp(-(((u - c) / l) ** 2));
  return p(0.2, 0.035, 0.14) - p(0.335, 0.012, 0.16) + p(0.36, 0.014, 1) - p(0.388, 0.013, 0.27) + p(0.6, 0.055, 0.27);
};

/** Monitor com o traçado varrendo a tela; o pico passa na ponta da varredura junto com o bipe. */
const Monitor: React.FC<{ f: number; position: V; olhaPara: V }> = ({ f, position, olhaPara }) => {
  const { tela, textura } = useMemo(() => {
    const tela = document.createElement("canvas");
    tela.width = 640;
    tela.height = 420;
    const textura = new THREE.CanvasTexture(tela);
    textura.colorSpace = THREE.SRGBColorSpace;
    return { tela, textura };
  }, []);
  const g = tela.getContext("2d")!;
  g.fillStyle = "#04202b";
  g.fillRect(0, 0, 640, 420);
  g.strokeStyle = "rgba(120,200,210,0.13)";
  g.lineWidth = 2;
  for (let x = 0; x <= 640; x += 40) g.strokeRect(x, 0, 0.5, 420);
  for (let y = 0; y <= 420; y += 40) g.strokeRect(0, y, 640, 0.5);
  const PX = 5; // pixels por quadro
  const ponta = ((f * PX + 150) % 640 + 640) % 640;
  const traco = (base: number, alt: number, cor: string, forma: (u: number) => number) => {
    g.strokeStyle = cor;
    g.lineWidth = 7;
    g.lineJoin = "round";
    let antes = false;
    g.beginPath();
    for (let x = 0; x <= 640; x += 2) {
      const atras = (ponta - x + 640) % 640; // pixels desde que este ponto foi desenhado
      if (atras > 600) {
        antes = false;
        continue;
      }
      const quando = f - atras / PX;
      const u = (((quando - PRIMEIRA) / BATIDA + 0.36) % 1 + 1) % 1;
      const y = base - alt * forma(u);
      if (antes) g.lineTo(x, y);
      else g.moveTo(x, y);
      antes = true;
    }
    g.stroke();
    g.fillStyle = cor;
    g.beginPath();
    const u = (((f - PRIMEIRA) / BATIDA + 0.36) % 1 + 1) % 1;
    g.arc(ponta, base - alt * forma(u), 9, 0, Math.PI * 2);
    g.fill();
  };
  traco(190, 130, "#6cf29b", onda);
  traco(340, 62, "#63d4ee", (u) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.42) / 0.5)))) ** 1.6 + 0.3 * Math.exp(-(((u - 0.82) / 0.05) ** 2)));
  textura.needsUpdate = true;
  const giro = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...position);
    o.lookAt(...olhaPara);
    return o.quaternion.clone();
  }, [position.join(), olhaPara.join()]);
  return (
    <group>
      <group position={position} quaternion={giro} scale={0.82}>
        <mesh castShadow>
          <boxGeometry args={[0.86, 0.6, 0.07]} />
          <meshStandardMaterial color="#10181c" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.037]}>
          <planeGeometry args={[0.78, 0.512]} />
          <meshBasicMaterial map={textura} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[position[0] + 0.03, (position[1] - 0.3) / 2, position[2] - 0.05]}>
        <cylinderGeometry args={[0.028, 0.028, position[1] - 0.3, 20]} />
        <meshStandardMaterial color="#b9c4c8" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Cam: React.FC<{ position: V; target: V; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    camera.setViewOffset(width, height, 0, SOBE, width, height);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const CAM_DE: V = [-0.35, 3.75, 0.5];
const ALVO_DE: V = [1.78, 1.95, -0.1];
const ALVO_ATE: V = [1.74, 1.93, -0.09];
const MONITOR: V = [2.5, 1.78, -0.3];
/** Sobe o assunto na tela (px) sem mexer no ponto de vista: rosto acima da legenda. */
const SOBE = 290;

export const Calmante05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = tween(f, 0, CALMANTE05_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  // um piscar lento e um sorriso que relaxa
  const pisca = tween(f, 40, 46, 0, 1) * (1 - tween(f, 50, 58, 0, 1));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam position={mix(CAM_DE, ALVO_ATE, 0.09 * t)} target={mix(ALVO_DE, ALVO_ATE, t)} fov={33} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <Cenario3D id="cenario_centro_v1" hide={FORA} />
        <NenaPaciente morphs={{ smile: 0.3 + 0.2 * t, blink: Math.max(0.18 + 0.1 * t, pisca) }} />
        <Monitor f={f} position={MONITOR} olhaPara={CAM_DE} />
      </ThreeCanvas>
      <Etapa texto={TEXTO[lingua].etapa2} entra={-20} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/calmante.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={PRIMEIRA + i * BATIDA} layout="none">
          <Audio src={staticFile("sfx/beep.wav")} volume={0.18} />
        </Sequence>
      ))}
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Calmante 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
