import { CHARTS } from "../lib/charts-config";
import { dimLabel, nf, geoName, type Chart, type Lang, type RenderContext } from "./charts/core";
import { renderLine } from "./charts/line";
import { renderRank, renderPaired, renderDumbbell } from "./charts/bars";
import { renderStack } from "./charts/stack";
import { renderMap } from "./charts/map";
import { renderPolls, inVeda } from "./charts/polls";
import { renderGovTimeline } from "./charts/govtimeline";
import { renderSpainMap } from "./charts/spainmap";
import { renderMatrix } from "./charts/matrix";
import { snapshot, morph, rovingFocus, focusFromUrl, focusSlug, chartStateFromUrl, chartLink, urlWithFocus, copy } from "@bocalma/ds/dataviz";
import { track } from "@bocalma/ds/analytics/core";
import type { StoryView } from "../lib/content-types";
import { renderChoropleth } from "./charts/choropleth";
import { mapKind, loadMapGeo } from "./charts/mapgeo";
import { drop, enter, finish, markPlayed, reducedMotion, replay, setupReveals, type Scene } from "./charts/motion";

const RENDERERS = {
  line: renderLine,
  rank: renderRank,
  paired: renderPaired,
  dumbbell: renderDumbbell,
  stack: renderStack,
  map: renderMap,
  polls: renderPolls,
  govtimeline: renderGovTimeline,
  spainmap: renderSpainMap,
  matrix: renderMatrix,
} as const;

// ---------- Comunidad destacada (preferencia del lector, solo en este navegador) ----------

const FOCUS_KEY = "ead-focus";
const DEFAULT_FOCUS = "";

function readFocus(): string | null {
  try {
    const v = localStorage.getItem(FOCUS_KEY);
    return v === null ? DEFAULT_FOCUS : v || null;
  } catch {
    return DEFAULT_FOCUS;
  }
}

function writeFocus(v: string | null) {
  try { localStorage.setItem(FOCUS_KEY, v ?? ""); } catch { /* sin almacenamiento: se usa el valor por defecto */ }
}

// Un enlace compartido (?destacar=asturias) manda en esta visita, pero no cambia la preferencia guardada
const focusSel = document.querySelector<HTMLSelectElement>("select[data-focus-select]");
const pageLang: Lang = document.documentElement.lang.startsWith("en") ? "en" : "es";
const fromUrl = focusFromUrl(focusSel);
let focus = fromUrl !== undefined ? fromUrl : readFocus();
// `animate`: el redibujado responde a una acción del lector (control o comunidad destacada), no a un cambio de tamaño
const redraws: ((animate?: boolean) => void)[] = [];

for (const sel of document.querySelectorAll<HTMLSelectElement>("select[data-focus-select]")) {
  sel.value = focus ?? "";
  sel.addEventListener("change", () => {
    focus = sel.value || null;
    writeFocus(focus);
    // La barra de direcciones refleja el territorio destacado, para que se pueda copiar tal cual
    history.replaceState(history.state, "", urlWithFocus(pageLang, focusSlug(sel, focus)));
    document.querySelectorAll<HTMLSelectElement>("select[data-focus-select]").forEach((s) => (s.value = sel.value));
    redraws.forEach((r) => r(true));
  });
}

// ---------- Montaje de cada figura ----------

const dataCache = new Map<string, Promise<Chart>>();
function load(id: string): Promise<Chart> {
  if (!dataCache.has(id)) dataCache.set(id, fetch(`/data/charts/${id}.json`).then((r) => {
    if (!r.ok) throw new Error(`${id}: ${r.status}`);
    return r.json();
  }));
  return dataCache.get(id)!;
}

