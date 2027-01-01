// Voz de los vídeos: lee guiones/<id>.txt, comprueba sus cifras contra los datos del gráfico y lo locuta en local con Piper
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const AQUI = import.meta.dirname;
// Voz de mujer del Sharvard Corpus (español de España, CC BY 3.0: hay que citarlo, ver README)
const PAQUETE = "vits-piper-es_ES-sharvard-medium";
const HUELLA = "b30a7a83df0518f0ee1c7039506648cade99f1f9b498fc49ed2ced2e2536bb5a";
const HABLANTE = 1;
const ENTRADA = 0.25, PAUSA = 0.35;
// Quita graves de fondo, da algo de cuerpo, suaviza las eses e iguala el volumen al de las redes
const SONIDO = "highpass=f=70,equalizer=f=200:t=q:w=1:g=2,equalizer=f=6500:t=q:w=1.5:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5";

// La grabación ya viene limpia: solo se iguala el volumen
const GRABADA = "highpass=f=60,loudnorm=I=-14:TP=-1.5";

function ejecutar(cmd, args, opciones = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opciones });
  if (r.error) throw new Error(`No se puede ejecutar ${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} ha fallado:\n${r.stderr.slice(-3000)}`);
  return r.stdout;
}

const FICHA = ["gancho", "titular", "unidad", "cierre", "pregunta", "destacar", "series", "ocultar"];
/** Lo que una frase puede ocupar en tres líneas de subtítulo, que se enseña entera: nunca se parte una frase en dos rótulos */
const MAX_FRASE = 105;

/** Las dos partes del guion: la ficha («gancho: …», con lo que se lee en pantalla) y, tras «---», las frases que se dicen */
function partes(id) {
  const archivo = join(AQUI, "guiones", `${id}.txt`);
  if (!existsSync(archivo)) throw new Error(`Falta el guion: video/guiones/${id}.txt`);
  const s = readFileSync(archivo, "utf8"), i = s.search(/^---$/m);
  return i < 0 ? { ficha: "", texto: s } : { ficha: s.slice(0, i), texto: s.slice(i + 3) };
}

/** Textos en pantalla de un vídeo con voz: apertura, titular corto, unidad, cierre, series o filas destacadas y nombres */
export function leerFicha(id) {
  const f = { nombres: {} };
  for (const l of partes(id).ficha.split("\n").map((q) => q.trim()).filter(Boolean)) {
    const [, clave, valor] = l.match(/^([^:]+):\s*(.+)$/) ?? [];
    if (clave?.startsWith("nombre ")) f.nombres[clave.slice(7).trim()] = valor;
    else if (FICHA.includes(clave)) f[clave] = valor;
    else throw new Error(`No entiendo esta línea de la ficha de ${id}: «${l}»`);
  }
  const falta = ["gancho", "titular", "unidad", "cierre", "pregunta"].filter((k) => !f[k]);
  if (falta.length) throw new Error(`A la ficha del guion de ${id} le falta: ${falta.join(", ")}`);
  for (const [k, max] of [["gancho", 60], ["titular", 48], ["unidad", 48], ["cierre", 60], ["pregunta", 52]]) if (f[k].length > max) throw new Error(`«${k}» de ${id} tiene ${f[k].length} caracteres; como mucho, ${max}`);
  for (const k of ["destacar", "series", "ocultar"]) f[k] = (f[k] ?? "").split(",").map((v) => v.trim()).filter(Boolean);
  return f;
}

/** Frases del guion: una por línea, con «[2019]» o «[España]» delante si el gráfico tiene que llegar ahí con ella */
export function leerGuion(id) {
  const frases = partes(id).texto.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [, marca, texto] = l.match(/^(?:\[([^\]]+)\]\s*)?(.+)$/);
    return { marca: marca ?? null, texto };
  });
  if (!frases.length) throw new Error(`El guion de ${id} está vacío`);
  const larga = frases.find((f) => f.texto.length > MAX_FRASE);
  if (larga) throw new Error(`Frase demasiado larga (${larga.texto.length} caracteres; como mucho, ${MAX_FRASE}): «${larga.texto}»`);
  return frases;
}

/** Cada cifra del guion tiene que estar en los datos, redondeada a los decimales con que se dice, o en los textos ya verificados del gráfico */
export function comprobarCifras(frases, chart) {
  const numeros = (s) => [...s.matchAll(/\d+(?:\.\d{3})*(?:,\d+)?/g)].map((m) => m[0]);
  const enTextos = new Set(numeros([chart.title.es, chart.subtitle.es, ...(chart.notes?.es ?? [])].join(" ")));
  const valores = chart.rows.flatMap((r) => Object.entries(r).filter(([k, v]) => k !== "geo" && typeof v === "number").map(([, v]) => Math.abs(v)));
  const fechas = new Set(chart.rows.flatMap((r) => String(r.time ?? "").match(/\d{4}/g) ?? []));
  const malas = numeros(frases.map((f) => f.texto).join(" ")).filter((n) => {
    const decimales = n.split(",")[1]?.length ?? 0, v = Number(n.replaceAll(".", "").replace(",", "."));
    return !enTextos.has(n) && !fechas.has(n) && !valores.some((q) => Math.abs(q - v) <= 0.5 * 10 ** -decimales + 1e-9);
  });
  if (malas.length) throw new Error(`Cifras del guion que no están en los datos del gráfico: ${malas.join(", ")}`);
}

