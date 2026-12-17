// Ep. 08 (pedra no rim), BLOCO C · CENA 12 = "surpresa3b" (plano 04c, cena 12). Fala da Lupa:
// "Ondas de choque, aplicadas por fora do corpo, quebram a pedra em pedacinhos."
// CLOSE EM CORTE (fatia das costas do Nico de bruços, vista dos pés): em cima a pele das costas, depois gordura e músculo; à esquerda
// a coluna (marco), à direita a última costela; no meio o rim direito em vidro com a PEDRA grande na pelve.
// Por que um close em corte e não a escotilha da cena 11 (problema da folha _sheet3 dos modelos): ao lado da tampa a almofada
// deixava a pedra pequena e atrás das costelas, os anéis ficavam de perfil e o pulso branco cobria tudo. Aqui:
//  - a almofada desce e encosta na pele BEM ACIMA da pedra, e as ondas descem pela linha da tela até ela;
//  - as ondas são FRENTES DE ONDA em arco, no plano da tela (de frente para quem vê), que encolhem até o foco na pedra;
//  - a pedra tem ~170 px; o ÚNICO pulso de luz é curto e contido (um brilho do tamanho do rim + um anel que abre e some);
//  - os pedacinhos são cristais de ~35 px que se afastam e ficam juntos (sem estilhaço).
// Mini-silhueta de costas no canto (onde estamos). Push-in de 6% durante a cena. Callout ONDAS DE CHOQUE / POR FORA.
// Som: rotulo no callout, tap no encosto, pulso (único) na quebra.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/rim/pt-v4/surpresa3b.words.json";
import { Legenda } from "../catarata05/Legendas";
import { MiniCostas } from "./Adesivos08";
import { AlmofadaChoque } from "./Almofada";
import { Brilho, CamProps, clamp01, FundoAtlas, LuzesAtlas, MENTA, MENTA_CLARO, OSSO, PELE, RIM, suave, Tubo, Vidro, type Cam } from "./comum";
import { GEO_RIM } from "./Maquete";
import { PedraPedacos } from "./Pedra";
import { Chamada, duracao, lerp, mix3, qw, Sfx, type V3 } from "./BlocoCComum";

export const C12_FRAMES = duracao(fala);
const T = { choque: qw(fala, 2), aplicadas: qw(fala, 3), fora: qw(fala, 5), corpo: qw(fala, 7), quebram: qw(fala, 8), pedra: qw(fala, 10), pedacinhos: qw(fala, 12) };

/* ───────────── medidas do corte (unidades livres; pedra na origem) ───────────── */
const PELE_Y = 1.02; // superfície das costas
const FRENTE_Z = 0.62; // plano do corte (de frente para a câmera)
const FUNDO_Z = -2.4;
const R_PEDRA_C = 0.24;
const FOCO: V3 = [0, 0, 0];
const PELE_PONTO: V3 = [0, PELE_Y, 0];
const R_ALMOFADA = 0.42;
/** Instante (quadro) em que a pedra quebra: pico do pulso 6 quadros depois do "quebram". */
const Q0 = T.quebram + 1;
const PICO = Q0 + 5;

const CAM0: Cam = { position: [1.3, 1.75, 10.2], target: [0.02, 0.02, 0], fov: 30 };
const CAM1: V3 = [1.22, 1.66, 9.6];

/** Camada do corte: faixa da superfície até a profundidade dada (caixa que vai do plano do corte até o fundo). */
const Camada: React.FC<{ y0: number; y1: number; cor: string; x0?: number; x1?: number; emis?: number }> = ({ y0, y1, cor, x0 = -3, x1 = 3, emis = 0.18 }) => (
  <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, (FRENTE_Z + FUNDO_Z) / 2]}>
    <boxGeometry args={[x1 - x0, y1 - y0, FRENTE_Z - FUNDO_Z]} />
    <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={emis} roughness={0.7} />
  </mesh>
);

