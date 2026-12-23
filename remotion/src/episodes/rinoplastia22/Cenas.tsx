// Ep. 22: as 14 cenas faladas (04c-plano-direcao.md), montadas com as peças da modelagem (Cenas22, Nariz22, Adesivos22).
// A mão da Bel não tem dedos articulados: o dedo no nariz virou adesivo 2D (os braços dela ficam soltos).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { LupaDePe } from "../joelho11/Cenas11";
import { Capa } from "../lote/extras";
import { LANG } from "../lote/lang";
import { anda, FPS, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { CartaoFormato, FotoVolei, PlacaTexto, Polaroide, PopupBebe, Regua22, SetasAr, SilhuetaRosto, SprayMurcho, Visor } from "./Adesivos22";
import { BANCO, BelEstudio, Estudio22, PORTA, SkateChao, ZecaPorta22, type Ik } from "./Cenas22";
import { EP, type Id } from "./falas";
import { NarizDiorama, PlacaMao, type EstadoNariz } from "./Nariz22";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);
const PET = "#0b3a40";
const SENTA: V3 = [BANCO.x, 0, BANCO.z - 0.05];

/** Posição na tela de um ponto do mundo para uma câmera (para colar o adesivo no nariz). */
const naTela = (cam: Cam, p: V3): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.01, 100);
  c.position.set(...cam.position); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) * 540, (1 - v.y) * 960];
};

/** Adesivo 2D: mãozinha com o indicador encostando em (x, y), vindo de baixo pela direita (`lado` = -1 espelha). */
const Dedo2D: React.FC<{ x: number; y: number; s?: number; o?: number; lado?: 1 | -1 }> = ({ x, y, s = 1, o = 1, lado = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: o, filter: "drop-shadow(0 10px 16px rgba(0,0,0,.45))" }}>
    <g transform={`translate(${x} ${y}) scale(${lado * s} ${s}) rotate(-42)`}>
      <path d="M-24 22 Q-24 0 0 0 Q24 0 24 22 L24 150 Q40 132 58 142 Q70 150 72 164 Q92 158 102 176 Q124 176 124 204 L120 278 Q116 318 84 340 L84 372 L-30 372 L-30 340 Q-70 300 -96 236 Q-104 210 -82 202 Q-62 196 -46 222 L-24 252 Z"
        fill="#ffffff" stroke={PET} strokeWidth={11} strokeLinejoin="round" />
      <path d="M24 160 V220 M72 172 V224 M-10 30 Q0 18 10 30" stroke={PET} strokeWidth={8} strokeLinecap="round" fill="none" />
      <rect x={-38} y={362} width={130} height={60} rx={14} fill="#5fe3b5" stroke={PET} strokeWidth={11} />
    </g>
  </svg>
);

const Studio: React.FC<{ cam: Cam; children?: React.ReactNode; tripe?: boolean; tela?: number; banco?: boolean; skate?: boolean }> = ({ cam, children, tripe = false, tela, banco, skate }) => (
  <Palco cam={cam}><Estudio22 tripe={tripe} tela={tela} banco={banco} skate={skate} />{children}</Palco>
);
const CAM_PP: Cam = { position: [0, 1.5, 0.95], target: [0, 1.45, 0], fov: 34 };
const CAM_PPS: Cam = { position: [0, 1.1, 0.98], target: [0, 1.05, 0], fov: 36 };
const Fundo: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>{children}</AbsoluteFill>;

const DIORAMA: Cam = { position: [0.0, -0.02, 1.75], target: [0, 0.0, 0], fov: 23 };
const NoVisor: React.FC<{ e: EstadoNariz; cam?: Cam; silhueta?: number; obturador?: number; children?: React.ReactNode }> = ({ e, cam = DIORAMA, silhueta = 0.3, obturador = 0, children }) => (
  <AbsoluteFill>
    <Palco cam={cam} forca={1.1}><NarizDiorama {...e} /></Palco>
    {silhueta > 0 && <SilhuetaRosto o={silhueta} />}
    <Visor obturador={obturador} />
    {children}
  </AbsoluteFill>
);
const perto = (z: number): Cam => ({ ...DIORAMA, position: [0, -0.02, z] });
const clique = (f: number) => Math.max(0, 1 - f / 7);

