// Ep. 11: ossos do joelho direito (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição) + cartilagem e prótese (feitas por nós).
// Modelo: public/modelos/joelho11/joelho.glb + joelho.json, gerados por scripts/blender/lote_18_19_11_bp3d.py (joelho11).
// As peças já vêm no ESPAÇO DO nena_v4.glb (metros, escala 0,00085 do osso real, articulação em (−0,108; 0,36; 0)), então:
//  - <JoelhoNaPerna>: os ossos andam com a perna da Nena (fêmur e patela presos ao osso thigh.R; tíbia e fíbula ao shin.R), pela
//    matriz do osso (bone.matrixWorld × boneInverses × bindMatrix, como o crânio do Ep. 17). Serve para a janela da lente.
//  - <JoelhoDesmontado>: os mesmos ossos sozinhos, de frente, ampliados, para a separação vertical e a montagem da prótese.
// Peças: Femur, Tibia, TibiaCortada (tíbia sem a camada de cima), CamadaTibia (a fatia gasta que sai), Fibula, Patela,
// Cartilagem_F/_T (lisas) e Cartilagem_F_Gasta/_T_Gasta (com falhas), CapaFemur (casca de 2,5 mm), Bandeja (base de metal), Plastico.
import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/joelho11/joelho.json";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";

export const J11 = dados as unknown as { joelho: V3; femurPonta: V3; tibiaTopo: V3; corteTibia: V3; plasticoTopo: V3; folgaFemur: number; escala: number };

const OSSO = "#efe3c8";
const CART = "#9fe8cf";
const useJoelho = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/joelho11/joelho.glb"));
  return useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
};

const matOsso = () => new THREE.MeshStandardMaterial({ color: OSSO, roughness: 0.62 });
const matCart = (o = 1) => new THREE.MeshStandardMaterial({ color: CART, roughness: 0.3, emissive: MENTA, emissiveIntensity: 0.25, transparent: o < 1, opacity: o });
// metal claro: sem mapa de ambiente no Palco, metalness alto fica preto; usamos pouco metal e brilho
const matMetal = () => new THREE.MeshStandardMaterial({ color: "#cfd9e0", metalness: 0.35, roughness: 0.28 });
const matPlastico = () => new THREE.MeshStandardMaterial({ color: "#fbfbf6", roughness: 0.35 });

const Peca: React.FC<{ m?: THREE.Mesh; mat: THREE.Material; off?: V3; esc?: V3; ordem?: number; visivel?: boolean }> = ({ m, mat, off = [0, 0, 0], esc, ordem = 10, visivel = true }) =>
  !m || !visivel ? null : (
    <mesh geometry={m.geometry} material={mat} position={[m.position.x + off[0], m.position.y + off[1], m.position.z + off[2]]} scale={esc} renderOrder={ordem} />
  );

/** Matriz que leva o espaço de ligação (bind) do nena_v4 ao mundo, para o osso `nome` (thighR, shinR) já posado. */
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

/** Ossos presos à perna da Nena. Use `prende(root)` no onPosed do Cast3D da Nena (e deixe este componente na RAIZ da cena,
 * fora de grupos com posição, pois a matriz já é de mundo). `gasta` 0..1 troca a cartilagem lisa pela gasta. */
