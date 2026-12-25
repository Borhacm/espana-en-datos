// Motor del buscador, sin dependencias: lo usa la página (scripts/search.ts) sobre el índice que genera el build
// (lib/search-index.ts). Compara palabras sin tildes ni mayúsculas, acepta plurales, sinónimos y erratas de una letra.
export type Kind = "articulo" | "nota" | "analisis" | "grafico" | "pagina";

export interface Entry {
  k: Kind;
  /** Título y descripción, tal como se leen */
  t: string;
  d: string;
  u: string;
  /** Contexto que se muestra debajo: tipo y fecha, o la pieza del gráfico */
  m: string;
  /** Palabras del texto completo, ya normalizadas y sin repetir */
  x?: string;
}

const STOP = new Set((
  "a al ante con contra cual cuanto cuantos cuanta cuantas como de del desde donde el en entre es esta este ha han hay la las lo los mas me mi muy no o para pero por que se segun ser si sin sobre son su sus un una uno y ya " +
  "an and are as at be between by does for from has have how in is it its many more much not of on or that the their there this to was were what when where which who why with"
).split(" "));

// Palabras que un lector usa como equivalentes. Se escriben sin tildes y en singular. Con «<», solo cuentan al
// escribirlas: «casa» busca también vivienda, pero «vivienda» no trae el teletrabajo «desde casa».
const SYNONYMS = [
  "paro desempleo parado desempleado", "salario sueldo nomina", "vivienda <casa <piso <hogar", "luz electricidad <electrico",
  "inmigracion migracion inmigrante <extranjero migrante", "medico sanidad salud hospital", "colegio escuela educacion", "impuesto fiscal irpf tributo",
  "coche automovil vehiculo", "pension jubilacion jubilado", "natalidad nacimiento fecundidad hijo", "<ordenador digital", "ejercito militar defensa",
  "eeuu <usa", "crimen delito criminalidad", "renta <ingreso", "tren ferrocarril",
  "unemployment jobless unemployed", "wage salary <pay", "housing house <home", "electricity <power", "immigration migration migrant immigrant",
  "health hospital doctor", "school education", "tax fiscal", "car vehicle", "pension retirement", "birth fertility", "crime offence", "army military defence defense",
].map((g) => g.split(" ").map((w) => ({ w: w.replace("<", ""), typedOnly: w.startsWith("<") })));

/** Sin tildes, en minúsculas y con las siglas que llevan signos escritas como una palabra. */
export const fold = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/\bee\.?\s*uu\b\.?/g, "eeuu").replace(/\bi\s?\+\s?d\b/g, "imasd").replace(/\br\s?&\s?d\b/g, "imasd").replace(/\bu\.\s?s\./g, "us");

export const words = (s: string) => fold(s).match(/[a-z0-9]+/g) ?? [];

/** Raíz para comparar por el principio de la palabra: quita el plural. */
const stem = (w: string) => (w.length < 4 || /^\d+$/.test(w) ? w : w.length > 4 && w.endsWith("es") ? w.slice(0, -2) : w.endsWith("s") ? w.slice(0, -1) : w);

export function terms(q: string): string[] {
  const all = [...new Set(words(q))];
  const useful = all.filter((w) => !STOP.has(w));
  return useful.length ? useful : all;
}

/** 2 si es la misma palabra (o su plural), 1 si solo empieza igual, 0 si no coincide. */
function hit(list: string[], st: string): number {
  let best = 0;
  for (const w of list) {
    if (w === st || stem(w) === st) return 2;
    // Con una o dos letras («IA», «UE») solo vale la palabra exacta
    if (st.length > 2 && w.startsWith(st)) best = 1;
  }
  return best;
}

interface Doc { e: Entry; t: string[]; d: string[]; x: string[] }
interface Term { st: string; alt: string[] }

export interface Result {
  items: Entry[];
  /** Raíces que se resaltan */
  marks: string[];
  /** Búsqueda corregida, si la original no daba nada por una errata */
  fixed?: string;
  /** Ninguna entrada tiene todas las palabras: estas tienen casi todas */
  partial?: boolean;
}

