// Ep. 20: as 14 cenas faladas (04c-plano-direcao.md), montadas com as peças da modelagem (Cenas20, Garganta20, Adesivos20).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { AroJanela } from "../hernia12/Adesivos12";
import { LupaDePe } from "../joelho11/Cenas11";
import { Capa, Lupa2D } from "../lote/extras";
import { LANG } from "../lote/lang";
import { anda, FPS, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Labios } from "../amigdalas19/Garganta";
import { Sorvete } from "../amigdalas19/Adesivos19";
import { mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { CartaoAlerta, Casinha, Copo, EstrelasSono, Gelatina, Interrogacao, PaginaSete, Picole, Salgadinho, UltimaPagina } from "./Adesivos20";
import { Caderno3D, Consultorio20, doPipoMaca, doPipoSofa, LupaSofa, MaoLanterna, PipoMaca, PipoMesa, PipoSofa, Sala20, SalaCirurgia, ZecaBatente } from "./Cenas20";
import { EP, type Id } from "./falas";
import { BocaSaida, type EstadoBoca } from "./Garganta20";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);

const ROSTO_SOFA = doPipoSofa([0, 0.99, 0.05]);
const ROSTO_MACA = doPipoMaca([0, 0.99, 0.05]);
const CADERNO_COLO = doPipoSofa([0, 0.6, 0.2]);
const MAOS_CADERNO = { "hand.R": { target: [-0.12, 0.62, 0.22] as V3, pole: [-0.4, 0.55, -0.1] as V3 }, "hand.L": { target: [0.12, 0.62, 0.22] as V3, pole: [0.4, 0.55, -0.1] as V3 } };

const Casa: React.FC<{ cam: Cam; children?: React.ReactNode; mesinha?: boolean }> = ({ cam, children, mesinha }) => <Palco cam={cam}><Sala20 mesinha={mesinha} />{children}</Palco>;
const Papel: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#e8c48f" }}>{children}</AbsoluteFill>;
const lado = (ang: number, el: number, d: number, alvo: V3): Cam => ({ position: [alvo[0] + Math.sin(ang) * d, alvo[1] + el, alvo[2] + Math.cos(ang) * d], target: alvo, fov: 38 });

/** CAPA: Pipo no sofá com o caderno aberto; no quadro 30 um tilt curto do caderno ao rosto. */
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const a: Cam = { position: [ROSTO_SOFA[0] + 0.05, 1.75, 1.3], target: [ROSTO_SOFA[0], 0.95, -0.2], fov: 42 };
  const b: Cam = { position: [ROSTO_SOFA[0] + 0.03, 1.55, 1.22], target: [ROSTO_SOFA[0], 1.02, -0.2], fov: 40 };
  return (
    <AbsoluteFill>
      <Casa cam={mixCam(a, b, anda(f, 36, N("gancho") - 20))}>
        <PipoSofa morphs={rosto("gancho", f, { wide: 0.9, browSad: 0.5, browUp: 0.6, smile: 0, blink: f < 36 ? 0 : pisca(f) })} ik={MAOS_CADERNO} />
        <Caderno3D position={CADERNO_COLO} rotation={[0.35, 0, 0]} escala={0.9} />
      </Casa>
      <AbsoluteFill style={{ whiteSpace: "pre-line" }}><Capa texto={tx.gancho.replace(". ", ".\n")} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A: o caderno sobre a mesinha, a mão da Lupa fora do quadro fecha a capa. B: porta do consultório (tilt para cima). */
const Considerar: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("considerar", "Mas");
  if (f < corte) {
    const c = m("considerar", "cirurgia");
    return (
      <Papel>
        <PaginaSete titulo={tx.pipo} marca7={tx.regua7} rotulo={tx.tracinhos} tracinhos={7} regua={anda(f, 4, m("considerar", "número") + 14)} />
        <Lupa2D x={mix(1400, 800, anda(f, 2, 16) - anda(f, c, c + 14))} y={mix(1300, 1120, anda(f, 2, 16))} r={140} ang={40} />
      </Papel>
    );
  }
  const k = anda(f, corte, N("considerar"));
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [-0.2, 1.05, 3.45], target: [-0.25, 0.8, -0.5], fov: 42 }, { position: [-0.2, 1.12, 3.35], target: [-0.25, 1.05, -0.5], fov: 42 }, k)}>
        <Consultorio20 />
        <LupaDePe pos={[-0.3, 0, -0.1]} rotY={-0.25} morphs={rosto("considerar", f, { smile: 0.7 })} />
        <PipoMaca morphs={{ browUp: 0.5, lookRight: 0.5, blink: pisca(f) }} />
      </Palco>
      <Chamada texto={tx.considerar} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

