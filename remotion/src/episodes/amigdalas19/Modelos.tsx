// Ep. 19: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros: cama ao longo de z (cabeceira em −z), Pipo de frente para +z, Lupa na beirada (+x), porta e Zeca em −x.
import React from "react";
import { AbsoluteFill } from "remotion";
import { AroJanela } from "../hernia12/Adesivos12";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { Motorzinho, PaginaCaderno, Sorvete, Trator } from "./Adesivos19";
import { BocaAberta, Labios, PerfilGarganta } from "./Garganta";
import { COLCHAO, doPipoSentado, LupaNaCama, PipoDeitado, PipoSentado, Quarto, Roupas, ZecaPorta } from "./Quarto19";
import { T, type Lang } from "./text";

/** Altura dos olhos do Pipo sentado na cama (cabeça ~1,0 no bind). */
const OLHO_PIPO = doPipoSentado([0, 1.0, 0])[1];
const CAM = {
  capa: { position: [0.38, OLHO_PIPO + 0.05, 1.75], target: [0.3, 0.86, -0.3], fov: 44 } as Cam,
  pp: { position: [0.1, OLHO_PIPO, 0.8], target: [0.0, OLHO_PIPO - 0.1, -0.45], fov: 36 } as Cam,
  porta: { position: [0.25, 0.8, 1.3], target: [-0.95, 1.25, 0.3], fov: 46 } as Cam,
  sono: { position: [-0.2, COLCHAO + 1.0, 1.15], target: [0.12, COLCHAO + 0.12, -0.35], fov: 44 } as Cam,
};
const Cama: React.FC<{ noite?: number; deitado?: boolean; semPorta?: boolean; children?: React.ReactNode }> = ({ noite = 0, deitado, semPorta, children }) => (
  <>
    <Quarto noite={noite} porta={!deitado && !semPorta} />
    <Roupas ate={deitado ? -0.28 : -0.36} travesseiroZ={deitado ? -0.7 : -0.66} travesseiroY={deitado ? COLCHAO + 0.02 : COLCHAO + 0.12} />
    {children}
  </>
);
/** Janela redonda (a lente) com um diorama dentro. */
const Lente: React.FC<{ cam: Cam; cx?: number; cy?: number; r?: number; children: React.ReactNode }> = ({ cam, cx = 540, cy = 860, r = 360, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}>
      <Palco cam={cam}>{children}</Palco>
    </AbsoluteFill>
    <AroJanela cx={cx} cy={cy} r={r} />
  </>
);
const MAO_NO_PESCOCO = { "hand.R": { target: [-0.085, 0.8, 0.05] as V3, pole: [-0.25, 0.55, 0.2] as V3 } };

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.capa}>
      <Cama>
        <PipoSentado morphs={{ wide: 1, browSad: 0.6, browUp: 0.5, oh: 0.3, lookRight: 0.5 }} ik={MAO_NO_PESCOCO} />
        <LupaNaCama morphs={{ smile: 0.4 }} pose={{ spine: [0, -25, 0], head: [0, -25, 0] }} />
      </Cama>
    </Palco>
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

/** Plano 2: PP do Pipo de boca aberta, cabeça um pouco para trás; a lupa chega na frente da boca, sem tocar. */
const Onde2: React.FC = () => {
  const boca = doPipoSentado([0, 0.93, 0.15]);
  // câmera atrás da lente (POV da Lupa); a lente fica na linha entre a câmera e a boca, a um palmo da boca
  const OLHO_ONDE: V3 = [0.2, boca[1] + 0.08, 0.75];
  const LENTE_ONDE: V3 = [boca[0] + 0.06, boca[1] + 0.02, boca[2] + 0.24];
  return (
    <AbsoluteFill>
      <Palco cam={{ position: OLHO_ONDE, target: [boca[0], boca[1], boca[2]], fov: 40 }}>
        <Cama>
          <PipoSentado morphs={{ open: 1, browUp: 0.6 }} pose={{ head: [-10, 0, 0] }} />
          <LupaNaCama lente={LENTE_ONDE} normal={[OLHO_ONDE[0] - LENTE_ONDE[0], OLHO_ONDE[1] - LENTE_ONDE[1], OLHO_ONDE[2] - LENTE_ONDE[2]]} pose={{ spine: [0, -30, 0], head: [0, -30, 0] }} morphs={{ smile: 0.5 }} />
        </Cama>
      </Palco>
    </AbsoluteFill>
  );
};

