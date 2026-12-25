// Portada: «Tu comunidad». Cambia las cifras de España por las de la comunidad elegida (o recordada). El valor de los
// selectores [data-focus-select] y su memoria los lleva main.ts, que tiene que importarse antes.
const pick = document.querySelector<HTMLSelectElement>("[data-region-pick]");
const json = document.getElementById("region-data");

if (pick && json) {
  type Reg = { name: string; href: string; figs: ({ v: string; n: string } | null)[] };
  const data: Record<string, Reg> = JSON.parse(json.textContent ?? "{}");
  const items = [...document.querySelectorAll<HTMLElement>("[data-region-figs] li")];
  const link = document.querySelector<HTMLAnchorElement>("[data-region-link]")!;
  const show = (code: string) => {
    const reg: Reg | undefined = data[code];
    items.forEach((li, i) => {
      const value = li.querySelector<HTMLElement>("[data-v]")!;
      const fig = reg?.figs[i];
      value.textContent = reg ? fig?.v ?? json.dataset.none! : value.dataset.v!;
      li.querySelector<HTMLElement>("[data-note]")!.textContent = fig?.n ?? "";
    });
    link.href = reg?.href ?? link.dataset.href!;
    link.textContent = reg ? link.dataset.one!.replace("{name}", reg.name) : link.dataset.all!;
  };
  show(pick.value);
  document.addEventListener("change", (e) => {
    const sel = e.target as HTMLSelectElement;
    if (sel.matches?.("select[data-focus-select]")) show(sel.value);
  });
}
