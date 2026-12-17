// Ep. 14: anatomia REALISTA do BodyParts3D (CC BY 4.0, © DBCLS; crédito na descrição) dentro do Nico de vidro.
// Modelo: public/modelos/rim14/anatomia.glb + anatomia.json, gerados por scripts/blender/tronco_nico_bp3d.py (rim14), já no espaço do
// nico_v4.glb (metros; x = esquerda do Nico, y = cima, z = frente). Por isso tudo entra no MESMO grupo do <Cast3D> e cai no lugar.
//
// Peças (nomes do GLB):
//  rins nativos Rim_D/Rim_E (os "antigos", no alto e atrás, junto à coluna, sob as últimas costelas), Ureter_D/E, Bexiga;
//  vasos Aorta, VeiaCava, IliacaComum_A/V, IliacaInterna_A, IliacaExterna_A_D/E, IliacaExterna_V_D/E, Femoral_A_D/E (até a coxa);
//  ossos Quadril_D/E, Sacro, Coluna (T10 a L5), Costelas_Baixas (10ª a 12ª), Costelas, Esterno_Cartilagens;
//  vísceras (véu) Figado, Vesicula, Estomago, Duodeno, Pancreas, Delgado, Colon, Baco;
//  Rim_Novo: cópia do rim direito, girada e posta na fossa ilíaca direita, na frente dos vasos ilíacos externos.
// O que NÃO existe no BodyParts3D foi feito por nós no TSX (tubos lisos pelos caminhos do JSON): artéria, veia e ureter do rim novo
// (com o "toco" que vem com ele no gelo) e a veia femoral (o BodyParts3D 4.0 não tem).
import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/rim14/anatomia.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { Brilho, cortaPolilinha } from "../miopia10/comum";
import { clamp01, MENTA, type V3 } from "./comum";
import { contorno, COR_TECIDO, geometriaCasca, tecido } from "./tecido";

export const DADOS = dados as unknown as {
  caminhos: Record<"arteria" | "veia" | "ureter" | "femoralVeiaD" | "femoralVeiaE", V3[]>;
  raios: Record<"arteria" | "veia" | "ureter" | "femoralA" | "femoralV", number>;
  encaixes: Record<"arteria" | "veia" | "ureter", V3>;
  hilo: V3;
  rimNovoCentro: V3;
  rinsAntigos: { D: V3; E: V3 };
};
/** Pontos úteis (espaço do Nico) para câmera e rótulos. */
export const PONTOS = {
  rimNovo: DADOS.rimNovoCentro,
  rimAntigoD: DADOS.rinsAntigos.D,
  rimAntigoE: DADOS.rinsAntigos.E,
  bexiga: [0, 0.918, -0.005] as V3,
  encaixeA: DADOS.encaixes.arteria,
  encaixeV: DADOS.encaixes.veia,
  encaixeU: DADOS.encaixes.ureter,
  coxaD: [-0.042, 0.83, 0.017] as V3,
};

