// Ep. 08 (pedra no rim): VITRINE dos modelos novos (só conferência; não é cena do episódio).
// Cada composição mostra uma peça; os parâmetros vêm de props (`--props`). Com `anima`, a linha do tempo 0..1 roda pelo progresso.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../common/fonts";
import { Cast3D } from "../../brand/Cast3D";
import { CamProps, FundoAtlas, LuzesAtlas, LuzesCasa, MENTA, naTela, suave, type Cam, type V3 } from "./comum";
import { TAMPA_PONTOS, TampaCostas, type TampaCostasProps } from "./Tampa";
import { AlmofadaChoque, miraAlmofada } from "./Almofada";
import { SalaLupa, type SalaLupaProps } from "./SalaLupa";
import { HudOndas } from "./HudOndas";
import { AdesivoEnjoo, AdesivoExame, CaixaComentario, MiniCostas, PlacaPronto, PoteColecao, SetaFina, Termometro } from "./Adesivos08";
import { ANCORAS, CAM_MAQUETE, Maquete, U_TRAVA, type MaqueteProps } from "./Maquete";

export const Etiqueta: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 40, bottom: 60, right: 40, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#d8fff1", opacity: 0.85 }}>
    <span style={{ color: MENTA }}>vitrine · </span>
    {texto}
  </div>
);
/** Linha da zona segura (nada essencial abaixo de y 1380). */
export const LinhaSegura: React.FC = () => <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 0, borderTop: "3px dashed rgba(255,120,120,.7)" }} />;

export const useProgresso = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return durationInFrames > 1 ? f / (durationInFrames - 1) : 0;
};

const Rotulo: React.FC<{ x: number; y: number; texto: string }> = ({ x, y, texto }) => (
  <div style={{ position: "absolute", left: x + 24, top: y - 30, fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.6)" }}>
    <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, background: MENTA, marginRight: 12, verticalAlign: "middle" }} />
    {texto}
  </div>
);

export const VitrineMaquete: React.FC<MaqueteProps & { cam?: Cam; seguir?: number; rotulos?: boolean; etiqueta?: string; roll?: number }> = ({ cam, seguir, rotulos = false, etiqueta, roll = 0, ...props }) => {
  const { width, height } = useVideoConfig();
  const c0 = cam ?? (seguir !== undefined ? CAM_MAQUETE.segue(seguir) : CAM_MAQUETE.geral);
  const c: Cam = { ...c0, roll };
  const pts = rotulos
    ? [
        { p: naTela(ANCORAS.rim, c, width, height), t: "RIM" },
        { p: naTela(ANCORAS.ureter(), c, width, height), t: "URETER" },
        { p: naTela(ANCORAS.bexiga, c, width, height), t: "BEXIGA" },
      ]
    : [];
  return (
    <FundoAtlas>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...c} />
        <LuzesAtlas />
        <Maquete {...props} />
      </ThreeCanvas>
      {pts.map((r) => (
        <Rotulo key={r.t} x={r.p[0]} y={r.p[1]} texto={r.t} />
      ))}
      <LinhaSegura />
      <Etiqueta texto={etiqueta ?? `maquete · pedra u=${(props.pedraU ?? 0).toFixed(2)} (trava ${U_TRAVA.toFixed(2)})`} />
    </FundoAtlas>
  );
};


