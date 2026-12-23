// Ep. 18: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros: mesa no centro (Consultorio.tsx); o modelo do estômago deitado no meio do tampo, cabeça para −z (longe da câmera).
import React from "react";
import { AbsoluteFill } from "remotion";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { CartoesTecnica, Pedido, PortaHospedes } from "./Adesivos18";
import { Consultorio, LupaSentada, MESA_Y, maoNoTampo, NicoSentado } from "./Consultorio";
import { EstomagoNaMesa, type EstadoEstomago } from "./Estomago";
import { T, type Lang } from "./text";

const MODELO: V3 = [0, MESA_Y, 0];
const CAM = {
  dois: { position: [0.25, 1.55, 3.0], target: [0.08, 0.9, 0], fov: 45 } as Cam,
  ots: { position: [-1.25, 1.3, 0.55], target: [0.6, 1.05, -0.1], fov: 36 } as Cam,
  nico: { position: [0.75, 1.35, 1.65], target: [-0.32, 0.95, 0], fov: 40 } as Cam,
  ctaNico: { position: [0.2, 0.92, 1.2], target: [-0.62, 1.12, 0], fov: 42 } as Cam,
};
/** Zenital sobre o modelo: o alto da tela é a cabeça do modelo (−z). `alto` = distância; `dz` desloca o alvo. */
const zenital = (alto = 1.25, fov = 30, dz = 0, dx = 0): Cam => ({ position: [dx, MESA_Y + alto, dz + 0.0001], target: [dx, MESA_Y, dz], fov, up: [0, 0, -1] });
/** Plongée 45° vindo de +z (do lado da câmera). */
const plongee = (alvo: V3, dist = 0.7, fov = 32): Cam => ({ position: [alvo[0], alvo[1] + dist * 0.71, alvo[2] + dist * 0.71], target: alvo, fov });

const Sala: React.FC<{ e?: EstadoEstomago; nico?: React.ReactNode; lupa?: React.ReactNode }> = ({ e = {}, nico, lupa }) => (
  <>
    <Consultorio />
    <EstomagoNaMesa e={e} pos={MODELO} />
    {nico ?? <NicoSentado morphs={{ smile: 0.2 }} />}
    {lupa ?? <LupaSentada morphs={{ smile: 0.5 }} />}
  </>
);

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.dois}>
      <Sala nico={<NicoSentado morphs={{ wide: 1, browUp: 0.8, oh: 0.4 }} inclina={6} />} lupa={<LupaSentada morphs={{ smile: 0.35 }} />} />
    </Palco>
    <Pedido t={30} x={300} y={1080} w={210} titulo={T(lang).pedido} lista={T(lang).lista} />
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

/** Plano 2: OTS por cima do ombro do Nico; a Lupa aproxima a lupa do modelo; cartões MANGA e BYPASS. */
const Depende: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.ots}>
      <Sala lupa={<LupaSentada lente={[0.0, MESA_Y + 0.2, 0.5]} normal={[0, 0.5, 1]} morphs={{ smile: 0.8 }} inclina={10} />} />
    </Palco>
    <CartoesTecnica t={30} y={430} manga={T(lang).rotManga} bypass={T(lang).rotBypass} />
    <Etapa texto={T(lang).etapa1} />
  </AbsoluteFill>
);

const Zenital: React.FC<{ lang: Lang; e: EstadoEstomago; chave?: "manga" | "bypass" | "resto" | "manga-caminho"; etapa?: "etapa2" | "etapa3"; cam?: Cam }> = ({ lang, e, chave, etapa, cam = zenital() }) => (
  <AbsoluteFill>
    <Palco cam={cam}><Consultorio /><EstomagoNaMesa e={e} pos={MODELO} /></Palco>
    {etapa && <Etapa texto={T(lang)[etapa]} />}
    {chave && <Chamada texto={T(lang)[chave]} />}
  </AbsoluteFill>
);

/** Plano 6: Nico inclinado (coluna), antebraços na mesa; o modelo inteiro em primeiro plano. */
const EAOutra: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={CAM.nico}><Sala nico={<NicoSentado inclina={18} morphs={{ browUp: 0.7, smile: 0.2 }} ik={{ "hand.L": maoNoTampo("L", 0.4), "hand.R": maoNoTampo("R", 0.4) }} />} /></Palco>
  </AbsoluteFill>
);

/** Plano 9: Nico aponta a parte apagada (braço apoiado, cotovelo dobrado). */
const RestoPergunta: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={CAM.nico}>
      <Sala e={{ bypass: 1, liga: 1, apaga: 1 }} nico={<NicoSentado inclina={14} morphs={{ browUp: 1, oh: 0.5 }}
        ik={{ "hand.L": maoNoTampo("L", 0.36), "hand.R": { target: [-0.06, MESA_Y + 0.14, 0.52], pole: [-0.5, MESA_Y - 0.1, 0.05] } }} />} />
    </Palco>
  </AbsoluteFill>
);