type Grupo = "antigos" | "urinario" | "vasos" | "vasosRim" | "ossos" | "costelasBaixas" | "visceras" | "novo";
const GRUPO: Record<string, Grupo> = {
  Rim_D: "antigos", Rim_E: "antigos",
  Ureter_D: "urinario", Ureter_E: "urinario", Bexiga: "urinario",
  Aorta: "vasos", VeiaCava: "vasos", IliacaComum_A: "vasos", IliacaComum_V: "vasos", IliacaInterna_A: "vasos",
  IliacaExterna_A_D: "vasosRim", IliacaExterna_V_D: "vasosRim", Femoral_A_D: "vasosRim",
  IliacaExterna_A_E: "vasos", IliacaExterna_V_E: "vasos", Femoral_A_E: "vasos",
  Quadril_D: "ossos", Quadril_E: "ossos", Sacro: "ossos", Coluna: "ossos", Costelas: "ossos", Esterno_Cartilagens: "ossos",
  Costelas_Baixas: "costelasBaixas",
  Figado: "visceras", Vesicula: "visceras", Estomago: "visceras", Duodeno: "visceras", Pancreas: "visceras", Delgado: "visceras", Colon: "visceras", Baco: "visceras",
  Rim_Novo: "novo",
};
const COR: Record<string, string> = {
  Rim_D: COR_TECIDO.rim, Rim_E: COR_TECIDO.rim, Rim_Novo: COR_TECIDO.rim,
  Ureter_D: COR_TECIDO.ureter, Ureter_E: COR_TECIDO.ureter, Bexiga: COR_TECIDO.bexiga,
  Aorta: COR_TECIDO.arteria, IliacaComum_A: COR_TECIDO.arteria, IliacaInterna_A: COR_TECIDO.arteria, IliacaExterna_A_D: COR_TECIDO.arteria, IliacaExterna_A_E: COR_TECIDO.arteria, Femoral_A_D: COR_TECIDO.arteria, Femoral_A_E: COR_TECIDO.arteria,
  VeiaCava: COR_TECIDO.veia, IliacaComum_V: COR_TECIDO.veia, IliacaExterna_V_D: COR_TECIDO.veia, IliacaExterna_V_E: COR_TECIDO.veia,
  Quadril_D: COR_TECIDO.osso, Quadril_E: COR_TECIDO.osso, Sacro: COR_TECIDO.osso, Coluna: COR_TECIDO.osso, Costelas: COR_TECIDO.osso, Costelas_Baixas: COR_TECIDO.osso, Esterno_Cartilagens: "#e6dccb",
  Figado: COR_TECIDO.figado, Vesicula: COR_TECIDO.vesicula, Estomago: COR_TECIDO.estomago, Duodeno: COR_TECIDO.duodeno, Pancreas: COR_TECIDO.pancreas, Delgado: COR_TECIDO.delgado, Colon: COR_TECIDO.colon, Baco: COR_TECIDO.baco,
};
/** Ordem de desenho (todos depois do vidro do Nico, 20). Véus primeiro (não escrevem profundidade), opacos depois. */
const ORDEM: Record<Grupo, number> = { visceras: 24, ossos: 25, costelasBaixas: 25.5, vasos: 30, vasosRim: 30.5, urinario: 31, antigos: 32, novo: 33 };

export type EstadoAnatomia = {
  /** 0 = cor natural, 1 = apagado (cinza). Os rins antigos ficam apagados no vídeo todo. */
  apagaAntigos?: number;
  antigos?: number;
  /** contorno tracejado dos rins antigos (gancho, "antigos") */
  tracejadoAntigos?: number;
  /** contorno de cada um dos três rins (plano 9: 1, 2, 3) */
  acende?: [number, number, number];
  /** brilho do único pulso de luz (no 3º rim) */
  pulso?: number;
  urinario?: number;
  vasos?: number;
  /** vasos da perna do lado do rim novo (plano 6A) */
  vasosRim?: number;
  ossos?: number;
  costelasBaixas?: number;
  visceras?: number;
  /** rim novo: 0 = some, 1 = no lugar. `rimNovoPos` leva o rim (com os tocos) a outro ponto (arco de chegada). */
  rimNovo?: number;
  rimNovoPos?: V3;
  rimNovoMenta?: number;
  /** contorno tracejado do lugar vazio (4B) */
  lugarVazio?: number;
  /** progresso de cada ligação, do hilo até o vaso/bexiga (0..1) e brilho do ponto de encaixe */
  ligacoes?: Partial<Record<"arteria" | "veia" | "ureter", number>>;
  pontos?: Partial<Record<"arteria" | "veia" | "ureter", number>>;
  veiaFemoral?: number;
};

const curvaPontos = (pts: V3[], n = 40): V3[] => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return c.getSpacedPoints(n).map((v) => [v.x, v.y, v.z] as V3);
};

