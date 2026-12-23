// Ep. 21: perna DIREITA da Vó Nena por dentro (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição): ossos discretos, a veia
// safena magna (menta) do tornozelo à virilha e as veias profundas (femoral e poplítea).
// Modelo: public/modelos/ponte21/perna.glb + perna.json, gerados por scripts/blender/lote_20_21_22_bp3d.py (perna21), já no ESPAÇO DO
// nena_v4.glb (metros; eixo mecânico da perna real sobre o osso da Nena; escala horizontal 0,00085 como no joelho do Ep. 11).
// Como no Ep. 11, as peças andam com os ossos da Nena: coxa (Femur, Patela, Safena_Coxa/_Trecho/_CoxaAlta, Profundas_Coxa) presa ao
// osso thigh.R; perna (Tibia, Fibula, Safena_Perna, Profundas_Perna) ao shin.R. Com o joelho dobrado (sentada), as duas metades de cada
// veia se separam no corte do joelho: um tubo nosso (feito no TSX) liga as bocas, por trás do joelho.
// Safena_Trecho = o pedaço da coxa que "sai" como peça fechada (plano 13). Nada de corte, sem sangue.
import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/ponte21/perna.json";
import { clamp01, MENTA, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

export const P21 = dados as unknown as Record<"quadril" | "joelho" | "tornozelo" | "bocaSafena" | "bocaProfundas" | "trechoCentro" | "virilha", V3>;

const usePerna = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/ponte21/perna.glb"));
  return useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
};

/** Matriz que leva o espaço de ligação (bind) do nena_v4 ao mundo, para o osso `nome` já posado (igual ao Ep. 11). */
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

export type EstadoPerna = {
  /** opacidade dos ossos (discretos) */
  ossos?: number;
  /** a safena acende em menta (0..1); `percorre` 0..1 = até onde acendeu, do tornozelo para cima */
  safena?: number;
  /** o trecho da coxa apaga e sai (0..1): `sai` leva para fora da perna (+z do mundo e para cima) */
  apaga?: number;
  sai?: number;
  /** veias profundas acendem (0..1) */
  profundas?: number;
};

/** Ossos e veias presos à perna da Nena. Use `prende(root)` no onPosed do Cast3D da Nena e deixe `<Pecas>` na RAIZ da cena. */
export const usePernaNaNena = () => {
  const coxa = useRef<THREE.Group>(null);
  const perna = useRef<THREE.Group>(null);
  const pontes = useRef<THREE.Mesh[]>([]);
  const Mc = useRef(new THREE.Matrix4());
  const Mp = useRef(new THREE.Matrix4());
  const aplica = () => {
    for (const [g, M] of [[coxa, Mc], [perna, Mp]] as const) {
      if (!g.current) continue;
      g.current.matrixAutoUpdate = false; g.current.matrix.copy(M.current); g.current.matrixWorldNeedsUpdate = true;
    }
    // tubos que ligam as duas metades de cada veia no joelho (por trás dele)
    const joelho = new THREE.Vector3(...P21.joelho).applyMatrix4(Mc.current);
    [P21.bocaSafena, P21.bocaProfundas].forEach((b, i) => {
      const mesh = pontes.current[i];
      if (!mesh) return;
      const a = new THREE.Vector3(...b).applyMatrix4(Mc.current);
      const c = new THREE.Vector3(...b).applyMatrix4(Mp.current);
      const meio = a.clone().add(c).multiplyScalar(0.5);
      const fora = meio.clone().sub(joelho); fora.y = 0;
      if (fora.lengthSq() > 1e-8) meio.add(fora.setLength(0.006));
      mesh.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, meio, c]), 16, i === 0 ? 0.0032 : 0.0042, 10, false);
    });
  };
  const prende = (root: THREE.Object3D) => {
    matrizDoOsso(root, "thighR", Mc.current);
    matrizDoOsso(root, "shinR", Mp.current);
    aplica();
  };
  const Pecas = useMemo<React.FC<EstadoPerna>>(() => ({ ossos = 0.6, safena = 1, apaga = 0, sai = 0, profundas = 0 }) => {
    const m = usePerna();
    const mats = useMemo(() => ({
      osso: new THREE.MeshStandardMaterial({ color: "#efe3c8", roughness: 0.62, transparent: true }),
      safena: tecido({ cor: "#8fe9c9", brilho: 0.4, umido: 0.5 }),
      trecho: tecido({ cor: "#8fe9c9", brilho: 0.4, umido: 0.5 }),
      prof: tecido({ cor: "#6a7bb0", brilho: 0.2, umido: 0.5 }),
    }), []);
    mats.osso.opacity = ossos; mats.osso.depthWrite = ossos > 0.6;
    mats.safena.emissive = new THREE.Color("#6a7bb0").lerp(new THREE.Color(MENTA), clamp01(safena));
    mats.safena.emissiveIntensity = 0.2 + 0.45 * clamp01(safena);
    mats.safena.color = new THREE.Color("#7d8fc0").lerp(new THREE.Color("#8fe9c9"), clamp01(safena));
    mats.trecho.color = mats.safena.color; mats.trecho.emissive = new THREE.Color(mats.safena.emissive).lerp(new THREE.Color("#ffffff"), 0.3 * clamp01(apaga));
    mats.trecho.emissiveIntensity = mats.safena.emissiveIntensity * (1 - 0.6 * clamp01(apaga));
    mats.trecho.opacity = 1 - clamp01((sai - 0.7) / 0.3);
    mats.prof.emissive = new THREE.Color("#6a7bb0").lerp(new THREE.Color(MENTA), clamp01(profundas));
    mats.prof.emissiveIntensity = 0.15 + 0.5 * clamp01(profundas);
    useLayoutEffect(aplica);
    const P = ({ n, mat, off = [0, 0, 0], ordem = 20 }: { n: string; mat: THREE.Material; off?: V3; ordem?: number }) =>
      m[n] ? <mesh geometry={m[n].geometry} material={mat} position={[m[n].position.x + off[0], m[n].position.y + off[1], m[n].position.z + off[2]]} renderOrder={ordem} /> : null;
    // o trecho sai para a frente da coxa (no espaço da Nena: +z) e sobe um pouco, como peça fechada
    const s = clamp01(sai);
    return (
      <>
        <group ref={coxa}>
          <P n="Femur" mat={mats.osso} ordem={12} /><P n="Patela" mat={mats.osso} ordem={12} />
          <P n="Profundas_Coxa" mat={mats.prof} /><P n="Safena_Coxa" mat={mats.safena} ordem={24} /><P n="Safena_CoxaAlta" mat={mats.safena} ordem={24} />
          <P n="Safena_Trecho" mat={mats.trecho} off={[0.02 * s, 0.03 * s, 0.16 * s]} ordem={26} />
        </group>
        <group ref={perna}>
          <P n="Tibia" mat={mats.osso} ordem={12} /><P n="Fibula" mat={mats.osso} ordem={12} />
          <P n="Profundas_Perna" mat={mats.prof} /><P n="Safena_Perna" mat={mats.safena} ordem={24} />
        </group>
        <mesh ref={(r) => { if (r) pontes.current[0] = r; }} material={mats.safena} renderOrder={24}><bufferGeometry /></mesh>
        <mesh ref={(r) => { if (r) pontes.current[1] = r; }} material={mats.prof} renderOrder={20}><bufferGeometry /></mesh>
      </>
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { prende, Pecas };
};
