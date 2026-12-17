// Ep. 06 (Apendicite), BLOCO 3 ("C3 · Quando inflama"): o apêndice isolado (BodyParts3D, orgaos-apendice.glb) e a FATIA
// (anel de corte) numa janela redonda de vidro de apoio. Usado nas cenas 11, 12 e 14.
//  - O apêndice inflama por MORPH (Apendice → Apendice_Inflamado, mesma malha) e muda de rosa para amarelo-claro (#f3d07f),
//    nunca vermelho. O ceco e o começo do cólon ascendente ficam no quadro como marco (de onde o tubinho sai).
//  - A fatia é feita aqui em código (o Fatia_* do GLB tem a luz como cilindro quase coplanar às tampas): um tubo curto, de
//    parede extrudada, inclinado para se ver a face do corte e um pouco da parede de fora. A parede engrossa e a luz estreita.
//    A "rachadura" (cena 12) é um entalhe fino na própria forma (sem linha solta por cima, sem líquido, sem pus).
// Eixos da vista iguais aos do Bloco 2 (B2Interior): o grupo gira −90° em X; tela x = esquerda do paciente (o lado DIREITO
// do Pipo fica à esquerda da tela), tela y = cranial, câmera na frente (+z).
import { ThreeCanvas } from "@remotion/three";
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type V3 = [number, number, number];
export const MENTA = "#5fe3b5";
export const ROSA = "#efa08d"; // cor do Apendice do BodyParts3D
export const AMARELO = "#f3d07f"; // Apendice_Inflamado (amarelo-claro)

/* ───────────── câmera ───────────── */
export type Cam = { position: V3; target: V3; fov: number };
export const CamFrente: React.FC<Cam> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position); camera.fov = fov; camera.near = 0.1; camera.far = 200;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Projeta um ponto da vista na tela (px). */
export const projeta = (p: V3, cam: Cam, w = 1080, h = 1920): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 200);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

/** Centro do apêndice no espaço da vista (X = gx, Y = gz, Z = −gy do GLB). */
export const AP: V3 = [0.208, -0.399, -0.357];
export const CECO: V3 = [-0.046, 0.005, -0.02];

/** Câmera em plano detalhe: o centro do apêndice cai no ponto (sx, sy) da tela, com `pxu` pixels por unidade. */
export const camPD = (sx: number, sy: number, pxu: number, fov = 30): Cam => {
  const d = 1920 / (2 * pxu * Math.tan(((fov / 2) * Math.PI) / 180));
  const tx = AP[0] - (sx - 540) / pxu;
  const ty = AP[1] + (sy - 960) / pxu;
  return { position: [tx, ty, AP[2] + d], target: [tx, ty, AP[2]], fov };
};

/* ───────────── órgãos ───────────── */
const MARCO = ["Ceco", "Colon_Ascendente"];
const c3 = (h: string) => new THREE.Color(h);

/**
 * `inflama` 0 = normal, 1 = inflamado (pode passar de 1 de leve: parede ainda mais grossa).
 * `cor` 0 = rosa, 1 = amarelo-claro. `pulso` 0..1 = brilho menta (o ÚNICO pulso de luz do vídeo, só na cena 11).
 */
