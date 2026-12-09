// Ep. 06 (Apendicite), cena 1: parque em blocos no estilo do canal (caminho claro, grama menta, árvores de copa redonda, banco).
// Medidas em metros, na escala dos GLB do elenco (Zeca ~1,95). O caminho corre ao longo de z; o elenco anda para +z (para a câmera).
// Para o travelling, o parque inteiro desliza para -z (`avanco`) e o elenco e a câmera ficam perto da origem: a parallax é 3D de verdade.
import React from "react";

type V3 = [number, number, number];

export const PARQUE = {
  ceu: "#5fb4b4",
  grama: "#8fd9b6",
  gramaEscura: "#6cc39d",
  caminho: "#efe3c8",
  borda: "#d8c7a3",
  tronco: "#8a5a3c",
  copa: ["#4fbf8f", "#3fae86", "#62cf9a"],
  bancoMadeira: "#e0a457",
  bancoFerro: "#2f8f95",
};

const M: React.FC<{ c: string; e?: number; r?: number }> = ({ c, e = 0.22, r = 0.85 }) => (
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={r} />
);

/** Árvore de bloco: tronco cilíndrico e copa de 3 esferas sobrepostas. */
const Arvore: React.FC<{ p: V3; h?: number; k?: number }> = ({ p, h = 1, k = 0 }) => {
  const c = PARQUE.copa;
  return (
    <group position={p} scale={h}>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.18, 1.8, 20]} /><M c={PARQUE.tronco} /></mesh>
      <mesh position={[0, 2.35, 0]} castShadow receiveShadow><sphereGeometry args={[0.95, 32, 24]} /><M c={c[k % 3]} /></mesh>
      <mesh position={[0.55, 2.0, 0.2]} castShadow receiveShadow><sphereGeometry args={[0.62, 28, 20]} /><M c={c[(k + 1) % 3]} /></mesh>
      <mesh position={[-0.5, 2.1, -0.15]} castShadow receiveShadow><sphereGeometry args={[0.68, 28, 20]} /><M c={c[(k + 2) % 3]} /></mesh>
    </group>
  );
};

/** Arbusto baixo (duas esferas achatadas). */
const Arbusto: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={[s, s * 0.75, s]}>
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow><sphereGeometry args={[0.42, 24, 16]} /><M c={PARQUE.copa[1]} /></mesh>
    <mesh position={[0.38, 0.22, 0.05]} castShadow receiveShadow><sphereGeometry args={[0.3, 20, 14]} /><M c={PARQUE.copa[2]} /></mesh>
  </group>
);

/** Banco de praça: 3 ripas de assento, 2 de encosto, pés de ferro menta-escuro. Frente para +x local. */
const Banco: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((i) => (
      <mesh key={`a${i}`} position={[0.12 - i * 0.14, 0.48, 0]} castShadow receiveShadow><boxGeometry args={[0.12, 0.05, 1.6]} /><M c={PARQUE.bancoMadeira} /></mesh>
    ))}
    {[0, 1].map((i) => (
      <mesh key={`e${i}`} position={[-0.2, 0.68 + i * 0.17, 0]} rotation={[0, 0, 0.18]} castShadow receiveShadow><boxGeometry args={[0.05, 0.12, 1.6]} /><M c={PARQUE.bancoMadeira} /></mesh>
    ))}
    {[-0.65, 0.65].map((z) => (
      <group key={z} position={[0, 0, z]}>
        <mesh position={[0, 0.23, 0]} castShadow><boxGeometry args={[0.42, 0.46, 0.06]} /><M c={PARQUE.bancoFerro} e={0.25} /></mesh>
        <mesh position={[-0.2, 0.68, 0]} rotation={[0, 0, 0.18]} castShadow><boxGeometry args={[0.06, 0.45, 0.06]} /><M c={PARQUE.bancoFerro} e={0.25} /></mesh>
      </group>
    ))}
  </group>
);

/** Poste de luz de praça (esfera branca no alto). */
const Poste: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.04, 0.06, 2.8, 14]} /><M c={PARQUE.bancoFerro} e={0.25} /></mesh>
    <mesh position={[0, 2.9, 0]}><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color="#fffbe8" emissive="#fffbe8" emissiveIntensity={0.9} /></mesh>
  </group>
);

