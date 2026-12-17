// Ep. 13: sala da craniotomia acordada. Reaproveita o centro cirúrgico do kit (cenario_centro_v1, a mesma mesa do Ep. 07 v2)
// e acrescenta: apoio de cabeça em gel, apoio de braço à frente do peito, travesseiro entre os joelhos, manta, a TENDA de pano
// azul (o pano que divide os dois mundos) com o arco de metal, e o Nico deitado sobre o lado DIREITO.
// Unidades: METROS DA SALA (iguais às do GLB do cenário); o pai aplica CAST_SCALE ao grupo do elenco/adereços.
// Orientação: cabeça do Nico para -x da sala, rosto para +z (lado da câmera), lado ESQUERDO do corpo para cima (+y).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import type { V3 } from "./Cerebro";

export const AVENTAL = "#a9cfe3"; // brand/cast.json (avental de paciente)
export const PANO = "#3b9fc8"; // azul do campo (mesmo tom do Ep. 07 v2)
export const PANO_ESCURO = "#2a7fa6";
export const MANTA = "#8fd0e8";
export const GEL = "#5fb7c9";

/** Mesa (do cenário): tampo em y = MESA; a cabeceira usada é a ponta -x (TblLeg). */
export const MESA = 0.97;
export const NICO_ESC = 1.0;
/** Centro do corpo (eixo da coluna) acima do tampo: meia largura dos ombros do nico_v4 (0,26) + colchão (0,04), afundando um pouco. */
export const EIXO_Y = MESA + 0.29;
/** Topo da cabeça na sala (x). */
export const TOPO_X = -0.74;
const ALTURA = 1.812 * NICO_ESC;

/** Centro aproximado da cabeça (metros da sala) e a face lateral esquerda (o "teto" da cabeça, onde é a cirurgia). */
// nico_v4: cabeça 0,30 (largura) × 0,31 (altura) × 0,28 (fundo), centro a 1,62 m dos pés; topo do cabelo a ~1,81 m.
export const CABECA: V3 = [TOPO_X + ALTURA - 1.62 * NICO_ESC, EIXO_Y, 0];
/** Face lateral esquerda da cabeça (virada para cima): onde fica a área da cirurgia. */
export const CABECA_TOPO_LATERAL: V3 = [CABECA[0], EIXO_Y + 0.15, 0];

/** Pose deitado de lado (posição lateral). Eixos dos ossos como no Cast3D (ver blender/README.md). */
export const POSE_LADO: Pose = {
  "thigh.L": [-38, 0, 2], "thigh.R": [-24, 0, -2],
  "shin.L": [58, 0, 0], "shin.R": [44, 0, 0],
  "foot.L": [-10, 0, 0], "foot.R": [-10, 0, 0],
  // braço DIREITO (de baixo) para a frente do peito, sobre o apoio; cotovelo dobrado
  "upperarm.R": [-78, 0, -8], "forearm.R": [-42, 0, 0], "hand.R": [0, 0, 0],
  // braço ESQUERDO (de cima) descansando sobre o quadril
  "upperarm.L": [-18, 0, -4], "forearm.L": [-38, 0, 0],
  head: [6, 0, 0],
};

