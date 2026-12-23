// Ep. 22: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros: Bel no centro do fundo de papel (olha para +z), porta atrás à esquerda da tela (Zeca), tripé à direita.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Mao } from "../cesarea07v2/Maos";
import { LupaDePe } from "../joelho11/Cenas11";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { CartaoFormato, FotoVolei, PlacaTexto, Polaroide, PopupBebe, Regua22, SetasAr, SilhuetaRosto, SprayMurcho, Visor } from "./Adesivos22";
import { BANCO, BelEstudio, Estudio22, PORTA, SkateChao, TRIPE, ZecaPorta22, type Ik } from "./Cenas22";
import { NarizDiorama, PlacaMao, type EstadoNariz } from "./Nariz22";
import { T, type Lang } from "./text";

const pt = T("pt");

/** Dedo perto da lateral ESQUERDA do nariz (mão esquerda dela); para ~1 cm antes da pele. */
const DEDO_NARINA: Ik = { "hand.L": { target: [0.09, 1.435, 0.26], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.27, 0.83, 0.03], pole: [-0.5, 1.0, -0.3] } };
/** Toquinho na ponta do nariz (para a ~1 cm), mão direita. */
const DEDO_PONTA: Ik = { "hand.R": { target: [-0.03, 1.425, 0.275], pole: [-0.5, 1.0, -0.2] }, "hand.L": { target: [0.27, 0.83, 0.03], pole: [0.5, 1.0, -0.3] } };
/** Mão direita aberta, palma para cima, ao lado do corpo (o spray murcha junto dela). */
const MAO_ABERTA: Ik = { "hand.R": { target: [-0.3, 1.02, 0.2], pole: [-0.5, 0.9, -0.3] }, "hand.L": { target: [0.25, 0.84, 0.05], pole: [0.5, 1.0, -0.3] } };

const CAM = {
  capa: { position: [-0.42, 1.45, 3.3], target: [-0.42, 1.32, 0], fov: 40 } as Cam,
  pp: { position: [0, 1.5, 0.9], target: [0, 1.46, 0], fov: 34 } as Cam,
  ppSentada: { position: [0, 1.1, 0.95], target: [0, 1.06, 0], fov: 36 } as Cam,
  pm: { position: [0, 1.45, 1.6], target: [0, 1.25, 0], fov: 40 } as Cam,
  pmSentada: { position: [0.1, 1.05, 1.9], target: [0.05, 0.85, 0], fov: 40 } as Cam,
  diorama: { position: [0.0, -0.02, 1.75], target: [0, 0.0, 0], fov: 23 } as Cam,
};

const Studio: React.FC<{ cam: Cam; children?: React.ReactNode; tripe?: boolean; tela?: number; banco?: boolean; skate?: boolean }> = ({ cam, children, tripe, tela, banco, skate }) => (
  <Palco cam={cam}><Estudio22 tripe={tripe} tela={tela} banco={banco} skate={skate} />{children}</Palco>
);

/** O diorama dentro do visor: Palco de tela cheia + moldura do visor por cima. */
const NoVisor: React.FC<{ e: EstadoNariz; cam?: Cam; silhueta?: number; children?: React.ReactNode }> = ({ e, cam = CAM.diorama, silhueta = 0.3, children }) => (
  <AbsoluteFill>
    <Palco cam={cam} forca={1.1}><NarizDiorama {...e} /></Palco>
    {silhueta > 0 && <SilhuetaRosto o={silhueta} />}
    <Visor />
    {children}
  </AbsoluteFill>
);

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Studio cam={CAM.capa} tripe={false} skate>
      <BelEstudio camera ik={DEDO_NARINA} morphs={{ smile: 0.8 }} />
      <ZecaPorta22 pos={[PORTA.x + 0.05, 0, PORTA.z + 0.15]} rotY={0.4} morphs={{ wide: 1, open: 0.6, browUp: 1 }} />
    </Studio>
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

const BelPP: React.FC<{ ik?: Ik; morphs?: Record<string, number>; tala?: boolean; roxo?: number; camera?: boolean; pose?: Record<string, [number, number, number]>; cam?: Cam }> = ({ ik, morphs, tala, roxo, camera = true, pose, cam = CAM.pp }) => (
  <Studio cam={cam} tripe={false}><BelEstudio camera={camera} ik={ik} morphs={morphs} tala={tala} roxo={roxo} pose={pose} /></Studio>
);

