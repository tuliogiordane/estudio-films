// Ep. 17: o Nico (nico_v4) com os estados do cabelo + crânio do BodyParts3D + canteiro da área doadora + fios plantados.
// Tudo o que é "da cabeça" vive no espaço de bind do nico_v4 (de pé na origem, de frente para +z, escala 1) e é levado para o
// mundo pela matriz do osso "head" a cada pose, então acompanha qualquer giro de pescoço.
// Entradas: dois planos de recorte nas peças de cabelo (hair_*), um em cada têmpora; a pele da cabeça aparece por baixo.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Cast3D } from "../../brand/Cast3D";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";

/** Centro e semi-eixos da cabeça do nico_v4 (malha "head", medidos no GLB). */
export const CABECA = { c: new THREE.Vector3(0, 1.62, 0), r: new THREE.Vector3(0.149, 0.153, 0.142) };


/** Direções (espaço da cabeça) do centro de cada entrada: alto, frente e de lado. */
const DIR_ENTRADA = [new THREE.Vector3(0.55, 0.62, 0.56).normalize(), new THREE.Vector3(-0.55, 0.62, 0.56).normalize()];

/** Ponto na pele da cabeça na direção d (elipsoide), no espaço de bind. */
const naPele = (d: THREE.Vector3, folga = 0) => {
  const k = 1 / Math.sqrt((d.x / CABECA.r.x) ** 2 + (d.y / CABECA.r.y) ** 2 + (d.z / CABECA.r.z) ** 2);
  return d.clone().multiplyScalar(k + folga).add(CABECA.c);
};

/** Unidades plantadas: espalhadas (determinístico) dentro de cada entrada. */
const UNIDADES = (() => {
  const out: { p: THREE.Vector3; n: THREE.Vector3; fios: number; giro: number; atraso: number }[] = [];
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const d0 of DIR_ENTRADA) {
    const u = new THREE.Vector3().crossVectors(d0, new THREE.Vector3(0, 1, 0)).normalize();
    const v = new THREE.Vector3().crossVectors(u, d0).normalize();
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.34;
      const d = d0.clone().add(u.clone().multiplyScalar(Math.cos(a) * r)).add(v.clone().multiplyScalar(Math.sin(a) * r * 0.8)).normalize();
      const p = naPele(d, 0.002);
      out.push({ p, n: p.clone().sub(CABECA.c).normalize(), fios: 1 + Math.floor(rnd() * 3), giro: rnd() * 6, atraso: rnd() });
    }
  }
  return out;
})();

export type EstadoCabelo = {
  /** 0 = linha do cabelo cheia; 1 = entradas fundas. */
  entradas?: number;
  /** fios plantados: comprimento 0..1 (0 = só a raiz) */
  plantados?: number;
  /** quanto das unidades aparece (0..1, na ordem de plantio) */
  quantos?: number;
  /** queda 0..1: os fios plantados se soltam e caem girando */
  queda?: number;
  /** escudo menta na raiz dos plantados (0..1) */
  escudo?: number;
  /** canteiro da área doadora aceso (0..1) e crânio em véu (0..1) */
  canteiro?: number;
  cranio?: number;
};

/** Raiz menta + fio, ambos no espaço de bind da cabeça. */
const Plantados: React.FC<{ e: EstadoCabelo }> = ({ e }) => {
  const frame = useCurrentFrame();
  const L = clamp01(e.plantados ?? 0) * 0.032;
  const n = Math.round(UNIDADES.length * clamp01(e.quantos ?? 1));
  const q = clamp01(e.queda ?? 0);
  return (
    <>
      {UNIDADES.slice(0, n).map((u, i) => {
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), u.n.clone().add(new THREE.Vector3(0, -0.15, 0.9)).normalize());
        const qi = clamp01(q * 1.6 - u.atraso * 0.6);
        return (
          <group key={i}>
            <mesh position={u.p.toArray()}><sphereGeometry args={[0.0035, 10, 8]} /><meshBasicMaterial color={MENTA} transparent opacity={0.35 + 0.65 * clamp01(e.escudo ?? 0)} /></mesh>
            {L > 0.0005 && Array.from({ length: u.fios }, (_, k) => {
              const off = new THREE.Vector3(Math.cos(u.giro + k * 2.1), 0, Math.sin(u.giro + k * 2.1)).multiplyScalar(0.0022);
              const cai = new THREE.Vector3(0.02 * Math.sin(u.giro), -0.07 * qi * qi, 0.05 * qi);
              const giro = new THREE.Euler(qi * 5 * Math.sin(u.giro + frame * 0.01), qi * 3, qi * 4 * Math.cos(u.giro));
              if (qi >= 0.999) return null;
              return (
                <group key={k} position={u.p.clone().add(off).add(cai).toArray()} quaternion={quat}>
                  <group rotation={giro}>
                    <mesh position={[0, L / 2, 0]} rotation={[0.25 * Math.sin(u.giro + k), 0, 0.2 * Math.cos(u.giro)]}>
                      <cylinderGeometry args={[0.0006, 0.0026, L, 6]} />
                      <meshStandardMaterial color="#4b3626" roughness={0.9} transparent opacity={1 - qi} />
                    </mesh>
                  </group>
                </group>
              );
            })}
          </group>
        );
      })}
    </>
  );
};

