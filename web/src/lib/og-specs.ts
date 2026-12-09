// Qué lleva la imagen para compartir de cada página. Las cifras salen de los mismos cálculos que la propia página
// (portada, comunidades, resultados), así que la imagen nunca contradice lo que se ve al abrir el enlace.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { OgSpec } from "./og";
import { HOME_CARDS, cardData, sparkPaths } from "./home";
import { regions, regionCards } from "./region";
import { MAJORITY, TOTAL_SEATS, results } from "./results";
import { NOTES, published, themeById } from "./themes";
import { ui, type Lang } from "./i18n";

export interface OgPage { lang: Lang; key: string; spec: OgSpec }

// Colores de los partidos en el tema claro, leídos de la hoja de estilos (una sola fuente de verdad)
function partyHex(): Record<string, string> {
  const css = readFileSync(resolve(process.cwd(), "src/styles/global.css"), "utf-8");
  const root = css.slice(0, css.indexOf("@media"));
  return Object.fromEntries([...root.matchAll(/(--p-[a-z]+):\s*(#[0-9a-f]{3,8})/gi)].map((m) => [m[1], m[2]]));
}

const K = {
  es: { theme: "Tema", note: "Nota", analysis: "Análisis", region: "Tu comunidad", elections: "Elecciones generales", congress: "Congreso", data: "Datos abiertos" },
  en: { theme: "Theme", note: "Note", analysis: "Analysis", region: "Your region", elections: "General election", congress: "Congress", data: "Open data" },
};

function spark(series: [number, number][][]): { main: string; ref?: string } {
  const [main, ref] = sparkPaths(series, 440, 210, 8);
  return { main, ref };
}

export function ogPages(): OgPage[] {
  const out: OgPage[] = [];
  const hex = partyHex();
  for (const lang of ["es", "en"] as Lang[]) {
    const k = K[lang];
    out.push({ lang, key: "default", spec: { kicker: k.data, title: ui[lang].siteName, dek: ui[lang].siteDescription } });

    // Portada: el dato destacado (vivienda frente a salarios)
    const feat = cardData(HOME_CARDS.find((c) => c.theme === "vivienda")!, lang);
    out.push({ lang, key: "home", spec: {
      kicker: ui[lang].siteName,
      title: lang === "es" ? "España, contada con datos abiertos" : "Spain, told with open data",
      value: feat.value, label: feat.label, spark: spark(feat.ref ? [feat.main, feat.ref] : [feat.main]),
    } });

    // Temas: la cifra de su tarjeta de portada, si la tiene; si no, la entradilla
    for (const th of published().filter((t) => !t.hub)) {
      const card = HOME_CARDS.find((c) => c.theme === th.id);
      const d = card ? cardData(card, lang) : undefined;
      out.push({ lang, key: `theme-${th.id}`, spec: d
        ? { kicker: k.theme, title: th.title[lang], value: d.value, label: d.label, spark: spark(d.ref ? [d.main, d.ref] : [d.main]) }
        : { kicker: k.theme, title: th.title[lang], dek: th.dek?.[lang] } });
    }

    for (const n of NOTES) {
      out.push({ lang, key: `note-${n.id}`, spec: { kicker: n.kind === "analisis" ? k.analysis : k.note, title: n.title[lang], dek: n.dek[lang] } });
    }

    // Comunidades: las tres primeras cifras de su página
    for (const r of regions()) {
      const cards = regionCards(r.code, lang).slice(0, 3);
      out.push({ lang, key: `region-${r.code}`, spec: {
        kicker: k.region, title: r.name[lang],
        stats: cards.map((c) => ({ value: c.value, label: c.fig.label[lang] })),
      } });
    }

    // Elecciones: el reparto de escaños
    const res = results(lang);
    const el = themeById("elecciones")!;
    const top = res.parties.slice(0, 4).map((p) => `${p.name} ${p.seats}`).join(" · ");
    out.push({ lang, key: "elections", spec: {
      kicker: k.elections, title: el.title[lang],
      bar: {
        parts: res.parties.map((p) => ({ w: p.seats, color: hex[p.color.slice(4, -1)] ?? hex["--p-other"] })),
        mark: MAJORITY / TOTAL_SEATS,
        caption: `${top}. ${lang === "es" ? "Mayoría" : "Majority"}: ${MAJORITY}`,
      },
    } });

    const cg = themeById("congreso")!;
    out.push({ lang, key: "congress", spec: { kicker: k.congress, title: cg.title[lang], dek: cg.dek?.[lang] } });
  }
  return out;
}
