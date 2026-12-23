// Ep. 21: as 15 cenas faladas (04c-plano-direcao.md), montadas com as peças da modelagem (Cenas21, Coracao21, Perna21, Adesivos21).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { AroJanela } from "../hernia12/Adesivos12";
import { LupaDePe } from "../joelho11/Cenas11";
import { Capa, ChamadaLarga } from "../lote/extras";
import { LANG } from "../lote/lang";
import { anda, FPS, Popup, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { CartaoDividido, CoracaoMini, FaixaObra, Marcador, RemedioTenis, Tubinho } from "./Adesivos21";
import { BRACOS_ABERTOS, Cancela, Carrinho, daNena, MAO_NO_PEITO, MAOS_NAS_COXAS, MESINHA, NenaPoltrona, PipoSala, Sala21, TAPINHA } from "./Cenas21";
import { C21, CoracaoMaquete, pontoDA, U_ESTREITO, U_PONTE, type EstadoCoracao } from "./Coracao21";
import { EP, type Id } from "./falas";
import { usePernaNaNena, type EstadoPerna } from "./Perna21";
import { T } from "./text";

type Ik = Record<string, { target: V3; pole?: V3 }>;
const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);
const SEM_BALAO = ["balloon", "ov_", "bib"];

const OLHO_NENA = daNena([0, 1.2, 0])[1];
const PIPO_POS: V3 = [0.62, 0, 0.0];
const APONTA: Ik = { "hand.R": { target: [0.0, 0.6, 0.22], pole: [-0.45, 0.5, 0.05] } };

const Sala: React.FC<{ cam: Cam; children?: React.ReactNode; mesinha?: boolean }> = ({ cam, children, mesinha }) => <Palco cam={cam}><Sala21 mesinha={mesinha} />{children}</Palco>;

