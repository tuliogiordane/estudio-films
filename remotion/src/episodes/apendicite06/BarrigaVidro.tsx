// Ep. 06 (Apendicite): mecanismo de revelação "BARRIGA DE VIDRO" (plano 04c, seção 2), usado nas cenas 4 e 5 (e depois 15/16).
// Peças reutilizáveis:
//  - <PipoVidro>: o Pipo deitado na maca, vista por cima. Dentro de um QUADRADO (centro + meio-lado, em metros do mundo) o corpo
//    vira vidro menta translúcido e mostra os órgãos; fora do quadrado ele continua opaco. O quadrado cresce do aro da lupa até o
//    corpo todo (corte por planos de recorte verticais: a câmera zenital olha reto para baixo, então o recorte vira um quadrado na tela).
//    Só a cabeça e as mãos ficam opacas.
//  - <OrgaosApendice>: intestino grosso e apêndice do BodyParts3D (public/modelos/apendicite06/orgaos-apendice.glb, CC BY 4.0,
//    © DBCLS; crédito na descrição), em escala de criança de 6 anos (0,6 do adulto), no espaço do modelo do Pipo.
//  - <LupaDeitada>: a lupa quadrada da Lupa (malhas mag_* do lupa_v3, aro menta), deitada sobre a barriga, cabo saindo pela direita.
//  - <PontoDor>: ponto menta de brilho FIXO (não pisca) sobre a barriga.
//  - <MiniSilhueta>: Pipo 2D de frente no canto superior direito, com o ponto aceso (D/E para ler o lado do paciente).
//  - camZenital / UMBIGO_MUNDO: medidas para a câmera.
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CAST_SCALE, Cast3D, type Pose } from "../../brand/Cast3D";
import { encostoPara, NaMaca, naMacaMundo } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { dobrarDedos, UMBIGO_PIPO } from "./Cena3";

type V3 = [number, number, number];
export const MENTA = "#5fe3b5";

/** Encosto da maca regulado para o Pipo (igual à cena 3). */
export const ENCOSTO_PIPO = encostoPara("pipo_v3");
/** Umbigo do Pipo no mundo (já com CAST_SCALE). */
export const UMBIGO_MUNDO: V3 = naMacaMundo("pipo_v3", UMBIGO_PIPO, ENCOSTO_PIPO);

/** Liga o recorte local do renderizador (planos por material). Coloque dentro do <ThreeCanvas>. */
export const LigaRecorte: React.FC = () => {
  const gl = useThree((s) => s.gl);
  gl.localClippingEnabled = true;
  return null;
};

/** Planos do quadrado de vidro (prisma vertical). `dentro` = mostra só o que está dentro; senão mostra só o que está fora. */
const planosQuadrado = (cx: number, cz: number, h: number, dentro: boolean) => {
  const s = dentro ? 1 : -1;
  return [
    new THREE.Plane(new THREE.Vector3(s, 0, 0), -s * (cx - h)),
    new THREE.Plane(new THREE.Vector3(-s, 0, 0), s * (cx + h)),
    new THREE.Plane(new THREE.Vector3(0, 0, s), -s * (cz - h)),
    new THREE.Plane(new THREE.Vector3(0, 0, -s), s * (cz + h)),
  ];
};
const aplicaRecorte = (root: THREE.Object3D, planos: THREE.Plane[], dentro: boolean) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[]) {
      if (mat.clippingPlanes !== planos) {
        mat.clippingPlanes = planos;
        mat.clipIntersection = !dentro; // fora: some só o que está dentro dos 4 planos ao mesmo tempo
        mat.clipShadows = true;
        mat.needsUpdate = true;
      }
    }
  });
};

/* ───────────────────────── Órgãos (BodyParts3D) ─────────────────────────
 * Eixos do GLB (medidos): x = esquerda do paciente, y = para trás (posterior), z = para cima (cranial); 1 unidade = 57 mm de adulto.
 * No modelo do Pipo (x = esquerda, y = cima, z = frente): (x, y, z)_pipo = s·(gx, gz, −gy) + O  → rotação −90° em X.
 * Escala: 0,6 do adulto = 0,6 × 0,057 m = 0,0342 m por unidade (o Pipo mede ~1,15 m: um menino de 6 anos).
 * Moldura do cólon centrada no meio do corpo (x), ceco na altura do quadril (y 0,47; o umbigo está em 0,545).
 * Profundidade: a pele do Pipo vai de z −0,057 a +0,057; o cólon (sem o reto) vai de −0,040 a +0,040 (folga de ~1,7 cm na frente e atrás).
 * O RETO fica oculto: é pélvico e posterior, passava da pele das costas e não ajuda a história. */