const BONUS: Record<Kind, number> = { articulo: 4, analisis: 2, nota: 2, pagina: 3, grafico: 0 };

const toTerm = (w: string): Term => {
  const st = stem(w);
  return { st, alt: SYNONYMS.filter((g) => g.some((x) => x.w === w || stem(x.w) === st)).flat().filter((x) => !x.typedOnly).map((x) => stem(x.w)).filter((x) => x !== st) };
};

function scoreTerm(doc: Doc, term: Term): number {
  const one = (st: string) => Math.max([0, 8, 12][hit(doc.t, st)], [0, 3, 5][hit(doc.d, st)], [0, 1, 2][hit(doc.x, st)]);
  return Math.max(one(term.st), ...term.alt.map((a) => one(a) * 0.5));
}

/** Distancia de edición con intercambio de letras vecinas, cortada en `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

export function createSearch(entries: Entry[]) {
  const docs: Doc[] = entries.map((e) => ({ e, t: words(e.t), d: words(`${e.d} ${e.m}`), x: e.x ? e.x.split(" ") : [] }));
  // Cuántas entradas usan cada palabra: para corregir erratas se prefiere la más común
  const vocab = new Map<string, number>();
  for (const d of docs) for (const w of new Set([...d.t, ...d.d, ...d.x])) vocab.set(w, (vocab.get(w) ?? 0) + 1);
  const vocabList = [...vocab.keys()];

  const run = (list: Term[], need: number) => {
    const phrase = list.map((t) => t.st);
    return docs.flatMap((doc) => {
      const scores = list.map((t) => scoreTerm(doc, t));
      const n = scores.filter(Boolean).length;
      if (n < need) return [];
      // Las palabras seguidas y en orden en el título pesan más que sueltas
      const inOrder = phrase.length > 1 && doc.t.some((_, i) => phrase.every((st, j) => doc.t[i + j]?.startsWith(st)));
      // «Vivienda: ...» habla de vivienda más que un título que la cita al final
      const leads = list.some((t) => doc.t[0]?.startsWith(t.st));
      return [{ e: doc.e, s: scores.reduce((a, b) => a + b, 0) + BONUS[doc.e.k] + (inOrder ? 6 : 0) + (leads ? 6 : 0) + n * 10 }];
    }).sort((a, b) => b.s - a.s).map((r) => r.e);
  };

  const fix = (w: string): string => {
    const st = stem(w);
    if (w.length < 4 || /\d/.test(w) || vocabList.some((v) => v.startsWith(st))) return w;
    const max = w.length < 8 ? 1 : 2;
    let best = w, bestD = max + 1;
    for (const v of vocabList) {
      const d = distance(w, v, max);
      if (d < bestD || (d === bestD && d <= max && vocab.get(v)! > (vocab.get(best) ?? 0))) { best = v; bestD = d; }
    }
    return best;
  };

  return function search(q: string): Result {
    const typed = terms(q);
    if (!typed.length) return { items: [], marks: [] };
    const out = (list: Term[], items: Entry[], extra: Partial<Result> = {}): Result => ({ items, marks: list.flatMap((t) => [t.st, ...t.alt]), ...extra });
    let list = typed.map(toTerm);
    let items = run(list, list.length);
    if (items.length) return out(list, items);
    const fixedWords = typed.map(fix);
    const fixed = fixedWords.some((w, i) => w !== typed[i]) ? fixedWords.join(" ") : undefined;
    if (fixed) {
      list = fixedWords.map(toTerm);
      items = run(list, list.length);
      if (items.length) return out(list, items, { fixed });
    }
    if (list.length > 1) {
      items = run(list, list.length - 1);
      if (items.length) return out(list, items, { fixed, partial: true });
    }
    return { items: [], marks: [] };
  };
}

/** Trozos del texto, marcando las palabras que coinciden con la búsqueda. */
export function highlight(text: string, marks: string[]): { text: string; on: boolean }[] {
  return text.split(/([\p{L}\p{N}]+)/u).filter(Boolean).map((part) => {
    const w = fold(part);
    return { text: part, on: marks.some((m) => (m.length > 2 ? w.startsWith(m) : w === m)) };
  });
}