function modelo() {
  const dir = join(AQUI, ".voz"), onnx = join(dir, PAQUETE, "es_ES-sharvard-medium.onnx");
  if (existsSync(onnx)) return onnx;
  mkdirSync(dir, { recursive: true });
  const tar = join(dir, `${PAQUETE}.tar.bz2`);
  ejecutar("curl", ["-fsSL", "--retry", "3", "-o", tar, `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${PAQUETE}.tar.bz2`]);
  if (createHash("sha256").update(readFileSync(tar)).digest("hex") !== HUELLA) throw new Error("La voz descargada no es la esperada (huella distinta)");
  ejecutar("tar", ["-xjf", tar, "-C", dir, "--no-same-owner"]);
  return onnx;
}

/** Cuándo se dice cada palabra de una frase, a ojo: en proporción a lo que se tarda en decirla */
function palabras({ texto, desde, hasta }) {
  const lista = texto.replace(/(\d) %/g, "$1\u00a0%").split(" ");
  // Una cifra se escribe corta y se dice larga: cada dígito cuenta como cinco letras. Tras un punto o una coma hay pausa
  const dicho = (p) => p.length + 1 + 4 * (p.match(/\d/g)?.length ?? 0) + 8 * (p.includes("%") ? 1 : 0) + (/[.?!:]$/.test(p) ? 6 : /,$/.test(p) ? 3 : 0);
  const total = lista.reduce((n, p) => n + dicho(p), 0);
  let t = desde;
  return lista.map((p) => { const q = { p, t }; t += ((hasta - desde) * dicho(p)) / total; return q; });
}

/** Grabación de un guion: voces/<id>/0.mp3, 1.mp3… y el texto exacto que se grabó. Si el guion ha cambiado, ya no vale */
export function grabacion(id) {
  const dir = join(AQUI, "voces", id), texto = join(dir, "guion.json");
  if (!existsSync(texto)) return null;
  const frases = leerGuion(id), { frases: dichas, voz } = JSON.parse(readFileSync(texto, "utf8"));
  if (JSON.stringify(dichas) !== JSON.stringify(frases.map((f) => f.texto))) return null;
  const audios = frases.map((_, i) => join(dir, `${i}.mp3`));
  return audios.every((a) => existsSync(a)) ? { audios, voz, texto } : null;
}

/** Guarda la grabación de un guion a partir de la dirección del audio de cada frase */
export function guardarGrabacion(id, voz, urls) {
  const frases = leerGuion(id).map((f) => f.texto), dir = join(AQUI, "voces", id);
  if (urls.length !== frases.length) throw new Error(`${id} tiene ${frases.length} frases y han llegado ${urls.length} audios`);
  mkdirSync(dir, { recursive: true });
  urls.forEach((u, i) => {
    const mp3 = join(dir, `${i}.mp3`);
    ejecutar("curl", ["-fsSL", "--retry", "3", "-o", mp3, u]);
    const dura = Number(ejecutar("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]));
    if (!(dura > 0.4 && dura < 20)) throw new Error(`El audio ${i} de ${id} dura ${dura} s: no parece bueno`);
  });
  writeFileSync(join(dir, "guion.json"), `${JSON.stringify({ voz, frases }, null, 2)}\n`);
}

/** Locuta el guion: con su grabación si la tiene y, si no, con Piper, que solo sirve de borrador. Devuelve el WAV, los tiempos de cada frase y los de sus palabras */
export function locutar(frases, dir, id) {
  mkdirSync(dir, { recursive: true });
  const buena = grabacion(id);
  // Sin el silencio de los extremos: las pausas las pone el montaje
  const recorte = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";
  if (buena) buena.audios.forEach((a, i) => ejecutar("ffmpeg", ["-v", "error", "-y", "-i", a, "-af", recorte, "-ar", "48000", "-ac", "1", join(dir, `${i}.wav`)]));
  else ejecutar("uv", ["run", "--no-project", "--with", "piper-tts==1.9.2", "python", join(AQUI, "voz.py"), modelo(), String(HABLANTE), dir], { input: JSON.stringify(frases) });
  let t = ENTRADA;
  const tiempos = frases.map((f, i) => {
    const dura = Number(ejecutar("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(dir, `${i}.wav`)]));
    const q = { ...f, desde: t, hasta: t + dura };
    t = q.hasta + PAUSA;
    return q;
  });
  const wav = join(dir, "voz.wav");
  const filtro = tiempos.map((q, i) => `[${i}]adelay=${Math.round(q.desde * 1000)}:all=1[a${i}]`).join(";")
    + `;${tiempos.map((_, i) => `[a${i}]`).join("")}amix=inputs=${tiempos.length}:normalize=0,${buena ? GRABADA : SONIDO},aresample=48000`;
  ejecutar("ffmpeg", ["-v", "error", "-y", ...tiempos.flatMap((_, i) => ["-i", join(dir, `${i}.wav`)]), "-filter_complex", filtro, wav]);
  return { wav, fin: tiempos.at(-1).hasta, borrador: !buena, frases: tiempos.map((q) => ({ marca: q.marca, desde: q.desde, hasta: q.hasta, palabras: palabras(q) })) };
}