/** Direção (do punho ao ponto da boca) para a lanterninha: a luz sai em +z do grupo. */
const mira = (de: V3, para: V3): V3 => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(para[0] - de[0], para[1] - de[1], para[2] - de[2]).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return [e.x, e.y, e.z];
};
const BOCA: V3 = [ROSTO_MACA[0], ROSTO_MACA[1] - 0.05, ROSTO_MACA[2] + 0.08];

/** A: a especialista confere as crises. B: a lanterninha (sem tocar). C: a família decide junto. */
const Consulta: React.FC = () => {
  const f = useCurrentFrame();
  const b = m("consulta", "examina"), c = m("consulta", "e");
  if (f < b) {
    const k = anda(f, 6, b - 6);
    return (
      <Papel>
        <PaginaSete titulo={tx.pipo} marca7={tx.regua7} rotulo={tx.tracinhos} tracinhos={7 * k} regua={k} />
        <Lupa2D x={mix(230, 810, k)} y={600} r={130} ang={62} />
      </Papel>
    );
  }
  if (f < c) {
    const k = anda(f, b, c);
    const mao: V3 = [BOCA[0] + 0.18, BOCA[1] - 0.09, BOCA[2] + 0.19];
    return (
      <AbsoluteFill>
        <Palco cam={{ position: [ROSTO_MACA[0] + 0.12, ROSTO_MACA[1] + 0.04, ROSTO_MACA[2] + mix(1.3, 1.25, k)], target: [ROSTO_MACA[0] + 0.04, ROSTO_MACA[1] - 0.1, ROSTO_MACA[2]], fov: 38 }}>
          <Consultorio20 />
          <PipoMaca morphs={{ open: anda(f, b - 2, b + 10), browUp: 0.5 }} />
          <MaoLanterna position={mao} rotation={mira(mao, BOCA)} />
        </Palco>
      </AbsoluteFill>
    );
  }
  const aceno = Math.sin(anda(f, m("consulta", "operar"), m("consulta", "operar") + 14) * Math.PI * 2);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [-0.1, 1.2, 2.9], target: [-0.1, 1.0, -0.3], fov: 42 }}>
        <Consultorio20 />
        <LupaDePe pos={[-0.38, 0, -0.1]} rotY={0.3} morphs={rosto("consulta", f, { smile: 0.8 })} pose={{ head: [6 * aceno, 8, 0] }} />
        <PipoMaca morphs={{ smile: 0.6, browUp: 0.4, blink: pisca(f) }} pose={{ head: [8 * aceno, -6, 0] }} />
      </Palco>
      <Chamada texto={tx.consulta} />
    </AbsoluteFill>
  );
};

const Medo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={mixCam({ position: [ROSTO_MACA[0], ROSTO_MACA[1] + 0.55, ROSTO_MACA[2] + 1.25], target: [ROSTO_MACA[0], ROSTO_MACA[1] - 0.22, ROSTO_MACA[2]], fov: 40 }, { position: [ROSTO_MACA[0], ROSTO_MACA[1] + 0.48, ROSTO_MACA[2] + 1.2], target: [ROSTO_MACA[0], ROSTO_MACA[1] - 0.22, ROSTO_MACA[2]], fov: 40 }, anda(f, 0, N("medo")))}>
        <Consultorio20 />
        <PipoMaca morphs={rosto("medo", f, { browSad: 0.8, smile: 0, lookDown: 0.3 })} />
      </Palco>
    </AbsoluteFill>
  );
};

