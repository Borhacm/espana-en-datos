// Prepara la página animada de un gráfico de líneas o de un ranking: lee su JSON (data/charts) y su configuración (web/src/content/charts)
// y escribe un proyecto de HyperFrames en `dir`. Todo lo que se ve sale de esos dos sitios, salvo --titulo y --nota.
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { nice, ticks } from "d3-array";
import { srcText } from "../web/src/lib/sources-en.ts";
import { leerGrafico, origen, WEBS } from "./origen.mjs";

const AQUI = import.meta.dirname;
const MODULOS = join(AQUI, "node_modules");

/** Configuración de los gráficos de una web que se pueden animar: líneas y rankings. Los de Europa, con «europa/» delante */
export async function graficos(web = "espana") {
  const { raiz, prefijo } = origen(WEBS[web].prefijo);
  const dir = join(raiz, "web/src/content/charts");
  const mods = await Promise.all(readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => import(join(dir, f))));
  const todos = Object.assign({}, ...mods.map((m) => m.default));
  return Object.fromEntries(Object.entries(todos).filter(([, c]) => ["line", "rank"].includes(c.renderer)).map(([k, c]) => [prefijo + k, c]));
}

/** Nombres que la web abrevia para sus tablas */
const ENTEROS = { "C. Valenciana": "Comunidad Valenciana", "C. y León": "Castilla y León", "C.-La Mancha": "Castilla-La Mancha", "S.C. Tenerife": "Santa Cruz de Tenerife", "R. Unido": "Reino Unido", "Otras manuf.": "Otras manufacturas", "Ciclo comb.": "Ciclo combinado", "Fijos disc.": "Fijos discontinuos" };

/** Espacio de no separación entre la cifra y su «%»: no se parten al cambiar de línea */
const unir = (s) => s.replace(/(\d) %/g, "$1\u00a0%");

/** Nombre corto del tema: el título de su página hasta los dos puntos */
function tema(id, lang, raiz) {
  const src = readFileSync(join(raiz, `web/src/content/themes/${id}.ts`), "utf8");
  const titulo = src.match(/\n  title: \{([\s\S]*?)\}/)?.[1].match(new RegExp(`\\b${lang}: "([^"]+)"`))?.[1];
  if (!titulo) throw new Error(`No encuentro el título del tema «${id}»`);
  return titulo.split(":")[0];
}

