// Braço + tórax translúcidos, coração e cateter subindo do pulso até a raiz da aorta (ep. 03 stent).
// Modelo: BodyParts3D (CC BY 4.0) via scripts/blender/braco_bp3d.py. Caminho: public/modelos/stent03/caminho-cateter.json (já em Y-para-cima).
import { ThreeCanvas } from "@remotion/three";
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import caminho from "../../../public/modelos/stent03/caminho-cateter.json";

export const PONTOS = (caminho as { pontos: number[][] }).pontos.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
export const CURVA = new THREE.CatmullRomCurve3(PONTOS, false, "centripetal");
const SEG = 400, RAD = 10;

export const Glb: React.FC<{ nome: string; vis?: (n: THREE.Object3D) => void }> = ({ nome, vis }) => {
  const g = useLoader(GLTFLoader, staticFile(`modelos/stent03/${nome}.glb`));
  const cena = useMemo(() => {
    const c = g.scene.clone(true);
    if (vis) c.traverse(vis);
    return c;
  }, [g, vis]);
  return <primitive object={cena} />;
};

/** progresso 0..1 do cateter ao longo do caminho. */
export const Cateter: React.FC<{ progresso: number }> = ({ progresso }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(CURVA, SEG, 0.05, RAD, false), []);
  const total = geo.index ? geo.index.count : 0;
  const mostrar = Math.floor((total * Math.max(0, Math.min(1, progresso))) / (RAD * 6)) * RAD * 6;
  geo.setDrawRange(0, mostrar);
  const ponta = CURVA.getPointAt(Math.max(0, Math.min(1, progresso)));
  return (
    <group>
      <mesh geometry={geo} renderOrder={10}>
        <meshStandardMaterial color="#eaf7f3" roughness={0.35} emissive="#7fe3c4" emissiveIntensity={0.25} depthTest={false} transparent />
      </mesh>
      {progresso > 0.001 ? (
        <mesh position={ponta} renderOrder={11}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial color="#7fe3c4" emissive="#7fe3c4" emissiveIntensity={1.2} depthTest={false} transparent />
        </mesh>
      ) : null}
    </group>
  );
};

const Camera: React.FC<{ largura: number; centro: [number, number, number] }> = ({ largura, centro }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.fov = FOV; camera.near = 0.5; camera.far = 400;
    camera.position.set(centro[0], centro[1], centro[2] + d);
    camera.lookAt(centro[0], centro[1], centro[2]); camera.updateProjectionMatrix();
  }, [camera, largura, centro, width, height]);
  return null;
};

export type BracoProps = { progresso?: number; largura?: number; centro?: [number, number, number] };
export const EstudoBraco: React.FC<BracoProps> = ({ progresso = 1, largura = 13, centro = [-2.4, -3.6, 0] }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} centro={centro} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-6, 9, 14]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[8, 2, 8]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Glb nome="corpo" />
        <Cateter progresso={progresso} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
