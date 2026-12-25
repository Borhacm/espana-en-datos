// Índice del buscador (ver lib/search-index.ts). Solo lo descarga la página de búsqueda.
import type { APIRoute, GetStaticPaths } from "astro";
import { searchIndex } from "../../lib/search-index";
import { LANGS, type Lang } from "../../lib/i18n";

export const getStaticPaths: GetStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(searchIndex(params.lang as Lang)), { headers: { "Content-Type": "application/json; charset=utf-8" } });
