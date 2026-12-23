// Ep. 20: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Consultório (maca em MACA20), sala de cirurgia (mesa MESA20, sem instrumento), sala de casa (sofá SOFA). Lente = AroJanela do Ep. 12.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Labios } from "../amigdalas19/Garganta";
import { Sorvete } from "../amigdalas19/Adesivos19";
import { Cast3D } from "../../brand/Cast3D";
import { AroJanela } from "../hernia12/Adesivos12";
import { LupaDePe } from "../joelho11/Cenas11";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { Casinha, CartaoAlerta, Copo, EstrelasSono, Gelatina, Interrogacao, PaginaSete, Picole, Salgadinho, UltimaPagina } from "./Adesivos20";
import { Caderno3D, Consultorio20, doPipoMaca, doPipoSofa, LupaSofa, MaoLanterna, MESINHA20, PipoMaca, PipoMesa, PipoSofa, Sala20, SalaCirurgia, ZecaBatente } from "./Cenas20";
import { BocaSaida, type EstadoBoca } from "./Garganta20";
import { T, type Lang } from "./text";

const pt = T("pt");
const Lente: React.FC<{ cam?: Cam; cx?: number; cy?: number; r?: number; children: React.ReactNode }> = ({ cam = { position: [0, 0.02, 1.9], target: [0, -0.04, 0], fov: 44 }, cx = 540, cy = 860, r = 380, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}><Palco cam={cam}>{children}</Palco></AbsoluteFill>
    <AroJanela cx={cx} cy={cy} r={r} />
  </>
);
const Boca: React.FC<EstadoBoca & { cam?: Cam; fundo?: boolean; children?: React.ReactNode }> = ({ cam, fundo = true, children, ...e }) => (
  <AbsoluteFill style={{ background: fundo ? "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" : undefined }}>
    <Lente cam={cam}><BocaSaida {...e} /><Labios /></Lente>
    {children}
  </AbsoluteFill>
);

/** Rosto do Pipo sentado no sofá (mundo). */
const ROSTO_SOFA = doPipoSofa([0, 0.99, 0.05]);
const ROSTO_MACA = doPipoMaca([0, 0.99, 0.05]);
/** Caderno aberto no colo do Pipo (em cima do cobertor). */
const CADERNO_COLO = doPipoSofa([0, 0.6, 0.2]);
const MAOS_CADERNO = { "hand.R": { target: [-0.12, 0.62, 0.22] as V3, pole: [-0.4, 0.55, -0.1] as V3 }, "hand.L": { target: [0.12, 0.62, 0.22] as V3, pole: [0.4, 0.55, -0.1] as V3 } };

const Casa: React.FC<{ cam: Cam; children?: React.ReactNode; mesinha?: boolean }> = ({ cam, children, mesinha }) => <Palco cam={cam}><Sala20 mesinha={mesinha} />{children}</Palco>;
const CAM_SOFA: Cam = { position: [0, 1.05, 2.9], target: [0, 0.7, 0], fov: 40 };

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Casa cam={{ position: [ROSTO_SOFA[0] + 0.05, 1.75, 1.3], target: [ROSTO_SOFA[0], 0.95, -0.2], fov: 42 }}>
      <PipoSofa morphs={{ wide: 1, browSad: 0.5, browUp: 0.6, oh: 0.4 }} ik={MAOS_CADERNO} />
      <Caderno3D position={CADERNO_COLO} rotation={[0.35, 0, 0]} escala={0.9} />
    </Casa>
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