// Nombre de cada grupo de opciones para lectores de pantalla (nunca la clave interna: «measure», «bloc»)
const DIM_NAMES: Record<string, { es: string; en: string }> = {
  time: { es: "Año", en: "Year" },
  measure: { es: "Medida", en: "Measure" },
  bloc: { es: "Bloque", en: "Bloc" },
  age: { es: "Edad", en: "Age" },
  use: { es: "Uso", en: "Use" },
  transfers: { es: "Transferencias sociales", en: "Social transfers" },
  tenure: { es: "Régimen de tenencia", en: "Tenure status" },
  tax: { es: "Impuestos", en: "Taxes" },
  source: { es: "Fuente de energía", en: "Energy source" },
  size: { es: "Tamaño de la empresa", en: "Firm size" },
  scale: { es: "Escala", en: "Scale" },
  rule: { es: "Criterio", en: "Criterion" },
  rskpovth: { es: "Situación de pobreza", en: "Poverty status" },
  reason: { es: "Motivo", en: "Reason" },
  product: { es: "Producto", en: "Product" },
  fuel: { es: "Tipo de vehículo", en: "Vehicle type" },
  flow: { es: "Flujo comercial", en: "Trade flow" },
  c_birth: { es: "Lugar de nacimiento", en: "Place of birth" },
  range: { es: "Periodo", en: "Period" },
  level: { es: "Nivel territorial", en: "Territorial level" },
  party: { es: "Partido", en: "Party" },
  sex: { es: "Sexo", en: "Sex" },
  unit: { es: "Unidad", en: "Unit" },
};

function buildControls(el: HTMLElement, chart: Chart, id: string, lang: Lang, state: Record<string, string>, onChange: () => void) {
  const cfg = CHARTS[id];
  el.replaceChildren();
  for (const c of cfg.controls ?? []) {
    const options = c.options ?? Object.keys(chart.dimensions?.[c.dim] ?? {});
    if (options.length < 2) continue;
    const group = document.createElement("div");
    group.className = "seg";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", (c.label ?? DIM_NAMES[c.dim])?.[lang] ?? (lang === "es" ? "Opciones" : "Options"));
    for (const opt of options) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state[c.dim] === opt));
      b.textContent = dimLabel(chart, c.dim, opt, lang);
      b.addEventListener("click", () => {
        state[c.dim] = opt;
        group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        onChange();
      });
      group.appendChild(b);
    }
    el.appendChild(group);
  }
}

