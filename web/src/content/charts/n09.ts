// N09. Paro registrado y afiliación en noviembre de 2026, por comunidad: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Variación interanual con signo: el eje empieza antes del mínimo negativo
  "n09-paro-ccaa": {
    renderer: "rank",
    usesFocus: true,
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  "n09-afiliacion-ccaa": {
    renderer: "rank",
    usesFocus: true,
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
};

export default charts;
