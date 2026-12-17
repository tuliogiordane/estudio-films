// Ep. 13: o cérebro-mapa (hemisfério ESQUERDO do BodyParts3D, CC BY 4.0, © DBCLS; ver docs/licencas-modelos.md).
// GLB gerado por scripts/blender/cerebro_bp3d.py → public/modelos/cerebro13/cerebro-esquerdo.glb.
// Unidades do GLB: 1 = comprimento frente-trás do hemisfério. Eixos: x = face LATERAL esquerda (+x), y = cima, z = frente (nariz).
// Visto de +x, o hemisfério esquerdo aparece de lado: frente à direita da tela quando a câmera olha de +x com "up" = y.
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type V3 = [number, number, number];
export const AMARELO = "#ffd84a";
export const MENTA = "#5fe3b5";
export const TUMOR = "#8f7fa6";

/** Regiões que acendem (giros do BP3D): fala = giro frontal inferior (Broca), mover = giro pré-central, sentir = pós-central. */
export const REGIOES = { fala: "G_FrontalInf", mover: "G_PreCentral", sentir: "G_PosCentral" } as const;
export type Regiao = keyof typeof REGIOES;

export type ModoCerebro = "mapa" | "neutro" | "holo";

const COR = {
  mapa: { base: "#163a52", giro: "#2c6283", contorno: "#06151f" },
  neutro: { base: "#c9a493", giro: "#e4c6b2", contorno: "#5a3d36" },
  holo: { base: "#3fd0c0", giro: "#7af0e0", contorno: "#0b4a50" },
};

const useCerebroGLB = () => useLoader(GLTFLoader, staticFile("modelos/cerebro13/cerebro-esquerdo.glb"));

/** Ponto na SUPERFÍCIE LATERAL de um giro: raio vindo de +x na altura/profundidade dada (u,v ∈ 0..1 na caixa do giro:
 * u = trás→frente (z), v = baixo→cima (y)). Unidades do GLB. Devolve também a normal. */
export const usePontoNoGiro = (giro: string, u = 0.5, v = 0.5): { p: V3; n: V3 } => {
  const gltf = useCerebroGLB();
  return useMemo(() => {
    let alvo: THREE.Mesh | null = null;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name === giro) alvo = o as THREE.Mesh; });
    if (!alvo) return { p: [0, 0, 0] as V3, n: [1, 0, 0] as V3 };
    const m = alvo as THREE.Mesh;
    const box = new THREE.Box3().setFromObject(m);
    const y = box.min.y + (box.max.y - box.min.y) * v;
    const z = box.min.z + (box.max.z - box.min.z) * u;
    const rc = new THREE.Raycaster(new THREE.Vector3(2, y, z), new THREE.Vector3(-1, 0, 0));
    const mat = m.material as THREE.Material; const lado = mat.side; mat.side = THREE.DoubleSide;
    const hit = rc.intersectObject(m, false)[0];
    mat.side = lado;
    if (!hit) return { p: [box.max.x, y, z] as V3, n: [1, 0, 0] as V3 };
    const n = hit.face ? hit.face.normal.clone().transformDirection(m.matrixWorld) : new THREE.Vector3(1, 0, 0);
    return { p: [hit.point.x, hit.point.y, hit.point.z] as V3, n: [n.x, n.y, n.z] as V3 };
  }, [gltf, giro, u, v]);
};

/** Pontos fixos do episódio (u,v na caixa do giro). Mão = parte média-alta do pré-central ("botão da mão"). */
export const PONTOS = {
  fala: { giro: REGIOES.fala, u: 0.45, v: 0.55 },
  mao: { giro: REGIOES.mover, u: 0.5, v: 0.62 },
  sentir: { giro: REGIOES.sentir, u: 0.5, v: 0.6 },
  teste1: { giro: "G_FrontalMed", u: 0.35, v: 0.45 },
  teste2: { giro: "G_Supramarginal", u: 0.5, v: 0.5 },
  tumor: { giro: "G_FrontalMed", u: 0.62, v: 0.4 },
} as const;

/**
 * Cérebro-mapa. `acesas`: 0..1 por região (amarelo). `apaga`: 0..1 escurece tudo ("ainda não sabemos onde ficam").
 * `modo`: "mapa" (noite azul com giros em blocos), "neutro" (bege-rosado fosco, sem brilho), "holo" (holograma translúcido).
 * `espelho`: desenha também o hemisfério direito (espelho em x) — só para a maquete; anatomia "de vitrine", não exata.
 * `contorno`: linha escura de desenho (casca invertida).
 */
