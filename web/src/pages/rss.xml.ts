import type { APIRoute } from "astro";
import { feed } from "../lib/seo";

export const GET: APIRoute = () => new Response(feed("es"), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