async function mount(fig: HTMLElement) {
  const id = fig.dataset.chart!;
  const lang = (fig.dataset.lang ?? "es") as Lang;
  const cfg = CHARTS[id];
  const plot = fig.querySelector<HTMLElement>("[data-plot]")!;
  const legendEl = fig.querySelector<HTMLElement>("[data-legend]")!;
  const controls = fig.querySelector<HTMLElement>("[data-controls]")!;
  const status = fig.querySelector<HTMLElement>("[data-status]");

  let chart: Chart;
  try {
    chart = await load(id);
  } catch {
    if (status) status.textContent = fig.dataset.error ?? "Error";
    return;
  }
  // Veda electoral: el gráfico de encuestas no se muestra (LOREG art. 69.7)
  if (inVeda(chart.veda)) {
    fig.classList.add("veda");
    const note = document.createElement("p");
    note.className = "veda-note";
    note.textContent = fig.dataset.veda ?? "";
    fig.querySelector(".fig-head")?.after(note);
    return;
  }
  const state: Record<string, string> = {};
  for (const c of cfg.controls ?? []) state[c.dim] = c.default;
  const defaults = { ...state };
  // Enlace con estado (?estado=time:2020#id): solo para este gráfico y con opciones que existen
  const allowed = Object.fromEntries((cfg.controls ?? []).map((c) => [c.dim, c.options ?? Object.keys(chart.dimensions?.[c.dim] ?? {})]));
  // Pestañas Gráfico / Mapa / Tabla en los rankings de territorios; la vista también va en el enlace (view:map)
  const kind = cfg.renderer === "rank" && !cfg.noMap ? mapKind(chart) : null;
  if (kind) allowed.view = ["chart", "map", "table"];
  const fromLink = chartStateFromUrl(id, allowed);
  let mode = fromLink.view ?? "chart";
  delete fromLink.view;
  Object.assign(state, fromLink);

  // «Reproducir» (series temporales): vuelve a dibujar las líneas año a año; durante la reproducción, la para
  const playBtn = fig.querySelector<HTMLButtonElement>("[data-play]");
  const playLabel = playBtn?.querySelector<HTMLElement>("[data-play-label]");
  let scene: Scene | undefined;
  const setPlaying = (on: boolean) => {
    if (!playBtn || !playLabel) return;
    playBtn.classList.toggle("on", on);
    playLabel.textContent = on ? playBtn.dataset.stop! : playBtn.dataset.start!;
  };
  playBtn?.addEventListener("click", () => {
    if (playBtn.classList.contains("on")) { finish(plot); return; }
    if (!scene) return;
    replay(plot, scene, () => setPlaying(false));
    setPlaying(true);
  });

  let lastWidth = 0;
  const draw = async (animate = false) => {
    const width = Math.floor(plot.clientWidth);
    if (!width) return;
    lastWidth = width;
    // Historia guiada: el paso activo deja su estado en data-view (ver setupStory)
    const view: StoryView | undefined = fig.dataset.view ? JSON.parse(fig.dataset.view) : undefined;
    const guess = fig.dataset.guess ? JSON.parse(fig.dataset.guess) : undefined;
    const ctx: RenderContext = { chart, cfg, lang, state, focus, plot, legend: legendEl, width, view, guess };
    // Solo se anima lo que el lector está viendo
    const box = plot.getBoundingClientRect();
    const visible = animate && box.bottom > 0 && box.top < innerHeight;
    const prev = visible ? snapshot(plot.querySelector("svg.chart-svg")) : null;
    drop(plot);
    plot.querySelectorAll("svg.chart-svg").forEach((n) => n.remove());
    plot.querySelector(".tip")?.remove();
    status?.remove();
    if (mode === "map" && kind) renderChoropleth(ctx, await loadMapGeo(kind));
    else await RENDERERS[cfg.renderer](ctx);
    const root = plot.querySelector<SVGSVGElement>("svg.chart-svg");
    if (root) {
      rovingFocus(root);
      // Si el lector ha tocado un control, las marcas van de un estado al otro; si no, el gráfico hace su entrada.
      // Después de rovingFocus, que toma los nombres accesibles de las cifras finales.
      if (prev?.size) { markPlayed(plot); morph(root, prev); }
      else if (ctx.scene) enter(plot, ctx.scene);
    }
    scene = ctx.scene;
    playBtn?.classList.toggle("ready", !!scene?.replay && !reducedMotion());
    plot.dataset.ready = "true";
  };

  buildControls(controls, chart, id, lang, state, () => draw(true));
  if (kind) setupViews();
  // Vistas: el mismo gráfico como ranking, como mapa o como tabla (la tabla accesible de la figura, que se abre en
  // el sitio del gráfico). Pestañas con flechas, Inicio y Fin; se activan al moverse.
  function setupViews() {
    const details = fig.querySelector<HTMLDetailsElement>("details.table-view");
    const names = lang === "es" ? { chart: "Gráfico", map: "Mapa", table: "Tabla" } : { chart: "Chart", map: "Map", table: "Table" };
    const list = document.createElement("div");
    list.className = "seg views";
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", lang === "es" ? "Ver como" : "View as");
    if (!plot.id) plot.id = `${id}-plot`;
    const tabs = (["chart", "map", "table"] as const).filter((m) => m !== "table" || details).map((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.view = m;
      b.textContent = names[m];
      b.setAttribute("aria-controls", m === "table" ? details!.id : plot.id);
      list.appendChild(b);
      return b;
    });
    let marker: Comment | null = null;
    let wasOpen = false;
    const sync = () => tabs.forEach((b) => {
      const on = b.dataset.view === mode;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    const place = () => {
      const table = mode === "table";
      fig.classList.toggle("view-table", table);
      if (!details) return;
      if (table && !marker) {
        marker = document.createComment("tabla");
        details.before(marker);
        wasOpen = details.open;
        plot.after(details);
        details.open = true;
      } else if (!table && marker) {
        marker.replaceWith(details);
        marker = null;
        details.open = wasOpen;
      }
    };
    const select = (m: string) => {
      if (m === mode) return;
      mode = m;
      sync();
      place();
      if (m !== "table") draw(true);
    };
    tabs.forEach((b, i) => {
      b.addEventListener("click", () => select(b.dataset.view!));
      b.addEventListener("keydown", (e) => {
        const n = tabs.length;
        const j = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
        if (j === undefined) return;
        e.preventDefault();
        const t = tabs[(j + n) % n];
        t.focus();
        select(t.dataset.view!);
      });
    });
    controls.prepend(list);
    sync();
    place();
  }
  redraws.push(draw);
  // «Copiar enlace»: el gráfico con el territorio destacado y sus controles tal como están
  const copyBtn = fig.querySelector<HTMLButtonElement>("[data-copy-link]");
  const copyMsg = fig.querySelector<HTMLElement>("[data-copy-msg]");
  if (copyBtn) {
    // Solo cambia el texto visible; el nombre completo («Copiar enlace a VI-D1») lo da el span oculto
    const labelEl = copyBtn.querySelector<HTMLElement>("[data-copy-label]")!;
    const label = labelEl.textContent ?? "";
    let timer = 0;
    copyBtn.hidden = false;
    copyBtn.addEventListener("click", async () => {
      const ok = await copy(chartLink(id, lang, focusSlug(focusSel, focus), kind ? { ...state, view: mode } : state, kind ? { ...defaults, view: "chart" } : defaults));
      if (ok) track("chart_link_copy", { chart_id: id });
      const msg = ok ? copyBtn.dataset.done! : copyBtn.dataset.fail!;
      labelEl.textContent = msg;
      if (copyMsg) copyMsg.textContent = msg;
      clearTimeout(timer);
      timer = window.setTimeout(() => { labelEl.textContent = label; if (copyMsg) copyMsg.textContent = ""; }, 2000);
    });
  }
  fig.addEventListener("story:view", () => draw(true));
  // Predicción: al ver el dato, el gráfico aparece con la estimación marcada y un veredicto (anunciado con aria-live)
  const verdict = fig.querySelector<HTMLElement>("[data-guess-verdict]");
  const onGuess = () => {
    draw(true);
    if (!verdict) return;
    const g: { geo: string; value: number } | undefined = fig.dataset.guess ? JSON.parse(fig.dataset.guess) : undefined;
    const real = g && chart.rows.find((r) => r.geo === g.geo)?.value;
    if (g) track("guess_submit", { chart_id: id, region: geoName(chart, g.geo, lang), guess_value: g.value, guess_error: real === undefined ? undefined : Math.round((real - g.value) * 10) / 10 });
    if (!g || real === undefined) { verdict.textContent = ""; return; }
    const form = fig.querySelector<HTMLFormElement>("form[data-guess]");
    const f = nf(lang, +(form?.dataset.digits ?? 0));
    const fg = nf(lang, String(g.value).includes(".") ? 1 : 0);
    const pc = (v: number, fmt = f) => (lang === "es" ? `${fmt(v)}\u00a0%` : `${fmt(v)}%`);
    const spain = chart.rows.find((r) => r.geo === "ES")?.value;
    const name = geoName(chart, g.geo, lang);
    // [ … ] es la parte de la referencia de España: se omite si el lector ha elegido España
    const answer = (form?.dataset.answer ?? "")
      .replace(/\[([^\]]*)\]/g, (_, part: string) => (g.geo !== "ES" && spain !== undefined ? part : ""))
      .replace("{geo}", name).replace("{value}", f(real)).replace("{ref}", spain !== undefined ? f(spain) : "");
    const k = 10 ** +(form?.dataset.digits ?? 0);
    const d = Math.round((real - g.value) * k) / k;
    const tol = +(form?.dataset.tolerance ?? 5);
    const pts = (v: number) => (lang === "es" ? `${f(v)} ${v === 1 ? "punto" : "puntos"}` : `${f(v)} ${v === 1 ? "point" : "points"}`);
    const close = Math.abs(d) <= tol;
    const es = [`Has estimado un ${pc(g.value, fg)}.`, answer, close ? "Casi exacto." : d > 0 ? `Te has quedado corto por ${pts(d)}.` : `Te has pasado por ${pts(-d)}.`];
    const en = [`You guessed ${pc(g.value, fg)}.`, answer, close ? "Almost spot on." : d > 0 ? `You were ${pts(d)} too low.` : `You were ${pts(-d)} too high.`];
    verdict.textContent = (lang === "es" ? es : en).join(" ");
  };
  fig.addEventListener("guess:reveal", onGuess);
  if (fig.dataset.guess !== undefined && !fig.classList.contains("guess-pending")) onGuess();
  await draw();
  new ResizeObserver(() => {
    if (Math.abs(Math.floor(plot.clientWidth) - lastWidth) > 4) draw();
  }).observe(plot);
}

// Redibujar si cambia el tema del sistema (los colores se leen de los tokens)
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => redraws.forEach((r) => r()));

