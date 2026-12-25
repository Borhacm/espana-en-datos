// Portada: «Tu comunidad». Cambia las cifras de España por las de la comunidad elegida (o recordada). El valor de los
// selectores [data-focus-select] y su memoria los lleva main.ts, que tiene que importarse antes.
import { easeOut, reducedMotion, tween } from "./charts/motion";
import { nf, pageLang } from "./charts/core";

const pick = document.querySelector<HTMLSelectElement>("[data-region-pick]");
const json = document.getElementById("region-data");

if (pick && json) {
  type Reg = { name: string; href: string; figs: ({ v: string; n: string } | null)[] };
  const data: Record<string, Reg> = JSON.parse(json.textContent ?? "{}");
  const items = [...document.querySelectorAll<HTMLElement>("[data-region-figs] li")];
  const link = document.querySelector<HTMLAnchorElement>("[data-region-link]")!;
  // Al cambiar de comunidad, cada cifra pasa contando de la anterior a la nueva y acaba con su texto exacto
  const lang = pageLang();
  const [thousands, decimal] = lang === "es" ? [/\./g, ","] : [/,/g, "."];
  const parse = (s: string) => {
    const m = s.match(/[-−]?\d[\d.,]*/);
    if (!m) return null;
    const plain = m[0].replace(thousands, "").replace(decimal, ".").replace("−", "-");
    return { v: +plain, digits: plain.split(".")[1]?.length ?? 0, before: s.slice(0, m.index), after: s.slice(m.index! + m[0].length) };
  };
  const list = document.querySelector<HTMLElement>("[data-region-figs]")!;
  let stop: (() => void) | undefined;
  const count = (changes: { el: HTMLElement; to: string }[]) => {
    stop?.();
    const steps = changes.map(({ el, to }) => ({ el, to, a: parse(el.textContent ?? ""), b: parse(to) }));
    const final = () => steps.forEach((s) => { s.el.textContent = s.to; });
    if (reducedMotion()) { final(); return; }
    // La lista es aria-live: ocupada mientras cuenta, para que solo se anuncien las cifras finales
    list.setAttribute("aria-busy", "true");
    stop = tween(0.6, (t) => {
      for (const { el, to, a, b } of steps) {
        el.textContent = t < 1 && a && b ? `${b.before}${nf(lang, b.digits)(a.v + (b.v - a.v) * easeOut(t))}${b.after}` : to;
      }
    }, () => list.removeAttribute("aria-busy"));
  };
  const show = (code: string, animate = false) => {
    const reg: Reg | undefined = data[code];
    const changes: { el: HTMLElement; to: string }[] = [];
    items.forEach((li, i) => {
      const value = li.querySelector<HTMLElement>("[data-v]")!;
      const fig = reg?.figs[i];
      const to = reg ? fig?.v ?? json.dataset.none! : value.dataset.v!;
      if (animate) changes.push({ el: value, to });
      else value.textContent = to;
      li.querySelector<HTMLElement>("[data-note]")!.textContent = fig?.n ?? "";
    });
    if (animate) count(changes);
    link.href = reg?.href ?? link.dataset.href!;
    link.textContent = reg ? link.dataset.one!.replace("{name}", reg.name) : link.dataset.all!;
  };
  show(pick.value);
  document.addEventListener("change", (e) => {
    const sel = e.target as HTMLSelectElement;
    if (sel.matches?.("select[data-focus-select]")) show(sel.value, true);
  });
}
