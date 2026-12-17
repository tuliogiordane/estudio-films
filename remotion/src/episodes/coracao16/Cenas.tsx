// Ep. 16: as 15 cenas faladas, seguindo 04c-plano-direcao.md e os quadros de Modelos.tsx.
// Tempos pelas palavras-marca. Braços: só ombro e cotovelo (segurarLupa / IK de 2 ossos com cotovelo para fora e para baixo).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { anda, FPS, Popup, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { naTela } from "../miopia10/comum";
import { clamp01, mix, mix3, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa, Rotulo, TituloCapa } from "../rim14/Hud";
import { Luva } from "../rim14/Instrumentos";
import { PopupLupa } from "../rim14/PopupLupa";
import { AdesivoCaderno, CaixinhaRemedio, MiniPeito, SinalBatida } from "./Adesivos16";
import { AVENTAL16, CampoAzul, doZecaNaCama, doZecaNaMesa, Maquina, Quarto, SEM_SKATE, TuboVidro, ZecaNaMesa } from "./Cenario";
import { EP, type Id } from "./falas";
import { CAM, camMesa, Lupa, LUPA_BAIXA, MAQ_POS, MAQ_ROT, Quarto16, tuboSaida, tuboVolta } from "./Modelos";
import { CoracaoSolto, PONTOS, type EstadoTorax } from "./Torax";
import { LANG } from "../lote/lang";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto, falas } = EP;
const VIDRO = { pulmoes: 0.12, costelas: 0.12, ossos: 0.1, outros: 0, vasos: 0.9 } as const;
const zecaRosto = (id: Id, f: number, base = {}) => rosto(id, f, { smile: 0.7, ...base });

const CAM_CAPA: Cam = { position: [-0.22, 1.55, 3.35], target: [-0.22, 1.47, 0], fov: 41 };
const LUPA_CAPA: V3 = [-0.48, 0, 0.42];

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("gancho");
  const cam = mixCam(CAM_CAPA, { position: [-0.19, 1.52, 3.1], target: [-0.19, 1.42, 0], fov: 41 }, anda(f, 30, n));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Quarto16 vidro={0.3} torax={{ ...VIDRO, anel: 1, anelFase: 0.15 + Math.max(0, f - m("gancho", "coração")) / 40 }}
          zecaMorphs={zecaRosto("gancho", f, { browUp: 0.3 })} />
        <Lupa pos={LUPA_CAPA} rotY={0.45} alvo={[-0.2, 0.8, 0.22]} morphs={{ smile: 0.5, blink: f < 36 ? 0 : autoBlink(f, FPS, 40) }} />
      </Palco>
      <TituloCapa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

const CAM_NOME: Cam = { position: [-0.7, 1.75, 2.15], target: [0.14, 1.22, -0.1], fov: 55 };
const Nome: React.FC = () => {
  const f = useCurrentFrame();
  const vira = anda(f, 6, m("nome", "transplante"));
  return (
    <AbsoluteFill>
      <Palco cam={CAM_NOME}>
        <Quarto16 vidro={0.3} maquina fase={(0.2 + f / 60) % 1} torax={VIDRO} zecaMorphs={{ browUp: 0.6 * vira, lookRight: 0.4 * vira, smile: 0.35, blink: autoBlink(f, FPS, 23) }} />
        <Lupa pos={[-0.27, 0, -0.42]} rotY={1.0} alvo={mix3(LUPA_BAIXA, [-0.28, 1.12, 0.32], vira)} morphs={rosto("nome", f, { smile: 0.4 })} />
      </Palco>
      <Chamada texto={tx.nome} o={some(f, m("nome", "transplante"))} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

const Maq: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={CAM.maquina}>
        <Quarto />
        <Maquina position={MAQ_POS} rotY={MAQ_ROT} giro={f * 0.17} t={f / 34} iconeCoracao={some(f, m("maquina", "coração"))} iconePulmao={some(f, m("maquina", "pulmão"))} />
        <TuboVidro pts={tuboSaida()} fase={(0.5 + f / 60) % 1} />
        <TuboVidro pts={tuboVolta()} fase={(f / 60) % 1} />
      </Palco>
      <Chamada texto={tx.maquina} o={some(f, m("maquina", "coração") - 8)} />
      <PopupLupa fala={falas.maquina} f={f} />
    </AbsoluteFill>
  );
};

