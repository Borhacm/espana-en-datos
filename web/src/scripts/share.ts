// Enlaces que conservan lo que ve el lector: territorio destacado (?destacar=asturias / ?highlight=catalonia) y,
// para el gráfico del ancla (#id), el estado de sus controles (?estado=time:2020 / ?state=…). Mismo archivo en
// España en datos y Europa en datos.

const FOCUS_PARAMS = ["destacar", "highlight"];
const STATE_PARAMS = ["estado", "state"];

/** Nombre → fragmento de URL: «Castilla-La Mancha» → «castilla-la-mancha», «Países Bajos» → «paises-bajos». */
export function slug(name: string): string {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function param(names: string[]): string | null {
  const q = new URLSearchParams(location.search);
  for (const n of names) {
    const v = q.get(n);
    if (v !== null) return v;
  }
  return null;
}

/**
 * Territorio pedido en la URL, comprobado contra las opciones del selector (por nombre o por código).
 * `undefined`: la URL no pide ninguno válido. `null`: pide expresamente ninguno (?destacar=).
 */
export function focusFromUrl(select: HTMLSelectElement | null): string | null | undefined {
  const v = param(FOCUS_PARAMS);
  if (v === null || !select) return undefined;
  if (v === "") return null;
  const want = slug(v);
  for (const o of select.options) {
    if (o.value && (o.value.toLowerCase() === v.toLowerCase() || slug(o.text) === want)) return o.value;
  }
  return undefined;
}

/** Fragmento de URL del territorio con ese código, según el texto de la opción del selector. */
export function focusSlug(select: HTMLSelectElement | null, code: string | null): string | null {
  if (!select || !code) return null;
  const o = [...select.options].find((x) => x.value === code);
  return o ? slug(o.text) : null;
}

/** Estado de los controles pedido en la URL, solo para el gráfico del ancla y con valores que existen. */
export function chartStateFromUrl(id: string, allowed: Record<string, string[]>): Record<string, string> {
  if (decodeURIComponent(location.hash.slice(1)) !== id) return {};
  const v = param(STATE_PARAMS);
  const out: Record<string, string> = {};
  for (const pair of (v ?? "").split(",")) {
    const i = pair.indexOf(":");
    if (i < 1) continue;
    const dim = pair.slice(0, i);
    const opt = pair.slice(i + 1);
    if (allowed[dim]?.includes(opt)) out[dim] = opt;
  }
  return out;
}

/** La URL de la página con el territorio destacado (o sin él), sin tocar el resto. */
export function urlWithFocus(lang: "es" | "en", focus: string | null): string {
  const u = new URL(location.href);
  for (const n of FOCUS_PARAMS) u.searchParams.delete(n);
  if (focus) u.searchParams.set(lang === "es" ? "destacar" : "highlight", focus);
  return u.pathname + u.search + u.hash;
}

/** Enlace al gráfico: territorio destacado, controles distintos del valor por defecto y ancla. */
export function chartLink(id: string, lang: "es" | "en", focus: string | null, state: Record<string, string>, defaults: Record<string, string>): string {
  const u = new URL(location.origin + location.pathname);
  if (focus) u.searchParams.set(lang === "es" ? "destacar" : "highlight", focus);
  const changed = Object.entries(state).filter(([d, v]) => defaults[d] !== v).map(([d, v]) => `${d}:${v}`);
  if (changed.length) u.searchParams.set(lang === "es" ? "estado" : "state", changed.join(","));
  u.hash = id;
  // Los dos puntos y las comas se leen mejor sin codificar
  return u.toString().replace(/%3A/g, ":").replace(/%2C/g, ",");
}

/** Copia al portapapeles; si la API no está (o la rechaza), con un textarea temporal. */
export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}
