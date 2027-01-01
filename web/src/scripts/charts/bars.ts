import { scaleLinear } from "d3-scale";
import {
  svg, colorFor, partyColor, cssVar, nf, geoName, dimLabel, slice, tooltip, tipRow, legend, niceTicks,
  type RenderContext, type Row, pctSign,
} from "./core";
import { rowProgress } from "./motion";

const BAR = 14;       // grosor de barra (<= 24px)
const ROW = 24;       // alto de fila
const R = 3;          // extremo redondeado

/** Barra horizontal con el extremo de datos redondeado y el de la base recto (también hacia la izquierda). */
function barPath(x0: number, x1: number, y: number, h: number): string {
  if (x1 < x0) {
    const w = x0 - x1;
    const r = Math.min(R, w, h / 2);
    return `M${x0},${y}H${x1 + r}Q${x1},${y} ${x1},${y + r}V${y + h - r}Q${x1},${y + h} ${x1 + r},${y + h}H${x0}Z`;
  }
  const w = Math.max(x1 - x0, 0);
  const r = Math.min(R, w, h / 2);
  return `M${x0},${y}H${x0 + w - r}Q${x0 + w},${y} ${x0 + w},${y + r}V${y + h - r}Q${x0 + w},${y + h} ${x0 + w - r},${y + h}H${x0}Z`;
}

function nameWidth(width: number) { return width < 520 ? 104 : 150; }

/** Ancho de la columna de nombres: el del nombre más largo (medido con la fuente real), entre `min` y el 42 % del gráfico (50 % en móvil). */
function nameColumn(plot: HTMLElement, width: number, names: string[], min = nameWidth(width)): number {
  const probe = svg("svg", { width: 0, height: 0, class: "chart-svg", style: "position:absolute;visibility:hidden" });
  plot.appendChild(probe);
  const t = svg("text", { class: "row-name strong" }, probe) as SVGTextElement;
  let w = 0;
  for (const n of names) { t.textContent = n; w = Math.max(w, t.getComputedTextLength()); }
  probe.remove();
  return Math.round(Math.min(Math.max(w + 16, min), Math.max(width * (width < 520 ? 0.5 : 0.42), min)));
}

/** Si un nombre no cabe en la columna, se corta con «…» y el nombre completo queda en su <title>. */
function fitName(el: SVGTextElement, max: number) {
  const full = el.textContent ?? "";
  if (el.getComputedTextLength() <= max) return;
  let n = full.length;
  while (n > 1 && el.getComputedTextLength() > max) el.textContent = full.slice(0, --n).trimEnd() + "…";
  const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
  title.textContent = full;
  el.appendChild(title);
}

/** Sufijo de unidad para ticks y tooltips: " %" solo si el gráfico se mide en porcentaje. */
function pctSuffix(ctx: RenderContext): string {
  return ctx.chart.unit.es.startsWith("%") ? pctSign(ctx.lang) : "";
}

function euRows(ctx: RenderContext, rows: Row[]): Row[] {
  const extra = ctx.cfg.extraGeos ?? [];
  // Rankings de países de la UE o de comunidades autónomas (y el total de España). `rank` marca otras filas
  // ordenables (provincias, partidos) que el JSON declara expresamente.
  return rows.filter((r) => ctx.chart.geos[r.geo]?.eu || ctx.chart.geos[r.geo]?.ccaa || ctx.chart.geos[r.geo]?.aggregate || ctx.chart.geos[r.geo]?.rank || extra.includes(r.geo));
}

