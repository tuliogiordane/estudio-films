// Ep. 21: maquete do coração REALISTA (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição) com as coronárias de verdade.
// Modelo: public/modelos/ponte21/coracao.glb + coracao.json, gerados por scripts/blender/lote_20_21_22_bp3d.py (coracao21).
// Espaço: metros, escala 2 (o coração tem ~0,22 m); x = esquerda do paciente, y = cima, z = frente; centro do músculo na origem.
// Peças BodyParts3D: Musculo (as câmaras do conceito "heart", envelope fino), Coronarias (artérias coronárias esquerda e direita),
// CoronariasEstreita (a mesma árvore com a descendente anterior apertada; deformação nossa), VeiasCardiacas, Aorta, TroncoPulmonar, CavaSup.
// Feitos por nós: a placa amarelada dentro do aperto, a PONTE (enxerto de safena da aorta até a DA depois do aperto, por fora do
// músculo e do tronco pulmonar: caminho calculado no Blender), as bolinhas do fluxo (vermelhas lisas, sem sangue) e o pulso único.
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/ponte21/coracao.json";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

export const C21 = dados as unknown as { centro: V3; daEixo: V3[]; iEstreito: number; iPonte: number; raioDA: number; ponte: V3[]; aortaPonte: V3; aortaTopo: V3 };

export const COR21 = { musculo: "#b8665b", arteria: "#d0574f", veia: "#6a7bb0", aorta: "#c95a52", pulmonar: "#8a76b8", cava: "#6273a8", ponte: "#7f8fc4", placa: "#f1d27a", bolinha: "#e0554f" };

const usePecas = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/ponte21/coracao.glb"));
  return useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
};

const curva = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");

export type EstadoCoracao = {
  /** 1 = DA quase fechada (aperto e placa) */
  estreito?: number;
  /** 0..1 = a ponte nasce da aorta e chega à DA */
  ponte?: number;
  /** fase das bolinhas (0..1, repete); `fluxo` = opacidade */
  fluxo?: number;
  fase?: number;
  /** destaque menta na DA (contorno do ramo da frente) */
  destaque?: number;
  /** único pulso de luz (0..1..0); o músculo abaixo do aperto fica mais vivo */
  pulso?: number;
  /** músculo "cansado" abaixo do aperto (0..1): um pouco mais apagado */
  cansado?: number;
};

/** Bolinha de fluxo: esfera lisa vermelha (sem sangue). */
const Bolinha: React.FC<{ p: THREE.Vector3; r: number; o: number }> = ({ p, r, o }) => (
  <mesh position={p} renderOrder={60}>
    <sphereGeometry args={[r, 16, 12]} />
    <meshStandardMaterial color={COR21.bolinha} roughness={0.35} emissive={COR21.bolinha} emissiveIntensity={0.35} transparent opacity={o} />
  </mesh>
);

