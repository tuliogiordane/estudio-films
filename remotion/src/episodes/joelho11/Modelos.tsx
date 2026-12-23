// Ep. 11: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
import React from "react";
import { AbsoluteFill } from "remotion";
import { AroJanela } from "../hernia12/Adesivos12";
import { Popup } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { BrilhoRobo, CartaoVisto, Comprimido, Confete, Faixa, IconeLimite, PlacaRegua } from "./Adesivos11";
import {
  Consultorio, Corredor, daNenaMaca, LupaDePe, MAO_NO_JOELHO, NenaAndador, NenaDePe, NenaNaMaca, PASSINHO, PASSO, PistaRegua, REGUA, Salao, XALE,
} from "./Cenas11";
import { JoelhoDesmontado, useJoelhoNaPerna, type EstadoJoelho } from "./Joelho";
import { T, type Lang } from "./text";

const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
const JOELHO_W = daNenaMaca([-0.108, 0.66, 0.3]); // joelho direito da Nena sentada, no mundo
const CAM = {
  capa: { position: [0.35, 0.95, 1.75], target: [0.02, 1.1, 0], fov: 42 } as Cam,
  maca: { position: [0.15, 1.05, 1.35], target: [0.05, 0.92, 0], fov: 40 } as Cam,
  perfil: { position: [JOELHO_W[0] - 0.85, JOELHO_W[1] + 0.02, JOELHO_W[2] + 0.02], target: JOELHO_W, fov: 30 } as Cam,
  salao: { position: [0.05, 0.4, 1.75], target: [0.05, 0.85, 0], fov: 50 } as Cam,
  ossos: { position: [0, 0, 3.3], target: [0, 0, 0], fov: 40 } as Cam,
  pontas: { position: [0, 0, 1.7], target: [0, 0, 0], fov: 38 } as Cam,
};

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.capa}><Consultorio /><NenaNaMaca morphs={{ browSad: 0.8, browUp: 0.4, frown: 0.3, lookRight: 0.2 }} ik={MAO_NO_JOELHO} pose={{ head: [8, 0, 0] }} /></Palco>
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

/** Plano 4: a lente parada na frente do joelho direito, de perfil; dentro, a perna translúcida com os ossos e a cartilagem gasta. */
const Cartilagem: React.FC<{ lang: Lang; joelhoR: number }> = ({ lang, joelhoR }) => {
  const { prende, Ossos } = useJoelhoNaPerna();
  return (
    <AbsoluteFill>
      <Palco cam={CAM.perfil}><Consultorio /><NenaNaMaca joelhoR={joelhoR} morphs={{ browSad: 0.4 }} /></Palco>
      <AbsoluteFill style={{ clipPath: "circle(330px at 540px 960px)" }}>
        <Palco cam={CAM.perfil} forca={1.1}>
          <Consultorio />
          <NenaNaMaca joelhoR={joelhoR} bodyOpacity={0.12} onPosed={prende} />
          <Ossos gasta={1} />
        </Palco>
      </AbsoluteFill>
      <AroJanela cx={540} cy={960} r={330} />
      <Chamada texto={T(lang).cartilagem} />
      <Etapa texto={T(lang).etapa1} />
    </AbsoluteFill>
  );
};

const Ossos: React.FC<{ e: EstadoJoelho; cam?: Cam; chave?: "surpresa" | "pecas"; lang?: Lang; etapa?: boolean }> = ({ e, cam = CAM.ossos, chave, lang = "pt", etapa }) => (
  <AbsoluteFill>
    <Palco cam={cam}><JoelhoDesmontado e={e} escala={6} /></Palco>
    {chave && <Chamada texto={T(lang)[chave]} />}
    {etapa && <Etapa texto={T(lang).etapa2} />}
  </AbsoluteFill>
);

const Andador10: React.FC<{ cam: Cam; fase?: "a" | "b" | "c"; lang?: Lang; chamada?: boolean }> = ({ cam, fase = "a", lang = "pt", chamada }) => (
  <AbsoluteFill>
    <Palco cam={cam}>
      <Corredor />
      <NenaAndador fase={fase} morphs={{ smile: 0.5, browUp: 0.3 }} />
      <LupaDePe pos={[0.55, 0, -0.55]} rotY={-0.2} morphs={{ smile: 0.6 }} />
    </Palco>
    {chamada && <><Chamada texto={T(lang).andador} /><Etapa texto={T(lang).etapa3} /></>}
  </AbsoluteFill>
);

