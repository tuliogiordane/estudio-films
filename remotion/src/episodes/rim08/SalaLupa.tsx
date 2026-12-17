// Ep. 08: SALA DE ESTAR DA CASA DA LUPA (cenas 1, 2 e 6). Aconchegante, tons quentes, luz de fim de tarde pela janela
// (guia 08-1: só clima e paleta; tudo desenhado do zero em blocos).
// Medidas em METROS dentro de um grupo com escala `escala` (padrão 1,5 = CAST_SCALE: o elenco Cast3D entra sem conversão).
// Eixos (mundo, com escala aplicada): o sofá olha para -z (para a câmera padrão do canal, em -z). Centro do assento em x = 0.
//   · Parede do fundo (janela grande, cortinas) em z = +2,1 m: aparece na câmera de FRENTE.
//   · Há 1,5 m livre atrás do sofá (a Lupa passa por ali; a câmera faz o arco de 180° e fica atrás do Nico).
//   · Parede da frente (porta da cozinha, estante com potes, poltrona) em z = -3,2 m: aparece na câmera de TRÁS.
//   · Paredes laterais em x = ±3,2 m; teto a 2,8 m. Mesa de centro deslocada para +x (esquerda da câmera de frente).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Bloco, Fofo, type V3 } from "./comum";

const CREME = "#efe3cf";
const CREME_SOMBRA = "#dccbb0";
const TERRACOTA = "#c8664a";
const MOSTARDA = "#d99a3a";
const MADEIRA = "#a8683a";
const MADEIRA_CLARA = "#c48a55";
const PAREDE = "#ead3b0";
const RODAPE = "#f6efe2";
const LATAO = "#c9a15a";
const FOLHA = "#4f8a3c";
const TRICO = "#b9782e";

/** Medidas úteis (metros, ANTES da escala). Multiplique por `escala` para o mundo. */
export const SALA = {
  /** Altura do assento (topo da almofada) e profundidade útil do assento. */
  assentoY: 0.46,
  /** z do meio do assento (onde fica o quadril de quem senta). */
  assentoZ: -0.05,
  /** Lugares do sofá (x do meio de cada almofada de assento): esquerda da câmera de frente = +x. */
  lugares: [0.66, 0, -0.66] as number[],
  /** z da frente do sofá e do encosto. */
  frenteZ: -0.47,
  encostoZ: 0.4,
  /** Corredor atrás do sofá (onde a Lupa fica de pé): centro. */
  atras: [0, 0, 1.25] as V3,
  paredeFundoZ: 2.1,
  paredeFrenteZ: -3.2,
  ladoX: 3.2,
};

let _texPiso: THREE.Texture | null = null;
const texPiso = () => {
  if (_texPiso) return _texPiso;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  const tons = ["#b06e3c", "#a5652f", "#b87841", "#9f6030", "#ad6c38"];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 3; j++) {
      g.fillStyle = tons[(i * 3 + j * 2) % tons.length];
      const off = (i % 2) * 85;
      g.fillRect(i * 64, j * 170 - off, 64, 170);
      g.fillRect(i * 64, j * 170 - off + 512, 64, 170);
    }
    g.fillStyle = "rgba(60,30,10,.35)";
    g.fillRect(i * 64, 0, 2, 512);
  }
  _texPiso = new THREE.CanvasTexture(c);
  _texPiso.wrapS = _texPiso.wrapT = THREE.RepeatWrapping;
  _texPiso.repeat.set(3, 3);
  _texPiso.colorSpace = THREE.SRGBColorSpace;
  return _texPiso;
};

