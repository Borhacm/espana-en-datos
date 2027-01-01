// Comprueba en la web compilada que cada acción manda su evento, con sus parámetros, y que no manda otros.
// No sale nada a Google: se corta todo lo que no sea local. Uso: npm run build && npm run check:analytics
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const DIST = new URL("../dist/", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = existsSync(file);
  if (!found) file = join(DIST, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

// Página: pasos [nombre, acción, eventos esperados (nombre y parámetros que tienen que estar)]
const click = (sel, which = "first") => (p) => p.locator(sel)[which]().click();
const pick = (sel, index) => (p) => p.locator(sel).first().selectOption({ index });
const any = Symbol("cualquier valor");
const fig = "figure[data-chart]";
const PAGES = {
  "/": [
    ["enlace de la portada", click("[data-ev-section=themes] a.all"), [["home_click", { location: "themes", link_path: "/temas/" }]]],
    ["fuente del gráfico de portada", click("[data-ev-section=hero] .source a"), [["outbound_click", {}], ["source_click", { chart_id: any }]]],
    ["comunidad", pick("[data-region-pick]", 3), [["focus_region", { region: any }]]],
    ["idioma", click("header a.lang"), [["language_switch", { language: "en" }]]],
    ["reabrir y rechazar cookies", async (p) => { await p.click("[data-open-consent]"); await p.click("[data-consent=denied]"); }, [["consent_choice", { choice: "denied" }]]],
  ],
  "/vivienda/": [
    ["gráfico visto", async (p) => { await p.locator(`${fig} [data-plot]:visible`).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(1600); }, [["chart_view", { chart_id: any }]], { atLeast: true }],
    ["predicción", async (p) => { await p.locator("[data-guess-input]").first().fill("20"); await p.locator(".guess-go:visible").first().click(); }, [["guess_submit", { chart_id: any, region: "España", guess_value: 20, guess_error: any }]]],
    ["vista de mapa", click(`${fig} .views [data-view=map]:visible`), [["chart_control", { chart_id: any, control_value: "Mapa" }]]],
    ["vista de tabla", click(`${fig} .views [data-view=table]:visible`), [["chart_table_open", { chart_id: any }]]],
    ["descarga CSV", click(`${fig} details[open] .download a >> nth=0`), [["data_download", { chart_id: any, file_format: "csv" }]]],
    ["descarga ficha", click(`${fig} details[open] .download a >> nth=1`), [["data_download", { chart_id: any, file_format: "txt" }]]],
    ["descarga JSON", click(`${fig} details[open] .download a >> nth=2`), [["data_download", { chart_id: any, file_format: "json" }]]],
    ["copiar enlace", click("[data-copy-link]:visible"), [["chart_link_copy", { chart_id: any }]]],
  ],
  "/jovenes/": [
    ["ver sin estimar", click("[data-guess-skip]:visible"), [["guess_skip", { chart_id: any }]]],
  ],
  "/empleo/": [
    ["reproducir", async (p) => { const b = p.locator("[data-play].ready:visible").first(); await b.click(); }, [["chart_play", { chart_id: any }]]],
  ],
  "/congreso/": [
    ["explorador: vista", click("[data-ex-view] button >> nth=1"), [["chart_control", { chart_id: "explorador", control_value: any }]]],
    ["explorador: legislatura", click("[data-ex-legs] label"), [["chart_control", { chart_id: "explorador", control_value: any }]]],
    ["explorador: todas", click("[data-ex-all]"), [["chart_control", { chart_id: "explorador" }]]],
    ["explorador: partido", pick("[data-ex-party]", 1), [["chart_control", { chart_id: "explorador", control_value: any }]]],
    ["explorador: tabla", click("[data-explorer] details.table-view > summary"), [["chart_table_open", { chart_id: "explorador" }]]],
    ["explorador: descarga", click("[data-explorer] a.download"), [["data_download", { chart_id: "explorador", file_format: "json" }]]],
    ["explorador: fuente", click("[data-explorer] .fig-foot a"), [["outbound_click", {}], ["source_click", { chart_id: "explorador" }]]],
  ],
  "/elecciones-29n/": [
    ["control de gráfico", click(`${fig} .controls [role=radio][aria-checked=false]:visible`), [["chart_control", { chart_id: any, control_value: any }]]],
    ["simulador: escenario", click("[data-sim] [data-preset]"), [["simulator_preset", { preset: any }]]],
    ["simulador: deslizador", (p) => p.locator("[data-sim] input[type=range]").first().fill("12"), [["simulator_use", {}]]],
  ],
  "/comunidades/": [["indicador", pick("[data-indicator]", 2), [["region_indicator", { indicator: any }]]]],
  "/comunidades/andalucia/": [["comparar", pick("[data-other]", 3), [["region_compare", { region: any }]]]],
  "/buscar/": [
    ["buscar", async (p) => { await p.fill("[data-search] input[name=q]", "paro"); await p.waitForTimeout(2000); }, [["search", { search_term: "paro" }]]],
    ["abrir resultado", click("[data-results] a:visible"), [["search_click", { position: 1 }]]],
    ["sin resultados", async (p) => { await p.fill("[data-search] input[name=q]", "xqzwvk"); await p.waitForTimeout(2000); }, [["search", { results_count: 0 }], ["search_no_results", {}]]],
  ],
  "/no-existe/": [["página 404", null, [["page_not_found", {}]]]],
};

const browser = await chromium.launch();
const lines = [];
let bad = 0;
// chart_view y web_vital llegan solos mientras se hace otra cosa: solo se miran en su propio paso
const PASSIVE = ["web_vital", "chart_view"];

async function run(url, steps) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-write"] });
  context.setDefaultTimeout(8000);
  await context.addCookies([{ name: "bocalma_consent", value: "denied", url: base }]);
  await context.route((u) => u.origin !== base, (r) => r.abort());
  const page = await context.newPage();
  let events = [];
  await page.exposeBinding("__event", (_, d) => events.push(d));
  await page.addInitScript(() => {
    addEventListener("ds:track", (e) => window.__event(e.detail));
    // Los enlaces no navegan ni descargan; los eventos ya han salido
    addEventListener("click", (e) => { if (e.target.closest?.("a[href]")) e.preventDefault(); });
  });
  await page.goto(base + url);
  await page.waitForTimeout(800);
  // Los gráficos se montan al acercarse a la pantalla
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(60); }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(500);
  for (const [name, act, expected, { atLeast = false } = {}] of steps) {
    if (act) events = [];
    let error;
    try { await act?.(page); } catch (e) { error = e.message.split("\n")[0]; }
    await page.waitForTimeout(200);
    const wanted = expected.map(([n]) => n);
    const got = events.filter((e) => wanted.includes(e.event) || !PASSIVE.includes(e.event));
    const matches = (e, [n, params]) => e.event === n && Object.entries(params).every(([k, v]) => (v === any ? e.params[k] !== undefined && e.params[k] !== "" : e.params[k] === v));
    const ok = !error && expected.every((x) => got.some((e) => matches(e, x))) && (atLeast || got.length === expected.length);
    if (!ok) bad++;
    lines.push(`${ok ? "ok   " : "FALLO"} ${url} ${name}${ok ? "" : `: ${error ?? JSON.stringify(got.map((e) => [e.event, e.params]))}`}`);
  }
  await context.close();
}

