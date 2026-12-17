// Ep. 16: tórax REALISTA do BodyParts3D (CC BY 4.0, © DBCLS; crédito na descrição) dentro do Zeca de vidro.
// Modelo: public/modelos/coracao16/torax.glb + torax.json, gerados por scripts/blender/lote_16_17_12_bp3d.py (coracao16), já no espaço do
// zeca_v3.glb (metros; x = esquerda do Zeca, y = cima, z = frente). Entra no MESMO grupo do <Cast3D id="zeca_v3" scale={1} rotY={0}>.
//
// Peças: Coracao (83 peças do BP3D fundidas por um envelope de 5 mm), Pulmao_D/E (envelope da árvore dos brônquios, como no Ep. 06),
// Aorta (ascendente + arco), TroncoPulmonar (+ primeiro trecho das artérias pulmonares), CavaSup, CavaInf (cortada abaixo do coração),
// VeiasPulmonares (trecho de fora do pulmão), Traqueia, Costelas, Esterno_Cartilagens, Diafragma.
// Feito por nós: coração do doador (a mesma malha, cor neutra), lugar vazio tracejado, contorno menta de "carga", pontos de sutura
// (brilho + anel), anel de luz que corre pelo coração (o "trabalho" do coração) e o único pulso de luz.
import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/coracao16/torax.json";
import { Brilho } from "../miopia10/comum";
import { clamp01, MENTA, type V3 } from "../rim14/comum";
import { contorno, geometriaCasca, tecido } from "../rim14/tecido";

export const PONTOS = dados as unknown as Record<"coracao" | "atrio" | "cavaSup" | "cavaInf" | "pulmonar" | "aorta" | "aortaTopo", V3>;

export const COR16 = {
  coracao: "#b5655a",
  coracaoApagado: "#9b8a86",
  doador: "#c7a294",
  pulmao: "#e2b3ad",
  arteria: "#c25a52",
  veia: "#5d70a6",
  pulmonar: "#7d6fb0", // artéria pulmonar (leva sangue pobre em oxigênio): violeta, como nos atlas
  osso: "#ece1c8",
  traqueia: "#e6d3c0",
  diafragma: "#c98f84",
};

type Grupo = "coracao" | "pulmoes" | "vasos" | "ossos" | "costelas" | "outros";
const GRUPO: Record<string, Grupo> = {
  Coracao: "coracao", Pulmao_D: "pulmoes", Pulmao_E: "pulmoes",
  Aorta: "vasos", TroncoPulmonar: "vasos", CavaSup: "vasos", CavaInf: "vasos", VeiasPulmonares: "vasos",
  Costelas: "costelas", Esterno_Cartilagens: "ossos", Traqueia: "outros", Diafragma: "outros",
};
const COR: Record<string, string> = {
  Coracao: COR16.coracao, Pulmao_D: COR16.pulmao, Pulmao_E: COR16.pulmao, Aorta: COR16.arteria, TroncoPulmonar: COR16.pulmonar,
  CavaSup: COR16.veia, CavaInf: COR16.veia, VeiasPulmonares: "#b0606a", Costelas: COR16.osso, Esterno_Cartilagens: "#e6dccb",
  Traqueia: COR16.traqueia, Diafragma: COR16.diafragma,
};
const VEU: Record<Grupo, boolean> = { coracao: false, pulmoes: true, vasos: false, ossos: true, costelas: true, outros: true };
const ORDEM: Record<Grupo, number> = { pulmoes: 24, costelas: 25, ossos: 25.5, outros: 24.5, vasos: 30, coracao: 32 };

export type EstadoTorax = {
  pulmoes?: number;
  costelas?: number;
  ossos?: number;
  outros?: number;
  vasos?: number;
  /** coração do Zeca: 1 = no lugar; `sai` 0..1 leva para cima (+y local) e para fora; `apaga` 0..1 tira o brilho (cinza) */
  coracao?: number;
  sai?: number;
  apaga?: number;
  /** contorno tracejado do lugar vazio */
  vazio?: number;
  /** coração do doador: 0 = some; `doadorPos` = deslocamento (m) a partir do lugar; `carga` 0..1 = quanto do contorno menta resta */
  doador?: number;
  doadorPos?: V3;
  carga?: number;
  /** batida (escala suave), em fase 0..1 */
  batida?: number;
  /** pontos de sutura acesos, na ordem átrio, cavas, pulmonar, aorta (0..4, fracionário = o próximo acendendo) */
  pontos?: number;
  /** anel de luz correndo em volta do coração (fase 0..1); `anel` = opacidade */
  anel?: number;
  anelFase?: number;
  pulso?: number;
};