/** A grua desce até o Pipo deitado; em "dorme", de cima, a luz baixa e os olhos fecham. */
const Anestesia: React.FC = () => {
  const f = useCurrentFrame();
  const d = m("anestesia", "dorme");
  if (f < d) {
    const k = anda(f, 0, d);
    return (
      <AbsoluteFill>
        <Palco cam={mixCam(lado(0.55, 1.45, 1.2, [0, 0.95, -0.2]), lado(0.4, 1.05, 0.98, [0, 0.95, -0.33]), k)} forca={0.95}>
          <SalaCirurgia />
          <PipoMesa morphs={{ blink: mix(0, 0.45, k), smile: 0.35 }} />
        </Palco>
        <Chamada texto={tx.anestesia} o={some(f, m("anestesia", "anestesia"))} />
        <Etapa texto={tx.etapa2} />
      </AbsoluteFill>
    );
  }
  const k = anda(f, d, d + 26);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 2.12, -0.55], target: [0, 0.9, -0.57], fov: 39 }} forca={mix(0.85, 0.68, k)}>
        <SalaCirurgia luz={mix(1, 0.4, k)} />
        <PipoMesa morphs={{ blink: mix(0.45, 1, k), smile: 0.35 }} />
      </Palco>
      <EstrelasSono t={f - d - 14} x={90} y={420} fase={(f - d) / 30} />
      <Chamada texto={tx.anestesia} />
      <Etapa texto={tx.etapa2} />
    </AbsoluteFill>
  );
};

const Boca: React.FC<EstadoBoca & { cam: Cam; children?: React.ReactNode }> = ({ cam, children, ...e }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>
    <AbsoluteFill style={{ clipPath: "circle(380px at 540px 800px)" }}>
      <Palco cam={cam}><BocaSaida {...e} /><Labios /></Palco>
    </AbsoluteFill>
    <AroJanela cx={540} cy={800} r={380} />
    {children}
  </AbsoluteFill>
);

/** A: dentro da lente as amígdalas saem pela boca, uma de cada vez. B: Pipo dormindo, pescoço limpo, casinha. */
const Como: React.FC = () => {
  const f = useCurrentFrame();
  const s = m("como", "saem") + 6, corte = m("como", "arranhão");
  if (f < corte) {
    const e = anda(f, s, s + 38), d = anda(f, s + 24, s + 62);
    return (
      <Boca cam={{ position: [0, 0.02, mix(1.98, 1.9, anda(f, 0, corte))], target: [0, -0.04, 0], fov: 44 }}
        saiE={e} saiD={d} acende={1 - anda(f, s + 30, s + 50)} loja={anda(f, s + 8, s + 62)} pulso={Math.sin(Math.PI * anda(f, s + 44, s + 70))}>
        <Chamada texto={tx.como} o={some(f, s)} />
      </Boca>
    );
  }
  const k = anda(f, corte, N("como"));
  return (
    <AbsoluteFill>
      <Palco cam={mixCam(lado(-0.5, 0.95, 1.05, [0, 0.95, -0.3]), lado(-0.5, 1.4, 1.35, [0, 0.95, -0.25]), k)} forca={0.95}>
        <SalaCirurgia />
        <PipoMesa morphs={{ blink: 1, smile: 0.35 }} />
      </Palco>
      <Casinha t={f - m("como", "Em")} x={820} y={420} />
      <Chamada texto={tx.como} />
    </AbsoluteFill>
  );
};

