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
const ENTRADA = 0.3, PAUSA = 0.3;
// Quita graves de fondo, da algo de cuerpo, suaviza las eses e iguala el volumen al de las redes
const SONIDO = "highpass=f=70,equalizer=f=200:t=q:w=1:g=2,equalizer=f=6500:t=q:w=1.5:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5";

function ejecutar(cmd, args, opciones = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opciones });
  if (r.error) throw new Error(`No se puede ejecutar ${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} ha fallado:\n${r.stderr.slice(-3000)}`);
  return r.stdout;
}

/** Frases del guion: una por línea, con «[2019]» o «[España]» delante si el gráfico tiene que llegar ahí con ella */
export function leerGuion(id) {
  const archivo = join(AQUI, "guiones", `${id}.txt`);
  if (!existsSync(archivo)) throw new Error(`Falta el guion: video/guiones/${id}.txt`);
  const frases = readFileSync(archivo, "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [, marca, texto] = l.match(/^(?:\[([^\]]+)\]\s*)?(.+)$/);
    return { marca: marca ?? null, texto };
  });
  if (!frases.length) throw new Error(`El guion de ${id} está vacío`);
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

/** Parte una frase en rótulos de dos líneas, mejor tras una coma o dos puntos, con duración proporcional a lo que se tarda en decirlos */
function rotulos({ texto, desde, hasta }) {
  const palabras = texto.replace(/(\d) %/g, "$1\u00a0%").split(" "), n = Math.ceil(texto.length / 50), trozos = [];
  for (let resto = palabras, quedan = n; quedan; quedan--) {
    const ideal = resto.join(" ").length / quedan;
    const coste = (k) => Math.abs(resto.slice(0, k).join(" ").length - ideal) - (/[,:;.?]$/.test(resto[k - 1]) ? 14 : 0);
    const corte = quedan === 1 ? resto.length : resto.slice(1).map((_, k) => k + 1).sort((a, b) => coste(a) - coste(b))[0];
    trozos.push(resto.slice(0, corte).join(" "));
    resto = resto.slice(corte);
  }
  // Una cifra se escribe corta y se dice larga: cada dígito cuenta como cinco letras
  const dicho = (s) => s.length + 4 * (s.match(/\d/g)?.length ?? 0) + 8 * (s.match(/%/g)?.length ?? 0);
  const total = trozos.reduce((n, s) => n + dicho(s), 0);
  let t = desde;
  return trozos.map((s) => ({ texto: s, desde: t, hasta: (t += ((hasta - desde) * dicho(s)) / total) }));
}

/** Locuta el guion. Devuelve el WAV, los tiempos de cada frase y los subtítulos */
export function locutar(frases, dir) {
  mkdirSync(dir, { recursive: true });
  ejecutar("uv", ["run", "--no-project", "--with", "piper-tts==1.9.2", "python", join(AQUI, "voz.py"), modelo(), String(HABLANTE), dir], { input: JSON.stringify(frases) });
  let t = ENTRADA;
  const tiempos = frases.map((f, i) => {
    const dura = Number(ejecutar("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(dir, `${i}.wav`)]));
    const q = { ...f, desde: t, hasta: t + dura };
    t = q.hasta + PAUSA;
    return q;
  });
  const wav = join(dir, "voz.wav");
  const filtro = tiempos.map((q, i) => `[${i}]adelay=${Math.round(q.desde * 1000)}:all=1[a${i}]`).join(";")
    + `;${tiempos.map((_, i) => `[a${i}]`).join("")}amix=inputs=${tiempos.length}:normalize=0,${SONIDO},aresample=48000`;
  ejecutar("ffmpeg", ["-v", "error", "-y", ...tiempos.flatMap((_, i) => ["-i", join(dir, `${i}.wav`)]), "-filter_complex", filtro, wav]);
  return { wav, fin: tiempos.at(-1).hasta, frases: tiempos.map(({ marca, desde, hasta }) => ({ marca, desde, hasta })), rotulos: tiempos.flatMap(rotulos) };
}