/** CAPA: Bel com o dedo (adesivo) no nariz; Zeca na porta, boca aberta. */
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 34, N("gancho") - 8);
  const cam = mixCam({ position: [-0.4, 1.52, 3.55], target: [-0.4, 1.44, 0], fov: 40 }, { position: [-0.2, 1.52, 3.0], target: [-0.2, 1.42, 0], fov: 40 }, k);
  const [x, y] = naTela(cam, [0.03, 1.5, 0.1]);
  return (
    <AbsoluteFill>
      <Studio cam={cam} skate>
        <BelEstudio camera morphs={rosto("gancho", f, { smile: 0.8 })} />
        <ZecaPorta22 pos={[PORTA.x + 0.05, 0, PORTA.z + 0.15]} rotY={0.4} morphs={{ wide: 1, open: 0.6, browUp: 1, blink: f < 36 ? 0 : pisca(f, 3) }} />
      </Studio>
      <Dedo2D x={x + 8} y={y + 4} s={0.42} />
      <Capa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

const MaoUnica: React.FC = () => {
  const f = useCurrentFrame();
  const r = m("mao-unica", "respirar:");
  const cam = mixCam(CAM_PP, { ...CAM_PP, position: [0, 1.495, 0.91] }, anda(f, 0, N("mao-unica")));
  const [x, y] = naTela(cam, [0.022, 1.505, 0.1]);
  const chega = anda(f, r - 10, r + 4);
  return (
    <AbsoluteFill>
      <Studio cam={cam}><BelEstudio camera morphs={rosto("mao-unica", f, { squint: 0.3, browUp: 0.6, smile: 0.5 })} /></Studio>
      <Dedo2D x={x + mix(420, 6, chega)} y={y + mix(420, 2, chega)} s={0.95} o={some(f, r - 10)} />
      <PlacaTexto t={f - m("mao-unica", "mão")} x={310} y={330} texto={tx.maoUnica} />
    </AbsoluteFill>
  );
};

/** A: a Lupa encosta a lupa na câmera do tripé e o visor acende. B: dentro do visor, o septo. */
const Septo: React.FC = () => {
  const f = useCurrentFrame();
  const c = m("septo", "essa");
  if (f < c) {
    const k = anda(f, 4, c);
    return (
      <AbsoluteFill>
        <Studio cam={mixCam({ position: [0.55, 1.38, 3.0], target: [0.55, 1.18, 0.4], fov: 40 }, { position: [0.68, 1.4, 2.35], target: [0.6, 1.26, 0.45], fov: 37 }, k)} tripe tela={anda(f, c - 14, c - 4)}>
          <LupaDePe pos={[0.33, 0, 0.35]} rotY={0.45} lente={[0.72, 1.33, 0.7]} morphs={rosto("septo", f, { smile: 0.7 })} />
        </Studio>
        <Etapa texto={tx.etapa1} />
      </AbsoluteFill>
    );
  }
  const p = m("septo", "parede");
  return (
    <NoVisor e={{ torto: 0, destaque: anda(f, p, p + 14) }} cam={perto(mix(1.82, 1.72, anda(f, c, N("septo"))))} obturador={clique(f - c)}>
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.septo} o={some(f, m("septo", "É"))} />
    </NoVisor>
  );
};