const Recuperacao: React.FC = () => {
  const f = useCurrentFrame();
  const b = m("recuperacao", "Beber");
  if (f < b) {
    const k = anda(f, 0, 30);
    return (
      <AbsoluteFill>
        <Casa cam={{ position: [0, mix(1.3, 0.95, k), 2.95], target: [0, mix(0.85, 0.55, k), 0], fov: 40 }}>
          <PipoSofa morphs={{ smile: 0, browSad: 0.6, squint: 0.3, blink: pisca(f) }} pose={{ head: [6, 0, 4] }} />
          <LupaSofa morphs={rosto("recuperacao", f, { smile: 0.6 })} />
        </Casa>
        <Etapa texto={tx.etapa3} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Casa cam={{ position: [ROSTO_SOFA[0], ROSTO_SOFA[1] + 0.03, ROSTO_SOFA[2] + 1.35], target: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.2, ROSTO_SOFA[2]], fov: 40 }}>
        <PipoSofa morphs={{ smile: 0.2 + 0.4 * anda(f, b + 14, b + 30), blink: pisca(f) }} />
      </Casa>
      <Copo t={f - b} x={840} y={820} nivel={anda(f, b + 4, N("recuperacao") - 8)} />
      <Chamada texto={tx.recuperacao} o={some(f, b)} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

const Premio: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, N("premio"));
  return (
    <AbsoluteFill>
      <Casa cam={{ position: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.1, ROSTO_SOFA[2] + mix(1.18, 1.12, k)], target: [ROSTO_SOFA[0], ROSTO_SOFA[1] - 0.08, ROSTO_SOFA[2]], fov: 38 }}>
        <PipoSofa morphs={rosto("premio", f, { smile: 1, wide: 0.6, browUp: 0.7 })} />
      </Casa>
      <Sorvete t={f - m("premio", "prêmio")} x={890} y={250} />
    </AbsoluteFill>
  );
};

const Gelado: React.FC = () => {
  const f = useCurrentFrame();
  const c = m("gelado", "Crocante");
  if (f < c) {
    const k = anda(f, 0, c);
    return (
      <AbsoluteFill>
        <Casa cam={{ position: [0, 1.05, mix(3.0, 3.2, k)], target: [0, 0.68, 0], fov: 42 }}>
          <PipoSofa morphs={{ smile: 1, browUp: 0.5, blink: pisca(f) }} />
          <LupaSofa morphs={rosto("gelado", f, { smile: 1 })} />
        </Casa>
        <Sorvete t={f - m("gelado", "sorvete")} x={150} y={390} />
        <Picole t={f - m("gelado", "picolé")} x={470} y={340} />
        <Gelatina t={f - m("gelado", "gelatina")} x={800} y={390} treme={(f - m("gelado", "gelatina")) / 30} />
        <Chamada texto={tx.gelado} o={some(f, m("gelado", "Gelado"))} />
      </AbsoluteFill>
    );
  }
  return (
    <Papel>
      <Picole t={30} x={170} y={480} />
      <Sorvete t={30} x={560} y={600} />
      <Gelatina t={30} x={760} y={520} />
      <Salgadinho t={f - c} x={420} y={870} w={250} placa={tx.depois} />
      <Chamada texto={tx.gelado} />
    </Papel>
  );
};

/** Chicote do sofá até a porta; o Zeca no batente. */
const PiadaZeca: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, 10);
  const me = m("piada-zeca", "Me");
  const h = anda(f, me - 6, me + 6);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: k > 0.02 && k < 0.98 ? `blur(${14 * Math.sin(Math.PI * k)}px)` : undefined }}>
        <Casa cam={mixCam({ position: [0.4, 1.1, 2.6], target: [0.2, 0.9, -0.2], fov: 42 }, { position: [0.35, 1.05, 1.45], target: [-1.25, 1.2, -0.15], fov: 44 }, k)}>
          <PipoSofa morphs={{ smile: 0.5, blink: pisca(f) }} />
          <ZecaBatente rotY={Math.PI / 2 - 0.55} morphs={rosto("piada-zeca", f, { smile: 0.9, browUp: 0.6, wide: 0.5 })}
            ik={{ "hand.L": { target: [0.2, mix(0.75, 1.0, h), mix(0.05, 0.3, h)], pole: [0.55, 0.8, -0.2] } }} />
        </Casa>
      </AbsoluteFill>
      <Interrogacao t={f - me} x={820} y={420} />
    </AbsoluteFill>
  );
};