// ---------- Historia guiada ----------
// El gráfico queda fijo y cada paso, al llegar a la línea de lectura, le pide su estado. El cambio se anima con la
// misma transición que los controles (y salta al estado final si el lector pide menos movimiento). El paso activo se
// marca, pero el texto de todos los pasos está siempre en la página: nada se oculta tras el scroll.
function setupStory(fig: HTMLElement) {
  const steps = [...fig.querySelectorAll<HTMLElement>(".story-step[data-view]")];
  const graphic = fig.querySelector<HTMLElement>(".story-graphic");
  if (!steps.length || !graphic) return;
  fig.classList.add("story-live");
  // Decoración ligada al scroll en CSS si el navegador la tiene y el lector no pide menos movimiento; si no, la barra
  // de avance salta de paso en paso
  if (CSS.supports("animation-timeline: view()") && !matchMedia("(prefers-reduced-motion: reduce)").matches) fig.classList.add("story-sda");
  const activate = (step: HTMLElement) => {
    if (step.classList.contains("active")) return;
    steps.forEach((s) => s.classList.toggle("active", s === step));
    fig.style.setProperty("--story-progress", String((steps.indexOf(step) + 1) / steps.length));
    fig.dataset.view = step.dataset.view;
    fig.dispatchEvent(new CustomEvent("story:view"));
  };
  // Estado inicial: el del primer paso, para que el gráfico no empiece mostrando el final
  fig.dataset.view = steps[0].dataset.view;

  // El gráfico se fija justo debajo de la cabecera y la barra de secciones (que en móvil ocupan más de una línea).
  // En móvil solo quedan fijos la leyenda y el gráfico: el titular sube y se esconde bajo la barra, para dejar sitio
  // al texto. La línea de lectura va a media pantalla en escritorio y, en móvil, justo debajo del gráfico fijo.
  const bar = document.querySelector<HTMLElement>(".sectionbar") ?? document.querySelector<HTMLElement>(".site-header");
  const compact = matchMedia("(max-width: 800px)");
  let obs: IntersectionObserver | null = null;
  let lastMargin = "";
  const layout = () => {
    const barBottom = bar ? (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight : 0;
    const g = graphic.getBoundingClientRect();
    let top = barBottom + 8;
    if (compact.matches) {
      const first = [...graphic.querySelectorAll<HTMLElement>("[data-controls], [data-legend], [data-plot]")].find((el) => el.offsetHeight);
      if (first) top = barBottom + 4 - (first.getBoundingClientRect().top - g.top);
    }
    fig.style.setProperty("--story-top", `${Math.round(top)}px`);
    const below = Math.round(top + g.height);
    const [inTop, inBottom] = compact.matches ? [`${Math.min(below + 24, innerHeight - 80)}px`, `${Math.max(0, innerHeight - below - 80)}px`] : ["48%", "48%"];
    // La misma franja de lectura para el observador (estado del gráfico) y para la animación en CSS (decoración)
    fig.style.setProperty("--story-inset", `${inTop} ${inBottom}`);
    const margin = `-${inTop} 0px -${inBottom} 0px`;
    if (margin === lastMargin) return;
    lastMargin = margin;
    obs?.disconnect();
    obs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) activate(e.target as HTMLElement);
    }, { rootMargin: margin });
    steps.forEach((s) => obs!.observe(s));
  };
  layout();
  const ro = new ResizeObserver(layout);
  if (bar) ro.observe(bar);
  ro.observe(graphic);
  addEventListener("resize", layout);
}
document.querySelectorAll<HTMLElement>("figure[data-story]").forEach(setupStory);

