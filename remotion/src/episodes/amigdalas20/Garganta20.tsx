// Ep. 20: o fundo da boca dentro da lente, com as amígdalas SAINDO PELA BOCA (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição).
// Reaproveita public/modelos/amigdalas19/garganta.glb + garganta.json do Ep. 19 (língua, palato mole e úvula do BodyParts3D) SEM editar
// os arquivos do Ep. 19: o carregador e os materiais aqui são próprios.
// Feitos por nós: amígdalas mais realistas (amêndoa achatada, com criptas = covinhas), parede do fundo, céu da boca duro e a LOJA
// (o leito onde a amígdala ficava) lisa e fechada depois. Sem instrumento, sem corte à mostra, sem sangue: a amígdala desliza para o
// meio e para a frente, deitando-se (gira 90°) para passar no vão entre a língua e o céu da boca, sem atravessar nenhum dos dois.
// Uma de cada vez (a direita sai depois da esquerda): deitadas, as duas juntas se encostariam no meio.
// Folgas no vão (unidades do diorama): céu da boca duro desce até y≈0,074; a amígdala deitada vai de y−0,05 a y+0,05 em torno do caminho.
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { G19 } from "../amigdalas19/Garganta";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

const COR = { lingua: "#e58f8f", palato: "#efb0aa", fundo: "#c97d7f", amigdala: "#e8a59c", loja: "#f0b8b0" };

const Pecas20: React.FC = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/amigdalas19/garganta.glb"));
  const mats = useMemo(() => ({
    Lingua: tecido({ cor: COR.lingua, brilho: 0.22, umido: 0.6 }),
    Palato: tecido({ cor: COR.palato, brilho: 0.22, umido: 0.6 }),
    Uvula: tecido({ cor: COR.palato, brilho: 0.25, umido: 0.6 }),
  }), []);
  const meshes = useMemo(() => {
    const out: THREE.Mesh[] = [];
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name in mats) out.push(o as THREE.Mesh); });
    return out;
  }, [gltf, mats]);
  return <>{meshes.map((m) => <mesh key={m.name} geometry={m.geometry} material={(mats as Record<string, THREE.Material>)[m.name]} position={m.position} renderOrder={20} />)}</>;
};

/** Amígdala realista (feita por nós): amêndoa (mais alta que larga, achatada de frente para trás), com 9 criptas (covinhas suaves). */
const useAmendoa = () => useMemo(() => {
  const g = new THREE.SphereGeometry(0.1, 48, 36);
  const p = g.attributes.position as THREE.BufferAttribute;
  const criptas: V3[] = [[0.3, 0.5, 0.8], [-0.35, 0.35, 0.85], [0.05, 0.1, 1], [0.45, -0.2, 0.85], [-0.4, -0.3, 0.85], [0.1, -0.6, 0.78], [-0.1, 0.75, 0.65], [0.6, 0.15, 0.75], [-0.6, 0.05, 0.78]];
  const cs = criptas.map((c) => new THREE.Vector3(...c).normalize());
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    let k = 1 + 0.06 * Math.sin(n.y * 9) * 0.3; // leve ondulação
    for (const c of cs) { const d = n.distanceTo(c); if (d < 0.22) k -= 0.075 * (1 - d / 0.22) ** 2; }
    // ponta de baixo um pouco mais fina (amêndoa)
    const afina = 1 - 0.18 * Math.max(0, -n.y) ** 2;
    p.setXYZ(i, v.x * k * afina, v.y * k, v.z * k * afina);
  }
  g.computeVertexNormals();
  return g;
}, []);

/** Posição de repouso de cada amígdala (igual ao Ep. 19: entre os arcos do palato, na altura da ponta da úvula). */
export const AMIG20: V3[] = [[G19.amigdalaE[0] * 0.92, -0.05, -0.05], [G19.amigdalaD[0] * 0.92, -0.05, -0.05]];
const ESC: V3 = [0.52, 0.92, 0.42];

/** Caminho de saída (no espaço do diorama, 1 = 100 mm): do leito para o meio, sobe para o vão entre a língua e o céu da boca e sai
 * pela frente da boca. `lado` = 1 (esquerda do paciente) ou −1. */
