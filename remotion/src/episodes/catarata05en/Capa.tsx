// Capas do ep. 05 = quadro 0 do vídeo (regra do Tulio): assunto grande e nítido, pergunta inteira na tela.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { FONT } from "../../common/fonts";
import { Eixo, Blefarostato, PontaFaco } from "./Instrumentos";
import { ABERTO, ESCANCARADO, OlhoExterno } from "./OlhoExterno";
import { CenaPaciente } from "./Paciente";

export type CapaProps = { opcao?: "A" | "B" | "C"; semTexto?: boolean };

const FOV = 18;
/** `y` = altura da tela (px) onde fica o centro do olho. */
const CameraOlho: React.FC<{ largura: number; y: number; alvoX?: number }> = ({ largura, y, alvoX = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const alto = (largura * height) / width;
    const d = alto / 2 / Math.tan((FOV * Math.PI) / 360);
    const ay = ((y - height / 2) / height) * alto;
    camera.fov = FOV;
    camera.near = 1;
    camera.far = 900;
    camera.position.set(alvoX, ay, 12 + d);
    camera.lookAt(alvoX, ay, 12);
    camera.updateProjectionMatrix();
  }, [camera, largura, y, alvoX, width, height]);
  return null;
};

const LuzesOlho = () => (
  <>
    <hemisphereLight args={["#eef6f4", "#7a574c", 1.0]} />
    <directionalLight position={[-6, -26, 30]} intensity={0.45} color="#ffd9c6" />
    <directionalLight position={[-24, 30, 40]} intensity={1.75} color="#fff1e2" />
    <directionalLight position={[34, -4, 22]} intensity={0.55} color="#bfeee0" />
    <directionalLight position={[30, 20, -10]} intensity={0.7} color="#5fe3b5" />
  </>
);

export const CenaOlho: React.FC<{ largura: number; y: number; operando?: boolean; alvoX?: number; recuo?: number }> = ({ largura, y, operando = false, alvoX, recuo = 0 }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
      <CameraOlho largura={largura} y={y} alvoX={alvoX} />
      <LuzesOlho />
      <OlhoExterno abertura={operando ? ESCANCARADO : ABERTO} cilios={!operando}>
        {operando ? (
          <>
            <group position={[0, 0, 13.4]} scale={[3.1, 3.05, 2]}>
              <Blefarostato />
            </group>
            {/* `recuo`: a ponta sai pelo próprio eixo */}
            <Eixo ponta={[4.7 + 12.3 * recuo, -2.6 - 10.4 * recuo, 13.4 + 10.6 * recuo]} fora={[17 + 12.3 * recuo, -13 - 10.4 * recuo, 24 + 10.6 * recuo]} giro={0.4}>
              <group scale={1.25}>
                <PontaFaco />
              </group>
            </Eixo>
          </>
        ) : null}
      </OlhoExterno>
    </ThreeCanvas>
  );
};

export const Pergunta: React.FC<{ topo: number; linhas?: [string, string] }> = ({ topo, linhas = ["com você", "acordado?"] }) => (
  <div style={{ position: "absolute", top: topo, left: 50, right: 50, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
    <div style={{ fontSize: 104 }}>{linhas[0]}</div>
    <div style={{ fontSize: 146, color: "#ffd84a", letterSpacing: -3 }}>{linhas[1]}</div>
  </div>
);

export const Sombra: React.FC<{ css: string }> = ({ css }) => <AbsoluteFill style={{ background: css }} />;

export const SOMBRA_CAPA = "linear-gradient(180deg, rgba(3,28,32,.95) 0%, rgba(3,28,32,.82) 24%, rgba(3,28,32,0) 37%, rgba(3,28,32,0) 70%, rgba(3,28,32,.78) 100%)";

export const Capa05: React.FC<CapaProps> = ({ opcao = "A", semTexto = false }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {opcao === "C" ? (
        <>
          <ThreeCanvas width={width} height={height} shadows>
            <color attach="background" args={["#0b4a50"]} />
            <CenaPaciente cam={{ position: [0.42, 3.78, 1.42], target: [1.36, 1.84, 0.1], fov: 33 }} expression="surprised" />
          </ThreeCanvas>
          <Sombra css="linear-gradient(180deg, rgba(3,28,32,.92) 0%, rgba(3,28,32,.7) 24%, rgba(3,28,32,0) 38%)" />
          <div style={{ position: "absolute", left: 70, top: 1120, width: 520, height: 520, borderRadius: "50%", overflow: "hidden", border: "12px solid #5fe3b5", boxShadow: "0 18px 50px rgba(0,0,0,.6)" }}>
            <div style={{ position: "absolute", left: -(width / 2 - 248), top: -(960 - 248), width, height }}>
              <CenaOlho largura={36} y={960} />
            </div>
          </div>
        </>
      ) : (
        <>
          <CenaOlho largura={opcao === "A" ? 29 : 38} y={opcao === "A" ? 990 : 1000} operando={opcao === "B"} />
          <Sombra css={SOMBRA_CAPA} />
        </>
      )}
      {semTexto ? null : <Pergunta topo={330} />}
    </AbsoluteFill>
  );
};
