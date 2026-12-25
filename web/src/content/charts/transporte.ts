// Tema Transporte: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Kilómetros recorridos en tren por habitante, países de la UE
  "tre1-europa-tren": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Cada fila es un modo (coche, autobús, tren). Punto hueco: media de la UE; punto lleno: España
  "tre2-europa-reparto": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Pasajeros de avión por habitante en los aeropuertos de cada comunidad
  "trd1-comunidades-avion": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Turismos por cada mil habitantes en cada comunidad
  "trd2-comunidades-coches": {
    renderer: "rank",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Viajeros de tren por tipo de servicio, millones al año
  "trt1-tren-servicios": {
    renderer: "line",
    series: ["alta", "media", "larga"],
    seriesColors: { alta: "--es", media: "--focus", larga: "--context" },
    table: { rows: "series", cols: "time", lastCols: 11 },
    digits: 1,
    domainMin: 0,
  },
  // Pasajeros de avión, índice 2019 = 100, España y UE
  "trt2-avion": {
    renderer: "line",
    series: ["ESP", "EU27"],
    seriesColors: { ESP: "--es", EU27: "--eu" },
    table: { rows: "geo", cols: "time", lastCols: 8 },
    digits: 1,
  },
};

export default charts;
