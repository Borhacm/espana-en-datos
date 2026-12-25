import type { ChartConfig } from "../../lib/charts-config";
import { EXTRA_DIMENSIONS } from "../../lib/charts-config";
import type { StoryView } from "../../lib/content-types";
import type { Scene } from "./motion";
import { cssVar, LOCALE, type Lang } from "@bocalma/ds/dataviz";

// Primitivas comunes (SVG, números, tooltip, leyenda, ticks): en @bocalma/ds/dataviz. Aquí, lo propio de España en datos.
export { svg, cssVar, nf, LOCALE, tooltip, tipRow, legend, niceTicks, type Lang } from "@bocalma/ds/dataviz";

export type Row = Record<string, any> & { value: number };
export type Bi = { es: string; en: string };

export interface Chart {
  id: string;
  title: Bi;
  unit: Bi;
  geos: Record<string, Bi & { eu: boolean; aggregate: boolean }>;
  dimensions?: Record<string, Record<string, Bi>>;
  rows: Row[];
  [k: string]: any;
}

export interface RenderContext {
  chart: Chart;
  cfg: ChartConfig;
  lang: Lang;
  state: Record<string, string>;
  focus: string | null;
  plot: HTMLElement;
  legend: HTMLElement;
  width: number;
  /** Estado pedido por el paso activo de una historia guiada (solo gráficos de líneas) */
  view?: StoryView;
  /** Estimación del lector (predicción antes del dato): territorio y valor */
  guess?: { geo: string; value: number };
  /** Animación del gráfico recién dibujado: la deja el renderizador y la pone en marcha main.ts (ver motion.ts) */
  scene?: Scene;
}

const BLOC_VAR: Record<string, string> = { ES: "--es", ESP: "--es", EU27: "--eu" };

/** Color de cada partido. Los que no tienen color propio van en gris («Otros»). */
export const PARTY_VAR: Record<string, string> = {
  PP: "--p-pp", PSOE: "--p-psoe", Vox: "--p-vox", Sumar: "--p-sumar", Podemos: "--p-podemos", SALF: "--p-salf",
  PNV: "--p-pnv", "EH Bildu": "--p-bildu", UPN: "--p-upn", Junts: "--p-junts", ERC: "--p-erc", BNG: "--p-bng", CC: "--p-cc",
  // Mismo espacio político que Junts (lo indica la sigla en el tooltip)
  CiU: "--p-junts", PDeCAT: "--p-junts", JxCat: "--p-junts",
};
export const partyColor = (party: string) => cssVar(PARTY_VAR[party] ?? "--p-other");

/** Nombre visible de cada partido cuando no coincide con su clave en los datos. Frente Amplio sustituye a Sumar desde
 *  septiembre de 2026 y sigue su serie (ver la nota de datasets/encuestas.py). */
export const PARTY_LABEL: Record<string, string> = { Sumar: "Sumar/FA" };
export const partyLabel = (party: string) => PARTY_LABEL[party] ?? party;

/** El color sigue a la entidad, nunca a su posición. */
export function colorFor(geo: string, focus: string | null): string {
  if (geo === focus) return cssVar("--focus");
  return cssVar(BLOC_VAR[geo] ?? "--context");
}

export function isHighlighted(geo: string, focus: string | null): boolean {
  return geo === "EU27" || geo === "ES" || geo === focus || geo in BLOC_VAR;
}

/** Signo de porcentaje: con espacio en español (12 %), pegado en inglés (12%) */
export const pctSign = (lang: Lang) => (lang === "es" ? " %" : "%");

/** Idioma de la página (para los scripts que no reciben un contexto de gráfico) */
export const pageLang = (): Lang => (document.documentElement.lang === "en" ? "en" : "es");

/** Fecha corta o larga en el idioma de la página: «3 oct 2026» / «3 Oct 2026», «3 de octubre de 2026» / «3 October 2026» */
export function fmtDay(lang: Lang, dt: Date, style: "short" | "long" = "short"): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: style, year: "numeric" }).format(dt).replace(/\.(?= )/g, "");
}

export function geoName(chart: Chart, geo: string, lang: Lang): string {
  // Con datos de V-Dem, la UE es la mediana de los 27: se dice en la etiqueta
  return chart.geos[geo]?.[lang] ?? chart.rows.find((r) => r.geo === geo)?.name ?? geo;
}

export function dimLabel(chart: Chart, dim: string, key: string, lang: Lang): string {
  return chart.dimensions?.[dim]?.[key]?.[lang] ?? EXTRA_DIMENSIONS[dim]?.[key]?.[lang] ?? key;
}

/** Filtra por el estado de los controles y los filtros fijos. */
export function slice(ctx: RenderContext, skip: string[] = []): Row[] {
  const filters = { ...(ctx.cfg.fixed ?? {}), ...ctx.state };
  const valueKey = ctx.cfg.valueFrom ? ctx.cfg.valueFrom.map[ctx.state[ctx.cfg.valueFrom.control]] : "value";
  const out: Row[] = [];
  for (const r of ctx.chart.rows) {
    let ok = true;
    for (const [k, v] of Object.entries(filters)) {
      if (skip.includes(k) || k === ctx.cfg.valueFrom?.control) continue;
      if (r[k] !== undefined && r[k] !== v) { ok = false; break; }
    }
    if (!ok) continue;
    const value = r[valueKey];
    if (typeof value === "number") out.push({ ...r, value });
  }
  return out;
}
