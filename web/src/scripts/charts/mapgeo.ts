// Geometría de la pestaña «Mapa» de los rankings (ver choropleth.ts): comunidades autónomas (IGN, vía es-atlas,
// el mismo archivo que el mapa electoral) o países de la UE (Eurostat GISCO, NUTS 0, copiado de Europa en datos).
import { geoArea, geoAzimuthalEqualArea } from "d3-geo";
import { geoConicConformalSpain } from "d3-composite-projections";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { MapGeo } from "./choropleth";
import type { Chart } from "./core";

export type MapKind = "ccaa" | "countries";

/** Qué mapa admite un ranking: comunidades o países de la UE, si hay al menos 15 en los datos. */
export function mapKind(chart: Pick<Chart, "geos" | "rows">): MapKind | null {
  const geos = [...new Set(chart.rows.map((r) => r.geo))];
  const count = (flag: "ccaa" | "eu") => geos.filter((g) => { const m = chart.geos[g] as Record<string, unknown> | undefined; return m?.[flag] && !m?.aggregate; }).length;
  if (count("ccaa") >= 15) return "ccaa";
  if (count("eu") >= 15) return "countries";
  return null;
}

/** es-atlas trae algunos polígonos con el giro cambiado: d3-geo los dibujaría como «todo menos la región». */
function rewind(f: GeoJSON.Feature) {
  const fix = (poly: GeoJSON.Position[][]) => { if (geoArea({ type: "Polygon", coordinates: poly }) > 2 * Math.PI) poly.forEach((ring) => ring.reverse()); };
  const g = f.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon;
  if (g.type === "Polygon") fix(g.coordinates);
  else if (g.type === "MultiPolygon") g.coordinates.forEach(fix);
}

const FRAME: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: [[-10.5, 35], [34.5, 34.5], [31, 70.5], [-9, 64]] };
const cache = new Map<MapKind, Promise<GeoJSON.Feature[]>>();

function load(kind: MapKind): Promise<GeoJSON.Feature[]> {
  if (!cache.has(kind)) {
    const url = kind === "ccaa" ? "/data/geo/es-provinces.json" : "/geo/eu-countries.json";
    cache.set(kind, fetch(url).then((r) => r.json()).then((topo: Topology) => {
      const obj = (kind === "ccaa" ? topo.objects.autonomous_regions : Object.values(topo.objects)[0]) as GeometryCollection;
      const feats = (feature(topo, obj) as unknown as GeoJSON.FeatureCollection).features;
      if (kind === "ccaa") feats.forEach(rewind);
      return feats;
    }));
  }
  return cache.get(kind)!;
}

export async function loadMapGeo(kind: MapKind): Promise<MapGeo> {
  const feats = await load(kind);
  if (kind === "ccaa") {
    return {
      // Gibraltar (20) queda como tierra sin datos
      shapes: feats.map((f) => ({ key: String(f.id) === "20" ? undefined : String(f.id), feature: f })),
      projection: (box) => geoConicConformalSpain().fitExtent(box, { type: "FeatureCollection", features: feats } as GeoJSON.FeatureCollection) as any,
      aspect: 0.72,
      ref: "ES",
      source: { es: "IGN, vía es-atlas", en: "IGN, via es-atlas" },
    };
  }
  return {
    shapes: feats.map((f) => ({ key: (f.properties as { ISO3_CODE?: string }).ISO3_CODE, feature: f })),
    projection: (box) => geoAzimuthalEqualArea().rotate([-10, -52]).fitExtent(box, FRAME).clipExtent(box),
    aspect: 0.82,
    ref: "EU27",
    source: { es: "Eurostat GISCO, NUTS 2024", en: "Eurostat GISCO, NUTS 2024" },
  };
}
