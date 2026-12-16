// Resultados del 29N para la portada y la página de las elecciones. Se calculan en el build a partir de
// data/base/resultados-29n.json (voto y participación) y data/charts/n08-escanos.json (escaños de 2023 y 2026),
// nunca a mano, para que se actualicen solos con el escrutinio definitivo.
import { loadBase, loadChart } from "./data";
import type { Lang } from "./i18n";

export const MAJORITY = 176;
export const TOTAL_SEATS = 350;

/** Variable CSS del color de cada partido (la misma tabla que usan los gráficos) */
const PARTY_VAR: Record<string, string> = {
  PP: "--p-pp", PSOE: "--p-psoe", Vox: "--p-vox", Sumar: "--p-sumar", ERC: "--p-erc", Junts: "--p-junts",
  "EH Bildu": "--p-bildu", PNV: "--p-pnv", BNG: "--p-bng", CC: "--p-cc",
};

export interface PartyResult { key: string; name: string; seats: number; change: number; share: number; color: string }
export interface Results { parties: PartyResult[]; turnout: number; election: string; provisional: boolean }

interface Base { election: string; turnout: number; share: Record<string, number>; seats: Record<string, number>; notes: string[] }

export function results(lang: Lang): Results {
  const base = loadBase<Base>("resultados-29n");
  const chart = loadChart("n08-escanos") as unknown as { geos: Record<string, Record<Lang, string>>; seats: Record<string, Record<string, number>> };
  const now = chart.seats["2026"], before = chart.seats["2023"];
  const parties = Object.keys(now)
    .filter((k) => now[k] > 0)
    .map((k) => {
      if (base.seats[k] !== now[k]) throw new Error(`Resultados: los escaños de ${k} no cuadran entre resultados-29n y n08-escanos`);
      return { key: k, name: chart.geos[k]?.[lang] ?? k, seats: now[k], change: now[k] - (before[k] ?? 0), share: base.share[k] ?? 0, color: `var(${PARTY_VAR[k] ?? "--p-other"})` };
    })
    .sort((a, b) => b.seats - a.seats || b.share - a.share);
  const total = parties.reduce((s, p) => s + p.seats, 0);
  if (total !== TOTAL_SEATS) throw new Error(`Resultados: suman ${total} escaños, no ${TOTAL_SEATS}`);
  return { parties, turnout: base.turnout, election: base.election, provisional: base.notes.some((n) => /provisional/i.test(n)) };
}

const LOCALE: Record<Lang, string> = { es: "es-ES", en: "en-GB" };
export const pct = (v: number, lang: Lang) => {
  const s = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  return lang === "es" ? `${s}\u00a0%` : `${s}%`;  // sin salto de línea entre la cifra y el signo
};
export const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "=");