/** Ranking de países: d3 (IA generativa) y d4 (competencias digitales). */
export function renderRank(ctx: RenderContext) {
  const { chart, lang, plot, focus, width } = ctx;
  const fmt = nf(lang, ctx.cfg.digits ?? 1);
  const pct = pctSuffix(ctx);
  const rows = euRows(ctx, slice(ctx)).sort((a, b) => b.value - a.value);
  if (!rows.length) return;

  const targets: { value: number; label: { es: string; en: string } }[] = chart.targets ?? [];
  const left = nameColumn(plot, width, rows.map((r) => geoName(chart, r.geo, lang)));
  // Con línea de objetivo, su etiqueta va en una franja propia bajo las barras
  const m = { top: 28, right: 44, bottom: targets.length ? 26 : 8 };
  const height = m.top + rows.length * ROW + m.bottom;
  // Estimación del lector (predicción): el eje llega hasta ella aunque se pase del dato más alto
  const guess = ctx.guess && rows.some((r) => r.geo === ctx.guess!.geo) ? ctx.guess : undefined;
  const max = Math.max(...rows.map((r) => r.value), ...targets.map((t) => t.value), guess?.value ?? 0);
  // Si hay valores negativos, el eje empieza justo antes del mínimo (no en el tick redondo anterior)
  const min = Math.min(0, ...rows.map((r) => r.value));
  const domMin = min < 0 ? min - (max - min) * 0.03 : 0;
  // Con negativos, también hay marcas a la izquierda del cero
  const ticks = niceTicks(max, min, width < 520 ? 3 : 5).filter((t) => t >= domMin);
  const x = scaleLinear().domain([domMin, Math.max(ticks[ticks.length - 1], max)]).range([left, width - m.right]);

  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });
  plot.appendChild(root);
  for (const t of ticks) {
    svg("line", { x1: x(t), x2: x(t), y1: m.top - 6, y2: height - m.bottom, class: t === 0 ? "baseline" : "gridline" }, root);
    const txt = svg("text", { x: x(t), y: m.top - 12, class: "tick", "text-anchor": "middle" }, root);
    txt.textContent = fmt(t);
  }

  // Línea de objetivo por detrás de las barras, para no tachar las etiquetas
  for (const t of targets) {
    svg("line", { x1: x(t.value), x2: x(t.value), y1: m.top - 4, y2: height - m.bottom + 4, class: "target" }, root);
  }

  const tip = tooltip(plot);
  const marks: { v: number; y: number; bar: SVGElement; val: SVGElement }[] = [];
  rows.forEach((r, i) => {
    const y = m.top + i * ROW;
    // Las filas `rank` (provincias, partidos) no usan el territorio destacado: sus códigos no son de comunidad
    const own = ctx.chart.geos[r.geo]?.rank;
    const hl = r.geo === "EU27" || r.geo === "ES" || r.geo === "ESP" || (!own && r.geo === focus) || (ctx.cfg.extraGeos ?? []).includes(r.geo);
    const g = svg("g", { class: `bar-row${hl ? " hl" : ""}`, tabindex: 0 }, root);
    svg("rect", { x: 0, y, width, height: ROW, fill: "transparent", "data-k": `row:${r.geo}` }, g);
    const name = svg("text", { x: left - 10, y: y + ROW / 2 + 5, class: `row-name${hl ? " strong" : ""}`, "text-anchor": "end", "data-k": `name:${r.geo}` }, g);
    name.textContent = geoName(chart, r.geo, lang);
    fitName(name as SVGTextElement, left - 14);
    // Filas de partidos: con su color (el color sigue a la entidad)
    const fill = ctx.chart.geos[r.geo]?.party ? partyColor(r.geo) : colorFor(r.geo, own ? null : focus);
    const bar = svg("path", { d: barPath(x(0), x(r.value), y + (ROW - BAR) / 2, BAR), fill, "data-k": `bar:${r.geo}` }, g);
    const val = svg("text", { x: Math.max(x(r.value), x(0)) + 6, y: y + ROW / 2 + 5, class: `row-value${hl ? " strong" : ""}`, "data-k": `val:${r.geo}` }, g);
    val.textContent = fmt(r.value);
    marks.push({ v: r.value, y: y + (ROW - BAR) / 2, bar, val });
    const show = () => tip.show(x(r.value), y, tipRow(fill, geoName(chart, r.geo, lang), `${fmt(r.value)}${pct}`, true), { row: [y, y + ROW], minLeft: left });
    g.addEventListener("pointerenter", show);
    g.addEventListener("focus", show);
    g.addEventListener("pointerleave", () => tip.hide());
    g.addEventListener("blur", () => tip.hide());
  });

  // Marca de la estimación sobre la fila del territorio elegido, con la etiqueta encima
  if (guess) {
    const i = rows.findIndex((r) => r.geo === guess.geo);
    const gy = m.top + i * ROW;
    const gx = x(guess.value);
    svg("line", { x1: gx, x2: gx, y1: gy + 1, y2: gy + ROW - 1, class: "guess-mark" }, root);
    // La etiqueta no debe tapar la cifra de la barra: dentro de la barra va a la izquierda de la marca; fuera, después
    // de la cifra. Si no cabe a la derecha del gráfico, a la izquierda de la marca.
    const rv = x(rows[i].value);
    let lx = gx < rv && gx - 60 > m.left ? gx - 6 : Math.max(gx + 6, rv + 48);
    let anchor = gx < rv && gx - 60 > m.left ? "end" : "start";
    if (anchor === "start" && lx > width - 50) { lx = gx - 6; anchor = "end"; }
    const lbl = svg("text", { x: lx, y: gy + 9, class: "guess-label", "text-anchor": anchor }, root);
    lbl.textContent = `${lang === "es" ? "Tú" : "You"}: ${fmt(guess.value)}`;
  }

  for (const t of targets) {
    const txt = svg("text", { x: x(t.value), y: height - 6, class: "target-label", "text-anchor": "middle" }, root);
    txt.textContent = `${t.label[lang]}: ${fmt(t.value)}${pct}`;
  }
  ctx.legend.replaceChildren();

  // Entrada: las barras crecen desde el cero, de arriba abajo, y cada cifra cuenta con la suya
  const seconds = 0.8 + Math.min(marks.length * 0.025, 0.7);
  ctx.scene = {
    seconds,
    at: (t) => marks.forEach((k, i) => {
      const v = t === 1 ? k.v : k.v * rowProgress(t, i, marks.length, seconds);
      k.bar.setAttribute("d", barPath(x(0), x(v), k.y, BAR));
      k.val.setAttribute("x", String(Math.max(x(v), x(0)) + 6));
      k.val.textContent = fmt(v);
    }),
  };
}

