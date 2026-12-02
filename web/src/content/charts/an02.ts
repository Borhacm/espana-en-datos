// AN02. ¿Acertaron las encuestas del 29N?: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Punto hueco: media del 23 de noviembre; punto lleno: resultado. Cada partido, con su color
  "an02-media-resultado": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Error medio de cada empresa; la media de la web, destacada
  "an02-error-empresas": {
    renderer: "rank",
    digits: 1,
    extraGeos: ["media"],
    table: { rows: "geo", cols: "time" },
  },
  // Error con signo: punto hueco 2023, punto lleno 2026
  "an02-comparacion-2023": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Escaños de PP y Vox de más (o de menos) respecto a los que sacaron
  "an02-escanos": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // PP y Vox antes y durante la veda, en las empresas que siguieron preguntando
  "an02-veda": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
};

export default charts;