/** Sofá de 3 lugares (creme, almofadas terracota e mostarda, manta de tricô no braço esquerdo da câmera). Origem: centro no chão. */
export const Sofa: React.FC<{ manta?: boolean }> = ({ manta = true }) => (
  <group>
    {/* base e assento */}
    <Fofo size={[2.2, 0.26, 0.92]} position={[0, 0.17, 0]} color={CREME_SOMBRA} r={0.05} />
    {[0.66, 0, -0.66].map((x) => (
      <Fofo key={x} size={[0.64, 0.16, 0.74]} position={[x, 0.38, -0.07]} color={CREME} r={0.06} />
    ))}
    {/* encosto */}
    <Fofo size={[2.2, 0.5, 0.24]} position={[0, 0.55, 0.36]} color={CREME_SOMBRA} r={0.08} />
    {[0.66, 0, -0.66].map((x) => (
      <Fofo key={x} size={[0.64, 0.42, 0.18]} position={[x, 0.62, 0.22]} color={CREME} r={0.07} rotation={[-0.12, 0, 0]} />
    ))}
    {/* braços */}
    {[1.18, -1.18].map((x) => (
      <Fofo key={x} size={[0.22, 0.6, 0.92]} position={[x, 0.3, 0]} color={CREME} r={0.08} />
    ))}
    {/* almofadas soltas */}
    <Fofo size={[0.42, 0.42, 0.13]} position={[0.88, 0.64, 0.16]} color={TERRACOTA} r={0.07} rotation={[-0.2, -0.25, 0.08]} />
    <Fofo size={[0.4, 0.4, 0.13]} position={[0.5, 0.63, 0.17]} color={MOSTARDA} r={0.07} rotation={[-0.2, 0.1, -0.05]} />
    <Fofo size={[0.42, 0.42, 0.13]} position={[-0.86, 0.64, 0.16]} color={MOSTARDA} r={0.07} rotation={[-0.2, 0.25, -0.08]} />
    {/* manta de tricô caída no braço */}
    {manta ? (
      <group>
        <Fofo size={[0.3, 0.05, 0.6]} position={[1.18, 0.62, -0.05]} color={TRICO} r={0.02} />
        <Fofo size={[0.05, 0.42, 0.6]} position={[1.32, 0.42, -0.05]} color={TRICO} r={0.02} />
      </group>
    ) : null}
    {/* pés */}
    {[
      [1.0, 0.34],
      [-1.0, 0.34],
      [1.0, -0.34],
      [-1.0, -0.34],
    ].map(([x, z], i) => (
      <Bloco key={i} size={[0.06, 0.06, 0.06]} position={[x, 0.03, z]} color={MADEIRA} />
    ))}
  </group>
);

const Janela: React.FC<{ x: number; w: number; luz: number }> = ({ x, w, luz }) => (
  <group position={[x, 1.45, SALA.paredeFundoZ - 0.02]}>
    {/* vidro com luz de fim de tarde */}
    <mesh>
      <planeGeometry args={[w, 1.7]} />
      <meshBasicMaterial color="#ffe3a8" toneMapped={false} side={THREE.DoubleSide} transparent opacity={0.55 + 0.45 * luz} />
    </mesh>
    {/* folhagem lá fora (manchas) */}
    {[
      [-0.3, -0.5, 0.35],
      [0.25, -0.62, 0.3],
      [0.05, -0.3, 0.22],
    ].map(([dx, dy, r], i) => (
      <mesh key={i} position={[dx * w, dy, 0.005]}>
        <circleGeometry args={[r, 20]} />
        <meshBasicMaterial color="#c9c27a" transparent opacity={0.55} toneMapped={false} />
      </mesh>
    ))}
    {/* caixilhos */}
    <Bloco size={[w + 0.12, 0.07, 0.08]} position={[0, 0.88, 0]} color={RODAPE} />
    <Bloco size={[w + 0.12, 0.09, 0.14]} position={[0, -0.88, 0]} color={RODAPE} />
    <Bloco size={[0.07, 1.8, 0.08]} position={[-w / 2 - 0.03, 0, 0]} color={RODAPE} />
    <Bloco size={[0.07, 1.8, 0.08]} position={[w / 2 + 0.03, 0, 0]} color={RODAPE} />
    <Bloco size={[0.045, 1.7, 0.06]} position={[0, 0, 0]} color={RODAPE} />
    <Bloco size={[w, 0.045, 0.06]} position={[0, 0.3, 0]} color={RODAPE} />
  </group>
);

const Cortina: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, SALA.paredeFundoZ - 0.12]}>
    {[-0.12, 0, 0.12].map((dx, i) => (
      <Fofo key={i} size={[0.13, 2.4, 0.06]} position={[dx, 1.3, (i % 2) * 0.03]} color="#f1e2c4" r={0.03} emissive={0.25} />
    ))}
  </group>
);

const Planta: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.2, 0.16, 0.4, 16]} />
      <meshStandardMaterial color="#c9a46a" roughness={0.9} />
    </mesh>
    <Bloco size={[0.03, 1.0, 0.03]} position={[0, 0.85, 0]} color="#6b4a2a" />
    {[
      [0.18, 1.35, 0.05, 0.5],
      [-0.2, 1.2, 0.0, -0.6],
      [0.1, 1.0, -0.12, 0.9],
      [-0.12, 1.55, 0.1, -0.2],
      [0.22, 1.1, 0.14, 0.2],
      [0.0, 1.7, 0.0, 0.0],
      [-0.25, 1.45, -0.08, -0.9],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} rotation={[0.3, r, 0.6 * r + 0.3]} scale={[0.1, 0.2, 0.025]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={i % 2 ? FOLHA : "#3f7a33"} emissive={FOLHA} emissiveIntensity={0.08} roughness={0.7} />
      </mesh>
    ))}
  </group>
);

