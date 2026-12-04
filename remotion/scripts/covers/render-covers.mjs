// Renderiza todas as capas de src/covers/covers.json em PNG.
// Uso: node scripts/covers/render-covers.mjs [id-do-episodio]
// Saída: ../Capas/<id>-<idioma>-<vertical|wide>.png  (pasta Films\Capas)

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const only = process.argv[2];
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "src/covers/covers.json"), "utf8"));
const outDir = path.resolve(ROOT, "..", "Capas");
fs.mkdirSync(outDir, { recursive: true });

let failed = 0;
for (const c of data.covers) {
  if (only && c.id !== only) continue;
  for (const lang of ["pt", "en"]) {
    for (const fmt of ["vertical", "wide"]) {
      const comp = `Capa-${c.id}-${lang}-${fmt}`;
      const out = path.join(outDir, `${c.id}-${lang}-${fmt}.png`);
      console.log(`Renderizando ${comp} ...`);
      const r = spawnSync("npx", ["remotion", "still", "src/index.ts", comp, out], { stdio: "inherit", shell: true });
      if (r.status !== 0) failed++;
    }
  }
}
console.log(failed ? `\n${failed} capa(s) falharam.` : `\nCapas salvas em ${outDir}`);
process.exit(failed ? 1 : 0);
