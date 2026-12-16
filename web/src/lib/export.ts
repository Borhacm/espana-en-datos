// Descargas de cada gráfico (CSV y ficha), generadas en el build: el formato está en @bocalma/ds/dataviz; aquí, la
// lista de gráficos y los nombres de este sitio.
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { toCsv as csv, toFicha as ficha, type Site, type ExportResolvers } from "@bocalma/ds/dataviz";
import type { ChartData } from "./data";
import { EXTRA_DIMENSIONS } from "./charts-config";
import { formatDate, type Lang } from "./i18n";
import { label } from "./table";

export type { Site };

/** Gráficos con JSON en public/data/charts (durante la veda, sync-data retira las encuestas y no hay descarga). */
export function chartIds(): string[] {
  return readdirSync(resolve(process.cwd(), "public/data/charts")).filter((f: string) => f.endsWith(".json")).map((f: string) => f.slice(0, -5)).sort();
}

const RES: ExportResolvers<ChartData> = { label, extraDimensions: EXTRA_DIMENSIONS, formatDate };

/** CSV (UTF-8 con BOM, separador coma y punto decimal; una fila por dato). */
export const toCsv = (chart: ChartData, lang: Lang) => csv(chart, lang, RES);

/** Ficha del gráfico, en texto. */
export const toFicha = (chart: ChartData, lang: Lang, site: Site) => ficha(chart, lang, site, RES);