// ---------- Predicción del lector ----------
// Antes de ver el gráfico, el lector elige su comunidad y estima el dato. El titular y el gráfico, que dan la
// respuesta, se muestran al pulsar «Ver el dato» (o «Ver sin estimar»). Sin JavaScript, el formulario no aparece.
function setupGuess(fig: HTMLElement) {
  const form = fig.querySelector<HTMLFormElement>("form[data-guess]");
  if (!form) return;
  const input = form.querySelector<HTMLInputElement>("[data-guess-input]")!;
  const out = form.querySelector<HTMLOutputElement>("[data-guess-out]")!;
  const sel = form.querySelector<HTMLSelectElement>("[data-guess-geo]")!;
  form.hidden = false;
  fig.classList.add("guess-pending");
  const lang = (fig.dataset.lang ?? "es") as Lang;
  const sync = () => { out.textContent = nf(lang, input.step.includes(".") ? 1 : 0)(+input.value); };
  input.addEventListener("input", sync);
  sync();
  const reveal = (value: number | null) => {
    fig.dataset.guess = value === null ? "" : JSON.stringify({ geo: sel.value || "ES", value });
    fig.classList.remove("guess-pending");
    form.hidden = true;
    fig.dispatchEvent(new CustomEvent("guess:reveal"));
    // El foco pasa al veredicto (o al gráfico), para que el teclado no se quede en un formulario oculto
    const target = fig.querySelector<HTMLElement>(value === null ? "[data-plot]" : "[data-guess-verdict]");
    if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); reveal(+input.value); });
  form.querySelector("[data-guess-skip]")?.addEventListener("click", () => reveal(null));
}
document.querySelectorAll<HTMLElement>("figure[data-chart]").forEach(setupGuess);

