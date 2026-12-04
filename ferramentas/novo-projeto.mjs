import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nome = process.argv[2];
if (!nome || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(nome)) {
  console.error('Use um nome simples: node ferramentas/novo-projeto.mjs meu-video');
  process.exit(1);
}
const destino = path.join(raiz, 'projetos', nome);
try {
  fs.mkdirSync(destino); // sem recursive: nunca reutiliza projeto existente
  for (const arquivo of ['briefing.md', 'roteiro.json'])
    fs.copyFileSync(path.join(raiz, 'modelos', arquivo), path.join(destino, arquivo), fs.constants.COPYFILE_EXCL);
  fs.mkdirSync(path.join(destino, 'render'));
  fs.writeFileSync(path.join(destino, 'fontes.md'), '# Fontes\n\nRegistre título, instituição, link, data e afirmação sustentada.\n', {flag: 'wx'});
  console.log(`Projeto criado: ${destino}`);
} catch (e) {
  console.error(`Não foi possível criar o projeto: ${e.message}`);
  process.exitCode = 1;
}
