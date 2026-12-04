import fs from 'node:fs';

const arquivo = process.argv[2];
if (!arquivo) { console.error('Uso: node ferramentas/validar.mjs projetos/nome/roteiro.json'); process.exit(1); }
let r;
try { r = JSON.parse(fs.readFileSync(arquivo, 'utf8')); }
catch (e) { console.error(`Não foi possível ler o roteiro: ${e.message}`); process.exit(1); }
const erros = [];
const avisos = [];
if (r.versao !== 1) erros.push('A versão deve ser 1.');
for (const k of ['titulo', 'nicho', 'plataforma']) if (typeof r[k] !== 'string' || !r[k].trim()) erros.push(`Falta ${k}.`);
if (!Number.isFinite(r.fps) || r.fps <= 0) erros.push('fps deve ser positivo.');
if (!Array.isArray(r.idiomas) || !r.idiomas.length || r.idiomas.some(x => !['pt', 'en'].includes(x))) erros.push('Idiomas devem incluir pt e/ou en.');
const beats = Array.isArray(r.beats) ? r.beats : [];
if (!beats.length) erros.push('Adicione pelo menos um beat.');
const ids = new Set();
for (const [i, b] of beats.entries()) {
  const rot = `Beat ${i + 1}`;
  if (!b || typeof b !== 'object') { erros.push(`${rot}: formato inválido.`); continue; }
  if (typeof b.id !== 'string' || !b.id.trim() || ids.has(b.id)) erros.push(`${rot}: id ausente ou duplicado.`); else ids.add(b.id);
  if (![1, 2, 3].includes(b.tier)) erros.push(`${rot}: tier deve ser 1, 2 ou 3.`);
  if (!Number.isFinite(b.duracaoSeg) || b.duracaoSeg <= 0) erros.push(`${rot}: duração inválida.`);
  for (const k of ['cena', 'acao', 'camera']) if (typeof b[k] !== 'string' || !b[k].trim()) erros.push(`${rot}: falta ${k}.`);
  if (!Array.isArray(b.personagens)) erros.push(`${rot}: personagens deve ser uma lista.`);
  for (const idioma of Array.isArray(r.idiomas) ? r.idiomas : []) {
    if (typeof b.texto?.[idioma] !== 'string') erros.push(`${rot}: texto ${idioma} ausente.`);
    if (typeof b.locucao?.[idioma] !== 'string') erros.push(`${rot}: locução ${idioma} ausente (pode ficar vazia).`);
  }
  if (JSON.stringify(b).includes('Definir') || JSON.stringify(b).includes('Define')) avisos.push(`${rot}: há conteúdo de exemplo a substituir.`);
}
if (!beats.some(b => b?.tier === 1)) erros.push('O roteiro precisa de pelo menos um beat essencial (tier 1).');
if (r.plataforma === 'a-definir') avisos.push('Escolha a plataforma.');
for (const limite of [1, 2, 3]) {
  const selecionados = beats.filter(b => b?.tier <= limite && Number.isFinite(b.duracaoSeg));
  console.log(`Tiers 1${limite > 1 ? '–' + limite : ''}: ${selecionados.length} beats, ${selecionados.reduce((s,b) => s+b.duracaoSeg,0).toFixed(1)} s`);
}
for (const aviso of avisos) console.log(`AVISO: ${aviso}`);
for (const erro of erros) console.error(`ERRO: ${erro}`);
console.log(erros.length ? 'Roteiro inválido.' : 'Estrutura válida. Revise conteúdo, fontes e coerência de cada versão.');
if (erros.length) process.exitCode = 1;
