// Ep. 10 (miopia a laser): VITRINE dos modelos novos (só conferência; não é cena do episódio).
// Cada composição mostra uma peça; os parâmetros vêm de props (`--props`), e a linha do tempo de 0 a 1 roda pelo `p`
// (progresso = quadro / duração) quando `anima` é verdadeiro.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../common/fonts";
import { AdesivoAlfinete, AdesivoCalendario, AdesivoColirio, AdesivoEstojoLente, AdesivoLampada, AdesivoLenteDedo, CaixaComentario, MiniPerfil, SeloIdade } from "./Adesivos10";
import { CamProps, FundoAtlas, LigaRecorte, LuzesAtlas, MENTA, naTela, type Cam } from "./comum";
import { AparelhoLaser, type AparelhoLaserProps } from "./AparelhoLaser";
import { BicoLaser, BOCA_LASER, CorneaCamadas, type CorneaCamadasProps } from "./CorneaCamadas";
import { MapaCornea, type MapaCorneaProps, pontoMapa } from "./MapaCornea";
import { TelaFilme, VisaoPlaca, type VisaoPlacaProps } from "./VisaoPlaca";
import { OlhoCinema, type OlhoCinemaProps, pontosOlho } from "./OlhoCinema";

export const Etiqueta: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 40, bottom: 60, right: 40, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#d8fff1", opacity: 0.85 }}>
    <span style={{ color: MENTA }}>vitrine · </span>
    {texto}
  </div>
);

/** Progresso 0..1 da composição (para os vídeos de conferência). */
export const useProgresso = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return durationInFrames > 1 ? f / (durationInFrames - 1) : 0;
};

/** Todos os adesivos numa folha (quadro local `t` fixo, progresso `p` para as animações internas). */
export const VitrineAdesivos: React.FC<{ t?: number; p?: number }> = ({ t = 40, p = 0.6 }) => {
  const f = useCurrentFrame();
  const tt = t + f;
  return (
    <FundoAtlas>
      <AdesivoAlfinete t={tt} x={200} y={330} />
      <AdesivoColirio t={tt} x={360} y={90} gota={p} />
      <AdesivoLampada t={tt} x={720} y={110} brilho={p} />
      <AdesivoLenteDedo t={tt} x={40} y={470} />
      <AdesivoEstojoLente t={tt} x={330} y={480} abre={p} />
      <AdesivoCalendario t={tt} x={720} y={480} virada={p} />
      <SeloIdade t={tt} cx={180} cy={980} />
      <MiniPerfil o={1} top={820} right={420} pulsa={0.5} />
      <AdesivoCalendario t={tt} x={720} y={860} virada={0} frente="1 ANO" verso="1 ANO" />
      <CaixaComentario t={tt} x={160} y={1220} digitado={p} />
      <CaixaComentario t={tt} x={160} y={1420} digitado={1} />
      <Etiqueta texto={`adesivos 2D · progresso ${Math.round(p * 100)}%`} />
    </FundoAtlas>
  );
};

export const VitrineCornea: React.FC<CorneaCamadasProps & { bico?: boolean; etiqueta?: string }> = ({ bico = true, etiqueta, ...props }) => {
  const { width, height } = useVideoConfig();
  // PD lateral com plongée leve (~15°)
  const cam: Cam = { position: [0, 9.5, 31], target: [0, 0.9, -0.5], fov: 36 };
  return (
    <FundoAtlas cy="55%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...cam} />
        <LuzesAtlas />
        <CorneaCamadas {...props} />
        {bico ? (
          <group position={[0, BOCA_LASER, -0.45]}>
            <BicoLaser luz={props.laser ?? 0} />
          </group>
        ) : null}
      </ThreeCanvas>
      <Etiqueta texto={etiqueta ?? `córnea em camadas · ${props.modo ?? "lasik"}`} />
    </FundoAtlas>
  );
};

export const VitrinePov: React.FC<VisaoPlacaProps & { tela?: boolean }> = ({ tela = false, ...props }) => (
  <AbsoluteFill style={{ background: "#062d33" }}>
    {tela ? (
      <FundoAtlas>
        <TelaFilme x={90} y={600} w={900} desfoque={props.desfoque ?? 0} />
      </FundoAtlas>
    ) : (
      <VisaoPlaca {...props} />
    )}
    <Etiqueta texto={`visão do Nico · desfoque ${props.desfoque ?? 0}px`} />
  </AbsoluteFill>
);

export const VitrineAparelho: React.FC<AparelhoLaserProps & { cam?: Cam }> = ({ cam, ...props }) => {
  const { width, height } = useVideoConfig();
  const c: Cam = cam ?? { position: [1.5, 1.85, 3.6], target: [-0.4, 1.2, 0.1], fov: 38 };
  return (
    <FundoAtlas>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...c} />
        <LuzesAtlas />
        <AparelhoLaser {...props} />
      </ThreeCanvas>
      <Etiqueta texto="aparelho do laser + luva" />
    </FundoAtlas>
  );
};

export const VitrineMapa: React.FC<MapaCorneaProps & { roll?: number; anima?: boolean; alfinete?: number }> = ({ roll = 0, anima = false, alfinete = -1, ...props }) => {
  const { width, height } = useVideoConfig();
  const p = useProgresso();
  const laser = anima ? p : props.laser ?? 0;
  const cam: Cam = { position: [0, 0, 62], target: [0, 0, 0], fov: 30, roll: roll + (anima ? 5 * p : 0) };
  const [ax, ay] = naTela(pontoMapa(0, 0, laser), cam, width, height);
  return (
    <FundoAtlas cy="50%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...cam} />
        <LuzesAtlas />
        <MapaCornea {...props} laser={laser} laserVisivel={anima ? 1 : props.laserVisivel} varredura={anima ? p : props.varredura} />
      </ThreeCanvas>
      {alfinete >= 0 ? <AdesivoAlfinete t={alfinete} x={ax} y={ay} /> : null}
      <Etiqueta texto={`mapa da córnea · laser ${Math.round(laser * 100)}%`} />
    </FundoAtlas>
  );
};

export const VitrineOlho: React.FC<OlhoCinemaProps & { cam?: Cam; etiqueta?: string }> = ({ cam, etiqueta, ...props }) => {
  const { width, height } = useVideoConfig();
  const pt = pontosOlho(props);
  const L = props.comprimento ?? 24;
  const cx = (pt.apice[0] + L + 1.2) / 2 - 1.5;
  const d = 5.2 * (L + 5);
  const c: Cam = cam ?? { position: [cx + 0.5, d * 0.09, d], target: [cx, -1, 0], fov: 22 };
  return (
    <FundoAtlas>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, localClippingEnabled: true } as never}>
        <LigaRecorte />
        <CamProps {...c} />
        <LuzesAtlas />
        <OlhoCinema {...props} />
      </ThreeCanvas>
      <Etiqueta texto={etiqueta ?? "olho-cinema"} />
    </FundoAtlas>
  );
};

