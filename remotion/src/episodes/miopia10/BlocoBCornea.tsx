// Ep. 10 (miopia a laser), BLOCO B: CENAS 9 e 10 · LASIK x PRK com a MESMA câmera (PD lateral, plongée leve ~15°, estático).
// 9 · surpresa3a: "No LASIK, abre-se uma tampinha fina na córnea, o laser age embaixo, e ela volta."
//     a linha do corte aparece, a espátula levanta a tampinha como capa de livro, o bico do laser desce, age no leito (sem flash),
//     sobe; a tampinha volta e assenta na curva nova. A curva de antes fica tracejada: o centro ficou mais baixo (mais plano).
// 10 · surpresa3b: "Na PRK, nada se abre: o laser age direto na superfície."
//     mesma córnea, mesmo quadro: a camada fininha de cima (epitélio) sai do centro, o laser age direto na superfície; tracejado igual.
// Nada de olho real: só o esquema em camadas. O laser não pisca (o pulso do episódio é só o da cena 8).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala9 from "../../../public/voice/miopia/pt-v4/surpresa3a.words.json";
import fala10 from "../../../public/voice/miopia/pt-v4/surpresa3b.words.json";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { Titulo } from "../apendicite06/Bloco3Inflama";
import { MiniPerfil } from "./Adesivos10";
import { EtapaB, FPS, lerp, q, RotuloB, SOMBRA_BASE, SOMBRA_TOPO } from "./BlocoBComum";
import { CamProps, FundoAtlas, LuzesAtlas, naTela, Tubo, type Cam, type V3 } from "./comum";
import { BicoLaser, BOCA_LASER, CC, CorneaCamadas, superficie } from "./CorneaCamadas";

const RESPIRO = 0.3;
export const B_CENA9_FRAMES = Math.ceil((fala9.duration + RESPIRO) * FPS);
export const B_CENA10_FRAMES = Math.ceil((fala10.duration + RESPIRO) * FPS);

/** A MESMA câmera nas duas cenas (comparação justa). */
export const CAM_CORNEA: Cam = { position: [0, 9.5, 31], target: [0, 0.55, -0.5], fov: 39 };
const ESC_BICO = 0.56;
const ABRE_MAX = 0.4; // ~100°: a tampinha fica em pé, inteira no quadro

/** Curva da superfície de ANTES, tracejada (fica por cima do corte, um pouco à frente). */
const TracejadoAntes: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  const tracos: V3[][] = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const x0 = -CC.Rp + (2 * CC.Rp * i) / n;
    const x1 = x0 + (2 * CC.Rp) / n * 0.6;
    tracos.push([0, 1, 2, 3].map((j) => {
      const x = x0 + ((x1 - x0) * j) / 3;
      return [x, superficie(Math.abs(x)) + 0.015, 0.08] as V3;
    }));
  }
  return (
    <group>
      {tracos.map((t, i) => (
        <Tubo key={i} pts={t} r={0.035} cor="#ffffff" opacidade={0.95 * o} ordem={70} />
      ))}
    </group>
  );
};

/** Bico do laser: desce de fora do quadro, age, sobe. `desce` 0 (fora) → 1 (no lugar). */
const Bico: React.FC<{ desce: number; luz: number }> = ({ desce, luz }) => {
  if (desce <= 0.001) return null;
  const y = BOCA_LASER + (1 - desce) * 7;
  return (
    <group position={[0, y, -0.45]}>
      <BicoLaser luz={luz} escala={ESC_BICO} />
    </group>
  );
};

/** Ponto do meio da tampinha (girando na dobradiça) — para o rótulo. */
const meioTampinha = (abre: number): V3 => {
  const ang = Math.sin((abre * Math.PI) / 2) * ((168 * Math.PI) / 180);
  const piv = new THREE.Vector3(-CC.Rf, superficie(CC.Rf) - 0.02, 0);
  const p = new THREE.Vector3(CC.Rf * 0.15, superficie(CC.Rf * 0.15) - CC.FD / 2, 0.05).sub(piv).applyAxisAngle(new THREE.Vector3(0, 0, 1), ang).add(piv);
  return [p.x, p.y, p.z];
};

const Moldura: React.FC<{ children: React.ReactNode }> = ({ children }) => <FundoAtlas cy="50%">{children}</FundoAtlas>;

