// Cola de publicación (cola.yaml): valida, genera los vídeos que faltan, da los datos para publicar y anota lo publicado. Uso en README.md
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isMap, parseDocument } from "yaml";
import { graficos } from "./construir.mjs";
import { actualizarEuropa, leerGrafico, origen } from "./origen.mjs";
import { comprobarCifras, grabacion, guardarGrabacion, leerFicha, leerGuion } from "./voz.mjs";

const AQUI = import.meta.dirname, COLA = join(AQUI, "cola.yaml"), SALIDA = join(AQUI, "salida");
const DESCARGAS = "https://github.com/Borhacm/espana-en-datos/releases/download/videos";
const MAX_LOTE = 1000; // Letras por encargo de voz: hasta ahí, vidIQ cobra lo mismo
const REDES = ["youtube"];
const TOPE_MES = 20; // Metricool gratis, contando cada red
const CAMPOS = ["grafico", "fecha", "redes", "privacidad", "titulo", "texto", "etiquetas", "publicado"];

const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
const leer = (ruta) => readFileSync(ruta, "utf8");
const webDe = (e) => (e.grafico.startsWith("europa/") ? "europa" : "espana");

const falta = (e) => (Array.isArray(e.redes) ? e.redes : []).filter((r) => !e.publicado?.[r]);

/** Página publicada donde sale el gráfico */
function pagina(id) {
  const { raiz, host, ruta, clave } = origen(id), contenido = join(raiz, "web/src/content");
  for (const [dir, base] of [["themes", ""], ["notes", "notas/"]]) {
    for (const f of readdirSync(join(contenido, dir))) {
      const src = leer(join(contenido, dir, f));
      if (!src.includes(`"${clave}"`) || src.includes('status: "upcoming"')) continue;
      const slug = src.match(/\n  slug: \{ es: "([^"]+)"/)?.[1];
      if (slug) return `https://${host}${ruta.es}/${base}${slug}/`;
    }
  }
  throw new Error("el gráfico no está en ninguna página publicada");
}

/** Nombre del archivo, con una huella de todo lo que cambia el vídeo: si se corrige el dato o el guion, es otro archivo */
function archivo(id) {
  const h = createHash("sha256");
  const { raiz, clave } = origen(id);
  for (const f of [join(raiz, `data/charts/${clave}.json`), ...[`guiones/${id}.txt`, "plantilla-corto.html", "construir.mjs", "crear.mjs", "voz.mjs"].map((f) => join(AQUI, f))]) h.update(leer(f));
  for (const a of grabacion(id)?.audios ?? []) h.update(readFileSync(a));
  return `${id.replace("/", "-")}-es-${h.digest("hex").slice(0, 8)}.mp4`;
}

function validar(e, charts) {
  const sobra = Object.keys(e).find((k) => !CAMPOS.includes(k));
  if (sobra) throw new Error(`campo desconocido «${sobra}»`);
  if (!charts[e.grafico]) throw new Error("no es un gráfico de líneas ni un ranking");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha ?? "") || Number.isNaN(Date.parse(e.fecha))) throw new Error("la fecha tiene que ser AAAA-MM-DD");
  if (!e.redes?.length || e.redes.some((r) => !REDES.includes(r))) throw new Error(`redes admitidas: ${REDES.join(", ")}`);
  if (!["publico", "oculto"].includes(e.privacidad ?? "publico")) throw new Error("privacidad: publico u oculto");
  if (!e.titulo || e.titulo.length > 60 || /[<>]/.test(e.titulo)) throw new Error("el título es obligatorio, de 60 caracteres como mucho (en un móvil no se ve más) y sin < ni >");
  if (!e.texto || /[<>]/.test(e.texto)) throw new Error("falta el texto, o lleva < o >");
  if (`${e.titulo}${e.texto}`.includes("—")) throw new Error("sin rayas (—), como en la web");
  const chart = leerGrafico(e.grafico);
  // YouTube no deja poner enlaces a un canal nuevo
  if (/https?:|www\.|\.(com|es|online)\b/.test(e.texto)) throw new Error("sin enlaces en el texto");
  const f = leerFicha(e.grafico);
  comprobarCifras([...leerGuion(e.grafico), ...[e.titulo, e.texto, f.gancho, f.titular, f.unidad, f.cierre, f.pregunta].map((texto) => ({ texto }))], chart);
  pagina(e.grafico);
}