/** Tubo de tecido liso por uma lista de pontos, com `progresso` (cresce do primeiro ao último ponto) e ponta arredondada. */
export const TuboTecido: React.FC<{ pts: V3[]; r: number; cor: string; progresso?: number; opacidade?: number; ordem?: number }> = ({ pts, r, cor, progresso = 1, opacidade = 1, ordem = 33 }) => {
  const liso = useMemo(() => curvaPontos(pts), [pts]);
  const mat = useMemo(() => tecido({ cor, brilho: 0.18 }), [cor]);
  const parte = cortaPolilinha(liso, progresso);
  const geo = useMemo(() => {
    if (parte.length < 2) return null;
    const c = new THREE.CatmullRomCurve3(parte.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(c, Math.max(8, parte.length * 3), r, 14, false);
  }, [parte, r]);
  mat.opacity = opacidade;
  mat.depthWrite = opacidade > 0.6;
  if (!geo || opacidade <= 0.001 || progresso <= 0.001) return null;
  const fim = parte[parte.length - 1];
  return (
    <group>
      <mesh geometry={geo} material={mat} renderOrder={ordem} />
      <mesh position={fim} material={mat} renderOrder={ordem}><sphereGeometry args={[r, 14, 10]} /></mesh>
      <mesh position={parte[0]} material={mat} renderOrder={ordem}><sphereGeometry args={[r, 14, 10]} /></mesh>
    </group>
  );
};

/** Carrega e prepara as peças (materiais próprios, cascas de contorno). */
const usePecas = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/rim14/anatomia.glb"));
  return useMemo(() => {
    const raiz = gltf.scene.clone(true);
    const pecas = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; base: V3 }>();
    const cascas = new Map<string, { menta: THREE.Mesh; tracejado: THREE.Mesh }>();
    raiz.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nome = m.name.replace(/_\d+$/, "").replace(/\.\d+$/, "");
      const g = GRUPO[nome];
      if (!g) return;
      const veu = g === "visceras" || g === "ossos" || g === "costelasBaixas";
      const mat = tecido({ cor: COR[nome] ?? "#d9b3a3", veu, umido: g === "ossos" || g === "costelasBaixas" ? 0.1 : 0.35 });
      m.material = mat;
      m.renderOrder = ORDEM[g];
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      m.geometry.computeVertexNormals();
      pecas.set(nome, { mesh: m, mat, base: [m.position.x, m.position.y, m.position.z] });
      if (g === "antigos" || g === "novo") {
        const casca = geometriaCasca(m.geometry, 0.0028);
        const menta = new THREE.Mesh(casca, contorno(MENTA));
        const tracejado = new THREE.Mesh(geometriaCasca(m.geometry, 0.0034), contorno("#ffffff", true));
        menta.renderOrder = tracejado.renderOrder = ORDEM[g] - 0.2;
        menta.frustumCulled = tracejado.frustumCulled = false;
        m.add(menta);
        m.add(tracejado);
        cascas.set(nome, { menta, tracejado });
      }
    });
    // lugar vazio (4B): casca tracejada menta no ponto do rim novo, sem o rim
    const novo = pecas.get("Rim_Novo")!.mesh;
    const vazio = new THREE.Mesh(geometriaCasca(novo.geometry, 0.002), contorno(MENTA, true));
    vazio.position.copy(novo.position);
    vazio.renderOrder = 34;
    vazio.frustumCulled = false;
    // máscara: o rim "invisível" só escreve profundidade, então a casca tracejada aparece só na borda (contorno), não no meio
    const mascara = new THREE.Mesh(novo.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }));
    mascara.renderOrder = 33.9;
    mascara.frustumCulled = false;
    vazio.add(mascara);
    mascara.position.set(0, 0, 0);
    // véu menta bem leve dentro do contorno (o lugar "reservado")
    const fantasma = new THREE.Mesh(novo.geometry, new THREE.MeshBasicMaterial({ color: MENTA, transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false }));
    fantasma.renderOrder = 34.1;
    vazio.add(fantasma);
    raiz.add(vazio);
    return { raiz, pecas, cascas, vazio };
  }, [gltf]);
};

const opac = (mat: THREE.Material, o: number) => {
  (mat as THREE.Material & { opacity: number }).opacity = o;
};