const caminho = (lado: 1 | -1) => new THREE.CatmullRomCurve3([
  new THREE.Vector3(...AMIG20[lado === 1 ? 0 : 1]),
  new THREE.Vector3(lado * 0.125, -0.01, 0.03),
  new THREE.Vector3(lado * 0.11, 0.012, 0.3),
  new THREE.Vector3(lado * 0.11, 0.025, 0.62),
  new THREE.Vector3(lado * 0.14, 0.04, 1.25),
]);

export type EstadoBoca = {
  /** 0 = amígdalas no lugar · 1 = saíram pela boca (fora do quadro). Cada lado pode ter fase própria. */
  saiE?: number; saiD?: number;
  /** leito liso e fechado (0..1): aparece onde a amígdala estava */
  loja?: number;
  /** contorno menta nas amígdalas */
  acende?: number;
  /** pulso único de luz no leito fechado */
  pulso?: number;
};

export const BocaSaida: React.FC<EstadoBoca> = ({ saiE = 0, saiD = 0, loja = 0, acende = 0, pulso = 0 }) => {
  const geo = useAmendoa();
  const zFundo = -0.22;
  const cams = useMemo(() => [caminho(1), caminho(-1)], []);
  const matA = useMemo(() => tecido({ cor: COR.amigdala, brilho: 0.2, umido: 0.6 }), []);
  matA.emissive = new THREE.Color(COR.amigdala).lerp(new THREE.Color(MENTA), clamp01(acende));
  matA.emissiveIntensity = mix(0.15, 0.7, clamp01(acende));
  const matL = useMemo(() => tecido({ cor: COR.loja, brilho: 0.25, umido: 0.7 }), []);
  matL.emissive = new THREE.Color(MENTA); matL.emissiveIntensity = 0.5 * clamp01(pulso);
  return (
    <group>
      {/* parede do fundo da garganta e céu da boca duro (feitos por nós; iguais ao Ep. 19) */}
      <mesh position={[0, -0.02, zFundo]} scale={[1, 1.25, 0.35]}>
        <sphereGeometry args={[0.42, 48, 32, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <meshStandardMaterial color={COR.fundo} roughness={0.55} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -0.04, zFundo - 0.02]}><circleGeometry args={[0.5, 48]} /><meshStandardMaterial color={COR.fundo} roughness={0.6} /></mesh>
      <mesh position={[0, 0.2, 0.32]} rotation={[0.25, 0, 0]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.36, 40, 24, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <meshStandardMaterial color={COR.palato} roughness={0.5} side={THREE.BackSide} />
      </mesh>
      <Pecas20 />
      {/* leito (loja) liso e fechado: uma almofadinha rasa no lugar de cada amígdala */}
      {loja > 0 && AMIG20.map((p, i) => (
        <mesh key={`l${i}`} geometry={geo} material={matL} position={[p[0] * 1.04, p[1], p[2] - 0.025]} scale={[0.4 * loja, 0.78, 0.14]} rotation={[0, 0, (i === 0 ? 1 : -1) * 0.15]} renderOrder={17} />
      ))}
      {[saiE, saiD].map((s, i) => {
        const k = clamp01(s);
        if (k >= 0.999) return null;
        const lado = i === 0 ? 1 : -1;
        const pos = cams[i].getPointAt(k);
        // deita-se (gira em z) e vira de frente para o caminho logo que deixa o leito
        const deita = clamp01((k - 0.05) / 0.3);
        return (
          <group key={i} position={pos} rotation={[0.35 * deita, 0, lado * (0.15 + (Math.PI / 2 - 0.15) * deita)]}>
            <mesh geometry={geo} material={matA} scale={ESC} renderOrder={18} />
            {acende > 0.05 && k < 0.05 && (
              <mesh position={[0, 0, 0.06]} scale={[0.72, 1.12, 1]} renderOrder={40}>
                <ringGeometry args={[0.075, 0.088, 48]} /><meshBasicMaterial color={MENTA} transparent opacity={acende} depthTest={false} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};
