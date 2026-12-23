// Ep. 19: o que aparece DENTRO da lente (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição).
// Modelo: public/modelos/amigdalas19/garganta.glb + garganta.json, gerados por scripts/blender/lote_18_19_11_bp3d.py (amigdalas19).
// Espaço do diorama: 1 unidade = 100 mm; x = esquerda do paciente, y = cima, z = frente; úvula na origem.
// Peças BodyParts3D: Lingua, Palato (palato mole, as duas metades do meio), Uvula. A Mandibula está no GLB mas não é usada
// (de lado, o osso cobria a garganta).
// Feitos por nós (o BodyParts3D 4.0 não tem amígdala palatina nem a mucosa da garganta): as duas amígdalas, a parede do fundo da garganta, o céu da boca duro, a moldura dos lábios e, no perfil, o caminho do ar (nariz → garganta)
// e o fio menta. Tons suaves, sem placas, sem vermelhão, sem sangue.
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/amigdalas19/garganta.json";
import { TuboTecido } from "../rim14/Anatomia";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

export const G19 = dados as unknown as Record<"uvula" | "uvulaPonta" | "amigdalaE" | "amigdalaD" | "linguaFundo" | "linguaPonta" | "linguaTopo" | "palatoFrente" | "palatoTras", V3> & { larguraPalato: number };

const COR = { mucosa: "#e9a3a0", lingua: "#e58f8f", palato: "#efb0aa", fundo: "#c97d7f", amigdala: "#e7a09a", osso: "#efe3c8", labio: "#d98282", dente: "#fbfaf4" };

const Pecas: React.FC<{ nomes: string[]; op?: Record<string, number> }> = ({ nomes, op = {} }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/amigdalas19/garganta.glb"));
  const mats = useMemo(() => ({
    Lingua: tecido({ cor: COR.lingua, brilho: 0.22, umido: 0.6 }),
    Palato: tecido({ cor: COR.palato, brilho: 0.22, umido: 0.6 }),
    Uvula: tecido({ cor: COR.palato, brilho: 0.25, umido: 0.6 }),
    Mandibula: new THREE.MeshStandardMaterial({ color: COR.osso, roughness: 0.6, transparent: true, opacity: 0.35, depthWrite: false }),
  }), []);
  const meshes = useMemo(() => {
    const out: THREE.Mesh[] = [];
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && nomes.includes(o.name)) out.push(o as THREE.Mesh); });
    return out;
  }, [gltf, nomes]);
  return (
    <>
      {meshes.map((m) => {
        const mat = (mats as Record<string, THREE.Material>)[m.name];
        if (op[m.name] !== undefined) { mat.opacity = op[m.name]; mat.transparent = true; }
        return <mesh key={m.name} geometry={m.geometry} material={mat} position={m.position} renderOrder={m.name === "Mandibula" ? 5 : 20} />;
      })}
    </>
  );
};

/** Amígdala (feita por nós): elipsoide macio, superfície com criptas suaves (sulcos), acende em menta com `acende`. */
const Amigdala: React.FC<{ pos: V3; lado: 1 | -1; acende: number; tamanho?: number }> = ({ pos, lado, acende, tamanho = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.1, 40, 28);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      const k = 1 - 0.06 * Math.max(0, Math.sin(v.x * 90 + v.y * 70) * Math.sin(v.y * 110));
      p.setXYZ(i, v.x * k, v.y * k, v.z * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => tecido({ cor: COR.amigdala, brilho: 0.2, umido: 0.6 }), []);
  mat.emissive = new THREE.Color(COR.amigdala).lerp(new THREE.Color(MENTA), clamp01(acende));
  mat.emissiveIntensity = mix(0.2, 0.75, clamp01(acende));
  return <mesh geometry={geo} material={mat} position={pos} scale={[0.55 * tamanho, 0.95 * tamanho, 0.5 * tamanho]} rotation={[0, 0, lado * 0.15]} renderOrder={18} />;
};

/** Posição das amígdalas (feitas por nós): de cada lado da garganta, na altura da ponta da úvula, logo atrás dos arcos do palato
 * (a largura vem do palato do BodyParts3D, gravada no JSON). */
const AMIG: V3[] = [[G19.amigdalaE[0] * 0.92, -0.05, -0.05], [G19.amigdalaD[0] * 0.92, -0.05, -0.05]];