/** Plano 10: plongée 45° sobre o resto; a lupa (mão e cabo entram pela borda) para em cima dele. */
const Resto: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.05, MESA_Y + 0.75, 0.42], target: [0.02, MESA_Y, -0.06], fov: 40 }}>
      <Sala e={{ bypass: 1, liga: 1, apaga: 1, comida: 0.55 }} lupa={<LupaSentada lente={[-0.12, MESA_Y + 0.13, 0.56]} normal={[0, 1, 0.15]} inclina={16} />} />
    </Palco>
    <Chamada texto={T(lang).resto} />
  </AbsoluteFill>
);

const Piada: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.nico}><Sala nico={<NicoSentado inclina={-8} morphs={{ smile: 1, cheeks: 0.8, squint: 0.6 }} ik={{ "hand.L": maoNoTampo("L", 0.34), "hand.R": maoNoTampo("R", 0.34) }} />} /></Palco>
    <PortaHospedes t={30} x={790} y={700} placa={T(lang).plaquinha} />
  </AbsoluteFill>
);

/** Plano 12: two-shot; a Lupa aponta com a mão aberta para o pedido. */
const Mas: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.dois}>
      <Sala nico={<NicoSentado morphs={{ smile: 0.6 }} />} lupa={<LupaSentada morphs={{ smile: 0.9 }} ik={{ "hand.R": { target: [-0.12, MESA_Y + 0.06, 0.5], pole: [-0.5, MESA_Y - 0.15, -0.1] } }} />} />
    </Palco>
    <Pedido t={30} x={330} y={1080} w={200} titulo={T(lang).pedido} lista={T(lang).lista} />
  </AbsoluteFill>
);

/** Plano 13: zenital sobre o pedido com as duas mãos em volta; cartões de volta, sem destaque. */
const Maos: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={zenital(0.9, 44, 0.05, -0.05)}>
      <Sala nico={<NicoSentado ik={{ "hand.L": maoNoTampo("L", 0.36), "hand.R": maoNoTampo("R", 0.42, 0.05) }} />} lupa={<LupaSentada ik={{ "hand.R": maoNoTampo("R", 0.42, 0.05) }} />} />
    </Palco>
    <Pedido t={30} x={540} y={900} w={260} rot={0} titulo={T(lang).pedido} lista={T(lang).lista} />
    <CartoesTecnica t={30} y={430} manga={T(lang).rotManga} bypass={T(lang).rotBypass} />
    <Chamada texto={T(lang).mas} top={190} />
  </AbsoluteFill>
);

/** Plano 15: Nico aponta para cima (caixa de comentário no alto); contra-plongée leve. */
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.ctaNico}>
      <Sala nico={<NicoSentado morphs={{ smile: 1, browUp: 0.4 }} ik={{ "hand.L": maoNoTampo("L", 0.38), "hand.R": { target: [-0.24, 1.62, 0.22], pole: [-0.6, 1.0, -0.2] } }} />} />
    </Palco>
    <CaixaComentario t={30} x={160} y={330} w={760} digitado={1} texto={T(lang).digitado} />
  </AbsoluteFill>
);

const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.45, 1.3, 2.4], target: [0.15, 1.0, 0], fov: 42 }}>
      <Sala nico={<NicoSentado morphs={{ smile: 0.8 }} />} lupa={<LupaSentada lente={[0.12, 1.25, 0.32]} normal={[0, 0, 1]} morphs={{ smile: 1 }} />} />
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "depende-2": () => <Depende lang="pt" />,
  "inteiro-3": () => <Zenital lang="pt" e={{ manga: 1, linha: 1 }} etapa="etapa2" />,
  "manga-4": () => <Zenital lang="pt" e={{ manga: 1, separa: 1, sai: 0.35, pulso: 0.8 }} chave="manga" etapa="etapa2" />,
  "caminho-5": () => <Zenital lang="pt" e={{ manga: 1, separa: 1, sai: 1, comida: 0.5 }} chave="manga-caminho" cam={plongee([0, MESA_Y, 0.05], 0.75, 36)} />,
  "eaoutra-6": () => <EAOutra />,
  "bypass-7": () => <Zenital lang="pt" e={{ bypass: 1, liga: 0 }} chave="bypass" etapa="etapa3" cam={zenital(0.55, 30, -0.05)} />,
  "liga-8": () => <Zenital lang="pt" e={{ bypass: 1, liga: 1, apaga: 0.6, comida: 0.6 }} etapa="etapa3" />,
  "restopergunta-9": () => <RestoPergunta />,
  "resto-10": () => <Resto lang="pt" />,
  "piada-11": () => <Piada lang="pt" />,
  "piada-11-en": () => <Piada lang="en" />,
  "mas-12": () => <Mas lang="pt" />,
  "maos-13": () => <Maos lang="pt" />,
  "cta-15": () => <Cta lang="pt" />,
  "fecho-16": () => <Fecho lang="pt" />,
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