const Luminaria: React.FC<{ position: V3; acesa: number }> = ({ position, acesa }) => (
  <group position={position}>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.16, 0.18, 0.04, 20]} />
      <meshStandardMaterial color={LATAO} metalness={0.6} roughness={0.35} />
    </mesh>
    <Bloco size={[0.025, 1.45, 0.025]} position={[0, 0.74, 0]} color={LATAO} />
    <Bloco size={[0.025, 0.025, 0.4]} position={[0, 1.46, -0.19]} color={LATAO} />
    <mesh position={[0, 1.38, -0.38]} rotation={[0.3, 0, 0]}>
      <coneGeometry args={[0.16, 0.18, 24, 1, true]} />
      <meshStandardMaterial color={LATAO} metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.32, -0.4]}>
      <sphereGeometry args={[0.05, 12, 8]} />
      <meshBasicMaterial color="#fff2cc" toneMapped={false} transparent opacity={0.4 + 0.6 * acesa} />
    </mesh>
  </group>
);

export type SalaLupaProps = {
  /** Escala metros → mundo (padrão 1,5 = CAST_SCALE). */
  escala?: number;
  /** Força da luz da janela (0..1). */
  luz?: number;
  /** Mostra a mesa de centro (tire se ela atrapalhar a câmera de frente baixa). */
  mesa?: boolean;
  /** Mostra a parede da frente (porta/estante): só precisa na câmera de trás. */
  paredeFrente?: boolean;
};

