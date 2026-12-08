// Modelos feitos no Blender (scripts/blender/*.py) carregados no Remotion: coração e balão dobrado do ep. 03.
import { ThreeCanvas } from "@remotion/three";
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type ModeloId = "coracao" | "balao-dobrado";

export const ModeloBlender: React.FC<{ id: ModeloId; escala?: number; rot?: [number, number, number]; pos?: [number, number, number] }> = ({ id, escala = 1, rot = [0, 0, 0], pos = [0, 0, 0] }) => {
  const gltf = useLoader(GLTFLoader, staticFile(`modelos/stent03/${id}.glb`));
  const cena = useMemo(() => gltf.scene.clone(true), [gltf]);
  // Blender é Z-para-cima; o glTF já vem em Y-para-cima. Nada a corrigir aqui.
  return <primitive object={cena} scale={escala} rotation={rot} position={pos} />;
};

const Camera: React.FC<{ largura: number; centro: [number, number, number] }> = ({ largura, centro }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    const alvo = new THREE.Vector3(centro[0], centro[1] - (105 / height) * alturaVisivel, centro[2]);
    camera.fov = FOV; camera.near = 0.5; camera.far = 200;
    camera.position.set(alvo.x, alvo.y, alvo.z + d);
    camera.lookAt(alvo); camera.updateProjectionMatrix();
  }, [camera, largura, centro, width, height]);
  return null;
};

export const EstudoModelos: React.FC<{ id?: ModeloId; largura?: number; giro?: number }> = ({ id = "coracao", largura = 6, giro = 0 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} centro={[0, 0.2, 0]} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <ModeloBlender id={id} rot={[0, giro, 0]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
