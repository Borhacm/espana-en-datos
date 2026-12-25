// Índice del buscador, generado en el build para cada idioma: artículos y notas con su texto completo, todos los
// gráficos por título y subtítulo, y las páginas sueltas. Se publica en /search/<idioma>.json.
import type { Block, Bi } from "./content-types";
import { loadChart } from "./data";
import { formatDate, lensPath, notePath, paths, regionPath, themePath, type Lang } from "./i18n";
import { regions } from "./region";
import { inVedaAt } from "./veda";
import { words, type Entry, type Kind } from "./search";
import { LENSES, NOTES, figuresOf, noteFigures, published } from "./themes";

/** Búsquedas de ejemplo de la página del buscador */
export const EXAMPLES: Record<Lang, string[]> = {
  es: ["alquiler", "pensiones", "salario mínimo", "listas de espera", "Andalucía"],
  en: ["rent", "pensions", "minimum wage", "waiting lists", "Andalusia"],
};

/** Otros nombres por los que se busca una comunidad (código INE) */
const ALIASES: Record<string, string> = { "09": "Catalunya", "10": "Comunitat Valenciana Valencia", "12": "Galiza", "15": "Nafarroa", "16": "Euskadi", "04": "Illes Balears Mallorca", "05": "Tenerife Gran Canaria" };

const KIND: Record<Lang, Record<"articulo" | "nota" | "analisis", string>> = {
  es: { articulo: "Artículo", nota: "Nota", analisis: "Análisis" },
  en: { articulo: "Article", nota: "Note", analisis: "Analysis" },
};

/** Todo el texto de una pieza en un idioma. Los gráficos tienen su propia entrada. */
function textOf(v: unknown, lang: Lang): string {
  if (Array.isArray(v)) return v.map((x) => textOf(x, lang)).join(" ");
  if (!v || typeof v !== "object") return "";
  const o = v as Record<string, unknown>;
  if (typeof o.es === "string" && typeof o.en === "string") return (o as Bi)[lang];
  return Object.values(o).map((x) => textOf(x, lang)).join(" ");
}

const bag = (body: Block[] | unknown, lang: Lang, shown: string) => {
  const seen = new Set(words(shown));
  return [...new Set(words(textOf(body, lang)))].filter((w) => w.length > 1 && !seen.has(w)).join(" ");
};

export function searchIndex(lang: Lang): Entry[] {
  const piece = (k: keyof (typeof KIND)["es"], title: Bi, dek: Bi | undefined, path: Bi, date: string, body: unknown): Entry => {
    const t = title[lang], d = dek?.[lang] ?? "";
    return { k, t, d, u: path[lang], m: `${KIND[lang][k]}, ${formatDate(date, lang)}`, x: bag(body, lang, `${t} ${d}`) };
  };
  const seen = new Set<string>();
  const chart = (fig: string, path: Bi, from: string): Entry[] => {
    if (seen.has(fig)) return [];
    seen.add(fig);
    const c = loadChart(fig);
    return [{ k: "grafico" as Kind, t: c.title[lang], d: c.subtitle[lang], u: `${path[lang]}#${fig}`, m: from }];
  };
  const page = (t: string, d: string, path: Bi, x = ""): Entry => ({ k: "pagina", t, d, u: path[lang], m: lang === "es" ? "Página" : "Page", ...(x ? { x: words(x).join(" ") } : {}) });

  return [
    ...published().toReversed().map((t) => piece("articulo", t.title, t.dek, themePath(t.slug), t.published!, t.lenses)),
    ...NOTES.map((n) => piece(n.kind ?? "nota", n.title, n.dek, notePath(n.slug), n.published, n.body)),
    ...regions().map((r) => page(r.name[lang], lang === "es" ? "Sus cifras en cada tema, frente a España y a las demás comunidades." : "Its figures in each theme, against Spain and the other regions.", regionPath(r.slug), `${r.name.es} ${r.name.en} ${ALIASES[r.code] ?? ""}`)),
    ...LENSES.map((l) => page(l.name[lang], l.about[lang], lensPath(l.slug))),
    page(lang === "es" ? "Metodología" : "Methodology", lang === "es" ? "Fuentes, criterios y límites de los datos." : "Sources, criteria and limits of the data.", paths.method),
    ...published().toReversed().flatMap((t) => figuresOf(t).filter((f) => !(f.fig === "el1-encuestas" && inVedaAt())).flatMap((f) => chart(f.fig, themePath(t.slug), t.title[lang]))),
    ...NOTES.flatMap((n) => noteFigures(n).flatMap((f) => chart(f.fig, notePath(n.slug), n.title[lang]))),
  ];
}