/** A: a lembrança do vôlei. B: no visor, o septo entorta e um lado fecha. */
const Bolada: React.FC = () => {
  const f = useCurrentFrame();
  const e = m("bolada", "entortou");
  if (f < e - 6) {
    return (
      <Fundo>
        <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * anda(f, 0, e)})`, transformOrigin: "540px 860px" }}>
          <Polaroide t={f} x={240} y={520} w={600} rot={-4}><FotoVolei chega={anda(f, 4, e - 10)} /></Polaroide>
        </AbsoluteFill>
        <Etapa texto={tx.etapa2} />
      </Fundo>
    );
  }
  return (
    <NoVisor e={{ torto: anda(f, e, e + 24), ar: f > e + 10 ? 1 : 0, fase: (f / 45) % 1 }}>
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.bolada} o={some(f, e)} />
      <PlacaMao x={390} y={1100} textoUnica={tx.maoUnica} textoDupla={tx.maoDupla} o={some(f, m("bolada", "aperta"))} />
    </NoVisor>
  );
};

const Spray: React.FC = () => {
  const f = useCurrentFrame();
  const j = m("spray", "já");
  const k = anda(f, j, j + 30);
  const mao: Ik = { "hand.R": { target: [-0.3, 1.02, 0.2], pole: [-0.5, 0.9, -0.3] }, "hand.L": { target: [0.27, 0.83, 0.03], pole: [0.5, 1.0, -0.3] } };
  return (
    <AbsoluteFill>
      <Studio cam={{ position: [0, 1.8, 1.7], target: [0, 1.22, 0], fov: 40 }}>
        <BelEstudio camera ik={mao} morphs={rosto("spray", f, { frown: 0.4 * k, browDown: 0.2, smile: 0 })} pose={{ spine: [6 * k, 0, 0], head: [8 * k, 0, 0] }} />
      </Studio>
      <SprayMurcho t={f - 6} x={110} y={890} murcha={k} texto={tx.spray} />
    </AbsoluteFill>
  );
};

const NaoSoFormato: React.FC = () => {
  const f = useCurrentFrame();
  const fm = m("nao-so-formato", "formato:"), ab = m("nao-so-formato", "abrir");
  const d = anda(f, ab - 8, ab + 6);
  return (
    <NoVisor e={{ torto: 1, ar: f > ab ? 1 : 0, fase: (f / 45) % 1 }} silhueta={0} cam={perto(mix(1.78, 1.7, anda(f, ab, N("nao-so-formato"))))}>
      <CartaoFormato t={f - 6} x={220} y={mix(700, 400, d)} formato={tx.rotFormato} resp={tx.rotResp} vF={anda(f, fm, fm + 10)} vR={anda(f, ab, ab + 10)} destaqueR={d} />
      <Chamada texto={tx["nao-so-formato"]} o={some(f, ab)} />
    </NoVisor>
  );
};

/** Ponta da luva lilás (2D) chegando por baixo, fora da mucosa, sem lâmina. */
const Luva2D: React.FC<{ x: number; y: number; ang: number; lado?: 1 | -1 }> = ({ x, y, ang, lado = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" }}>
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${lado} 1)`}>
      <path d="M-28 24 Q-28 0 0 0 Q28 0 28 24 L30 150 Q52 140 64 166 Q92 170 92 206 L84 300 L84 520 L-56 520 L-56 290 L-28 210 Z" fill="#b7a5e8" stroke={PET} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-12 30 V130" stroke="#d9cff7" strokeWidth={10} strokeLinecap="round" />
    </g>
  </svg>
);