const usePecas = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/coracao16/torax.glb"));
  return useMemo(() => {
    const raiz = gltf.scene.clone(true);
    const pecas = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; base: THREE.Vector3 }>();
    raiz.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nome = m.name.replace(/_\d+$/, "").replace(/\.\d+$/, "");
      const g = GRUPO[nome];
      if (!g) return;
      const mat = tecido({ cor: COR[nome], veu: VEU[g], umido: g === "ossos" || g === "costelas" ? 0.1 : 0.4 });
      m.material = mat;
      m.renderOrder = ORDEM[g];
      m.frustumCulled = false;
      m.geometry.computeVertexNormals();
      pecas.set(nome, { mesh: m, mat, base: m.position.clone() });
    });
    const cor = pecas.get("Coracao")!.mesh;
    // lugar vazio: casca tracejada branca + máscara de profundidade (só a borda aparece) + véu menta leve
    const vazio = new THREE.Mesh(geometriaCasca(cor.geometry, 0.0012), contorno("#ffffff", true));
    vazio.position.copy(cor.position);
    vazio.renderOrder = 34;
    vazio.frustumCulled = false;
    const mascara = new THREE.Mesh(cor.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }));
    mascara.renderOrder = 33.9;
    vazio.add(mascara);
    const fantasma = new THREE.Mesh(cor.geometry, new THREE.MeshBasicMaterial({ color: MENTA, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false }));
    fantasma.renderOrder = 34.1;
    vazio.add(fantasma);
    raiz.add(vazio);
    // coração do doador: mesma malha, cor neutra, com o contorno menta de "carga" (recortado por um plano que desce)
    const plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const matD = tecido({ cor: COR16.doador, brilho: 0.2, umido: 0.55 });
    const doador = new THREE.Mesh(cor.geometry, matD);
    doador.renderOrder = 33;
    doador.frustumCulled = false;
    const cargaMat = contorno(MENTA) as THREE.MeshBasicMaterial;
    cargaMat.clippingPlanes = [plano];
    const carga = new THREE.Mesh(geometriaCasca(cor.geometry, 0.0022), cargaMat);
    carga.renderOrder = 32.8;
    doador.add(carga);
    raiz.add(doador);
    const bb = new THREE.Box3().setFromBufferAttribute(cor.geometry.attributes.position as THREE.BufferAttribute);
    return { raiz, pecas, vazio, doador, matD, carga, plano, bb };
  }, [gltf]);
};

const opac = (mat: THREE.Material, o: number) => {
  (mat as THREE.Material & { opacity: number }).opacity = o;
};

/** Caminho do anel de luz em volta do coração (elipse inclinada, no espaço do Zeca). */
const anelEm = (fase: number): V3 => {
  const c = PONTOS.coracao;
  const a = fase * Math.PI * 2;
  return [c[0] + Math.cos(a) * 0.052, c[1] + Math.sin(a) * 0.058, c[2] + 0.03 + Math.sin(a + 0.8) * 0.012];
};

