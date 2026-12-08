// Ep. 05, trecho "anestesia": olho da Vó Nena visto de fora, com blefarostato; a mão enluvada pinga o colírio.
// A paciente está deitada: a gravidade aponta para o olho (−Z). A câmera olha inclinada, do lado do queixo.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Blefarostato, Colirio } from "./Instrumentos";
import fala from "../../../public/voice/catarata-guia/pt-eleven/anestesia.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { TEXTO, type Lingua } from "./text";
import { MaoLuva } from "./MaoLuva";
import { CampoRosto, peleAte } from "./CampoRosto";
import { ESCANCARADO, OlhoExterno } from "./OlhoExterno";

type V = [number, number, number];
const FOV = 18;
const ESCALA_FRASCO = 5;
/** Tamanho do conjunto frasco + mão em relação ao olho. */
const CONJUNTO = 0.74;
/** Bico do frasco, acima da córnea, sem encostar em nada. */
export const BICO: V = [3, 3, 33];
const EIXO = new THREE.Vector3(0.36, 0.34, 0.87).normalize(); // do bico para o fundo do frasco
const LADO = new THREE.Vector3(0.9, 0.35, 0).projectOnPlane(EIXO).normalize(); // para onde sai a mão
const GIRO = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(LADO, EIXO, new THREE.Vector3().crossVectors(LADO, EIXO)));

export type AnestesiaProps = { elev?: number; largura?: number; y?: number; mao?: V; gota?: number; textos?: boolean; alvoX?: number; cresce?: number; olhar?: number };

const Cam: React.FC<{ elev: number; largura: number; y: number; alvoX: number }> = ({ elev, largura, y, alvoX }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const alto = (largura * height) / width;
    const d = alto / 2 / Math.tan((FOV * Math.PI) / 360);
    const e = (elev * Math.PI) / 180;
    const frente = new THREE.Vector3(0, -Math.sin(e), Math.cos(e));
    const cima = new THREE.Vector3(0, Math.cos(e), Math.sin(e));
    const alvo = new THREE.Vector3(alvoX, 0, 13).addScaledVector(cima, ((y - height / 2) / height) * alto);
    camera.fov = FOV;
    camera.near = 1;
    camera.far = 1500;
    camera.up.copy(cima);
    camera.position.copy(alvo).addScaledVector(frente, d);
    camera.lookAt(alvo);
    camera.updateProjectionMatrix();
  }, [camera, elev, largura, y, alvoX, width, height]);
  return null;
};

