// Tema Desigualdad y pobreza: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Riesgo de pobreza o exclusión social (AROPE) en cada país de la UE y media de la UE
  "dse1-europa-arope": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Reducción de la pobreza por las transferencias sociales distintas de las pensiones
  "dse2-europa-transferencias": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Tasa de riesgo de pobreza por comunidad, umbral nacional
  "dsd1-comunidades-pobreza": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Carencia material y social severa por comunidad, media de tres años
  "dsd2-comunidades-carencia": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Tasa de riesgo de pobreza por edad desde 2008
  "dst1-edades": {
    renderer: "line",
    series: ["adultos", "mayores", "menores"],
    seriesColors: { menores: "--es", mayores: "--eu", adultos: "--context-strong" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 1,
    domainMin: 0,
  },
  // Coeficiente de Gini, España y UE
  "dst2-gini": {
    renderer: "line",
    series: ["ESP", "EU27"],
    seriesColors: { ESP: "--es", EU27: "--eu" },
    table: { rows: "geo", cols: "time", lastCols: 10 },
    digits: 1,
  },
};

export default charts;