/** Todo lo que hace falta para publicar una entrada en una red */
function ficha(e, red) {
  const chart = leerGrafico(e.grafico);
  const fuentes = [chart.source, ...(chart.source.also ?? [])].map((f) => f.name).join("; ");
  return {
    grafico: e.grafico, red, titulo: e.titulo,
    texto: `${e.texto}\n\nFuente: ${fuentes}.\nEl gráfico completo está en la web de ${origen(e.grafico).sitio.es}.`,
    etiquetas: e.etiquetas ?? [], privacidad: { publico: "public", oculto: "unlisted" }[e.privacidad ?? "publico"],
    video: `${DESCARGAS}/${archivo(e.grafico)}`,
  };
}

function leerCola() {
  const doc = parseDocument(readFileSync(COLA, "utf8"));
  if (doc.errors.length) throw new Error(`cola.yaml: ${doc.errors[0].message}`);
  return { doc, cola: doc.toJS() ?? [] };
}

async function main([orden = "ver", ...args]) {
  if (orden === "actualizar-europa") return console.log(`Europa en datos, en la versión ${actualizarEuropa()}`);
  const { doc, cola } = leerCola();
  const charts = { ...(await graficos()), ...(cola.some((e) => webDe(e) === "europa" && falta(e).length) ? await graficos("europa") : {}) }, errores = [];
  const vistos = new Set();
  for (const e of cola) {
    try {
      if (vistos.has(e.grafico)) throw new Error("está dos veces en la cola");
      vistos.add(e.grafico);
      // Lo ya publicado no se revisa: sus datos pueden haber cambiado después
      if (falta(e).length) validar(e, charts);
    } catch (err) { errores.push(`${e.grafico}: ${err.message}`); }
  }
  if (errores.length) throw new Error(`La cola tiene errores:\n${errores.join("\n")}`);
  const mes = cola.flatMap((e) => Object.values(e.publicado ?? {})).filter((p) => p.fecha.startsWith(hoy().slice(0, 7))).length;

  if (orden === "ver") {
    for (const e of cola) for (const r of e.redes) console.log(`${e.fecha}  ${r}  ${e.publicado?.[r] ? `publicado ${e.publicado[r].fecha}` : grabacion(e.grafico) ? "listo" : "sin voz"}  ${e.grafico}  ${e.titulo}`);
    console.log(`\nEste mes: ${mes} de ${TOPE_MES} publicaciones`);
  } else if (orden === "crear") {
    // Genera los pendientes que no estén ya en salida/ ni en la lista de archivos ya subidos (--subidos a.mp4,b.mp4)
    const subidos = new Set((args[args.indexOf("--subidos") + 1] ?? "").split(","));
    for (const e of cola.filter((q) => falta(q).length)) {
      if (!grabacion(e.grafico)) { console.log(`sin voz, no se genera: ${e.grafico}`); continue; }
      const nombre = archivo(e.grafico);
      if ((args.includes("--subidos") && subidos.has(nombre)) || existsSync(join(SALIDA, "cola", nombre))) { console.log(`ya está: ${nombre}`); continue; }
      const r = spawnSync(process.execPath, [join(AQUI, "crear.mjs"), e.grafico, "--vertical", "--voz"], { stdio: ["ignore", "ignore", "inherit"] });
      if (r.status !== 0) throw new Error(`No se ha podido crear el vídeo de ${e.grafico}`);
      mkdirSync(join(SALIDA, "cola"), { recursive: true });
      renameSync(join(SALIDA, `${e.grafico.replace("/", "-")}-es-vertical-voz.mp4`), join(SALIDA, "cola", nombre));
      console.log(`creado: ${nombre}`);
    }
  } else if (orden === "siguiente") {
    // Uno por red y día: el más antiguo que ya toca, de la web que no salió la última vez si hay alguno. Vacío si no hay nada o se ha llegado al tope del mes
    const hechosHoy = new Set(cola.flatMap((e) => Object.entries(e.publicado ?? {}).filter(([, p]) => p.fecha === hoy()).map(([r]) => r)));
    const listos = cola.filter((e) => e.fecha <= hoy() && grabacion(e.grafico)).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const salen = REDES.filter((r) => !hechosHoy.has(r)).map((r) => {
      const ultimo = cola.filter((e) => e.publicado?.[r]).sort((a, b) => b.publicado[r].fecha.localeCompare(a.publicado[r].fecha))[0];
      const quedan = listos.filter((e) => falta(e).includes(r));
      return [quedan.find((e) => ultimo && webDe(e) !== webDe(ultimo)) ?? quedan[0], r];
    }).filter(([e]) => e).slice(0, Math.max(0, TOPE_MES - mes));
    if (mes >= TOPE_MES) console.error(`Tope del mes alcanzado: ${mes} de ${TOPE_MES}`);
    console.log(JSON.stringify(salen.map(([e, r]) => ficha(e, r)), null, 2));
  } else if (orden === "publicado") {
    const [grafico, red, enlace] = args;
    const i = cola.findIndex((e) => e.grafico === grafico);
    if (i < 0 || !cola[i].redes.includes(red)) throw new Error(`${grafico} no está en la cola para ${red}`);
    // Al programar se anota el enlace de Metricool; cuando sale, se cambia por el de la red sin tocar la fecha
    const previo = cola[i].publicado?.[red];
    if (previo && !(previo.enlace.startsWith("https://app.metricool.com/") && !enlace?.startsWith("https://app.metricool.com/"))) throw new Error(`${grafico} ya consta como publicado en ${red}`);
    if (!/^https:\/\//.test(enlace ?? "")) throw new Error("Uso: npm run cola -- publicado <gráfico> <red> <enlace>");
    if (!isMap(doc.getIn([i, "publicado"]))) doc.setIn([i, "publicado"], doc.createNode({}));
    doc.setIn([i, "publicado", red], doc.createNode({ fecha: previo?.fecha ?? hoy(), enlace }, { flow: true }));
    writeFileSync(COLA, doc.toString({ lineWidth: 0, flowCollectionPadding: false }));
    console.log(`Anotado: ${grafico} en ${red}`);
  } else if (orden === "voces") {
    // Guiones por grabar, en encargos que no pasan de MAX_LOTE letras
    const lotes = [];
    for (const e of cola.filter((q) => falta(q).length && !grabacion(q.grafico)).sort((a, b) => a.fecha.localeCompare(b.fecha))) {
      const frases = leerGuion(e.grafico).map((f) => f.texto), letras = frases.reduce((n, f) => n + f.length, 0);
      let lote = lotes.find((l) => l.letras + letras <= MAX_LOTE);
      if (!lote) lotes.push((lote = { letras: 0, guiones: [], scriptLines: [] }));
      lote.letras += letras;
      lote.guiones.push({ grafico: e.grafico, frases: frases.length });
      lote.scriptLines.push(...frases);
    }
    console.log(JSON.stringify(lotes, null, 2));
  } else if (orden === "guardar-voz") {
    const [grafico, voz, ...urls] = args;
    if (!cola.some((e) => e.grafico === grafico)) throw new Error(`${grafico} no está en la cola`);
    guardarGrabacion(grafico, voz, urls);
    console.log(`Grabado: ${grafico}`);
  } else throw new Error(`Orden desconocida: ${orden}. Hay: ver, voces, guardar-voz, crear, siguiente, publicado, actualizar-europa`);
}

main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
