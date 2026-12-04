import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const [arquivo, tierArg, saida] = process.argv.slice(2);
const limite = Number(tierArg);
if (!arquivo || ![1, 2, 3].includes(limite) || !saida) {
  console.error('Uso: node ferramentas/gerar-versao.mjs roteiro.json 1|2|3 saida.json');
  process.exit(1);
}
const validador = path.join(path.dirname(fileURLToPath(import.meta.url)), 'validar.mjs');
const verificacao = spawnSync(process.execPath, [validador, arquivo], {encoding: 'utf8'});
if (verificacao.status !== 0) {
  console.error(verificacao.stderr || 'Não foi possível validar o roteiro.');
  process.exit(1);
}
const roteiro = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
let quadro = 0;
const beats = roteiro.beats.filter(b => b.tier <= limite).map(b => {
  const duracaoFrames = Math.max(1, Math.round(b.duracaoSeg * roteiro.fps));
  const resultado = {...b, inicioFrame: quadro, duracaoFrames};
  quadro += duracaoFrames;
  return resultado;
});
const versao = {...roteiro, tierMaximo: limite, duracaoFrames: quadro, beats};
try {
  fs.writeFileSync(saida, JSON.stringify(versao, null, 2) + '\n', {flag: 'wx'});
  console.log(`Versão criada: ${saida} (${beats.length} beats; ${quadro} quadros).`);
  console.log('Revise as transições e a clareza; este arquivo ainda não gera vídeo automaticamente.');
} catch (e) {
  console.error(`Não foi possível criar a versão: ${e.message}`);
  process.exitCode = 1;
}
