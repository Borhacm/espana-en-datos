// Analítica con @bocalma/ds (propiedad GA4 común de bocal.online). gtag ya respeta el consentimiento
// (Consent Mode v2, ver components/Consent.astro): sin consentimiento solo se envían pings sin cookies.
// Cada evento lleva brand, page_path y locale (los añade el DS).
//
//   chart_view        el gráfico se ha visto: al menos la mitad en pantalla durante un segundo, una vez por página (chart_id)
//   chart_control     cambio en un control o de vista, también en el explorador del Congreso (chart_id, control_value)
//   chart_play        pulsa «Reproducir» (chart_id)
//   chart_link_copy   copia el enlace a un gráfico (chart_id; se envía desde main.ts)
//   chart_table_open  abre la tabla de datos de un gráfico (chart_id)
//   data_download     descarga los datos de un gráfico (chart_id, file_format: csv, txt o json)
//   source_click      sigue el enlace a una fuente (chart_id, link_domain)
//   focus_region      elige una comunidad para destacar (region)
//   guess_submit      envía su predicción (chart_id, region, guess_value, guess_error: dato menos estimación; desde main.ts)
//   guess_skip        prefiere ver el dato sin estimar (chart_id)
//   region_indicator  cambia el indicador del índice de comunidades (indicator)
//   region_compare    compara una comunidad con otra (region: la otra)
//   simulator_use     primera interacción con el simulador en la página (action)
//   home_click        clic en un enlace interno de la portada (location: bloque, link_path)
//   search            búsqueda terminada (search_term, results_count); search_no_results si no hay nada
//   search_click      abre un resultado (search_term, link_path, position)
//   newsletter_submit  envía el alta en el correo semanal (location: home, theme o note). Nunca lleva la dirección
//   newsletter_signup  suscripción confirmada desde el correo (página a la que devuelve Brevo)
//   menu_open         abre el menú en pantallas estrechas
//   simulator_preset  pulsa «Media de encuestas» o «Resultado de 2023» (preset)
//   language_switch   cambia de idioma (language)
//   consent_choice    responde al aviso de cookies (choice)
// Los mismos eventos van al contador sin cookies, menos los técnicos y lo que escribe el lector (umami.ts).
// Del DS, sin configurar nada: web_vital, js_error, outbound_click, page_not_found (página 404).
import {
  configureAnalytics, ga4Adapter, track, installDelegatedTracking, installErrorTracking, reportWebVitals,
  type EventParams,
} from "@bocalma/ds/analytics/core";
import { UMAMI_ID } from "../lib/umami";
import { umamiAdapter } from "./umami";

configureAnalytics({ brand: "espana-en-datos", adapters: UMAMI_ID ? [ga4Adapter(), umamiAdapter()] : [ga4Adapter()] });
installDelegatedTracking();
installErrorTracking();
reportWebVitals();

const send = (name: string, params: EventParams = {}) => track(name, params);

// El gráfico de la portada no tiene id, solo data-chart; el explorador del Congreso es una <section> con id
const CHART = "figure[data-chart], figure[id], [data-explorer]";
const chartOf = (el: Element) => {
  const box = el.closest<HTMLElement>(CHART);
  return box?.dataset.chart ?? box?.id;
};

document.addEventListener("click", (e) => {
  const t = e.target as Element;
  const homeLink = t.closest<HTMLAnchorElement>("main [data-ev-section] a[href]");
  if (homeLink && homeLink.origin === location.origin) send("home_click", { location: homeLink.closest<HTMLElement>("[data-ev-section]")!.dataset.evSection!, link_path: homeLink.pathname + homeLink.hash });

  const control = t.closest<HTMLButtonElement>("figure .controls [role=radio], [data-explorer] [role=radio], [data-ex-all]");
  if (control) send("chart_control", { chart_id: chartOf(control), control_value: control.textContent ?? "" });

  // La pestaña «Tabla» ya cuenta como chart_table_open
  const view = t.closest<HTMLButtonElement>("figure .controls [role=tab]");
  if (view && view.dataset.view !== "table") send("chart_control", { chart_id: chartOf(view), control_value: view.textContent ?? "" });

  // main.ts ya ha cambiado el botón: con «on» acaba de empezar; sin él, el lector la ha parado
  const play = t.closest<HTMLButtonElement>("[data-play]");
  if (play?.classList.contains("on")) send("chart_play", { chart_id: chartOf(play) });

  const download = t.closest<HTMLAnchorElement>("a[download]");
  if (download) send("data_download", { chart_id: chartOf(download), file_format: download.pathname.split(".").pop() });

  const source = t.closest<HTMLAnchorElement>("figure .source a, .sources a, .src a, [data-explorer] .fig-foot a[rel]");
  if (source) send("source_click", { chart_id: chartOf(source), link_domain: new URL(source.href).hostname });

  const preset = t.closest<HTMLButtonElement>("[data-sim] [data-preset]");
  if (preset) send("simulator_preset", { preset: preset.dataset.preset });

  const skip = t.closest("[data-guess-skip]");
  if (skip) send("guess_skip", { chart_id: chartOf(skip) });

  const language = t.closest<HTMLAnchorElement>("a[hreflang]");
  if (language) send("language_switch", { language: language.hreflang });

  const consent = t.closest<HTMLButtonElement>("[data-consent-banner] [data-consent]");
  if (consent) send("consent_choice", { choice: consent.dataset.consent });
});

// <details> no emite click fiable al abrirse con teclado: se escucha «toggle» (no burbujea, por eso en captura)
document.addEventListener("toggle", (e) => {
  const d = e.target as HTMLDetailsElement;
  if (d.matches?.("figure details.table-view, [data-explorer] details.table-view") && d.open) send("chart_table_open", { chart_id: chartOf(d) });
}, true);

document.addEventListener("change", (e) => {
  const sel = e.target as HTMLSelectElement;
  if (sel.matches?.("select[data-focus-select]") && sel.value) {
    send("focus_region", { region: sel.options[sel.selectedIndex]?.text ?? sel.value });
  }
  const text = sel.options?.[sel.selectedIndex]?.text;
  if (sel.matches?.("select[data-indicator]")) send("region_indicator", { indicator: text });
  if (sel.matches?.("select[data-other]")) send("region_compare", { region: text });
  if (sel.matches?.("select[data-ex-party]")) send("chart_control", { chart_id: chartOf(sel), control_value: text });
  // Legislaturas del explorador: casillas
  const box = e.target as HTMLInputElement;
  if (box.matches?.("[data-ex-legs] input")) send("chart_control", { chart_id: chartOf(box), control_value: box.closest("label")?.textContent?.trim() });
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

// Gráfico visto. En pantallas bajas un gráfico puede no caber: también vale que ocupe media pantalla
const timers = new Map<Element, number>();
const seen = new IntersectionObserver((entries) => {
  for (const { target, intersectionRatio, intersectionRect } of entries) {
    const visible = intersectionRatio >= 0.5 || intersectionRect.height >= innerHeight / 2;
    if (!visible) {
      clearTimeout(timers.get(target));
      timers.delete(target);
    } else if (!timers.has(target)) {
      timers.set(target, window.setTimeout(() => {
        seen.unobserve(target);
        send("chart_view", { chart_id: chartOf(target) });
      }, 1000));
    }
  }
}, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
document.querySelectorAll("figure[data-chart] [data-plot], [data-ex-plot]").forEach((plot) => seen.observe(plot));