/** CAPA: Vó com a mão no peito, Pipo aponta a perna dela. */
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const a: Cam = { position: [0.26, 1.0, 3.4], target: [0.23, 0.9, 0.0], fov: 37 };
  const b: Cam = { position: [0.22, 1.0, 3.2], target: [0.2, 0.88, 0.0], fov: 36 };
  return (
    <AbsoluteFill>
      <Sala cam={mixCam(a, b, anda(f, 36, N("gancho") - 10))} mesinha={false}>
        <NenaPoltrona ik={MAO_NO_PEITO} morphs={{ smile: 0.5, browUp: 0.3, blink: f < 30 ? 0 : pisca(f, 7) }} />
        <PipoSala pos={PIPO_POS} rotY={-1.05} ik={APONTA} morphs={rosto("gancho", f, { wide: 1, browUp: 0.7, smile: 0.1, blink: f < 36 ? 0 : pisca(f) })} />
      </Sala>
      <Capa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

const NenaTambem: React.FC = () => {
  const f = useCurrentFrame();
  const t = m("nena-tambem", "foi");
  const k = anda(f, 6, 18) - anda(f, t, t + 14);
  const hand: V3 = [mix(-0.06, -0.12, k), mix(0.93, 1.16, k), mix(0.2, 0.1, k)];
  return (
    <AbsoluteFill>
      <Sala cam={{ position: [0.05, OLHO_NENA, mix(0.98, 0.92, anda(f, 0, N("nena-tambem")))], target: [0.0, OLHO_NENA - 0.08, 0.0], fov: 36 }}>
        <NenaPoltrona ik={{ "hand.R": { target: hand, pole: [-0.5, 0.75, 0.05] }, "hand.L": MAOS_NAS_COXAS["hand.L"] }} morphs={rosto("nena-tambem", f, { smile: 1, squint: 0.35, cheeks: 0.6 })} />
      </Sala>
    </AbsoluteFill>
  );
};

const pE = pontoDA(U_ESTREITO);
const camAperto = (d: number, fov: number, dir: V3): Cam => {
  const v = new THREE.Vector3(...dir).normalize().multiplyScalar(d);
  return { position: [pE[0] + v.x, pE[1] + v.y, pE[2] + v.z], target: pE, fov };
};
const orbita = (ang: number, elev: number, d: number, alvo: V3 = [0, 0.01, 0], fov = 40): Cam => ({
  position: [alvo[0] + d * Math.sin(ang) * Math.cos(elev), alvo[1] + d * Math.sin(elev), alvo[2] + d * Math.cos(ang) * Math.cos(elev)], target: alvo, fov,
});
const pP = pontoDA(U_PONTE);
const camPonte: Cam = (() => {
  const c = new THREE.Vector3(...C21.aortaPonte).add(new THREE.Vector3(...pP)).multiplyScalar(0.5);
  const n = c.clone().normalize();
  return { position: [c.x + n.x * 0.34 + 0.06, c.y + n.y * 0.34 + 0.09, c.z + n.z * 0.34], target: [c.x, c.y, c.z], fov: 38 };
})();

const SoMaquete: React.FC<{ e: EstadoCoracao; cam: Cam; children?: React.ReactNode }> = ({ e, cam, children }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
    <Palco cam={cam} forca={1.1}><CoracaoMaquete {...e} /></Palco>
    {children}
  </AbsoluteFill>
);

const Problema: React.FC = () => {
  const f = useCurrentFrame();
  const c = m("problema", "quase");
  const fase = (f / 60) % 1;
  if (f < c) {
    const k = anda(f, 0, c);
    return (
      <SoMaquete e={{ estreito: 1, fluxo: 1, fase, destaque: 0.5 * anda(f, m("problema", "artérias"), m("problema", "artérias") + 12) }} cam={orbita(mix(-0.75, 0.15, k), mix(0.45, 0.3, k), mix(0.66, 0.5, k))}>
        <Etapa texto={tx.etapa1} />
      </SoMaquete>
    );
  }
  return (
    <SoMaquete e={{ estreito: 1, fluxo: 1, fase, destaque: 0.6 }} cam={camAperto(mix(0.135, 0.12, anda(f, c, N("problema"))), 34, [0.8, 0.2, 1])}>
      <FaixaObra t={f - c - 6} x={110} y={420} texto={tx.obra} />
      <Chamada texto={tx.problema} o={some(f, c)} />
      <Etapa texto={tx.etapa1} />
    </SoMaquete>
  );
};

const PipoStent: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SoMaquete e={{ estreito: 1, fluxo: 1, fase: (f / 60) % 1 }} cam={camAperto(0.165, 34, [0.35, 0.25, 1])}>
      <Popup id="pipo_v3" morphs={rosto("pipo-stent", f, { smile: 1, browUp: 0.5 })} f={f} entra={2} alvoY={1.47} hide={SEM_BALAO} esq={680} topo={300} D={330} />
      <Tubinho t={f - m("pipo-stent", "tubinho")} x={620} y={660} w={230} />
    </SoMaquete>
  );
};

const Diferenca: React.FC = () => {
  const f = useCurrentFrame();
  const p = m("diferenca", "Pra");
  return (
    <AbsoluteFill>
      <CartaoDividido rotDentro={tx.rotDentro} rotFora={tx.rotFora} stent={anda(f, m("diferenca", "abre"), p)} desvio={anda(f, p, m("diferenca", "desvio"))} foco={f < p ? 0 : 1} />
      <ChamadaLarga texto={tx.diferenca} o={some(f, m("diferenca", "vó"))} s={0.8} />
      <Etapa texto={tx.etapa2} />
    </AbsoluteFill>
  );
};

const Ponte: React.FC = () => {
  const f = useCurrentFrame();
  const fora = m("ponte", "por");
  const cresce = anda(f, m("ponte", "ponte"), fora);
  const k = anda(f, fora, N("ponte"));
  return (
    <SoMaquete e={{ estreito: 1, ponte: cresce, fluxo: f >= fora ? some(f, fora) : 0, fase: ((f - fora) / 55 + 1) % 1, pulso: anda(f, fora + 14, fora + 40) }}
      cam={mixCam(camPonte, { position: [camPonte.position[0] + 0.05, camPonte.position[1] - 0.03, camPonte.position[2]], target: camPonte.target, fov: 36 }, k)}>
      <Chamada texto={tx.ponte} o={some(f, m("ponte", "ponte"))} />
    </SoMaquete>
  );
};

