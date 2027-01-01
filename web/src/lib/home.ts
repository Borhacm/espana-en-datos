// Portada: una cifra y un minigráfico por tema, calculados en el build a partir del JSON del gráfico (nunca a mano,
// para que no se queden atrás cuando se actualizan los datos). El texto de cada tarjeta lleva marcadores:
// {first} y {firstYear}: primer valor de la serie principal; {year}: último año; {ref}: último valor de la serie de
// referencia; {refChange}: variación de la referencia desde `base`.
import { loadChart } from "./data";
import { NOTES, noteFigures, published } from "./themes";
import { notePath, themePath } from "./i18n";
import type { Bi } from "./content-types";
import type { Lang } from "./i18n";

/** Bloques en que la portada agrupa los temas, en este orden */
export const GROUPS = [
  { id: "vida", name: { es: "Vivienda y población", en: "Housing and population" } },
  { id: "economia", name: { es: "Economía y empleo", en: "Economy and jobs" } },
  { id: "estado", name: { es: "Servicios públicos y Estado", en: "Public services and the state" } },
  { id: "territorio", name: { es: "Territorio, energía y clima", en: "Land, energy and climate" } },
] as const;

/**
 * La portada abre con la última pieza publicada (artículo o nota). Para fijar otra, pon aquí su id y, si quieres, el
 * gráfico: { piece: "n11", fig: "n11-nueva-usada" }. Para volver a la regla automática, null.
 */
export const PINNED: { piece: string; fig?: string } | null = null;

export interface HomeCard {
  theme: string;
  /** Bloque de la portada (GROUPS) */
  group: (typeof GROUPS)[number]["id"];
  fig: string;
  /** Serie principal (valor de `series` o de `geo` en las filas) y, si hay, la de referencia */
  main: string;
  ref?: string;
  /** "last": último valor; "change": variación en % desde el valor del año `base` */
  stat: "last" | "change";
  base?: number;
  digits: number;
  pct?: boolean;
  label: Bi;
}

