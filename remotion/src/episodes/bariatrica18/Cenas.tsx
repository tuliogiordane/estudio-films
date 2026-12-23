// Ep. 18: as 14 cenas faladas (04c-plano-direcao.md). Sala (mesa, Nico e Lupa sentados) e zenital sobre o modelo do estômago.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { Capa, Lupa2D } from "../lote/extras";
import { anda, FPS, some } from "../lote/montagem";
import { LANG } from "../lote/lang";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { clamp01, mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa } from "../rim14/Hud";
import { CartoesTecnica, Pedido, PortaHospedes } from "./Adesivos18";
import { Consultorio, LupaSentada, MESA_Y, maoNoTampo, NicoSentado } from "./Consultorio";
import { EstomagoNaMesa, type EstadoEstomago } from "./Estomago";
import { EP, type Id } from "./falas";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number, k = 19) => autoBlink(f, FPS, k);
const MODELO: V3 = [0, MESA_Y, 0];
const CAM = {
  capa: { position: [0.04, 1.62, 3.45], target: [0.0, 1.04, 0], fov: 49 } as Cam,
  dois: { position: [0.2, 1.55, 3.3], target: [0.04, 0.95, 0], fov: 47 } as Cam,
  ots: { position: [-1.25, 1.3, 0.55], target: [0.6, 1.05, -0.1], fov: 36 } as Cam,
  nico: { position: [0.75, 1.35, 1.65], target: [-0.32, 0.95, 0], fov: 40 } as Cam,
  cta: { position: [0.3, 1.1, 1.7], target: [-0.55, 1.1, 0], fov: 40 } as Cam,
};
const zenital = (alto = 1.25, fov = 30, dz = 0, dx = 0): Cam => ({ position: [dx, MESA_Y + alto, dz + 0.0001], target: [dx, MESA_Y, dz], fov, up: [0, 0, -1] });

const Sala: React.FC<{ e?: EstadoEstomago; escala?: number; nico?: React.ReactNode; lupa?: React.ReactNode }> = ({ e = {}, escala, nico, lupa }) => (
  <>
    <Consultorio />
    <EstomagoNaMesa e={e} pos={MODELO} escala={escala} />
    {nico}
    {lupa}
  </>
);
const Zen: React.FC<{ e: EstadoEstomago; cam?: Cam; children?: React.ReactNode }> = ({ e, cam = zenital(), children }) => (
  <AbsoluteFill>
    <Palco cam={cam}><Consultorio /><EstomagoNaMesa e={e} pos={MODELO} /></Palco>
    {children}
  </AbsoluteFill>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam(CAM.capa, { position: [-0.05, 1.58, 3.25], target: [-0.08, 1.02, 0], fov: 49 }, anda(f, 30, N("gancho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala escala={0.95}
          nico={<NicoSentado inclina={6} morphs={rosto("gancho", f, { wide: 0.9, browUp: 0.8, smile: 0, blink: f < 36 ? 0 : pisca(f) })} />}
          lupa={<LupaSentada morphs={{ smile: 0.4, blink: pisca(f + 17) }} />} />
      </Palco>
      <Pedido t={30} x={300} y={1100} w={190} titulo={tx.pedido} lista={tx.lista} />
      <Capa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

const Depende: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 6, m("depende", "Olha") + 6);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.ots}>
        <Sala nico={<NicoSentado morphs={{ smile: 0.3, blink: pisca(f) }} />}
          lupa={<LupaSentada lente={[0.0, MESA_Y + mix(0.28, 0.2, k), mix(0.38, 0.5, k)]} normal={[0, 0.5, 1]} morphs={rosto("depende", f, { smile: 0.8 })} inclina={mix(4, 10, k)} />} />
      </Palco>
      <CartoesTecnica t={f - m("depende", "estas")} y={430} manga={tx.rotManga} bypass={tx.rotBypass} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

/** Inteiro com a linha do corte; em "retirada" abre o vão e a parte larga sai (único pulso de luz). */
const Manga: React.FC = () => {
  const f = useCurrentFrame();
  const r = m("manga", "retirada");
  const sep = anda(f, r, r + 12), sai = anda(f, r + 12, r + 52);
  const pulso = f >= r && f < r + 18 ? 0.42 * Math.sin((Math.PI * (f - r)) / 18) : 0;
  return (
    <Zen e={{ manga: 1, linha: anda(f, 20, r - 6) * (1 - anda(f, r + 30, r + 48)), separa: sep, sai, pulso }} cam={zenital(mix(1.25, 1.2, anda(f, r + 18, N("manga"))))}>
      <Etapa texto={tx.etapa2} />
      {f >= r + 6 && <Chamada texto={tx.manga} o={some(f, r + 6)} />}
    </Zen>
  );
};

const MangaCaminho: React.FC = () => {
  const f = useCurrentFrame();
  const t = anda(f, 6, N("manga-caminho") - 4);
  return (
    <Zen e={{ manga: 1, separa: 1, sai: 1, comida: clamp01(mix(0.02, 1.1, f / N("manga-caminho"))) }} cam={zenital(1.05, 32, mix(-0.07, 0.07, t))}>
      <Chamada texto={tx["manga-caminho"]} />
    </Zen>
  );
};

/** Nico inclina; o modelo volta inteiro (rewind). */
const EAOutra: React.FC = () => {
  const f = useCurrentFrame();
  const volta = anda(f, m("e-a-outra", "outra"), N("e-a-outra") - 3);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.nico}>
        <Sala e={{ manga: 1, separa: 1 - volta, sai: 1 - volta }}
          nico={<NicoSentado inclina={mix(2, 18, anda(f, 0, 18))} morphs={rosto("e-a-outra", f, { browUp: 0.7, smile: 0.2 })} ik={{ "hand.L": maoNoTampo("L", 0.4), "hand.R": maoNoTampo("R", 0.4) }} />} />
      </Palco>
    </AbsoluteFill>
  );
};