/** Gota: `p` 0 = presa no bico; 0..1 = caindo até a córnea; acima de 1 = espalhando. */
const Gota: React.FC<{ p: number; cresce: number }> = ({ p, cresce }) => {
  const g = useMemo(() => new THREE.LatheGeometry([[0.001, 3], [0.35, 1.9], [0.95, 0.75], [1.2, -0.2], [0.98, -0.95], [0.5, -1.3], [0.001, -1.4]].map(([r, y]) => new THREE.Vector2(r, y)), 48).rotateX(Math.PI / 2), []);
  if (p < 0) return null;
  const agua = <meshStandardMaterial color="#cdf2ff" emissive="#5fb8d6" emissiveIntensity={0.4} roughness={0.04} transparent opacity={0.82} />;
  if (p >= 1) {
    // a gota molha a córnea: um brilho que se abre e um anel fino
    const k = Math.min(1, p - 1);
    return (
      <group position={[BICO[0] * 0.55, BICO[1] * 0.35, 14.1]}>
        <mesh renderOrder={30}>
          <circleGeometry args={[1.3 + 4.4 * k, 64]} />
          <meshBasicMaterial color="#c8efff" transparent opacity={0.34 * (1 - k * 0.8)} depthWrite={false} />
        </mesh>
        <mesh renderOrder={31}>
          <torusGeometry args={[1.3 + 4.4 * k, 0.42 * (1 - k) + 0.08, 12, 80]} />
          <meshBasicMaterial color="#f2fdff" transparent opacity={0.95 * (1 - k * 0.7)} depthWrite={false} />
        </mesh>
      </group>
    );
  }
  const q = p * p;
  const z = BICO[2] - 1.8 - (BICO[2] - 1.8 - 14.4) * q;
  return (
    <group position={[BICO[0] * (1 - 0.45 * q), BICO[1] * (1 - 0.65 * q), z + (1 - cresce) * 1.3]} scale={cresce}>
      <mesh geometry={g} renderOrder={30}>{agua}</mesh>
      <mesh position={[-0.35, -0.55, 0.85]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

export const CenaAnestesia: React.FC<AnestesiaProps> = ({ elev = 27, largura = 88, y = 1050, alvoX = -8, mao = [0, 0, 0], gota = 0.45, cresce = 1, olhar = 0 }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
      <Cam elev={elev} largura={largura} y={y} alvoX={alvoX} />
      <hemisphereLight args={["#eef6f4", "#7a574c", 1.0]} />
      <directionalLight position={[-6, -26, 30]} intensity={0.45} color="#ffd9c6" />
      <directionalLight position={[-24, 30, 40]} intensity={1.75} color="#fff1e2" />
      <directionalLight position={[34, -4, 22]} intensity={0.55} color="#bfeee0" />
      <directionalLight position={[30, 20, -10]} intensity={0.7} color="#5fe3b5" />
      <OlhoExterno abertura={ESCANCARADO} cilios={false} peleAte={peleAte} olhar={olhar}>
        <group position={[0, 0, 13.4]} scale={[3.1, 3.05, 2]}>
          <Blefarostato />
        </group>
      </OlhoExterno>
      <CampoRosto />
      {/* fundo rosado atrás do globo: nada de fundo aparecendo entre a pálpebra e o olho */}
      <mesh position={[0, 0, 1.5]}>
        <circleGeometry args={[15.5, 64]} />
        <meshStandardMaterial color="#9c554c" roughness={0.8} />
      </mesh>
      <group position={mao}>
        <group position={BICO} quaternion={GIRO} scale={CONJUNTO}>
          <group scale={ESCALA_FRASCO}>
            <Colirio semGota />
          </group>
          <MaoLuva />
        </group>
      </group>
      {/* a gota é do mundo: depois de soltar, não acompanha a mão */}
      <Gota p={gota} cresce={cresce} />
    </ThreeCanvas>
  );
};

const SOMBRA_TELA = "linear-gradient(180deg, rgba(3,28,32,.7) 0%, rgba(3,28,32,.3) 13%, rgba(3,28,32,0) 22%, rgba(3,28,32,0) 70%, rgba(3,28,32,.6) 100%)";

export const Anestesia05Estudo: React.FC<AnestesiaProps> = (props) => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <CenaAnestesia {...props} />
    <AbsoluteFill style={{ background: SOMBRA_TELA }} />
    {props.textos ? (
      <>
        <Etapa texto={TEXTO.pt.etapa2} entra={-20} />
        <Rotulo texto={TEXTO.pt.colirio} entra={-20} ponto={PONTO} topo={232} />
      </>
    ) : null}
  </AbsoluteFill>
);

export const ANESTESIA05_FRAMES = 167; // duração da decupagem
const PONTO: [number, number] = [795, 645]; // tampa do frasco, com a mão parada
const PINGA = 76; // quadro em que a gota toca o olho ("colírio")
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** A mão chega num só gesto de braço (punho e dedos parados), fica firme e depois se afasta pelo mesmo caminho. */
const FORA: V = [30, 19, 15];
const maoEm = (f: number): V => {
  const k = 1 - suave(f, 2, 48) + suave(f, 138, 172);
  const aperto = suave(f, 54, 61) * (1 - suave(f, 64, 76)); // um leve avanço ao apertar
  return [FORA[0] * k - 0.25 * aperto, FORA[1] * k - 0.25 * aperto, FORA[2] * k - 0.6 * aperto];
};
/** Paciente acordada: o olhar passeia de leve enquanto a Lupa diz "você costuma ficar acordado". */
const olharEm = (f: number) => -0.15 * suave(f, 110, 121) + 0.23 * suave(f, 131, 143) - 0.08 * suave(f, 152, 163);

export const Anestesia05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const cai = PINGA - 13;
  const gota = f < 52 ? -1 : f < cai ? 0 : f < PINGA ? (f - cai) / 13 : f < PINGA + 28 ? 1 + (f - PINGA) / 28 : -1;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <CenaAnestesia mao={maoEm(f)} gota={gota} cresce={0.2 + 0.8 * suave(f, 52, cai)} olhar={olharEm(f)} />
      <AbsoluteFill style={{ background: SOMBRA_TELA }} />
      <Etapa texto={tx.etapa2} entra={3} />
      <AbsoluteFill style={{ opacity: 1 - suave(f, 137, 147) }}>
        <Rotulo texto={tx.colirio} entra={PINGA} ponto={PONTO} topo={232} />
      </AbsoluteFill>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/anestesia.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} />
      <Sequence from={PINGA} layout="none">
        <Audio src={staticFile("sfx/drip.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={ANESTESIA05_FRAMES - 10} layout="none">
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Anestesia 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
