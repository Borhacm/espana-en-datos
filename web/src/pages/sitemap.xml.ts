// Mapa del sitio: una entrada por página e idioma, con su equivalente en el otro (hreflang).
import type { APIRoute } from "astro";
import { abs, sitePages } from "../lib/seo";
import { LANGS } from "../lib/i18n";

export const GET: APIRoute = () => {
  const urls = sitePages().flatMap(({ path, modified }) => LANGS.map((lang) =>
    `<url><loc>${abs(path[lang])}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ""}${LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(path[l])}"/>`).join("")}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
