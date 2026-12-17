// Ep. 15: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q`.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { AdesivoCalendario, CaixaComentario } from "../miopia10/Adesivos10";
import { naTela } from "../miopia10/comum";
import { AVENTAL } from "../rim14/Anatomia";
import { Chao, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { BarrigaInquieta, CartaoVida, Interrogacao, MolduraLupa, Prato, SilhuetaVesicula } from "./Adesivos15";
import { CAMINHOS, ESTACOES, naPrancha, Prancha, VesiculaSolta, type EstadoPrancha } from "./Biliar";
import { MapaMetro, type PontosMapa } from "./Mapa";
import { cortaPolilinha } from "../miopia10/comum";
import { T, type Lang } from "./text";

/** Câmera da prancha (frontal): a árvore biliar no meio, fígado no alto, duodeno embaixo. */
const CAM_PRANCHA: Cam = { position: [0.04, 0.05, 3.3], target: [0.04, 0.05, 0], fov: 30 };
/** Mapa: a câmera desce 0,11 (o mapa sobe na tela ~120 px para baixo) para a chamada do alto não cobrir a estação FÍGADO. */
const CAM_MAPA: Cam = { position: [0.04, 0.16, 3.3], target: [0.04, 0.16, 0], fov: 30 };
const CAM_VESICULA: Cam = { position: [-0.18, 0.05, 1.5], target: [-0.18, 0.02, 0], fov: 30 };
const tela = (p: V3, cam = CAM_PRANCHA) => naTela(naPrancha(p), cam);
const pontosMapa = (cam = CAM_PRANCHA): PontosMapa => ({ figado: tela(ESTACOES.figado, cam), juncao: tela(ESTACOES.juncao, cam), vesicula: tela(ESTACOES.vesicula, cam), intestino: tela(ESTACOES.intestino, cam) });

const PranchaTeste: React.FC<{ lang: Lang; estado?: EstadoPrancha; cam?: Cam; etapa?: string; chamada?: string; children?: React.ReactNode; mapa?: Partial<React.ComponentProps<typeof MapaMetro>> }> = ({ lang, estado = {}, cam: camDada, etapa, chamada, children, mapa }) => {
  const tx = T(lang);
  const cam = camDada ?? (mapa ? CAM_MAPA : CAM_PRANCHA);
  return (
    <AbsoluteFill>
      <Palco cam={cam}><Prancha {...estado} /></Palco>
      {mapa && <MapaMetro p={pontosMapa(cam)} nomes={{ figado: tx.estacaoFigado, vesicula: tx.estacaoVesicula, intestino: tx.estacaoIntestino }} {...mapa} />}
      {etapa && <Etapa texto={etapa} />}
      {chamada && <Chamada texto={chamada} top={230} />}
      {children}
    </AbsoluteFill>
  );
};

/** Nico sentado num banquinho (capa e plano 9). Coxas para a frente, canelas para baixo; quadril ~0,5 m do chão. */
const SENTADO: Pose = { "thigh.L": [-88, 0, 4], "thigh.R": [-88, 0, -4], "shin.L": [86, 0, 0], "shin.R": [86, 0, 0], "foot.L": [-2, 0, 0], "foot.R": [-2, 0, 0] };
const Banquinho: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.48, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 0.05, 32]} /><meshStandardMaterial color="#d8e4e2" roughness={0.6} /></mesh>
    <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.03, 0.05, 0.46, 12]} /><meshStandardMaterial color="#8aa3a3" metalness={0.3} roughness={0.5} /></mesh>
  </group>
);

