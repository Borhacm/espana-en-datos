// Segundo destino de los eventos, junto a GA4: el contador sin cookies (components/Umami.astro).
import type { AnalyticsAdapter } from "@bocalma/ds/analytics/core";

type Data = Record<string, string | number | boolean>;
declare global {
  interface Window { umami?: { track(event: string, data?: Data): void } }
}

// Técnicos: gastarían el cupo del plan sin decir nada del lector
const SKIP = new Set(["web_vital", "js_error"]);
// Lo que escribe el lector y las direcciones completas pueden llevar datos personales; la ruta ya la manda Umami
const DROP = new Set(["search_term", "referrer", "link_url", "page_path"]);

export function umamiAdapter(): AnalyticsAdapter {
  const waiting: [string, Data][] = [];
  addEventListener("umami:ready", () => {
    for (const [event, data] of waiting.splice(0)) window.umami?.track(event, data);
  }, { once: true });
  return {
    name: "umami",
    send(event, params) {
      if (SKIP.has(event)) return;
      const data = Object.fromEntries(Object.entries(params).filter(([k]) => !DROP.has(k)));
      if (window.umami) window.umami.track(event, data);
      else if (waiting.length < 50) waiting.push([event, data]);
    },
  };
}
