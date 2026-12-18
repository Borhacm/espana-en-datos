// Tema Industria y exportaciones: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Industria manufacturera en % del valor añadido, países de la UE y media de la UE
  "ide1-europa-peso": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Exportaciones de bienes a Estados Unidos en % del total, países de la UE y media de la UE
  "ide2-europa-eeuu": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Industria manufacturera en % del valor añadido de cada comunidad
  "idd1-comunidades-peso": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Variación del Índice de Producción Industrial desde 2019 por comunidad
  "idd2-comunidades-produccion": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Exportaciones por grupo de productos, en % del total
  "idt1-composicion": {
    renderer: "line",
    series: ["maq", "manuf", "alim", "quim", "energia", "otros"],
    seriesColors: { maq: "--es", manuf: "--context-strong", alim: "--eu", quim: "--focus", energia: "--context", otros: "--context" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 1,
    domainMin: 0,
  },
  // Valor, volumen y valor unitario de las exportaciones, índice 2019 = 100
  "idt2-volumen-precio": {
    renderer: "line",
    series: ["valor", "precio", "volumen"],
    seriesColors: { valor: "--es", precio: "--eu", volumen: "--context-strong" },
    table: { rows: "series", cols: "time", lastCols: 11 },
    digits: 1,
  },
};

export default charts;