/** Vista de FRENTE, boca aberta (POV da Lupa): língua embaixo, céu da boca em cima, úvula no meio, uma amígdala de cada lado. */
export const BocaAberta: React.FC<{ acende?: number }> = ({ acende = 0 }) => {
  const zFundo = -0.22;
  const a = clamp01(acende);
  return (
    <group>
      {/* parede do fundo da garganta (feita por nós): concha rosa mais escura */}
      <mesh position={[0, -0.02, zFundo]} scale={[1, 1.25, 0.35]}>
        <sphereGeometry args={[0.42, 48, 32, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <meshStandardMaterial color={COR.fundo} roughness={0.55} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -0.04, zFundo - 0.02]}><circleGeometry args={[0.5, 48]} /><meshStandardMaterial color={COR.fundo} roughness={0.6} /></mesh>
      {/* céu da boca duro (feito por nós), à frente do palato mole */}
      <mesh position={[0, 0.2, 0.32]} rotation={[0.25, 0, 0]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.36, 40, 24, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <meshStandardMaterial color={COR.palato} roughness={0.5} side={THREE.BackSide} />
      </mesh>
      <Pecas nomes={["Lingua", "Palato", "Uvula"]} />
      {/* amígdalas, uma de cada lado, entre os arcos */}
      {AMIG.map((p, i) => <Amigdala key={i} pos={p} lado={i === 0 ? 1 : -1} acende={a} />)}
      {a > 0.05 && AMIG.map((p, i) => (
        <mesh key={i} position={[p[0], p[1], p[2] + 0.06]} scale={[0.75, 1.15, 1]} renderOrder={40}>
          <ringGeometry args={[0.075, 0.088, 48]} /><meshBasicMaterial color={MENTA} transparent opacity={a} depthTest={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Vista de PERFIL (corte no meio da cabeça), voltada para a direita da tela: caminho do ar do nariz à garganta.
 * `aperta` 0..1 estreita a passagem atrás da língua (amígdala grande + língua para trás ao deitar); `fio` 0..1 = fase do ar;
 * `pausa` 0..1 para o fio (pausa na respiração, suave). */
export const PerfilGarganta: React.FC<{ aperta?: number; fio?: number; pausa?: number }> = ({ aperta = 0, fio = 0.5, pausa = 0 }) => {
  const ap = clamp01(aperta);
  // caminho do ar no espaço do diorama: nariz (frente, alto) → atrás do palato → atrás da língua → para baixo (traqueia)
  const ar: V3[] = [[0, 0.55, 0.85], [0, 0.5, 0.35], [0, 0.32, -0.12], [0, 0.05, -0.2 + 0.06 * ap], [0, -0.25, -0.2 + 0.07 * ap], [0, -0.7, -0.16]];
  const n = 14, fase = fio % 1, para = clamp01(pausa);
  return (
    <group>
      {/* parede de trás da garganta (faringe), feita por nós */}
      <TuboTecido pts={[[0, 0.6, -0.3], [0, 0.3, -0.34], [0, -0.05, -0.33], [0, -0.4, -0.3], [0, -0.8, -0.27]]} r={0.06} cor={COR.fundo} />
      {/* céu da boca duro (faixa até o nariz) */}
      <TuboTecido pts={[[0, 0.28, 0.75], [0, 0.3, 0.45], [0, 0.27, 0.15]]} r={0.04} cor={COR.palato} />
      {/* palato mole de perfil (feito por nós, na forma do BodyParts3D): desce do céu da boca até a úvula */}
      <TuboTecido pts={[[0, 0.27, 0.15], [0, 0.2, 0.07], [0, 0.09, 0.02], [0, 0.03, 0.0]]} r={0.035} cor={COR.palato} />
      {/* nariz: teto da passagem de ar */}
      <TuboTecido pts={[[0, 0.62, 0.8], [0, 0.66, 0.4], [0, 0.6, 0.0], [0, 0.6, -0.3]]} r={0.035} cor={COR.mucosa} />
      <Pecas nomes={["Lingua", "Uvula"]} />
      {/* amígdala (na parede lateral, vista através): maior quando aperta */}
      <Amigdala pos={[-0.05, -0.08, -0.07]} lado={1} acende={0.3} tamanho={mix(0.8, 1.15, ap)} />
      {/* fio menta do ar: tracinhos correndo por cima de tudo (o corte é no meio da cabeça: nada tapa o caminho do ar);
          na pausa, param e esmaecem */}
      {Array.from({ length: n }, (_, i) => {
        const t0 = (i / n + fase * (1 - para)) % 1;
        return <Traco key={i} pts={curvaTrecho(ar, Math.max(0, t0 - 0.04), t0)} opacidade={mix(1, 0.35, para)} />;
      })}
    </group>
  );
};

const Traco: React.FC<{ pts: V3[]; opacidade: number }> = ({ pts, opacidade }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 8, 0.016, 8, false), [pts]);
  return <mesh geometry={geo} renderOrder={80}><meshBasicMaterial color={MENTA} transparent opacity={opacidade} depthTest={false} toneMapped={false} /></mesh>;
};

/** Trecho [a, b] (0..1) de uma polilinha suave (Catmull-Rom). */
const curvaTrecho = (pts: V3[], a: number, b: number): V3[] => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return Array.from({ length: 5 }, (_, i) => c.getPointAt(Math.min(1, a + ((b - a) * i) / 4)).toArray() as V3);
};

/** Moldura dos lábios e dentes (feita por nós) para a boca aberta, vista de frente; fica na frente de tudo. */
export const Labios: React.FC = () => (
  <group position={[0, 0, 0.95]}>
    <mesh scale={[1, 0.82, 0.5]}><torusGeometry args={[0.5, 0.11, 24, 64]} /><meshStandardMaterial color={COR.labio} roughness={0.45} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const x = -0.31 + i * 0.088;
      return <mesh key={i} position={[x, 0.33 - Math.abs(x) * 0.15, -0.04]} scale={[1, 1.1, 0.6]}><boxGeometry args={[0.075, 0.08, 0.06]} /><meshStandardMaterial color={COR.dente} roughness={0.3} /></mesh>;
    })}
  </group>
);