export const OrgaosB3: React.FC<{ inflama: number; cor: number; pulso?: number; marco?: number }> = ({ inflama, cor, pulso = 0, marco = 1 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-apendice.glb"));
  const dados = useMemo(() => {
    const g = new THREE.Group();
    gltf.scene.updateMatrixWorld(true);
    let normal: THREE.BufferGeometry | null = null;
    let infl: THREE.BufferGeometry | null = null;
    const matMarco = new Map<string, THREE.MeshStandardMaterial>();
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nome = m.name.replace(/_\d+$/, "");
      const geo = m.geometry.clone();
      geo.applyMatrix4(m.matrixWorld);
      if (nome === "Apendice") normal = geo;
      else if (nome === "Apendice_Inflamado") infl = geo;
      else if (MARCO.includes(nome)) {
        const orig = m.material as THREE.MeshStandardMaterial;
        if (!matMarco.has(orig.uuid)) {
          const c = orig.clone();
          c.emissive.copy(c.color); c.emissiveIntensity = 0.42; c.roughness = 0.5;
          c.transparent = true; c.opacity = 1; c.depthWrite = true;
          matMarco.set(orig.uuid, c);
        }
        const mesh = new THREE.Mesh(geo, matMarco.get(orig.uuid)!);
        mesh.renderOrder = 4; mesh.frustumCulled = false;
        g.add(mesh);
      }
    });
    const A = normal as unknown as THREE.BufferGeometry;
    const B = infl as unknown as THREE.BufferGeometry;
    const pa = A.attributes.position as THREE.BufferAttribute;
    const pb = B.attributes.position as THREE.BufferAttribute;
    const mesmo = pa.count === pb.count;
    if (!mesmo) console.warn(`[bloco3] Apendice ${pa.count} x Apendice_Inflamado ${pb.count}: sem morph, usa escala`);
    const geo = A.clone();
    const matAp = new THREE.MeshStandardMaterial({ color: ROSA, roughness: 0.45, emissive: c3(ROSA), emissiveIntensity: 0.42, transparent: true, opacity: 1, depthWrite: true });
    const ap = new THREE.Mesh(geo, matAp);
    ap.renderOrder = 5; ap.frustumCulled = false;
    g.add(ap);
    return { g, geo, A, B, mesmo, matAp, matMarco: [...matMarco.values()] };
  }, [gltf]);

  // morph do apêndice (posições e normais)
  const { geo, A, B, mesmo, matAp } = dados;
  const P = geo.attributes.position as THREE.BufferAttribute;
  const N = geo.attributes.normal as THREE.BufferAttribute;
  const pa = A.attributes.position.array as ArrayLike<number>;
  const na = A.attributes.normal.array as ArrayLike<number>;
  if (mesmo) {
    const pb = B.attributes.position.array as ArrayLike<number>;
    const nb = B.attributes.normal.array as ArrayLike<number>;
    const arr = P.array as Float32Array;
    const nar = N.array as Float32Array;
    for (let i = 0; i < arr.length; i++) {
      arr[i] = pa[i] + (pb[i] - pa[i]) * inflama;
      nar[i] = na[i] + (nb[i] - na[i]) * Math.min(1, inflama);
    }
    P.needsUpdate = true; N.needsUpdate = true;
  }
  const corAp = c3(ROSA).lerp(c3(AMARELO), Math.min(1, Math.max(0, cor)));
  matAp.color.copy(corAp);
  matAp.emissive.copy(corAp).lerp(c3(MENTA), pulso);
  matAp.emissiveIntensity = 0.42 + 0.9 * pulso;
  for (const m of dados.matMarco) { m.opacity = marco; m.depthWrite = marco > 0.98; }
  const esc = mesmo ? 1 : 1 + 0.35 * inflama;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <group scale={esc}>
        <primitive object={dados.g} />
      </group>
    </group>
  );
};

export const Luzes: React.FC = () => (
  <>
    <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.1]} />
    <ambientLight intensity={0.3} />
    <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
    <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
    <directionalLight position={[3, 5, -9]} intensity={0.7} color="#5fe3b5" />
  </>
);

/* ───────────── fatia (anel de corte) ───────────── */
const SEG = 120;
/**
 * Contorno de fora com entalhe (rachadura) opcional: `racha` 0..1 = fração da parede que a rachadura atravessa.
 * O entalhe é um zigue-zague fino que entra pela parede a partir de fora, no ângulo `ang`.
 */
const contornoFora = (R: number, r: number, racha: number, ang: number) => {
  const pts: THREE.Vector2[] = [];
  const meia = 0.08; // meia-abertura do entalhe na borda (rad)
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    let d = a - ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (racha > 0.01 && Math.abs(d) < meia) {
      // dentro do entalhe: os pontos são inseridos de uma vez quando passamos pelo centro
      continue;
    }
    pts.push(new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R));
    // logo depois do lado de antes do entalhe, insere o zigue-zague
    const prox = ((i + 1) / SEG) * Math.PI * 2;
    let dp = prox - ang;
    dp = Math.atan2(Math.sin(dp), Math.cos(dp));
    if (racha > 0.01 && d < -meia && dp >= -meia) {
      // linha do meio em zigue-zague (u = 0 na borda de fora, 1 no fundo) e meia-largura que afina até quase zero
      const prof = (R - r) * 0.9 * racha;
      const U = [0, 0.25, 0.5, 0.75, 1];
      const C = [0, 0.035, -0.025, 0.03, 0.005];
      const W = U.map((u) => meia * (1 - u) * 0.7 + 0.028);
      W[0] = meia;
      const P = (u: number, aa: number) => {
        const rr = R - prof * u;
        return new THREE.Vector2(Math.cos(ang + aa) * rr, Math.sin(ang + aa) * rr);
      };
      for (let k = 0; k < U.length; k++) pts.push(P(U[k], C[k] - W[k]));
      for (let k = U.length - 1; k >= 0; k--) pts.push(P(U[k], C[k] + W[k]));
    }
  }
  return pts;
};