const Regua: React.FC<{ lang: Lang; x: number; cam: Cam; acende?: number; meses?: number; chamada?: "tempo" | "tempoTotal" }> = ({ lang, x, cam, acende = 0, meses = 0, chamada }) => (
  <AbsoluteFill>
    <Palco cam={cam}>
      <PistaRegua acende={acende} meses={meses} />
      <group position={[REGUA.x1 + 1.2, 0, 0]}><Salao luzes /></group>
      <NenaAndador pos={[x, 0, 0]} rotY={Math.PI / 2} fase="b" morphs={{ smile: 0.7 }} />
    </Palco>
    {chamada && <Chamada texto={T(lang)[chamada]} />}
  </AbsoluteFill>
);

const Mas13: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.05, 1.3, 2.6], target: [0.05, 1.3, 0], fov: 46 }}>
      <Salao />
      <NenaDePe pos={[-0.3, 0, 0]} rotY={0.3} morphs={{ browUp: 0.3, oh: 0.2 }} />
      <LupaDePe pos={[0.38, 0, 0]} rotY={-0.35} morphs={{ smile: 0.35, browSad: 0.2 }} />
    </Palco>
    <IconeLimite t={30} x={340} y={450} tipo="salto" />
    <IconeLimite t={30} x={740} y={450} tipo="corrida" />
    <Chamada texto={T(lang).mas} />
  </AbsoluteFill>
);

const Decisao14: React.FC<{ cam?: Cam; xale?: boolean }> = ({ cam = { position: [0.2, 0.3, 2.0], target: [0, 1.0, 0], fov: 46 }, xale = true }) => (
  <AbsoluteFill>
    <Palco cam={cam}><Salao /><NenaDePe morphs={{ smile: 1, browUp: 0.4 }} pose={xale ? undefined : PASSINHO} ik={xale ? XALE : undefined} /></Palco>
  </AbsoluteFill>
);

const Piada15: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.05, 1.3, 2.0], target: [0.0, 1.1, 0], fov: 40 }}><Salao /><NenaDePe morphs={{ browUp: 0.6, smile: 0.3, lookRight: 0.6 }} pose={{ head: [0, -28, 0], neck: [0, -8, 0] }} /></Palco>
    <Popup id="zeca_v3" f={30} alvoY={2.68} dist={1.75} hide={SEM_SKATE} morphs={{ smile: 0.8, browUp: 0.6 }} topo={420} />
  </AbsoluteFill>
);

const Resposta16: React.FC<{ fase?: "a" | "b" | "c"; rot?: number }> = ({ fase = "b", rot = 0.6 }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.9, 2.3, 1.9], target: [0, 0.55, 0], fov: 42 }}><Salao /><NenaAndador rotY={rot} fase={fase} morphs={{ smile: 1, cheeks: 0.8, squint: 0.4 }} /></Palco>
    <Confete t={40} />
  </AbsoluteFill>
);

const Cta17: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0, 1.4, 3.6], target: [0, 1.0, 0], fov: 46 }}><Salao /></Palco>
    <CaixaComentario t={30} x={160} y={330} w={760} digitado={1} texto={T(lang).digitado} />
    <Popup id="zeca_v3" f={30} alvoY={2.68} dist={1.75} hide={SEM_SKATE} morphs={{ smile: 1, browUp: 0.4 }} topo={760} />
  </AbsoluteFill>
);

