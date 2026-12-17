// Ep. 12: o que aparece dentro da janela redonda da lupa. Espaço do pipo_v3 (de pé na origem, de frente para +z, escala 1).
// Bacia, sacro, lombares e alças (BodyParts3D, em véu) + PAREDE DE BLOCOS (a parede da barriga, feita por nós) com o canal em
// diagonal do anel profundo ao anel superficial, a PORTINHA de vaivém menta e a ALÇA bege que passa por ela.
// Sem genitais: tudo abaixo de y = CORTE_Y é recortado.
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Brilho } from "../miopia10/comum";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

export const PONTOS12 = {
  eias: [-0.07592, 0.55453, 0.01161] as V3,
  tuberculoPubico: [-0.00933, 0.4653, 0.01171] as V3,
  anelProfundo: [-0.04396, 0.52426, 0.00996] as V3,
  anelSuperficial: [-0.01646, 0.47786, 0.01426] as V3,
  centroBacia: [0, 0.5125, -0.01715] as V3,
};
/** Nada abaixo desta altura aparece na janela (corta acima dos genitais). */
export const CORTE_Y = 0.462;
const PLANO_CORTE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -CORTE_Y);
const PAREDE_Z = 0.03;
const BEGE = "#e9c9a2";

export type EstadoJanela = {
  /** linha menta tracejada "fechando" a passagem (antes de nascer) 0..1 */
  fechando?: number;
  /** portinha: 0 = some (fechada certinha), 1 = presente; abre 0..1 (ângulo) */
  portinha?: number;
  abre?: number;
  /** alça bege atravessando o canal 0..1 */
  alca?: number;
  /** ponto menta prendendo a portinha e fusão com a parede 0..1 */
  ponto?: number;
  funde?: number;
  pulso?: number;
};

const Ossos: React.FC = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/hernia12/bacia.glb"));
  const cena = useMemo(() => {
    const c = gltf.scene.clone(true);
    c.traverse((x) => {
      const m = x as THREE.Mesh;
      if (!m.isMesh) return;
      const n = m.name;
      const osso = /Quadril|Sacro|Lombar/.test(n);
      const alca = /Delgado|Colon/.test(n);
      if (/Obliquo/.test(n)) { m.visible = false; return; } // a parede de blocos faz o papel do músculo
      const mat = osso
        ? new THREE.MeshStandardMaterial({ color: "#efe3c8", roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false })
        : alca
          ? (tecido({ cor: n.startsWith("Delgado") ? "#e7b7a0" : "#dca992", brilho: 0.25, umido: 0.5 }) as THREE.Material)
          : new THREE.MeshStandardMaterial({ color: "#ccc" });
      mat.clippingPlanes = [PLANO_CORTE];
      m.material = mat;
      m.renderOrder = osso ? 22 : 20;
    });
    return c;
  }, [gltf]);
  return <primitive object={cena} />;
};

/** Parede de blocos translúcida (lado direito do Pipo), com um vão em diagonal no lugar do canal. */
const ParedeBlocos: React.FC<{ funde: number }> = ({ funde }) => {
  const a = new THREE.Vector2(PONTOS12.anelProfundo[0], PONTOS12.anelProfundo[1]);
  const b = new THREE.Vector2(PONTOS12.anelSuperficial[0], PONTOS12.anelSuperficial[1]);
  const blocos = useMemo(() => {
    const out: { p: V3; noCanal: boolean }[] = [];
    const s = 0.012;
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 9; j++) {
        const x = -0.1 + i * s + (j % 2) * s * 0.5, y = CORTE_Y + 0.004 + j * s * 0.75;
        const p = new THREE.Vector2(x, y);
        const ab = b.clone().sub(a), t = clamp01(p.clone().sub(a).dot(ab) / ab.lengthSq());
        const d = p.distanceTo(a.clone().add(ab.multiplyScalar(t)));
        out.push({ p: [x, y, PAREDE_Z], noCanal: d < 0.0075 });
      }
    return out;
  }, []);
  return (
    <group>
      {blocos.map((k, i) => (k.noCanal && funde < 0.99 ? null : (
        <mesh key={i} position={k.p} renderOrder={30}>
          <boxGeometry args={[0.0112, 0.0084, 0.008]} />
          <meshStandardMaterial color={k.noCanal ? new THREE.Color("#f2b8a8").lerp(new THREE.Color(MENTA), 0.4).getStyle() : "#f2b8a8"} transparent opacity={0.62} roughness={0.5} depthWrite={false} />
        </mesh>
      )))}
    </group>
  );
};

