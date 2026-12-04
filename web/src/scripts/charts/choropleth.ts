// Mapa de coropletas para los rankings de territorios (pestaña «Mapa»): los mismos datos y controles que el ranking,
// pintados sobre el mapa. Mismo archivo en España en datos y Europa en datos; la geometría la da `mapgeo.ts` de cada
// sitio. Color secuencial; divergente (a partir de 0) si hay valores negativos y positivos.
import { geoPath, type GeoProjection } from "d3-geo";
import { scaleLinear } from "d3-scale";
import { interpolateLab } from "d3-interpolate";
import { svg, cssVar, nf, geoName, slice, tooltip, tipRow, niceTicks, type RenderContext, type Row } from "./core";

export interface MapGeo {
  /** Formas del mapa: con `key` (código del territorio en los datos) o sin ella (tierra de contexto, sin datos) */
  shapes: { key?: string; feature: GeoJSON.Feature }[];
  /** Proyección ajustada a la caja dada (x0, y0, x1, y1) */
  projection: (box: [[number, number], [number, number]]) => GeoProjection;
  /** Alto / ancho del mapa */
  aspect: number;
  /** Agregado de referencia que se marca en la escala (EU27, ES) */
  ref: string;
  /** Fuente de la geometría, para la línea de crédito */
  source: { es: string; en: string };
}

const LEGEND_H = 46;
const CREDIT_H = 18;