/** UE frente al país destacado, por categoría (e1). */
export function renderPaired(ctx: RenderContext) {
  const { chart, lang, plot, focus, width } = ctx;
  const fmt = nf(lang, 1);
  const rows = slice(ctx);
  const cats = Object.keys(chart.dimensions?.reason ?? {});
  const geos = ["EU27", ...(focus && focus !== "EU27" && rows.some((r) => r.geo === focus) ? [focus] : [])];
  const value = (g: string, c: string) => rows.find((r) => r.geo === g && r.reason === c)?.value;

  const left = nameColumn(plot, width, cats.map((c) => dimLabel(chart, "reason", c, lang)), width < 520 ? 130 : 230);
  const group = geos.length * (BAR + 4) + 18;
  const m = { top: 28, right: 44, bottom: 8 };
  const height = m.top + cats.length * group + m.bottom;
  const max = Math.max(...rows.filter((r) => geos.includes(r.geo)).map((r) => r.value));
  const ticks = niceTicks(max, 0, 4);
  const x = scaleLinear().domain([0, Math.max(ticks[ticks.length - 1], max)]).range([left, width - m.right]);

  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });
  plot.appendChild(root);
  for (const t of ticks) {
    svg("line", { x1: x(t), x2: x(t), y1: m.top - 6, y2: height - m.bottom, class: t === 0 ? "baseline" : "gridline" }, root);
    const txt = svg("text", { x: x(t), y: m.top - 12, class: "tick", "text-anchor": "middle" }, root);
    txt.textContent = `${fmt(t)}${pctSign(lang)}`;
  }
  const tip = tooltip(plot);
  cats.forEach((c, i) => {
    const y0 = m.top + i * group + 6;
    const name = svg("text", { x: left - 10, y: y0 + (geos.length * (BAR + 4)) / 2 + 3, class: "row-name", "text-anchor": "end" }, root);
    name.textContent = dimLabel(chart, "reason", c, lang);
    fitName(name as SVGTextElement, left - 14);
    geos.forEach((g, j) => {
      const v = value(g, c);
      if (v === undefined) return;
      const y = y0 + j * (BAR + 4);
      const grp = svg("g", { tabindex: 0 }, root);
      svg("rect", { x: left, y: y - 2, width: width - left, height: BAR + 4, fill: "transparent" }, grp);
      svg("path", { d: barPath(x(0), x(v), y, BAR), fill: colorFor(g, focus), "data-k": `bar:${g}:${c}` }, grp);
      const val = svg("text", { x: x(v) + 6, y: y + BAR - 2, class: "row-value", "data-k": `val:${g}:${c}` }, grp);
      val.textContent = fmt(v);
      const show = () => tip.show(x(v), y, `<div class="tip-title">${dimLabel(chart, "reason", c, lang)}</div>${tipRow(colorFor(g, focus), geoName(chart, g, lang), `${fmt(v)}${pctSign(lang)}`)}`, { row: [y - 2, y + BAR + 2], minLeft: left });
      grp.addEventListener("pointerenter", show);
      grp.addEventListener("focus", show);
      grp.addEventListener("pointerleave", () => tip.hide());
      grp.addEventListener("blur", () => tip.hide());
    });
  });
  legend(ctx.legend, geos.map((g) => ({ color: colorFor(g, focus), label: geoName(chart, g, lang), kind: "swatch" as const })));
}

