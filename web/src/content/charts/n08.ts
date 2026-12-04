// N08. Resultados del 29N: qué ha cambiado respecto a 2023: cómo se dibuja cada gráfico.
import type { ChartConfig } from "../../lib/charts-config";

const charts: Record<string, ChartConfig> = {
  // Punto hueco: 2023; punto lleno: 2026. Cada partido, con su color
  "n08-escanos": {
    renderer: "dumbbell",
    digits: 0,
    table: { rows: "geo", cols: "time" },
  },
  // Un partido cada vez (PP, PSOE, Vox): porcentaje en cada provincia en 2023 y en 2026
  "n08-provincias": {
    renderer: "dumbbell",
    digits: 1,
    controls: [{ dim: "party", default: "PP", options: ["PP", "PSOE", "Vox"] }],
    table: { rows: "geo", cols: "time" },
  },
};

export default charts;
