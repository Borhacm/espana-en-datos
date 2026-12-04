import { scaleLinear } from "d3-scale";
import { line as d3line } from "d3-shape";
import {
  svg, colorFor, cssVar, nf, geoName, dimLabel, slice, tooltip, tipRow, legend, niceTicks, pctSign,
  type RenderContext, type Row,
} from "./core";

interface Series { key: string; label: string; color: string; points: { x: number; y: number }[]; context: boolean }

const MIN_LABEL_GAP = 15;

export function renderLine(ctx: RenderContext) {
  const { chart, cfg, lang, plot, focus } = ctx;
  const digits = cfg.digits ?? (ctx.state.scale === "total" ? 0 : 1);
  const fmt = nf(lang, digits);
  // El año en curso (incompleto) no se dibuja: parecería una caída. Sigue en la tabla y en la descarga.
  const partial = chart.partial_year ? String(chart.partial_year) : null;
  const rows = slice(ctx).filter((r) => r.time !== partial);

  // Qué series se dibujan: bloques en color, país destacado en oro, contexto en gris
  const byKey = new Map<string, Row[]>();
  // Una serie es un país o bloque; en algunos gráficos es una medida de un mismo bloque (dimensión "series")
  const hasMedian = rows.some((r) => r.stat === "median");
  for (const r of rows) {
    const key = r.stat === "min" ? "EU27_min" : (r.series ?? r.geo);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key)!.push(r);
  }
  const main = cfg.series ?? [];
  const series: Series[] = [];
  const add = (key: string, context: boolean) => {
    const rs = byKey.get(key);
    if (!rs) return;
    const label = key === "EU27_min"
      ? (lang === "es" ? "País de la UE con el valor más bajo" : "EU country with the lowest value")
      : key === "EU27" && hasMedian
        ? (lang === "es" ? "UE (mediana de los 27)" : "EU (median of the 27)")
        : chart.dimensions?.series?.[key] ? dimLabel(chart, "series", key, lang) : geoName(chart, key, lang);
    const seriesVar = cfg.seriesColors?.[key];
    series.push({
      key, label, context,
      color: key === "EU27_min" ? cssVar("--context-strong") : seriesVar ? cssVar(seriesVar) : colorFor(key, focus),
      points: rs.map((r) => ({ x: +r.time, y: r.value })).sort((a, b) => a.x - b.x),
    });
  };
  const isContext = (k: string) => k === "EU27_min" || (cfg.context ? cfg.context.includes(k) : !!cfg.showContext);
  for (const k of byKey.keys()) if (!main.includes(k) && k !== focus && isContext(k)) add(k, true);
  if (focus && !main.includes(focus)) add(focus, false);
  for (const k of main) add(k, false);
  if (!series.length) return;

  // Historia guiada: el paso activo elige qué series se ven, el tramo de años y hasta dónde llegan las líneas.
  // Los ejes se calculan con todos los datos, para que no salten entre un paso y otro.
  const view = ctx.view;
  const shown = view?.series ? series.filter((s) => view.series!.includes(s.key)) : series;

  // Dimensiones
  const width = ctx.width;
  const narrow = width < 560;
  // En una historia en móvil el gráfico comparte pantalla con el texto: más bajo
  const height = Math.round(Math.min(Math.max(width * 0.48, view && narrow ? 210 : 280), 420));
  // En móvil, el final de cada línea lleva solo su valor (el nombre está en la leyenda, con el mismo color)
  const m = { top: 20, right: narrow ? 44 : 150, bottom: 30, left: 4 };
  const xs = series.flatMap((s) => s.points.map((p) => p.x));
  const ys = series.flatMap((s) => s.points.map((p) => p.y));
  const ref: { value: number; label: { es: string; en: string } } | undefined = chart.ref_line;
  if (ref) ys.push(ref.value);
  const yMin = cfg.domainMin ?? Math.min(...ys);
  const yMaxRaw = Math.max(...ys);
  const ticks = niceTicks(yMaxRaw, Math.min(yMin, Math.min(...ys)), narrow ? 4 : 5);
  const x = scaleLinear().domain([view?.from ?? Math.min(...xs), view?.to ?? Math.max(...xs)]).range([m.left, width - m.right]);
  const y = scaleLinear().domain([ticks[0], Math.max(ticks[ticks.length - 1], yMaxRaw)]).range([height - m.bottom, m.top]);

  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });
  plot.appendChild(root);

  // Rejilla y etiquetas del eje Y sobre la línea (ahorra margen izquierdo)
  const grid = svg("g", { class: "grid" }, root);
  for (const t of ticks) {
    svg("line", { x1: m.left, x2: width - m.right, y1: y(t), y2: y(t), class: t === 0 ? "baseline" : "gridline" }, grid);
    const txt = svg("text", { x: m.left, y: y(t) - 5, class: "tick" }, grid);
    txt.textContent = fmt(t);
  }
  // Línea de referencia (p. ej. 100 = EE. UU. o nivel de 1990)
  if (ref) {
    svg("line", { x1: m.left, x2: width - m.right, y1: y(ref.value), y2: y(ref.value), class: "refline" }, grid);
    const lbl = svg("text", { x: width - m.right, y: y(ref.value) - 6, class: "ref-label", "text-anchor": "end" }, grid);
    lbl.textContent = ref.label[lang];
  }
  const [x0, x1] = x.domain();
  // Hasta dónde se dibujan las líneas en este paso
  const end = Math.min(view?.upto ?? Infinity, x1);
  const lastPoint = (s: Series) => s.points.filter((p) => p.x <= end).at(-1);
  const step = Math.max(1, Math.ceil((x1 - x0) / (narrow ? 4 : 8)));
  // Series trimestrales (time = año + (trimestre - 1) / 4): marcas solo en años enteros
  for (let v = Math.floor(x1); v >= x0; v -= step) {
    const txt = svg("text", { x: x(v), y: height - 8, class: "tick", "text-anchor": v === x0 ? "start" : "middle" }, grid);
    txt.textContent = String(v);
  }

  // Fechas clave (p. ej. entrada en vigor de una norma): línea discontinua y etiqueta numerada arriba
  const events: { time: number; label: { es: string } }[] = chart.events ?? [];
  events.forEach((ev, i) => {
    if (ev.time < x0 || ev.time > x1) return;
    svg("line", { x1: x(ev.time), x2: x(ev.time), y1: m.top - 6, y2: height - m.bottom, class: "event-line" }, grid);
    const t = svg("text", { x: x(ev.time) + 4, y: m.top + 4, class: "event-num" }, grid);
    t.textContent = String(i + 1);
  });
  // Cada redibujado (cambio de tamaño, de control) sustituye la lista, no la duplica
  ctx.legend.parentElement?.querySelector(":scope > .event-list")?.remove();
  if (events.length) {
    const note = document.createElement("ol");
    note.className = "event-list";
    note.innerHTML = events.map((ev) => `<li>${ev.label[lang]}</li>`).join("");
    ctx.legend.after(note);
  }

  // Las líneas se recortan al área del gráfico y, en una historia, hasta el año del paso. El recorte tiene clave:
  // al pasar de un paso a otro su anchura se anima y la línea «se dibuja» hasta el nuevo año.
  const clipId = `clip-${chart.id}`;
  const clip = svg("clipPath", { id: clipId }, svg("defs", {}, root));
  svg("rect", { x: m.left - 6, y: 0, width: Math.max(0, x(end) - m.left + 12), height, "data-k": "clip" }, clip);

  // Líneas: contexto debajo, después las principales
  const path = d3line<{ x: number; y: number }>().x((p) => x(p.x)).y((p) => y(p.y));
  for (const s of shown) {
    const g = svg("g", { class: s.context ? "series context" : "series", "clip-path": `url(#${clipId})` }, root);
    svg("path", { d: path(s.points) ?? "", stroke: s.color, class: "line", "stroke-width": s.context ? 1.5 : 2, "data-k": `line:${s.key}` }, g);
    const last = lastPoint(s);
    if (!last) continue;
    if (!s.context) {
      svg("circle", {
        cx: x(last.x), cy: y(last.y), r: 4.5, fill: s.color, stroke: cssVar("--paper"), "stroke-width": 2, "data-k": `end:${s.key}`,
      }, g);
    }
  }

  // Etiquetas directas al final (solo series principales, sin apilar etiquetas que chocan)
  {
    const labels = shown.filter((s) => !s.context && lastPoint(s)).map((s) => {
      const last = lastPoint(s)!;
      return { s, y: y(last.y), x: x(last.x), value: last.y };
    }).sort((a, b) => a.y - b.y);
    // Si dos líneas acaban casi en el mismo valor, las etiquetas se separan en vertical (no se omite ninguna)
    let prev = -Infinity;
    for (const l of labels) {
      const yy = Math.max(l.y, prev + MIN_LABEL_GAP);
      prev = yy;
      const txt = svg("text", { x: l.x + (narrow ? 8 : 10), y: yy + 4, class: "end-label", "data-k": `lbl:${l.s.key}` }, root);
      // Etiqueta corta al final de la línea si el gráfico la define (la leyenda lleva el nombre completo)
      const short = chart.short_labels?.[l.s.key];
      const name = (typeof short === "string" ? short : short?.[lang]) ?? l.s.label;
      txt.innerHTML = narrow
        ? `<tspan class="end-value">${fmt(l.value)}</tspan>`
        : `<tspan class="end-name">${name}</tspan> <tspan class="end-value">${fmt(l.value)}</tspan>`;
    }
  }

  // Anotaciones del paso: un punto marcado sobre la serie y una etiqueta corta encima (o debajo, si no cabe)
  if (view?.marks?.length) {
    const ann = svg("g", { class: "annotation" }, root);
    const placed: DOMRect[] = [];
    const overlaps = (r: DOMRect) => placed.some((q) => r.x < q.x + q.width && q.x < r.x + r.width && r.y < q.y + q.height && q.y < r.y + r.height);
    for (const mk of view.marks) {
      const s = series.find((q) => q.key === mk.series);
      const p = s?.points.find((q) => q.x === mk.time);
      if (!s || !p || p.x < x0 || p.x > end) continue;
      const px = x(p.x), py = y(p.y);
      svg("circle", { cx: px, cy: py, r: 6, fill: "none", stroke: cssVar("--ink"), "stroke-width": 1.5, "data-k": `mark:${mk.series}:${mk.time}` }, ann);
      const above = py - m.top > 34;
      const anchor = px < m.left + 60 ? "start" : px > width - m.right - 60 ? "end" : "middle";
      const t = svg("text", {
        x: px, y: above ? py - 14 : py + 24, "text-anchor": anchor, class: "annotation-label", "data-k": `mlbl:${mk.series}:${mk.time}`,
      }, ann);
      t.textContent = mk.label[lang];
      // Si choca con otra etiqueta (pasa en móvil), pasa al otro lado del punto
      if (overlaps(t.getBBox())) t.setAttribute("y", String(above ? py + 24 : py - 14));
      const bb = t.getBBox();
      placed.push(bb);
      // Fondo del color del papel: la etiqueta se lee aunque caiga sobre la rejilla o una marca del eje
      ann.insertBefore(svg("rect", {
        x: bb.x - 3, y: bb.y - 1, width: bb.width + 6, height: bb.height + 2, fill: cssVar("--paper"), "data-k": `mbg:${mk.series}:${mk.time}`,
      }), t);
    }
  }

  // Leyenda: siempre con dos o más series
  legend(ctx.legend, [...shown].reverse().map((s) => ({ color: s.color, label: s.label })));

  // Crosshair y tooltip
  const tip = tooltip(plot);
  const hover = svg("g", { class: "hover", style: "display:none" }, root);
  const vline = svg("line", { y1: m.top, y2: height - m.bottom, class: "crosshair" }, hover);
  const dots = shown.filter((s) => !s.context || s.key === "EU27_min").map((s) =>
    ({ s, dot: svg("circle", { r: 4.5, fill: s.color, stroke: cssVar("--paper"), "stroke-width": 2 }, hover) }));
  const years = [...new Set(xs)].filter((v) => v >= x0 && v <= end).sort((a, b) => a - b);

  const overlay = svg("rect", { x: m.left, y: 0, width: width - m.left - m.right, height, fill: "transparent", tabindex: 0, class: "overlay" }, root);
  let idx = years.length - 1;
  const showAt = (i: number) => {
    idx = Math.max(0, Math.min(years.length - 1, i));
    const yr = years[idx];
    hover.style.display = "";
    vline.setAttribute("x1", String(x(yr)));
    vline.setAttribute("x2", String(x(yr)));
    const lines: { color: string; label: string; v: number }[] = [];
    for (const { s, dot } of dots) {
      const p = s.points.find((q) => q.x === yr);
      if (!p) { dot.style.display = "none"; continue; }
      dot.style.display = "";
      dot.setAttribute("cx", String(x(yr)));
      dot.setAttribute("cy", String(y(p.y)));
      lines.push({ color: s.color, label: s.label, v: p.y });
    }
    lines.sort((a, b) => b.v - a.v);
    const q = Math.round((yr % 1) * 4);
    // Etiquetas propias de cada fecha (p. ej. dos elecciones en un mismo año: time = año + (mes - 1) / 12)
    const own: string | undefined = chart.time_labels?.[String(yr)]?.[lang];
    const when = own ?? (!chart.quarterly ? String(yr)
      : lang === "es" ? `${["Primer", "Segundo", "Tercer", "Cuarto"][q]} trimestre de ${Math.floor(yr)}` : `Q${q + 1} ${Math.floor(yr)}`);
    tip.show(x(yr), m.top + 10, `<div class="tip-title">${when}</div>${lines.map((l) => tipRow(l.color, l.label, fmt(l.v))).join("")}`);
  };
  const hide = () => { hover.style.display = "none"; tip.hide(); };
  overlay.addEventListener("pointermove", (e) => {
    const rect = root.getBoundingClientRect();
    const px = x.invert(e.clientX - rect.left);
    let best = 0;
    years.forEach((yr, i) => { if (Math.abs(yr - px) < Math.abs(years[best] - px)) best = i; });
    showAt(best);
  });
  overlay.addEventListener("pointerleave", hide);
  overlay.addEventListener("focus", () => showAt(idx));
  overlay.addEventListener("blur", hide);
  overlay.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { showAt(idx - 1); e.preventDefault(); }
    if (e.key === "ArrowRight") { showAt(idx + 1); e.preventDefault(); }
  });
}
