// Ep. 05, trecho "facoemulsificação": a ponta de ultrassom entra pela incisão, o cristalino turvo se parte e os
// pedaços entram na ponta até a cápsula ficar vazia. Estilizado; a haste gira em torno do ponto da incisão.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import fala from "../../../public/voice/catarata-guia/pt-eleven/facoemulsificacao.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Eixo, PontaFaco, R_JANELA } from "./Instrumentos";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { Capsula, CRIST, CristalinoNatural, Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const FACO05_FRAMES = 145; // duração da decupagem
const PARTE = 54; // o cristalino se parte ("quebrado")
type V = [number, number, number];
const BASE = new THREE.Vector3(1.2, 8.3, 0.55); // pose aprovada
const EIXO = new THREE.Vector3(8.6, 12.2, 1).sub(BASE).normalize();
const INCISAO = BASE.clone().addScaledVector(EIXO, 5.2);
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** Onde a ponta trabalha: vai aos poucos de um lado ao outro, sempre perto do centro da janela. */
const alvo = (f: number) =>
  new THREE.Vector3(
    interpolate(f, [14, 40, 60, 82, 104, 128], [1.7, 0.9, 1.3, 0.5, 1.0, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(f, [14, 40, 60, 82, 104, 128], [8.85, 8.55, 8.2, 8.0, 7.9, 8.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    0.55,
  );
const pontaEm = (f: number) => {
  const p = alvo(f);
  const recuo = 9 * (1 - suave(f, 0, 14)) + 9 * suave(f, 130, FACO05_FRAMES);
  const treme = f > 14 && f < 128 ? Math.sin(f * 2.9) * 0.035 : 0; // vibração do ultrassom
  return p.addScaledVector(EIXO, recuo + treme);
};

// pedaços que, juntos, ocupam o lugar do cristalino (metade de trás do corte)
const LUGARES: [number, number, number, number][] = [
  [2.2, 8.2, -0.6, 1.25], [0.4, 8.35, -0.5, 1.2], [-1.4, 8.2, -0.7, 1.25], [-3.0, 7.7, -0.6, 1.05], [3.3, 7.4, -0.7, 0.95],
  [1.6, 6.8, -0.4, 1.3], [-0.4, 6.5, -0.2, 1.4], [-2.1, 6.9, -0.5, 1.25], [0.5, 7.5, -1.9, 1.35], [-1.6, 7.4, -2.2, 1.1],
  [2.2, 7.3, -2.1, 1.0], [-0.5, 8.0, -2.4, 0.95], [-3.3, 7.4, -1.6, 0.8], [0.8, 6.3, -1.9, 1.0],
];
const CORES = ["#a9772a", "#8f5f1e", "#b78c3a", "#9a6c24"];
/** Ordem de aspiração: os mais perto da ponta primeiro. */
const ORDEM = LUGARES.map((l, i) => ({ i, d: Math.hypot(l[0] - BASE.x, l[1] - BASE.y, l[2] - BASE.z) }))
  .sort((a, b) => a.d - b.d)
  .map((x) => x.i);

const Pedacos: React.FC<{ f: number; boca: THREE.Vector3 }> = ({ f, boca }) => {
  const geos = useMemo(
    () =>
      LUGARES.map(([, , , r], n) => {
        const solta = new THREE.IcosahedronGeometry(r, 4);
        solta.deleteAttribute("uv");
        solta.deleteAttribute("normal");
        const g = mergeVertices(solta);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const q = new THREE.Vector3().fromBufferAttribute(p, i);
          const chave = q.toArray().map((c) => c.toFixed(2)).join(",");
          const u = q.clone().normalize();
          const onda = Math.sin(u.x * 3.1 + n) * Math.sin(u.y * 4.3 + n * 2) + 0.6 * Math.sin(u.z * 5.2 + n * 3);
          q.multiplyScalar(0.95 + 0.17 * onda + (random(`fg-${n}-${chave}`) - 0.5) * 0.04);
          p.setXYZ(i, q.x, q.y * 0.68, q.z);
        }
        g.computeVertexNormals();
        return g;
      }),
    [],
  );
  const abre = suave(f, PARTE, PARTE + 14);
  const centro = new THREE.Vector3(0, 7.4, -0.9);
  return (
    <group>
      {ORDEM.map((i, n) => {
        const ini = PARTE + 6 + n * 4.4;
        const dura = 17;
        const v = Math.min(1, Math.max(0, (f - ini) / dura));
        if (v >= 1) return null;
        const [x, y, z] = LUGARES[i];
        const de = centro.clone().lerp(new THREE.Vector3(x, y, z), 0.9 + 0.12 * abre);
        de.y += Math.sin(f * 0.13 + i) * 0.09 * abre;
        const k = v * v;
        const pos = de.lerp(boca, k);
        const giro = (f - PARTE) * 0.012 * (i % 2 ? 1 : -1) * abre;
        return (
          <mesh key={i} geometry={geos[i]} position={pos} rotation={[random(`a${i}`) * 3 + giro, random(`b${i}`) * 3 + giro * 1.4 + k * 4, random(`c${i}`) * 3]} scale={1 - 0.93 * k}>
            <meshStandardMaterial color={CORES[i % 4]} emissive={CORES[i % 4]} emissiveIntensity={0.2} roughness={0.38} transparent opacity={0.94} />
          </mesh>
        );
      })}
      {/* farelos correndo para dentro da ponta */}
      {f > PARTE && f < 130
        ? Array.from({ length: 30 }, (_, i) => {
            const t = (((f - PARTE) / 16 + random(`ft${i}`)) % 1 + 1) % 1;
            const de = new THREE.Vector3(-2 + random(`fx${i}`) * 3.4, 6.7 + random(`fy${i}`) * 1.8, 0.1);
            const q = de.lerp(boca, t * t);
            return (
              <mesh key={`f${i}`} position={q}>
                <icosahedronGeometry args={[0.1 * (1 - t) + 0.03, 0]} />
                <meshStandardMaterial color="#d8b565" emissive="#d8b565" emissiveIntensity={0.3} flatShading />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

export const Faco05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const ponta = pontaEm(f);
  // a direção vai sempre da ponta ao ponto da incisão
  const rumo = ponta.distanceTo(INCISAO) > 1.5 && f > 14 && f < 130 ? INCISAO.clone().sub(ponta).normalize() : EIXO;
  const fora = ponta.clone().addScaledVector(rumo, 8);
  const boca = ponta.clone().addScaledVector(rumo, 0.2);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho
        vista="faco"
        desenho={
          <Olho pupila={3.4} conteudo="nenhum">
            {f < PARTE ? (
              <group position={[0, CRIST.yEq + 0.2, 0]} scale={0.92 - 0.015 * suave(f, 20, PARTE)}>
                <group position={[0, -CRIST.yEq, 0]}>
                  <CristalinoNatural corte turvo={1} />
                </group>
              </group>
            ) : (
              <Pedacos f={f} boca={boca} />
            )}
            <Capsula corte janela={R_JANELA} />
            <Eixo ponta={ponta.toArray() as V} fora={fora.toArray() as V}>
              <PontaFaco />
            </Eixo>
          </Olho>
        }
      />
      <Etapa texto={tx.etapaRetirada} entra={-20} />
      <AbsoluteFill style={{ opacity: 1 - suave(f, 126, 136) }}>
        <Rotulo texto={tx.faco} entra={7} ponto={[735, 790]} topo={270} />
      </AbsoluteFill>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/facoemulsificacao.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Sequence from={7} durationInFrames={123} layout="none">
        <Audio src={staticFile("sfx/phaco.wav")} loop volume={(q) => 0.25 * Math.min(1, q / 4) * Math.min(1, (123 - q) / 10)} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Faco 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