export const ORGAOS = { s: 0.6 * 0.057, centroX: 1.28, ceco: 0.47, profundidade: -0.002 };
const ORGAOS_VISIVEIS = ["Ceco", "Colon_Ascendente", "Colon_Transverso", "Colon_Descendente", "Apendice"];

export const OrgaosApendice: React.FC<{ planos?: THREE.Plane[]; inflamado?: boolean; brilho?: number; esconde?: string[] }> = ({ planos, inflamado = false, brilho = 0.45, esconde = [] }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-apendice.glb"));
  const cena = useMemo(() => {
    const r = gltf.scene.clone(true);
    const mats = new Map<string, THREE.MeshStandardMaterial>();
    r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const orig = m.material as THREE.MeshStandardMaterial;
      if (!mats.has(orig.uuid)) {
        const c = orig.clone();
        c.emissive.copy(c.color);
        c.emissiveIntensity = brilho;
        c.roughness = 0.5;
        c.transparent = true; // vai para a fila dos transparentes (depois do vidro), mas continua 100% opaco
        c.opacity = 1;
        c.depthWrite = true;
        mats.set(orig.uuid, c);
      }
      m.material = mats.get(orig.uuid)!;
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      // desenhados DEPOIS do vidro do corpo (renderOrder 20, sem escrita de profundidade): o vidro não esbranquiça os órgãos.
      // Continuam com teste de profundidade, então uma parte de órgão atrás de outra segue escondida.
      m.renderOrder = 30;
    });
    return r;
  }, [gltf, brilho]);
  useLayoutEffect(() => {
    cena.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const base = o.name.replace(/_\d+$/, "");
      const quer = inflamado ? base === "Apendice_Inflamado" || (base !== "Apendice" && ORGAOS_VISIVEIS.includes(base)) : ORGAOS_VISIVEIS.includes(base);
      o.visible = quer && !esconde.includes(base);
    });
    if (planos) aplicaRecorte(cena, planos, true);
  });
  const { s, centroX, ceco, profundidade } = ORGAOS;
  return (
    <group position={[-s * centroX, ceco, profundidade]} rotation={[-Math.PI / 2, 0, 0]} scale={s}>
      <primitive object={cena} />
    </group>
  );
};

/* ───────────────────────── Pipo de vidro ───────────────────────── */
/** Braços ao lado do corpo (a mão sobre o umbigo taparia o ponto): pulsos no colchão, cotovelos um pouco dobrados.
 * O esquerdo é o mesmo da cena 3; o direito é o espelho dele. Dedos dobrados numa cópia local da mão (o pipo_v3 não tem dedos que dobram). */
const IK_BRACOS = {
  "hand.L": { target: [0.165, 0.455, -0.04] as V3, pole: [0.4, 0.62, -0.1] as V3 },
  "hand.R": { target: [-0.165, 0.455, -0.04] as V3, pole: [-0.4, 0.62, -0.1] as V3 },
};
const CURL = 55;
/** No vidro a roupa some (uma camada só de vidro, a pele): várias camadas translúcidas empilhadas esbranquiçavam os órgãos. */
const ROUPA = ["shirt", "pants", "ov_", "bib", "manga_barra", "short_barra"];

/** Vidro menta no corpo e na roupa (as peças translúcidas do Cast3D): cor clara, brilho menta leve, só a face da frente. */
const vidroMenta = (root: THREE.Object3D, opacidade: number) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (!mat.transparent) return;
    if (!mat.userData.vidro) {
      mat.map = null;
      mat.emissiveMap = null;
      mat.color.set("#c9f7ea");
      mat.emissive.set(MENTA);
      mat.emissiveIntensity = 0.3;
      mat.roughness = 0.15;
      mat.side = THREE.FrontSide;
      mat.userData.vidro = true;
      mat.needsUpdate = true;
    }
    mat.opacity = opacidade;
  });
};