/** Perna direita da Nena dentro da lente (pele translúcida só ali). */
const LentePerna: React.FC<{ cam: Cam; e: EstadoPerna; children?: React.ReactNode }> = ({ cam, e, children }) => {
  const { prende, Pecas } = usePernaNaNena();
  return (
    <AbsoluteFill>
      <Palco cam={cam}><Sala21 mesinha={false} /><NenaPoltrona ik={MAOS_NAS_COXAS} morphs={{ smile: 0.4 }} /></Palco>
      <AbsoluteFill style={{ clipPath: "circle(380px at 540px 850px)" }}>
        <Palco cam={cam} forca={1.1}>
          <Sala21 mesinha={false} />
          <NenaPoltrona ik={MAOS_NAS_COXAS} bodyOpacity={0.12} onPosed={prende} />
          <Pecas {...e} />
        </Palco>
      </AbsoluteFill>
      <AroJanela cx={540} cy={850} r={380} />
      {children}
    </AbsoluteFill>
  );
};
const PERNA = daNena([-0.108, 0.5, 0.25]);
const camPerna = (y: number, z = 1.0): Cam => ({ position: [0.32, y + 0.23, z], target: [PERNA[0], y, 0.22], fov: 40 });

const DeOnde: React.FC = () => {
  const f = useCurrentFrame();
  const peito = m("de-onde", "peito"), braco = m("de-onde", "braço..."), corte = m("de-onde", "a");
  if (f < corte) {
    return (
      <AbsoluteFill>
        <Sala cam={{ position: [0.0, 0.62, 2.0], target: [0.0, 0.5, 0.0], fov: 40 }}><NenaPoltrona morphs={{ smile: 0.6, blink: pisca(f, 7) }} /></Sala>
        <Marcador t={f - peito} x={540} y={700} texto={tx.rotPeito} />
        <Marcador t={f - braco} x={760} y={830} texto={tx.rotBraco} />
        <Marcador t={f - m("de-onde", "ou") + 4} x={430} y={1130} texto={tx.rotPerna} lado={-1} />
        <Etapa texto={tx.etapa3} />
      </AbsoluteFill>
    );
  }
  const k = anda(f, corte, N("de-onde"));
  return (
    <LentePerna cam={camPerna(mix(0.34, 0.24, k), 1.02)} e={{ safena: anda(f, corte, m("de-onde", "safena")), ossos: 0.55 }}>
      <Chamada texto={tx["de-onde"]} o={some(f, corte)} />
      <Etapa texto={tx.etapa3} />
    </LentePerna>
  );
};

const PipoMedo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <LentePerna cam={camPerna(0.27)} e={{ safena: 1, ossos: 0.55 }}>
      <Popup id="pipo_v3" morphs={rosto("pipo-medo", f, { browSad: 0.9, smile: 0, wide: 0.4 })} f={f} entra={2} alvoY={1.47} hide={SEM_BALAO} esq={700} topo={260} D={320} />
    </LentePerna>
  );
};

const Reserva: React.FC = () => {
  const f = useCurrentFrame();
  const r = m("reserva", "reserva"), o = m("reserva", "Outros"), c = m("reserva", "assumem");
  if (f < c + 6) {
    return (
      <LentePerna cam={camPerna(0.27)} e={{ safena: 1, ossos: 0.5, apaga: anda(f, r - 8, r + 8), sai: 0.75 * anda(f, r + 8, o + 14), profundas: anda(f, o, o + 14) }}>
        <Chamada texto={tx.reserva} o={some(f, r)} />
      </LentePerna>
    );
  }
  const k = anda(f, c + 6, N("reserva") - 4);
  return (
    <AbsoluteFill>
      <Sala cam={{ position: [0.05, mix(0.7, 0.82, k), 1.75], target: [0.0, mix(0.55, 0.72, k), 0.0], fov: 40 }}>
        <NenaPoltrona morphs={{ smile: 0.8, blink: pisca(f, 7) }} />
      </Sala>
      <CoracaoMini t={f - c - 8} x={mix(380, 485, k)} y={mix(1150, 930, k)} w={120} brilho={k} />
    </AbsoluteFill>
  );
};

