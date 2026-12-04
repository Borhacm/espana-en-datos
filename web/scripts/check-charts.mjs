// Comprueba que todos los gráficos de la web compilada se dibujan.
// Uso: npm run build && npm run check   (necesita Chromium: npx playwright install chromium)
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { chromium } from "playwright";

const DIST = new URL("../dist/", import.meta.url).pathname;
const PORT = 4400 + Math.floor(Math.random() * 400);

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return pages(p);
    return name === "index.html" ? ["/" + relative(DIST, dir).replace(/\\/g, "/") + (relative(DIST, dir) ? "/" : "")] : [];
  });
}

// Servidor estático mínimo sobre dist/ (independiente de astro preview, que solo admite uno por proyecto)
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(PORT, "127.0.0.1");
const base = `http://127.0.0.1:${PORT}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));

let total = 0;
const failed = [];
const unnamed = [];
// Todas las páginas: español en la raíz e inglés bajo /en/
// Sin las páginas de redirección de Astro (redirects de astro.config.mjs): navegan solas y no tienen gráficos
const isRedirect = (path) => /<meta http-equiv="refresh"/.test(readFileSync(join(DIST, path, "index.html"), "utf8").slice(0, 400));
const paths = pages(DIST).filter((p) => !isRedirect(p)).sort();
for (const path of paths) {
  await page.goto(base + path, { waitUntil: "load" });
  const figs = await page.$$("figure[data-chart]");
  // Predicción del lector pendiente: el gráfico no se dibuja hasta responder; se revela sin estimar
  for (const b of await page.$$("figure.guess-pending [data-guess-skip]")) await b.click();
  for (const f of figs) { await f.scrollIntoViewIfNeeded(); await page.waitForTimeout(150); }
  await page.waitForTimeout(600);
  const states = await page.$$eval("figure[data-chart]", (fs) => fs.map((f) => [f.id, f.querySelector("[data-plot]")?.dataset.ready === "true"]));
  total += states.length;
  for (const [id, ok] of states) if (!ok) failed.push(`${path}#${id}`);
  // Grupos de opciones con nombre legible (no la clave interna: «measure», «bloc»); ver DIM_NAMES en main.ts
  const keys = await page.$$eval("[role=radiogroup], [role=tablist]", (gs) => gs.filter((g) => !g.getAttribute("aria-labelledby")).map((g) => g.getAttribute("aria-label") ?? "").filter((l) => !l || /^[a-z_0-9]+$/.test(l)));
  for (const k of keys) unnamed.push(`${path}: «${k}»`);
}
await browser.close();
server.close();

console.log(`${total} gráficos comprobados en ${paths.length} páginas`);
for (const e of errors) console.log("ERROR JS", e);
for (const f of failed) console.log("NO SE DIBUJA", f);
for (const u of unnamed) console.log("GRUPO SIN NOMBRE", u);

// Titulares (MANUAL: como mucho 110 caracteres; el resto de la cifra, al subtítulo). Más de 150 es un error.
const CHARTS = new URL("../../data/charts/", import.meta.url).pathname;
const long = [];
for (const name of readdirSync(CHARTS).filter((n) => n.endsWith(".json"))) {
  const c = JSON.parse(readFileSync(join(CHARTS, name), "utf8"));
  for (const [lang, title] of Object.entries(c.title ?? {})) if (title.length > 110) long.push({ id: c.id, lang, n: title.length });
}
long.sort((a, b) => b.n - a.n);
const tooLong = long.filter((l) => l.n > 150);
for (const l of long) console.log(l.n > 150 ? "ERROR" : "AVISO", `titular de ${l.n} caracteres: ${l.id} (${l.lang})`);
console.log(`${long.length} titulares de más de 110 caracteres; ${tooLong.length} de más de 150`);
process.exit(failed.length || errors.length || tooLong.length || unnamed.length ? 1 : 0);
