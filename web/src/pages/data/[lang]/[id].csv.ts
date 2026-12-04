// Descarga de cada gráfico en CSV, generada en el build a partir de su JSON (ver lib/export.ts).
import type { APIRoute, GetStaticPaths } from "astro";
import { loadChart } from "../../../lib/data";
import { chartIds, toCsv } from "../../../lib/export";
import type { Lang } from "../../../lib/i18n";

export const getStaticPaths: GetStaticPaths = () =>
  chartIds().flatMap((id) => (["es", "en"] as const).map((lang) => ({ params: { lang, id } })));

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Lang;
  return new Response(toCsv(loadChart(params.id!), lang), { headers: { "Content-Type": "text/csv; charset=utf-8" } });
};
