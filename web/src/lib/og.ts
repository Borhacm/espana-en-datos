// Imágenes para compartir (og:image, 1200 × 630) generadas en el build con satori (maquetación a SVG) y resvg (SVG a PNG).
// Con la tipografía y los colores del sitio. Las fuentes salen de @fontsource (woff: satori no lee woff2).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

export interface OgStat { value: string; label: string }
export interface OgSpec {
  kicker: string;
  title: string;
  /** Cifra destacada con su texto y, si hay, el minigráfico (trazos SVG en una caja de 440 × 210) */
  value?: string;
  label?: string;
  spark?: { main: string; ref?: string };
  /** Varias cifras en fila (p. ej. la página de una comunidad) */
  stats?: OgStat[];
  /** Barra de escaños: partes proporcionales con su color y la marca de la mayoría (0-1) */
  bar?: { parts: { w: number; color: string }[]; mark: number; caption: string };
  dek?: string;
}

const W = 1200, H = 630;
// Caja de contenido: ancho fijo (satori no reparte bien el ancho a los textos con lineClamp) y pie siempre abajo
const PAD = 64, CW = W - 2 * PAD, FOOT = 92;
const C = { paper: "#f5f6f8", ink: "#151826", ink2: "#3c4152", ink3: "#646a7c", brand: "#6b5be2", brandInk: "#4b3cc0", rule: "#d9dce4" };
const SITE: Record<string, { name: string; host: string }> = {
  es: { name: "España en datos", host: "espanaendatos.bocal.online" },
  en: { name: "Spain in data", host: "espanaendatos.bocal.online/en" },
};

const font = (pkg: string, file: string) => readFileSync(resolve(process.cwd(), "node_modules/@fontsource", pkg, "files", file));
let FONTS: Parameters<typeof satori>[1]["fonts"] | undefined;
function fonts() {
  FONTS ??= [
    { name: "Display", data: font("bricolage-grotesque", "bricolage-grotesque-latin-700-normal.woff"), weight: 700, style: "normal" },
    { name: "Text", data: font("inter", "inter-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Text", data: font("inter", "inter-latin-600-normal.woff"), weight: 600, style: "normal" },
  ];
  return FONTS;
}

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node =>
  ({ type, props: { style: { display: "flex", ...style }, children, ...extra } });

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

function body(s: OgSpec): Node[] {
  const out: Node[] = [];
  if (s.value) {
    const text = h("div", { flexDirection: "column", width: s.spark ? CW - 440 - 32 : CW, marginRight: s.spark ? 32 : 0 }, [
      h("div", { fontFamily: "Display", fontSize: 128, lineHeight: 1, letterSpacing: -4, color: C.ink }, s.value),
      s.label ? h("div", { marginTop: 14, fontSize: 30, lineHeight: 1.3, color: C.ink2, lineClamp: 2, display: "block" }, s.label) : null,
    ].filter(Boolean));
    out.push(h("div", { width: CW, alignItems: "flex-end", marginTop: "auto" }, [
      text,
      s.spark ? h("img", { width: 440, height: 210 }, undefined, {
        src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="210" viewBox="0 0 440 210">${s.spark.ref ? `<path d="${s.spark.ref}" fill="none" stroke="${C.ink3}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ""}<path d="${s.spark.main}" fill="none" stroke="${C.brand}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>`),
        width: 440, height: 210,
      }) : null,
    ].filter(Boolean)));
  } else if (s.stats?.length) {
    const n = Math.min(3, s.stats.length), sw = (CW - 28 * (n - 1)) / n;
    out.push(h("div", { width: CW, marginTop: "auto", gap: 28 }, s.stats.slice(0, 3).map((st) =>
      h("div", { flexDirection: "column", width: sw, borderTop: `4px solid ${C.ink}`, paddingTop: 16 }, [
        h("div", { fontFamily: "Display", fontSize: 72, lineHeight: 1, letterSpacing: -2, color: C.ink }, st.value),
        h("div", { width: sw, marginTop: 10, fontSize: 24, lineHeight: 1.3, color: C.ink2, lineClamp: 3, display: "block" }, st.label),
      ]))));
  } else if (s.bar) {
    out.push(h("div", { width: CW, flexDirection: "column", marginTop: "auto" }, [
      h("div", { position: "relative", width: CW, height: 84, paddingTop: 20 }, [
        h("div", { height: 64, width: CW, gap: 3 }, s.bar.parts.map((p) => h("div", { flexGrow: p.w, flexBasis: 0, background: p.color }))),
        h("div", { position: "absolute", top: 0, bottom: -8, left: `${(s.bar.mark * 100).toFixed(2)}%`, width: 4, background: C.ink }),
      ]),
      h("div", { marginTop: 22, fontSize: 28, fontWeight: 600, color: C.ink2 }, s.bar.caption),
    ]));
  } else if (s.dek) {
    out.push(h("div", { width: CW, marginTop: 28, fontSize: 32, lineHeight: 1.35, color: C.ink2, lineClamp: 3, display: "block" }, s.dek));
  }
  return out;
}

export async function renderOg(s: OgSpec, lang: "es" | "en"): Promise<Buffer> {
  const site = SITE[lang];
  const long = s.title.length > 70;
  const tree = h("div", { width: W, height: H, position: "relative", flexDirection: "column", background: C.paper, fontFamily: "Text", color: C.ink }, [
    h("div", { position: "absolute", top: 0, left: 0, width: W, height: 14, background: C.brand }),
    h("div", { position: "absolute", top: 58, left: PAD, width: CW, height: H - 58 - FOOT - 28, flexDirection: "column" }, [
      h("div", { width: CW, fontSize: 24, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: C.brandInk }, s.kicker),
      h("div", { width: CW, marginTop: 14, fontFamily: "Display", fontSize: long ? 54 : 66, lineHeight: 1.06, letterSpacing: -1.5, color: C.ink, lineClamp: s.value || s.stats || s.bar ? 2 : 3, display: "block" }, s.title),
      ...body(s),
    ]),
    h("div", { position: "absolute", left: PAD, bottom: 0, width: CW, height: FOOT, borderTop: `2px solid ${C.rule}`, justifyContent: "space-between", alignItems: "center", fontSize: 24 }, [
      h("div", { alignItems: "center", gap: 14, fontFamily: "Display", fontSize: 30 }, [
        h("div", { flexWrap: "wrap", width: 34, gap: 4 }, Array.from({ length: 9 }, () => h("div", { width: 8, height: 8, borderRadius: 4, background: C.brand }))),
        site.name,
      ]),
      h("div", { color: C.ink3 }, site.host),
    ]),
  ]);
  const svg = await satori(tree as never, { width: W, height: H, fonts: fonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
}