/** Evolución 2021 a último año por país (d1). */
export function renderDumbbell(ctx: RenderContext) {
  const { chart, lang, plot, focus, width } = ctx;
  const fmt = nf(lang, ctx.cfg.digits ?? 1);
  const pct = pctSuffix(ctx);
  const rows = euRows(ctx, slice(ctx));
  const years = [...new Set(rows.map((r) => r.time))].sort();
  const first = years[0], last = years[years.length - 1];
  const geos = [...new Set(rows.map((r) => r.geo))];
  const get = (g: string, t: string) => rows.find((r) => r.geo === g && r.time === t)?.value;
  const data = geos
    .map((g) => ({ g, a: get(g, first), b: get(g, last) }))
    .filter((d): d is { g: string; a: number; b: number } => d.a !== undefined && d.b !== undefined)
    .sort((p, q) => q.b - p.b);

  const left = nameColumn(plot, width, data.map((d) => geoName(chart, d.g, lang)));
  const m = { top: 28, right: 44, bottom: 8 };
  const height = m.top + data.length * ROW + m.bottom;
  const max = Math.max(...data.map((d) => d.b), ...data.map((d) => d.a));
  // Valores negativos (p. ej. errores con signo): el eje empieza en la marca anterior al mínimo y el cero se resalta
  const min = Math.min(0, ...data.map((d) => d.b), ...data.map((d) => d.a));
  const ticks = niceTicks(Math.max(max, 0), min, width < 520 ? 3 : 5);
  const x = scaleLinear().domain([Math.min(ticks[0], min), Math.max(ticks[ticks.length - 1], max)]).range([left, width - m.right]);

  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });
  plot.appendChild(root);
  for (const t of ticks) {
    svg("line", { x1: x(t), x2: x(t), y1: m.top - 6, y2: height - m.bottom, class: t === 0 ? "baseline" : "gridline" }, root);
    const txt = svg("text", { x: x(t), y: m.top - 12, class: "tick", "text-anchor": "middle" }, root);
    txt.textContent = `${fmt(t)}${pct}`;
  }
  const tip = tooltip(plot);
  const paper = cssVar("--paper");
  const marks: { a: number; b: number; span: SVGElement; dot: SVGElement; val: SVGElement }[] = [];
  data.forEach((d, i) => {
    const cy = m.top + i * ROW + ROW / 2;
    // Filas de partidos: con su color. `party` es true (la clave es el partido) o el nombre del partido
    const party = ctx.chart.geos[d.g]?.party;
    const pk = typeof party === "string" ? party : party ? d.g : null;
    const hl = d.g === "EU27" || d.g === "ES" || d.g === "ESP" || d.g === focus || pk !== null;
    const color = pk ? partyColor(pk) : colorFor(d.g, focus);
    const g = svg("g", { class: `bar-row${hl ? " hl" : ""}`, tabindex: 0 }, root);
    svg("rect", { x: 0, y: cy - ROW / 2, width, height: ROW, fill: "transparent", "data-k": `row:${d.g}` }, g);
    const name = svg("text", { x: left - 10, y: cy + 5, class: `row-name${hl ? " strong" : ""}`, "text-anchor": "end", "data-k": `name:${d.g}` }, g);
    name.textContent = geoName(chart, d.g, lang);
    fitName(name as SVGTextElement, left - 14);
    const span = svg("line", { x1: x(d.a), x2: x(d.b), y1: cy, y2: cy, stroke: hl ? color : cssVar("--context"), "stroke-width": 2, "data-k": `span:${d.g}` }, g);
    svg("circle", { cx: x(d.a), cy, r: 4, fill: paper, stroke: hl ? color : cssVar("--context-strong"), "stroke-width": 2, "data-k": `a:${d.g}` }, g);
    const dot = svg("circle", { cx: x(d.b), cy, r: 5, fill: hl ? color : cssVar("--context-strong"), stroke: paper, "stroke-width": 2, "data-k": `b:${d.g}` }, g);
    // La etiqueta va tras el punto más a la derecha, para no pisar el de 2004 si el país ha bajado
    const val = svg("text", { x: Math.max(x(d.a), x(d.b)) + 10, y: cy + 5, class: `row-value${hl ? " strong" : ""}`, "data-k": `val:${d.g}` }, g);
    val.textContent = fmt(d.b);
    marks.push({ a: d.a, b: d.b, span, dot, val });
    const show = () => tip.show(x(d.b), cy - 12,
      `<div class="tip-title">${geoName(chart, d.g, lang)}</div>${tipRow(cssVar("--context"), dimLabel(chart, "time", first, lang), `${fmt(d.a)}${pct}`)}${tipRow(color, dimLabel(chart, "time", last, lang), `${fmt(d.b)}${pct}`, true)}`, { row: [cy - ROW / 2, cy + ROW / 2], minLeft: left });
    g.addEventListener("pointerenter", show);
    g.addEventListener("focus", show);
    g.addEventListener("pointerleave", () => tip.hide());
    g.addEventListener("blur", () => tip.hide());
  });
  // Los extremos pueden ser años o etapas con etiqueta propia en dimensions.time (p. ej. antes y después de un reparto)
  ctx.legend.innerHTML = `<span class="lg lg-hollow"><span class="key"></span>${dimLabel(chart, "time", first, lang)}</span><span class="lg lg-dot"><span class="key"></span>${dimLabel(chart, "time", last, lang)}</span>`;

  // Entrada: cada punto sale del dato inicial y llega al final, para que se vea hacia dónde se ha movido
  const seconds = 1 + Math.min(marks.length * 0.025, 0.7);
  ctx.scene = {
    seconds,
    at: (t) => marks.forEach((k, i) => {
      const v = t === 1 ? k.b : k.a + (k.b - k.a) * rowProgress(t, i, marks.length, seconds, 0.9);
      k.span.setAttribute("x2", String(x(v)));
      k.dot.setAttribute("cx", String(x(v)));
      k.val.setAttribute("x", String(Math.max(x(k.a), x(v)) + 10));
      k.val.textContent = fmt(v);
    }),
  };
}