/** Desenho 2D do nariz visto de baixo: um tracinho menta por dentro de cada narina. */
const Narinas2D: React.FC<{ k: number }> = ({ k }) => (
  <Fundo>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <path d="M540 520 C660 520 700 700 770 820 C880 1000 820 1120 700 1100 C650 1092 620 1130 540 1130 C460 1130 430 1092 380 1100 C260 1120 200 1000 310 820 C380 700 420 520 540 520Z" fill="#e2b08a" stroke={PET} strokeWidth={14} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${540 + s * 130} 970) rotate(${s * 28})`}>
          <ellipse rx={74} ry={104} fill="#7a3b38" stroke={PET} strokeWidth={10} />
          <path d={`M${-s * 40} -52 Q${-s * 58} 0 ${-s * 40} 52`} stroke="#5fe3b5" strokeWidth={20} fill="none" strokeLinecap="round" strokeDasharray={130} strokeDashoffset={130 * (1 - k)} />
        </g>
      ))}
    </svg>
  </Fundo>
);

/** A: as pontas da luva por baixo e o septo volta ao meio. B: dois corredores livres. C: cortes por dentro das narinas. */
const PorDentro: React.FC = () => {
  const f = useCurrentFrame();
  const en = m("por-dentro", "endireita"), os = m("por-dentro", "Os");
  if (f < os) {
    const livre = en + 26;
    const chega = anda(f, 4, en) - anda(f, livre + 4, livre + 16);
    return (
      <NoVisor e={{ torto: 1 - anda(f, en, livre), ar: f > livre - 8 ? 1 : 0, fase: (f / 45) % 1, pulso: anda(f, livre - 4, livre + 18) }}>
        {chega > 0.01 && <>
          <Luva2D x={470} y={mix(1500, 1090, chega)} ang={12} />
          <Luva2D x={610} y={mix(1500, 1090, chega)} ang={-12} lado={-1} />
        </>}
        <PlacaMao x={390} y={960} dupla={anda(f, livre - 8, livre + 6)} textoUnica={tx.maoUnica} textoDupla={tx.maoDupla} />
        <Etapa texto={tx.etapa3} />
      </NoVisor>
    );
  }
  return (
    <AbsoluteFill>
      <Narinas2D k={anda(f, m("por-dentro", "por"), m("por-dentro", "narinas."))} />
      <Visor obturador={clique(f - os)} />
      <Chamada texto={tx["por-dentro"]} o={some(f, os)} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

const ZecaFormato: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.1, 1.1, mix(2.75, 2.65, anda(f, 0, N("zeca-formato")))], target: [-0.1, 1.38, 0], fov: 40 }} skate>
        <ZecaPorta22 pos={[-0.1, 0, 0]} rotY={0} morphs={rosto("zeca-formato", f, { browUp: 1, smile: 0.4 })} pose={{ head: [-4, 0, 6 * anda(f, 4, 16)] }} />
      </Studio>
    </AbsoluteFill>
  );
};

const BelGosta: React.FC = () => {
  const f = useCurrentFrame();
  const a = m("bel-gosta", "ar");
  const cam = mixCam(CAM_PP, { ...CAM_PP, position: [0, 1.495, 0.91] }, anda(f, 0, N("bel-gosta")));
  const [x, y] = naTela(cam, [0.004, 1.5, 0.11]);
  const toca = anda(f, 6, 18) - anda(f, a - 12, a - 2);
  return (
    <AbsoluteFill>
      <Studio cam={cam}><BelEstudio camera morphs={rosto("bel-gosta", f, { smile: 1, squint: 0.3 })} /></Studio>
      {toca > 0.02 && <Dedo2D x={x + mix(420, 4, toca)} y={y + mix(420, 4, toca)} s={0.9} o={Math.min(1, toca * 3)} />}
      <SetasAr t={f - a} cx={x} cy={y + 90} />
    </AbsoluteFill>
  );
};

const Tala: React.FC = () => {
  const f = useCurrentFrame();
  const s = m("tala", "por");
  return (
    <AbsoluteFill>
      <Studio cam={mixCam(CAM_PPS, { ...CAM_PPS, position: [0, 1.1, 1.08] }, anda(f, s - 8, s + 12))} banco>
        <BelEstudio sentada pos={SENTA} camera tala morphs={rosto("tala", f, { smile: 0.6 })} />
      </Studio>
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.tala} o={some(f, s)} />
      <Regua22 t={f - m("tala", "uma") - 6} x={140} y={960} w={800} curta={tx.regua} />
    </AbsoluteFill>
  );
};

const Mas: React.FC = () => {
  const f = useCurrentFrame();
  const r = m("mas", "O");
  if (f < r) {
    const k = anda(f, m("mas", "inchar"), m("mas", "arroxear") + 10);
    return (
      <AbsoluteFill>
        <Studio cam={CAM_PPS} banco><BelEstudio sentada pos={SENTA} camera tala roxo={k} morphs={{ smile: 0.3, blink: pisca(f) }} /></Studio>
        <Dedo2D x={naTela(CAM_PPS, [0.085, 1.09, 0.1])[0]} y={naTela(CAM_PPS, [0.085, 1.09, 0.1])[1]} s={0.6} o={some(f, m("mas", "olhos.") - 8)} />
      </AbsoluteFill>
    );
  }
  return (
    <Fundo>
      <Chamada texto={tx.mas} o={some(f, m("mas", "final"))} />
      <Regua22 t={f - r} x={90} y={820} estica={anda(f, r + 6, m("mas", "ano."))} curta={tx.regua} longa={tx.reguaAno} folhas={[tx.semana, tx.mes, tx.ano]} />
    </Fundo>
  );
};

const Retrato: React.FC<{ morphs: Record<string, number>; cam: Cam }> = ({ morphs, cam }) => (
  <Studio cam={cam}><BelEstudio camera tala morphs={morphs} pose={{ spine: [-6, 0, 0], head: [-8, 0, 0] }} /></Studio>
);

const Autorretrato: React.FC = () => {
  const f = useCurrentFrame();
  const b = m("autorretrato", "brinquedo!");
  if (f < b) {
    return (
      <AbsoluteFill>
        <Retrato cam={{ position: [0, 1.45, 1.6], target: [0, 1.28, 0], fov: 40 }} morphs={rosto("autorretrato", f, { smile: 1, squint: 0.4 })} />
        <PopupBebe t={f - m("autorretrato", "O") + 4} x={720} y={330} estica={anda(f, m("autorretrato", "vai"), b)} />
      </AbsoluteFill>
    );
  }
  const k = anda(f, b + 3, b + 14);
  return (
    <AbsoluteFill style={{ background: PET }}>
      <div style={{ position: "absolute", left: 130, top: 360, width: 820, height: 1040, background: "#fbfaf6", borderRadius: 10, transform: `rotate(${-3 * k}deg) scale(${mix(1.12, 1, k)})`, boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 740, height: 820, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -170, top: -290, width: 1080, height: 1920 }}>
            <Retrato cam={{ ...CAM_PP, position: [0, 1.5, 1.3] }} morphs={{ smile: 1, open: 0.6, squint: 0.6 }} />
          </div>
        </div>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: clique(f - b) }} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const q = m("cta", "NARIZ");
  const k = anda(f, 4, 20);
  return (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.1, 1.5, 2.4], target: [-0.1, 1.45, 0], fov: 40 }} skate>
        <ZecaPorta22 pos={[-0.1, 0, 0]} rotY={0} morphs={rosto("cta", f, { smile: 1 })}
          ik={{ "hand.L": { target: [0.3, mix(0.9, 1.18, k), 0.22], pole: [0.6, 0.9, -0.2] }, "hand.R": { target: [-0.32, mix(0.9, 1.05, k), 0.3], pole: [-0.6, 1.0, -0.2] } }} />
      </Studio>
      <Polaroide t={f - 6} x={660} y={800} w={240} rot={8}><FotoVolei chega={0} /></Polaroide>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={f - 2} x={160} y={1080} w={760} digitado={anda(f, q, q + 22)} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, N("fecho"));
  return (
    <AbsoluteFill>
      <Studio cam={{ position: [-0.02, 1.2, mix(4.15, 4.5, k)], target: [-0.02, 1.05, 0], fov: 42 }}>
        <BelEstudio tala camera={false} morphs={{ smile: 1, blink: pisca(f) }} />
        <LupaDePe pos={[0.5, 0, 0.15]} rotY={-0.3} lente={[0.42, 1.45, 0.35]} polo={[0.6, 1.0, -0.3]} morphs={rosto("fecho", f, { smile: 1 })} />
        <ZecaPorta22 pos={[-0.62, 0, -0.45]} rotY={0.25} morphs={{ smile: 1, blink: pisca(f + 9, 3) }} />
        <SkateChao pos={[-0.95, 0, -0.1]} rotY={1.2} />
      </Studio>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "mao-unica": MaoUnica, "septo": Septo, "bolada": Bolada, "spray": Spray, "nao-so-formato": NaoSoFormato,
  "por-dentro": PorDentro, "zeca-formato": ZecaFormato, "bel-gosta": BelGosta, "tala": Tala, "mas": Mas,
  "autorretrato": Autorretrato, "cta": Cta, "fecho": Fecho,
};