/** Faixa da área doadora (parte de trás, acima do pescoço) como um canteiro: véu menta + fileiras de pontinhos. */
const Canteiro: React.FC<{ o: number }> = ({ o }) => {
  const pontos = useMemo(() => {
    const out: V3[] = [];
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 15; i++) {
        const phi = -Math.PI / 2 - 1.05 + (2.1 * i) / 14 + (row % 2) * 0.07;
        const y = 0.0 + row * 0.026;
        const d = new THREE.Vector3(Math.cos(phi), y / 0.153 * 1.1, Math.sin(phi)).normalize();
        out.push(naPele(d, 0.012).toArray() as V3);
      }
    return out;
  }, []);
  if (o <= 0.01) return null;
  return (
    <group>
      <mesh position={CABECA.c.toArray()} scale={[CABECA.r.x * 1.1, CABECA.r.y * 1.1, CABECA.r.z * 1.12]} renderOrder={40}>
        <sphereGeometry args={[1, 48, 24, (3 * Math.PI) / 2 - 1.15, 2.3, 1.12, 0.5]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.38 * o} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {pontos.map((p, i) => (
        <mesh key={i} position={p} renderOrder={41}><sphereGeometry args={[0.0042, 8, 6]} /><meshBasicMaterial color="#e9fff7" transparent opacity={o} /></mesh>
      ))}
    </group>
  );
};

/** Crânio BodyParts3D em véu (só para situar "atrás"; o occipital um pouco mais forte). */
const Cranio: React.FC<{ o: number }> = ({ o }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/cabelo17/cranio.glb"));
  const cena = useMemo(() => {
    const c = gltf.scene.clone(true);
    c.traverse((x) => {
      const m = x as THREE.Mesh;
      if (!m.isMesh) return;
      const occ = m.name.startsWith("Occipital");
      // fantasma por cima da pele (depthTest off): o osso aparece "de leve por dentro"
      m.material = new THREE.MeshStandardMaterial({ color: occ ? "#f1e6cf" : "#e8dcc4", roughness: 0.6, transparent: true, opacity: occ ? 0.75 : 0.28, depthWrite: false, depthTest: false });
      m.renderOrder = occ ? 30 : 29;
      m.userData.occ = occ;
    });
    return c;
  }, [gltf]);
  cena.traverse((x) => {
    const m = x as THREE.Mesh;
    if (m.isMesh) (m.material as THREE.MeshStandardMaterial).opacity = (m.userData.occ ? 0.5 : 0.12) * o;
  });
  return o > 0.01 ? <primitive object={cena} /> : null;
};

/** Nico com cabelo em estados. `pose`/`ik` vão direto ao Cast3D. `vidro` < 1 deixa pele e cabelo translúcidos (para o crânio). */
export const NicoCabelo: React.FC<{
  estado?: EstadoCabelo;
  pose?: Record<string, [number, number, number]>;
  ik?: Record<string, { target: V3; pole?: V3 }>;
  morphs?: Record<string, number>;
  position?: V3;
  rotY?: number;
  vidro?: number;
}> = ({ estado = {}, pose, ik, morphs, position = [0, 0, 0], rotY = 0, vidro = 1 }) => {
  const cabeca = useRef<THREE.Group>(null);
  const M = useRef(new THREE.Matrix4());
  const planosBase = useMemo(() => DIR_ENTRADA.map(() => new THREE.Plane()), []);
  const planos = useMemo(() => DIR_ENTRADA.map(() => new THREE.Plane()), []);
  const e = clamp01(estado.entradas ?? 0);
  // ângulo da entrada: 0 → nada recortado; 1 → ~34° de raio em volta da têmpora
  const ang = mix(0.01, 0.42, e);
  DIR_ENTRADA.forEach((d, i) => {
    const k = 0.172 * Math.cos(ang) + (e < 0.02 ? 1 : 0);
    planosBase[i].set(d.clone().negate(), d.dot(CABECA.c) + k);
  });
  const aplica = () => {
    if (cabeca.current) { cabeca.current.matrixAutoUpdate = false; cabeca.current.matrix.copy(M.current); cabeca.current.matrixWorldNeedsUpdate = true; }
    planosBase.forEach((p, i) => planos[i].copy(p).applyMatrix4(M.current));
  };
  const onPosed = (root: THREE.Object3D) => {
    root.updateWorldMatrix(true, true);
    let sk: THREE.SkinnedMesh | null = null;
    root.traverse((o) => { if (!sk && (o as THREE.SkinnedMesh).isSkinnedMesh) sk = o as THREE.SkinnedMesh; });
    const s = sk as unknown as THREE.SkinnedMesh | null;
    if (s) {
      const i = s.skeleton.bones.findIndex((b) => b.name === "head");
      if (i >= 0) M.current.copy(s.skeleton.bones[i].matrixWorld).multiply(s.skeleton.boneInverses[i]).multiply(s.bindMatrix);
    }
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.name.startsWith("hair")) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mt of mats) { mt.clippingPlanes = planos; mt.clipShadows = true; mt.side = THREE.DoubleSide; }
    });
    aplica();
  };
  useLayoutEffect(aplica);
  return (
    <>
      <group ref={cabeca}>
        <Cranio o={clamp01(estado.cranio ?? 0)} />
        <Canteiro o={clamp01(estado.canteiro ?? 0)} />
        <Plantados e={estado} />
      </group>
      <group position={position}>
        <Cast3D id="nico_v4" scale={1} rotY={rotY} pose={pose} ik={ik} morphs={morphs} bodyOpacity={vidro} onPosed={onPosed} />
      </group>
    </>
  );
};
