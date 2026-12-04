// Descargas de cada gráfico, generadas en el build a partir del mismo JSON: CSV en formato largo (una fila por dato,
// con los nombres junto a los códigos) y una ficha en texto con título, unidad, fuente, licencia, fecha, notas y
// columnas. Mismo archivo en España en datos y Europa en datos; lo propio de cada sitio llega en `site`.
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import type { ChartData } from "./data";
import { EXTRA_DIMENSIONS } from "./charts-config";
import { formatDate, type Lang } from "./i18n";
import { label } from "./table";

export interface Site {
  name: Record<Lang, string>;
  url: string;
  /** Traducción del nombre de una fuente o licencia (España la traduce al inglés; Europa la deja tal cual) */
  src?: (s: string, lang: Lang) => string;
}

/** Gráficos con JSON en public/data/charts (durante la veda, sync-data retira las encuestas y no hay descarga). */
export function chartIds(): string[] {
  return readdirSync(resolve(process.cwd(), "public/data/charts")).filter((f: string) => f.endsWith(".json")).map((f: string) => f.slice(0, -5)).sort();
}

const quarter = (t: number, lang: Lang) => `${lang === "es" ? "T" : "Q"}${Math.round((t % 1) * 4) + 1} ${Math.floor(t)}`;

/** Columnas del CSV: las de las filas del JSON, cada código seguido de su nombre si lo tiene. */
function columns(chart: ChartData): { key: string; of?: string }[] {
  const keys: string[] = [];
  for (const r of chart.rows) for (const k of Object.keys(r)) if (!keys.includes(k)) keys.push(k);
  // value y flag al final, como en una tabla de datos
  const order = [...keys.filter((k) => k !== "value" && k !== "flag"), ...keys.filter((k) => k === "value"), ...keys.filter((k) => k === "flag")];
  const out: { key: string; of?: string }[] = [];
  for (const k of order) {
    out.push({ key: k });
    const named = k === "geo" || chart.dimensions?.[k] || EXTRA_DIMENSIONS[k] || (k === "time" && (chart.time_labels || chart.quarterly));
    // Solo si algún nombre dice algo más que el código (un año no necesita columna de nombre)
    const differs = named && chart.rows.some((r) => r[k] !== undefined && r[k] !== null
      && (nameOf(chart, k, r[k], "es") !== String(r[k]) || nameOf(chart, k, r[k], "en") !== String(r[k])));
    if (differs) out.push({ key: `${k}_label`, of: k });
  }
  return out;
}

function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function nameOf(chart: ChartData, key: string, raw: unknown, lang: Lang): string {
  if (raw === null || raw === undefined) return "";
  const k = String(raw);
  if (key === "time") return chart.time_labels?.[k]?.[lang] ?? (chart.quarterly ? quarter(+k, lang) : k);
  return label(chart, key, k, lang);
}

/** CSV (UTF-8 con BOM, para que las hojas de cálculo lean bien las tildes; separador coma y punto decimal). */
export function toCsv(chart: ChartData, lang: Lang): string {
  const cols = columns(chart);
  const lines = [cols.map((c) => c.key).join(",")];
  for (const r of chart.rows) lines.push(cols.map((c) => cell(c.of ? nameOf(chart, c.of, r[c.of], lang) : r[c.key])).join(","));
  return "﻿" + lines.join("\r\n") + "\r\n";
}

const T = {
  es: {
    title: "Título", subtitle: "Subtítulo", unit: "Unidad", source: "Fuente", table: "Tabla o conjunto de datos", also: "Otras fuentes",
    license: "Licencia de los datos", retrieved: "Datos descargados de la fuente el", notes: "Notas", columns: "Columnas del CSV",
    cite: "Cómo citar", csvFormat: "Formato: CSV en UTF-8, separado por comas, con punto decimal; una fila por dato.",
    col: {
      geo: "código del territorio", geo_label: "nombre del territorio", time: "periodo", time_label: "periodo, en texto",
      value: "valor", flag: "marca de la fuente sobre el dato (en Eurostat: b ruptura de serie, d definición distinta, e estimado, p provisional, u poco fiable)",
      label: "nombre de", code: "código; el nombre está en", other: "tal como figura en los datos",
    },
    in: "en", from: "a partir de",
  },
  en: {
    title: "Title", subtitle: "Subtitle", unit: "Unit", source: "Source", table: "Table or dataset", also: "Other sources",
    license: "Data licence", retrieved: "Data retrieved from the source on", notes: "Notes", columns: "CSV columns",
    cite: "How to cite", csvFormat: "Format: UTF-8 CSV, comma-separated, with a decimal point; one row per data point.",
    col: {
      geo: "area code", geo_label: "area name", time: "period", time_label: "period, as text",
      value: "value", flag: "source flag on the value (Eurostat: b break in series, d definition differs, e estimated, p provisional, u low reliability)",
      label: "name of", code: "code; the name is in", other: "as given in the data",
    },
    in: "in", from: "based on",
  },
};

/** Ficha del gráfico, en texto. */
export function toFicha(chart: ChartData, lang: Lang, site: Site): string {
  const t = T[lang];
  const src = (s: string) => (site.src ? site.src(s, lang) : s);
  const unit = chart.unit?.[lang] ?? "";
  const lines = [
    `${site.name[lang]} — ${chart.id}`,
    "",
    `${t.title}: ${chart.title[lang]}`,
    `${t.subtitle}: ${chart.subtitle[lang]}`,
    `${t.unit}: ${unit}`,
    `${t.source}: ${src(chart.source.name)}. ${chart.source.url}`,
  ];
  if (chart.source.dataset) lines.push(`${t.table}: ${src(chart.source.dataset)}`);
  for (const a of chart.source.also ?? []) lines.push(`${t.also}: ${src(a.name)}. ${a.url}`);
  lines.push(`${t.license}: ${src(chart.source.license)}`, `${t.retrieved}: ${formatDate(chart.retrieved, lang)} (${chart.retrieved})`);
  const notes = chart.notes?.[lang] ?? [];
  if (notes.length) lines.push("", `${t.notes}:`, ...notes.map((n) => `- ${n}`));
  lines.push("", `${t.columns}:`);
  const cols = columns(chart);
  for (const c of cols) {
    const known = (t.col as Record<string, string>)[c.key];
    const hasLabel = cols.some((x) => x.of === c.key);
    const desc = known ?? (c.of ? `${t.col.label} ${c.of}` : hasLabel ? `${t.col.code} ${c.key}_label` : t.col.other);
    lines.push(`- ${c.key}: ${c.key === "value" && unit ? `${desc}, ${t.in} ${unit}` : desc}`);
  }
  lines.push(t.csvFormat, "", `${t.cite}: ${site.name[lang]}, ${lang === "es" ? `«${chart.title[lang]}»` : `“${chart.title[lang]}”`}, ${t.from} ${src(chart.source.name)}. ${site.url}`);
  return lines.join("\n") + "\n";
}