const lado = (ang: number, el: number, d: number, alvo: V3): Cam => ({ position: [alvo[0] + Math.sin(ang) * d, alvo[1] + el, alvo[2] + Math.cos(ang) * d], target: alvo, fov: 38 });
const PEITO_MESA: V3 = [0, 0.95, -0.2];

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "caderno-2": () => (
    <AbsoluteFill style={{ background: "#e8c48f" }}>
      <PaginaSete titulo={pt.pipo} marca7={pt.regua7} rotulo={pt.tracinhos} tracinhos={7} regua={1} />
      <Chamada texto={pt.considerar} top={190} />
    </AbsoluteFill>
  ),
  "porta-3": () => (
    <AbsoluteFill>
      <Palco cam={{ position: [-0.4, 1.1, 2.6], target: [-0.55, 1.0, -0.6], fov: 40 }}>
        <Consultorio20 />
        <LupaDePe pos={[-0.35, 0, -0.2]} rotY={Math.PI + 0.25} />
        {/* Pipo de pé, de costas (3/4) para a câmera, olhando a porta, ao lado da Lupa */}
        <Cast3D id="pipo_v3" scale={1} position={[-0.78, 0, -0.1]} rotY={Math.PI - 0.2} hide={["balloon", "ov_", "bib"]} />
      </Palco>
      <Etapa texto={pt.etapa1} />
    </AbsoluteFill>
  ),
  "consulta-5": () => (
    <AbsoluteFill>
      <Palco cam={{ position: [ROSTO_MACA[0] + 0.2, ROSTO_MACA[1] + 0.02, ROSTO_MACA[2] + 0.95], target: [ROSTO_MACA[0] + 0.02, ROSTO_MACA[1] - 0.1, ROSTO_MACA[2]], fov: 38 }}>
        <Consultorio20 />
        <PipoMaca morphs={{ open: 1, browUp: 0.5 }} />
        <MaoLanterna position={[ROSTO_MACA[0] + 0.16, ROSTO_MACA[1] - 0.17, ROSTO_MACA[2] + 0.36]} rotation={[0.35, Math.PI + 0.45, 0]} />
      </Palco>
      <Chamada texto={pt.consulta} top={190} />
    </AbsoluteFill>
  ),
  "medo-6": () => (
    <AbsoluteFill>
      <Palco cam={{ position: [ROSTO_MACA[0], ROSTO_MACA[1] + 0.55, ROSTO_MACA[2] + 1.15], target: [ROSTO_MACA[0], ROSTO_MACA[1] - 0.25, ROSTO_MACA[2]], fov: 40 }}>
        <Consultorio20 />
        <PipoMaca morphs={{ browSad: 0.8, frown: 0.4, lookDown: 0.4 }} />
      </Palco>
    </AbsoluteFill>
  ),
  "maca-lado": () => (
    <AbsoluteFill><Palco cam={{ position: [1.5, 0.9, 0.6], target: [0.1, 0.6, -0.1], fov: 40 }}><Consultorio20 /><PipoMaca /></Palco></AbsoluteFill>
  ),
  "anestesia-7a": () => <AbsoluteFill><Palco cam={lado(0.5, 1.3, 1.0, PEITO_MESA)} forca={0.95}><SalaCirurgia /><PipoMesa morphs={{ blink: 0.5, smile: 0.3 }} /></Palco><Chamada texto={pt.anestesia} top={190} /><Etapa texto={pt.etapa2} /></AbsoluteFill>,
  "anestesia-7b": () => <AbsoluteFill><Palco cam={lado(0.35, 0.9, 0.75, [0, 0.95, -0.35])} forca={0.95}><SalaCirurgia /><PipoMesa morphs={{ blink: 0.8, smile: 0.3 }} /></Palco></AbsoluteFill>,
  "anestesia-7c": () => <AbsoluteFill><Palco cam={lado(0.2, 0.55, 0.45, [0, 0.93, -0.45])} forca={0.95}><SalaCirurgia /><PipoMesa morphs={{ blink: 1, smile: 0.3 }} /></Palco><EstrelasSono t={30} x={100} y={420} /></AbsoluteFill>,
  "anestesia-8": () => <AbsoluteFill><Palco cam={{ position: [0, 1.75, -0.5], target: [0, 0.9, -0.52], fov: 30 }} forca={0.8}><SalaCirurgia luz={0.6} /><PipoMesa /></Palco></AbsoluteFill>,
  "mesa-lado": () => <AbsoluteFill><Palco cam={{ position: [1.5, 1.05, -0.15], target: [0, 0.88, -0.15], fov: 40 }}><SalaCirurgia /><PipoMesa /></Palco></AbsoluteFill>,
  "mesa-braco": () => <AbsoluteFill><Palco cam={{ position: [0.55, 1.15, 0.2], target: [0, 0.9, -0.15], fov: 34 }}><SalaCirurgia /><PipoMesa /></Palco></AbsoluteFill>,
  "como-9": () => <Boca acende={1}><Chamada texto={pt.como} top={190} /></Boca>,
  "saida-00": () => <Boca saiE={0} saiD={0} />,
  "saida-20": () => <Boca saiE={0.2} saiD={0} />,
  "saida-40": () => <Boca saiE={0.45} saiD={0} loja={0.4} />,
  "saida-60": () => <Boca saiE={0.75} saiD={0.2} loja={0.7} />,
  "saida-80": () => <Boca saiE={1} saiD={0.6} loja={0.9} />,
  "saida-100": () => <Boca saiE={1} saiD={1} loja={1} pulso={1} />,
  "saida-cima-40": () => <Boca saiE={0.45} saiD={0} loja={0.4} cam={{ position: [0.0, 1.2, 1.3], target: [0, 0.0, 0.25], fov: 40 }} />,
  "saida-cima-70": () => <Boca saiE={0.75} saiD={0.2} loja={0.7} cam={{ position: [0.0, 1.2, 1.3], target: [0, 0.0, 0.25], fov: 40 }} />,
  "como-11": () => <AbsoluteFill><Palco cam={{ position: [0.6, 1.2, -0.05], target: [0, 0.92, -0.5], fov: 40 }}><SalaCirurgia /><PipoMesa /></Palco></AbsoluteFill>,
  "sofa-12": () => (
    <AbsoluteFill>
      <Casa cam={CAM_SOFA}>
        <PipoSofa morphs={{ smile: 0.4, blink: 0.3 }} />
        <LupaSofa morphs={{ smile: 0.8 }} />
      </Casa>
      <Etapa texto={pt.etapa3} />
    </AbsoluteFill>
  ),
  "sofa-lado": () => <AbsoluteFill><Casa cam={{ position: [2.3, 0.85, 0.4], target: [0, 0.6, -0.3], fov: 40 }} mesinha={false}><PipoSofa /><LupaSofa /></Casa></AbsoluteFill>,
  "sofa-cima": () => <AbsoluteFill><Casa cam={{ position: [0.1, 2.3, 0.9], target: [0, 0.5, -0.3], fov: 40 }} mesinha={false}><PipoSofa /><LupaSofa /></Casa></AbsoluteFill>,
  "recuperacao-13": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [ROSTO_SOFA[0], ROSTO_SOFA[1], ROSTO_SOFA[2] + 1.2], target: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.2, ROSTO_SOFA[2]], fov: 40 }}>
        <PipoSofa morphs={{ smile: 0.5 }} />
      </Casa>
      <Copo t={30} x={830} y={1020} nivel={0.7} />
      <Casinha t={30} x={60} y={1030} />
      <Chamada texto={pt.recuperacao} top={190} />
    </AbsoluteFill>
  ),
  "premio-14": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.08, ROSTO_SOFA[2] + 0.75], target: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.02, ROSTO_SOFA[2]], fov: 38 }}>
        <PipoSofa morphs={{ smile: 1, wide: 0.6, browUp: 0.6 }} />
      </Casa>
      <Sorvete t={30} x={860} y={1080} />
    </AbsoluteFill>
  ),
  "gelado-16": () => (
    <AbsoluteFill style={{ background: "#e8c48f" }}>
      <Picole t={30} x={160} y={520} />
      <Sorvete t={30} x={560} y={640} />
      <Gelatina t={30} x={760} y={560} />
      <Salgadinho t={30} x={420} y={950} placa={pt.depois} />
      <Chamada texto={pt.gelado} top={190} />
    </AbsoluteFill>
  ),
  "zeca-17": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [-0.3, 0.75, 1.4], target: [-1.3, 1.35, -0.2], fov: 42 }}>
        <ZecaBatente morphs={{ smile: 1, browUp: 0.6 }} />
      </Casa>
      <Interrogacao t={30} x={800} y={380} />
    </AbsoluteFill>
  ),
  "alerta-18": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [0.6, 1.5, 2.2], target: [0.6, 1.3, 0.4], fov: 40 }}><LupaDePe pos={[0.6, 0, 0.45]} rotY={-0.15} morphs={{ browUp: 0.4 }} /></Casa>
      <Etapa texto={pt.etapa4} />
    </AbsoluteFill>
  ),
  "alerta-19": () => <AbsoluteFill><CartaoAlerta texto={pt.alerta} hospital={pt.hospital} seta={1} /></AbsoluteFill>,
  "fim-20": () => <AbsoluteFill style={{ background: "#e8c48f" }}><UltimaPagina texto={pt.ultima} /></AbsoluteFill>,
  "fim-20-fecha": () => <AbsoluteFill style={{ background: "#e8c48f" }}><UltimaPagina texto={pt.ultima} fecha={0.6} /></AbsoluteFill>,
  "mesinha-caderno": () => <AbsoluteFill><Casa cam={{ position: [MESINHA20.x, 1.3, MESINHA20.z + 0.5], target: [MESINHA20.x, 0.36, MESINHA20.z], fov: 40 }}><Caderno3D position={[MESINHA20.x, 0.37, MESINHA20.z]} /></Casa></AbsoluteFill>,
  "cta-21": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [-0.85, 1.5, 2.1], target: [-0.85, 1.35, 0.2], fov: 40 }}>
        <ZecaBatente pos={[-0.85, 0, 0.25]} rotY={0.1} morphs={{ smile: 1 }} ik={{ "hand.R": { target: [-0.33, 1.15, 0.3], pole: [-0.6, 1.0, -0.2] } }} />
        <PipoSofa />
      </Casa>
      <Picole t={30} x={180} y={620} w={130} />
      <CaixaComentario t={30} x={160} y={1060} w={760} digitado={1} texto={pt.digitado} />
    </AbsoluteFill>
  ),
  "fecho-22": () => (
    <AbsoluteFill>
      <Casa cam={{ position: [-0.35, 1.35, 4.4], target: [-0.35, 0.9, 0], fov: 42 }}>
        <PipoSofa morphs={{ smile: 1 }} />
        <LupaDePe pos={[-0.35, 0, 0.6]} rotY={0.1} morphs={{ smile: 1 }} />
        <ZecaBatente pos={[-1.05, 0, 0.2]} rotY={0.5} morphs={{ smile: 1 }} />
      </Casa>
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
