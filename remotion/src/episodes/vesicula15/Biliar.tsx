// Ep. 15: a "prancha" anatômica REALISTA, de frente (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição).
// Modelo: public/modelos/vesicula15/biliar.glb + biliar.json, gerados por scripts/blender/tronco_nico_bp3d.py (vesicula15), no espaço
// do nico_v4.glb (metros; x = esquerda do Nico, y = cima, z = frente). Peças: Figado, Vesicula, Ducto_Cistico, Ducto_Hepatico_Comum
// (no BodyParts3D ele desce até o duodeno, fazendo o papel do colédoco), Ductos_Hepaticos (direito e esquerdo), Duodeno, Pancreas,
// Estomago, Delgado, Colon.
// Feito por nós (não existe no BodyParts3D): a bile (fio que corre por dentro dos canais, nível que sobe dentro da vesícula em corte,
// bolinha que viaja) e o achatamento da prancha no mapa.
//
// A prancha é o tronco do Nico visto de frente, sem o Nico, ampliado K vezes em volta do ponto CENTRO (entre o fígado e o duodeno).
// O vertical do celular é o caminho da bile: fígado no alto, vesícula no ramal ao lado, intestino embaixo.
import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/vesicula15/biliar.json";
import { cortaPolilinha } from "../miopia10/comum";
import { TuboTecido } from "../rim14/Anatomia";
import { clamp01, mix, type V3 } from "../rim14/comum";
import { contorno, COR_TECIDO, geometriaCasca, MENTA, tecido } from "../rim14/tecido";

export const DADOS = dados as unknown as {
  tronco: V3[]; ramal: V3[]; vesiculaEixo: V3[]; hepaticos: V3[];
  papila: V3; juncao: V3; vesiculaCentro: V3; raioDucto: number;
};

/** Centro e escala da prancha: um ponto do Nico p vira (p − CENTRO)·K no mundo da prancha. */
export const PRANCHA = { centro: [-0.022, 1.128, 0.02] as V3, K: 10 };
export const naPrancha = (p: V3): V3 => [(p[0] - PRANCHA.centro[0]) * PRANCHA.K, (p[1] - PRANCHA.centro[1]) * PRANCHA.K, (p[2] - PRANCHA.centro[2]) * PRANCHA.K];

const sem = (pts: V3[]) => pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 1e-5);
const ti = DADOS.tronco.findIndex((p) => p[0] === DADOS.juncao[0] && p[1] === DADOS.juncao[1]);
/** Caminhos da bile (espaço do Nico). */
export const CAMINHOS = {
  /** do fígado até a vesícula (pelo ramal) */
  paraVesicula: sem([...DADOS.hepaticos, ...DADOS.tronco.slice(1, ti + 1), ...DADOS.ramal.slice(1), ...DADOS.vesiculaEixo.slice(2, 5)]),
  /** da vesícula até o intestino (volta pelo ramal e desce o tronco) */
  daVesicula: sem([...DADOS.vesiculaEixo.slice(2, 5).reverse(), ...[...DADOS.ramal].reverse().slice(0, -1), ...DADOS.tronco.slice(ti)]),
  /** direto do fígado ao intestino (sem a parada) */
  direto: sem([...DADOS.hepaticos, ...DADOS.tronco.slice(1)]),
};
/** Estações do mapa (espaço do Nico): onde cada órgão encolhe no achatamento. */
export const ESTACOES = {
  figado: [-0.03, 1.19, 0.03] as V3,
  vesicula: DADOS.vesiculaCentro,
  intestino: DADOS.papila,
  juncao: DADOS.juncao,
};

const COR: Record<string, string> = {
  Figado: COR_TECIDO.figado, Vesicula: COR_TECIDO.vesicula, Ducto_Cistico: COR_TECIDO.ducto, Ducto_Hepatico_Comum: COR_TECIDO.ducto, Ductos_Hepaticos: COR_TECIDO.ducto,
  Duodeno: COR_TECIDO.duodeno, Pancreas: COR_TECIDO.pancreas, Estomago: COR_TECIDO.estomago, Delgado: COR_TECIDO.delgado, Colon: COR_TECIDO.colon,
};
const ESTACAO_DE: Record<string, keyof typeof ESTACOES> = {
  Figado: "figado", Ductos_Hepaticos: "figado", Vesicula: "vesicula", Ducto_Cistico: "vesicula", Ducto_Hepatico_Comum: "juncao",
  Duodeno: "intestino", Pancreas: "intestino", Estomago: "intestino", Delgado: "intestino", Colon: "intestino",
};
/** ordem de desenho: canais e bile por cima (a prancha é frontal; os canais ficam atrás do fígado/duodeno na anatomia, e somem). */
const ORDEM: Record<string, number> = { Colon: 30, Delgado: 30.5, Estomago: 31, Pancreas: 31.5, Duodeno: 32, Figado: 33, Vesicula: 36, Ducto_Cistico: 35, Ducto_Hepatico_Comum: 35, Ductos_Hepaticos: 35 };

