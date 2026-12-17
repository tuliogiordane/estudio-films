// Legenda do lote (Eps. 16, 17, 12): blocos curtos, sem palavra sozinha na tela.
export type Palavra = { t: number; d: number; text: string };
export type Bloco = { ini: number; fim: number; itens: Palavra[] };
const tam = (ws: Palavra[]) => ws.reduce((a, w) => a + w.text.length + 1, -1);
const MAX = 22;

export const blocos = (texto: string, palavras: Palavra[]): Bloco[] => {
  const comPontos = texto.split(/\s+/);
  const ws = palavras.map((w, i) => ({ ...w, text: comPontos.length === palavras.length ? comPontos[i] : w.text }));
  const l: Palavra[][] = [];
  let atual: Palavra[] = [];
  ws.forEach((w, i) => {
    atual.push(w);
    const prox = ws[i + 1];
    if (!prox || /[.?!:]$/.test(w.text) || prox.t - (w.t + w.d) > 0.3 || tam(atual) + prox.text.length + 1 > MAX) {
      l.push(atual);
      atual = [];
    }
  });
  const fimFrase = (b: Palavra[]) => /[.?!]$/.test(b[b.length - 1].text);
  for (let i = 0; i < l.length; i++) {
    if (l[i].length > 1 || l.length === 1) continue;
    const ant = l[i - 1];
    const prox = l[i + 1];
    // puxa a última palavra do bloco anterior (mesma frase), senão junta com um vizinho
    if (ant && !fimFrase(ant) && ant.length >= 3) {
      l[i].unshift(ant.pop()!);
    } else {
      const paraAnt = !!ant && (!fimFrase(ant) || !prox || (fimFrase(l[i]) && tam(ant) <= tam(prox)));
      if (paraAnt) ant.push(...l[i]);
      else prox.unshift(...l[i]);
      l.splice(i, 1);
      i--;
    }
  }
  return l.map((itens) => ({ ini: itens[0].t, fim: itens[itens.length - 1].t + itens[itens.length - 1].d, itens }));
};
