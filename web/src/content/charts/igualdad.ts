// Tema Igualdad entre mujeres y hombres: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Brecha salarial de género sin ajustar por hora, países de la UE y media de la UE
  "ige1-europa-brecha": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Motivo principal de la jornada parcial de las mujeres. Punto hueco: media de la UE; punto lleno: España
  "ige2-europa-parcial": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Brecha salarial anual por comunidad
  "igd1-comunidades-brecha": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Diferencia de tasa de empleo entre hombres y mujeres de 25 a 54 años por comunidad
  "igd2-comunidades-empleo": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Brecha anual, anual con jornada completa y por hora, 2008-2024
  "igt1-anual-hora": {
    renderer: "line",
    series: ["anual", "completa", "hora"],
    seriesColors: { anual: "--es", completa: "--context", hora: "--focus" },
    table: { rows: "series", cols: "time", lastCols: 8 },
    digits: 1,
    domainMin: 0,
  },
  // Diferencia de tasa de empleo entre hombres y mujeres, España y UE
  "igt2-empleo": {
    renderer: "line",
    series: ["ESP", "EU27"],
    seriesColors: { ESP: "--es", EU27: "--eu" },
    table: { rows: "geo", cols: "time", lastCols: 8 },
    digits: 1,
    domainMin: 0,
  },
};

export default charts;