/** Capa (quadro 0): Nico de avental, sentado e sorrindo; a vesícula flutua FORA do corpo, ao lado da barriga, com um "?". */
const Capa: React.FC<{ lang: Lang; guias?: boolean }> = ({ lang, guias }) => {
  const tx = T(lang);
  const cam: Cam = { position: [-0.12, 0.97, 3.6], target: [-0.12, 0.95, 0], fov: 30 };
  const ves: V3 = [-0.4, 1.02, 0.22];
  const q = naTela([ves[0] - 0.02, ves[1] + 0.17, ves[2]], cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <Banquinho position={[0, 0, -0.05]} />
        <group position={[0, -0.39, 0]}>
          <Cast3D id="nico_v4" scale={1} rotY={0} pose={{ ...SENTADO, head: [-4, -10, 4], spine: [-3, 0, 0] }} morphs={{ smile: 0.75, browUp: 0.35, lookRight: 0.5 }} tint={AVENTAL.tint} liso={AVENTAL.liso} />
        </group>
        <VesiculaSolta position={ves} rotation={[0.2, 0.4, 0.5]} scale={4} />
      </Palco>
      <Interrogacao x={q[0]} y={q[1]} s={0.8} />
      <TituloCapa texto={tx.pergunta} top={150} />
      {guias && <><div style={{ position: "absolute", left: 0, right: 0, top: 680, height: 2, background: "rgba(255,0,0,.6)" }} /><div style={{ position: "absolute", left: 0, right: 0, top: 1320, height: 2, background: "rgba(255,0,0,.6)" }} /></>}
    </AbsoluteFill>
  );
};

/** Plano 3: o fio de bile sai do fígado e entra na vesícula; a moldura da lupa (2D) segue a ponta. */
const Bile3: React.FC<{ lang: Lang; p?: number }> = ({ lang, p = 0.7 }) => {
  const tx = T(lang);
  const parte = cortaPolilinha(CAMINHOS.paraVesicula, p);
  const ponta = tela(parte[parte.length - 1]);
  return (
    <PranchaTeste lang={lang} estado={{ fioParaVesicula: p, menta: 0.4 }} etapa={tx.etapa1} chamada={tx.bile}>
      <MolduraLupa x={ponta[0]} y={ponta[1]} lado={200} />
    </PranchaTeste>
  );
};

/** Planos 9 (PP): o rosto do Nico entre os dois pratos (pouco, menta; muito, cinza). */
const Gordura9: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 1.62, 1.25], target: [0, 1.6, 0], fov: 30 }}>
        <Cast3D id="nico_v4" scale={1} rotY={0} pose={{ head: [4, 14, 0] }} morphs={{ smile: 0.25, browUp: 0.45, lookLeft: 0.7 }} />
      </Palco>
      <Prato x={250} y={330} muito={0} />
      <Prato x={830} y={330} muito={1} />
      <Chamada texto={tx.gordura} top={170} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** Plano 8: Nico em pé, roupa casual, sorriso, cartão VIDA. */
const Vida8: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.15, 1.2, 3.6], target: [0.15, 1.15, 0], fov: 30 }}>
        <Chao r={3} />
        <Cast3D id="nico_v4" scale={1} rotY={0.15} morphs={{ smile: 0.9, browUp: 0.3 }} />
      </Palco>
      <CartaoVida texto={tx.cartaoVida} x={760} y={560} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** Plano 10: folhas de calendário sem números; a barriga inquieta encolhe. */
const Dias10: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73 0%, #062d33 100%)" }}>
    <AdesivoCalendario t={30} x={160} y={560} w={300} virada={0} frente="" verso="" />
    <AdesivoCalendario t={30} x={560} y={560} w={300} virada={1} frente="" verso="" />
    <BarrigaInquieta x={310} y={1050} s={1} fase={1} />
    <BarrigaInquieta x={760} y={1050} s={0.45} fase={2} />
  </AbsoluteFill>
);

