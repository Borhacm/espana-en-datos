// Analítica con @bocalma/ds (propiedad GA4 común de bocal.online). gtag ya respeta el consentimiento
// (Consent Mode v2, ver components/Consent.astro): sin consentimiento solo se envían pings sin cookies.
// Cada evento lleva brand, page_path y locale (los añade el DS).
//
//   chart_control     cambio en un control de un gráfico (chart_id, control_value)
//   chart_table_open  abre la tabla de datos de un gráfico (chart_id)
//   data_download     descarga el JSON de un gráfico (chart_id)
//   source_click      sigue el enlace a una fuente (chart_id, link_domain)
//   focus_region      elige una comunidad para destacar (region)
//   simulator_use     primera interacción con el simulador en la página (action)
//   home_click        clic en un enlace de la portada (location: bloque, link_path)
//   search            búsqueda terminada (search_term, results_count); search_no_results si no hay nada
//   search_click      abre un resultado (search_term, link_path, position)
//   newsletter_submit  envía el alta en el correo semanal (location: home, theme o note). Nunca lleva la dirección
//   newsletter_signup  suscripción confirmada desde el correo (página a la que devuelve Brevo)
//   menu_open         abre el menú en pantallas estrechas
//   simulator_preset  pulsa «Media de encuestas» o «Resultado de 2023» (preset)
// Del DS, sin configurar nada: web_vital, js_error, outbound_click, page_not_found (página 404).
import {
  configureAnalytics, ga4Adapter, track, installDelegatedTracking, installErrorTracking, reportWebVitals,
  type EventParams,
} from "@bocalma/ds/analytics/core";

configureAnalytics({ brand: "espana-en-datos", adapters: [ga4Adapter()] });
installDelegatedTracking();
installErrorTracking();
reportWebVitals();

const send = (name: string, params: EventParams = {}) => track(name, params);

const chartOf = (el: Element) => el.closest<HTMLElement>("figure[id]")?.id;

document.addEventListener("click", (e) => {
  const t = e.target as Element;
  const homeLink = t.closest<HTMLAnchorElement>("main [data-ev-section] a[href]");
  if (homeLink) send("home_click", { location: homeLink.closest<HTMLElement>("[data-ev-section]")!.dataset.evSection!, link_path: homeLink.pathname + homeLink.hash });

  const control = t.closest<HTMLButtonElement>("figure .controls [role=radio]");
  if (control) send("chart_control", { chart_id: chartOf(control), control_value: control.textContent ?? "" });

  const download = t.closest<HTMLAnchorElement>("figure a.download");
  if (download) send("data_download", { chart_id: chartOf(download) });

  const source = t.closest<HTMLAnchorElement>("figure .source a, .sources a, .src a");
  if (source) send("source_click", { chart_id: chartOf(source), link_domain: new URL(source.href).hostname });

  const preset = t.closest<HTMLButtonElement>("[data-sim] [data-preset]");
  if (preset) send("simulator_preset", { preset: preset.dataset.preset });
});

// <details> no emite click fiable al abrirse con teclado: se escucha «toggle» (no burbujea, por eso en captura)
document.addEventListener("toggle", (e) => {
  const d = e.target as HTMLDetailsElement;
  if (d.matches?.("figure details.table-view") && d.open) send("chart_table_open", { chart_id: chartOf(d) });
}, true);

document.addEventListener("change", (e) => {
  const sel = e.target as HTMLSelectElement;
  if (sel.matches?.("select[data-focus-select]") && sel.value) {
    send("focus_region", { region: sel.options[sel.selectedIndex]?.text ?? sel.value });
  }
});

// Simulador: solo la primera interacción por página (mover un deslizador emite decenas de eventos «input»)
let simUsed = false;
document.addEventListener("input", (e) => {
  if (simUsed || !(e.target as Element).closest?.("[data-sim]")) return;
  simUsed = true;
  send("simulator_use", { action: "slider" });
});

// Correo semanal: el envío lleva fuera de la página; la confirmación llega desde el enlace del correo
document.addEventListener("submit", (e) => {
  const place = (e.target as HTMLElement).dataset.signup;
  if (place) send("newsletter_submit", { location: place });
});
if (document.querySelector("[data-newsletter-step=confirmed]")) send("newsletter_signup");