const Alerta: React.FC = () => {
  const f = useCurrentFrame();
  const c = m("alerta", "sangue");
  if (f < c) {
    return (
      <AbsoluteFill>
        <Casa cam={{ position: [0.6, 1.5, mix(2.45, 2.35, anda(f, 0, c))], target: [0.6, 1.22, 0.4], fov: 40 }}>
          <LupaDePe pos={[0.6, 0, 0.45]} rotY={-0.15} morphs={rosto("alerta", f, { browUp: 0.4, smile: 0.15 })} />
        </Casa>
        <Etapa texto={tx.etapa4} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <CartaoAlerta texto={tx.alerta} hospital={tx.hospital} seta={anda(f, c + 4, c + 40)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 52, color: "#0b3a40" }}>{tx.semanas}</div>
      <Etapa texto={tx.etapa4} />
    </AbsoluteFill>
  );
};

/** Última página do caderno com o adesivo; depois o Pipo, que acena. */
const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const a = m("fim", "amígdalas"), c = m("fim", "Obrigado");
  if (f < c) return <Papel><UltimaPagina texto={tx.ultima} adesivo={anda(f, a - 4, a + 8)} /></Papel>;
  const onda = Math.sin((f - c) / 3.2) * 0.05;
  const k = anda(f, c, c + 12);
  return (
    <AbsoluteFill>
      <Casa cam={{ position: [ROSTO_SOFA[0], 1.25, 1.55], target: [ROSTO_SOFA[0], mix(0.78, 0.96, k), ROSTO_SOFA[2]], fov: 40 }} mesinha={false}>
        <PipoSofa morphs={rosto("fim", f, { smile: 1, squint: 0.3, blink: pisca(f) })}
          ik={{ "hand.R": { target: [mix(-0.08, -0.23, k) + onda * k, mix(0.62, 0.88, k), mix(0.2, 0.19, k)], pole: [-0.42, 0.5, 0.05] }, "hand.L": { target: [0.08, 0.62, 0.2], pole: [0.4, 0.55, -0.1] } }} />
      </Casa>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 6, 24);
  const q = m("cta", "SORVETE");
  return (
    <AbsoluteFill>
      <Casa cam={{ position: [-0.6, 1.6, 2.8], target: [-0.7, 1.66, 0.2], fov: 44 }}>
        <ZecaBatente pos={[-0.85, 0, 0.25]} rotY={0.1} morphs={rosto("cta", f, { smile: 1, browUp: 0.4 })} ik={{ "hand.L": { target: [mix(0.3, 0.46, k), mix(1.0, 1.9, k), 0.15], pole: [0.6, 1.3, -0.3] } }} />
        <PipoSofa morphs={{ smile: 0.8, blink: pisca(f) }} />
      </Casa>
      <Picole t={f - 8} x={240} y={1060} w={120} />
      <Chamada texto={tx.cta} />
      <CaixaComentario t={f - 2} x={160} y={330} w={760} digitado={anda(f, q, q + 22)} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 0, N("fecho"));
  return (
    <AbsoluteFill>
      <Casa cam={{ position: [-0.4, mix(1.25, 1.55, k), mix(4.5, 4.9, k)], target: [-0.4, 0.9, 0], fov: 42 }}>
        <PipoSofa morphs={{ smile: 1, blink: pisca(f) }} />
        <LupaDePe pos={[-0.35, 0, 0.6]} rotY={0.1} morphs={rosto("fecho", f, { smile: 1 })} />
        <ZecaBatente pos={[-0.98, 0, 0.2]} rotY={0.5} morphs={{ smile: 1, blink: pisca(f + 31) }} />
      </Casa>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "considerar": Considerar, "consulta": Consulta, "medo": Medo, "anestesia": Anestesia, "como": Como,
  "recuperacao": Recuperacao, "premio": Premio, "gelado": Gelado, "piada-zeca": PiadaZeca, "alerta": Alerta, "fim": Fim, "cta": Cta, "fecho": Fecho,
};
