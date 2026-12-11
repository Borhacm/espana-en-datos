// «Tu comunidad»: las cifras de cada comunidad autónoma en todos los temas, frente a España y con su posición entre
// las demás. Todo se calcula en el build a partir del JSON de los gráficos por comunidad (nunca a mano, para que se
// actualice con los datos). Cada ficha enlaza al gráfico de su tema con la comunidad destacada (?destacar=…).
import { loadChart } from "./data";
import { slug } from "@bocalma/ds/dataviz";
import { CCAA, CCAA_EN } from "./geo";
import type { Bi } from "./content-types";
import type { Lang } from "./i18n";

export interface RegionFig {
  theme: string;
  fig: string;
  digits: number;
  pct?: boolean;
  /** Qué mide la cifra, en pocas palabras */
  label: Bi;
  /** Nombre de la referencia cuando la fila ES no es España (p. ej. el conjunto de las comunidades) */
  refName?: Bi;
  /** La cifra es la media de los cuatro últimos trimestres */
  rolling?: boolean;
}

// Una o dos cifras por tema, en el orden en que aparecen en la página
export const REGION_FIGS: RegionFig[] = [
  { theme: "vivienda", fig: "vid1-comunidades", digits: 0, pct: true, label: { es: "ha subido la vivienda desde 2015", en: "rise in house prices since 2015" } },
  { theme: "legislatura", fig: "led1-paro-comunidades", digits: 1, pct: true, rolling: true, label: { es: "tasa de paro", en: "unemployment rate" } },
  { theme: "legislatura", fig: "led3-tasa-empleo", digits: 1, pct: true, rolling: true, label: { es: "de las personas de 25 a 54 años trabaja", en: "of people aged 25 to 54 are in work" } },
  { theme: "empleo", fig: "emd1-temporalidad-comunidades", digits: 1, pct: true, rolling: true, label: { es: "de temporales en el sector privado", en: "temporary employees in the private sector" } },
  { theme: "jovenes", fig: "jod1-comunidades-ninis", digits: 1, pct: true, label: { es: "de los jóvenes de 15 a 29 años ni estudia ni trabaja", en: "of 15 to 29-year-olds are not in work, education or training" } },
  { theme: "educacion", fig: "edd1-comunidades-abandono", digits: 1, pct: true, label: { es: "de los jóvenes de 18 a 24 años deja pronto los estudios", en: "of 18 to 24-year-olds leave education early" } },
  { theme: "educacion", fig: "edd2-comunidades-superiores", digits: 1, pct: true, label: { es: "de las personas de 25 a 34 años tiene estudios superiores", en: "of 25 to 34-year-olds have tertiary education" } },
  { theme: "productividad", fig: "prd1-comunidades-pib", digits: 0, label: { es: "euros de PIB por habitante", en: "euros of GDP per person" } },
  { theme: "fiscalidad", fig: "fid1-comunidades-saldo", digits: 0, label: { es: "euros por habitante: lo que pagan los hogares en impuestos directos y cotizaciones menos lo que reciben en prestaciones", en: "euros per person: what households pay in direct taxes and contributions minus what they receive in benefits" } },
  { theme: "demografia", fig: "ded1-dependencia-comunidades", digits: 1, label: { es: "mayores de 64 años por cada 100 personas de 16 a 64", en: "people over 64 for every 100 people aged 16 to 64" } },
  { theme: "inmigracion", fig: "ind1-comunidades-nacidos-fuera", digits: 1, pct: true, label: { es: "de la población ha nacido en el extranjero", en: "of the population was born abroad" } },
  { theme: "sanidad", fig: "sad1-espera-comunidades", digits: 0, label: { es: "días de espera media para una operación", en: "days' average wait for surgery" } },
  { theme: "sanidad", fig: "sad2-gasto-comunidades", digits: 0, refName: { es: "Conjunto de las comunidades", en: "All regions" }, label: { es: "euros de gasto sanitario público por habitante", en: "euros of public health spending per person" } },
  { theme: "energia", fig: "end2-comunidades-gasto", digits: 0, label: { es: "euros al año gasta cada hogar en la energía de la vivienda", en: "euros a year spent by each household on home energy" } },
  { theme: "energia", fig: "end1-comunidades-frio", digits: 1, pct: true, label: { es: "de los hogares no puede mantener la casa a una temperatura adecuada", en: "of households cannot keep their home adequately warm" } },
  { theme: "turismo", fig: "tud1-comunidades-habitante", digits: 1, label: { es: "noches de turistas en alojamientos por habitante", en: "tourist nights in accommodation per resident" } },
  { theme: "desigualdad", fig: "dsd1-comunidades-pobreza", digits: 1, pct: true, label: { es: "de la población vive en riesgo de pobreza (umbral de España)", en: "of the population is at risk of poverty (Spanish threshold)" } },
  { theme: "clima", fig: "cld1-comunidades-habitante", digits: 1, label: { es: "toneladas de gases de efecto invernadero por habitante", en: "tonnes of greenhouse gases per person" } },
  { theme: "autonomias", fig: "aud1-deuda-comunidades", digits: 1, pct: true, refName: { es: "Todas las comunidades", en: "All regions" }, label: { es: "de su PIB es la deuda de la comunidad", en: "of its GDP is the regional government's debt" } },
];