export const CerebroMapa: React.FC<{
  modo?: ModoCerebro;
  acesas?: Partial<Record<Regiao, number>>;
  apaga?: number;
  espelho?: boolean;
  contorno?: boolean;
  opacidade?: number;
  position?: V3;
  rotation?: V3;
  scale?: number;
}> = ({ modo = "mapa", acesas = {}, apaga = 0, espelho = false, contorno = true, opacidade = 1, position, rotation, scale = 1 }) => {
  const gltf = useCerebroGLB();
  const ak = JSON.stringify(acesas);
  const { cena, casca } = useMemo(() => {
    const c = COR[modo];
    const holo = modo === "holo";
    const cena = gltf.scene.clone(true);
    const casca = gltf.scene.clone(true);
    const regiaoDe = (nome: string) => (Object.keys(REGIOES) as Regiao[]).find((r) => REGIOES[r] === nome);
    cena.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const base = m.name === "Base";
      const r = regiaoDe(m.name);
      const luz = r ? (acesas[r] ?? 0) : 0;
      const cor = new THREE.Color(base ? c.base : c.giro).multiplyScalar(1 - 0.6 * apaga);
      cor.lerp(new THREE.Color(AMARELO), luz);
      m.material = new THREE.MeshStandardMaterial({
        color: cor,
        roughness: modo === "neutro" ? 0.92 : 0.6,
        metalness: 0,
        emissive: new THREE.Color(luz > 0 ? AMARELO : holo ? c.giro : "#000000"),
        emissiveIntensity: luz > 0 ? 0.32 * luz : holo ? 0.55 : 0,
        transparent: holo || opacidade < 1,
        opacity: (holo ? (base ? 0.55 : 0.82) : 1) * opacidade,
        depthWrite: !holo,
        side: THREE.FrontSide,
      });
      m.castShadow = !holo; m.receiveShadow = !holo;
    });
    // contorno de desenho: casca de faces de trás, um pouco maior, cor escura
    casca.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (m.name !== "Base") { m.visible = false; return; }
      m.material = new THREE.MeshBasicMaterial({ color: c.contorno, side: THREE.BackSide, transparent: opacidade < 1 || holo, opacity: (holo ? 0.5 : 1) * opacidade });
    });
    return { cena, casca };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gltf, modo, ak, apaga, opacidade]);
  const lados = espelho ? [1, -1] : [1];
  // no espelho, a linha média (face medial = menor x do hemisfério) vai para x = 0
  const meio = useMemo(() => (espelho ? -new THREE.Box3().setFromObject(gltf.scene).min.x : 0), [gltf, espelho]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {lados.map((s) => (
        <group key={s} scale={[s, 1, 1]} position={[s * meio, 0, 0]}>
          <primitive object={s === 1 ? cena : cena.clone(true)} />
          {contorno && <group scale={1.018}><primitive object={s === 1 ? casca : casca.clone(true)} /></group>}
        </group>
      ))}
    </group>
  );
};

/** Tumor em blocos: aglomerado cinza-arroxeado, irregular, encostado nas regiões sem sobrepor. `cresce` 0..1 (escala). */
export const TumorBlocos: React.FC<{ position: V3; normal?: V3; cresce?: number; tamanho?: number; contornoBranco?: number }> = ({ position, normal = [1, 0, 0], cresce = 1, tamanho = 0.075, contornoBranco = 0 }) => {
  const blocos = useMemo(() => {
    // posições fixas (sem aleatório no render): bolhas achatadas no plano da superfície
    const b: { p: V3; r: number }[] = [
      { p: [0, 0, 0], r: 1 }, { p: [0.05, 0.75, 0.5], r: 0.7 }, { p: [0, -0.6, 0.8], r: 0.62 }, { p: [0.04, -0.7, -0.65], r: 0.66 },
      { p: [0, 0.55, -0.85], r: 0.58 }, { p: [0.02, 0.1, 1.15], r: 0.5 }, { p: [0, 1.05, -0.1], r: 0.45 },
    ];
    return b;
  }, []);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...normal).normalize()), [normal]);
  const s = tamanho * Math.max(0.001, cresce);
  return (
    <group position={position} quaternion={q} scale={s}>
      {blocos.map((b, i) => (
        <mesh key={i} position={b.p} scale={[0.55 * b.r, b.r, b.r]} castShadow>
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color={TUMOR} roughness={0.8} flatShading />
        </mesh>
      ))}
      {contornoBranco > 0 && (
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.35, 0, 0]} renderOrder={5}>
          <torusGeometry args={[1.6, 0.06, 8, 64]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={contornoBranco} depthTest={false} />
        </mesh>
      )}
    </group>
  );
};