const giro = (ang: number, el = 0, d = 0.55): Cam => ({ position: [Math.sin(ang) * d, 1.53 + el, Math.cos(ang) * d], target: [0, 1.52, 0], fov: 30 });

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  // ── conferências do modelo ──
  "bel-frente": () => <AbsoluteFill><Studio cam={{ position: [0, 1.0, 3.2], target: [0, 0.9, 0], fov: 38 }} tripe={false}><BelEstudio camera /></Studio></AbsoluteFill>,
  "bel-lado": () => <AbsoluteFill><Studio cam={{ position: [3.2, 1.0, 0.0], target: [0, 0.9, 0], fov: 38 }} tripe={false}><BelEstudio camera /></Studio></AbsoluteFill>,
  "bel-sentada-frente": () => <AbsoluteFill><Studio cam={{ position: [0, 0.85, 2.7], target: [0, 0.75, 0], fov: 38 }} tripe={false} banco><BelEstudio sentada pos={[BANCO.x, 0, BANCO.z - 0.05]} tala /></Studio></AbsoluteFill>,
  "bel-sentada-lado": () => <AbsoluteFill><Studio cam={{ position: [2.7, 0.85, 0.3], target: [0, 0.75, 0], fov: 38 }} tripe={false} banco><BelEstudio sentada pos={[BANCO.x, 0, BANCO.z - 0.05]} tala /></Studio></AbsoluteFill>,
  "camera-34": () => <AbsoluteFill><Studio cam={{ position: [0.55, 1.35, 0.75], target: [0, 1.25, 0.05], fov: 32 }} tripe={false}><BelEstudio camera /></Studio></AbsoluteFill>,
  "camera-lado": () => <AbsoluteFill><Studio cam={{ position: [0.9, 1.3, 0.1], target: [0, 1.25, 0.05], fov: 32 }} tripe={false}><BelEstudio camera /></Studio></AbsoluteFill>,
  "dedo-lado": () => <AbsoluteFill><Studio cam={{ position: [0.7, 1.45, 0.45], target: [0, 1.45, 0.08], fov: 30 }} tripe={false}><BelEstudio camera ik={DEDO_NARINA} /></Studio></AbsoluteFill>,
  "dedo-ponta-lado": () => <AbsoluteFill><Studio cam={{ position: [-0.7, 1.45, 0.45], target: [0, 1.45, 0.08], fov: 30 }} tripe={false}><BelEstudio ik={DEDO_PONTA} /></Studio></AbsoluteFill>,
  "tala-frente": () => <AbsoluteFill><Studio cam={giro(0)} tripe={false}><BelEstudio tala roxo={1} /></Studio></AbsoluteFill>,
  "tala-45e": () => <AbsoluteFill><Studio cam={giro(0.8)} tripe={false}><BelEstudio tala roxo={1} /></Studio></AbsoluteFill>,
  "tala-45d": () => <AbsoluteFill><Studio cam={giro(-0.8)} tripe={false}><BelEstudio tala roxo={1} /></Studio></AbsoluteFill>,
  "tala-perfil": () => <AbsoluteFill><Studio cam={giro(0.95, 0, 0.5)} tripe={false}><BelEstudio tala roxo={1} /></Studio></AbsoluteFill>,
  "tala-baixo": () => <AbsoluteFill><Studio cam={giro(0.3, -0.3)} tripe={false}><BelEstudio tala roxo={1} /></Studio></AbsoluteFill>,
  "tala-cabeca-gira": () => <AbsoluteFill><Studio cam={giro(0)} tripe={false}><BelEstudio tala roxo={1} pose={{ head: [8, 25, 6] }} /></Studio></AbsoluteFill>,
  "nariz-reto": () => <NoVisor e={{ torto: 0 }} />,
  "nariz-torto": () => <NoVisor e={{ torto: 1 }} />,
  "nariz-inteiro": () => <NoVisor e={{ recorte: null }} cam={{ position: [0.9, 0.1, 1.6], target: [0, 0, 0], fov: 34 }} />,
  // ── planos ──
  "mao-unica-2": () => (
    <AbsoluteFill>
      <BelPP ik={DEDO_NARINA} morphs={{ squint: 0.4, open: 0.2, browUp: 0.6 }} />
      <PlacaTexto t={30} x={310} y={330} texto={pt.maoUnica} />
    </AbsoluteFill>
  ),
  "septo-3": () => (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.5, 1.5, 1.75], target: [0.92, 1.3, 0.68], fov: 34 }} tela={1}>
        <LupaDePe pos={[TRIPE.x + 0.36, 0, TRIPE.z + 0.48]} rotY={-2.5} lente={[0.93, 1.36, 0.66]} morphs={{ smile: 0.6 }} />
      </Studio>
    </AbsoluteFill>
  ),
  "septo-4": () => (
    <NoVisor e={{ torto: 0, destaque: 1, ar: 0 }}>
      <Etapa texto={pt.etapa1} />
      <Chamada texto={pt.septo} top={190} />
    </NoVisor>
  ),
  "bolada-5": () => (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
      <Polaroide t={30} x={240} y={560} w={600} rot={-4}><FotoVolei chega={0.7} /></Polaroide>
    </AbsoluteFill>
  ),
  "bolada-6": () => (
    <NoVisor e={{ torto: 1, ar: 1, fase: 0.35 }}>
      <Etapa texto={pt.etapa2} />
      <Chamada texto={pt.bolada} top={190} />
      <PlacaMao x={390} y={1180} textoUnica={pt.maoUnica} textoDupla={pt.maoDupla} />
    </NoVisor>
  ),
  "spray-7": () => (
    <AbsoluteFill>
      <BelPP ik={MAO_ABERTA} morphs={{ frown: 0.6, browDown: 0.2, blink: 0.3 }} pose={{ spine: [6, 0, 0], head: [8, 0, 0] }} cam={{ position: [0, 1.8, 1.55], target: [0, 1.2, 0], fov: 40 }} />
      <SprayMurcho t={30} x={90} y={1020} murcha={0.8} texto={pt.spray} />
    </AbsoluteFill>
  ),
  "nao-8": () => <NoVisor e={{ torto: 1 }} silhueta={0}><CartaoFormato t={30} x={220} y={700} formato={pt.rotFormato} resp={pt.rotResp} vF={1} /></NoVisor>,
  "nao-9": () => (
    <NoVisor e={{ torto: 1, ar: 1, fase: 0.6 }} silhueta={0}>
      <CartaoFormato t={30} x={220} y={420} formato={pt.rotFormato} resp={pt.rotResp} vF={1} vR={1} destaqueR={1} />
      <Chamada texto={pt["nao-so-formato"]} top={190} />
    </NoVisor>
  ),
  "dentro-10": () => <NoVisor e={{ torto: 1, luvas: 1 }} />,
  "dentro-11": () => (
    <NoVisor e={{ torto: 0, ar: 1, fase: 0.35, pulso: 1 }}>
      <PlacaMao x={390} y={1180} dupla={1} textoUnica={pt.maoUnica} textoDupla={pt.maoDupla} />
    </NoVisor>
  ),
  "dentro-12": () => (
    <NoVisor e={{ recorte: null, marcas: 1 }} cam={{ position: [0.0, -1.45, 0.75], target: [0, -0.05, 0.12], fov: 36 }} silhueta={0}>
      <Etapa texto={pt.etapa3} />
      <Chamada texto={pt["por-dentro"]} top={190} />
    </NoVisor>
  ),
  "zeca-13": () => (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.1, 1.15, 2.7], target: [-0.1, 1.4, 0], fov: 40 }} tripe={false} skate>
        <ZecaPorta22 pos={[-0.1, 0, 0]} rotY={0} morphs={{ browUp: 1, smile: 0.4 }} pose={{ head: [-4, 0, 6] }} />
      </Studio>
    </AbsoluteFill>
  ),
  "gosta-14": () => (
    <AbsoluteFill>
      <BelPP ik={DEDO_PONTA} morphs={{ smile: 1, squint: 0.4 }} />
      <SetasAr t={30} cx={540} cy={900} />
    </AbsoluteFill>
  ),
  "tala-15": () => <AbsoluteFill><Studio cam={CAM.ppSentada} tripe={false} banco><BelEstudio sentada pos={[BANCO.x, 0, BANCO.z - 0.05]} tala morphs={{ smile: 0.6 }} /></Studio></AbsoluteFill>,
  "tala-16": () => (
    <AbsoluteFill>
      <Studio cam={{ position: [0.42, 1.05, 1.9], target: [0.32, 0.88, 0], fov: 40 }} tripe={false} banco><BelEstudio sentada pos={[BANCO.x, 0, BANCO.z - 0.05]} tala morphs={{ smile: 0.6 }} /></Studio>
      <Etapa texto={pt.etapa4} />
      <Chamada texto={pt.tala} top={190} />
      <Regua22 t={30} x={440} y={1000} w={580} curta={pt.regua} />
    </AbsoluteFill>
  ),
  "mas-17": () => (
    <AbsoluteFill>
      <Studio cam={CAM.ppSentada} tripe={false} banco>
        <BelEstudio sentada pos={[BANCO.x, 0, BANCO.z - 0.05]} tala roxo={1} morphs={{ smile: 0.3 }} />
        {/* mão aberta da Lupa entra pela borda direita da tela, apontando sem tocar */}
        <Mao position={[0.27, 1.0, 0.33]} rotation={[0, -1.2, 1.4]} open={1} scale={1.4} cor="#d9a77e" manga="#f3c623" />
      </Studio>
    </AbsoluteFill>
  ),
  "mas-18": () => (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
      <Chamada texto={pt.mas} top={190} />
      <Regua22 t={30} x={90} y={820} estica={1} curta={pt.regua} longa={pt.reguaAno} folhas={[pt.semana, pt.mes, pt.ano]} />
    </AbsoluteFill>
  ),
  "auto-19": () => (
    <AbsoluteFill>
      <BelPP tala morphs={{ smile: 1, open: 0.6, squint: 0.6 }} pose={{ spine: [-6, 0, 0], head: [-8, 0, 0] }} cam={CAM.pm} />
      <PopupBebe t={30} x={700} y={560} estica={1} />
    </AbsoluteFill>
  ),
  "auto-20": () => (
    <AbsoluteFill style={{ background: "#0b3a40" }}>
      <div style={{ position: "absolute", left: 130, top: 420, width: 820, height: 1040, background: "#fbfaf6", borderRadius: 10, transform: "rotate(-3deg)", boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 740, height: 820, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -170, top: -550, width: 1080, height: 1920 }}>
            <BelPP tala morphs={{ smile: 1, open: 0.6, squint: 0.6 }} pose={{ spine: [-6, 0, 0], head: [-8, 0, 0] }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.18)" }} />
        </div>
      </div>
    </AbsoluteFill>
  ),
  "cta-21": () => (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.1, 1.5, 2.2], target: [-0.1, 1.35, 0], fov: 40 }} tripe={false} skate>
        <ZecaPorta22 pos={[-0.1, 0, 0]} rotY={0} morphs={{ smile: 1 }}
          ik={{ "hand.L": { target: [0.3, 1.18, 0.22], pole: [0.6, 0.9, -0.2] }, "hand.R": { target: [-0.32, 1.05, 0.3], pole: [-0.6, 1.0, -0.2] } }} />
      </Studio>
      <Polaroide t={30} x={640} y={760} w={240} rot={8}><FotoVolei chega={0} /></Polaroide>
      <CaixaComentario t={30} x={160} y={1100} w={760} digitado={1} texto={pt.digitado} />
    </AbsoluteFill>
  ),
  "fecho-22": () => (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.02, 1.2, 4.3], target: [-0.02, 1.0, 0], fov: 42 }} tripe={false}>
        <BelEstudio tala camera={false} morphs={{ smile: 1 }} />
        <LupaDePe pos={[0.5, 0, 0.15]} rotY={-0.3} lente={[0.42, 1.45, 0.35]} polo={[0.6, 1.0, -0.3]} morphs={{ smile: 1 }} />
        <ZecaPorta22 pos={[-0.62, 0, -0.45]} rotY={0.25} morphs={{ smile: 1 }} />
        <SkateChao pos={[-0.95, 0, -0.1]} rotY={1.2} />
      </Studio>
      <Aviso texto={pt.aviso} />
    </AbsoluteFill>
  ),
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
void ([0, 0, 0] as V3);