const LOCALE: Record<Lang, string> = { es: "es-ES", en: "en-GB" };
const CODES = Array.from({ length: 19 }, (_, i) => String(i + 1).padStart(2, "0"));

export function fmt(v: number, lang: Lang, digits: number, pct = false): string {
  const s = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v).replace("-", "−");
  return pct ? (lang === "es" ? `${s} %` : `${s}%`) : s;
}

export interface Region { code: string; name: Bi; slug: Bi }

/** Las 19 comunidades y ciudades autónomas, con los nombres del selector «Destacar» (lib/geo.ts) */
export function regions(): Region[] {
  return CODES.map((code) => {
    const name = { es: CCAA[code], en: CCAA_EN[code] };
    return { code, name, slug: { es: slug(name.es), en: slug(name.en) } };
  });
}

/** Periodo de la cifra: «2025», «2023-2025», «2.º trimestre de 2026» o, si es una media anual, «12 meses hasta …» */
function period(time: string, lang: Lang, rolling?: boolean): string {
  const q = time.match(/^(\d{4})[QT](\d)$/);
  if (!q) return time;
  const [, y, n] = q;
  const quarter = lang === "es" ? `${n}.º trimestre de ${y}` : `Q${n} ${y}`;
  return rolling ? (lang === "es" ? `media de los 12 meses hasta el ${quarter}` : `average of the 12 months to ${quarter}`) : quarter;
}

export interface RegionCard {
  fig: RegionFig;
  value: string;
  ref: string;
  refName: string;
  period: string;
  /** Posición (1 = la cifra más alta) y número de comunidades con dato */
  rank: number;
  of: number;
  /** Posición de cada comunidad y de la referencia en una escala 0-1, para la franja de puntos */
  dots: { code: string; x: number }[];
  refX: number;
}

/** Fichas de una comunidad. Se omiten los gráficos sin dato de esa comunidad (p. ej. Ceuta y Melilla en la deuda). */
export function regionCards(code: string, lang: Lang): RegionCard[] {
  const out: RegionCard[] = [];
  for (const f of REGION_FIGS) {
    const chart = loadChart(f.fig);
    const rows = chart.rows.filter((r) => typeof r.value === "number");
    const regs = rows.filter((r) => CODES.includes(String(r.geo)));
    const mine = regs.find((r) => r.geo === code);
    const es = rows.find((r) => r.geo === "ES");
    if (!mine) continue;
    if (!es) throw new Error(`Comunidades: ${f.fig} no tiene la fila ES`);
    if (new Set(regs.map((r) => r.geo)).size !== regs.length) throw new Error(`Comunidades: ${f.fig} tiene más de una fila por comunidad`);
    const vals = regs.map((r) => r.value as number);
    const lo = Math.min(...vals, es.value as number), hi = Math.max(...vals, es.value as number);
    const x = (v: number) => (hi === lo ? 0.5 : (v - lo) / (hi - lo));
    const sorted = [...vals].sort((a, b) => b - a);
    out.push({
      fig: f,
      value: fmt(mine.value as number, lang, f.digits, f.pct),
      ref: fmt(es.value as number, lang, f.digits, f.pct),
      refName: f.refName?.[lang] ?? (lang === "es" ? "España" : "Spain"),
      period: period(String(mine.time), lang, f.rolling),
      rank: sorted.indexOf(mine.value as number) + 1,
      of: regs.length,
      dots: regs.map((r) => ({ code: String(r.geo), x: x(r.value as number) })),
      refX: x(es.value as number),
    });
  }
  return out;
}

/** «3.ª cifra más alta de 19» o, en la mitad baja, «2.ª más baja de 19» */
export function rankText(rank: number, of: number, lang: Lang): string {
  const low = rank > Math.ceil(of / 2);
  const n = low ? of - rank + 1 : rank;
  if (lang === "es") return n === 1 ? `la cifra más ${low ? "baja" : "alta"} de ${of}` : `${n}.ª cifra más ${low ? "baja" : "alta"} de ${of}`;
  const ord = n === 1 ? "" : `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]} `;
  return `${ord}${low ? "lowest" : "highest"} figure of ${of}`;
}