export const AnatomiaRim: React.FC<EstadoAnatomia> = (e) => {
  const { raiz, pecas, cascas, vazio } = usePecas();
  const {
    apagaAntigos = 1, antigos = 1, tracejadoAntigos = 0, acende = [0, 0, 0], pulso = 0, urinario = 1, vasos = 0.85, vasosRim, ossos = 0.45,
    costelasBaixas, visceras = 0.2, rimNovo = 1, rimNovoPos, rimNovoMenta = 0, lugarVazio = 0, ligacoes = {}, pontos = {}, veiaFemoral,
  } = e;
  const vis: Record<Grupo, number> = { antigos, urinario, vasos, vasosRim: vasosRim ?? vasos, ossos, costelasBaixas: costelasBaixas ?? ossos, visceras, novo: rimNovo };
  const posNovo: V3 = rimNovoPos ?? DADOS.rimNovoCentro;
  const desloc: V3 = [posNovo[0] - DADOS.rimNovoCentro[0], posNovo[1] - DADOS.rimNovoCentro[1], posNovo[2] - DADOS.rimNovoCentro[2]];
  useLayoutEffect(() => {
    pecas.forEach(({ mesh, mat, base }, nome) => {
      const g = GRUPO[nome];
      let o = clamp01(vis[g]);
      const veu = g === "visceras" || g === "ossos" || g === "costelasBaixas";
      if (g === "antigos") {
        mat.color.set(COR[nome]).lerp(new THREE.Color(COR_TECIDO.rimApagado), 0.75 * apagaAntigos);
        mat.emissive.copy(mat.color);
      }
      mesh.visible = o > 0.003;
      opac(mat, o);
      mat.depthWrite = !veu && o > 0.6;
      if (nome === "Rim_Novo") mesh.position.set(posNovo[0], posNovo[1], posNovo[2]);
      else mesh.position.set(...base);
    });
    const brilhoN = [acende[0], acende[1], acende[2]];
    const casc = [cascas.get("Rim_D")!, cascas.get("Rim_E")!, cascas.get("Rim_Novo")!];
    casc.forEach((c, i) => {
      const a = clamp01(Math.max(brilhoN[i], i === 2 ? rimNovoMenta : 0));
      c.menta.visible = a > 0.003;
      opac(c.menta.material as THREE.Material, a * (i === 2 ? 1 : 0.9));
      c.menta.scale.setScalar(1 + (i === 2 ? 0.06 * pulso : 0));
      const tr = i < 2 ? tracejadoAntigos : 0;
      c.tracejado.visible = tr > 0.003;
      ((c.tracejado.material as THREE.ShaderMaterial).uniforms.opacidade.value = tr);
    });
    vazio.visible = lugarVazio > 0.003;
    ((vazio.material as THREE.ShaderMaterial).uniforms.opacidade.value = lugarVazio);
    opac((vazio.children[1] as THREE.Mesh).material as THREE.Material, 0.18 * lugarVazio);
  });
  const C = DADOS.caminhos;
  const R = DADOS.raios;
  // os 2 primeiros pontos de cada ligação são o "toco" que vem com o rim; o resto cresce até o vaso/bexiga
  const toco = (pts: V3[]) => pts.slice(0, 2).map((p) => [p[0] + desloc[0], p[1] + desloc[1], p[2] + desloc[2]] as V3);
  const lig = (k: "arteria" | "veia" | "ureter") => clamp01(ligacoes[k] ?? 0);
  const cores = { arteria: COR_TECIDO.arteria, veia: COR_TECIDO.veia, ureter: COR_TECIDO.ureter };
  return (
    <group>
      <primitive object={raiz} />
      {rimNovo > 0.003 && (["arteria", "veia", "ureter"] as const).map((k) => (
        <React.Fragment key={k}>
          {lig(k) <= 0.001 && <TuboTecido pts={[toco(C[k])[0], toco(C[k])[1], [toco(C[k])[1][0] + 0.003, toco(C[k])[1][1] - (k === "ureter" ? 0.004 : 0), toco(C[k])[1][2]]]} r={R[k]} cor={cores[k]} opacidade={rimNovo} />}
          {lig(k) > 0.001 && <TuboTecido pts={C[k]} r={R[k]} cor={cores[k]} progresso={0.12 + 0.88 * lig(k)} opacidade={rimNovo} />}
          {(pontos[k] ?? 0) > 0.003 && <Brilho pos={DADOS.encaixes[k]} tam={0.028 * (0.6 + 0.4 * (pontos[k] ?? 0))} cor={MENTA} opacidade={pontos[k] ?? 0} ordem={60} />}
        </React.Fragment>
      ))}
      {(veiaFemoral ?? vis.vasosRim) > 0.003 && <TuboTecido pts={C.femoralVeiaD} r={R.femoralV} cor={COR_TECIDO.veia} opacidade={veiaFemoral ?? vis.vasosRim} ordem={30.5} />}
      {vis.vasos > 0.003 && <TuboTecido pts={C.femoralVeiaE} r={R.femoralV} cor={COR_TECIDO.veia} opacidade={vis.vasos} ordem={30} />}
      {pulso > 0.003 && <Brilho pos={posNovo} tam={0.12 * pulso} cor={MENTA} opacidade={pulso} ordem={61} />}
    </group>
  );
};