const Vizinho: React.FC = () => {
  const f = useCurrentFrame();
  const tapa = Math.max(0, Math.sin((Math.min(f, 36) / 36) * Math.PI * 3)) * 0.05;
  return (
    <AbsoluteFill>
      <Sala cam={{ position: [0.15, 0.8, mix(1.55, 1.45, anda(f, 0, N("vizinho")))], target: [0.0, 0.66, 0.0], fov: 40 }}>
        <NenaPoltrona ik={{ "hand.R": { target: [-0.1, 0.755 + tapa, 0.3], pole: [-0.45, 0.8, -0.1] }, "hand.L": TAPINHA["hand.L"] }} morphs={rosto("vizinho", f, { smile: 1, squint: 0.4, cheeks: 0.8 })} />
      </Sala>
      <CoracaoMini t={f - m("vizinho", "vizinho")} x={780} y={640} />
    </AbsoluteFill>
  );
};

const Mas: React.FC = () => {
  const f = useCurrentFrame();
  const r = m("mas", "remédio");
  if (f < r) {
    const k = anda(f, 0, 24);
    return (
      <AbsoluteFill>
        <Sala cam={mixCam({ position: [0.0, 0.95, 2.7], target: [0.0, 0.75, 0.0], fov: 44 }, { position: [-0.36, 1.0, 3.45], target: [-0.36, 0.84, 0.0], fov: 44 }, k)}>
          <NenaPoltrona morphs={{ smile: 0.3, blink: pisca(f, 7) }} />
          <LupaDePe pos={[-0.66, 0, 0.32]} rotY={0.35} morphs={rosto("mas", f, { smile: 0.3, browUp: 0.2 })} ik={{ "hand.L": { target: [0.25, 1.05, 0.3], pole: [0.5, 0.9, -0.2] } }} />
        </Sala>
        <Etapa texto={tx.etapa4} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(10px) brightness(.7)" }}><Sala cam={{ position: [0.1, 0.95, 2.6], target: [0.0, 0.65, 0.0], fov: 44 }}><NenaPoltrona /></Sala></AbsoluteFill>
      <RemedioTenis t={f - r} remedio={tx.remedio} caminhada={tx.caminhada} />
      <Etapa texto={tx.etapa4} />
    </AbsoluteFill>
  );
};

const MAQ: V3 = [MESINHA.x, MESINHA.topo + 0.135, MESINHA.z];
const PipoCarrinho: React.FC = () => {
  const f = useCurrentFrame();
  const c = m("pipo-carrinho", "Posso");
  if (f < c) {
    return (
      <AbsoluteFill>
        <Sala cam={{ position: [MAQ[0] - 0.1, 0.95, MAQ[2] + mix(1.42, 1.34, anda(f, 0, c))], target: [MAQ[0], 0.7, MAQ[2] - 0.25], fov: 40 }} mesinha>
          <group position={MAQ} rotation={[0, -0.5, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow><cylinderGeometry args={[0.1, 0.11, 0.03, 32]} /><meshStandardMaterial color="#e7f2f3" /></mesh>
            <mesh position={[0, -0.075, 0]}><cylinderGeometry args={[0.012, 0.012, 0.07, 12]} /><meshStandardMaterial color="#cfd9e0" /></mesh>
            <CoracaoMaquete estreito={1} ponte={1} />
          </group>
          <PipoSala pos={[MAQ[0] + 0.05, 0, MAQ[2] - 0.42]} rotY={0} morphs={rosto("pipo-carrinho", f, { smile: 1, wide: 0.6, browUp: 0.6 })}
            ik={{ "hand.R": { target: [-0.09, 0.5, 0.28], pole: [-0.4, 0.6, -0.2] }, "hand.L": { target: [0.12, 0.47, 0.3], pole: [0.4, 0.6, -0.2] } }} />
          <Carrinho position={[MAQ[0] - 0.17, MESINHA.topo, MAQ[2] - 0.12]} rotation={[0, 0.4, 0]} escala={0.6} />
        </Sala>
      </AbsoluteFill>
    );
  }
  const curva = new THREE.CatmullRomCurve3(C21.ponte.map((p) => new THREE.Vector3(...p)));
  const u = mix(0.22, 0.6, anda(f, c, N("pipo-carrinho") - 6));
  const p = curva.getPointAt(u), n = p.clone().normalize();
  const pos: V3 = [p.x + n.x * 0.006, p.y + n.y * 0.006, p.z + n.z * 0.006];
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), curva.getTangentAt(u)));
  const barra = new THREE.Vector3(...C21.ponte[20]);
  const bn = barra.clone().normalize();
  const alvo = curva.getPointAt(0.5).lerp(barra, 0.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
      <Palco cam={{ position: [alvo.x + 0.19, alvo.y + 0.09, alvo.z + 0.19], target: alvo.toArray() as V3, fov: 38 }} forca={1.1}>
        <CoracaoMaquete estreito={1} ponte={1} />
        <Carrinho position={pos} rotation={[e.x, e.y, e.z]} escala={0.18} />
        <Cancela position={[barra.x + bn.x * 0.006, barra.y + bn.y * 0.006, barra.z + bn.z * 0.006]} rotY={0.6} texto={tx.placaPedagio} escala={0.2} />
      </Palco>
    </AbsoluteFill>
  );
};

