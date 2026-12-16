// Tema Justicia: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Tiempo estimado de resolución de los pleitos civiles y mercantiles en primera instancia, países de la UE
  "jue1-europa-duracion": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Pleitos civiles y mercantiles ingresados por 100 habitantes, países de la UE
  "jue2-europa-litigiosidad": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Tiempo estimado de resolución de los asuntos civiles por comunidad (CGPJ)
  "jud1-comunidades-duracion": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Asuntos ingresados por juez en activo por comunidad (CGPJ)
  "jud2-comunidades-carga": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Asuntos ingresados y resueltos en España desde 2016
  "jut1-ingresados-resueltos": {
    renderer: "line",
    series: ["ingresados", "resueltos"],
    seriesColors: { ingresados: "--es", resueltos: "--context-strong" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 2,
    domainMin: 0,
  },
  // Asuntos en trámite al final de cada año por jurisdicción
  "jut2-pendientes": {
    renderer: "line",
    series: ["civil", "penal", "social", "contencioso"],
    seriesColors: { civil: "--es", penal: "--eu", social: "--focus", contencioso: "--context-strong" },
    table: { rows: "series", cols: "time", lastCols: 10 },
    digits: 2,
    domainMin: 0,
  },
};

export default charts;
