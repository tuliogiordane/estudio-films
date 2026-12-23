// Ep. 11: as 15 cenas faladas (04c-plano-direcao.md). Consultório com maca, salão, corredor, pista-régua e ossos.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { type Pose } from "../../brand/Cast3D";
import { autoBlink } from "../../brand/expressions";
import { AroJanela } from "../hernia12/Adesivos12";
import { Capa, ChamadaLarga, Lupa2D } from "../lote/extras";
import { anda, FPS, Popup, some } from "../lote/montagem";
import { LANG } from "../lote/lang";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { clamp01, mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { BrilhoRobo, CartaoVisto, Comprimido, Confete, Faixa, IconeLimite, PlacaRegua } from "./Adesivos11";
import { Consultorio, Corredor, daNenaMaca, LupaDePe, MAO_NO_JOELHO, NenaAndador, NenaDePe, NenaNaMaca, PASSO, PistaRegua, REGUA, Salao } from "./Cenas11";
import { EP, type Id } from "./falas";
import { JoelhoDesmontado, useJoelhoNaPerna, type EstadoJoelho } from "./Joelho";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);
const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
const JOELHO_W = daNenaMaca([-0.108, 0.66, 0.3]);
const CAM = {
  capa: { position: [0.35, 0.98, 1.9], target: [0.02, 1.15, 0], fov: 42 } as Cam,
  maca: { position: [0.15, 1.05, 1.45], target: [0.03, 0.9, 0], fov: 40 } as Cam,
  perfil: { position: [JOELHO_W[0] - 0.85, JOELHO_W[1] + 0.02, JOELHO_W[2] + 0.02], target: JOELHO_W, fov: 30 } as Cam,
  salao: { position: [0.05, 0.45, 2.15], target: [0.05, 0.95, 0], fov: 50 } as Cam,
  ossos: { position: [0, 0, 3.3], target: [0, 0, 0], fov: 40 } as Cam,
  pontas: { position: [0, 0, 1.7], target: [0, 0, 0], fov: 38 } as Cam,
};

/** Passinho contínuo entre as fases a → b → c → a (`t` em ciclos). */
const passo = (t: number): Pose => {
  const F = [PASSO.a, PASSO.b, PASSO.c];
  const x = ((t % 1) + 1) % 1 * 3, i = Math.floor(x), k = x - i, s = k * k * (3 - 2 * k);
  const A = F[i] as Record<string, V3>, B = F[(i + 1) % 3] as Record<string, V3>;
  const out: Record<string, V3> = {};
  for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[n] ?? [0, 0, 0], b = B[n] ?? [0, 0, 0];
    out[n] = [mix(a[0], b[0], s), mix(a[1], b[1], s), mix(a[2], b[2], s)];
  }
  return out as Pose;
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam(CAM.capa, { position: [0.33, 0.98, 1.82], target: [0.02, 1.14, 0], fov: 42 }, anda(f, 30, N("gancho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}><Consultorio /><NenaNaMaca morphs={rosto("gancho", f, { browSad: 0.8, browUp: 0.4, smile: 0, frown: 0.2, lookRight: 0.2, blink: f < 36 ? 0 : pisca(f) })} ik={MAO_NO_JOELHO} pose={{ head: [8, 0, 0] }} /></Palco>
      <Capa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

const Lista: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, 40);
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ ...CAM.salao, position: [-0.12, 0.45, 2.15], target: [-0.08, 0.95, 0] }, CAM.salao, k)}>
        <Salao />
        <NenaDePe pos={[-0.28, 0, 0]} rotY={0.3} morphs={{ smile: 0.8, browUp: 0.5, blink: pisca(f) }} />
        <LupaDePe pos={[mix(1.0, 0.36, k), 0, 0.05]} rotY={-0.35} morphs={rosto("lista", f, { smile: 0.8 })} />
      </Palco>
      <CartaoVisto t={f - m("lista", "lista")} x={540} y={1120} texto={tx.cartaoDanca} />
    </AbsoluteFill>
  );
};

