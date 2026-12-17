// Ep. 08: a pedra (cristal amarelo facetado) e a pedra em pedacinhos (com o ÚNICO pulso de luz do episódio).
// Sem estilhaço realista: os pedaços são cristaizinhos iguais à pedra, que se afastam pouco e ficam juntos.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Brilho, clamp01, CONTORNO, PEDRA, rnd, suave, type V3 } from "./comum";

/** Geometria de cristal: icosaedro com vértices mexidos (determinístico por `semente`), facetado. Raio ~1. */
const geoCristal = (semente: number, detalhe = 1, aspereza = 0.22) => {
  const g = new THREE.IcosahedronGeometry(1, detalhe);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const mapa = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!mapa.has(k)) mapa.set(k, 1 - aspereza / 2 + aspereza * rnd(semente * 97 + mapa.size));
    const f = mapa.get(k)!;
    pos.setXYZ(i, pos.getX(i) * f * 1.08, pos.getY(i) * f * 0.92, pos.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
};
const _geos = new Map<string, THREE.BufferGeometry>();
const cristal = (semente: number, detalhe = 1) => {
  const k = `${semente}|${detalhe}`;
  if (!_geos.has(k)) _geos.set(k, geoCristal(semente, detalhe));
  return _geos.get(k)!;
};

export type PedraCristalProps = {
  pos?: V3;
  /** Raio em unidades do mundo. */
  raio: number;
  /** Giro (rad) em volta de um eixo inclinado: a pedra rola ao descer. */
  giro?: number;
  semente?: number;
  /** Contorno petróleo (lê melhor sobre o vidro menta/amarelo). */
  contorno?: boolean;
  /** Desenha por cima de tudo (dentro da tampa nas costas, por exemplo). */
  sobrepor?: boolean;
  opacidade?: number;
  /** renderOrder base (contorno = ordem, cristal = ordem + 1). */
  ordem?: number;
};

/** A pedra: cristal amarelo facetado, com contorno escuro fino. */
export const PedraCristal: React.FC<PedraCristalProps> = ({ pos = [0, 0, 0], raio, giro = 0, semente = 3, contorno = true, sobrepor = false, opacidade = 1, ordem = 60 }) => {
  const g = cristal(semente);
  if (raio <= 1e-4 || opacidade <= 0.001) return null;
  return (
    <group position={pos} rotation={[giro * 0.7, giro, giro * 0.3]} scale={raio}>
      {contorno ? (
        <mesh geometry={g} scale={1.13} renderOrder={ordem}>
          <meshBasicMaterial color={CONTORNO} side={THREE.BackSide} transparent opacity={0.9 * opacidade} depthTest={!sobrepor} depthWrite={false} />
        </mesh>
      ) : null}
      <mesh geometry={g} renderOrder={ordem + 1}>
        <meshStandardMaterial color={PEDRA} emissive={PEDRA} emissiveIntensity={0.32} roughness={0.32} metalness={0.05} flatShading transparent opacity={opacidade} depthTest={!sobrepor} />
      </mesh>
    </group>
  );
};

/** Direções (esfera de Fibonacci) e tamanhos dos pedacinhos: fixos. */
const N_PEDACOS = 11;
const PEDACOS = Array.from({ length: N_PEDACOS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / N_PEDACOS;
  const r = Math.sqrt(1 - y * y);
  const th = i * 2.39996;
  return { dir: [Math.cos(th) * r, y, Math.sin(th) * r] as V3, tam: 0.34 + 0.14 * rnd(i + 40), giro: rnd(i + 80) * 6 };
});

export type PedraPedacosProps = {
  pos?: V3;
  raio: number;
  /** 0 = pedra inteira · 0,2 = pico do pulso de luz · 0,25 em diante = pedacinhos se afastando · 1 = pedaços parados. */
  quebra: number;
  /** Quanto os pedaços se afastam (múltiplo do raio). */
  espalha?: number;
  /** Força do pulso de luz (1 = padrão; 0 = sem pulso). É o ÚNICO pulso do episódio. */
  pulso?: number;
  /** Deslocamento extra por pedaço (ex.: descendo pelo ureter); recebe o índice e devolve [x,y,z]. */
  desvio?: (i: number) => V3;
  sobrepor?: boolean;
  ordem?: number;
};

/** Pedra que vira pedacinhos com um pulso de luz. */
export const PedraPedacos: React.FC<PedraPedacosProps> = ({ pos = [0, 0, 0], raio, quebra, espalha = 1.9, pulso = 1, desvio, sobrepor = false, ordem = 60 }) => {
  const q = clamp01(quebra);
  const luz = pulso * (q < 0.2 ? suave(0.05, 0.2, q) : 1 - suave(0.2, 0.55, q));
  const abre = suave(0.2, 1, q);
  const ab = 1 - Math.pow(1 - abre, 3);
  const pedacos = useMemo(() => PEDACOS, []);
  return (
    <group position={pos}>
      {q < 0.2 ? <PedraCristal raio={raio * (1 + 0.06 * suave(0.05, 0.2, q))} sobrepor={sobrepor} ordem={ordem} /> : null}
      {q >= 0.2
        ? pedacos.map((p, i) => {
            const d = raio * (0.42 + (espalha - 0.42) * ab);
            const extra = desvio ? desvio(i) : ([0, 0, 0] as V3);
            return <PedraCristal key={i} semente={i + 11} pos={[p.dir[0] * d + extra[0], p.dir[1] * d + extra[1], p.dir[2] * d + extra[2]]} raio={raio * p.tam} giro={p.giro + ab * 0.8} sobrepor={sobrepor} ordem={ordem} />;
          })
        : null}
      {luz > 0.01 ? (
        <>
          <Brilho pos={[0, 0, 0]} tam={raio * 10 * (0.6 + 0.4 * luz)} cor="#fff6cf" opacidade={0.95 * luz} ordem={ordem + 20} />
          <Brilho pos={[0, 0, 0]} tam={raio * 5} cor="#ffffff" opacidade={luz} ordem={ordem + 21} />
        </>
      ) : null}
    </group>
  );
};