const Piada: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("piada");
  const lic = m("piada", "lição");
  const cam = mixCam({ position: [-0.15, 1.12, 1.78], target: [0.25, 1.38, -0.1], fov: 46 }, { position: [-0.13, 1.13, 1.7], target: [0.25, 1.38, -0.1], fov: 46 }, anda(f, 0, n));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Quarto16 maquina fase={(f / 60) % 1} zecaMorphs={zecaRosto("piada", f, { browUp: 0.7, lookRight: 0.3 })} zecaPose={{ spine: [-6 * anda(f, 0, 30), 8 * anda(f, 0, 30), 0] }} />
      </Palco>
      <AdesivoCaderno t={f - lic} x={800} y={560} escreve={clamp01((f - lic) / 40)} />
    </AbsoluteFill>
  );
};

const Resposta: React.FC = () => {
  const f = useCurrentFrame();
  const sua = m("resposta", "sua");
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [-0.45, 1.5, 1.85], target: [-0.68, 1.4, 0.32], fov: 31 }}>
        <Quarto />
        <Lupa rotY={0.2} morphs={rosto("resposta", f, { smile: 0.6 })} />
      </Palco>
      <AdesivoCaderno t={f + 20} x={230} y={1040} w={260} escreve={1} fecha={anda(f, sua, sua + 14)} />
    </AbsoluteFill>
  );
};

/** Mesa com o campo azul. As luvas ficam ACIMA do pano (o antebraço não atravessa). `alto` = quanto subiram (m). */
const Mesa: React.FC<{ torax: EstadoTorax; cam: Cam; luvas?: "par" | "costura" | null; alto?: number }> = ({ torax, cam, luvas = null, alto = 0 }) => {
  const c = doZecaNaMesa(PONTOS.coracao);
  const y = c[1] + 0.075 + alto;
  return (
    <Palco cam={cam}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
      <ZecaNaMesa torax={torax} vidro={0.06} />
      <CampoAzul janela={[c[0], c[1], c[2]]} jl={0.26} jp={0.22} y={c[1] + 0.058} />
      {luvas === "par" && <><Luva position={[c[0] - 0.145, y, c[2] - 0.01]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} open={0.7} escala={0.45} /><Luva position={[c[0] + 0.145, y, c[2] - 0.01]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} open={0.7} escala={0.45} esq /></>}
      {luvas === "costura" && <Luva position={[c[0] + 0.16, c[1] + 0.11, c[2] - 0.02]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} open={0.35} escala={0.55} esq />}
    </Palco>
  );
};
const MESA_TORAX = { pulmoes: 0.45, costelas: 0.08, ossos: 0.05, outros: 0.1, vasos: 1 } as const;

const Sai: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("sai");
  const p = anda(f, m("sai", "coração"), n - 4);
  return (
    <AbsoluteFill>
      <Mesa cam={camMesa()} luvas="par" alto={0.2 * p} torax={{ ...MESA_TORAX, sai: p, apaga: anda(f, m("sai", "máquina"), m("sai", "coração")), vazio: some(p, 0.15, 0.2) }} />
      <Chamada texto={tx.sai} o={some(f, m("sai", "coração"))} />
      <Etapa texto={tx.etapa2} />
      <MiniPeito />
    </AbsoluteFill>
  );
};

const Pressa: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("pressa");
  const d = mix(0.52, 0.48, anda(f, 0, n));
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 0.03, d], target: [0, -0.01, 0], fov: 30 }}>
        <CoracaoSolto carga={mix(1, 0.3, f / n)} rotation={[0.1, -0.3, 0]} />
        <Luva position={[-0.035, -0.07, 0.005]} rotation={[-1.4, 0, -0.35]} open={0.85} escala={0.32} />
        <Luva position={[0.045, -0.07, 0.0]} rotation={[-1.4, 0, 0.35]} open={0.85} escala={0.32} esq />
      </Palco>
      <Chamada texto={tx.pressa} o={some(f, m("pressa", "poucas"))} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