const figures = [...document.querySelectorAll<HTMLElement>("figure[data-chart]")];
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    io.unobserve(e.target);
    mount(e.target as HTMLElement);
  }
}, { rootMargin: "400px 0px" });
figures.forEach((f) => io.observe(f));
setupReveals();

// Barra de secciones: pestaña activa al hacer scroll y desplazamiento lateral cuando no caben
const sectionNav = document.querySelector<HTMLElement>(".sectionbar nav");
const lensLinks = [...document.querySelectorAll<HTMLAnchorElement>(".sectionbar a[href^='#']")];
if (sectionNav && lensLinks.length) {
  const updateEdges = () => {
    const { scrollLeft, scrollWidth, clientWidth } = sectionNav;
    sectionNav.classList.toggle("more-left", scrollLeft > 2);
    sectionNav.classList.toggle("more-right", scrollLeft + clientWidth < scrollWidth - 2);
  };
  sectionNav.addEventListener("scroll", updateEdges, { passive: true });
  new ResizeObserver(updateEdges).observe(sectionNav);
  updateEdges();

  const sections = lensLinks.map((a) => document.getElementById(a.hash.slice(1))).filter((s): s is HTMLElement => !!s);
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of lensLinks) {
        const active = a.hash === `#${e.target.id}`;
        a.classList.toggle("active", active);
        if (active) {
          a.setAttribute("aria-current", "location");
          // Centra la pestaña activa dentro de la barra (sin mover la página)
          const left = a.offsetLeft - (sectionNav.clientWidth - a.offsetWidth) / 2;
          sectionNav.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        } else {
          a.removeAttribute("aria-current");
        }
      }
    }
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => spy.observe(s));
}
