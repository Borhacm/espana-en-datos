// N10. Electricidad renovable en 2026, mes a mes: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Cuota renovable mensual, enero de 2023 a noviembre de 2026
  "n10-renovables-mes": {
    renderer: "line",
    series: ["renovables"],
    seriesColors: { renovables: "--es" },
    table: { rows: "series", cols: "time", lastCols: 12 },
    digits: 1,
    domainMin: 0,
  },
  // Cuota mensual de cada tecnología
  "n10-tecnologias": {
    renderer: "line",
    series: ["fotovoltaica", "eolica", "nuclear", "ciclo", "hidraulica"],
    seriesColors: { fotovoltaica: "--focus", eolica: "--es", nuclear: "--context-strong", ciclo: "--eu", hidraulica: "--context" },
    table: { rows: "series", cols: "time", lastCols: 12 },
    digits: 1,
    domainMin: 0,
  },
};

export default charts;
