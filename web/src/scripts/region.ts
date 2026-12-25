// Página de una comunidad: cambiar de comunidad y comparar la tabla con España o con otra.
const go = document.querySelector<HTMLSelectElement>("[data-go]");
// Al volver atrás, el navegador puede conservar la opción elegida: se repone la de esta página
const own = go?.querySelector<HTMLOptionElement>("option[selected]")?.value;
window.addEventListener("pageshow", () => { if (go && own) go.value = own; });
go?.addEventListener("change", () => { location.href = go.value; });

const root = document.querySelector<HTMLElement>("[data-compare]");
const other = root?.querySelector<HTMLSelectElement>("[data-other]");
function compare() {
  if (!root || !other) return;
  const code = other.value;
  const name = code ? other.selectedOptions[0].text : root.dataset.spain!;
  root.querySelectorAll("[data-other-name]").forEach((el) => { el.textContent = name; });
  root.querySelectorAll<HTMLElement>("[data-against]").forEach((el) => { el.hidden = !!code; });
  root.querySelectorAll(".row").forEach((row) => {
    const label = row.querySelector<HTMLElement>("[data-row-name]")!;
    label.textContent = code ? name : label.dataset.rowName!;
    const mark = row.querySelector<HTMLElement>(".r")!;
    const ref = row.querySelector<HTMLElement>("[data-ref]")!;
    const dot = code ? row.querySelector<HTMLElement>(`.d[data-c="${code}"]`) : null;
    mark.hidden = !!code && !dot;
    mark.style.left = dot ? dot.style.left : mark.dataset.x!;
    ref.textContent = code ? dot?.dataset.t ?? root.dataset.none! : ref.dataset.ref!;
  });
}
other?.addEventListener("change", compare);
window.addEventListener("pageshow", compare);