export const useJoelhoNaPerna = () => {
  const coxa = useRef<THREE.Group>(null);
  const perna = useRef<THREE.Group>(null);
  const Mc = useRef(new THREE.Matrix4());
  const Mp = useRef(new THREE.Matrix4());
  const aplica = () => {
    for (const [g, M] of [[coxa, Mc], [perna, Mp]] as const) {
      if (!g.current) continue;
      g.current.matrixAutoUpdate = false; g.current.matrix.copy(M.current); g.current.matrixWorldNeedsUpdate = true;
    }
  };
  const prende = (root: THREE.Object3D) => {
    matrizDoOsso(root, "thighR", Mc.current);
    matrizDoOsso(root, "shinR", Mp.current);
    aplica();
  };
  // componente estável (useMemo): não remonta a cada quadro
  const Ossos = useMemo<React.FC<{ gasta?: number }>>(() => ({ gasta = 1 }) => {
    const m = useJoelho();
    const mats = useMemo(() => ({ osso: matOsso(), cart: matCart() }), []);
    useLayoutEffect(aplica);
    const g = gasta > 0.5;
    return (
      <>
        <group ref={coxa}>
          <Peca m={m.Femur} mat={mats.osso} />
          <Peca m={m.Patela} mat={mats.osso} />
          <Peca m={g ? m.Cartilagem_F_Gasta : m.Cartilagem_F} mat={mats.cart} ordem={12} />
        </group>
        <group ref={perna}>
          <Peca m={m.Tibia} mat={mats.osso} />
          <Peca m={m.Fibula} mat={mats.osso} />
          <Peca m={g ? m.Cartilagem_T_Gasta : m.Cartilagem_T} mat={mats.cart} ordem={12} />
        </group>
      </>
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { prende, Ossos };
};

/** Estados do joelho desmontado (tudo 0..1, na ordem do roteiro). */
export type EstadoJoelho = {
  gasta?: number;   // cartilagem lisa → gasta
  separa?: number;  // fêmur sobe, tíbia desce
  solta?: number;   // a superfície gasta (cartilagem + fatia de cima da tíbia) descola e sai
  capas?: number;   // capa de metal desce no fêmur, bandeja sobe na tíbia
  plastico?: number; // o plástico entra de lado, como gaveta
  fecha?: number;   // os ossos se fecham (clique)
  pulso?: number;   // o único pulso de luz
};

/** Vista de FRENTE do joelho direito sozinho, ampliado `escala` vezes, com a articulação na origem. */
export const JoelhoDesmontado: React.FC<{ e: EstadoJoelho; escala?: number }> = ({ e, escala = 9 }) => {
  const m = useJoelho();
  const mats = useMemo(() => ({ osso: matOsso(), cart: matCart(), solta: matCart(1), metal: matMetal(), plastico: matPlastico() }), []);
  const separa = clamp01(e.separa ?? 0) * (1 - clamp01(e.fecha ?? 0));
  const solta = clamp01(e.solta ?? 0);
  const capas = clamp01(e.capas ?? 0);
  const plast = clamp01(e.plastico ?? 0);
  const fecha = clamp01(e.fecha ?? 0);
  const gasta = clamp01(e.gasta ?? 0) > 0.5;
  // plástico 3x mais alto que no arquivo (fica legível; o real tem ~1 cm) e o fêmur fechado fica um pouco acima, sem atravessar
  const ESP = 3, plY = m.Plastico ? m.Plastico.position.y - 0.001 : 0;
  const sobeFechado = fecha * (J11.folgaFemur + 0.002 * (ESP - 1)) * (capas > 0.5 ? 1 : 0);
  const abre = 0.05 * separa; // metros no espaço do nena (×escala na tela)
  const sai = solta;
  mats.solta.transparent = true; mats.solta.opacity = 1 - clamp01((sai - 0.6) / 0.4);
  const pulso = clamp01(e.pulso ?? 0);
  mats.metal.emissive = new THREE.Color(MENTA); mats.metal.emissiveIntensity = 0.6 * Math.sin(Math.PI * pulso);
  const [jx, jy, jz] = J11.joelho;
  return (
    <group scale={escala}>
      <group position={[-jx, -jy, -jz]}>
        {/* fêmur, patela e o que vai com eles (sobem) */}
        <group position={[0, abre + sobeFechado, 0]}>
          <Peca m={m.Femur} mat={mats.osso} />
          <Peca m={m.Patela} mat={mats.osso} off={[0, 0, 0.012 * separa]} />
          {solta < 1 && <Peca m={gasta ? m.Cartilagem_F_Gasta : m.Cartilagem_F} mat={solta > 0 ? mats.solta : mats.cart} off={[0, -0.03 * sai, 0.02 * sai]} ordem={12} />}
          {/* a capa vem do vão (de baixo) e sobe até encaixar: nunca atravessa o osso */}
          {capas > 0 && <Peca m={m.CapaFemur} mat={mats.metal} off={[0, -0.03 * (1 - capas), 0]} ordem={14} />}
        </group>
        {/* tíbia, fíbula e o que vai com eles (descem) */}
        <group position={[0, -abre, 0]}>
          <Peca m={solta > 0 ? m.TibiaCortada : m.Tibia} mat={mats.osso} />
          <Peca m={m.Fibula} mat={mats.osso} />
          {solta < 1 && solta > 0 && <Peca m={m.CamadaTibia} mat={mats.solta} off={[0, 0.025 * sai, 0.02 * sai]} />}
          {solta < 1 && <Peca m={gasta ? m.Cartilagem_T_Gasta : m.Cartilagem_T} mat={solta > 0 ? mats.solta : mats.cart} off={[0, 0.025 * sai, 0.02 * sai]} ordem={12} />}
          {/* a bandeja vem do vão (de cima) e desce até a tíbia cortada */}
          {capas > 0 && <Peca m={m.Bandeja} mat={mats.metal} off={[0, 0.03 * (1 - capas), 0]} ordem={14} />}
          {plast > 0 && m.Plastico && (
            <mesh geometry={m.Plastico.geometry} material={mats.plastico} renderOrder={14}
              position={[m.Plastico.position.x + 0.07 * (1 - plast), plY + (m.Plastico.position.y - plY) * ESP, m.Plastico.position.z]} scale={[1, ESP, 1]} />
          )}
        </group>
        {/* pulso: anel menta na linha da articulação, uma vez */}
        {pulso > 0 && (
          <mesh position={[jx, jy, jz + 0.035]} renderOrder={40}>
            <ringGeometry args={[mix(0.03, 0.06, pulso), mix(0.033, 0.064, pulso), 64]} />
            <meshBasicMaterial color={MENTA} transparent opacity={Math.sin(Math.PI * pulso)} depthTest={false} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};