export type EstadoPrancha = {
  /** opacidade de cada grupo */
  figado?: number; vesicula?: number; canais?: number; intestino?: number; vizinhos?: number;
  /** vesícula em corte (metade da frente some) e nível da bile dentro (0..1) */
  corte?: number; nivel?: number;
  /** aperto da vesícula (0..1) */
  aperta?: number;
  /** contorno menta na vesícula */
  menta?: number;
  /** fio de bile: progresso em cada caminho (0..1) */
  fioParaVesicula?: number; fioDaVesicula?: number; fioDireto?: number;
  /** bolinha: posição (0..1) no caminho escolhido */
  bolinha?: { caminho: keyof typeof CAMINHOS; t: number };
  /** achatamento prancha → mapa (0..1) */
  achata?: number;
  /** sem vesícula (depois da cirurgia: a resposta) */
  semVesicula?: boolean;
};

const usePecas = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/vesicula15/biliar.glb"));
  return useMemo(() => {
    const raiz = gltf.scene.clone(true);
    const pecas = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; base: THREE.Vector3 }>();
    raiz.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nome = m.name.replace(/\.\d+$/, "");
      if (!COR[nome]) return;
      m.geometry.computeVertexNormals();
      const ducto = nome.startsWith("Duct");
      const mat = tecido({ cor: COR[nome], umido: nome === "Figado" ? 0.5 : 0.35, brilho: ducto ? 0.3 : 0.16, lado: nome === "Vesicula" ? THREE.DoubleSide : THREE.FrontSide });
      m.material = mat;
      m.renderOrder = ORDEM[nome] ?? 32;
      m.frustumCulled = false;
      pecas.set(nome, { mesh: m, mat, base: m.position.clone() });
      if (nome === "Figado") {
        // véu do fígado só com a face da frente (sem as fissuras internas): pré-passo de profundidade logo antes dele
        // e, logo depois, a profundidade é limpa para os canais e a vesícula continuarem aparecendo por cima (prancha didática)
        const pre = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }));
        pre.renderOrder = 32.9;
        pre.frustumCulled = false;
        m.add(pre);
        const limpa = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true }));
        limpa.renderOrder = 33.5;
        limpa.frustumCulled = false;
        limpa.onBeforeRender = (gl) => {
          gl.state.buffers.depth.setMask(true); // o glClear respeita a máscara: sem isso a limpeza não acontece
          gl.clearDepth();
        };
        m.add(limpa);
      }
    });
    const ves = pecas.get("Vesicula")!.mesh;
    // bile dentro da vesícula: a mesma malha, um pouco menor, verde-claro fosco (sem brilho úmido)
    const bile = new THREE.Mesh(ves.geometry, new THREE.MeshStandardMaterial({ color: COR_TECIDO.bile, roughness: 0.9, emissive: COR_TECIDO.bile, emissiveIntensity: 0.25, side: THREE.DoubleSide, transparent: true, opacity: 1 }));
    bile.scale.setScalar(0.86);
    bile.renderOrder = 36.5;
    ves.add(bile);
    const casca = new THREE.Mesh(geometriaCasca(ves.geometry, 0.0012), contorno(MENTA));
    casca.renderOrder = 35.8;
    ves.add(casca);
    return { raiz, pecas, ves, bile, casca };
  }, [gltf]);
};

const _p = new THREE.Vector3();
const _n = new THREE.Vector3();

