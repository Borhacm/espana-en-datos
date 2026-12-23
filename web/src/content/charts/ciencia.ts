// Tema Ciencia e I+D: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Investigadores (jornada completa) por cada mil ocupados, países de la UE y media de la UE
  "cie1-europa-investigadores": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Cada fila es un sector. Punto hueco: media de la UE; punto lleno: España
  "cie2-europa-sectores": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Gasto en I+D por habitante en cada comunidad
  "cid1-comunidades-habitante": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Parte del gasto en I+D que ejecutan las empresas en cada comunidad
  "cid2-comunidades-empresas": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Gasto real en I+D, índice 2008 = 100, España y UE
  "cit1-gasto-real": {
    renderer: "line",
    series: ["ESP", "EU27"],
    seriesColors: { ESP: "--es", EU27: "--eu" },
    table: { rows: "geo", cols: "time", lastCols: 8 },
    digits: 1,
  },
  // Quién financia la I+D en España, en % del total
  "cit2-financiacion": {
    renderer: "line",
    series: ["empresas", "administraciones", "extranjero", "otros"],
    seriesColors: { empresas: "--es", administraciones: "--eu", extranjero: "--focus", otros: "--context" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 1,
    domainMin: 0,
  },
};

export default charts;