const ABRACO: Ik = { "hand.L": { target: [0.3, 0.97, 0.42], pole: [0.6, 0.7, -0.1] }, "hand.R": MAOS_NAS_COXAS["hand.R"] };
const PIPO_ABRACO: V3 = [0.4, 0, 0.36];
const CAM_ABRACO: Cam = { position: [0.3, 0.85, 2.9], target: [0.2, 0.68, 0.1], fov: 40 };
const Placa: React.FC<{ texto: string; o: number }> = ({ texto, o }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "#0b3a40", background: "#fff", border: "10px solid #0b3a40", borderRadius: 20, padding: "8px 44px" }}>{texto}</div>
  </div>
);

const Pedagio: React.FC = () => {
  const f = useCurrentFrame();
  const a = m("pedagio", "abraço!");
  const c = m("pedagio", "Mas");
  if (f < c) {
    return (
      <AbsoluteFill>
        <Sala cam={{ position: [0.1, 0.75, 2.1], target: [0.05, 0.64, 0.0], fov: 40 }}>
          <NenaPoltrona ik={BRACOS_ABERTOS} morphs={rosto("pedagio", f, { smile: 1 })} />
        </Sala>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Sala mesinha={false} cam={mixCam(CAM_ABRACO, { ...CAM_ABRACO, position: [0.29, 0.84, 2.72] }, anda(f, c, N("pedagio")))}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={rosto("pedagio", f, { smile: 1, squint: 0.3, cheeks: 0.8 })} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={{ smile: 1, blink: f < a ? pisca(f) : 0.8 }} />
      </Sala>
      <Placa texto={tx.placaPedagio} o={some(f, m("pedagio", "pedágio"))} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const q = m("cta", "PONTE");
  const k = anda(f, 2, 18);
  return (
    <AbsoluteFill>
      <Sala mesinha={false} cam={CAM_ABRACO}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={{ smile: 1, blink: pisca(f, 7) }} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={rosto("cta", f, { smile: 1, browUp: 0.4 })} ik={{ "hand.R": { target: [mix(-0.15, -0.24, k), mix(0.6, 1.0, k), 0.14], pole: [-0.5, 0.7, -0.2] } }} />
      </Sala>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={f - 2} x={160} y={1040} w={760} digitado={anda(f, q, q + 22)} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, N("fecho"));
  return (
    <AbsoluteFill>
      <Sala mesinha={false} cam={{ position: [-0.07, 0.65, mix(4.0, 4.3, k)], target: [-0.07, 0.92, 0.0], fov: 46 }}>
        <NenaPoltrona morphs={{ smile: 1, blink: pisca(f, 7) }} />
        <PipoSala pos={[0.62, 0, 0.15]} rotY={-0.4} morphs={{ smile: 1, blink: pisca(f) }} />
        <LupaDePe pos={[-0.68, 0, 0.3]} rotY={0.3} morphs={rosto("fecho", f, { smile: 1 })} />
      </Sala>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "nena-tambem": NenaTambem, "problema": Problema, "pipo-stent": PipoStent, "diferenca": Diferenca, "ponte": Ponte,
  "de-onde": DeOnde, "pipo-medo": PipoMedo, "reserva": Reserva, "vizinho": Vizinho, "mas": Mas, "pipo-carrinho": PipoCarrinho,
  "pedagio": Pedagio, "cta": Cta, "fecho": Fecho,
};
