// Textos sobre a imagem do ep. 05: legenda palavra a palavra, etapa, rótulo com linha fina e miniatura da Vó Nena.
// Área segura do vertical: nada essencial abaixo de y1380; legenda começa em y1240.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { WordTiming } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";

const MENTA = "#5fe3b5";
const sombra = "0 4px 14px rgba(0,0,0,.85), 0 2px 3px rgba(0,0,0,.9)";

/** Quebra a fala em blocos curtos (pontuação do texto, pausa, ou ~20 letras). `texto` é a frase com pontuação. */
export const blocos = (texto: string, palavras: WordTiming[]) => {
  const comPontos = texto.split(/\s+/);
  const l: { ini: number; fim: number; itens: { t: number; d: number; text: string }[] }[] = [];
  let atual: WordTiming[] = [];
  palavras.forEach((w, i) => {
    const escrita = comPontos.length === palavras.length ? comPontos[i] : w.text;
    atual.push({ ...w, text: escrita });
    const prox = palavras[i + 1];
    const letras = atual.reduce((a, b) => a + b.text.length + 1, 0);
    if (!prox || /[.?!:]$/.test(escrita) || prox.t - (w.t + w.d) > 0.3 || letras + prox.text.length > 22) {
      l.push({ ini: atual[0].t, fim: w.t + w.d, itens: atual });
      atual = [];
    }
  });
  return l;
};

export const Legenda: React.FC<{ texto: string; palavras: WordTiming[] }> = ({ texto, palavras }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const l = blocos(texto, palavras);
  const i = l.findIndex((b, k) => t >= b.ini - 0.05 && t < (l[k + 1] ? Math.min(l[k + 1].ini - 0.05, b.fim + 0.6) : b.fim + 0.45));
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1240, left: 70, right: 140, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(4,36,40,.72)", borderRadius: 22, padding: "14px 28px 18px", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.14, color: "#fff", textShadow: sombra }}>
        {l[i].itens.map((w, k) => (
          <span key={k} style={{ color: t >= w.t && t < (l[i].itens[k + 1]?.t ?? 1e9) ? MENTA : "#fff" }}>
            {w.text}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Etapa: React.FC<{ texto: string; entra: number }> = ({ texto, entra }) => {
  const f = useCurrentFrame();
  const o = tween(f, entra, entra + 10, 0, 1);
  return (
    <div style={{ position: "absolute", top: 150, left: 50, opacity: o, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: "#fff", background: "rgba(4,36,40,.7)", border: `3px solid ${MENTA}`, borderRadius: 40, padding: "10px 26px" }}>
      {texto}
    </div>
  );
};

/** Rótulo no alto, ligado à estrutura por linha fina. `ponto` = alvo na tela. */
export const Rotulo: React.FC<{ texto: string; entra: number; ponto: [number, number]; topo?: number; abaixo?: boolean }> = ({ texto, entra, ponto, topo = 380, abaixo = false }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const o = tween(f, entra, entra + 9, 0, 1);
  const p = tween(f, entra, entra + 14, 0, 1);
  const x0 = width / 2;
  const linhas = texto.split("\n").length;
  const y0 = abaixo ? topo - 2 : topo + 112 + (linhas - 1) * 98; // abaixo: rótulo sob a estrutura, linha sobe
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={width} height={height}>
        <line x1={x0} y1={y0} x2={x0 + (ponto[0] - x0) * p} y2={y0 + (ponto[1] - y0) * p} stroke="#fff" strokeWidth={4} />
        {p > 0.98 ? <circle cx={ponto[0]} cy={ponto[1]} r={11} fill={MENTA} stroke="#fff" strokeWidth={4} /> : null}
      </svg>
      <div style={{ position: "absolute", top: topo, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 82, lineHeight: "98px", whiteSpace: linhas > 1 ? "pre-line" : undefined, letterSpacing: 1, color: "#fff", textShadow: sombra }}>{texto}</div>
    </AbsoluteFill>
  );
};

export const MiniaturaNena: React.FC<{ entra: number; nome: string }> = ({ entra, nome }) => {
  const f = useCurrentFrame();
  const o = tween(f, entra, entra + 12, 0, 1);
  return (
    <div style={{ position: "absolute", top: 120, right: 50, opacity: o, textAlign: "center" }}>
      <div style={{ width: 188, height: 188, borderRadius: "50%", overflow: "hidden", border: `7px solid ${MENTA}`, boxShadow: "0 10px 28px rgba(0,0,0,.5)" }}>
        <Img src={staticFile("catarata05/nena-rosto.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: "#fff", textShadow: sombra, marginTop: 6 }}>{nome}</div>
    </div>
  );
};