export const CoracaoMaquete: React.FC<EstadoCoracao & { escala?: number }> = ({ estreito = 0, ponte = 0, fluxo = 0, fase = 0, destaque = 0, pulso = 0, cansado = 0, escala = 1 }) => {
  const m = usePecas();
  const mats = useMemo(() => ({
    musculo: tecido({ cor: COR21.musculo, brilho: 0.18, umido: 0.55 }),
    arteria: tecido({ cor: COR21.arteria, brilho: 0.22, umido: 0.6 }),
    veia: tecido({ cor: COR21.veia, brilho: 0.15, umido: 0.5 }),
    aorta: tecido({ cor: COR21.aorta, brilho: 0.18, umido: 0.55 }),
    pulmonar: tecido({ cor: COR21.pulmonar, brilho: 0.16, umido: 0.55 }),
    cava: tecido({ cor: COR21.cava, brilho: 0.15, umido: 0.5 }),
    ponte: tecido({ cor: COR21.ponte, brilho: 0.25, umido: 0.6 }),
  }), []);
  const pu = Math.sin(Math.PI * clamp01(pulso));
  mats.musculo.emissive = new THREE.Color(COR21.musculo).lerp(new THREE.Color("#5a5050"), 0.5 * clamp01(cansado)).lerp(new THREE.Color(MENTA), 0.3 * pu);
  mats.musculo.emissiveIntensity = 0.18 + 0.22 * pu;
  mats.ponte.emissive = new THREE.Color(COR21.ponte).lerp(new THREE.Color(MENTA), 0.6 * pu + 0.25 * clamp01(destaque));
  const eixo = useMemo(() => curva(C21.daEixo), []);
  const caminhoPonte = useMemo(() => curva(C21.ponte), []);
  const geoPonte = useMemo(() => {
    const p = clamp01(ponte);
    if (p <= 0.001) return null;
    const pts = caminhoPonte.getSpacedPoints(80).slice(0, Math.max(2, Math.round(80 * p) + 1));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, C21.raioDA * 1.35, 16, false);
  }, [ponte, caminhoPonte]);
  // fração do eixo da DA onde estão o aperto e a chegada da ponte
  const n = C21.daEixo.length - 1;
  const uE = C21.iEstreito / n, uP = C21.iPonte / n;
  const placa = useMemo(() => {
    const p = eixo.getPointAt(uE); const t = eixo.getTangentAt(uE);
    return { p, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t) };
  }, [eixo, uE]);
  // bolinhas: 12 no caminho; com aperto e sem ponte, param e se amontoam antes do aperto; com ponte, metade vai por ela
  const bolas: { p: THREE.Vector3; o: number }[] = [];
  if (fluxo > 0.01) {
    const N = 12;
    for (let i = 0; i < N; i++) {
      const s = (i / N + fase) % 1;
      const porPonte = ponte > 0.98 && i % 2 === 1;
      if (porPonte) {
        // aorta → ponte → DA depois do aperto → ponta
        if (s < 0.55) bolas.push({ p: caminhoPonte.getPointAt(s / 0.55), o: fluxo });
        else bolas.push({ p: eixo.getPointAt(mix(uP, 1, (s - 0.55) / 0.45)), o: fluxo * (1 - clamp01((s - 0.9) / 0.1)) });
      } else {
        let u = s;
        if (estreito > 0.5) {
          // engarrafa: antes do aperto ficam amontoadas; depois dele passam poucas (só 1 em 4)
          const fila = uE - 0.035 - 0.012 * (i % 4);
          if (i % 4 !== 0) u = Math.min(u, fila);
        }
        bolas.push({ p: eixo.getPointAt(u), o: fluxo * (1 - clamp01((u - 0.92) / 0.08)) });
      }
    }
  }
  const Peca = ({ nome, mat, ordem = 20 }: { nome: string; mat: THREE.Material; ordem?: number }) =>
    m[nome] ? <mesh geometry={m[nome].geometry} material={mat} position={m[nome].position} renderOrder={ordem} castShadow /> : null;
  return (
    <group scale={escala}>
      <Peca nome="Musculo" mat={mats.musculo} />
      <Peca nome="Aorta" mat={mats.aorta} />
      <Peca nome="TroncoPulmonar" mat={mats.pulmonar} />
      <Peca nome="CavaSup" mat={mats.cava} />
      <Peca nome="VeiasCardiacas" mat={mats.veia} ordem={22} />
      <Peca nome={estreito > 0.5 ? "CoronariasEstreita" : "Coronarias"} mat={mats.arteria} ordem={24} />
      {estreito > 0.5 && (
        <mesh position={placa.p} quaternion={placa.q} renderOrder={26}>
          <cylinderGeometry args={[C21.raioDA * 0.95, C21.raioDA * 0.95, C21.raioDA * 3.2, 20, 1, true]} />
          <meshStandardMaterial color={COR21.placa} roughness={0.5} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}
      {destaque > 0.01 && (
        <mesh renderOrder={30}>
          <tubeGeometry args={[eixo, 120, C21.raioDA * 1.9, 10, false]} />
          <meshBasicMaterial color={MENTA} transparent opacity={0.35 * destaque} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {geoPonte && <mesh geometry={geoPonte} material={mats.ponte} renderOrder={28} castShadow />}
      {bolas.map((b, i) => <Bolinha key={i} p={b.p} r={C21.raioDA * 0.85} o={b.o} />)}
    </group>
  );
};

/** Pontos úteis em coordenadas da maquete. */
export const pontoDA = (u: number): V3 => curva(C21.daEixo).getPointAt(u).toArray() as V3;
export const U_ESTREITO = C21.iEstreito / (C21.daEixo.length - 1);
export const U_PONTE = C21.iPonte / (C21.daEixo.length - 1);
