// Quadros parados do olho do ep. 05 para aprovação.
//   npx remotion still src/index.ts Olho05-Estudo out/x.png --props='{"vista":"corte","turvo":1}'
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CenaCirurgia, type Cena } from "./Cenas";
import { Olho, type OlhoProps } from "./Olho";

export type Vista = "globo" | "corte" | "frente" | "cirurgia" | "rexe" | "faco" | "mesa";
export type Enquadre = { largura: number; centro: [number, number, number]; elev: number };
export type EstudoProps = OlhoProps & { vista?: Vista; cena?: Cena; enquadre?: Enquadre; desenho?: React.ReactNode };
const DE_FRENTE: Vista[] = ["frente", "rexe"];
const VISTA_DA_CENA: Record<Cena, Vista> = { mesa: "mesa", incisao: "cirurgia", rexe: "rexe", hidro: "cirurgia", faco: "faco", injetor: "cirurgia" };

const FOV = 18;
/** largura visível (unidades), ponto do olho a centrar em y≈855 da tela, e elevação da câmera. */
const VISTAS: Record<Vista, { largura: number; centro: [number, number, number]; elev: number }> = {
  globo: { largura: 31, centro: [0, 0, 0], elev: 12 },
  corte: { largura: 15.4, centro: [0, 8.9, 0], elev: 15 },
  frente: { largura: 15, centro: [0, 0, 9.6], elev: 0 },
  cirurgia: { largura: 17, centro: [1.3, 9.5, 0], elev: 15 },
  faco: { largura: 14, centro: [0.9, 8.6, 0], elev: 15 },
  rexe: { largura: 12.5, centro: [0.8, 0, 9.6], elev: 0 },
  mesa: { largura: 15, centro: [0, 0, 0], elev: 0 },
};

const Camera: React.FC<{ vista: Vista; enquadre?: Enquadre }> = ({ vista, enquadre }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const v = enquadre ?? VISTAS[vista];
    const alturaVisivel = (v.largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    const e = (v.elev * Math.PI) / 180;
    const alvo = new THREE.Vector3(...v.centro);
    alvo.y -= (105 / height) * alturaVisivel; // sobe o assunto para a faixa y 560–1150
    camera.fov = FOV;
    camera.near = 1;
    camera.far = 600;
    camera.position.set(alvo.x, alvo.y + Math.sin(e) * d, alvo.z + Math.cos(e) * d);
    camera.lookAt(alvo);
    camera.updateProjectionMatrix();
  }, [camera, vista, enquadre, width, height]);
  return null;
};

export const EstudoOlho: React.FC<EstudoProps> = ({ vista: pedida = "corte", cena, enquadre, desenho, ...olho }) => {
  const vista = cena ? VISTA_DA_CENA[cena] : pedida;
  const deFrente = DE_FRENTE.includes(vista);
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera vista={vista} enquadre={enquadre} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.15]} />
        <directionalLight position={[-18, 30, 32]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[24, 6, 18]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[10, 18, -30]} intensity={deFrente ? 0 : 0.8} color="#5fe3b5" />
        <group rotation={deFrente ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>{desenho ?? (cena ? <CenaCirurgia cena={cena} /> : <Olho {...olho} corte={!deFrente} />)}</group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