const Entra: React.FC = () => {
  const f = useCurrentFrame();
  const lugar = m("entra", "lugar");
  const desce = anda(f, 0, lugar + 8);
  const tempos = [m("entra", "vasos"), m("entra", "costurados"), m("entra", "aos"), m("entra", "seus")];
  const pontos = tempos.reduce((a, t) => a + some(f, t, 7), 0);
  const cam = camMesa();
  const P = (k: keyof typeof PONTOS) => naTela(doZecaNaMesa(PONTOS[k]), cam);
  const at = P("atrio"), cv = P("cavaSup"), pu = P("pulmonar"), ao = P("aortaTopo");
  return (
    <AbsoluteFill>
      <Mesa cam={cam} luvas={f < tempos[0] - 4 ? "par" : "costura"} alto={0.16 * (1 - desce)}
        torax={{ ...MESA_TORAX, coracao: 0, vazio: 1 - desce, doador: 1, doadorPos: [0, 0.02 * (1 - desce), 0.2 * (1 - desce)], carga: 0.15 * (1 - desce), pontos }} />
      {/* um rótulo por ponto, sempre dentro da margem de 40 px */}
      <Rotulo texto={tx.rotAtrio} x={600} y={1160} ax={at[0]} ay={at[1]} o={some(f, tempos[0])} />
      <Rotulo texto={tx.rotCavas} x={360} y={440} ax={cv[0]} ay={cv[1]} o={some(f, tempos[1])} />
      <Rotulo texto={tx.rotPulmonar} x={560} y={590} ax={pu[0]} ay={pu[1]} o={some(f, tempos[2])} />
      <Rotulo texto={tx.rotAorta} x={130} y={560} ax={ao[0]} ay={ao[1]} o={some(f, tempos[3])} />
      <Chamada texto={tx.entra} o={some(f, lugar)} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** 9A (mesma câmera do 2: o anel volta da máquina) e 9B (o coração novo batendo). Único pulso de luz: em "bate". */
const Devolve: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("devolve");
  const bate = m("devolve", "bate");
  const corte = m("devolve", "devolve") + 16;
  const pulso = f < bate ? 0 : Math.sin(clamp01((f - bate) / 24) * Math.PI) * 0.6;
  const batida = f < bate ? 0 : (f - bate) / 24;
  if (f < corte) {
    const volta = anda(f, bate, bate + 16);
    return (
      <AbsoluteFill>
        <Palco cam={CAM_NOME}>
          <Quarto16 vidro={0.3} maquina fase={(f / 60) % 1} ligada={1 - 0.75 * anda(f, bate + 12, corte)} torax={{ ...VIDRO, coracao: 0, doador: 1, batida, anel: volta, anelFase: (f - bate) / 36, pulso }} zecaMorphs={{ smile: 0.3 + 0.4 * volta, blink: autoBlink(f, FPS, 23) }} />
        </Palco>
        <Etapa texto={tx.etapa4} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Mesa cam={camMesa(56, mix(0.52, 0.49, anda(f, corte, n)))} torax={{ ...MESA_TORAX, coracao: 0, doador: 1, batida, anel: 1, anelFase: (f - bate) / 36 }} />
      <div style={{ position: "absolute", inset: 0, transform: LANG === "en" ? "scale(.92)" : undefined, transformOrigin: "540px 235px" }}><Chamada texto={tx.devolve} o={some(f, corte)} /></div>
      <Etapa texto={tx.etapa4} />
    </AbsoluteFill>
  );
};

const Internacao: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("internacao");
  const x = mix(-0.08, 0.08, anda(f, 0, n));
  const noite = 0.5 - 0.5 * Math.cos((f / n) * Math.PI * 2 * 3);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [CAM.geral.position[0] + x, 1.35, 3.3], target: [CAM.geral.target[0] + x, 1.08, 0], fov: 40 }}>
        <Quarto16 noite={noite} zecaMorphs={{ smile: 0.9, lookDown: 0.4, blink: autoBlink(f, FPS, 31) }} zecaPose={{ head: [20 + 2 * Math.sin(f / 7), 0, 0] }}
          zecaIk={{ "hand.L": { target: [0.15, 1.2, 0.34], pole: [0.6, 0.9, -0.1] }, "hand.R": { target: [-0.15, 1.2, 0.34], pole: [-0.6, 0.9, -0.1] } }} />
        {/* tablet seguro pelas bordas */}
        <mesh position={doZecaNaCama([0, 1.2, 0.37])} rotation={[-0.75, 0, 0]} castShadow><boxGeometry args={[0.24, 0.17, 0.012]} /><meshStandardMaterial color="#263238" emissive="#5fe3b5" emissiveIntensity={0.25} /></mesh>
      </Palco>
      <Chamada texto={tx.internacao} o={some(f, m("internacao", "internação"))} />
    </AbsoluteFill>
  );
};