const corDaFatia = (cor: number) => ({
  lado: c3(ROSA).lerp(c3(AMARELO), cor),
  face: c3("#f8cbbb").lerp(c3("#f7e2a6"), cor),
  luz: c3("#7b4f58").lerp(c3("#86604f"), cor),
});

/** Tubo curto em corte. R = raio de fora, r = raio da luz (unidades da fatia). */
export const Fatia3D: React.FC<{ R: number; r: number; cor: number; racha?: number; pulso?: number }> = ({ R, r, cor, racha = 0, pulso = 0 }) => {
  const chave = `${R.toFixed(3)}|${r.toFixed(3)}|${racha.toFixed(3)}`;
  const geo = useMemo(() => {
    const fora = contornoFora(R, r, racha, Math.PI * 0.28);
    const forma = new THREE.Shape(fora);
    const furo = new THREE.Path(Array.from({ length: 72 }, (_, i) => {
      const a = -(i / 72) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    }));
    forma.holes.push(furo);
    const g = new THREE.ExtrudeGeometry(forma, { depth: 0.9, steps: 1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.018, bevelSegments: 3, curveSegments: 1 });
    // separa as paredes: de fora (material 1) e da luz (material 2)
    const lados = g.groups.find((x) => x.materialIndex === 1);
    if (lados) {
      const nFora = forma.extractPoints(1).shape.length;
      const nFuro = 72;
      const parteFora = Math.round((lados.count * nFora) / (nFora + nFuro) / 3) * 3;
      g.clearGroups();
      g.addGroup(0, lados.start, 0);
      g.addGroup(lados.start, parteFora, 1);
      g.addGroup(lados.start + parteFora, lados.count - parteFora, 2);
    }
    g.translate(0, 0, -0.45);
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
  const c = corDaFatia(cor);
  const brilho = (base: THREE.Color) => base.clone().lerp(c3(MENTA), pulso);
  return (
    <group rotation={[-0.42, 0.3, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial attach="material-0" color={c.face} emissive={brilho(c.face)} emissiveIntensity={0.3 + 0.8 * pulso} roughness={0.55} />
        <meshStandardMaterial attach="material-1" color={c.lado} emissive={brilho(c.lado)} emissiveIntensity={0.28 + 0.8 * pulso} roughness={0.45} />
        <meshStandardMaterial attach="material-2" color={c.luz} emissive={c.luz} emissiveIntensity={0.2} roughness={0.8} />
      </mesh>
    </group>
  );
};

/**
 * Janela redonda de vidro de apoio com a fatia dentro (cx, cy = centro em px; raio em px).
 * Etiqueta "EM CORTE" no alto da janela.
 */
export const JanelaFatia: React.FC<{ cx: number; cy: number; raio: number; o: number; R: number; r: number; cor: number; racha?: number; pulso?: number }> = ({ cx, cy, raio, o, R, r, cor, racha = 0, pulso = 0 }) => {
  if (o <= 0.01) return null;
  const D = Math.round(raio * 2);
  // a câmera de dentro mantém a fatia normal (R = 1) com ~30% do diâmetro e a inflamada grossa cabendo com folga
  const dist = 9.5;
  return (
    <div style={{ position: "absolute", left: cx - raio, top: cy - raio, width: D, height: D, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", border: `7px solid ${MENTA}`, boxShadow: `0 14px 36px rgba(0,0,0,.6), inset 0 0 40px rgba(95,227,181,${0.25 + 0.5 * pulso})`, background: "radial-gradient(circle at 42% 38%, #2c8a86 0%, #13585c 55%, #0a3c41 100%)" }}>
        <ThreeCanvas width={D} height={D} gl={{ alpha: true, antialias: true }}>
          <CamFrente position={[0, 0, dist]} target={[0, 0, 0]} fov={30} />
          <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.0]} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[-4, 6, 8]} intensity={1.6} color="#fff4e6" />
          <directionalLight position={[5, -2, 4]} intensity={0.45} color="#cfeee6" />
          <Fatia3D R={R} r={r} cor={cor} racha={racha} pulso={pulso} />
        </ThreeCanvas>
        {/* reflexo do vidro */}
        <div style={{ position: "absolute", left: "12%", top: "8%", width: "46%", height: "22%", borderRadius: "50%", background: "linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0))", transform: "rotate(-24deg)" }} />
      </div>
    </div>
  );
};