/* ───────────────────────── CENA 9 · LASIK ───────────────────────── */
export const T9 = {
  titulo: q(fala9, 1), // "LASIK"
  corte: [q(fala9, 2) - 4, q(fala9, 2) + 12] as [number, number], // "abre-se"
  esp: [q(fala9, 2) + 8, q(fala9, 2) + 20] as [number, number],
  abre: [q(fala9, 2) + 18, q(fala9, 4) + 26] as [number, number], // até depois de "tampinha"
  rotulo: q(fala9, 4), // "tampinha"
  bicoDesce: [q(fala9, 7) - 4, q(fala9, 7) + 16] as [number, number], // "córnea"
  laser: [q(fala9, 9) - 2, q(fala9, 11) + 16] as [number, number], // "laser" → "embaixo"
  fecha: [q(fala9, 12) - 2, q(fala9, 14) + 10] as [number, number], // "e ela volta"
};

export const BLasik: React.FC<{ legenda?: boolean; etapa?: boolean }> = ({ legenda = true, etapa = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const marca = lerp(f, T9.corte[0], T9.corte[1], 0, 1, Easing.inOut(Easing.sin));
  // a espátula só levanta a borda e sai (o cabo não fica cruzando o título)
  const esp = lerp(f, T9.esp[0], T9.esp[1], 0, 1) * (1 - lerp(f, T9.abre[1] - 10, T9.abre[1] + 2, 0, 1));
  // abre até ~120° (capa de livro em pé, inteira no quadro), não deitada fora da tela
  const abre = ABRE_MAX * lerp(f, T9.abre[0], T9.abre[1], 0, 1, Easing.inOut(Easing.cubic)) * (1 - lerp(f, T9.fecha[0], T9.fecha[1], 0, 1, Easing.inOut(Easing.cubic)));
  const desce = lerp(f, T9.bicoDesce[0], T9.bicoDesce[1], 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, T9.laser[1] + 2, T9.laser[1] + 20, 0, 1, Easing.in(Easing.cubic)));
  const laserVis = lerp(f, T9.laser[0], T9.laser[0] + 4, 0, 1) * (1 - lerp(f, T9.laser[1] - 3, T9.laser[1], 0, 1));
  const abl = lerp(f, T9.laser[0] + 2, T9.laser[1] - 2, 0, 1, Easing.inOut(Easing.sin));
  const varre = lerp(f, T9.laser[0], T9.laser[1], 0, 1, Easing.linear);
  const antes = lerp(f, T9.laser[0] + 10, T9.laser[0] + 22, 0, 1);
  const titulo = lerp(f, T9.titulo, T9.titulo + 8, 0, 1, Easing.out(Easing.cubic));
  const rotO = lerp(f, T9.abre[1] - 8, T9.abre[1] + 2, 0, 1) * (1 - lerp(f, T9.laser[0] - 8, T9.laser[0], 0, 1));
  const alvoRot = naTela(meioTampinha(abre), CAM_CORNEA, width, height);
  const durLaser = T9.laser[1] - T9.laser[0];
  return (
    <Moldura>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...CAM_CORNEA} />
        <LuzesAtlas />
        <CorneaCamadas modo="lasik" marcaCorte={marca} abre={abre} espatula={esp} ablacao={abl} laser={laserVis} varredura={varre} />
        <TracejadoAntes o={antes} />
        <Bico desce={desce} luz={laserVis} />
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      <Titulo o={titulo} topo={140} linhas={[["lasik", 120, true], ["retalho fino", 80, false]]} />
      <RotuloB texto="tampinha" x={250} y={560} alvo={alvoRot} o={rotO} />
      <MiniPerfil o={lerp(f, 0, 8, 0, 1)} top={400} right={34} />
      {etapa ? <EtapaB texto="3/4 · lasik ou prk" /> : null}
      {legenda ? <Legenda texto={fala9.text} palavras={fala9.words} /> : null}
      <Audio src={staticFile("voice/miopia/pt-v4/surpresa3a.mp3")} />
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.22} /></Sequence>
      <Sequence from={T9.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.35} /></Sequence>
      <Sequence from={T9.corte[0]} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.25} /></Sequence>
      <Sequence from={T9.abre[0]} layout="none"><Audio src={staticFile("sfx/unfold.wav")} volume={0.3} /></Sequence>
      <Sequence from={T9.bicoDesce[0]} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.15} /></Sequence>
      <Sequence from={T9.laser[0]} durationInFrames={durLaser} layout="none">
        <Audio src={staticFile("sfx/shimmer-dull.wav")} loop volume={(t) => 0.13 * Math.min(1, t / 6) * Math.min(1, (durLaser - t) / 6)} />
      </Sequence>
      <Sequence from={T9.fecha[1] - 4} layout="none"><Audio src={staticFile("sfx/tap.wav")} volume={0.35} /></Sequence>
    </Moldura>
  );
};