export const HOME_CARDS: HomeCard[] = [
  { theme: "igualdad", group: "economia", fig: "igt1-anual-hora", main: "anual", ref: "hora", stat: "last", digits: 1, pct: true,
    label: { es: "menos ganan las mujeres al año que los hombres en {year}; por hora, {ref}", en: "less a year earned by women than men in {year}; per hour, {ref}" } },
  { theme: "agricultura", group: "economia", fig: "agt1-valor-precio-volumen", main: "valor", ref: "precio", stat: "change", base: 2010, digits: 1,
    label: { es: "ha crecido el valor de lo que produce el campo desde 2010; los precios, {refChange}", en: "rise in the value of farm output since 2010; prices, {refChange}" } },
  { theme: "transporte", group: "territorio", fig: "trt1-tren-servicios", main: "alta", stat: "last", digits: 1,
    label: { es: "millones de viajeros de alta velocidad en {year}; {first} en {firstYear}", en: "million high-speed rail passengers in {year}; {first} in {firstYear}" } },
  { theme: "ciencia", group: "economia", fig: "cit1-gasto-real", main: "ESP", ref: "EU27", stat: "change", base: 2008, digits: 1,
    label: { es: "ha crecido el gasto en I+D desde 2008, sin inflación; el de la UE, {refChange}", en: "rise in R&D spending since 2008, net of inflation; the EU's, {refChange}" } },
  { theme: "industria", group: "economia", fig: "idt1-composicion", main: "maq", stat: "last", digits: 1, pct: true,
    label: { es: "de lo que exporta España es maquinaria y vehículos; {first} en {firstYear}", en: "of Spain's exports are machinery and vehicles; {first} in {firstYear}" } },
  { theme: "justicia", group: "estado", fig: "jut2-pendientes", main: "civil", stat: "last", digits: 1,
    label: { es: "millones de asuntos civiles pendientes en {year}; {first} en {firstYear}", en: "million civil cases pending in {year}; {first} in {firstYear}" } },
  { theme: "vivienda", group: "vida", fig: "vit1-precios-salarios", main: "vivienda", ref: "salarios", stat: "change", base: 2015, digits: 0,
    label: { es: "ha subido la vivienda desde 2015; los salarios, {refChange}", en: "rise in house prices since 2015; wages, {refChange}" } },
  { theme: "jovenes", group: "vida", fig: "jot1-con-padres", main: "espana", ref: "ue", stat: "last", digits: 1, pct: true,
    label: { es: "de los jóvenes de 25 a 34 años vive con sus padres; en la UE, {ref}", en: "of 25 to 34-year-olds live with their parents; in the EU, {ref}" } },
  { theme: "legislatura", group: "estado", fig: "let2-salarios-precios", main: "salarios", ref: "precios", stat: "change", base: 2023, digits: 1,
    label: { es: "ha subido el salario medio desde 2023; los precios, {refChange}", en: "rise in the average wage since 2023; prices, {refChange}" } },
  { theme: "demografia", group: "vida", fig: "det1-fecundidad", main: "fecundidad", stat: "last", digits: 2,
    label: { es: "hijos por mujer en {year}; {first} en {firstYear}", en: "children per woman in {year}; {first} in {firstYear}" } },
  { theme: "inmigracion", group: "vida", fig: "int1-poblacion", main: "nacidos", stat: "last", digits: 1, pct: true,
    label: { es: "de la población ha nacido en el extranjero; {first} en {firstYear}", en: "of the population was born abroad; {first} in {firstYear}" } },
  { theme: "energia", group: "territorio", fig: "ent1-generacion", main: "solar", ref: "carbon", stat: "last", digits: 1, pct: true,
    label: { es: "de la electricidad fue solar en {year}; el carbón, {ref}", en: "of electricity came from solar in {year}; coal, {ref}" } },
  { theme: "clima", group: "territorio", fig: "clt1-emisiones-1990", main: "ESP", ref: "EU27", stat: "change", base: 1990, digits: 1,
    label: { es: "emisiones en {year} frente a 1990; las de la UE, {refChange}", en: "emissions in {year} compared with 1990; the EU's, {refChange}" } },
  { theme: "turismo", group: "economia", fig: "tut2-gasto", main: "real", ref: "turistas", stat: "change", base: 2019, digits: 1,
    label: { es: "ha crecido el gasto de los turistas extranjeros desde 2019, sin inflación; su número, {refChange}", en: "rise in foreign tourists' spending since 2019, net of inflation; their number, {refChange}" } },
  { theme: "desigualdad", group: "vida", fig: "dst1-edades", main: "menores", ref: "mayores", stat: "last", digits: 1, pct: true,
    label: { es: "de los menores de 18 años vive en riesgo de pobreza; de los mayores de 65, {ref}", en: "of under-18s are at risk of poverty; of over-65s, {ref}" } },
  { theme: "educacion", group: "estado", fig: "edt1-abandono", main: "espana", ref: "ue", stat: "last", digits: 1, pct: true,
    label: { es: "de los jóvenes deja pronto los estudios; {first} en {firstYear}", en: "of young people leave education early; {first} in {firstYear}" } },
  { theme: "empleo", group: "economia", fig: "emt1-temporalidad-sectores", main: "privado", ref: "publico", stat: "last", digits: 1, pct: true,
    label: { es: "de temporales en el sector privado; en el público, {ref}", en: "temporary employees in the private sector; in the public sector, {ref}" } },
  { theme: "fiscalidad", group: "estado", fig: "fit1-presion", main: "espana", ref: "ue", stat: "last", digits: 1, pct: true,
    label: { es: "del PIB en impuestos y cotizaciones; en la UE, {ref}", en: "of GDP in taxes and contributions; in the EU, {ref}" } },
  { theme: "productividad", group: "economia", fig: "prt1-convergencia", main: "pib", stat: "last", digits: 1,
    label: { es: "PIB por habitante en {year}, con la media de la UE en 100", en: "GDP per person in {year}, with the EU average at 100" } },
  { theme: "sanidad", group: "estado", fig: "sat1-lista-espera", main: "tasa", stat: "last", digits: 1,
    label: { es: "de cada 1.000 habitantes esperan una operación; {first} en {firstYear}", en: "in every 1,000 people are waiting for surgery; {first} in {firstYear}" } },
  { theme: "territorio", group: "territorio", fig: "tet2-municipios-crecen", main: "crecen", stat: "last", digits: 1, pct: true,
    label: { es: "de los municipios ganó población en {year}; {first} en {firstYear}", en: "of municipalities gained population in {year}; {first} in {firstYear}" } },
  { theme: "autonomias", group: "estado", fig: "aut1-deuda", main: "deuda", stat: "last", digits: 1, pct: true,
    label: { es: "del PIB es la deuda de las comunidades autónomas", en: "of GDP is the debt of the regional governments" } },
];

/** Tarjetas de los temas publicados. Si a uno le falta la suya, el build falla: antes se quedaba fuera de la portada sin avisar. */
export function cardsFor(themeIds: string[]): HomeCard[] {
  const missing = themeIds.filter((id) => !HOME_CARDS.some((c) => c.theme === id));
  if (missing.length) throw new Error(`Portada: falta la tarjeta de ${missing.join(", ")}. Añádela a HOME_CARDS en web/src/lib/home.ts`);
  const lost = HOME_CARDS.filter((c) => !GROUPS.some((g) => g.id === c.group)).map((c) => c.theme);
  if (lost.length) throw new Error(`Portada: ${lost.join(", ")} no tiene un grupo válido (GROUPS en web/src/lib/home.ts)`);
  return themeIds.map((id) => HOME_CARDS.find((c) => c.theme === id)!);
}