/** Frente de onda: arco no plano da tela, centrado no foco, abrindo para cima (para a almofada). */
const FrenteOnda: React.FC<{ d: number; o: number; cor: string; meia?: number; grossura?: number }> = ({ d, o, cor, meia = 0.42, grossura = 0.032 }) => {
  if (o <= 0.001 || d <= 0.02) return null;
  return (
    <group position={[FOCO[0], FOCO[1], FRENTE_Z + 0.02]} rotation={[0, 0, Math.PI / 2 - meia]}>
      <mesh renderOrder={200}>
        <torusGeometry args={[d, grossura * (0.7 + 0.3 * Math.min(1, d)), 8, 48, meia * 2]} />
        <meshBasicMaterial color={cor} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Vértebra (corpo + processo espinhoso + transversos), em corte transversal, à esquerda do quadro. */
const Vertebra: React.FC = () => (
  <group position={[-1.2, -0.32, 0.05]}>
    <mesh position={[0, 0.08, 0]} rotation={[0.25, 0, 0]}>
      <cylinderGeometry args={[0.36, 0.38, 0.55, 32]} />
      <meshStandardMaterial color={OSSO} emissive={OSSO} emissiveIntensity={0.18} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.62, 0]} rotation={[0, 0, 0]}>
      <boxGeometry args={[0.16, 0.6, 0.5]} />
      <meshStandardMaterial color={OSSO} emissive={OSSO} emissiveIntensity={0.18} roughness={0.5} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.36, 0.42, 0]} rotation={[0, 0, s * -0.5]}>
        <boxGeometry args={[0.42, 0.13, 0.4]} />
        <meshStandardMaterial color={OSSO} emissive={OSSO} emissiveIntensity={0.18} roughness={0.5} />
      </mesh>
    ))}
  </group>
);