export const PipoVidro: React.FC<{
  /** Centro do quadrado de vidro (mundo, x e z) e meio-lado (m do mundo). meio = 0: tudo opaco; grande: tudo vidro. */
  centro: [number, number];
  meio: number;
  morphs: Morphs;
  pose?: Pose;
  opacidade?: number;
  inflamado?: boolean;
  /** Filhos no espaço do modelo do Pipo (ponto da dor, rastro...), desenhados por cima. */
  children?: React.ReactNode;
}> = ({ centro, meio, morphs, pose, opacidade = 0.24, inflamado, children }) => {
  const g = ENCOSTO_PIPO;
  const [cx, cz] = centro;
  const h = Math.max(0, meio);
  // os planos são objetos estáveis; só as constantes mudam a cada quadro
  const dentro = useMemo(() => planosQuadrado(0, 0, 0, true), []);
  const fora = useMemo(() => planosQuadrado(0, 0, 0, false), []);
  const novos = [planosQuadrado(cx, cz, h, true), planosQuadrado(cx, cz, h, false)];
  dentro.forEach((p, i) => p.copy(novos[0][i]));
  fora.forEach((p, i) => p.copy(novos[1][i]));

  const poseFinal: Pose = { spine: [g, 0, 0], head: [-g * 0.5 + 18, 0, -4], "hand.L": [0, 70, 0], "hand.R": [0, -70, 0], ...pose };
  const posar = (planos: THREE.Plane[], interno: boolean) => (root: THREE.Object3D) => {
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (o.name === "hand_R") dobrarDedos(mesh, 1, CURL, 13);
      if (o.name === "hand_L") dobrarDedos(mesh, -1, CURL, 13);
    });
    if (interno) vidroMenta(root, opacidade);
    aplicaRecorte(root, planos, interno);
  };
  const posarFora = useMemo(() => posar(fora, false), [fora]); // eslint-disable-line react-hooks/exhaustive-deps
  const posarDentro = useMemo(() => posar(dentro, true), [dentro, opacidade]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group scale={CAST_SCALE}>
      {/* A: corpo opaco, recortado FORA do quadrado */}
      <NaMaca id="pipo_v3" encostoGraus={g} morphs={morphs} pose={poseFinal} ik={IK_BRACOS} onPosed={posarFora}>
        {children}
      </NaMaca>
      {/* B: corpo de vidro (cabeça e mãos opacas) + órgãos, recortados DENTRO do quadrado */}
      {h > 0 ? (
        <NaMaca id="pipo_v3" encostoGraus={g} morphs={morphs} pose={poseFinal} ik={IK_BRACOS} onPosed={posarDentro} bodyOpacity={opacidade} opaque={["hand"]} hideExtra={ROUPA}>
          <OrgaosApendice planos={dentro} inflamado={inflamado} />
        </NaMaca>
      ) : null}
    </group>
  );
};