/** Plano 3: dentro da lente, de frente: as duas amígdalas acesas. */
const Onde3: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={{ background: "#062d33" }}>
    <Lente cam={{ position: [0, 0.02, 1.9], target: [0, -0.04, 0], fov: 44 }}><BocaAberta acende={1} /><Labios /></Lente>
    <Chamada texto={T(lang).onde} />
    <Etapa texto={T(lang).etapa1} />
  </AbsoluteFill>
);

const Pagina: React.FC<{ lang: Lang; p: Partial<React.ComponentProps<typeof PaginaCaderno>>; chave?: "caderno" | "conta" | "regra" | "espera"; etapa?: boolean }> = ({ lang, p, chave, etapa }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(12px) brightness(.7)" }}><Palco cam={CAM.capa}><Cama><PipoSentado /><LupaNaCama /></Cama></Palco></AbsoluteFill>
      <PaginaCaderno titulo={tx.caderno} marca7={tx.marca7} anosSeguidos={tx.anosSeguidos} tres={tx.tres} rotulos={[tx.selo1, tx.selo2, tx.selo3, tx.selo4]} {...p} />
      {etapa && <Etapa texto={tx.etapa2} />}
      {chave && <Chamada texto={tx[chave]} />}
    </AbsoluteFill>
  );
};

/** Plano 8: Pipo inclina o tronco para ver o caderno, mãos no colchão ao lado das pernas; plongée leve (POV da Lupa). */
const Quantas: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.75, OLHO_PIPO + 0.45, 0.95], target: [0.05, 0.78, -0.4], fov: 42 }}>
      <Cama>
        <PipoSentado inclina={14} morphs={{ browUp: 0.8, smile: 0.2, lookRight: 0.6, lookDown: 0.4 }}
          ik={{ "hand.L": { target: [0.17, 0.52, 0.16], pole: [0.35, 0.65, -0.2] }, "hand.R": { target: [-0.17, 0.52, 0.16], pole: [-0.35, 0.65, -0.2] } }} />
        <LupaNaCama pose={{ spine: [0, -25, 0], head: [0, -20, 0] }} />
      </Cama>
    </Palco>
  </AbsoluteFill>
);

/** Plano 10: alívio, two-shot; a Lupa faz sinal de calma (mão esquerda aberta, cotovelo dobrado). */
const Espera10: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.capa}>
      <Cama>
        <PipoSentado morphs={{ smile: 1, cheeks: 0.6 }} />
        <LupaNaCama morphs={{ smile: 0.8 }} pose={{ spine: [0, -25, 0], head: [0, -25, 0] }} ik={{ "hand.L": { target: [0.2, 1.3, 0.3], pole: [0.5, 1.0, -0.2] } }} />
      </Cama>
    </Palco>
    <Chamada texto={T(lang).espera} />
  </AbsoluteFill>
);

const Ronco11: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={CAM.porta}><Cama><PipoSentado /><ZecaPorta morphs={{ smile: 0.7, browUp: 0.4 }} /></Cama></Palco>
    <Trator t={30} x={760} y={620} />
  </AbsoluteFill>
);

/** Plano 12: Pipo dormindo de costas, os dois braços por cima da coberta; Lupa sentada ao lado; luz de abajur. */
const Sono12: React.FC<{ respira: number; cam?: Cam }> = ({ respira, cam = CAM.sono }) => (
  <AbsoluteFill>
    <Palco cam={cam} forca={0.55}>
      <Cama noite={1} deitado>
        <PipoDeitado respira={respira} />
        <LupaNaCama morphs={{ smile: 0.3 }} pose={{ spine: [0, -20, 0], head: [10, -25, 0] }} />
      </Cama>
    </Palco>
  </AbsoluteFill>
);

