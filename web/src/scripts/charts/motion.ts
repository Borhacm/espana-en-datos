// Entradas y reproducción de los gráficos de líneas, rankings, comparaciones y matrices.
// Cada gráfico deja en `ctx.scene` una función que lo dibuja en cualquier punto de su animación (de 0 a 1). Con 1
// queda exactamente como lo dibujó su renderizador: la animación nunca es dueña de las cifras finales.
// Las encuestas, los gobiernos, el mapa electoral y el simulador tienen entradas propias con GSAP (intros.ts).
import { reducedMotion } from "@bocalma/ds/dataviz";

export { reducedMotion };

export interface Scene {
  /** Duración de la entrada, en segundos */
  seconds: number;
  /** Dibuja el gráfico en el punto `t` (0 = vacío, 1 = estado final) */
  at: (t: number) => void;
  /** Serie temporal: se puede volver a reproducir despacio, durante estos segundos */
  replay?: number;
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Avance de la fila `i` de `n` en una entrada escalonada de `seconds` segundos (la última acaba con la escena). */
export function rowProgress(t: number, i: number, n: number, seconds: number, row = 0.7): number {
  const delay = n > 1 ? (i / (n - 1)) * (seconds - row) : 0;
  return easeOut(clamp01((t * seconds - delay) / row));
}

/** Llama a `step` en cada fotograma durante `seconds`; la última llamada es siempre con 1. Devuelve cómo pararlo. */
export function tween(seconds: number, step: (t: number) => void, done?: () => void): () => void {
  let raf = 0;
  let t0 = 0;
  const frame = (now: number) => {
    t0 ||= now;
    const t = Math.min(1, (now - t0) / (seconds * 1000));
    step(t);
    if (t < 1) raf = requestAnimationFrame(frame);
    else done?.();
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

const played = new WeakSet<Element>();
/** Animaciones pendientes o en curso: cómo soltarlas sin tocar el gráfico y cómo llevarlas al final */
const active = new Map<Element, { drop: () => void; finish: () => void }>();

/** Suelta la animación de `host`: el SVG que animaba se va a sustituir. */
export function drop(host: Element) {
  active.get(host)?.drop();
}

/** Lleva la animación de `host` a su estado final. */
export function finish(host: Element) {
  active.get(host)?.finish();
}

function run(host: Element, scene: Scene, seconds: number, onEnd?: () => void) {
  // Mientras dura, la región se marca ocupada: un lector de pantalla no anuncia las cifras intermedias
  host.setAttribute("aria-busy", "true");
  const end = () => { active.delete(host); host.removeAttribute("aria-busy"); onEnd?.(); };
  const stop = tween(seconds, scene.at, end);
  active.set(host, {
    drop: () => { stop(); end(); },
    finish: () => { stop(); scene.at(1); end(); },
  });
}

/** Entrada: una sola vez por gráfico, cuando el lector llega a él. Nunca se ata al scroll. */
export function enter(host: Element, scene: Scene) {
  drop(host);
  if (played.has(host) || reducedMotion()) return;
  scene.at(0);
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    played.add(host);
    run(host, scene, scene.seconds);
  }, { rootMargin: "0px 0px -20% 0px" });
  io.observe(host);
  const end = () => { io.disconnect(); active.delete(host); };
  active.set(host, { drop: end, finish: () => { end(); played.add(host); scene.at(1); } });
}

/** El gráfico ya se ha visto (responde a un control): no debe volver a entrar. */
export const markPlayed = (host: Element) => { played.add(host); };

/** Reproducción a petición del lector, más despacio que la entrada. */
export function replay(host: Element, scene: Scene, onEnd: () => void) {
  finish(host);
  played.add(host);
  run(host, scene, scene.replay ?? scene.seconds, onEnd);
}

/** Piezas decorativas (minigráficos, barra de escaños) que se descubren al llegar a ellas. Ver [data-reveal] en global.css. */
export function setupReveals() {
  if (reducedMotion()) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target.classList.remove("reveal-wait");
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  for (const el of document.querySelectorAll("[data-reveal]")) {
    // Lo que ya está en pantalla lo anima el CSS al cargar
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add("reveal-wait");
    io.observe(el);
  }
}

// Al imprimir, todo en su estado final
addEventListener("beforeprint", () => {
  for (const a of [...active.values()]) a.finish();
  document.querySelectorAll(".reveal-wait").forEach((el) => el.classList.remove("reveal-wait"));
});