/** Planos 11 e 12: a caixinha com a cama desfocada atrás. */
const Fundo: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, filter: "blur(10px)" }}>
    <Palco cam={CAM_CAPA}><Quarto16 zecaMorphs={{ browUp: 0.5, smile: 0.4 }} /></Palco>
  </div>
);
const Remedio: React.FC = () => {
  const f = useCurrentFrame();
  const todo = m("remedio", "todo");
  const vida = m("remedio", "vida");
  const acesos = f < vida ? clamp01((f - todo) / (vida - todo)) * 7 : clamp01((f - vida) / 24) * 7;
  return (
    <AbsoluteFill>
      <Fundo />
      <CaixinhaRemedio t={f - 2} x={540} y={640} dias={tx.dias} acesos={acesos} />
      <Chamada texto={tx.remedio} o={some(f, m("remedio", "remédio"))} />
    </AbsoluteFill>
  );
};
const Piada2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fundo />
      <CaixinhaRemedio t={60} x={540} y={720} dias={tx.dias} acesos={5} pisca={0.5 + 0.5 * Math.cos(f / 3.5)} />
      <Chamada texto={tx.remedio} />
      <Popup id="zeca_v3" f={f} alvoY={2.68} dist={1.75} hide={SEM_SKATE} morphs={rosto("piada2", f, { browUp: 0.8, smile: 0.25 })} tint={{ shirt_v2: AVENTAL16, camiseta_barra: AVENTAL16, gola: AVENTAL16, manga_barra: AVENTAL16 }} liso={["shirt_v2"]} />
    </AbsoluteFill>
  );
};

const Resposta2: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("resposta2");
  const ergue = anda(f, 0, 14) * (1 - anda(f, n - 16, n));
  const ri = anda(f, m("resposta2", "equipe"), m("resposta2", "equipe") + 10);
  return (
    <AbsoluteFill>
      <Palco cam={CAM_CAPA}>
        <Quarto16 zecaMorphs={{ flat: 0.6 * (1 - ri), smile: 0.8 * ri, browUp: 0.3, blink: autoBlink(f, FPS, 23) }} />
        <Lupa pos={LUPA_CAPA} rotY={0.45} alvo={mix3(LUPA_BAIXA, [-0.2, 1.2, 0.34], ergue)} morphs={rosto("resposta2", f, { smile: 0.55 })} />
      </Palco>
      <Chamada texto={tx.resposta2} o={some(f, m("resposta2", "equipe"))} />
    </AbsoluteFill>
  );
};

/** 14A (aponta a caixa) e 14B (sinal de batida no peito). A caixa fica acima do boné. */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("cta");
  const manda = m("cta", "manda");
  const digita = m("cta", "BATIDA");
  const b = f >= manda;
  const cam: Cam = { position: [0, 1.42, b ? 2.0 : mix(2.08, 2.0, anda(f, 0, manda))], target: [0, 1.36, 0], fov: 36 };
  const peito = naTela(doZecaNaCama([0.02, 1.36, 0.1]), cam);
  const sobe = anda(f, 2, 14);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Quarto16 zecaMorphs={rosto("cta", f, { smile: 0.9, browUp: 0.4, wink: f > n - 14 ? 1 : 0 })}
          zecaIk={{ "hand.L": { target: mix3([0.2, 1.15, 0.2], [0.28, 1.55, 0.24], sobe), pole: [0.65, 1.0, -0.05] } }} />
      </Palco>
      {b && <SinalBatida x={peito[0]} y={peito[1]} w={170} p={anda(f, manda, manda + 18)} />}
      <CaixaComentario t={f - 4} x={190} y={300} w={700} digitado={clamp01((f - digita) / 16)} texto={tx.digitado} />
      <Chamada texto={tx.cta} top={170} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("fecho");
  const onda = Math.sin(f / 5) * anda(f, 4, 16) * (1 - anda(f, n - 18, n));
  const cam = mixCam({ position: [-0.36, 1.5, 2.65], target: [-0.29, 1.42, 0], fov: 38 }, { position: [-0.36, 1.52, 2.85], target: [-0.29, 1.42, 0], fov: 38 }, anda(f, 0, n));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Quarto16 zecaMorphs={{ smile: 0.85, blink: autoBlink(f, FPS, 31) }} zecaIk={{ "hand.L": { target: [0.36 + 0.05 * onda, 1.45, 0.16], pole: [0.6, 0.95, -0.1] } }} />
        <Lupa pos={[-0.48, 0, 0.6]} rotY={0.15} alvo={[-0.34 + 0.05 * onda, 1.06, 0.18]} morphs={rosto("fecho", f, { smile: 0.7 })} />
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  gancho: Gancho, nome: Nome, maquina: Maq, piada: Piada, resposta: Resposta, sai: Sai, pressa: Pressa, entra: Entra, devolve: Devolve,
  internacao: Internacao, remedio: Remedio, piada2: Piada2, resposta2: Resposta2, cta: Cta, fecho: Fecho,
};
