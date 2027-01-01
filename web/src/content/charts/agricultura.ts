// Tema Agricultura y alimentación: cómo se dibuja cada gráfico. Ver ChartConfig en lib/charts-config.ts.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Peso de la agricultura, la ganadería, la silvicultura y la pesca en el valor añadido, países de la UE
  "age1-europa-peso": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Reparto de la producción agraria por producto. Punto hueco: media de la UE; punto lleno: España
  "age2-europa-composicion": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Peso del campo en el valor añadido de cada comunidad
  "agd1-comunidades-peso": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Parte de la tierra de cultivo en regadío o invernadero por comunidad
  "agd2-comunidades-regadio": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Valor, volumen y precio de la producción agraria, índice 2010 = 100
  "agt1-valor-precio-volumen": {
    renderer: "line",
    series: ["valor", "precio", "volumen"],
    seriesColors: { valor: "--es", precio: "--focus", volumen: "--context" },
    table: { rows: "series", cols: "time", lastCols: 8 },
    digits: 1,
  },
  // Trabajo agrario asalariado y no asalariado, miles de UTA
  "agt2-trabajo": {
    renderer: "line",
    series: ["asalariado", "no_asalariado"],
    seriesColors: { asalariado: "--es", no_asalariado: "--context" },
    table: { rows: "series", cols: "time", lastCols: 8 },
    digits: 1,
    domainMin: 0,
  },
};

export default charts;
