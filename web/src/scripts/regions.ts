// Índice de comunidades: reordena la lista por el indicador elegido y propone la comunidad que el lector ya destacó.
interface Row { code: string; name: string; text: string; from: number; width: number }
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const data = JSON.parse($("#ranking-data").textContent!) as Record<string, { name: string; period: string; href: string; rows: Row[] }>;
const pick = $<HTMLSelectElement>("[data-indicator]");
const list = $("[data-ranking]");
const items = new Map([...list.children].map((li) => [li.querySelector<HTMLElement>("[data-region]")?.dataset.region ?? "ES", li as HTMLElement]));

function show() {
  const d = data[pick.value];
  $("[data-title]").textContent = d.name;
  $("[data-period]").textContent = d.period;
  $<HTMLAnchorElement>("[data-chart]").href = d.href;
  const shown = d.rows.map((r) => {
    const li = items.get(r.code)!;
    const bar = li.querySelector<HTMLElement>(".bar")!;
    bar.style.left = `${r.from}%`;
    bar.style.width = `${r.width}%`;
    li.querySelector(".name")!.textContent = r.name;
    li.querySelector(".val")!.textContent = r.text;
    return li;
  });
  list.replaceChildren(...shown);
}
pick.addEventListener("change", show);
window.addEventListener("pageshow", show);

// Misma clave que el selector «Destacar» de los gráficos (scripts/main.ts)
try {
  const code = localStorage.getItem("ead-focus");
  const link = code ? items.get(code)?.querySelector<HTMLAnchorElement>("a") : null;
  if (link) {
    const a = $<HTMLAnchorElement>("[data-yours] a");
    a.href = link.href;
    a.textContent = link.textContent;
    $("[data-yours]").hidden = false;
  }
} catch { /* sin almacenamiento */ }