/* ───────────────────────── CENA 10 · PRK ───────────────────────── */
export const T10 = {
  titulo: q(fala10, 1), // "PRK"
  tira: [q(fala10, 2), q(fala10, 4) + 6] as [number, number], // "nada se abre"
  rotulo: q(fala10, 2) + 4,
  bicoDesce: [q(fala10, 4) + 2, q(fala10, 6) - 2] as [number, number],
  laser: [q(fala10, 6), q(fala10, 10) + 10] as [number, number], // "laser" → "superfície"
};

export const BPrk: React.FC<{ legenda?: boolean; etapa?: boolean }> = ({ legenda = true, etapa = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const tira = lerp(f, T10.tira[0], T10.tira[1], 0, 1, Easing.inOut(Easing.sin));
  const desce = lerp(f, T10.bicoDesce[0], T10.bicoDesce[1], 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, T10.laser[1] + 2, T10.laser[1] + 18, 0, 1, Easing.in(Easing.cubic)));
  const laserVis = lerp(f, T10.laser[0], T10.laser[0] + 4, 0, 1) * (1 - lerp(f, T10.laser[1] - 3, T10.laser[1], 0, 1));
  const abl = lerp(f, T10.laser[0] + 2, T10.laser[1] - 2, 0, 1, Easing.inOut(Easing.sin));
  const varre = lerp(f, T10.laser[0], T10.laser[1], 0, 1, Easing.linear);
  const antes = lerp(f, T10.laser[0] + 10, T10.laser[0] + 22, 0, 1);
  const titulo = lerp(f, T10.titulo, T10.titulo + 8, 0, 1, Easing.out(Easing.cubic));
  const rotO = lerp(f, T10.rotulo, T10.rotulo + 10, 0, 1) * (1 - lerp(f, T10.laser[0] - 4, T10.laser[0] + 4, 0, 1));
  const alvoRot = naTela([-CC.Re * 0.2, superficie(CC.Re * 0.2) - CC.epi / 2 + tira * 1.2, 0.05], CAM_CORNEA, width, height);
  const durLaser = T10.laser[1] - T10.laser[0];
  return (
    <Moldura>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...CAM_CORNEA} />
        <LuzesAtlas />
        <CorneaCamadas modo="prk" tiraEpitelio={tira} ablacao={abl} laser={laserVis} varredura={varre} />
        <TracejadoAntes o={antes} />
        <Bico desce={desce} luz={laserVis} />
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      <Titulo o={titulo} topo={140} linhas={[["prk", 120, true], ["sem retalho", 80, false]]} />
      <RotuloB texto="camada fininha" x={300} y={600} alvo={alvoRot} o={rotO} />
      <MiniPerfil o={1} top={400} right={34} />
      {etapa ? <EtapaB texto="3/4 · lasik ou prk" /> : null}
      {legenda ? <Legenda texto={fala10.text} palavras={fala10.words} /> : null}
      <Audio src={staticFile("voice/miopia/pt-v4/surpresa3b.mp3")} />
      <Sequence from={T10.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.35} /></Sequence>
      <Sequence from={T10.tira[0]} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.22} /></Sequence>
      <Sequence from={T10.bicoDesce[0]} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.15} /></Sequence>
      <Sequence from={T10.laser[0]} durationInFrames={durLaser} layout="none">
        <Audio src={staticFile("sfx/shimmer-dull.wav")} loop volume={(t) => 0.13 * Math.min(1, t / 6) * Math.min(1, (durLaser - t) / 6)} />
      </Sequence>
    </Moldura>
  );
};
