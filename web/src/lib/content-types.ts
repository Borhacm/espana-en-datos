// Tipos de los contenidos (temas y notas). Los archivos de content/ importan de aquí.

/** Texto en los dos idiomas de la web. Una pieza no se publica sin su versión inglesa. */
export type Bi = { es: string; en: string };
/** Fuente citada: el nombre puede quedarse en el idioma original (títulos de leyes o informes) o traducirse */
export type Source = { name: string | Bi; url: string };
export type LensId = "europa" | "dentro" | "tiempo";
export type Block =
  | { p: Bi }
  /**
   * Gráfico. `code` corto ("1") se prefija con el código de la pieza; uno completo ("N02-1") se muestra tal cual.
   * Con `story`, el gráfico se lee como una historia guiada: queda fijo mientras pasan los pasos, y cada paso le
   * pide un estado (series, tramo de años, anotaciones). Solo para gráficos de líneas.
   */
  | { fig: string; code: string; story?: StoryStep[]; guess?: Guess }
  /** Subtítulo de sección (los análisis generan el índice con ellos) */
  | { h: Bi; id: string }
  /** Lista de puntos */
  | { list: Bi[] }
  /** Pasos numerados, para procedimientos */
  | { steps: { title: Bi; text: Bi }[] }
  /** Cita breve atribuida, con su fuente */
  | { quote: Bi; who: Bi; url: string }
  /** Cronología */
  | { timeline: { date: Bi; text: Bi }[] }
  /** Enlace a otra pieza publicada («Ver también») */
  | { see: Bi; href: string };

/** Estado del gráfico en un paso de una historia guiada. Sin campos, el gráfico completo. */
export interface StoryView {
  /** Series que se ven (por defecto, todas) */
  series?: string[];
  /** Tramo del eje X (por defecto, el de los datos) */
  from?: number;
  to?: number;
  /** Las líneas se dibujan hasta este año: el resto aparece al pasar al paso siguiente */
  upto?: number;
  /** Puntos anotados sobre una serie */
  marks?: { series: string; time: number; label: Bi }[];
}

export interface StoryStep { text: Bi; view: StoryView }

/**
 * Predicción del lector antes del dato (gráficos de barras por comunidad): elige su comunidad, estima el valor y
 * después ve el gráfico con su estimación marcada. Sin JavaScript, el gráfico y la tabla se ven como siempre.
 */
export interface Guess {
  question: Bi;
  /** Máximo del control deslizante (mismas unidades que el gráfico) */
  max: number;
  /** Paso del control deslizante (por defecto, 1) */
  step?: number;
  /** Diferencia, en puntos, que cuenta como «casi exacto» (por defecto, 5) */
  tolerance?: number;
  /** Decimales del dato en la frase (por defecto, 0) */
  digits?: number;
  /** Frase del dato: {geo} (comunidad elegida), {value} (su dato) y, entre corchetes, la parte con {ref} (dato de
   * España), que se omite si el lector elige España. Ej.: «En {geo}, el {value} %[ (en España, el {ref} %)].» */
  answer: Bi;
}

export interface Lens {
  id: LensId;
  slug: Bi;
  name: Bi;
  short: Bi;
  about: Bi;
}

export interface ThemeLens {
  lede: Bi;
  body: Block[];
}

export interface Theme {
  id: string;
  /** Prefijo de los códigos de gráfico (IA-G1, CO-G1...): identificador único y citable */
  code: string;
  slug: Bi;
  title: Bi;
  status: "published" | "upcoming";
  /** Especial con página propia (no usa la plantilla de tema ni la ruta /[tema]/) */
  hub?: boolean;
  dek?: Bi;
  published?: string;
  /** Fecha de la última revisión de una pieza publicada (se muestra junto a la de publicación) */
  updated?: string;
  /** Desempate si dos temas se publican el mismo día (menor = antes) */
  order?: number;
  lenses?: Record<LensId, ThemeLens>;
  /** Notas de otros temas que adelantaron este (se listan en la página del tema) */
  notes?: string[];
  /** Fuentes de las afirmaciones del texto que no salen de los gráficos (leyes, informes...) */
  sources?: Source[];
}

export interface Note {
  /** Identificador del calendario editorial, en minúsculas: "n01" */
  id: string;
  /** "analisis": pieza larga con secciones e índice. Por defecto, nota breve */
  kind?: "nota" | "analisis";
  /** Código visible y citable: "N01". Los gráficos se numeran N01-1, N01-2... */
  code: string;
  slug: Bi;
  title: Bi;
  dek: Bi;
  published: string;
  /** Mirada desde la que se cuenta */
  lens: LensId;
  /** Tema al que pertenece (id de un tema publicado) */
  theme: string;
  body: Block[];
  /** Fuentes de las afirmaciones del texto que no salen de los gráficos (leyes, informes...) */
  sources?: Source[];
}

/** Atajo para párrafos: primero el español, después el inglés */
export const p = (es: string, en: string): Block => ({ p: { es, en } });

/** Nombre de una fuente en el idioma de la página */
export const sourceName = (s: Source, lang: "es" | "en") => (typeof s.name === "string" ? s.name : s.name[lang]);
