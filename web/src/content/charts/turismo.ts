// Tema Turismo: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Pernoctaciones de no residentes en cada país de la UE, en millones
  "tue1-europa-pernoctaciones": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Ingresos por viajes en % del PIB, países de la UE y media de la UE
  "tue2-europa-ingresos": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Pernoctaciones por habitante en cada comunidad y en España
  "tud1-comunidades-habitante": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Parte de las pernoctaciones que son de no residentes en España
  "tud2-comunidades-extranjeros": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Turistas por origen, índice 2019 = 100
  "tut1-origen": {
    renderer: "line",
    series: ["europa", "fr", "de", "uk", "fuera"],
    seriesColors: { fuera: "--es", uk: "--eu", de: "--focus", fr: "--context-strong", europa: "--context" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 1,
  },
  // Gasto en euros corrientes y constantes y número de turistas, índice 2019 = 100
  "tut2-gasto": {
    renderer: "line",
    series: ["turistas", "real", "nominal"],
    seriesColors: { nominal: "--es", real: "--eu", turistas: "--context-strong" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 1,
  },
  // Viviendas turísticas anunciadas en cada medición del INE, en miles
  "tut3-viviendas-turisticas": {
    renderer: "line",
    series: ["viviendas"],
    seriesColors: { viviendas: "--es" },
    table: { rows: "series", cols: "time", lastCols: 13 },
    digits: 1,
    domainMin: 0,
  },
};

export default charts;
