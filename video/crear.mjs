// Vídeo de un gráfico de líneas o de un ranking: 1080 × 1350 para LinkedIn o, con --vertical, 1080 × 1920 para Shorts y Reels. Uso y opciones en README.md.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { construir, graficos } from "./construir.mjs";
import { leerGrafico } from "./origen.mjs";
import { comprobarCifras, leerFicha, leerGuion, locutar } from "./voz.mjs";

const AQUI = import.meta.dirname;

function ejecutar(cmd, args) {
  const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1" };
  // Sesiones en la nube de Claude: el Chromium ya instalado (en otro equipo, HyperFrames busca o descarga el suyo)
  if (!env.HYPERFRAMES_BROWSER_PATH && existsSync("/opt/pw-browsers/chromium")) env.HYPERFRAMES_BROWSER_PATH = "/opt/pw-browsers/chromium";
  const r = spawnSync(cmd, args, { env, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) throw new Error(`No se puede ejecutar ${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} ha fallado:\n${(r.stdout + r.stderr).slice(-3000)}`);
}

try {
  const { values: o, positionals: [id] } = parseArgs({
    allowPositionals: true,
    options: {
      destacar: { type: "string" }, marcar: { type: "string" }, titulo: { type: "string" }, nota: { type: "string" }, filas: { type: "string" },
      "sin-posicion": { type: "boolean", default: false },
      vertical: { type: "boolean", default: false }, voz: { type: "boolean", default: false }, en: { type: "boolean", default: false }, lista: { type: "boolean", default: false },
    },
  });
  if (o.lista || !id) {
    console.log([...Object.keys(await graficos()), ...Object.keys(await graficos("europa"))].sort().join("\n"));
    if (!o.lista) throw new Error("\nFalta el identificador del gráfico: npm run crear -- <id>");
    process.exit(0);
  }
  const lista = (s) => (s ? s.split(",").map((v) => v.trim()) : []);
  const filas = o.filas === undefined ? undefined : Number(o.filas);
  if (filas !== undefined && !(Number.isInteger(filas) && filas >= 4)) throw new Error("--filas tiene que ser un número entero, 4 o más");
  const lang = o.en ? "en" : "es";
  const nombre = `${id.replace("/", "-")}-${lang}${o.vertical ? "-vertical" : ""}${o.voz ? "-voz" : ""}`;
  const trabajo = join(AQUI, ".trabajo", nombre);
  const salida = join(AQUI, "salida");
  rmSync(trabajo, { recursive: true, force: true });
  mkdirSync(salida, { recursive: true });
  let voz, ficha;
  if (o.voz) {
    if (o.en) throw new Error("--voz solo está en español por ahora");
    if (!o.vertical) throw new Error("--voz va con --vertical");
    const guion = leerGuion(id);
    ficha = leerFicha(id);
    comprobarCifras([...guion, ...[ficha.gancho, ficha.titular, ficha.unidad, ficha.cierre, ficha.pregunta].map((texto) => ({ texto }))], leerGrafico(id));
    voz = locutar(guion, join(trabajo, "voz"), id);
    if (voz.borrador) console.error(`${id}: sin grabar. Sale con la voz de borrador, que no se publica`);
  }
  const { duracion } = await construir(id, trabajo, {
    lang, filas, vertical: o.vertical, voz, ficha, sinPosicion: o["sin-posicion"], destacar: [...lista(o.destacar), ...(ficha?.destacar ?? [])], titulo: o.titulo, nota: o.nota,
    marcar: lista(o.marcar).map((m) => { const [serie, tiempo] = m.split(":"); return { serie, tiempo }; }),
  });

  const mp4 = join(salida, `${nombre}.mp4`), png = join(salida, `${nombre}.png`);
  ejecutar(process.execPath, [join(AQUI, "node_modules/hyperframes/bin/hyperframes.mjs"), "render", trabajo, ...(voz ? ["-f", "60", "--resolution", "portrait-1440p", "--crf", "10"] : ["-f", "30", "--crf", "12"]), "-o", mp4]);
  if (voz) {
    const mudo = join(trabajo, "mudo.mp4");
    renameSync(mp4, mudo);
    ejecutar("ffmpeg", ["-v", "error", "-y", "-i", mudo, "-i", voz.wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "apad", "-t", String(duracion), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mp4]);
  }
  // Portada: el gráfico terminado (el primer fotograma está casi vacío)
  ejecutar("ffmpeg", ["-v", "error", "-y", "-ss", String(duracion - 0.5), "-i", mp4, "-frames:v", "1", png]);
  rmSync(trabajo, { recursive: true, force: true });
  console.log(`${mp4}\n${png}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