const Fecho18: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.15, 1.35, 3.0], target: [0.05, 1.0, -0.4], fov: 46 }}>
      <Salao />
      <LupaDePe pos={[0.3, 0, 0.3]} rotY={-0.15} morphs={{ smile: 1 }} lente={[0.62, 1.55, 0.45]} polo={[-0.5, 0.6, -0.4]} />
      <NenaAndador pos={[-0.55, 0, -1.0]} rotY={0.35} fase="a" morphs={{ smile: 1 }} />
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "lista-2": () => (
    <AbsoluteFill>
      <Palco cam={CAM.salao}><Salao /><NenaDePe pos={[-0.28, 0, 0]} rotY={0.3} morphs={{ smile: 0.8, browUp: 0.5 }} /><LupaDePe pos={[0.36, 0, 0.05]} rotY={-0.35} morphs={{ smile: 0.8 }} /></Palco>
      <CartaoVisto t={30} x={540} y={420} texto={T("pt").cartaoDanca} />
    </AbsoluteFill>
  ),
  "antes-3": () => (
    <AbsoluteFill>
      <Palco cam={CAM.maca}><Consultorio /><NenaNaMaca morphs={{ browSad: 0.9, frown: 0.4, blink: 0.3 }} ik={MAO_NO_JOELHO} /></Palco>
      <Comprimido t={30} x={260} y={560} murcha={0.6} /><Faixa t={30} x={820} y={600} />
    </AbsoluteFill>
  ),
  "antes-3-pernas": () => <AbsoluteFill><Palco cam={{ position: [0.65, 0.6, 1.0], target: [0.05, 0.5, 0.05], fov: 40 }}><Consultorio /><NenaNaMaca ik={MAO_NO_JOELHO} /></Palco></AbsoluteFill>,
  "cartilagem-4-90": () => <Cartilagem lang="pt" joelhoR={88} />,
  "cartilagem-4-45": () => <Cartilagem lang="pt" joelhoR={45} />,
  "cartilagem-4-0": () => <Cartilagem lang="pt" joelhoR={2} />,
  "cartilagem-4-en": () => <Cartilagem lang="en" joelhoR={88} />,
  "surpresa-5": () => <Ossos e={{ gasta: 1, separa: 1 }} />,
  "surpresa-6": () => <Ossos e={{ gasta: 1, separa: 1, solta: 0.5 }} cam={CAM.pontas} chave="surpresa" etapa />,
  "pecas-7": () => <Ossos e={{ gasta: 1, separa: 1, solta: 1, capas: 0.6 }} cam={CAM.pontas} />,
  "pecas-8-plastico": () => <Ossos e={{ gasta: 1, separa: 1, solta: 1, capas: 1, plastico: 0.5 }} cam={CAM.pontas} chave="pecas" />,
  "pecas-8-clique": () => <Ossos e={{ gasta: 1, separa: 1, solta: 1, capas: 1, plastico: 1, fecha: 1, pulso: 0.5 }} cam={CAM.pontas} />,
  "pecas-8-fechado": () => <Ossos e={{ gasta: 1, separa: 1, solta: 1, capas: 1, plastico: 1, fecha: 1 }} cam={CAM.ossos} />,
  "pecas-8-lado": () => <Ossos e={{ gasta: 1, separa: 1, solta: 1, capas: 1, plastico: 1, fecha: 1 }} cam={{ position: [-1.7, 0.1, 0.2], target: [0, 0, 0], fov: 38 }} />,
  "bionica-9": () => (
    <AbsoluteFill>
      <Palco cam={{ position: [0.1, 1.15, 0.8], target: [0.05, 1.08, 0], fov: 36 }}><Consultorio /><NenaNaMaca morphs={{ smile: 1, cheeks: 1, squint: 0.6, open: 0.4 }} /></Palco>
      <BrilhoRobo t={30} x={830} y={1120} />
    </AbsoluteFill>
  ),
  "andador-10-pes": () => <Andador10 cam={{ position: [0.5, 0.18, 1.5], target: [0, 0.22, 0.2], fov: 42 }} />,
  "andador-10-rosto": () => <Andador10 cam={{ position: [0.35, 1.2, 2.2], target: [0.05, 0.9, 0], fov: 44 }} chamada />,
  "passo-a": () => <Andador10 cam={{ position: [1.5, 0.7, 1.2], target: [0, 0.5, 0.1], fov: 44 }} fase="a" />,
  "passo-b": () => <Andador10 cam={{ position: [1.5, 0.7, 1.2], target: [0, 0.5, 0.1], fov: 44 }} fase="b" />,
  "passo-c": () => <Andador10 cam={{ position: [1.5, 0.7, 1.2], target: [0, 0.5, 0.1], fov: 44 }} fase="c" />,
  "tempo-11": () => (
    <AbsoluteFill>
      <Regua lang="pt" x={1.1} acende={1} cam={{ position: [1.1, 0.5, 2.4], target: [1.1, 0.55, 0], fov: 46 }} chamada="tempo" />
      <PlacaRegua x={540} y={1180} texto={T("pt").reguaSemanas} acesa />
    </AbsoluteFill>
  ),
  "tempo-12": () => (
    <AbsoluteFill>
      <Regua lang="pt" x={3.6} acende={1} meses={1} cam={{ position: [2.2, 1.7, 5.4], target: [3.6, 0.4, 0], fov: 46 }} chamada="tempoTotal" />
    </AbsoluteFill>
  ),
  "mas-13": () => <Mas13 lang="pt" />,
  "mas-13-en": () => <Mas13 lang="en" />,
  "decisao-14": () => <Decisao14 />,
  "decisao-14-xale-zoom": () => <Decisao14 cam={{ position: [0.35, 1.05, 0.7], target: [-0.02, 0.98, 0], fov: 34 }} />,
  "decisao-14-xale-34": () => <Decisao14 cam={{ position: [-0.7, 1.05, 0.6], target: [-0.02, 0.98, 0], fov: 34 }} />,
  "decisao-14-passinho": () => <Decisao14 xale={false} />,
  "piada-15": () => <Piada15 />,
  "resposta-16": () => <Resposta16 />,
  "resposta-16-b": () => <Resposta16 fase="c" rot={1.4} />,
  "cta-17": () => <Cta17 lang="pt" />,
  "fecho-18": () => <Fecho18 lang="pt" />,
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
void ([] as V3[]); void PASSO;