/** Color de un partido, de la tabla de la web (PARTY_VAR en scripts/charts/core.ts); sin color propio, el de «Otros» */
function colorPartido(partido) {
  const tabla = readFileSync(join(WEBS.espana.raiz, "web/src/scripts/charts/core.ts"), "utf8").match(/PARTY_VAR[^{]*\{([\s\S]*?)\n\};/)?.[1];
  if (!tabla) throw new Error("No encuentro los colores de los partidos en core.ts");
  const colores = Object.fromEntries([...tabla.matchAll(/"?([\wÀ-ÿ ]+?)"?: "(--p-[\w-]+)"/g)].map((m) => [m[1].trim(), m[2]]));
  return colores[partido] ?? "--p-other";
}

/** Datos de un ranking: mismas filas, orden y colores que renderRank (web/src/scripts/charts/bars.ts) */
function ranking(id, cfg, chart, { lang, destacar, marcar, filas: maximo, titulo, sinPosicion, vertical, ocultar = [], dichas = [] }) {
  if (marcar.length) throw new Error("--marcar es solo para gráficos de líneas; en un ranking usa --destacar");
  if (chart.targets?.length || cfg.controls?.length || cfg.fixed) throw new Error(`${id} lleva objetivos o filtros, que el vídeo todavía no dibuja`);
  const extra = cfg.extraGeos ?? [];
  const g = (r) => chart.geos[r.geo] ?? {};
  const todas = chart.rows
    .filter((r) => typeof r.value === "number" && (g(r).eu || g(r).ccaa || g(r).aggregate || g(r).rank || extra.includes(r.geo)))
    .sort((a, b) => b.value - a.value);
  if (new Set(todas.map((r) => r.geo)).size !== todas.length) throw new Error(`${id} tiene más de un dato por fila`);

  const nombre = (r) => g(r)[lang] ?? r.name ?? r.geo;
  for (const o of ocultar) {
    const i = todas.findIndex((r) => nombre(r) === o);
    if (i < 0) throw new Error(`«${o}», que la ficha pide ocultar, no está en ${id}`);
    todas.splice(i, 1);
  }
  // --destacar admite el código o el nombre («Andalucía»)
  const elegidas = destacar.map((d) => {
    const r = todas.find((q) => q.geo === d) ?? todas.find((q) => nombre(q).toLowerCase() === d.toLowerCase());
    if (!r) throw new Error(`«${d}» no está en ${id}. Filas: ${todas.map((q) => `${nombre(q)} (${q.geo})`).join(", ")}`);
    return r.geo;
  });
  // Posición, contada como en los textos de la web: sin la UE, la media de España ni otras medias, y sin Ceuta y Melilla
  // entre las comunidades (son 17). Los empates la comparten. Los tramos («2 o 3 escaños», «101 a 500») no llevan número
  const esEspana = (r) => ["ES", "ESP"].includes(r.geo);
  const cuenta = (r) => !(g(r).aggregate || ["ES", "EU27", ...extra].includes(r.geo) || (g(r).ccaa && ["18", "19"].includes(r.geo)));
  const tramos = todas.some((r) => /^\d+ |\d{3}/.test(nombre(r)));
  const posicion = (r) => (sinPosicion || tramos || !cuenta(r) ? null : 1 + todas.filter((q) => cuenta(q) && q.value > r.value).length);
  const barras = todas.map((r) => ({
    nombre: nombre(r), v: r.value, pos: posicion(r), espana: esEspana(r), elegida: elegidas.includes(r.geo),
    fuerte: elegidas.includes(r.geo) || ["ES", "ESP", "EU27", ...extra].includes(r.geo),
    color: g(r).party ? colorPartido(r.geo) : elegidas.includes(r.geo) ? "--focus" : ["ES", "ESP"].includes(r.geo) ? "--es" : r.geo === "EU27" ? "--eu" : "--context",
  }));
  // Sin nada que destacar, todas en el color principal
  if (!barras.some((b) => b.fuerte || b.color !== "--context")) for (const b of barras) b.color = "--es";

  // Demasiadas filas para leerlas en un móvil: los dos extremos, las destacadas y las que cita el titular, y se dice
  // cuántas faltan. Las 17 comunidades con Ceuta, Melilla y España (20) caben enteras en el formato de LinkedIn, pero no en 9:16, donde la letra es mayor
  const tope = maximo ?? (barras.length > (vertical ? 14 : 22) ? 10 : barras.length);
  const fija = (b) => b.fuerte || titulo.includes(b.nombre) || dichas.includes(b.nombre);
  let visibles = barras;
  if (barras.length > tope) {
    const huecos = Math.max(2, tope - barras.filter(fija).length);
    const arriba = Math.ceil(huecos / 2), abajo = barras.length - Math.floor(huecos / 2);
    visibles = [];
    let fuera = [];
    // Un hueco ocupa una fila: si solo falta una, se dibuja
    const cerrar = () => { if (fuera.length) visibles.push(fuera.length === 1 ? fuera[0] : { faltan: fuera.length }); fuera = []; };
    barras.forEach((b, i) => { if (i < arriba || i >= abajo || fija(b)) { cerrar(); visibles.push(b); } else fuera.push(b); });
    cerrar();
  }
  return { barras: visibles };
}

export async function construir(id, dir, { lang = "es", destacar = [], marcar = [], filas, sinPosicion = false, vertical = false, voz, ficha, titulo, nota } = {}) {
  const { web, raiz, host, ruta, sitio, colores } = origen(id);
  const cfg = (await graficos(web))[id];
  if (!cfg) throw new Error(`«${id}» no es un gráfico de líneas ni un ranking. Míralos con: npm run crear -- --lista`);
  const chart = leerGrafico(id);
  // Nombres de la ficha del guion, y sin abreviar: en el vídeo hay sitio
  const enteros = { ...ENTEROS, ...ficha?.nombres };
  const propios = cfg.renderer === "rank" ? ranking(id, cfg, chart, { lang, destacar, marcar, filas, titulo: ficha ? "" : (titulo ?? chart.title[lang]), sinPosicion, vertical, ocultar: ficha?.ocultar, dichas: voz?.frases.map((f) => f.marca) }) : lineas(id, cfg, chart, { lang, destacar, marcar, filas, colores, solo: ficha?.series });
  for (const q of propios.barras ?? propios.series) if (q.nombre) q.nombre = enteros[q.k] ?? enteros[q.nombre] ?? q.nombre;
  if (voz) {
    if (voz.frases.length < 4) throw new Error(`El guion de ${id} necesita apertura, desarrollo y cierre: cuatro frases como mínimo`);
    for (const { marca } of voz.frases) {
      if (marca && !(propios.barras ? propios.barras.some((b) => b.nombre === marca) : propios.tiempos.includes(+marca))) throw new Error(`La marca [${marca}] del guion no está en el vídeo de ${id}`);
    }
    const fechas = propios.barras ? [] : voz.frases.filter((f) => f.marca).map((f) => +f.marca);
    if (fechas.some((t, i) => i && t <= fechas[i - 1])) throw new Error("Las fechas marcadas en el guion tienen que ir en orden");
  }
  const duracion = voz ? Math.ceil((voz.fin + 2) * 30) / 30 : cfg.renderer === "rank"
    // Las barras, después las destacadas una a una y, el resto del tiempo, el resultado quieto
    ? 15
    // 1 s con el gráfico vacío, 7 s de dibujo, 1,2 s de pausa en cada marca y 3,5 s con el resultado
    : 11.5 + 1.2 * propios.marcas.length;
  const datos = {
    lang, ...propios,
    voz: voz ? { frases: voz.frases, fin: voz.fin } : null,
    ficha: ficha ? Object.fromEntries(Object.entries(ficha).map(([k, v]) => [k, typeof v === "string" ? unir(v) : v])) : null,
    digitos: cfg.digits ?? 1,
    porcentaje: chart.unit[lang].startsWith("%"),
    tema: tema(chart.theme, lang, raiz),
    titulo: unir(titulo ?? chart.title[lang]),
    subtitulo: unir(chart.subtitle[lang]),
    // Las mismas fuentes que la web (Figure.astro), incluidas las secundarias
    fuente: `${lang === "es" ? "Fuente" : "Source"}: ${[chart.source, ...(chart.source.also ?? [])].map((f) => srcText(f.name, lang)).join("; ")}.${nota ? ` ${nota}` : ""}`,
    sitio: vertical && lang === "es" ? "En datos" : sitio[lang], // en vertical, el nombre del canal de YouTube
    host: host + (lang === "es" ? "" : ruta.en),
  };

  mkdirSync(join(dir, "a"), { recursive: true });
  const copia = (desde, hasta) => copyFileSync(desde, join(dir, "a", hasta));
  copia(join(MODULOS, "gsap/dist/gsap.min.js"), "gsap.min.js");
  copia(join(MODULOS, "@bocalma/ds/dist/tokens.css"), "tokens.css");
  copia(join(raiz, "web/src/styles/global.css"), "global.css");
  // La web de Europa no tiene el color de España, que aquí destaca las filas y las líneas sin color propio
  if (web === "europa") appendFileSync(join(dir, "a/global.css"), "\n:root { --es: var(--focus); }\n");
  for (const [pkg, peso] of [["bricolage-grotesque", 700], ["inter", 400], ["inter", 600]]) {
    copia(join(MODULOS, `@fontsource/${pkg}/files/${pkg}-latin-${peso}-normal.woff2`), `${pkg}-${peso}.woff2`);
  }
  // «<» escapado: ningún texto de los datos puede cerrar la etiqueta <script>
  const json = JSON.stringify(datos).replaceAll("<", "\\u003c");
  const html = readFileSync(join(AQUI, voz ? "plantilla-corto.html" : "plantilla.html"), "utf8")
    .replaceAll("__LANG__", lang).replaceAll("__DURACION__", String(duracion))
    .replaceAll("__ALTO__", vertical ? "1920" : "1350").replaceAll("__FORMATO__", vertical ? "vertical" : "linkedin").replace("__DATOS__", () => json);
  writeFileSync(join(dir, "index.html"), html);
  return { duracion };
}

/** Datos de un gráfico de líneas */
function lineas(id, cfg, chart, { lang, destacar, marcar, filas: maximo, colores, solo }) {
  if (maximo) throw new Error("--filas es solo para rankings");
  if (!cfg.series) throw new Error(`${id} no dice qué series dibujar`);
  const clave = (r) => r.series ?? r.geo;
  // Igual que en la web: el año en curso, incompleto, no se dibuja
  const filas = chart.rows.filter((r) => r.value != null && r.time !== String(chart.partial_year ?? ""));
  const texto = (t) => (typeof t === "string" ? t : t?.[lang]);
  const ajena = solo?.find((k) => !cfg.series.includes(k));
  if (ajena) throw new Error(`La serie «${ajena}» no está en ${id}. Series: ${cfg.series.join(", ")}`);
  const series = cfg.series.filter((k) => !solo?.length || solo.includes(k)).map((k) => {
    const puntos = filas.filter((r) => clave(r) === k).map((r) => [+r.time, r.value]).sort((a, b) => a[0] - b[0]);
    if (!puntos.length) throw new Error(`La serie «${k}» de ${id} no tiene datos`);
    return {
      k, puntos,
      nombre: texto(chart.short_labels?.[k]) ?? texto(chart.dimensions?.series?.[k]) ?? texto(chart.geos?.[k]) ?? k,
      color: cfg.seriesColors?.[k] ?? colores?.[k] ?? "--es",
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

  return {
    series, marcas, tiempos, t0, t1, y0, y1,
    ejeY: ticks(y0, y1, 5),
    ref: chart.ref_line ? { v: chart.ref_line.value, etiqueta: texto(chart.ref_line.label) } : null,
    eventos: (chart.events ?? []).filter((e) => e.time >= t0 && e.time <= t1).map((e) => ({ t: e.time, etiqueta: texto(e.label) })),
  };
}