// La página vista se repite una sola vez, y solo cuando se acepta por primera vez (Consent.astro)
async function consent(name, cookie, clicks, expected) {
  const context = await browser.newContext();
  context.setDefaultTimeout(8000);
  if (cookie) await context.addCookies([{ name: "bocalma_consent", value: cookie, url: base }]);
  await context.route((u) => u.origin !== base, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(`${base}/sanidad/`);
  for (const value of clicks) {
    await page.evaluate(() => { document.querySelector("[data-consent-banner]").hidden = false; });
    await page.click(`[data-consent=${value}]`);
  }
  const sent = await page.evaluate(() => window.dataLayer.filter((a) => a[0] === "event" && a[1] === "page_view").length);
  if (sent !== expected) bad++;
  lines.push(`${sent === expected ? "ok   " : "FALLO"} cookies: ${name}${sent === expected ? "" : ` (${sent} páginas vistas repetidas, tocaban ${expected})`}`);
  await context.close();
}

// Contador sin cookies. Solo si la compilación lleva identificador (PUBLIC_UMAMI_ID=prueba npm run build).
// El script de Umami se sustituye por uno que apunta lo que recibe, y tarda, para probar la cola.
async function umami(name, { cookie, internal = false }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  context.setDefaultTimeout(8000);
  await context.addCookies([{ name: "bocalma_consent", value: cookie, url: base }]);
  await context.route((u) => u.origin !== base, async (r) => {
    if (!r.request().url().includes("umami")) return r.abort();
    await new Promise((d) => setTimeout(d, 1500));
    return r.fulfill({ contentType: "text/javascript", body: "window.umamiGot=[];window.umamiData={...document.querySelector('script[data-website-id]').dataset};window.umami={track:(e,d)=>umamiGot.push([e,d])}" });
  });
  const page = await context.newPage();
  await page.goto(`${base}/buscar/${internal ? "?internal=on" : ""}`);
  const early = page.locator("header a.lang").first();
  await early.evaluate((a) => { a.addEventListener("click", (e) => e.preventDefault()); a.click(); });
  await page.waitForTimeout(2200);
  await page.fill("[data-search] input[name=q]", "paro");
  await page.waitForTimeout(2000);
  const { got, data } = await page.evaluate(() => ({ got: window.umamiGot, data: window.umamiData }));
  const names = got?.map(([e]) => e) ?? [];
  const ok = internal ? !got
    : names.includes("language_switch") && names.includes("search") && !names.includes("web_vital")
      && !JSON.stringify(got).includes("paro") && data.excludeSearch === "true" && !!data.domains;
  if (!ok) bad++;
  lines.push(`${ok ? "ok   " : "FALLO"} umami: ${name}${ok ? "" : `: ${JSON.stringify({ got, data })}`}`);
  await context.close();
}
const withUmami = readFileSync(join(DIST, "index.html"), "utf8").includes("umami");

await Promise.all([
  ...(withUmami ? [umami("cuenta a quien rechaza las cookies", { cookie: "denied" }), umami("no cuenta el tráfico interno", { cookie: "granted", internal: true })] : []),
  ...Object.entries(PAGES).map(([url, steps]) => run(url, steps)),
  consent("aceptar por primera vez", null, ["granted", "granted"], 1),
  consent("rechazar y luego aceptar", null, ["denied", "granted"], 1),
  consent("rechazar", null, ["denied"], 0),
  consent("volver a aceptar", "granted", ["granted"], 0),
]);
await browser.close();
server.close();
console.log(lines.sort().join("\n"));
console.log(bad ? `\n${bad} acciones no miden lo que deben` : `\n${lines.length} acciones miden lo que deben`);
process.exit(bad ? 1 : 0);