const Antes: React.FC = () => {
  const f = useCurrentFrame();
  const nao = m("antes", "não");
  return (
    <AbsoluteFill>
      <Palco cam={CAM.maca}><Consultorio /><NenaNaMaca morphs={rosto("antes", f, { browSad: 0.9, frown: 0.3, smile: 0, blink: pisca(f) })} ik={MAO_NO_JOELHO} pose={{ head: [8, 0, 0] }} /></Palco>
      <Comprimido t={f - m("antes", "remédio")} x={230} y={480} murcha={anda(f, nao, nao + 14)} />
      <Faixa t={f - m("antes", "fisioterapia")} x={850} y={480} murcha={anda(f, nao, nao + 14)} />
    </AbsoluteFill>
  );
};

/** A lente (cabo sai pela borda) para na frente do joelho; a perna balança só no joelho. */
const Cartilagem: React.FC = () => {
  const f = useCurrentFrame();
  const joelhoR = 88 - 22 * (1 - Math.cos((Math.PI * 2 * Math.max(0, f - 30)) / 90));
  const k = anda(f, 0, 20);
  const x = mix(1200, 540, k), y = mix(1200, 920, k);
  const { prende, Ossos } = useJoelhoNaPerna();
  return (
    <AbsoluteFill>
      <Palco cam={CAM.perfil}><Consultorio /><NenaNaMaca joelhoR={joelhoR} morphs={{ browSad: 0.4 }} /></Palco>
      <AbsoluteFill style={{ clipPath: `circle(${330}px at ${x}px ${y}px)` }}>
        <Palco cam={CAM.perfil} forca={1.1}>
          <Consultorio />
          <NenaNaMaca joelhoR={joelhoR} bodyOpacity={0.12} onPosed={prende} />
          <Ossos gasta={1} />
        </Palco>
      </AbsoluteFill>
      <Lupa2D x={x} y={y} r={336} ang={62} aro={false} />
      <AroJanela cx={x} cy={y} r={330} />
      <ChamadaLarga texto={tx.cartilagem} o={some(f, m("cartilagem", "cartilagem"))} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

const Ossos: React.FC<{ e: EstadoJoelho; cam?: Cam; children?: React.ReactNode }> = ({ e, cam = CAM.ossos, children }) => (
  <AbsoluteFill>
    <Palco cam={cam}><JoelhoDesmontado e={e} escala={6} /></Palco>
    {children}
  </AbsoluteFill>
);

const Surpresa: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("surpresa", "Só");
  if (f < corte) return <Ossos e={{ gasta: 1, separa: anda(f, 8, corte - 16) }}><Etapa texto={tx.etapa2} /></Ossos>;
  return (
    <Ossos e={{ gasta: 1, separa: 1, solta: anda(f, corte + 6, N("surpresa") - 8) }} cam={CAM.pontas}>
      <Chamada texto={tx.surpresa} o={some(f, corte)} />
      <Etapa texto={tx.etapa2} />
    </Ossos>
  );
};

const Pecas: React.FC = () => {
  const f = useCurrentFrame();
  const p = m("pecas", "plástico");
  const clique = m("pecas", "deslizar");
  const e: EstadoJoelho = {
    gasta: 1, separa: 1, solta: 1,
    capas: anda(f, m("pecas", "metal"), m("pecas", "pontas") + 14),
    plastico: anda(f, p, clique - 18),
    fecha: anda(f, clique - 12, clique),
    pulso: f >= clique ? clamp01((f - clique) / 16) : 0,
  };
  return (
    <Ossos e={e} cam={mixCam({ ...CAM.pontas, position: [0, 0, 1.78] }, CAM.pontas, anda(f, 0, p))}>
      <Chamada texto={tx.pecas} o={some(f, p)} />
      <Etapa texto={tx.etapa2} />
    </Ossos>
  );
};

const Bionica: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.1, 1.16, 1.02], target: [0.05, 1.12, 0], fov: 36 }}><Consultorio /><NenaNaMaca morphs={rosto("bionica", f, { smile: 1, cheeks: 1, squint: 0.5 })} ik={MAO_NO_JOELHO} /></Palco>
      <BrilhoRobo t={f - m("bionica", "biônica")} x={920} y={800} />
    </AbsoluteFill>
  );
};