export const Torax: React.FC<EstadoTorax> = (e) => {
  const { raiz, pecas, vazio, doador, matD, carga, plano, bb } = usePecas();
  const {
    pulmoes = 0.35, costelas = 0.3, ossos = 0.3, outros = 0.15, vasos = 1, coracao = 1, sai = 0, apaga = 0, vazio: vz = 0, doador: dd = 0,
    doadorPos = [0, 0, 0], carga: cg = 0, batida = 0, pontos = 0, anel = 0, anelFase = 0, pulso = 0,
  } = e;
  const bat = 1 + 0.035 * Math.max(0, Math.sin(batida * Math.PI * 2)) ** 3;
  useLayoutEffect(() => {
    const vis: Record<Grupo, number> = { coracao, pulmoes, vasos, ossos, costelas, outros };
    pecas.forEach(({ mesh, mat, base }, nome) => {
      const g = GRUPO[nome];
      const o = clamp01(vis[g]);
      mesh.visible = o > 0.003;
      opac(mat, o);
      mat.depthWrite = !VEU[g] && o > 0.6;
      if (nome === "Coracao") {
        mat.color.set(COR16.coracao).lerp(new THREE.Color(COR16.coracaoApagado), clamp01(apaga));
        mat.emissive.copy(mat.color);
        mat.emissiveIntensity = 0.16 * (1 - 0.6 * apaga);
        // sai para a FRENTE do peito (+z do Zeca): deitado na mesa, isso é para cima, para fora da janela do campo
        mesh.position.set(base.x, base.y + 0.02 * sai, base.z + 0.24 * sai);
        mesh.scale.setScalar(apaga > 0 ? 1 : bat);
      }
    });
    vazio.visible = vz > 0.003;
    ((vazio.material as THREE.ShaderMaterial).uniforms.opacidade.value = vz);
    opac((vazio.children[1] as THREE.Mesh).material as THREE.Material, 0.12 * vz);
    const base = pecas.get("Coracao")!.base;
    doador.visible = dd > 0.003;
    doador.position.set(base.x + doadorPos[0], base.y + doadorPos[1], base.z + doadorPos[2]);
    doador.scale.setScalar(bat * (1 + 0.05 * pulso));
    opac(matD, dd);
    matD.depthWrite = dd > 0.6;
    // carga: o plano corta a casca de cima para baixo (cg = 1 → casca inteira; 0 → nada); plano em coordenadas de MUNDO
    carga.visible = cg > 0.003 && dd > 0.003;
    doador.updateWorldMatrix(true, false);
    const yTopo = new THREE.Vector3(0, bb.max.y + 0.003, 0).applyMatrix4(doador.matrixWorld).y;
    const yBase = new THREE.Vector3(0, bb.min.y - 0.003, 0).applyMatrix4(doador.matrixWorld).y;
    plano.constant = yBase + (yTopo - yBase) * clamp01(cg);
    opac(carga.material as THREE.Material, dd);
  });
  const ordemP = ["atrio", "cavaSup", "pulmonar", "aorta"] as const;
  return (
    <group>
      <primitive object={raiz} />
      {pontos > 0.001 && ordemP.map((k, i) => {
        const a = clamp01(pontos - i);
        const lista: V3[] = k === "cavaSup" ? [PONTOS.cavaSup, PONTOS.cavaInf] : [PONTOS[k]];
        return lista.map((p, j) => <PontoSutura key={k + j} pos={p} a={a} />);
      })}
      {anel > 0.003 && <Brilho pos={anelEm(anelFase)} tam={0.04} cor={MENTA} opacidade={anel} ordem={62} />}
      {anel > 0.003 && <Brilho pos={anelEm(anelFase - 0.04)} tam={0.028} cor={MENTA} opacidade={anel * 0.6} ordem={62} />}
      {anel > 0.003 && <Brilho pos={anelEm(anelFase - 0.08)} tam={0.02} cor={MENTA} opacidade={anel * 0.35} ordem={62} />}
      {pulso > 0.003 && <Brilho pos={PONTOS.coracao} tam={0.22 * pulso} cor={MENTA} opacidade={pulso} ordem={63} />}
    </group>
  );
};

/** Ponto de sutura: brilho menta e um anel fino (o fio desenhado em volta da boca do vaso). Sem agulha. */
export const PontoSutura: React.FC<{ pos: V3; a: number }> = ({ pos, a }) => (a <= 0.003 ? null : (
  <group position={pos}>
    <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={61}>
      <torusGeometry args={[0.0065, 0.0012, 8, 28, Math.PI * 2 * a]} />
      <meshBasicMaterial color={MENTA} transparent depthTest={false} toneMapped={false} />
    </mesh>
    <Brilho pos={[0, 0, 0]} tam={0.022 * a} cor={MENTA} opacidade={a} ordem={62} />
  </group>
));

/** Coração do doador sozinho (plano 7), centrado na origem, com o contorno menta de "carga". Escala 1 = tamanho no Zeca (~9 cm). */
export const CoracaoSolto: React.FC<{ carga?: number; batida?: number; position?: V3; rotation?: V3; scale?: number }> = ({ carga = 1, batida = 0, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/coracao16/torax.glb"));
  const { geo, mat, casca, plano, bb } = useMemo(() => {
    let m: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name.startsWith("Coracao")) m = o as THREE.Mesh; });
    const g = (m as unknown as THREE.Mesh).geometry.clone();
    g.computeVertexNormals();
    const pl = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const cm = contorno(MENTA) as THREE.MeshBasicMaterial;
    cm.clippingPlanes = [pl];
    const box = new THREE.Box3().setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute);
    return { geo: g, mat: tecido({ cor: COR16.doador, brilho: 0.22, umido: 0.6 }), casca: new THREE.Mesh(geometriaCasca(g, 0.0025), cm), plano: pl, bb: box };
  }, [gltf]);
  const ref = React.useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.updateWorldMatrix(true, true);
    const y0 = new THREE.Vector3(0, bb.min.y - 0.003, 0).applyMatrix4(ref.current.matrixWorld).y;
    const y1 = new THREE.Vector3(0, bb.max.y + 0.003, 0).applyMatrix4(ref.current.matrixWorld).y;
    plano.constant = y0 + (y1 - y0) * clamp01(carga);
    casca.visible = carga > 0.003;
  });
  const bat = 1 + 0.035 * Math.max(0, Math.sin(batida * Math.PI * 2)) ** 3;
  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale * bat}>
      <mesh geometry={geo} material={mat} renderOrder={33} castShadow />
      <primitive object={casca} />
    </group>
  );
};
