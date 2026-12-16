// Imágenes para compartir: /og/<idioma>/<clave>.png, una por página (ver lib/og-specs.ts)
import type { APIRoute } from "astro";
import { renderOg } from "../../../lib/og";
import { ogPages, type OgPage } from "../../../lib/og-specs";

export function getStaticPaths() {
  return ogPages().map((p) => ({ params: { lang: p.lang, key: p.key }, props: { page: p } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: OgPage };
  return new Response(new Uint8Array(await renderOg(page.spec, page.lang)), { headers: { "Content-Type": "image/png" } });
};
