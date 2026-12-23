// Ep. 22: estúdio de foto da Tia Bel (blocos) e o elenco posado. Mundo em metros; a Bel olha para +z (câmera do vídeo).
//  - <Estudio22>: chão, fundo de papel curvo (parede + curva + chão claro), softbox, tripé com a câmera, porta à esquerda da tela
//    (−x, atrás), banquinho. A porta é onde o Zeca aparece (skate no chão, nunca na mão dentro do estúdio).
//  - <BelEstudio>: bel_v15 (sem barriga) de pé ou sentada no banquinho, com adereços PRESOS AOS OSSOS (como os órgãos do Ep. 11):
//    câmera no pescoço (alça moldada no vestido, presa ao osso spine; a alça some sob o cabelo), tala e arroxeado (osso head).
//    Os adereços ficam no mesmo grupo da Bel (matriz do osso relativa a ele).
//  - <ZecaPorta22>, <SkateChao>, <CameraTripe>.
// Regras: braços inteiros; mão perto do nariz PARA a ~1 cm (nunca encosta); nada atravessa o vestido, o colar ou o cabelo.
import { useLoader } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/rinoplastia22/bel_aderecos.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { MENTA, type V3 } from "../rim14/comum";

export type Ik = Record<string, { target: V3; pole?: V3 }>;
const AD = dados as unknown as { camera: V3 };

const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r = 0.75, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);

export const BANCO = { x: 0, z: 0, topo: 0.4 };
export const PORTA = { x: -0.95, z: -1.0 };
export const TRIPE = { x: 0.85, z: 0.55 };

/** Câmera fotográfica de blocos. Origem no centro do corpo; lente para +z. */
export const CameraBloco: React.FC<{ escala?: number; tela?: number }> = ({ escala = 1, tela = 0 }) => (
  <group scale={escala}>
    <Bloco p={[0, 0, 0]} s={[0.11, 0.072, 0.048]} c="#2b3238" r={0.5} />
    <Bloco p={[0, 0.026, 0]} s={[0.112, 0.022, 0.05]} c="#e8eef0" r={0.5} />
    <Bloco p={[0.0, 0.044, -0.004]} s={[0.036, 0.016, 0.03]} c="#2b3238" r={0.5} />
    <mesh position={[0.036, 0.041, 0.006]}><cylinderGeometry args={[0.008, 0.008, 0.01, 16]} /><meshStandardMaterial color={MENTA} /></mesh>
    <mesh position={[0, -0.004, 0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.027, 0.036, 28]} /><meshStandardMaterial color="#1d2328" roughness={0.4} /></mesh>
    <mesh position={[0, -0.004, 0.0585]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.019, 0.019, 0.002, 28]} /><meshStandardMaterial color="#4f86a8" roughness={0.1} metalness={0.3} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.058, 0.02, 0]}><boxGeometry args={[0.008, 0.012, 0.014]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} /></mesh>)}
    {/* visor de trás (acende no plano 3) */}
    <mesh position={[0, -0.002, -0.0245]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.07, 0.045]} /><meshBasicMaterial color={tela > 0 ? new THREE.Color("#0d3a40").lerp(new THREE.Color(MENTA), 0.55 * tela) : "#0b1418"} toneMapped={false} /></mesh>
  </group>
);

export const CameraTripe: React.FC<{ pos?: V3; rotY?: number; tela?: number }> = ({ pos = [TRIPE.x, 0, TRIPE.z], rotY = -2.5, tela = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      return <mesh key={i} position={[Math.sin(a) * 0.14, 0.62, Math.cos(a) * 0.14]} rotation={[Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22]} castShadow><cylinderGeometry args={[0.011, 0.014, 1.26, 10]} /><meshStandardMaterial color="#3a4248" /></mesh>;
    })}
    <mesh position={[0, 1.27, 0]}><cylinderGeometry args={[0.03, 0.03, 0.06, 16]} /><meshStandardMaterial color="#2b3238" /></mesh>
    <group position={[0, 1.34, 0]}><CameraBloco escala={1.3} tela={tela} /></group>
  </group>
);