/** Primeiros passos no corredor: começa nos pés e sobe até o rosto. */
const Andador: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 18, N("andador") - 20);
  const z = mix(-0.12, 0.1, f / N("andador"));
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [0.55, 0.2, 1.6], target: [0.02, 0.26, 0.2], fov: 42 }, { position: [0.42, 1.2, 2.5], target: [0.14, 0.9, 0], fov: 44 }, k)}>
        <Corredor />
        <NenaAndador pos={[0, 0, z]} pose={passo(f / 36)} morphs={{ smile: 0.6, browUp: 0.3, blink: pisca(f) }} />
        <LupaDePe pos={[0.5, 0, -0.55]} rotY={-0.2} morphs={rosto("andador", f, { smile: 0.6 })} />
      </Palco>
      <Chamada texto={tx.andador} o={some(f, m("andador", "anda"))} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** Anda pela régua com o andador: SEMANAS; em "Recuperação" abre até o salão: MESES. */
const Tempo: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("tempo", "Recuperação");
  const A = f < corte;
  const x = A ? mix(0.25, 1.35, anda(f, 0, corte)) : mix(2.5, 4.0, anda(f, corte, N("tempo") - 6));
  const cam: Cam = A
    ? { position: [x, 0.6, 2.7], target: [x, 0.62, 0], fov: 46 }
    : mixCam({ position: [1.8, 1.4, 3.6], target: [3.3, 0.65, 0], fov: 46 }, { position: [2.6, 1.35, 3.4], target: [3.9, 0.65, 0], fov: 46 }, anda(f, corte, N("tempo")));
  const sem = m("tempo", "semanas");
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <PistaRegua acende={anda(f, sem - 10, sem + 8)} meses={A ? 0 : anda(f, m("tempo", "meses") - 10, m("tempo", "meses"))} />
        <group position={[REGUA.x1 + 1.2, 0, 0]}><Salao luzes lateral={false} /></group>
        <NenaAndador pos={[x, 0, 0]} rotY={Math.PI / 2} pose={passo(f / 36)} morphs={{ smile: 0.7, blink: pisca(f) }} />
      </Palco>
      {A && <PlacaRegua x={190} y={1150} texto={tx.reguaSemanas} acesa={f >= sem} />}
      {!A && <PlacaRegua x={830} y={1150} texto={tx.reguaMeses} acesa={f >= m("tempo", "meses")} />}
      {A ? <Chamada texto={tx.tempo} o={some(f, m("tempo", "3"))} /> : <Chamada texto={tx.tempoTotal} o={some(f, corte)} />}
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

const Mas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [0.05, 1.3, 2.75], target: [0.05, 1.3, 0], fov: 46 }, { position: [0.05, 1.3, 2.62], target: [0.05, 1.3, 0], fov: 46 }, anda(f, 0, N("mas")))}>
        <Salao />
        <NenaDePe pos={[-0.3, 0, 0]} rotY={0.3} morphs={{ browUp: 0.3, oh: 0.2, blink: pisca(f) }} />
        <LupaDePe pos={[0.38, 0, 0]} rotY={-0.35} morphs={rosto("mas", f, { smile: 0.35, browSad: 0.2 })} />
      </Palco>
      <IconeLimite t={f - m("mas", "pular")} x={340} y={450} tipo="salto" traco={anda(f, m("mas", "pular") + 8, m("mas", "pular") + 20)} />
      <IconeLimite t={f - m("mas", "correr")} x={740} y={450} tipo="corrida" traco={anda(f, m("mas", "correr") + 8, m("mas", "correr") + 20)} />
      <ChamadaLarga texto={tx.mas} />
    </AbsoluteFill>
  );
};

