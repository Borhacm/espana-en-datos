// N12. Población por provincia en el último año: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  "n12-poblacion-provincias": {
    renderer: "rank",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Punto hueco: nacionalidad española; punto lleno: extranjera. En puntos porcentuales de la población de 2025; dos decimales para que no salga «-0»
  "n12-nacionalidad": {
    renderer: "dumbbell",
    digits: 2,
    table: { rows: "geo", cols: "time" },
  },
};

export default charts;