const Bypass: React.FC = () => {
  const f = useCurrentFrame();
  const b = m("bypass", "separa");
  return (
    <Zen e={f < b ? {} : { bypass: anda(f, b, b + 20), liga: 0 }} cam={zenital(mix(1.1, 0.95, anda(f, b - 10, b + 30)), 30, mix(-0.02, -0.06, anda(f, b - 10, b + 30)))}>
      <Etapa texto={tx.etapa3} />
      {f >= m("bypass", "bolsinha") && <Chamada texto={tx.bypass} o={some(f, m("bypass", "bolsinha"))} />}
    </Zen>
  );
};

const BypassLiga: React.FC = () => {
  const f = useCurrentFrame();
  const l = m("bypass-liga", "ligada"), d = m("bypass-liga", "trecho");
  return (
    <Zen e={{ bypass: 1, liga: anda(f, l, l + 24), apaga: 0.6 * anda(f, l + 10, l + 40), comida: f >= d ? clamp01((f - d) / (N("bypass-liga") - d) * 1.1) : undefined }}
      cam={zenital(mix(0.95, 1.28, anda(f, 0, d)), 30, mix(-0.06, 0, anda(f, 0, d)))}>
      <Etapa texto={tx.etapa3} />
    </Zen>
  );
};

const RestoPergunta: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 2, 18);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.nico}>
        <Sala e={{ bypass: 1, liga: 1, apaga: 1 }}
          nico={<NicoSentado inclina={mix(4, 14, k)} morphs={rosto("resto-pergunta", f, { browUp: 1, smile: 0 })}
            ik={{ "hand.L": maoNoTampo("L", 0.36), "hand.R": { target: [mix(-0.14, -0.06, k), MESA_Y + mix(0.035, 0.14, k), mix(0.36, 0.52, k)], pole: [-0.5, MESA_Y - 0.1, 0.05] } }} />} />
      </Palco>
    </AbsoluteFill>
  );
};

/** Zenital; a lupa (cabo sai pela borda) passa sobre o resto e para. As bolinhas passam pela bolsinha. */
const Resto: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 4, m("resto", "lado") + 4);
  return (
    <Zen e={{ bypass: 1, liga: 1, apaga: anda(f, 0, 20), comida: f >= m("resto", "comida") ? ((f - m("resto", "comida")) / 70) % 1.15 : undefined }} cam={zenital(1.2, 30, 0, mix(-0.012, 0.012, k))}>
      <Lupa2D x={mix(930, 640, k)} y={mix(640, 610, k)} r={190} ang={42} />
      <Chamada texto={tx.resto} o={some(f, 4)} />
    </Zen>
  );
};

