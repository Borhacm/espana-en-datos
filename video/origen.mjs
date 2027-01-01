// De qué web sale un gráfico. «vie1-europa-precios» es de España en datos; «europa/vig1-precio-real», de Europa en datos.
// Los datos de Europa se descargan en .europa/, en la versión que dice europa.ref: así el vídeo generado en GitHub y el que se publica son el mismo.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const AQUI = import.meta.dirname, REF = join(AQUI, "europa.ref"), COPIA = join(AQUI, ".europa");
const REPO = "https://github.com/Borhacm/europa-en-datos";
export const WEBS = {
  espana: { raiz: join(AQUI, ".."), prefijo: "", host: "espanaendatos.bocal.online", ruta: { es: "", en: "/en" }, sitio: { es: "España en datos", en: "Spain in data" } },
  europa: {
    raiz: COPIA, prefijo: "europa/", host: "europa.bocal.online", ruta: { es: "/es", en: "/en" }, sitio: { es: "Europa en datos", en: "Europe in data" },
    // Como BLOC_VAR en su web (scripts/charts/core.ts). Allí España no tiene color propio: aquí, el de país destacado
    colores: { USA: "--usa", CHN: "--chn", EU27: "--eu", EA: "--eu", GBR: "--context-strong", ESP: "--focus" },
  },
};

function git(...args) {
  const r = spawnSync("git", ["-C", COPIA, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`No se pueden descargar los datos de Europa en datos: ${r.stderr ?? r.error?.message}`);
  return r.stdout.trim();
}

let lista = false;
function preparar() {
  if (lista) return;
  const ref = readFileSync(REF, "utf8").trim();
  if (!/^[0-9a-f]{40}$/.test(ref)) throw new Error("europa.ref tiene que ser un commit completo de europa-en-datos");
  mkdirSync(COPIA, { recursive: true });
  git("init", "-q");
  if (spawnSync("git", ["-C", COPIA, "rev-parse", "-q", "--verify", "HEAD"], { encoding: "utf8" }).stdout.trim() !== ref) {
    git("fetch", "-q", "--depth", "1", REPO, ref);
    git("checkout", "-q", "-f", ref);
  }
  lista = true;
}

/** Web de un gráfico, su identificador allí y la ruta a sus archivos */
export function origen(id) {
  const web = id.startsWith("europa/") ? "europa" : "espana";
  if (web === "europa") preparar();
  return { web, ...WEBS[web], clave: id.slice(WEBS[web].prefijo.length) };
}

export const leerGrafico = (id) => {
  const { raiz, clave } = origen(id);
  return JSON.parse(readFileSync(join(raiz, `data/charts/${clave}.json`), "utf8"));
};

/** Pasa europa.ref a la última versión publicada de Europa en datos */
export function actualizarEuropa() {
  const r = spawnSync("git", ["ls-remote", REPO, "refs/heads/main"], { encoding: "utf8" });
  const ref = r.stdout?.split(/\s/)[0];
  if (!/^[0-9a-f]{40}$/.test(ref ?? "")) throw new Error(`No se puede leer ${REPO}: ${r.stderr}`);
  writeFileSync(REF, `${ref}\n`);
  return ref;
}