/** Tampa nas costas do Nico (de pé, visto de trás; câmera atrás dele: o lado direito dele fica à direita do quadro). */
export const VitrineTampa: React.FC<TampaCostasProps & { cam?: Cam; perto?: boolean }> = ({ cam, perto = false, ...props }) => {
  const { width, height } = useVideoConfig();
  const alvo: V3 = [0.16, 1.55, 0.2];
  const c: Cam = cam ?? (perto ? { position: [0.55, 1.75, 1.9], target: alvo, fov: 30 } : { position: [0.9, 1.9, 4.6], target: [0.05, 1.45, 0], fov: 34 });
  return (
    <AbsoluteFill style={{ background: "#5b4636" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...c} />
        <LuzesCasa />
        <Cast3D id="nico_v4" />
        <group position={alvo}>
          <TampaCostas {...props} />
        </group>
      </ThreeCanvas>
      <LinhaSegura />
      <Etiqueta texto={`tampa nas costas · abre ${Math.round((props.abre ?? 0) * 100)}%`} />
    </AbsoluteFill>
  );
};

/** Nico de bruços (aqui só a tampa deitada, costas para cima) + almofada encostando ao lado e anéis fechando na pedra. */
export const VitrineChoque: React.FC<{ encosta?: number; ondas?: number; fase?: number; quebra?: number; mira?: number; abre?: number; anima?: boolean; cam?: Cam }> = ({ encosta = 1, ondas = 1, fase = 0.4, quebra = 0, mira = 1, abre = 1, anima = false, cam }) => {
  const { width, height } = useVideoConfig();
  const p = useProgresso();
  const L = 0.38;
  // tampa deitada (costas para cima): local (x, y, z) → mundo (x, z, -y)
  const pedraLocal = TAMPA_PONTOS.pedraRim;
  const pedra: V3 = [pedraLocal[0] * L, pedraLocal[2] * L, -pedraLocal[1] * L];
  const pele: V3 = [0.3, 0.0, pedra[2] + 0.02];
  const m = miraAlmofada(pele, pedra);
  const f = anima ? p * 3 : fase;
  const q = anima ? suave(0.75, 0.95, p) : quebra;
  const c: Cam = cam ?? { position: [0.55, 0.62, 1.05], target: [0.12, 0.0, 0.0], fov: 38 };
  return (
    <FundoAtlas>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...c} />
        <LuzesAtlas />
        {/* pele das costas (placa de referência) */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[1.4, 0.04, 1.0]} />
          <meshStandardMaterial color="#e2ad83" emissive="#e2ad83" emissiveIntensity={0.15} />
        </mesh>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <TampaCostas lado={L} abre={abre} pedra={1} quebra={q} corFora="#e2ad83" />
        </group>
        <group position={m.position} quaternion={m.quaternion}>
          <AlmofadaChoque raio={0.12} encosta={anima ? suave(0, 0.2, p) : encosta} alcance={m.alcance} ondas={anima ? suave(0.15, 0.25, p) * (1 - suave(0.8, 0.9, p)) : ondas} fase={f} mira={mira} />
        </group>
      </ThreeCanvas>
      <LinhaSegura />
      <Etiqueta texto={`almofada + anéis · quebra ${Math.round(q * 100)}%`} />
    </FundoAtlas>
  );
};

/** Sala da Lupa: `vista` "frente" (câmera do canal, em -z) ou "tras" (câmera atrás do sofá, depois do arco). Nico de pé só como régua. */
export const VitrineSala: React.FC<SalaLupaProps & { vista?: "frente" | "tras" | "aberta"; regua?: boolean; cam?: Cam }> = ({ vista = "frente", regua = true, cam, ...props }) => {
  const { width, height } = useVideoConfig();
  const k = props.escala ?? 1.5;
  const cams: Record<string, Cam> = {
    frente: { position: [0.3, 1.8, -4.5], target: [0, 1.25, 0], fov: 62 },
    tras: { position: [0.3, 2.0, 2.9], target: [0, 1.2, -2], fov: 62 },
    aberta: { position: [3.6, 3.6, -4.4], target: [0, 0.9, 0.5], fov: 80 },
  };
  return (
    <AbsoluteFill style={{ background: "#3a2a20" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...(cam ?? cams[vista])} />
        <LuzesCasa />
        <SalaLupa {...props} />
        {regua ? <Cast3D id="nico_v4" position={[-1.6 * k * 0.66, 0, -0.75 * k]} /> : null}
      </ThreeCanvas>
      <LinhaSegura />
      <Etiqueta texto={`sala da Lupa · vista ${vista}`} />
    </AbsoluteFill>
  );
};

/** HUD das ondas + todos os adesivos numa folha (quadro local `t` fixo, progresso `p` das animações internas). */
export const Vitrine2D: React.FC<{ t?: number; p?: number; reta?: number; rotulo?: number; desenho?: number }> = ({ t = 40, p = 0.6, reta = 0, rotulo = 1, desenho = 1 }) => {
  const f = useCurrentFrame();
  const tt = t + f;
  return (
    <FundoAtlas>
      <HudOndas t={tt} desenho={desenho} reta={reta} rotulo={rotulo} />
      <MiniCostas o={1} top={760} right={34} pulsa={p} />
      <AdesivoEnjoo t={tt} x={40} y={720} />
      <AdesivoExame t={tt} x={300} y={720} acende={p} />
      <PoteColecao t={tt} x={40} y={1000} w={280} cai={p} />
      <Termometro t={tt} x={360} y={980} w={130} sobe={p} />
      <PlacaPronto t={tt} x={520} y={1120} w={500} seta={p} />
      <SetaFina de={[620, 1000]} ate={[820, 1090]} progresso={1} />
      <CaixaComentario t={tt} x={130} y={1420} digitado={p} />
      <Etiqueta texto={`HUD + adesivos 2D · progresso ${Math.round(p * 100)}%`} />
    </FundoAtlas>
  );
};