export function renderChoropleth(ctx: RenderContext, geo: MapGeo) {
  const { chart, lang, plot, focus, width } = ctx;
  const fmt = nf(lang, ctx.cfg.digits ?? 1);
  const pct = ctx.chart.unit?.es?.startsWith("%") ? (lang === "es" ? " %" : "%") : "";
  const byGeo = new Map<string, Row>();
  for (const r of slice(ctx)) if (!byGeo.has(r.geo)) byGeo.set(r.geo, r);
  const withData = geo.shapes.filter((s) => s.key && byGeo.has(s.key));
  if (!withData.length) return;
  const values = withData.map((s) => byGeo.get(s.key!)!.value);
  const ref = byGeo.get(geo.ref);
  const all = ref ? [...values, ref.value] : values;
  const min = Math.min(...all), max = Math.max(...all);

  // Escala: divergente con centro en 0 si hay signos distintos; si no, secuencial desde el tick redondo bajo el mínimo
  const diverging = min < 0 && max > 0;
  let lo: number, hi: number, ticks: number[];
  let color: (v: number) => string;
  if (diverging) {
    const m = Math.max(-min, max);
    ticks = niceTicks(m, -m, 4);
    lo = Math.min(ticks[0], -m); hi = Math.max(ticks[ticks.length - 1], m);
    // Cada lado arranca ya algo teñido, para que un valor cercano a 0 no se confunda con «sin datos»
    const mid = cssVar("--div-mid"), neg = interpolateLab(mid, cssVar("--div-neg")), pos = interpolateLab(mid, cssVar("--seq-1"));
    color = (v) => (v < 0 ? neg(0.18 + 0.82 * Math.min(1, -v / -lo)) : pos(0.18 + 0.82 * Math.min(1, v / hi)));
  } else {
    const base = min >= 0 && min < (max - min) * 0.6 ? 0 : min;
    ticks = niceTicks(max, base, 4);
    lo = ticks[0]; hi = Math.max(ticks[ticks.length - 1], max);
    if (min < 0) { const s = scaleLinear<string>().domain([lo, hi]).range([cssVar("--div-neg"), cssVar("--div-mid")]).interpolate(interpolateLab).clamp(true); color = (v) => s(v); }
    else { const s = scaleLinear<string>().domain([lo, hi]).range([cssVar("--seq-0"), cssVar("--seq-1")]).interpolate(interpolateLab).clamp(true); color = (v) => s(v); }
  }

  // En pantallas anchas el mapa no pasa de 760 px (más ancho solo añade mar)
  const mapW = Math.min(width, 760);
  const height = Math.round(Math.min(Math.max(mapW * geo.aspect, 320), 640)) + LEGEND_H + CREDIT_H;
  const proj = geo.projection([[4, LEGEND_H + 4], [mapW - 4, height - CREDIT_H - 4]]);
  const path = geoPath(proj);

  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart-svg map" });
  plot.appendChild(root);
  const defs = svg("defs", {}, root);
  const clipId = `clip-ch-${chart.id}`;
  const clip = svg("clipPath", { id: clipId }, defs);
  svg("rect", { x: 0, y: LEGEND_H, width, height: height - LEGEND_H - CREDIT_H }, clip);

  const land = svg("g", { "clip-path": `url(#${clipId})` }, root);
  for (const s of geo.shapes) {
    if (s.key && byGeo.has(s.key)) continue;
    const d = path(s.feature);
    if (d) svg("path", { d, class: "land-nodata" }, land);
  }

  const tip = tooltip(plot);
  const layer = svg("g", { "clip-path": `url(#${clipId})` }, root);
  // Orden de lectura con el teclado: de mayor a menor, como el ranking
  const ordered = [...withData].sort((a, b) => byGeo.get(b.key!)!.value - byGeo.get(a.key!)!.value);
  for (const s of ordered) {
    const r = byGeo.get(s.key!)!;
    const d = path(s.feature);
    if (!d) continue;
    const name = geoName(chart, r.geo, lang);
    const el = svg("path", { d, fill: color(r.value), class: "region", tabindex: 0, role: "img", "aria-label": `${name}: ${fmt(r.value)}${pct}`, "data-k": `shape:${r.geo}` }, layer);
    const html = `<div class="tip-title">${name}</div>${tipRow(color(r.value), chart.unit[lang], `${fmt(r.value)}${pct}`, true)}`;
    el.addEventListener("pointermove", (e) => {
      const rect = plot.getBoundingClientRect();
      tip.show((e as PointerEvent).clientX - rect.left, (e as PointerEvent).clientY - rect.top, html);
    });
    el.addEventListener("pointerleave", () => tip.hide());
    el.addEventListener("focus", () => { const [cx, cy] = path.centroid(s.feature); tip.show(cx, cy, html); });
    el.addEventListener("blur", () => tip.hide());
  }

  // Contorno del territorio destacado (encima de todo)
  const fShape = focus ? geo.shapes.find((s) => s.key === focus) : undefined;
  const fd = fShape && path(fShape.feature);
  if (fd) svg("path", { d: fd, class: "focus-outline", "clip-path": `url(#${clipId})` }, root);

  // Escala continua arriba, con la referencia (UE, España) marcada
  const lw = Math.min(280, width - 120);
  const gradId = `grad-ch-${chart.id}`;
  const grad = svg("linearGradient", { id: gradId }, defs);
  for (let i = 0; i <= 10; i++) svg("stop", { offset: `${i * 10}%`, "stop-color": color(lo + ((hi - lo) * i) / 10) }, grad);
  const lg = svg("g", { transform: "translate(8, 6)" }, root);
  const cap = svg("text", { x: 0, y: 10, class: "tick" }, lg);
  cap.textContent = ref ? `${chart.unit[lang]} · ${geoName(chart, geo.ref, lang)}: ${fmt(ref.value)}${pct}` : chart.unit[lang];
  svg("rect", { x: 0, y: 16, width: lw, height: 10, fill: `url(#${gradId})`, rx: 2 }, lg);
  const lx = scaleLinear().domain([lo, hi]).range([0, lw]);
  for (const t of ticks) {
    if (t < lo || t > hi) continue;
    const txt = svg("text", { x: lx(t), y: 40, class: "tick", "text-anchor": t === lo ? "start" : t === hi ? "end" : "middle" }, lg);
    txt.textContent = fmt(t);
  }
  // La referencia, como una raya sobre la escala (su valor va en el título de la escala)
  if (ref) svg("line", { x1: lx(ref.value), x2: lx(ref.value), y1: 13, y2: 29, class: "map-ref" }, lg);
  if (geo.shapes.some((s) => s.key && !byGeo.has(s.key))) {
    svg("rect", { x: lw + 16, y: 16, width: 10, height: 10, class: "land-nodata" }, lg);
    const nd = svg("text", { x: lw + 30, y: 25, class: "tick" }, lg);
    nd.textContent = lang === "es" ? "Sin datos" : "No data";
  }

  const credit = svg("text", { x: mapW - 4, y: height - 4, class: "tick map-credit", "text-anchor": "end" }, root);
  credit.textContent = `${lang === "es" ? "Mapa" : "Map"}: ${geo.source[lang]}`;

  ctx.legend.innerHTML = "";
  if (fd) {
    const span = document.createElement("span");
    span.className = "lg lg-outline";
    span.innerHTML = `<span class="key"></span>${geoName(chart, focus!, lang)}`;
    ctx.legend.appendChild(span);
  }
}