/** Plano 11: CTA. Zeca aponta a caixa de comentário; o mapa sem o ramal ao fundo. */
const Cta11: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <MapaMetro p={{ figado: [760, 300], juncao: [760, 520], vesicula: [600, 680], intestino: [760, 820] }} nomes={{ figado: tx.estacaoFigado, vesicula: tx.estacaoVesicula, intestino: tx.estacaoIntestino }} ramal={0} menta={1} o={0.5} />
      <Palco cam={{ position: [0, 1.05, 3.2], target: [0, 1.3, 0], fov: 34 }}>
        <group position={[-0.32, 0, 0.2]}>
          <Cast3D id="zeca_v3" scale={1} rotY={0.35} morphs={{ smile: 0.6, browUp: 0.5, open: 0.3 }} ik={{ "hand.L": { target: [0.36, 1.02, 0.36], pole: [0.5, 1.3, -0.3] } }} />
        </group>
      </Palco>
      <CaixaComentario t={30} x={300} y={1120} w={700} digitado={1} texto={tx.comentario} />
      <Chamada texto={tx.cta} top={150} />
    </AbsoluteFill>
  );
};

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" guias />,
  "capa-en": () => <Capa lang="en" />,
  prancha: () => <PranchaTeste lang="pt" />,
  "bolsinha-2": () => <PranchaTeste lang="pt" estado={{ menta: 1 }} etapa={T("pt").etapa1} chamada={T("pt").bolsinha}><SilhuetaVesicula /></PranchaTeste>,
  "bolsinha-2-en": () => <PranchaTeste lang="en" estado={{ menta: 1 }} etapa={T("en").etapa1} chamada={T("en").bolsinha}><SilhuetaVesicula /></PranchaTeste>,
  "bile-3": () => <Bile3 lang="pt" />,
  "guarda-4": () => <PranchaTeste lang="pt" cam={CAM_VESICULA} estado={{ corte: 1, nivel: 0.65, fioParaVesicula: 1 }} etapa={T("pt").etapa1} chamada={T("pt").guarda} />,
  "solta-5": () => <PranchaTeste lang="pt" estado={{ aperta: 0.7, corte: 1, nivel: 0.4, fioDaVesicula: 1 }} etapa={T("pt").etapa1}><Prato x={540} y={420} muito={0.3} /></PranchaTeste>,
  "achata-meio": () => <PranchaTeste lang="pt" estado={{ achata: 0.55 }} mapa={{ o: 0.45 }} />,
  "mapa-6a": () => <PranchaTeste lang="pt" estado={{ achata: 1 }} mapa={{}} etapa={T("pt").etapa2} />,
  "portao-6b": () => <PranchaTeste lang="pt" estado={{ achata: 1 }} mapa={{ portao: 1, pedras: 1, bola: { onde: "ramal", t: 0.15 } }} etapa={T("pt").etapa2} chamada={T("pt").pedra} />,
  "mapa-7a-en": () => <PranchaTeste lang="en" estado={{ achata: 1 }} mapa={{ ramal: 0, menta: 1 }} etapa={T("en").etapa2} chamada={T("en").caminho} />,
  "mapa-7b": () => <PranchaTeste lang="pt" estado={{ achata: 1 }} mapa={{ ramal: 0, menta: 1, bola: { onde: "tronco", t: 0.97 }, pulso: 0.35 }} etapa={T("pt").etapa2} />,
  "sem-vesicula": () => <PranchaTeste lang="pt" estado={{ semVesicula: true, fioDireto: 1 }} />,
  "vida-8": () => <Vida8 lang="pt" />,
  "gordura-9": () => <Gordura9 lang="pt" />,
  "gordura-9-en": () => <Gordura9 lang="en" />,
  "dias-10": () => <Dias10 />,
  "cta-11": () => <Cta11 lang="pt" />,
  "cartao-pt": () => { const tx = T("pt"); return <CartaoFinal palavra={tx.palavraFinal} arroba={tx.arroba} avisoIA={tx.avisoIA} />; },
  "cartao-en": () => { const tx = T("en"); return <CartaoFinal palavra={tx.palavraFinal} arroba={tx.arroba} avisoIA={tx.avisoIA} />; },
  "aviso-en": () => <AbsoluteFill style={{ background: "#0b4a50" }}><Aviso texto={T("en").aviso} /></AbsoluteFill>,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS.prancha;
  return <AbsoluteFill><Q /></AbsoluteFill>;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