/** Florzinha (caule curto + miolo amarelo) para dar textura à grama e mostrar o movimento. */
const Flor: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.008, 0.008, 0.14, 6]} /><M c="#3fae86" /></mesh>
    <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.04, 12, 8]} /><M c={c} e={0.35} /></mesh>
  </group>
);

const LARG = 1.7; // largura do caminho
const Z0 = -40;
const Z1 = 14;

// pseudo-aleatório fixo (o quadro tem que ser igual em todo render)
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const FLORES = Array.from({ length: 90 }, (_, i) => {
  const lado = i % 2 ? 1 : -1;
  return { p: [lado * (LARG / 2 + 0.25 + rnd(i) * 3.2), 0, Z0 + 2 + rnd(i + 99) * (Z1 - Z0 - 4)] as V3, c: ["#ffd84a", "#ffffff", "#f6a5c0"][i % 3] };
});

/** O parque. `avanco` (m) = quanto o elenco já andou; o mundo desliza para trás na mesma medida. */
export const Parque: React.FC<{ avanco: number }> = ({ avanco }) => (
  <group position={[0, 0, -avanco]}>
    {/* grama */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (Z0 + Z1) / 2]} receiveShadow><planeGeometry args={[60, Z1 - Z0]} /><M c={PARQUE.grama} e={0.18} r={1} /></mesh>
    {/* caminho com placas (as juntas mostram o deslocamento) */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, (Z0 + Z1) / 2]} receiveShadow><planeGeometry args={[LARG, Z1 - Z0]} /><M c={PARQUE.caminho} e={0.2} r={1} /></mesh>
    {Array.from({ length: Math.round((Z1 - Z0) / 0.9) }, (_, i) => (
      <mesh key={`j${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, Z0 + i * 0.9]}><planeGeometry args={[LARG, 0.025]} /><M c={PARQUE.borda} e={0.15} /></mesh>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={`b${s}`} position={[s * (LARG / 2 + 0.04), 0.03, (Z0 + Z1) / 2]} receiveShadow><boxGeometry args={[0.08, 0.06, Z1 - Z0]} /><M c={PARQUE.borda} e={0.2} /></mesh>
    ))}
    {/* faixas de grama mais escura ao longe (profundidade) */}
    {[-1, 1].map((s) => (
      <mesh key={`g${s}`} rotation={[-Math.PI / 2, 0, 0]} position={[s * 6, 0.002, (Z0 + Z1) / 2]}><planeGeometry args={[4, Z1 - Z0]} /><M c={PARQUE.gramaEscura} e={0.15} r={1} /></mesh>
    ))}
    {/* árvores: 4 de destaque perto do caminho + fundo */}
    <Arvore p={[-2.3, 0, -3.5]} h={1.15} k={0} />
    <Arvore p={[2.6, 0, -7]} h={1.25} k={1} />
    <Arvore p={[-2.8, 0, 5.5]} h={1.1} k={2} />
    <Arvore p={[2.9, 0, 1.5]} h={1.2} k={1} />
    <Arvore p={[-3.4, 0, -12]} h={1.35} k={1} />
    <Arvore p={[3.6, 0, -16]} h={1.4} k={2} />
    <Arvore p={[-1.8, 0, -22]} h={1.5} k={0} />
    <Arvore p={[2.4, 0, -27]} h={1.5} k={1} />
    <Arvore p={[-6, 0, -18]} h={1.6} k={2} />
    <Arvore p={[7, 0, -9]} h={1.6} k={0} />
    {/* banco à direita do caminho, de frente para ele */}
    <Banco p={[1.75, 0, -2.2]} rotY={Math.PI} />
    <Poste p={[-1.25, 0, -9]} />
    <Poste p={[1.25, 0, -19]} />
    <Arbusto p={[-1.55, 0, -6.5]} s={1.1} />
    <Arbusto p={[1.6, 0, -11]} s={1} />
    <Arbusto p={[-1.6, 0, 2.5]} s={0.9} />
    <Arbusto p={[1.55, 0, 6.5]} s={1} />
    {FLORES.map((fl, i) => <Flor key={`f${i}`} p={fl.p} c={fl.c} />)}
  </group>
);