/** Prancha frontal com a anatomia real. Fica centrada na origem (ver PRANCHA); use `position` para mover. */
export const Prancha: React.FC<EstadoPrancha & { position?: V3 }> = (e) => {
  const { raiz, pecas, ves, bile, casca } = usePecas();
  const {
    figado = 0.72, vesicula = 1, canais = 1, intestino = 1, vizinhos = 0.35, corte = 0, nivel = 0, aperta = 0, menta = 0,
    fioParaVesicula = 0, fioDaVesicula = 0, fioDireto = 0, bolinha, achata = 0, semVesicula = false, position = [0, 0, 0],
  } = e;
  // planos de recorte (mundo): metade da frente da vesícula e o nível da bile
  const planos = useMemo(() => ({ frente: new THREE.Plane(), nivel: new THREE.Plane() }), []);
  useLayoutEffect(() => {
    const a = clamp01(achata);
    pecas.forEach(({ mesh, mat, base }, nome) => {
      let o = 1;
      if (nome === "Figado") o = figado;
      else if (nome === "Vesicula") o = semVesicula ? 0 : vesicula;
      else if (nome === "Ducto_Cistico") o = semVesicula ? 0 : canais;
      else if (nome.startsWith("Duct")) o = canais * 0.85;
      else if (nome === "Duodeno") o = 0.8 * intestino;
      else o = vizinhos * intestino;
      // achatamento: cada órgão encolhe até a sua estação e some
      const est = ESTACOES[ESTACAO_DE[nome]];
      mesh.position.set(mix(base.x, est[0], a), mix(base.y, est[1], a), mix(base.z, est[2], a));
      mesh.scale.setScalar(1 - 0.9 * a);
      o *= 1 - a * a;
      mesh.visible = o > 0.003;
      mat.opacity = o;
      // só a vesícula e os canais escrevem profundidade: fígado e duodeno viram véu e deixam ver os canais atrás deles (prancha didática)
      mat.depthWrite = (nome === "Vesicula" || nome.startsWith("Duct")) && o > 0.6;
    });
    // aperto: a vesícula encolhe no eixo curto e alonga um pouco (sem girar)
    const s = 1 - 0.14 * aperta;
    ves.scale.set((1 - 0.9 * a) * s, (1 - 0.9 * a) * (1 + 0.04 * aperta), (1 - 0.9 * a) * s);
    raiz.updateMatrixWorld(true);
    ves.getWorldPosition(_p);
    const cortaFrente = corte > 0.001;
    planos.frente.setFromNormalAndCoplanarPoint(_n.set(0, 0, -1), _p.clone().add(new THREE.Vector3(0, 0, 0.004 * (1 - corte))));
    // nível: plano horizontal; 0 = fundo, 1 = cheia (altura da vesícula ~0,033 m no Nico, ×K e ×escala do grupo pai)
    const alt = 0.036 * ves.getWorldScale(new THREE.Vector3()).y;
    planos.nivel.setFromNormalAndCoplanarPoint(_n.set(0, -1, 0), _p.clone().add(new THREE.Vector3(0, -alt / 2 + alt * clamp01(nivel), 0)));
    const mv = pecas.get("Vesicula")!.mat;
    mv.clippingPlanes = cortaFrente ? [planos.frente] : [];
    mv.needsUpdate = true;
    const mb = bile.material as THREE.MeshStandardMaterial;
    bile.visible = !semVesicula && nivel > 0.01 && vesicula > 0.01;
    mb.clippingPlanes = cortaFrente ? [planos.frente, planos.nivel] : [planos.nivel];
    mb.clipIntersection = false;
    mb.needsUpdate = true;
    casca.visible = menta > 0.003 && !semVesicula;
    (casca.material as THREE.MeshBasicMaterial).opacity = menta * (1 - a);
  });
  const K = PRANCHA.K;
  const r = DADOS.raioDucto * 0.75;
  const fio = (k: keyof typeof CAMINHOS, p: number) => (p > 0.001 ? <TuboTecido pts={CAMINHOS[k]} r={r} cor={COR_TECIDO.bile} progresso={p} opacidade={1 - achata} ordem={37} /> : null);
  let bola: V3 | null = null;
  if (bolinha) {
    const parte = cortaPolilinha(CAMINHOS[bolinha.caminho], clamp01(bolinha.t));
    bola = parte[parte.length - 1];
  }
  return (
    <group position={position} scale={K}>
      <group position={[-PRANCHA.centro[0], -PRANCHA.centro[1], -PRANCHA.centro[2]]}>
        <group scale={[1, 1, 1]}>
          <primitive object={raiz} />
          {fio("paraVesicula", fioParaVesicula)}
          {fio("daVesicula", fioDaVesicula)}
          {fio("direto", fioDireto)}
          {bola && (
            <mesh position={bola} renderOrder={40}>
              <sphereGeometry args={[DADOS.raioDucto * 1.6, 20, 14]} />
              <meshStandardMaterial color={COR_TECIDO.bile} emissive={COR_TECIDO.bile} emissiveIntensity={0.6} roughness={0.8} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

/** Vesícula sozinha (capa: "bolsinha" fora do corpo). Malha do BodyParts3D, centrada; escala 1 = tamanho no corpo do Nico (~4 cm). */
export const VesiculaSolta: React.FC<{ position?: V3; rotation?: V3; scale?: number; menta?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, menta = 0 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/vesicula15/biliar.glb"));
  const { geo, mat, casca } = useMemo(() => {
    let m: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name.startsWith("Vesicula")) m = o as THREE.Mesh; });
    const g = (m as unknown as THREE.Mesh).geometry.clone();
    g.computeVertexNormals();
    return { geo: g, mat: tecido({ cor: COR_TECIDO.vesicula, umido: 0.25, brilho: 0.22 }), casca: new THREE.Mesh(geometriaCasca(g, 0.0012), contorno(MENTA)) };
  }, [gltf]);
  (casca.material as THREE.MeshBasicMaterial).opacity = menta;
  casca.visible = menta > 0.003;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} material={mat} renderOrder={36} castShadow />
      <primitive object={casca} />
    </group>
  );
};