/** Nico deitado sobre o lado direito. `punho` = graus do movimento do punho direito (0..15, só humano). */
export const NicoDeitado: React.FC<{ morphs?: Morphs; pose?: Pose; punho?: number; hide?: string[] }> = ({ morphs, pose, punho = 0, hide = [] }) => (
  <group position={[TOPO_X + ALTURA, EIXO_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
    <Cast3D
      id="nico_v4"
      scale={NICO_ESC}
      rotY={0}
      lift={0.35}
      tint={{ shirt_v2: AVENTAL, pants_v2: AVENTAL, shirt_hem: AVENTAL, collar: AVENTAL, placket: AVENTAL, button: AVENTAL }}
      liso={["shirt_v2", "pants_v2"]}
      hide={hide}
      morphs={morphs}
      pose={{ ...POSE_LADO, ...pose, "hand.R": [0, 0, -punho] }}
    />
  </group>
);

/** Apoios: anel de gel sob a cabeça, apoio de braço à frente do peito e manta nas pernas (cobre o travesseiro dos joelhos). */
export const Apoios: React.FC<{ manta?: boolean }> = ({ manta = true }) => (
  <group>
    {/* colchão fino da mesa */}
    <mesh position={[0.3, MESA + 0.02, 0]} receiveShadow castShadow><boxGeometry args={[2.0, 0.04, 0.54]} /><meshStandardMaterial color="#dbe7f7" roughness={0.8} /></mesh>
    {/* apoio de cabeça: almofada de gel em ferradura + bloco */}
    <mesh position={[CABECA[0], MESA + 0.06, 0]} receiveShadow castShadow><boxGeometry args={[0.3, 0.04, 0.3]} /><meshStandardMaterial color="#cfe3ea" roughness={0.7} /></mesh>
    <mesh position={[CABECA[0], EIXO_Y - 0.15 - 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
      <torusGeometry args={[0.08, 0.035, 14, 32]} /><meshStandardMaterial color={GEL} roughness={0.35} />
    </mesh>
    {/* coluna do gel até o bloco */}
    <mesh position={[CABECA[0], (MESA + 0.08 + EIXO_Y - 0.2) / 2, 0]}><cylinderGeometry args={[0.05, 0.06, EIXO_Y - 0.2 - MESA - 0.08, 16]} /><meshStandardMaterial color="#cfe3ea" roughness={0.7} /></mesh>
    {/* apoio de braço: tábua acolchoada saindo para a frente do peito (+z) */}
    <group position={[TOPO_X + 0.5, MESA + 0.08, 0.42]}>
      <mesh receiveShadow castShadow><boxGeometry args={[0.46, 0.05, 0.22]} /><meshStandardMaterial color="#cfe3ea" roughness={0.75} /></mesh>
      <mesh position={[0, -0.12, -0.05]}><cylinderGeometry args={[0.015, 0.015, 0.2, 8]} /><meshStandardMaterial color="#aeb8bf" metalness={0.5} roughness={0.4} /></mesh>
    </group>
    {manta && (
      <mesh position={[TOPO_X + 1.38, MESA + 0.2, 0.1]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.25]} castShadow receiveShadow>
        <capsuleGeometry args={[0.17, 0.62, 10, 24]} /><meshStandardMaterial color={MANTA} roughness={0.95} />
      </mesh>
    )}
  </group>
);

/** Faixa de pano: varre um perfil (z, y) ao longo de x (de x0 a x1). Perfil suavizado por Catmull-Rom. */
const faixa = (perfil: [number, number][], x0: number, x1: number, n = 48) => {
  const curva = new THREE.CatmullRomCurve3(perfil.map(([z, y]) => new THREE.Vector3(0, y, z)));
  const pts = curva.getPoints(n);
  const pos: number[] = []; const idx: number[] = []; const uv: number[] = [];
  pts.forEach((p, i) => {
    pos.push(x0, p.y, p.z, x1, p.y, p.z); uv.push(0, i / n, 1, i / n);
    if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

/** Tenda de pano: cobre o alto da cabeça (lado da cirurgia) e avança em toldo por cima do rosto até o arco de metal.
 * Visto do lado do rosto (um pouco de cima), o espectador vê o Nico SOB o toldo; de cima, só pano azul com a janela do campo.
 * `janela` 0..1 acende a janela (onde a grua "atravessa" para o mapa). `balanco` = leve ondulação (graus). */
export const Tenda: React.FC<{ janela?: number; balanco?: number; arco?: boolean; avanco?: number }> = ({ janela = 0, balanco = 0, arco = true, avanco = 0.6 }) => {
  const x0 = TOPO_X - 0.18, x1 = TOPO_X + 0.62; // do além do topo da cabeça até os ombros
  const [cx, cy, cz] = CABECA;
  // perfil relativo ao centro da cabeça: atrás da cabeça desce até a mesa; por cima; e na frente vai até o arco
  const perfil = useMemo(() => faixa([
    [cz - 0.3, MESA + 0.03 - cy], [cz - 0.29, 0.1], [cz - 0.19, 0.28], [cz, 0.34], [cz + avanco * 0.33, 0.37], [cz + avanco * 0.67, 0.37],
    [cz + avanco * 0.92, 0.33], [cz + avanco, 0.27],
  ].map(([z, y]) => [z, y + cy] as [number, number]), x0, x1), [cy, cz, x0, x1, avanco]);
  return (
    <group rotation={[(balanco * Math.PI) / 180, 0, 0]}>
      <mesh geometry={perfil} castShadow receiveShadow>
        <meshStandardMaterial color={PANO} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {/* bainha mais escura na borda do toldo */}
      <mesh position={[(x0 + x1) / 2, cy + 0.27, cz + avanco]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, x1 - x0, 8]} /><meshStandardMaterial color={PANO_ESCURO} roughness={0.9} /></mesh>
      {/* janela do campo (vista de cima): anel mais escuro e o "vidro" que acende */}
      <group position={[cx, cy + 0.39, cz + 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh><ringGeometry args={[0.085, 0.11, 40]} /><meshStandardMaterial color={PANO_ESCURO} roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0, 0.001]}><circleGeometry args={[0.085, 40]} /><meshStandardMaterial color="#0b3a44" emissive="#5fe3b5" emissiveIntensity={0.9 * janela} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* arco de metal na frente do rosto, preso dos dois lados da mesa, segurando a borda do toldo */}
      {arco && (
        <group position={[cx + 0.1, cy - 0.1, cz + avanco - 0.04]}>
          <mesh><torusGeometry args={[0.4, 0.011, 10, 48, Math.PI]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.35} /></mesh>
          {[-0.4, 0.4].map((dx) => (
            <mesh key={dx} position={[dx, (MESA - (cy - 0.1)) / 2, 0]}><cylinderGeometry args={[0.011, 0.011, cy - 0.1 - MESA, 8]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.35} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** Centro cirúrgico do kit (sem as luminárias quando a câmera sobe para o zenital). */
export const SalaCenario: React.FC<{ semLuminarias?: boolean }> = ({ semLuminarias }) => (
  <Cenario3D
    id="cenario_centro_v1"
    hide={["Ceiling", "CeilPanel", "TblSideRail", "TowerCable", "ArmBoard", ...(semLuminarias ? ["Lamp"] : [])]}
  />
);