const Sono13: React.FC<{ lang: Lang; pausa?: number; aperta?: number }> = ({ lang, pausa = 0, aperta = 0.6 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(10px) brightness(.6)" }}><Palco cam={CAM.sono} forca={0.55}><Cama noite={1} deitado><PipoDeitado /></Cama></Palco></AbsoluteFill>
    <Lente cam={{ position: [-4.6, 0.0, 0.22], target: [0, -0.02, 0.22], fov: 44 }}><PerfilGarganta aperta={aperta} fio={0.35} pausa={pausa} /></Lente>
    <Chamada texto={T(lang).sono} />
    <Etapa texto={T(lang).etapa3} />
  </AbsoluteFill>
);

/** Plano 14: braços cruzados na frente do peito (antebraço direito por cima, sem atravessar o tronco). */
const CRUZA = {
  "hand.L": { target: [-0.1, 0.62, 0.1] as V3, pole: [0.32, 0.55, 0.12] as V3 },
  "hand.R": { target: [0.1, 0.66, 0.16] as V3, pole: [-0.32, 0.58, 0.16] as V3 },
};
const Piada14: React.FC<{ cam?: Cam }> = ({ cam = { position: [0.05, OLHO_PIPO - 0.05, 0.9], target: [0.0, 0.82, -0.45], fov: 40 } }) => (
  <AbsoluteFill>
    <Palco cam={cam}><Cama><PipoSentado morphs={{ browAngry: 0.5, frown: 0.3, lookLeft: 0.6 }} pose={{ head: [-5, 20, 0] }} ik={CRUZA} /></Cama></Palco>
    <Motorzinho t={30} x={800} y={560} />
  </AbsoluteFill>
);

const Fim16: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={CAM.capa}>
      <Cama>
        <PipoSentado morphs={{ smile: 1, cheeks: 1 }} ik={{ "hand.R": { target: [-0.12, 0.66, 0.24], pole: [-0.35, 0.55, -0.1] } }} />
        <LupaNaCama morphs={{ smile: 1, squint: 0.5 }} pose={{ spine: [0, -25, 0], head: [0, -25, 0] }} />
      </Cama>
    </Palco>
    <Sorvete t={30} x={380} y={1000} w={130} rot={-10} />
  </AbsoluteFill>
);

const Cta17: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.2, 1.35, 2.3], target: [-0.85, 1.15, 0.3], fov: 44 }}>
      <Cama><ZecaPorta morphs={{ smile: 1, browUp: 0.4 }} ik={{ "hand.L": { target: [0.3, 1.85, 0.2], pole: [0.6, 1.3, -0.3] } }} /></Cama>
    </Palco>
    <CaixaComentario t={30} x={160} y={1180} w={760} digitado={1} texto={T(lang).digitado} />
  </AbsoluteFill>
);

const Fecho18: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.25, OLHO_PIPO + 0.1, 2.6], target: [-0.25, 0.95, -0.1], fov: 50 }}>
      <Cama semPorta>
        <PipoSentado morphs={{ smile: 1 }} />
        <LupaNaCama morphs={{ smile: 1 }} pose={{ spine: [0, -15, 0], head: [0, -10, 0] }} />
        <ZecaPorta morphs={{ smile: 0.9 }} />
      </Cama>
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "onde-2": () => <Onde2 />,
  "onde-3": () => <Onde3 lang="pt" />,
  "caderno-4": () => <Pagina lang="pt" p={{ tracinhos: 3 }} chave="caderno" etapa />,
  "conta-5": () => <Pagina lang="pt" p={{ tracinhos: 3, selos: 4 }} chave="conta" />,
  "conta-5-en": () => <Pagina lang="en" p={{ tracinhos: 3, selos: 4 }} chave="conta" />,
  "regra-7": () => <Pagina lang="pt" p={{ tracinhos: 3, selos: 4, regua: 1, anos: 1 }} chave="regra" />,
  "quantas-8": () => <Quantas />,
  "espera-9": () => <Pagina lang="pt" p={{ tracinhos: 3, selos: 4, regua: 1, pipo: 1, vao: 1 }} />,
  "espera-10": () => <Espera10 lang="pt" />,
  "ronco-11": () => <Ronco11 />,
  "sono-12-inicio": () => <Sono12 respira={-1} />,
  "sono-12-meio": () => <Sono12 respira={1} />,
  "sono-12-ombros": () => <Sono12 respira={0} cam={{ position: [0.0, COLCHAO + 0.75, 0.0], target: [0.0, COLCHAO + 0.08, -0.38], fov: 36 }} />,
  "sono-12-lado": () => <Sono12 respira={0} cam={{ position: [-1.05, COLCHAO + 0.45, -0.2], target: [0.0, COLCHAO + 0.1, -0.3], fov: 44 }} />,
  "sono-13": () => <Sono13 lang="pt" />,
  "sono-13-pausa": () => <Sono13 lang="pt" pausa={1} aperta={0.9} />,
  "piada-14": () => <Piada14 />,
  "piada-14-34": () => <Piada14 cam={{ position: [0.6, OLHO_PIPO - 0.05, 0.6], target: [0.0, 0.82, -0.45], fov: 40 }} />,
  "piada-15": () => <AbsoluteFill><Palco cam={CAM.pp}><Cama><PipoSentado morphs={{ smile: 0.6, browUp: 1, wide: 0.6, lookUp: 0.4 }} /></Cama></Palco><Sorvete t={30} x={820} y={700} /></AbsoluteFill>,
  "fim-16": () => <Fim16 />,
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