/** A sala inteira. Coloque o elenco direto no mundo (Cast3D na escala padrão). */
export const SalaLupa: React.FC<SalaLupaProps> = ({ escala = 1.5, luz = 1, mesa = true, paredeFrente = true }) => {
  const piso = useMemo(() => texPiso(), []);
  const L = SALA.ladoX;
  const zF = SALA.paredeFundoZ;
  const zA = SALA.paredeFrenteZ;
  const prof = zF - zA;
  return (
    <group scale={escala}>
      {/* piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (zF + zA) / 2]} receiveShadow>
        <planeGeometry args={[2 * L, prof]} />
        <meshStandardMaterial map={piso} roughness={0.6} />
      </mesh>
      {/* teto e sanca */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, (zF + zA) / 2]}>
        <planeGeometry args={[2 * L, prof]} />
        <meshStandardMaterial color="#f4e8d6" emissive="#f4e8d6" emissiveIntensity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <Bloco size={[2 * L, 0.08, 0.08]} position={[0, 2.76, zF - 0.04]} color={RODAPE} />
      <Bloco size={[2 * L, 0.08, 0.08]} position={[0, 2.76, zA + 0.04]} color={RODAPE} />
      {/* tapete felpudo */}
      <Fofo size={[2.4, 0.025, 1.7]} position={[0.35, 0.012, -0.95]} color="#f3ead8" r={0.012} emissive={0.12} />
      {/* parede do fundo, com recorte da janela (3 painéis) */}
      <Bloco size={[2 * L, 0.6, 0.1]} position={[0, 0.3, zF + 0.05]} color={PAREDE} />
      <Bloco size={[2 * L, 0.5, 0.1]} position={[0, 2.55, zF + 0.05]} color={PAREDE} />
      <Bloco size={[L - 1.3, 1.7, 0.1]} position={[-(L + 1.3) / 2, 1.45, zF + 0.05]} color={PAREDE} />
      <Bloco size={[L - 1.3, 1.7, 0.1]} position={[(L + 1.3) / 2, 1.45, zF + 0.05]} color={PAREDE} />
      <Janela x={0} w={2.6} luz={luz} />
      <Cortina x={-1.62} />
      <Cortina x={1.62} />
      <Bloco size={[3.8, 0.03, 0.03]} position={[0, 2.62, zF - 0.14]} color={LATAO} />
      {/* rodapés */}
      <Bloco size={[2 * L, 0.1, 0.03]} position={[0, 0.05, zF - 0.01]} color={RODAPE} />
      {/* paredes laterais */}
      {[L, -L].map((x) => (
        <group key={x}>
          <Bloco size={[0.1, 2.8, prof]} position={[x + Math.sign(x) * 0.05, 1.4, (zF + zA) / 2]} color={x > 0 ? "#e4c9a2" : "#ecd7b6"} />
          <Bloco size={[0.03, 0.1, prof]} position={[x - Math.sign(x) * 0.01, 0.05, (zF + zA) / 2]} color={RODAPE} />
        </group>
      ))}
      {/* parede da frente: porta da cozinha, estante com potes, poltrona */}
      {paredeFrente ? (
        <group>
          <Bloco size={[2 * L, 2.8, 0.1]} position={[0, 1.4, zA - 0.05]} color={PAREDE} />
          <Bloco size={[2 * L, 0.1, 0.03]} position={[0, 0.05, zA + 0.01]} color={RODAPE} />
          {/* porta */}
          <Bloco size={[0.95, 2.1, 0.05]} position={[1.6, 1.05, zA + 0.03]} color={MADEIRA_CLARA} />
          <Bloco size={[1.07, 0.08, 0.07]} position={[1.6, 2.13, zA + 0.03]} color={RODAPE} />
          <mesh position={[1.22, 1.0, zA + 0.08]}>
            <sphereGeometry args={[0.04, 12, 8]} />
            <meshStandardMaterial color={LATAO} metalness={0.6} roughness={0.3} />
          </mesh>
          {/* estante embutida com potes de barro */}
          <Bloco size={[1.1, 1.6, 0.3]} position={[-1.5, 1.3, zA + 0.15]} color="#dcc29b" />
          {[0.75, 1.3, 1.85].map((y) => (
            <Bloco key={y} size={[1.04, 0.04, 0.3]} position={[-1.5, y, zA + 0.16]} color={MADEIRA_CLARA} />
          ))}
          {(
            [
              [-1.8, 0.89, 0.1, 0.14],
              [-1.5, 0.86, 0.08, 0.1],
              [-1.25, 1.45, 0.09, 0.15],
              [-1.7, 1.42, 0.07, 0.12],
              [-1.35, 2.0, 0.08, 0.12],
            ] as number[][]
          ).map(([x, y, r, h], i) => (
            <mesh key={i} position={[x, y + h / 2 - 0.05, zA + 0.2]}>
              <cylinderGeometry args={[r * 0.7, r, h, 16]} />
              <meshStandardMaterial color={i % 2 ? TERRACOTA : "#b9663f"} roughness={0.7} />
            </mesh>
          ))}
          {/* quadro e relógio */}
          <Bloco size={[0.9, 0.62, 0.04]} position={[0.1, 1.65, zA + 0.03]} color={MADEIRA_CLARA} />
          <Bloco size={[0.8, 0.52, 0.02]} position={[0.1, 1.65, zA + 0.055]} color="#e8b45a" />
          <mesh position={[0.25, 1.62, zA + 0.07]}>
            <circleGeometry args={[0.13, 24]} />
            <meshStandardMaterial color={TERRACOTA} />
          </mesh>
          <Bloco size={[0.55, 0.06, 0.01]} position={[0.0, 1.5, zA + 0.07]} color="#5f8f8a" />
          <mesh position={[-0.55, 2.25, zA + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 28]} />
            <meshStandardMaterial color="#fbf6ec" />
          </mesh>
          <Bloco size={[0.015, 0.1, 0.01]} position={[-0.55, 2.29, zA + 0.07]} color="#3a2a1f" />
          <Bloco size={[0.07, 0.015, 0.01]} position={[-0.52, 2.25, zA + 0.07]} color="#3a2a1f" />
          {/* poltrona */}
          <group position={[-2.35, 0, zA + 0.7]} rotation={[0, 0.5, 0]}>
            <Fofo size={[0.8, 0.4, 0.75]} position={[0, 0.25, 0]} color="#b8a68c" r={0.06} />
            <Fofo size={[0.8, 0.6, 0.18]} position={[0, 0.7, -0.3]} color="#b8a68c" r={0.06} />
            <Fofo size={[0.4, 0.36, 0.12]} position={[0, 0.62, -0.17]} color={TERRACOTA} r={0.05} />
          </group>
        </group>
      ) : null}
      {/* sofá */}
      <Sofa />
      {/* mesa de centro baixa, livros e caneca */}
      {mesa ? (
        <group position={[0.85, 0, -1.25]}>
          <Bloco size={[1.15, 0.07, 0.6]} position={[0, 0.4, 0]} color={MADEIRA_CLARA} />
          <Bloco size={[0.1, 0.37, 0.5]} position={[-0.46, 0.185, 0]} color={MADEIRA} />
          <Bloco size={[0.1, 0.37, 0.5]} position={[0.46, 0.185, 0]} color={MADEIRA} />
          <Bloco size={[0.32, 0.05, 0.22]} position={[0.2, 0.46, 0.05]} color="#e7dcc6" />
          <Bloco size={[0.3, 0.05, 0.2]} position={[0.21, 0.51, 0.04]} color="#5f8f8a" />
          <mesh position={[-0.22, 0.49, -0.05]}>
            <cylinderGeometry args={[0.045, 0.04, 0.11, 16]} />
            <meshStandardMaterial color="#e9b44c" roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {/* luminária de latão e planta */}
      <Luminaria position={[1.65, 0, 0.6]} acesa={luz} />
      <Planta position={[-1.75, 0, 1.5]} />
    </group>
  );
};
