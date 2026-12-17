// Imagens de perfil e banner das plataformas (2026-12-14): feitas com o próprio elenco 3D, sem custo.
//   npx remotion still src/episodes/perfis/entry-perfis.tsx Perfil out/perfis/perfil.png
//   npx remotion still src/episodes/perfis/entry-perfis.tsx BannerYT out/perfis/banner-pt.png --props='{"lingua":"pt"}'
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { FONT } from "../../common/fonts";

const MENTA = "#5fe3b5";
type V3 = [number, number, number];
const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const Lupa3D: React.FC<{ w: number; h: number; cam: { position: V3; target: V3; fov: number }; rotY?: number }> = ({ w, h, cam, rotY = 0 }) => (
  <ThreeCanvas width={w} height={h} gl={{ alpha: true, antialias: true }}>
    <Cam {...cam} />
    <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[2.5, 6, 6]} intensity={1.45} color="#fffaf0" />
    <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#5fe3b5" />
    <group scale={CAST_SCALE}>
      <Cast3D id="lupa_v3" scale={1.3} rotY={rotY} morphs={{ smile: 0.8, browUp: 0.3 }} pose={{ spine: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }} />
    </group>
  </ThreeCanvas>
);

const FUNDO = "radial-gradient(ellipse 80% 80% at 50% 45%, #17686d 0%, #0b4a50 55%, #052a30 100%)";

/** Foto de perfil quadrada (as plataformas cortam em círculo: a Lupa fica bem no centro). */
export const Perfil: React.FC<{ cam?: { position: V3; target: V3; fov: number } }> = ({ cam = { position: [0, 2.85, 3.4], target: [0, 2.85, 0], fov: 30 } }) => (
  <AbsoluteFill style={{ background: FUNDO }}>
    <Lupa3D w={1080} h={1080} cam={cam} />
  </AbsoluteFill>
);

const TEXTOS = {
  pt: { nome: ["SUTURA EM", "PIXEL"], sub: "Cirurgias explicadas em animação" },
  en: { nome: ["SUTURE IN", "PIXELS"], sub: "Surgeries explained in animation" },
};

/** Banner do YouTube 2560×1440: tudo importante dentro da área segura central 1546×423. */
export const BannerYT: React.FC<{ lingua?: "pt" | "en"; cam?: { position: V3; target: V3; fov: number } }> = ({ lingua = "pt", cam = { position: [0.81, 3.5, 8], target: [0.81, 3.4, 0], fov: 30 } }) => {
  const t = TEXTOS[lingua];
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <div style={{ position: "absolute", left: 1280 - 773, top: 720 - 211, width: 1546, height: 423, display: "flex", alignItems: "center" }}>
        <div style={{ width: 520, height: 423, position: "relative" }}>
          <div style={{ position: "absolute", left: -330, top: 211 - 630, width: 1000, height: 1260 }}>
            <Lupa3D w={1000} h={1260} cam={{ position: [0, 2.75, 4.6], target: [0, 2.7, 0], fov: 30 }} />
          </div>
        </div>
        <div style={{ marginLeft: 200 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1, color: "#fff", textShadow: "0 8px 24px rgba(0,0,0,.45)" }}>
            {t.nome[0]} <span style={{ color: MENTA }}>{t.nome[1]}</span>
          </div>
          <svg width="900" height="36" viewBox="0 0 900 36" style={{ display: "block", margin: "8px 0 10px" }}>
            <path d="M6 18 q37 -30 75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0" fill="none" stroke={MENTA} strokeWidth="7" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: "#cfeee6" }}>{t.sub}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};


type Pers = { id: "lupa_v3" | "nico_v4" | "pipo_v3" | "zeca_v3" | "nena_v4" | "pixel_v2" | "bel_v14"; x: number; z?: number; s?: number; rotY?: number; sorriso?: number };
/** Todo o elenco numa linha (para teste de proporção e para os layouts de grupo). */
const Elenco: React.FC<{ lista: Pers[]; cam: { position: V3; target: V3; fov: number }; w: number; h: number }> = ({ lista, cam, w, h }) => (
  <ThreeCanvas width={w} height={h} gl={{ alpha: true, antialias: true }}>
    <Cam {...cam} />
    <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[2.5, 6, 6]} intensity={1.45} color="#fffaf0" />
    <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#5fe3b5" />
    {lista.map((c, i) => (
      <group key={i} position={[c.x, 0, c.z ?? 0]}>
        <group scale={CAST_SCALE}>
          <Cast3D id={c.id} scale={c.s ?? 1} rotY={c.rotY ?? 0} morphs={{ smile: c.sorriso ?? 0.8, browUp: 0.3 }} pose={{ spine: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }} />
        </group>
      </group>
    ))}
  </ThreeCanvas>
);

