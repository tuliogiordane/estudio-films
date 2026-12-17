// Quadros de teste de modelos (Eps. 16, 17, 12): um bundle, um navegador, um quadro por `q`, em sequência (concurrency 1).
// uso (em remotion/): node scripts/modelos/quadros.mjs <entry> <comp> <pasta> q1,q2,...
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(path.join(process.cwd(), "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition, openBrowser } = require("@remotion/renderer");
const [entry, id, dir, qs] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry), rspack: true });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
for (const q of qs.split(",")) {
  const inputProps = { q };
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, chromiumOptions });
  await renderStill({ composition, serveUrl, frame: 0, inputProps, output: path.resolve(dir, `${q}.png`), puppeteerInstance: browser, chromiumOptions,
    onBrowserLog: (l) => { if (/lupa|warn|Error/i.test(l.text)) console.log(q, l.text.slice(0, 200)); } });
  console.log("ok", q);
}
await browser.close({ silent: true });
