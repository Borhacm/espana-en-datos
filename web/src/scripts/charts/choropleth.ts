// Mapa de coropletas (pestaña «Mapa» de los rankings): el dibujo está en @bocalma/ds/dataviz; aquí se le pasan las
// filas filtradas por los controles y los nombres de los territorios de este sitio.
import { renderChoropleth as draw, type MapGeo } from "@bocalma/ds/dataviz";
import { geoName, slice, type RenderContext } from "./core";

export type { MapGeo };

export function renderChoropleth(ctx: RenderContext, geo: MapGeo) {
  const { chart, lang } = ctx;
  draw({
    id: chart.id, lang, plot: ctx.plot, legend: ctx.legend, width: ctx.width, focus: ctx.focus,
    unit: chart.unit[lang], pct: !!chart.unit?.es?.startsWith("%"), digits: ctx.cfg.digits ?? 1,
    rows: slice(ctx) as { geo: string; value: number }[], name: (g) => geoName(chart, g, lang),
  }, geo);
}