export const CenaCorte: React.FC<{ f: number; cam?: Cam }> = ({ f, cam }) => {
  const { width, height } = useVideoConfig();
  const encosta = lerp(f, 2, 26, 0, 1, Easing.inOut(Easing.cubic));
  const mira = lerp(f, T.choque + 8, T.aplicadas + 6, 0, 1) * (1 - lerp(f, PICO + 6, PICO + 16, 0, 1));
  const ondas = lerp(f, T.aplicadas - 4, T.aplicadas + 4, 0, 1) * (1 - lerp(f, PICO - 2, PICO + 6, 0, 1));
  // fase acumulada: ~1 frente a cada 13 quadros; acelera um pouco antes da quebra
  const fase = Math.max(0, (f - (T.aplicadas - 4)) / 13);
  const quebra = f < Q0 ? 0 : lerp(f, Q0, PICO, 0, 0.2, Easing.linear) + lerp(f, PICO, T.pedacinhos + 26, 0, 0.8, Easing.out(Easing.cubic));
  const k = lerp(f, 0, C12_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const c: Cam = cam ?? { ...CAM0, position: mix3(CAM0.position, CAM1, k) };
  // o único pulso de luz (contido): sobe até o PICO e some em ~10 quadros
  const luz = f < Q0 ? 0 : f < PICO ? suave(Q0, PICO, f) : 1 - suave(PICO, PICO + 11, f);
  const anel = f < PICO - 1 ? 0 : clamp01((f - (PICO - 1)) / 16);
  // pedacinhos descem um pouquinho (vão sair pelo caminho da urina)
  const desce = lerp(f, T.pedacinhos + 6, C12_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const frentes = useMemo(() => [0, 1, 2], []);
  const DIST = PELE_Y + 0.12; // da face da almofada até o foco
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
      <CamProps {...c} />
      <LuzesAtlas />
      {/* fundo da cavidade (escuro, quente) */}
      <mesh position={[0, -0.6, FUNDO_Z + 0.01]}>
        <planeGeometry args={[8, 6]} />
        <meshBasicMaterial color="#173f43" toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.6, -1.0]}>
        <planeGeometry args={[8, 6]} />
        <meshBasicMaterial color="#2f5f5d" transparent opacity={0.45} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* camadas das costas: pele, gordura, músculo (paravertebral à esquerda, mais grosso) */}
      <Camada y0={PELE_Y - 0.07} y1={PELE_Y} cor={PELE} emis={0.25} />
      <Camada y0={PELE_Y - 0.22} y1={PELE_Y - 0.07} cor="#f1d7a6" emis={0.22} />
      <Camada y0={PELE_Y - 0.48} y1={PELE_Y - 0.22} cor="#b4564a" emis={0.2} />
      <Camada y0={-0.05} y1={PELE_Y - 0.48} x0={-3} x1={-0.78} cor="#a64d43" emis={0.2} />
      {/* costela 12 (corte) à direita, longe do caminho das ondas */}
      {[[1.2, 0.36], [1.42, -0.04]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, FRENTE_Z - 0.15]} rotation={[Math.PI / 2, 0, 0.5]} scale={[1, 1, 0.62]}>
          <cylinderGeometry args={[0.12, 0.12, 0.3, 24]} />
          <meshStandardMaterial color={OSSO} emissive={OSSO} emissiveIntensity={0.2} roughness={0.5} />
        </mesh>
      ))}
      <Vertebra />
      {/* rim direito em vidro: a pelve (onde está a pedra) virada para a coluna */}
      <group position={[0.16, 0.0, -0.05]} scale={0.9}>
        <Vidro geo={GEO_RIM} cor={RIM} opacidade={0.42} brilhoInterno={0.35} contorno={1.04} corContorno="#ffe1da" ordem={20} />
      </group>
      {/* almofada (encosta na pele acima da pedra; +Z local = para baixo) */}
      <group position={PELE_PONTO} rotation={[Math.PI / 2, 0, 0]}>
        <AlmofadaChoque raio={R_ALMOFADA} encosta={encosta} alcance={DIST} ondas={0} fase={0} mira={0} />
      </group>
      {/* cone das ondas (linhas finas da borda da almofada ao foco) */}
      {mira > 0.01
        ? [-1, 1].map((s) => (
            <Tubo key={s} pts={[[s * R_ALMOFADA * 0.82, PELE_Y + 0.02, FRENTE_Z + 0.02], [FOCO[0], FOCO[1], FRENTE_Z + 0.02]]} r={0.008} cor={MENTA_CLARO} opacidade={0.5 * mira} sobrepor ordem={190} />
          ))
        : null}
      {/* frentes de onda convergindo na pedra */}
      {ondas > 0.001
        ? frentes.map((kk) => {
            const t = fase - kk / frentes.length;
            const fr = t - Math.floor(t);
            if (t < 0) return null;
            const d = (1 - fr) * DIST;
            const o = ondas * suave(0, 0.1, fr) * (1 - suave(0.88, 1, fr));
            return <FrenteOnda key={kk} d={d} o={0.95 * o} cor={kk % 2 ? MENTA_CLARO : MENTA} meia={0.4 + 0.08 * (1 - fr)} grossura={0.036} />;
          })
        : null}
      {/* mira no foco */}
      {mira > 0.01 ? (
        <group position={[FOCO[0], FOCO[1], FRENTE_Z + 0.03]}>
          <mesh renderOrder={195}>
            <ringGeometry args={[R_PEDRA_C * 1.45, R_PEDRA_C * 1.58, 48]} />
            <meshBasicMaterial color={MENTA_CLARO} transparent opacity={0.85 * mira} depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
          {[0, Math.PI / 2].map((a) => (
            <mesh key={a} rotation={[0, 0, a]} renderOrder={195}>
              <planeGeometry args={[R_PEDRA_C * 4.2, 0.018]} />
              <meshBasicMaterial color={MENTA_CLARO} transparent opacity={0.45 * mira} depthTest={false} depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* a pedra (inteira e depois os pedacinhos), por cima do vidro do rim; pulso do componente desligado */}
      <PedraPedacos
        pos={FOCO}
        raio={R_PEDRA_C}
        quebra={quebra}
        pulso={0}
        espalha={1.25 + 0.75 * clamp01((quebra - 0.2) / 0.8)}
        desvio={(i) => [-0.05 * desce * (i % 3), -0.28 * desce * (0.4 + 0.6 * ((i * 7) % 5) / 4), 0]}
        sobrepor
        ordem={210}
      />
      {/* o ÚNICO pulso de luz: brilho contido + anel que abre e some */}
      <Brilho pos={[FOCO[0], FOCO[1], FRENTE_Z + 0.05]} tam={R_PEDRA_C * 6.5 * (0.7 + 0.3 * luz)} cor="#fff3c4" opacidade={0.8 * luz} ordem={240} />
      <Brilho pos={[FOCO[0], FOCO[1], FRENTE_Z + 0.05]} tam={R_PEDRA_C * 3} cor="#ffffff" opacidade={0.75 * luz} ordem={241} />
      {anel > 0 && anel < 1 ? (
        <mesh position={[FOCO[0], FOCO[1], FRENTE_Z + 0.06]} renderOrder={242}>
          <ringGeometry args={[R_PEDRA_C * (1.2 + 3.2 * anel), R_PEDRA_C * (1.32 + 3.3 * anel), 64]} />
          <meshBasicMaterial color={MENTA_CLARO} transparent opacity={0.85 * (1 - anel)} depthTest={false} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </ThreeCanvas>
  );
};

export const C12Choque: React.FC<{ cam?: Cam }> = ({ cam }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FundoAtlas cy="40%">
        <CenaCorte f={f} cam={cam} />
      </FundoAtlas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,0) 0%, rgba(3,40,44,0) 70%, rgba(3,40,44,.5) 100%)" }} />
      <MiniCostas o={lerp(f, 4, 14, 0, 1)} top={340} right={30} pulsa={(f / 30) * 0.8} />
      <Chamada f={f} entra={8} linhas={[{ txt: "Ondas de choque", tam: 92 }, { txt: "*por fora*", tam: 92, entra: T.fora }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/pt-v4/surpresa3b.mp3")} />
      <Sfx de={8} som="identidade/rotulo" vol={0.4} />
      <Sfx de={24} som="tap" vol={0.25} />
      <Sfx de={PICO - 2} som="identidade/pulso" vol={0.5} />
    </AbsoluteFill>
  );
};
