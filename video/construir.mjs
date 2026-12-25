// Prepara la página animada de un gráfico de líneas: lee su JSON (data/charts) y su configuración (web/src/content/charts)
// y escribe un proyecto de HyperFrames en `dir`. Todo lo que se ve sale de esos dos sitios, salvo --titulo y --nota.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { nice, ticks } from "d3-array";
import { srcText } from "../web/src/lib/sources-en.ts";

const AQUI = import.meta.dirname;
const RAIZ = join(AQUI, "..");
const MODULOS = join(AQUI, "node_modules");

/** Configuración de todos los gráficos de líneas de la web */
export async function graficosDeLineas() {
  const dir = join(RAIZ, "web/src/content/charts");
  const mods = await Promise.all(readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => import(join(dir, f))));
  const todos = Object.assign({}, ...mods.map((m) => m.default));
  return Object.fromEntries(Object.entries(todos).filter(([, c]) => c.renderer === "line"));
}

/** Espacio de no separación entre la cifra y su «%»: no se parten al cambiar de línea */
const unir = (s) => s.replace(/(\d) %/g, "$1\u00a0%");

/** Nombre corto del tema: el título de su página hasta los dos puntos */
function tema(id, lang) {
  const src = readFileSync(join(RAIZ, `web/src/content/themes/${id}.ts`), "utf8");
  const titulo = src.match(/\n  title: \{([\s\S]*?)\}/)?.[1].match(new RegExp(`\\b${lang}: "([^"]+)"`))?.[1];
  if (!titulo) throw new Error(`No encuentro el título del tema «${id}»`);
  return titulo.split(":")[0];
}

export async function construir(id, dir, { lang = "es", destacar = [], marcar = [], titulo, nota } = {}) {
  const lineas = await graficosDeLineas();
  const cfg = lineas[id];
  if (!cfg) throw new Error(`«${id}» no es un gráfico de líneas. Disponibles:\n  ${Object.keys(lineas).sort().join("\n  ")}`);
  const chart = JSON.parse(readFileSync(join(RAIZ, `data/charts/${id}.json`), "utf8"));

  const clave = (r) => r.series ?? r.geo;
  // Igual que en la web: el año en curso, incompleto, no se dibuja
  const filas = chart.rows.filter((r) => r.value != null && r.time !== String(chart.partial_year ?? ""));
  const texto = (t) => (typeof t === "string" ? t : t?.[lang]);
  const series = cfg.series.map((k) => {
    const puntos = filas.filter((r) => clave(r) === k).map((r) => [+r.time, r.value]).sort((a, b) => a[0] - b[0]);
    if (!puntos.length) throw new Error(`La serie «${k}» de ${id} no tiene datos`);
    return {
      k, puntos,
      nombre: texto(chart.short_labels?.[k]) ?? texto(chart.dimensions?.series?.[k]) ?? texto(chart.geos?.[k]) ?? k,
      color: cfg.seriesColors?.[k] ?? "--es",
      destacada: destacar.includes(k),
    };
  });

  const claves = series.map((s) => s.k);
  for (const k of [...destacar, ...marcar.map((m) => m.serie)]) {
    if (!claves.includes(k)) throw new Error(`La serie «${k}» no está en ${id}. Series: ${claves.join(", ")}`);
  }
  const marcas = marcar.map(({ serie, tiempo }) => {
    const p = series.find((s) => s.k === serie).puntos.find((q) => q[0] === +tiempo);
    if (!p) throw new Error(`La serie «${serie}» no tiene dato en ${tiempo}`);
    return { k: serie, t: p[0], v: p[1], etiqueta: texto(chart.time_labels?.[tiempo]) ?? String(tiempo) };
  }).sort((a, b) => a.t - b.t);

  const valores = series.flatMap((s) => s.puntos.map((p) => p[1]));
  if (chart.ref_line) valores.push(chart.ref_line.value);
  const [y0, y1] = nice(Math.min(cfg.domainMin ?? Infinity, ...valores), Math.max(...valores), 5);
  const tiempos = [...new Set(series.flatMap((s) => s.puntos.map((p) => p[0])))].sort((a, b) => a - b);
  const [t0, t1] = [tiempos[0], tiempos.at(-1)];

  const datos = {
    lang, series, marcas, tiempos, t0, t1, y0, y1,
    ejeY: ticks(y0, y1, 5),
    digitos: cfg.digits ?? 1,
    porcentaje: chart.unit[lang].startsWith("%"),
    tema: tema(chart.theme, lang),
    titulo: unir(titulo ?? chart.title[lang]),
    subtitulo: unir(chart.subtitle[lang]),
    // Las mismas fuentes que la web (Figure.astro), incluidas las secundarias
    fuente: `${lang === "es" ? "Fuente" : "Source"}: ${[chart.source, ...(chart.source.also ?? [])].map((f) => srcText(f.name, lang)).join("; ")}.${nota ? ` ${nota}` : ""}`,
    sitio: lang === "es" ? "España en datos" : "Spain in data",
    host: `espanaendatos.bocal.online${lang === "es" ? "" : "/en"}`,
    ref: chart.ref_line ? { v: chart.ref_line.value, etiqueta: texto(chart.ref_line.label) } : null,
    eventos: (chart.events ?? []).filter((e) => e.time >= t0 && e.time <= t1).map((e) => ({ t: e.time, etiqueta: texto(e.label) })),
  };
  // 1 s con el gráfico vacío, 7 s de dibujo, 1,2 s de pausa en cada marca y 3,5 s con el resultado
  const duracion = 11.5 + 1.2 * marcas.length;

  mkdirSync(join(dir, "a"), { recursive: true });
  const copia = (desde, hasta) => copyFileSync(desde, join(dir, "a", hasta));
  copia(join(MODULOS, "gsap/dist/gsap.min.js"), "gsap.min.js");
  copia(join(MODULOS, "@bocalma/ds/dist/tokens.css"), "tokens.css");
  copia(join(RAIZ, "web/src/styles/global.css"), "global.css");
  for (const [pkg, peso] of [["bricolage-grotesque", 700], ["inter", 400], ["inter", 600]]) {
    copia(join(MODULOS, `@fontsource/${pkg}/files/${pkg}-latin-${peso}-normal.woff2`), `${pkg}-${peso}.woff2`);
  }
  // «<» escapado: ningún texto de los datos puede cerrar la etiqueta <script>
  const json = JSON.stringify(datos).replaceAll("<", "\\u003c");
  const html = readFileSync(join(AQUI, "plantilla.html"), "utf8")
    .replaceAll("__LANG__", lang).replaceAll("__DURACION__", String(duracion)).replace("__DATOS__", () => json);
  writeFileSync(join(dir, "index.html"), html);
  return { duracion };
}
