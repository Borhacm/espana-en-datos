// Transiciones entre estados de un mismo gráfico y foco de teclado dentro del gráfico.
//
// Cuando el lector cambia un control (una vista, la comunidad destacada…), el gráfico se redibuja entero.
// Antes de borrar el SVG anterior se guarda la posición de cada marca con clave (`data-k`); después del redibujado,
// cada marca nueva que tiene la misma clave se desplaza desde su posición anterior hasta la nueva. Así el lector ve
// qué ha cambiado (constancia de objeto) en vez de un salto. Las marcas sin pareja y los ejes aparecen con un fundido.
// Solo se anima la respuesta a una acción del lector: nunca al cargar ni al cambiar de tamaño. Sin animación si el
// lector pide menos movimiento.
import { interpolate } from "d3-interpolate";

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Duración de la transición entre estados de un gráfico (más larga que la de la interfaz: hay que seguir las marcas). */
const DURATION = 500;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

const ATTRS = ["d", "x", "y", "cx", "cy", "x1", "x2", "y1", "y2", "width", "height", "fill", "stroke"] as const;
type Snapshot = Map<string, Record<string, string>>;

/** Guarda los atributos de las marcas con clave del SVG que se va a sustituir. */
export function snapshot(root: Element | null): Snapshot {
  const snap: Snapshot = new Map();
  if (!root) return snap;
  for (const el of root.querySelectorAll<SVGElement>("[data-k]")) {
    const attrs: Record<string, string> = {};
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v !== null) attrs[a] = v;
    }
    snap.set(el.dataset.k!, attrs);
  }
  return snap;
}

const numbers = (s: string) => s.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)?.length ?? 0;

/** Anima el SVG recién dibujado desde el estado guardado en `prev`. */
export function morph(root: SVGSVGElement, prev: Snapshot) {
  if (reducedMotion()) return;
  const keyed = root.querySelectorAll<SVGElement>("[data-k]");
  // Gráficos sin claves: un fundido breve del conjunto, para que el cambio no sea un parpadeo
  if (!keyed.length || !prev.size) {
    root.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 250, easing: "ease-out" });
    return;
  }
  const tweens: { el: SVGElement; attr: string; fn: (t: number) => string; end: string }[] = [];
  for (const el of keyed) {
    const old = prev.get(el.dataset.k!);
    if (!old) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION, easing: "ease-out" });
      continue;
    }
    for (const a of ATTRS) {
      const to = el.getAttribute(a);
      const from = old[a];
      if (to === null || from === undefined || from === to) continue;
      // Un trazado solo se interpola si tiene la misma estructura; si no, aparece con un fundido
      if (a === "d" && numbers(from) !== numbers(to)) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION, easing: "ease-out" });
        continue;
      }
      tweens.push({ el, attr: a, fn: interpolate(from, to) as (t: number) => string, end: to });
    }
  }
  // Ejes y rejilla: el texto cambia de inmediato, así que solo se funden
  for (const el of root.querySelectorAll<SVGElement>(".gridline, .baseline, .tick, .refline, .ref-label, .target, .target-label")) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION, easing: "ease-out" });
  }
  if (!tweens.length) return;
  for (const t of tweens) t.el.setAttribute(t.attr, t.fn(0));
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / DURATION);
    const e = easeOut(p);
    // Si el gráfico se ha vuelto a dibujar entretanto, este SVG ya no está en la página
    if (!root.isConnected) return;
    for (const t of tweens) t.el.setAttribute(t.attr, p === 1 ? t.end : t.fn(e));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Un solo punto de tabulación por gráfico. Las marcas enfocables (filas de barras, segmentos…) se recorren con las
 * flechas, Inicio y Fin, como en un grupo de opciones: así el tabulador no tiene que atravesar 27 países para llegar
 * al siguiente gráfico. Las marcas sin nombre accesible toman el texto que muestran (país y valor).
 */
export function rovingFocus(root: SVGSVGElement) {
  const items = [...root.querySelectorAll<SVGElement>('[tabindex="0"]:not(.overlay)')];
  if (items.length < 2) return;
  items.forEach((el, i) => {
    el.setAttribute("tabindex", i === 0 ? "0" : "-1");
    if (!el.hasAttribute("aria-label")) {
      const label = [...el.querySelectorAll("text")].map((t) => t.textContent?.trim()).filter(Boolean).join(" ");
      if (label) el.setAttribute("aria-label", label);
    }
  });
  root.addEventListener("keydown", (e) => {
    const i = items.indexOf(document.activeElement as SVGElement);
    if (i < 0) return;
    const last = items.length - 1;
    const j = ({ ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: last } as Record<string, number>)[e.key];
    if (j === undefined) return;
    e.preventDefault();
    const next = items[Math.max(0, Math.min(last, j))];
    items[i].setAttribute("tabindex", "-1");
    next.setAttribute("tabindex", "0");
    next.focus();
  });
}