export const Estudio22: React.FC<{ tripe?: boolean; tela?: number; banco?: boolean; skate?: boolean }> = ({ tripe = true, tela = 0, banco = false, skate = false }) => {
  const curva = useMemo(() => {
    // curva do papel (raio 0,6) entre a parede (z=0, y≥0,6) e o chão (y=0, z≥0,6), largura 2,1
    const v: number[] = []; const idx: number[] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * (Math.PI / 2);
      const y = 0.6 - 0.6 * Math.sin(a), z = 0.6 - 0.6 * Math.cos(a);
      v.push(-1.05, y, z, 1.05, y, z);
      if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial color="#2c5e63" roughness={0.95} /></mesh>
      {/* parede do estúdio e porta (à esquerda da tela, atrás) */}
      <Bloco p={[0, 2.0, -1.45]} s={[10, 4, 0.1]} c="#174f55" r={0.95} />
      <group position={[PORTA.x, 0, -1.39]}>
        <Bloco p={[0, 1.05, 0]} s={[0.92, 2.1, 0.03]} c="#0e3237" />
        <Bloco p={[-0.48, 1.08, 0.02]} s={[0.07, 2.16, 0.06]} c="#e8eef0" />
        <Bloco p={[0.48, 1.08, 0.02]} s={[0.07, 2.16, 0.06]} c="#e8eef0" />
        <Bloco p={[0, 2.18, 0.02]} s={[1.03, 0.07, 0.06]} c="#e8eef0" />
      </group>
      {/* fundo de papel (rolo no alto, papel claro caindo em curva até o chão) */}
      <group position={[0.6, 0, -1.3]}>
        <mesh position={[0, 2.45, 0.02]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.06, 0.06, 2.3, 20]} /><meshStandardMaterial color="#cfe8e2" /></mesh>
        <mesh position={[0, 1.5, 0]} receiveShadow><planeGeometry args={[2.1, 1.8]} /><meshStandardMaterial color="#e3f1ee" roughness={0.95} /></mesh>
        <mesh geometry={curva} receiveShadow><meshStandardMaterial color="#e3f1ee" roughness={0.95} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.003, 1.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.1, 1.5]} /><meshStandardMaterial color="#e3f1ee" roughness={0.95} /></mesh>
      </group>
      {/* softbox à direita da tela */}
      <group position={[1.25, 0, -0.55]} rotation={[0, -0.6, 0]}>
        <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.014, 0.018, 1.6, 10]} /><meshStandardMaterial color="#3a4248" /></mesh>
        <mesh position={[0, 1.65, 0.05]} castShadow><boxGeometry args={[0.6, 0.6, 0.18]} /><meshStandardMaterial color="#20272c" /></mesh>
        <mesh position={[0, 1.65, 0.141]}><planeGeometry args={[0.54, 0.54]} /><meshBasicMaterial color="#fffaf0" toneMapped={false} /></mesh>
      </group>
      {tripe && <CameraTripe tela={tela} />}
      {banco && (
        <group position={[BANCO.x, 0, BANCO.z]}>
          <mesh position={[0, BANCO.topo - 0.025, 0]} castShadow receiveShadow><cylinderGeometry args={[0.19, 0.19, 0.05, 28]} /><meshStandardMaterial color="#f3c623" roughness={0.6} /></mesh>
          {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + 0.4; return <mesh key={i} position={[Math.sin(a) * 0.12, (BANCO.topo - 0.05) / 2, Math.cos(a) * 0.12]} castShadow><cylinderGeometry args={[0.014, 0.014, BANCO.topo - 0.05, 8]} /><meshStandardMaterial color="#c9a36d" /></mesh>; })}
        </group>
      )}
      {skate && <SkateChao />}
    </group>
  );
};

/** Skate deitado no chão, junto da porta (o Zeca chegou e largou o skate). */
export const SkateChao: React.FC<{ pos?: V3; rotY?: number }> = ({ pos = [PORTA.x + 0.35, 0, PORTA.z + 0.55], rotY = 0.5 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Bloco p={[0, 0.075, 0]} s={[0.21, 0.018, 0.78]} c="#c98a4b" r={0.6} />
    <Bloco p={[0, 0.085, 0]} s={[0.19, 0.004, 0.74]} c="#2b3238" r={0.9} />
    {[-0.26, 0.26].map((z) => (
      <group key={z}>
        <Bloco p={[0, 0.055, z]} s={[0.14, 0.02, 0.04]} c="#b8c4c8" />
        {[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.03, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.03, 16]} /><meshStandardMaterial color={MENTA} /></mesh>)}
      </group>
    ))}
  </group>
);

// ───────────── Bel ─────────────
/** Sentada no banquinho: coxas na horizontal, canelas na vertical, pés no chão (quadril 0,48; assento 0,40). */
export const SENTADA: Pose = { "thigh.L": [-90, 0, 3], "thigh.R": [-90, 0, -3], "shin.L": [90, 0, 0], "shin.R": [90, 0, 0], "foot.L": [0, 0, 0], "foot.R": [0, 0, 0] };
export const BEL_SENTADA_Y = 0.48 - 0.88;
/** Braços soltos ao lado do corpo, um pouco afastados do vestido (de pé). */
export const BRACOS_SOLTOS: Ik = { "hand.R": { target: [-0.27, 0.83, 0.03], pole: [-0.5, 1.0, -0.3] }, "hand.L": { target: [0.27, 0.83, 0.03], pole: [0.5, 1.0, -0.3] } };
/** Sentada: mãos no colo (em cima das coxas). */
export const MAOS_NO_COLO: Ik = { "hand.R": { target: [-0.1, 0.92, 0.27], pole: [-0.5, 1.0, -0.1] }, "hand.L": { target: [0.1, 0.92, 0.27], pole: [0.5, 1.0, -0.1] } };

const useAderecos = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/rinoplastia22/bel_aderecos.glb"));
  return useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
};