const Piada: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={CAM.nico}>
        <Sala e={{ bypass: 1, liga: 1, apaga: 1 }} nico={<NicoSentado inclina={-8} morphs={rosto("piada", f, { smile: 1, cheeks: 0.8, squint: 0.5 })} ik={{ "hand.L": maoNoTampo("L", 0.34), "hand.R": maoNoTampo("R", 0.34) }} />} />
      </Palco>
      <PortaHospedes t={f - m("piada", "hóspedes")} x={830} y={700} w={320} placa={tx.plaquinha} />
    </AbsoluteFill>
  );
};

/** Two-shot (a Lupa aponta o pedido); em "sua equipe" vem o zenital com as duas mãos em volta do pedido. */
const Mas: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("mas", "sua");
  if (f < corte) {
    const cam = mixCam({ ...CAM.dois, position: [-0.1, 1.55, 3.3], target: [-0.2, 0.95, 0] }, CAM.dois, anda(f, 4, 36));
    return (
      <AbsoluteFill>
        <Palco cam={cam}>
          <Sala nico={<NicoSentado morphs={{ smile: 0.6, blink: pisca(f) }} />}
            lupa={<LupaSentada morphs={rosto("mas", f, { smile: 0.9 })} ik={{ "hand.R": { target: [-0.12, MESA_Y + 0.06, 0.5], pole: [-0.5, MESA_Y - 0.15, -0.1] } }} />} />
        </Palco>
        <Pedido t={30} x={400} y={1100} w={180} titulo={tx.pedido} lista={tx.lista} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Palco cam={zenital(1.25, 46, 0.02)}>
        <Sala e={{ o: 0 }} nico={<NicoSentado ik={{ "hand.L": maoNoTampo("L", 0.38), "hand.R": maoNoTampo("R", 0.44, 0.07) }} />}
          lupa={<LupaSentada ik={{ "hand.L": maoNoTampo("L", 0.44, 0.07), "hand.R": maoNoTampo("R", 0.38) }} />} />
      </Palco>
      <Pedido t={30} x={540} y={900} w={270} rot={0} titulo={tx.pedido} lista={tx.lista} />
      <CartoesTecnica t={f - corte} y={430} manga={tx.rotManga} bypass={tx.rotBypass} />
      <Chamada texto={tx.mas} o={some(f, corte)} top={190} />
    </AbsoluteFill>
  );
};

/** O pedido vira no verso e nasce a lista; a mão do Nico repousa ao lado. */
const Decisao: React.FC = () => {
  const f = useCurrentFrame();
  const v = m("decisao", "lista");
  return (
    <AbsoluteFill>
      <Palco cam={zenital(1.15, 46, 0.02, -0.08)}>
        <Sala e={{ o: 0 }} nico={<NicoSentado ik={{ "hand.L": maoNoTampo("L", 0.42, 0.18), "hand.R": maoNoTampo("R", 0.44, 0.08) }} />} />
      </Palco>
      <Pedido t={30} x={690} y={820} w={380} rot={0} titulo={tx.pedido} lista={tx.lista} vira={anda(f, v - 10, v + 26)} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const k = anda(f, 6, 22);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.cta}>
        <Sala nico={<NicoSentado morphs={rosto("cta", f, { smile: 1, browUp: 0.4 })}
          ik={{ "hand.L": maoNoTampo("L", 0.38), "hand.R": { target: [mix(-0.14, -0.27, k), mix(MESA_Y + 0.035, 1.0, k), mix(0.36, 0.4, k)], pole: [-0.55, 0.6, 0.05] } }} />} />
      </Palco>
      <CaixaComentario t={f - 2} x={160} y={340} w={760} digitado={anda(f, m("cta", "ESTÔMAGO"), m("cta", "ESTÔMAGO") + 22)} texto={tx.digitado} />
      <Chamada texto={tx.cta} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam({ position: [0.1, 1.45, 3.0], target: [0.02, 0.98, 0], fov: 47 }, CAM.dois, anda(f, 0, N("fecho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala nico={<NicoSentado morphs={{ smile: 0.8, blink: pisca(f) }} />}
          lupa={<LupaSentada lente={[0.2 + 0.03 * Math.sin(f / 7), 0.98, 0.44]} normal={[0, 0, 1]} morphs={rosto("fecho", f, { smile: 1 })} />} />
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  "gancho": Gancho, "depende": Depende, "manga": Manga, "manga-caminho": MangaCaminho, "e-a-outra": EAOutra, "bypass": Bypass,
  "bypass-liga": BypassLiga, "resto-pergunta": RestoPergunta, "resto": Resto, "piada": Piada, "mas": Mas, "decisao": Decisao, "cta": Cta, "fecho": Fecho,
};
