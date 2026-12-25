// Página del buscador (views/Search.astro): descarga el índice, busca mientras se escribe y deja la búsqueda en la
// dirección (?q=), para que se pueda compartir y volver a ella.
import { track, trackSearch } from "@bocalma/ds/analytics/core";
import { createSearch, highlight, type Entry, type Result } from "../lib/search";

const root = document.querySelector<HTMLElement>("[data-search]");
if (root) start(root);

function start(root: HTMLElement) {
  const es = document.documentElement.lang === "es";
  const input = root.querySelector<HTMLInputElement>("input[name=q]")!;
  const status = root.querySelector<HTMLElement>("[data-status]")!;
  const results = root.querySelector<HTMLElement>("[data-results]")!;
  const idle = root.querySelector<HTMLElement>("[data-idle]")!;
  const PAGE = 8;

  let index: Promise<(q: string) => Result> | undefined;
  const load = () => (index ??= fetch(root.dataset.index!).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<Entry[]>;
  }).then(createSearch));

  const text = {
    n: (n: number) => (es ? `${n} ${n === 1 ? "resultado" : "resultados"}` : `${n} ${n === 1 ? "result" : "results"}`),
    none: (q: string) => (es ? `No hay resultados para «${q}». Prueba con otra palabra o mira los temas.` : `No results for “${q}”. Try another word or browse the themes.`),
    fixed: (q: string, f: string) => (es ? `No hay nada con «${q}». Resultados para «${f}»` : `Nothing for “${q}”. Results for “${f}”`),
    partial: es ? "Nada coincide con todas las palabras. Esto coincide con casi todas" : "Nothing matches every word. These match most of them",
    more: (n: number) => (es ? `Ver ${n} más` : `Show ${n} more`),
    error: es ? "No se ha podido cargar el buscador. Recarga la página o entra por los temas." : "Search could not be loaded. Reload the page or browse the themes.",
  };

  const marked = (el: HTMLElement, s: string, marks: string[]) => {
    for (const part of highlight(s, marks)) {
      if (!part.on) { el.append(part.text); continue; }
      const m = document.createElement("mark");
      m.textContent = part.text;
      el.append(m);
    }
    return el;
  };

  const item = (e: Entry, marks: string[]) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = e.u;
    li.append(marked(a, e.t, marks));
    for (const [cls, s] of [["d", e.d], ["m", e.m]]) {
      if (!s) continue;
      const p = document.createElement("p");
      p.className = cls;
      if (cls === "d") marked(p, s, marks); else p.textContent = s;
      li.append(p);
    }
    return li;
  };

  const fill = (id: string, items: Entry[], marks: string[]) => {
    const box = root.querySelector<HTMLElement>(`[data-group=${id}]`)!;
    const list = box.querySelector<HTMLElement>("[data-list]")!;
    const more = box.querySelector<HTMLButtonElement>("[data-more]")!;
    box.hidden = !items.length;
    box.querySelector("[data-count]")!.textContent = String(items.length);
    list.replaceChildren(...items.slice(0, PAGE).map((e) => item(e, marks)));
    const rest = items.slice(PAGE);
    more.hidden = !rest.length;
    more.textContent = text.more(rest.length);
    more.onclick = () => {
      const added = rest.map((e) => item(e, marks));
      list.append(...added);
      more.hidden = true;
      added[0].querySelector("a")!.focus();
    };
  };

  let sent = "";
  let sendTimer: number | undefined;
  let pending: { q: string; n: number } | undefined;
  // Se mide la búsqueda terminada, no cada letra: al parar de escribir, al enviar o al abrir un resultado
  const report = () => {
    clearTimeout(sendTimer);
    if (!pending || pending.q === sent) return;
    sent = pending.q;
    trackSearch(pending.q, pending.n);
  };

  let turn = 0;
  const show = async () => {
    const q = input.value.trim();
    const mine = ++turn;
    const url = new URL(location.href);
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    history.replaceState(history.state, "", url);
    clearTimeout(sendTimer);
    if (q.length < 2) {
      pending = undefined;
      status.textContent = "";
      results.hidden = true;
      idle.hidden = false;
      return;
    }
    let search;
    try {
      search = await load();
    } catch {
      index = undefined;
      if (mine === turn) status.textContent = text.error;
      return;
    }
    // Ha seguido escribiendo mientras se cargaba el índice
    if (mine !== turn) return;
    const r = search(q);
    fill("pieces", r.items.filter((e) => e.k !== "grafico"), r.marks);
    fill("charts", r.items.filter((e) => e.k === "grafico"), r.marks);
    const n = r.items.length;
    status.textContent = !n ? text.none(q) : r.partial ? `${text.partial}: ${text.n(n)}.` : r.fixed ? `${text.fixed(q, r.fixed)}: ${text.n(n)}.` : `${text.n(n)}.`;
    results.hidden = !n;
    idle.hidden = !!n;
    pending = { q, n: r.fixed || r.partial ? 0 : n };
    sendTimer = window.setTimeout(report, 1500);
  };

  let typing: number | undefined;
  input.addEventListener("focus", () => { load().catch(() => { index = undefined; }); }, { once: true });
  input.addEventListener("input", () => { clearTimeout(typing); typing = window.setTimeout(show, 120); });
  root.querySelector("form")!.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearTimeout(typing);
    await show();
    report();
  });
  results.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!a) return;
    report();
    track("search_click", { search_term: input.value.trim().toLowerCase(), link_path: a.pathname + a.hash, position: [...results.querySelectorAll("a[href]")].indexOf(a) + 1 });
  });

  const fromUrl = new URL(location.href).searchParams.get("q");
  if (fromUrl) input.value = fromUrl.slice(0, 100);
  if (input.value) show();
}