const TESTE: Pers[] = [
  { id: "nena_v4", x: -4.5 }, { id: "bel_v14", x: -3 }, { id: "nico_v4", x: -1.5 }, { id: "lupa_v3", x: 0 },
  { id: "zeca_v3", x: 1.5 }, { id: "pipo_v3", x: 3 }, { id: "pixel_v2", x: 4.5, s: 0.9 },
];
export const ElencoTeste: React.FC = () => (
  <AbsoluteFill style={{ background: FUNDO }}>
    <Elenco lista={TESTE} cam={{ position: [0, 4, 24], target: [0, 3.5, 0], fov: 30 }} w={1920} h={1080} />
  </AbsoluteFill>
);

const GRUPO: Pers[] = [
  { id: "nena_v4", x: -3.2, z: -1.0, rotY: 0.2 }, { id: "bel_v14", x: -2.3, z: -1.0, rotY: 0.12 }, { id: "nico_v4", x: -0.95, z: -1.0, rotY: -0.15 }, { id: "zeca_v3", x: -0.1, z: -1.0, rotY: -0.3 },
  { id: "pipo_v3", x: -2.75, z: 0.7, rotY: 0.25 }, { id: "lupa_v3", x: -1.6, z: 0.5, s: 1.1 }, { id: "pixel_v2", x: -0.8, z: 0.9, s: 0.9, rotY: -0.6 },
];
/** Banner do YouTube com todo o elenco (versão para comparar com a só da Lupa). */
export const BannerGrupo: React.FC<{ lingua?: "pt" | "en" }> = ({ lingua = "pt" }) => {
  const t = TEXTOS[lingua];
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <Elenco lista={GRUPO} cam={{ position: [0.4, 2.49, 8.75], target: [0.4, 2.49, 0], fov: 30 }} w={2560} h={1440} />
      </div>
      <div style={{ position: "absolute", left: 1290, top: 720 - 190, width: 760 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1, color: "#fff", textShadow: "0 8px 24px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>
          {t.nome[0]}<br /><span style={{ color: MENTA }}>{t.nome[1]}</span>
        </div>
        <svg width="620" height="36" viewBox="0 0 900 36" style={{ display: "block", margin: "8px 0 10px" }}>
          <path d="M6 18 q37 -30 75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0" fill="none" stroke={MENTA} strokeWidth="7" strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: "#cfeee6", whiteSpace: "nowrap" }}>{t.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

const GRUPO_PERFIL: Pers[] = [
  { id: "nena_v4", x: -1.35, z: -1.0, rotY: 0.2 }, { id: "bel_v14", x: -0.7, z: -0.8, rotY: 0.12 }, { id: "nico_v4", x: 0.7, z: -0.8, rotY: -0.12 }, { id: "zeca_v3", x: 1.4, z: -1.0, rotY: -0.25 },
  { id: "lupa_v3", x: 0, z: 0.3, s: 1.1 }, { id: "pipo_v3", x: -0.75, z: 1.4, rotY: 0.25 }, { id: "pixel_v2", x: 0.8, z: 1.5, s: 0.9, rotY: -0.5 },
];
/** Foto de perfil com todo o elenco (as plataformas cortam em círculo). */
export const PerfilGrupo: React.FC = () => (
  <AbsoluteFill style={{ background: FUNDO }}>
    <Elenco lista={GRUPO_PERFIL} cam={{ position: [0, 1.95, 7.2], target: [0, 1.95, 0], fov: 30 }} w={1080} h={1080} />
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    <Composition id="Perfil" component={Perfil} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="BannerYT" component={BannerYT} width={2560} height={1440} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="BannerGrupo" component={BannerGrupo} width={2560} height={1440} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="PerfilGrupo" component={PerfilGrupo} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="ElencoTeste" component={ElencoTeste} width={1920} height={1080} fps={30} durationInFrames={1} defaultProps={{}} />
  </>
));
