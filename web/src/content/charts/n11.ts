// N11. Precio de la vivienda en el tercer trimestre de 2026, por comunidad: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  "n11-ipv-ccaa": {
    renderer: "rank",
    usesFocus: true,
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
  // Punto hueco: vivienda nueva; punto lleno: segunda mano. Ceuta y Melilla no tienen índice de vivienda nueva
  "n11-nueva-usada": {
    renderer: "dumbbell",
    digits: 1,
    table: { rows: "geo", cols: "time" },
  },
};

export default charts;