/** Elemento ao longo do canal: t = 0 no anel profundo, 1 no superficial. */
const noCanal = (t: number, dz = 0): V3 => {
  const a = PONTOS12.anelProfundo, b = PONTOS12.anelSuperficial;
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), PAREDE_Z + dz];
};
const anguloCanal = Math.atan2(PONTOS12.anelSuperficial[1] - PONTOS12.anelProfundo[1], PONTOS12.anelSuperficial[0] - PONTOS12.anelProfundo[0]);

export const JanelaBarriga: React.FC<{ e: EstadoJanela }> = ({ e }) => {
  const port = clamp01(e.portinha ?? 0), abre = clamp01(e.abre ?? 0), alca = clamp01(e.alca ?? 0), ponto = clamp01(e.ponto ?? 0), funde = clamp01(e.funde ?? 0);
  const comp = Math.hypot(PONTOS12.anelSuperficial[0] - PONTOS12.anelProfundo[0], PONTOS12.anelSuperficial[1] - PONTOS12.anelProfundo[1]);
  const fech = clamp01(e.fechando ?? 0);
  return (
    <group>
      <Ossos />
      <ParedeBlocos funde={funde} />
      {/* canal: tubo escuro raso (o "corredor" na parede) */}
      {funde < 0.99 && (
        <mesh position={noCanal(0.5, 0.0)} rotation={[0, 0, anguloCanal - Math.PI / 2]} renderOrder={31}>
          <cylinderGeometry args={[0.004, 0.004, comp, 16, 1, true]} />
          <meshStandardMaterial color="#b86b62" side={THREE.BackSide} transparent opacity={0.7 * (1 - funde)} />
        </mesh>
      )}
      {/* linha menta "fechando" (antes de nascer) */}
      {fech > 0 && Array.from({ length: 9 }, (_, i) => (i / 9 < fech ? (
        <mesh key={i} position={noCanal(i / 8, 0.006)} rotation={[0, 0, anguloCanal]} renderOrder={35}>
          <boxGeometry args={[0.004, 0.0012, 0.001]} /><meshBasicMaterial color={MENTA} />
        </mesh>
      ) : null))}
      {/* portinha de vaivém, presa na borda de cima do anel profundo */}
      {port > 0.01 && (
        <group position={noCanal(0.06, 0.0)} rotation={[0, 0, anguloCanal - Math.PI / 2]}>
          <group rotation={[-0.15 - 1.0 * abre, 0, 0]}>
            <mesh position={[0, 0, 0.0055]} renderOrder={36}>
              <boxGeometry args={[0.012, 0.0015, 0.011]} />
              <meshStandardMaterial color={new THREE.Color(MENTA).lerp(new THREE.Color("#f2b8a8"), funde).getStyle()} emissive={MENTA} emissiveIntensity={0.25 * (1 - funde)} transparent opacity={port} />
            </mesh>
          </group>
        </group>
      )}
      {/* alça bege (pedacinho do intestino) saindo pelo canal */}
      {alca > 0.01 && (
        <mesh position={noCanal(mix(-0.1, 0.75, alca), 0.004 + 0.004 * alca)} rotation={[0, 0, anguloCanal - Math.PI / 2]} renderOrder={34}>
          <capsuleGeometry args={[0.0045, 0.012 + 0.02 * alca, 6, 14]} />
          <meshStandardMaterial color={BEGE} roughness={0.45} />
        </mesh>
      )}
      {/* ponto menta (sem agulha, só o fio) */}
      {ponto > 0.01 && (
        <mesh position={noCanal(0.06, 0.008)} rotation={[0, 0, anguloCanal]} renderOrder={37}>
          <torusGeometry args={[0.0035, 0.0009, 8, 24, Math.PI * 2 * ponto]} /><meshBasicMaterial color={MENTA} />
        </mesh>
      )}
      {(e.pulso ?? 0) > 0 && <Brilho pos={noCanal(0.06, 0.012)} tam={0.05} cor={MENTA} opacidade={e.pulso} />}
    </group>
  );
};

export { PLANO_CORTE };
