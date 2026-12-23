// Ep. 19: as 13 cenas faladas (04c-plano-direcao.md). Quarto do Pipo, caderno 2D, lente com a garganta.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { Capa, ChamadaLarga, Lupa2D } from "../lote/extras";
import { anda, FPS, some } from "../lote/montagem";
import { LANG } from "../lote/lang";
import { AroJanela } from "../hernia12/Adesivos12";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { clamp01, mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { Motorzinho, PaginaCaderno, Sorvete, Trator } from "./Adesivos19";
import { EP, type Id } from "./falas";
import { BocaAberta, Labios, PerfilGarganta } from "./Garganta";
import { COLCHAO, doPipoSentado, LupaNaCama, PipoDeitado, PipoSentado, Quarto, Roupas, ZecaPorta } from "./Quarto19";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);
const OLHO = doPipoSentado([0, 1.0, 0])[1];
const CAM = {
  capa: { position: [0.34, OLHO + 0.12, 1.9], target: [0.24, 0.96, -0.3], fov: 45 } as Cam,
  pp: { position: [0.06, OLHO, 0.95], target: [0.0, OLHO - 0.1, -0.45], fov: 36 } as Cam,
  porta: { position: [0.25, 0.8, 1.3], target: [-0.95, 1.25, 0.3], fov: 46 } as Cam,
  sono: { position: [-0.18, COLCHAO + 1.12, 1.35], target: [0.24, COLCHAO + 0.17, -0.35], fov: 49 } as Cam,
  cama: { position: [0.38, OLHO + 0.05, 1.75], target: [0.3, 0.86, -0.3], fov: 44 } as Cam,
};
const Cama: React.FC<{ noite?: number; deitado?: boolean; semPorta?: boolean; children?: React.ReactNode }> = ({ noite = 0, deitado, semPorta, children }) => (
  <>
    <Quarto noite={noite} porta={!deitado && !semPorta} />
    <Roupas ate={deitado ? -0.28 : -0.36} travesseiroZ={deitado ? -0.7 : -0.66} travesseiroY={deitado ? COLCHAO + 0.02 : COLCHAO + 0.12} />
    {children}
  </>
);
const Lente: React.FC<{ cam: Cam; cx?: number; cy?: number; r?: number; children: React.ReactNode }> = ({ cam, cx = 540, cy = 820, r = 380, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}><Palco cam={cam}>{children}</Palco></AbsoluteFill>
    <AroJanela cx={cx} cy={cy} r={r} />
  </>
);
const LUPA_POSE = { spine: [0, -25, 0] as V3, head: [0, -25, 0] as V3 };
const MAO_NO_PESCOCO = { "hand.R": { target: [-0.085, 0.8, 0.05] as V3, pole: [-0.25, 0.55, 0.2] as V3 } };
const CRUZA = {
  "hand.L": { target: [-0.1, 0.62, 0.1] as V3, pole: [0.32, 0.55, 0.12] as V3 },
  "hand.R": { target: [0.1, 0.66, 0.16] as V3, pole: [-0.32, 0.58, 0.16] as V3 },
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam(CAM.capa, { position: [0.31, OLHO + 0.1, 1.8], target: [0.21, 0.95, -0.3], fov: 45 }, anda(f, 30, N("gancho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Cama>
          <PipoSentado morphs={rosto("gancho", f, { wide: 0.9, browSad: 0.6, browUp: 0.5, smile: 0, lookRight: 0.5, blink: f < 36 ? 0 : pisca(f) })} ik={MAO_NO_PESCOCO} />
          <LupaNaCama morphs={{ smile: 0.4, blink: pisca(f + 17) }} pose={LUPA_POSE} />
        </Cama>
      </Palco>
      <Capa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

/** A: o Pipo abre a boca e a lupa (cabo sai pela borda) chega perto, sem tocar. B: dentro da lente, as duas amígdalas. */
const Onde: React.FC = () => {
  const f = useCurrentFrame();
  const abre = m("onde", "Abre"), corte = m("onde", "São");
  if (f < corte) {
    const k = anda(f, abre - 8, corte - 4);
    return (
      <AbsoluteFill>
        <Palco cam={CAM.pp}>
          <Cama><PipoSentado morphs={{ open: anda(f, abre + 4, abre + 14), browUp: 0.5, blink: pisca(f), smile: f < abre ? 0.3 : 0 }} pose={{ head: [-8 * anda(f, abre, abre + 16), 0, 0] }} /></Cama>
        </Palco>
        <Lupa2D x={mix(1350, 690, k)} y={mix(1250, 1050, k)} r={150} ang={35} />
      </AbsoluteFill>
    );
  }
  const d = m("onde", "duas");
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <Lente cam={{ position: [0, 0.02, mix(1.95, 1.82, anda(f, corte, N("onde")))], target: [0, -0.04, 0], fov: 44 }}><BocaAberta acende={anda(f, d - 2, d + 10)} /><Labios /></Lente>
      <Chamada texto={tx.onde} o={some(f, d)} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

type PP = Partial<React.ComponentProps<typeof PaginaCaderno>>;
const Pagina: React.FC<{ p: PP; z?: number; ox?: number; oy?: number; dy?: number; chamada?: React.ReactNode }> = ({ p, z = 1, ox = 540, oy = 890, dy = 0, chamada }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(12px) brightness(.7)" }}><Palco cam={CAM.cama}><Cama><PipoSentado /><LupaNaCama pose={LUPA_POSE} /></Cama></Palco></AbsoluteFill>
    <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${z})`, transformOrigin: `${ox}px ${oy}px` }}>
      {/* página a 84%: a última linha (anos seguidos) fica acima da legenda (y 1240) */}
      <AbsoluteFill style={{ transform: "scale(.84)", transformOrigin: "540px 340px" }}>
        <PaginaCaderno y={340} titulo={tx.caderno} marca7={tx.marca7} anosSeguidos={tx.anosSeguidos} tres={tx.tres} rotulos={[tx.selo1, tx.selo2, tx.selo3, tx.selo4]} {...p} />
      </AbsoluteFill>
    </AbsoluteFill>
    {chamada}
    <Etapa texto={tx.etapa2} />
  </AbsoluteFill>
);

const Caderno: React.FC = () => {
  const f = useCurrentFrame();
  const a = m("caderno", "anoto");
  return <Pagina p={{ tracinhos: 3 * anda(f, a - 6, N("caderno") - 12) }} dy={mix(130, 0, anda(f, 4, a - 4))} chamada={<Chamada texto={tx.caderno} o={some(f, 8)} />} />;
};

const Conta: React.FC = () => {
  const f = useCurrentFrame();
  const q = [m("conta", "febre"), m("conta", "íngua"), m("conta", "placa"), m("conta", "exame")];
  const selos = q.reduce((a, t) => a + clamp01((f - t) / 30), 0);
  return <Pagina p={{ tracinhos: 3, selos }} chamada={<ChamadaLarga texto={tx.conta} o={some(f, q[0])} />} />;
};

/** A régua enche até o 7; em "várias" entram os anos seguidos. */
const Regra: React.FC = () => {
  const f = useCurrentFrame();
  const sete = m("regra", "sete"), v = m("regra", "várias");
  const zoomA = anda(f, 4, sete), volta = anda(f, v - 6, v + 8);
  return (
    <Pagina p={{ tracinhos: 3, selos: 4, regua: anda(f, m("regra", "entra"), sete + 8), anos: anda(f, v, N("regra") - 14) }}
      z={1 + 0.06 * zoomA - 0.04 * volta} ox={mix(mix(160, 860, zoomA), 540, volta)} oy={mix(820, 980, volta)}
      chamada={<Chamada texto={tx.regra} o={some(f, sete)} />} />
  );
};

/** Pipo inclina para ver o caderno (POV da Lupa). */
const Quantas: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, 20);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.3, OLHO + 0.4, 0.95], target: [0.0, 0.8, -0.4], fov: 42 }}>
        <Cama>
          <PipoSentado inclina={14 * k} morphs={rosto("quantas", f, { browUp: 0.8, smile: 0.2, lookDown: 0.3 })}
            ik={{ "hand.L": { target: [0.17, 0.52, 0.16], pole: [0.35, 0.65, -0.2] }, "hand.R": { target: [-0.17, 0.52, 0.16], pole: [-0.35, 0.65, -0.2] } }} />
        </Cama>
      </Palco>
    </AbsoluteFill>
  );
};

const Espera: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("espera", "Por");
  if (f < corte) return <Pagina p={{ tracinhos: 3, selos: 4, regua: 1, pipo: anda(f, 4, m("espera", "ano") + 4), vao: f > m("espera", "ano") + 2 ? Math.min(1, anda(f, m("espera", "ano") + 2, m("espera", "ano") + 14)) : 0 }} />;
  const k = anda(f, corte, corte + 16);
  return (
    <AbsoluteFill>
      <Palco cam={mixCam(CAM.cama, { position: [0.36, OLHO + 0.04, 1.68], target: [0.28, 0.86, -0.3], fov: 44 }, anda(f, corte, N("espera")))}>
        <Cama>
          <PipoSentado morphs={{ smile: k, cheeks: 0.6 * k, blink: pisca(f) }} />
          <LupaNaCama morphs={rosto("espera", f, { smile: 0.8 })} pose={LUPA_POSE} ik={{ "hand.L": { target: [0.03, mix(0.9, 1.04, k), 0.42], pole: [0.5, 0.8, -0.2] } }} />
        </Cama>
      </Palco>
      <Chamada texto={tx.espera} o={some(f, corte)} />
    </AbsoluteFill>
  );
};

/** Chicote da cama até a porta; o Zeca no batente; o trator pipoca em "trator". */
const RoncoZeca: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: k > 0.02 && k < 0.98 ? `blur(${14 * Math.sin(Math.PI * k)}px)` : undefined }}>
        <Palco cam={mixCam(CAM.cama, CAM.porta, k)}>
          <Cama><PipoSentado morphs={{ blink: pisca(f) }} /><ZecaPorta morphs={rosto("ronco-zeca", f, { smile: 0.8, browUp: 0.4 })} /></Cama>
        </Palco>
      </AbsoluteFill>
      <Trator t={f - m("ronco-zeca", "trator")} x={820} y={560} w={330} />
    </AbsoluteFill>
  );
};

/** A: Pipo dormindo de costas, os dois braços por cima da coberta. B: a via do ar em perfil, dentro da lente. */
const Sono: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("sono", "é");
  const p = m("sono", "pausas");
  // respiração: ciclo calmo; em "pausas" o peito para por um instante e volta
  const respira = Math.sin((Math.min(f, p) + Math.max(0, f - p - 24)) / 7);
  if (f < corte) {
    return (
      <AbsoluteFill>
        <Palco cam={CAM.sono} forca={0.55}>
          <Cama noite={1} deitado><PipoDeitado respira={respira} /><LupaNaCama morphs={rosto("sono", f, { smile: 0.3, blink: pisca(f) })} pose={{ spine: [0, -20, 0], head: [10, -25, 0] }} /></Cama>
        </Palco>
      </AbsoluteFill>
    );
  }
  const t = f - corte;
  const ciclo = (t % 60) / 60;
  const aperta = clamp01(Math.sin(Math.PI * clamp01((ciclo - 0.25) / 0.6)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(10px) brightness(.6)" }}><Palco cam={CAM.sono} forca={0.55}><Cama noite={1} deitado><PipoDeitado /></Cama></Palco></AbsoluteFill>
      <Lente cam={{ position: [-4.6, 0.0, 0.22], target: [0, -0.02, 0.22], fov: 44 }} cy={840}><PerfilGarganta aperta={aperta} fio={(t / 45) % 1} pausa={ciclo > 0.5 && ciclo < 0.75 ? 1 : 0} /></Lente>
      <ChamadaLarga texto={tx.sono} s={0.82} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

const PiadaPipo: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("piada-pipo", "E");
  if (f < corte) {
    return (
      <AbsoluteFill>
        <Palco cam={{ position: [0.05, OLHO - 0.02, 1.15], target: [0.0, 0.82, -0.45], fov: 40 }}>
          <Cama><PipoSentado morphs={rosto("piada-pipo", f, { browAngry: 0.5, frown: 0.2, smile: 0.2 })} pose={{ head: [-5, 12, 0] }} ik={CRUZA} /></Cama>
        </Palco>
        <Motorzinho t={f - m("piada-pipo", "motor")} x={880} y={360} w={220} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Palco cam={mixCam(CAM.pp, { position: [0.06, OLHO, 0.9], target: [0.0, OLHO - 0.1, -0.45], fov: 36 }, anda(f, corte, N("piada-pipo")))}>
        <Cama><PipoSentado morphs={rosto("piada-pipo", f, { smile: 0.6, browUp: 1, wide: 0.6 })} /></Cama>
      </Palco>
      <Sorvete t={f - m("piada-pipo", "sorvete")} x={900} y={420} />
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, m("fim", "Sorvete"), m("fim", "toma") + 14);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.cama}>
        <Cama>
          <PipoSentado morphs={{ smile: 1, cheeks: 0.8 * k, blink: pisca(f) }} ik={{ "hand.R": { target: [-0.12, 0.66, 0.24], pole: [-0.35, 0.55, -0.1] } }} />
          <LupaNaCama morphs={rosto("fim", f, { smile: 1, squint: 0.3 })} pose={LUPA_POSE} />
        </Cama>
      </Palco>
      <Sorvete t={f - m("fim", "Sorvete")} x={mix(640, 330, k)} y={mix(900, 1060, k)} w={130} rot={-10} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 6, 24);
  const q = m("cta", "GARGANTA");
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.2, 1.4, 2.4], target: [-0.9, 1.45, 0.3], fov: 46 }}>
        <Cama><ZecaPorta morphs={rosto("cta", f, { smile: 1, browUp: 0.4 })} ik={{ "hand.L": { target: [0.3, mix(1.0, 1.82, k), 0.2], pole: [0.6, 1.3, -0.3] } }} /></Cama>
      </Palco>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={f - 2} x={160} y={330} w={760} digitado={anda(f, q, q + 22)} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam({ position: [-0.3, OLHO + 0.1, 3.3], target: [-0.3, 0.95, -0.1], fov: 55 }, { position: [-0.32, OLHO + 0.14, 3.55], target: [-0.32, 0.95, -0.1], fov: 55 }, anda(f, 0, N("fecho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Cama semPorta>
          <PipoSentado morphs={{ smile: 1, blink: pisca(f) }} />
          <LupaNaCama morphs={rosto("fecho", f, { smile: 1 })} pose={{ spine: [0, -15, 0], head: [0, -10, 0] }} />
          <ZecaPorta morphs={{ smile: 0.9, blink: pisca(f + 31) }} />
        </Cama>
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "onde": Onde, "caderno": Caderno, "conta": Conta, "regra": Regra, "quantas": Quantas, "espera": Espera,
  "ronco-zeca": RoncoZeca, "sono": Sono, "piada-pipo": PiadaPipo, "fim": Fim, "cta": Cta, "fecho": Fecho,
};