const matrizDoOsso = (root: THREE.Object3D, nome: string, M: THREE.Matrix4) => {
  root.updateWorldMatrix(true, true);
  let ok = false;
  root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (ok || !s.isSkinnedMesh) return;
    const i = s.skeleton.bones.findIndex((b) => b.name.replace(/[._]/g, "") === nome);
    if (i < 0) return;
    M.copy(s.skeleton.bones[i].matrixWorld).multiply(s.skeleton.boneInverses[i]).multiply(s.bindMatrix);
    ok = true;
  });
  return ok;
};

/** Película do arroxeado: alfa por vértice (elipse suave sob cada olho), cor lilás. */
const roxoGeo = (g: THREE.BufferGeometry, cx: number) => {
  const geo = g.clone();
  const p = geo.attributes.position;
  const c = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const dx = (p.getX(i) - cx) / 0.034, dy = (p.getY(i) - 1.507) / 0.016;
    const a = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
    c.set([0.46, 0.3, 0.62, a * a * (3 - 2 * a)], i * 4);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 4));
  return geo;
};

export type AderecosBel = { camera?: boolean; tala?: boolean; roxo?: number; tela?: number };

export const BelEstudio: React.FC<{ pos?: V3; rotY?: number; sentada?: boolean; morphs?: Morphs; pose?: Pose; ik?: Ik } & AderecosBel> = ({ pos = [0, 0, 0], rotY = 0, sentada, morphs, pose, ik, camera = false, tala = false, roxo = 0 }) => {
  const m = useAderecos();
  const gTronco = useRef<THREE.Group>(null);
  const gCabeca = useRef<THREE.Group>(null);
  const Mt = useRef(new THREE.Matrix4());
  const Mc = useRef(new THREE.Matrix4());
  const base = useRef<THREE.Group>(null);
  const prende = (root: THREE.Object3D) => {
    // os adereços ficam DENTRO do mesmo grupo da Bel: a matriz do osso vira relativa a esse grupo (funciona esteja o root já preso
    // ao grupo ou não no momento do onPosed)
    matrizDoOsso(root, "spine", Mt.current);
    matrizDoOsso(root, "head", Mc.current);
    let preso = false;
    for (let o: THREE.Object3D | null = root; o; o = o.parent) if (o === base.current) preso = true;
    if (preso && base.current) {
      base.current.updateWorldMatrix(true, false);
      const inv = base.current.matrixWorld.clone().invert();
      Mt.current.premultiply(inv); Mc.current.premultiply(inv);
    }
    for (const [g, M] of [[gTronco, Mt], [gCabeca, Mc]] as const) {
      if (!g.current) continue;
      g.current.matrixAutoUpdate = false; g.current.matrix.copy(M.current); g.current.matrixWorldNeedsUpdate = true;
    }
  };
  const roxos = useMemo(() => (m.Roxo_E && m.Roxo_D ? [roxoGeo(m.Roxo_E.geometry, 0.055), roxoGeo(m.Roxo_D.geometry, -0.055)] : []), [m]);
  const y = pos[1] + (sentada ? BEL_SENTADA_Y : 0);
  return (
    <>
      <group position={[pos[0], y, pos[2]]} ref={base}>
        <Cast3D id="bel_v15" scale={1} rotY={rotY} lift={0.12} morphs={morphs}
          pose={{ ...(sentada ? SENTADA : {}), ...pose }} ik={ik ?? (sentada ? MAOS_NO_COLO : BRACOS_SOLTOS)} onPosed={prende} />
      <group ref={gTronco}>
        {camera && (
          <>
            <group position={AD.camera}><CameraBloco /></group>
            {m.Alca_E && <mesh geometry={m.Alca_E.geometry}><meshStandardMaterial color="#1f262b" roughness={0.7} side={THREE.DoubleSide} /></mesh>}
            {m.Alca_D && <mesh geometry={m.Alca_D.geometry}><meshStandardMaterial color="#1f262b" roughness={0.7} side={THREE.DoubleSide} /></mesh>}
          </>
        )}
      </group>
      <group ref={gCabeca}>
        {tala && m.Tala && <mesh geometry={m.Tala.geometry} castShadow><meshStandardMaterial color="#f7f8f6" roughness={0.55} /></mesh>}
        {roxo > 0 && roxos.map((g, i) => (
          <mesh key={i} geometry={g} renderOrder={3}><meshBasicMaterial vertexColors transparent opacity={0.8 * roxo} depthWrite={false} toneMapped={false} /></mesh>
        ))}
      </group>
      </group>
    </>
  );
};

// ───────────── Zeca e Lupa ─────────────
const SEM_SKATE = ["Skate", "Base do truck", "Eixo", "Roda", "Rolamento"];
export const ZecaPorta22: React.FC<{ pos?: V3; rotY?: number; morphs?: Morphs; pose?: Pose; ik?: Ik }> = ({ pos = [PORTA.x, 0, PORTA.z + 0.1], rotY = 0.45, morphs, pose, ik }) => (
  <Cast3D id="zeca_v3" scale={1} position={pos} rotY={rotY} hide={SEM_SKATE} morphs={morphs} pose={pose} ik={ik} />
);