/** Contorno da cabeça (perfil esquerdo: nariz para +z, orelha), como linha de desenho num plano x = constante.
 * Coordenadas (z, y) em unidades do cérebro. */
const PERFIL: [number, number][] = [
  [-0.34, -0.76], [-0.36, -0.62], [-0.44, -0.46], [-0.56, -0.25], [-0.61, 0.0], [-0.56, 0.26], [-0.36, 0.43], [0, 0.49],
  [0.32, 0.43], [0.52, 0.27], [0.6, 0.08], [0.6, -0.06], [0.66, -0.16], [0.75, -0.27], [0.64, -0.32], [0.64, -0.4],
  [0.61, -0.45], [0.63, -0.5], [0.61, -0.6], [0.48, -0.67], [0.3, -0.66], [0.24, -0.76],
];
const ORELHA: [number, number][] = [[0.0, -0.22], [-0.11, -0.21], [-0.16, -0.31], [-0.13, -0.43], [-0.03, -0.46]];
const Linha: React.FC<{ pts: [number, number][]; x: number; cor: string; r: number; opacidade: number }> = ({ pts, x, cor, r, opacidade }) => {
  const geo = useMemo(() => {
    const curva = new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(x, y, z)));
    return new THREE.TubeGeometry(curva, 160, r, 8, false);
  }, [pts, x, r]);
  return <mesh geometry={geo}><meshBasicMaterial color={cor} transparent opacity={opacidade} /></mesh>;
};
export const ContornoCabeca: React.FC<{ x?: number; cor?: string; opacidade?: number; espessura?: number }> = ({ x = 0.25, cor = "#bfeee0", opacidade = 0.9, espessura = 0.008 }) => (
  // escala 0,86: cérebro (16 cm) / cabeça (~20 cm) ≈ 0,8 do comprimento
  <group scale={[1, 0.86, 0.86]} position={[0, 0.0, 0.02]}>
    <Linha pts={PERFIL} x={x} cor={cor} r={espessura} opacidade={opacidade} />
    <Linha pts={ORELHA} x={x} cor={cor} r={espessura} opacidade={opacidade} />
  </group>
);

/** Anel branco pequeno do toque do estímulo (sem clarão). `t` 0..1 abre e some. */
export const AnelToque: React.FC<{ position: V3; normal?: V3; t: number; raio?: number; cor?: string }> = ({ position, normal = [1, 0, 0], t, raio = 0.03, cor = "#ffffff" }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal).normalize()), [normal]);
  if (t <= 0 || t >= 1) return null;
  const r = raio * (0.4 + 0.8 * t);
  const p: V3 = [position[0] + normal[0] * 0.006, position[1] + normal[1] * 0.006, position[2] + normal[2] * 0.006];
  return (
    <mesh position={p} quaternion={q}>
      <ringGeometry args={[r * 0.78, r, 40]} />
      <meshBasicMaterial color={cor} transparent opacity={1 - t} side={THREE.DoubleSide} depthTest={false} />
    </mesh>
  );
};

/** Ponto aceso/marcado na superfície (amarelo) com halo. */
export const PontoMarcado: React.FC<{ position: V3; normal?: V3; brilho?: number; raio?: number; cor?: string }> = ({ position, normal = [1, 0, 0], brilho = 1, raio = 0.018, cor = AMARELO }) => {
  const p: V3 = [position[0] + normal[0] * 0.004, position[1] + normal[1] * 0.004, position[2] + normal[2] * 0.004];
  return (
    <group position={p}>
      <mesh><sphereGeometry args={[raio, 20, 14]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.6 + 0.8 * brilho} /></mesh>
      <mesh><sphereGeometry args={[raio * 2.2, 20, 14]} /><meshBasicMaterial color={cor} transparent opacity={0.22 * brilho} depthWrite={false} /></mesh>
    </group>
  );
};