export type Point = [number, number];
export interface CardData { value: string; label: string; main: Point[]; ref?: Point[] }

const LOCALE: Record<Lang, string> = { es: "es-ES", en: "en-GB" };

function seriesOf(id: string, key: string): Point[] {
  const rows = loadChart(id).rows.filter((r) => (r.series ?? r.geo) === key && typeof r.value === "number");
  if (!rows.length) throw new Error(`Portada: ${id} no tiene la serie «${key}»`);
  return rows.map((r) => [Number(r.time), r.value as number] as Point).sort((a, b) => a[0] - b[0]);
}

function fmt(v: number, lang: Lang, digits: number, opts: { pct?: boolean; sign?: boolean } = {}): string {
  const s = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: opts.sign ? "exceptZero" : "auto" })
    .format(v).replace("-", "−");
  return opts.pct ? (lang === "es" ? `${s} %` : `${s}%`) : s;
}

function change(s: Point[], base: number): number {
  const b = s.find(([t]) => Math.floor(t) === base);
  if (!b) throw new Error(`Portada: falta el año base ${base}`);
  return (s[s.length - 1][1] / b[1] - 1) * 100;
}

export function cardData(c: HomeCard, lang: Lang): CardData {
  const main = seriesOf(c.fig, c.main);
  const ref = c.ref ? seriesOf(c.fig, c.ref) : undefined;
  const last = main[main.length - 1];
  const value = c.stat === "change" ? fmt(change(main, c.base!), lang, c.digits, { pct: true, sign: true }) : fmt(last[1], lang, c.digits, { pct: c.pct });
  const label = c.label[lang]
    .replace("{first}", fmt(main[0][1], lang, c.digits, { pct: c.pct }))
    .replace("{firstYear}", String(Math.floor(main[0][0])))
    .replace("{year}", String(Math.floor(last[0])))
    .replace("{ref}", () => (ref ? fmt(ref[ref.length - 1][1], lang, c.digits, { pct: c.pct }) : ""))
    .replace("{refChange}", () => (ref ? fmt(change(ref, c.base!), lang, c.digits, { pct: true, sign: true }) : ""));
  // El minigráfico arranca en el año base cuando la cifra es una variación desde él
  const from = c.stat === "change" ? c.base! : -Infinity;
  return { value, label, main: main.filter(([t]) => t >= from), ref: ref?.filter(([t]) => t >= from) };
}

/** Trazo SVG de una o dos series en una caja w × h, con la misma escala para las dos. */
export function sparkPaths(series: Point[][], w: number, h: number, pad = 3): string[] {
  const all = series.flat();
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
  const y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
  const sx = (x: number) => pad + ((x - x0) / (x1 - x0 || 1)) * (w - 2 * pad);
  const sy = (y: number) => h - pad - ((y - y0) / (y1 - y0 || 1)) * (h - 2 * pad);
  return series.map((s) => s.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(""));
}

export interface Piece { id: string; kind: "articulo" | "nota" | "analisis"; date: string; title: Bi; dek?: Bi; path: Bi; fig?: string }

/** Artículos y notas juntos, de lo más nuevo a lo más antiguo. El gráfico de un artículo es el de su tarjeta; el de una nota, el primero. */
export function latestPieces(): Piece[] {
  return [
    ...published().filter((t) => !t.hub).map((t): Piece => ({ id: t.id, kind: "articulo", date: t.published!, title: t.title, dek: t.dek, path: themePath(t.slug), fig: HOME_CARDS.find((c) => c.theme === t.id)?.fig })),
    ...NOTES.map((n): Piece => ({ id: n.id, kind: n.kind ?? "nota", date: n.published, title: n.title, dek: n.dek, path: notePath(n.slug), fig: noteFigures(n)[0]?.fig })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

/** La pieza que abre la portada: la fijada en PINNED o la última con gráfico. */
export function leadPiece(): Piece & { fig: string } {
  const all = latestPieces();
  const lead = PINNED ? all.find((x) => x.id === PINNED!.piece) : all.find((x) => x.fig);
  const fig = PINNED?.fig ?? lead?.fig;
  if (!lead || !fig) throw new Error(`Portada: no encuentro la pieza fijada o su gráfico (PINNED en web/src/lib/home.ts)`);
  return { ...lead, fig };
}

/** «Vivienda: los precios suben…» → «Vivienda»; «Inmigración en datos» → «Inmigración» */
export const shortTitle = (title: string) => title.split(":")[0].replace(/ (en datos|in data)$/, "");