/** Rim novo sozinho (caixa térmica, mãos): mesma malha do BodyParts3D, com os tocos de artéria, veia e ureter, centrado na origem.
 * Escala 1 = tamanho no corpo do Nico (~8 cm). */
export const RimSolto: React.FC<{ menta?: number; position?: V3; rotation?: V3; scale?: number; opacidade?: number }> = ({ menta = 0, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, opacidade = 1 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/rim14/anatomia.glb"));
  const { geo, mat, casca } = useMemo(() => {
    let m: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name.startsWith("Rim_Novo")) m = o as THREE.Mesh; });
    const g = (m as unknown as THREE.Mesh).geometry.clone();
    g.computeVertexNormals();
    return { geo: g, mat: tecido({ cor: "#b77a70", brilho: 0.2, umido: 0.55 }), casca: new THREE.Mesh(geometriaCasca(g, 0.0025), contorno(MENTA)) };
  }, [gltf]);
  mat.opacity = opacidade;
  opac(casca.material as THREE.Material, menta);
  casca.visible = menta > 0.003;
  const c = DADOS.rimNovoCentro;
  const rel = (pts: V3[]) => pts.slice(0, 2).map((p) => [p[0] - c[0], p[1] - c[1], p[2] - c[2]] as V3);
  const R = DADOS.raios;
  const C = DADOS.caminhos;
  const ponta = (pts: V3[], dy = 0): V3[] => [...pts, [pts[1][0] + 0.004, pts[1][1] + dy, pts[1][2] - 0.001]];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} material={mat} renderOrder={33} castShadow />
      <primitive object={casca} />
      <TuboTecido pts={ponta(rel(C.arteria))} r={R.arteria} cor={COR_TECIDO.arteria} opacidade={opacidade} />
      <TuboTecido pts={ponta(rel(C.veia))} r={R.veia} cor={COR_TECIDO.veia} opacidade={opacidade} />
      <TuboTecido pts={ponta(rel(C.ureter), -0.01)} r={R.ureter} cor={COR_TECIDO.ureter} opacidade={opacidade} />
    </group>
  );
};

/** Avental de paciente: camisa e calça do nico_v4 lisas, num verde-água claro. */
export const AVENTAL = { tint: { shirt: "#a9d8d0", shirt_hem: "#a9d8d0", placket: "#a9d8d0", button: "#e9f5f2", collar: "#a9d8d0", pants: "#8cc4bd" }, liso: ["shirt", "pants", "collar", "placket"] };

/** Nico de vidro em pé com a anatomia dentro. `giro` = rotação no eixo vertical (0 = de frente; −π/2 = perfil olhando para a direita da tela). */
export const NicoAnatomia: React.FC<{ position?: V3; giro?: number; vidro?: number; morphs?: Morphs; pose?: Pose; anatomia?: EstadoAnatomia }> = ({ position = [0, 0, 0], giro = 0, vidro = 0.22, morphs, pose, anatomia = {} }) => (
  <group position={position} rotation={[0, giro, 0]}>
    <Cast3D id="nico_v4" scale={1} rotY={0} bodyOpacity={vidro} hide={vidro < 0.999 ? ["shirt_hem"] : undefined} morphs={morphs} pose={pose} tint={AVENTAL.tint} liso={AVENTAL.liso} />
    <AnatomiaRim {...anatomia} />
  </group>
);