/** Borda do vidro se espalhando: quadrado fino menta na altura da barriga (mundo). */
export const BordaVidro: React.FC<{ centro: [number, number]; meio: number; y: number; opacidade: number }> = ({ centro, meio, y, opacidade }) => {
  if (meio <= 0 || opacidade <= 0.01) return null;
  const e = 0.012;
  const lados: { p: V3; s: V3 }[] = [
    { p: [centro[0], y, centro[1] - meio], s: [2 * meio + e, 0.002, e] },
    { p: [centro[0], y, centro[1] + meio], s: [2 * meio + e, 0.002, e] },
    { p: [centro[0] - meio, y, centro[1]], s: [e, 0.002, 2 * meio + e] },
    { p: [centro[0] + meio, y, centro[1]], s: [e, 0.002, 2 * meio + e] },
  ];
  return (
    <group>
      {lados.map((l, i) => (
        <mesh key={i} position={l.p} scale={l.s} renderOrder={50}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={MENTA} transparent opacity={opacidade} depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ───────────────────────── Lupa deitada ─────────────────────────
 * No repouso do lupa_v3 a lupa já está deitada (vidro na horizontal) com o cabo para trás (−z) do vidro.
 * Centro do vidro no repouso: (−0,187; 0,738; 0,216) m. Girando −90° em Y, o cabo aponta para +x do mundo (direita da tela). */
const VIDRO_REPOUSO = new THREE.Vector3(-0.187, 0.738, 0.216);
/** A Lupa foi ampliada 1,3x no episódio: a lupa dela também. */
export const ESCALA_LUPA = CAST_SCALE * 1.3;
/** Meio-lado do vidro da lupa no mundo. */
export const MEIO_VIDRO_LUPA = (0.166 / 2) * ESCALA_LUPA;

export const LupaDeitada: React.FC<{ centroVidro: V3 }> = ({ centroVidro }) => {
  const off = VIDRO_REPOUSO.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2).multiplyScalar(ESCALA_LUPA);
  const pos: V3 = [centroVidro[0] - off.x, centroVidro[1] - off.y, centroVidro[2] - off.z];
  const semSombraNoVidro = useMemo(
    () => (root: THREE.Object3D) =>
      root.traverse((o) => {
        if (o.name.startsWith("mag_glass") || o.name.startsWith("mag_shine")) o.castShadow = false;
      }),
    [],
  );
  return <Cast3D id="lupa_v3" scale={ESCALA_LUPA} rotY={-Math.PI / 2} position={pos} only={["mag"]} onPosed={semSombraNoVidro} />;
};

/* ───────────────────────── Ponto da dor ───────────────────────── */
/** Ponto menta de brilho FIXO, no espaço do modelo do Pipo, deitado sobre a barriga (olha para +z do modelo = para cima). */
export const PontoDor: React.FC<{ pos: V3; escala: number }> = ({ pos, escala }) => {
  if (escala <= 0.001) return null;
  const camadas: [number, string, number][] = [
    [0.05, MENTA, 0.13],
    [0.032, MENTA, 0.3],
    [0.019, MENTA, 0.85],
    [0.011, "#eafff7", 1],
  ];
  return (
    <group position={pos} scale={escala}>
      {camadas.map(([r, c, o], i) => (
        <mesh key={i} position={[0, 0, 0.001 * i]} renderOrder={60 + i}>
          <circleGeometry args={[r, 40]} />
          <meshBasicMaterial color={c} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ───────────────────────── Câmera zenital ───────────────────────── */
/** Câmera de cima: `up` = −z do mundo (cabeça do Pipo no topo do quadro); a direita da tela é +x (lado ESQUERDO do Pipo). */
export const CamZenital: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 0, -1);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

/* ───────────────────────── Mini-silhueta 2D ───────────────────────── */
/** Pipo de frente (2D, simples) com o ponto da dor. `ponto` em coordenadas da silhueta (0..1; umbigo = [0,5; 0,5]).
 * D/E: o lado direito do Pipo fica à esquerda de quem assiste. */
export const MiniSilhueta: React.FC<{ entra: number; ponto?: [number, number]; rastro?: [number, number][] }> = ({ entra, ponto = [0.5, 0.5], rastro }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - entra) / 8));
  if (t <= 0) return null;
  const e = 1 - Math.pow(1 - t, 3);
  const W = 170;
  const H = 300;
  const px = ponto[0] * W;
  const py = 30 + ponto[1] * 240;
  const corpo = "rgba(233,255,251,.92)";
  return (
    <div style={{ position: "absolute", top: 400, right: 34, width: W + 24, height: H + 24, opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: "top right", background: "rgba(4,36,40,.72)", border: `3px solid ${MENTA}`, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="brilhoPonto">
            <stop offset="0%" stopColor={MENTA} stopOpacity={0.9} />
            <stop offset="100%" stopColor={MENTA} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* cabeça, tronco, braços e pernas */}
        <circle cx={W / 2} cy={44} r={30} fill={corpo} />
        <rect x={W / 2 - 38} y={80} width={76} height={110} rx={28} fill={corpo} />
        <rect x={W / 2 - 60} y={86} width={20} height={92} rx={10} fill={corpo} transform={`rotate(10 ${W / 2 - 50} 90)`} />
        <rect x={W / 2 + 40} y={86} width={20} height={92} rx={10} fill={corpo} transform={`rotate(-10 ${W / 2 + 50} 90)`} />
        <rect x={W / 2 - 34} y={180} width={28} height={92} rx={13} fill={corpo} />
        <rect x={W / 2 + 6} y={180} width={28} height={92} rx={13} fill={corpo} />
        {rastro && rastro.length > 1 ? (
          <polyline points={rastro.map(([x, y]) => `${x * W},${30 + y * 240}`).join(" ")} fill="none" stroke={MENTA} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
        <circle cx={px} cy={py} r={22} fill="url(#brilhoPonto)" />
        <circle cx={px} cy={py} r={8} fill={MENTA} stroke="#eafff7" strokeWidth={2.5} />
        <text x={12} y={H - 6} fontFamily={FONT} fontWeight={900} fontSize={26} fill={MENTA}>D</text>
        <text x={W - 28} y={H - 6} fontFamily={FONT} fontWeight={900} fontSize={26} fill={MENTA}>E</text>
      </svg>
    </div>
  );
};