/** Passinho lateral, os dois pés no chão. */
const Decisao: React.FC = () => {
  const f = useCurrentFrame();
  const a = m("decisao", "Pista");
  const s = f >= a ? Math.sin((f - a) / 6) : 0;
  const pose: Pose = { "thigh.R": [0, 0, -7 * Math.max(0, s)], "thigh.L": [0, 0, 7 * Math.max(0, -s)], spine: [0, 0, 2 * s] };
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [0.2, 0.35, 2.3], target: [0, 0.98, 0], fov: 46 }, { position: [0.18, 0.35, 2.12], target: [0, 0.98, 0], fov: 46 }, anda(f, 0, N("decisao")))}>
        <Salao /><NenaDePe pos={[0.04 * s, 0, 0]} morphs={rosto("decisao", f, { smile: 1, browUp: 0.4 })} pose={pose} />
      </Palco>
    </AbsoluteFill>
  );
};

/** Zeca pergunta pelo popup; a Nena vira a cabeça para ele. */
const Piada: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 6, 22);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.05, 1.3, 2.1], target: [0.0, 1.1, 0], fov: 40 }}>
        <Salao /><NenaDePe morphs={{ browUp: 0.6, smile: 0.3, lookRight: 0.6 * k, blink: pisca(f) }} pose={{ head: [0, -28 * k, 0], neck: [0, -8 * k, 0] }} />
      </Palco>
      <Popup id="zeca_v3" f={f} entra={0} alvoY={2.68} dist={1.75} hide={SEM_SKATE} morphs={rosto("piada", f, { smile: 0.8, browUp: 0.6 })} topo={420} />
    </AbsoluteFill>
  );
};

const Resposta: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, m("resposta-piada", "Até"), N("resposta-piada") - 4);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.9, 2.3, 2.0], target: [0, 0.6, 0], fov: 42 }}>
        <Salao /><NenaAndador rotY={mix(0.3, 1.3, k)} pose={passo(f / 36)} morphs={rosto("resposta-piada", f, { smile: 1, cheeks: 0.8, squint: 0.3 })} />
      </Palco>
      <Confete t={f - m("resposta-piada", "aposentar")} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const q = m("cta", "JOELHO");
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 1.4, 3.6], target: [0, 1.0, 0], fov: 46 }}><Salao /></Palco>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={f - 2} x={160} y={340} w={760} digitado={anda(f, q, q + 22)} texto={tx.digitado} />
      <Popup id="zeca_v3" f={f} entra={0} alvoY={2.68} dist={1.75} hide={SEM_SKATE} morphs={rosto("cta", f, { smile: 1, browUp: 0.4 })} esq={320} topo={620} D={440} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [0.18, 1.33, 2.95], target: [0.06, 1.0, -0.4], fov: 46 }, { position: [0.2, 1.37, 3.18], target: [0.06, 1.0, -0.4], fov: 46 }, anda(f, 0, N("fecho")))}>
        <Salao />
        {/* lupa sempre do lado DIREITO dela: do outro lado o braço cruzava o corpo e sumia no jaleco */}
        <LupaDePe pos={[0.42, 0, 0.2]} rotY={-0.15} morphs={rosto("fecho", f, { smile: 1 })} lente={[0.1 + 0.02 * Math.sin(f / 7), 1.02, 0.46]} polo={[-0.6, 0.5, -0.3]} />
        <NenaAndador pos={[-0.5, 0, -0.9]} rotY={0.35} morphs={{ smile: 1, blink: pisca(f) }} />
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "lista": Lista, "antes": Antes, "cartilagem": Cartilagem, "surpresa": Surpresa, "pecas": Pecas, "bionica": Bionica,
  "andador": Andador, "tempo": Tempo, "mas": Mas, "decisao": Decisao, "piada": Piada, "resposta-piada": Resposta, "cta": Cta, "fecho": Fecho,
};
