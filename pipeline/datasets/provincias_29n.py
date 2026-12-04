"""Resultados provisionales del 29 de noviembre de 2026 por provincia: escaños y porcentaje de voto de cada candidatura con
diputados en el conjunto de España.

Fuente: tabla «Por circunscripciones» del artículo «Elecciones generales de España de 2026» de Wikipedia en español
(CC BY-SA 4.0), que recoge el escrutinio provisional del Ministerio del Interior. La web de resultados de Interior no
responde a scripts y Infoelectoral todavía no ha publicado el fichero de 2026.

La tabla solo da el porcentaje de voto de las candidaturas que obtuvieron escaño en algún lugar de España y no da votos:
por eso no se pueden sumar porcentajes provinciales para obtener los nacionales. Se comprueba que los escaños de cada
provincia suman los que elige y que los de cada partido suman los nacionales de data/base/resultados-29n.json.
"""

import json
import re
import unicodedata

from lib.output import BASE_DIR
from lib.sources import wikipedia

PAGE = "Elecciones generales de España de 2026"
SOURCE = {
    "name": "Ministerio del Interior, resultados provisionales del 29N, por circunscripción (vía Wikipedia)",
    "url": "https://es.wikipedia.org/wiki/Elecciones_generales_de_Espa%C3%B1a_de_2026#Por_circunscripciones",
    "license": "CC BY-SA 4.0",
}

# Columnas de la tabla, en orden, y la serie a la que se suman (como en resultados-29n: UPN-PP cuenta como PP)
COLUMNS = ["PP", "PSOE", "Vox", "ERC", "FA", "EH Bildu", "Junts", "AA", "FV", "BNG", "PNV", "CC", "UPN"]
SERIES = {"UPN": "PP"}

# Nombres de Wikipedia que no coinciden con los de lib/geo
ALIASES = {"La Coruña": "A Coruña", "Gerona": "Girona", "Lérida": "Lleida", "Orense": "Ourense",
           "Islas Baleares": "Baleares", "Vizcaya": "Bizkaia", "Guipúzcoa": "Gipuzkoa"}


def _num(s: str) -> float:
    return float(s.replace(".", "").replace(",", "."))


def _section(text: str) -> str:
    start = text.index("=== Por circunscripciones ===")
    return text[start:text.index("\n== ", start)]


def parse(text: str) -> list[dict]:
    sec = _section(text)
    # La primera tabla de la sección es la de diputados por candidatura y circunscripción
    table = sec[sec.index("{|"):sec.index("\n|}", sec.index("{|"))]
    rows = table.split("\n|-")
    out = []
    for r in rows:
        m = re.search(r"\[\[Circunscripción electoral de ([^|\]]+)\|([^\]]+)\]\]", r)
        if not m:
            continue
        name = m.group(2).strip()
        cells = [c for c in r.split("\n") if c.startswith("|")]
        # cells[0] circunscripción, cells[1] comunidad, luego una por columna y el total
        party_cells = cells[2:2 + len(COLUMNS)]
        total = int(re.sub(r"\D", "", cells[2 + len(COLUMNS)]))
        seats, share = {}, {}
        for col, c in zip(COLUMNS, party_cells):
            m2 = re.search(r"Renglóndoble\|(?:''')?(\d+)(?:''')?.*?\|([\d.,]+)\s*%\}\}", c)
            if not m2:
                assert "bcbcbc" in c or c.strip() == "|" or c.rstrip().endswith("|—}}"), f"{name} {col}: celda no reconocida {c!r}"
                continue
            k = SERIES.get(col, col)
            seats[k] = seats.get(k, 0) + int(m2.group(1))
            share[k] = round(share.get(k, 0) + _num(m2.group(2)), 2)
        assert sum(seats.values()) == total, f"{name}: los escaños no suman {total}"
        out.append({"name": name, "seats": total, "won": {k: v for k, v in seats.items() if v}, "share": share})
    return out


def build() -> dict:
    provs = parse(wikipedia(PAGE))
    base23 = json.loads((BASE_DIR / "congreso-202307.json").read_text())
    by_name = {geo_norm(p["name"]): p["geo"] for p in base23["provinces"] if p["geo"] != "ES"}
    for p in provs:
        # «Palmas, Las» -> «Las Palmas»
        n = " ".join(reversed(p["name"].split(", "))) if ", " in p["name"] else p["name"]
        n = ALIASES.get(n, n)
        p["geo"] = by_name[geo_norm(n)]
    assert len({p["geo"] for p in provs}) == 52 and sum(p["seats"] for p in provs) == 350
    nat = json.loads((BASE_DIR / "resultados-29n.json").read_text())
    for k in ("PP", "PSOE", "Vox", "ERC", "EH Bildu", "Junts", "AA", "BNG", "PNV", "CC"):
        got = sum(p["won"].get(k, 0) for p in provs)
        assert got == nat["seats"][k], f"{k}: {got} escaños en las provincias, {nat['seats'][k]} en el total"
    # Sumar en resultados-29n = FA + Compromís–Front Valencià (+ UPC, sin escaño)
    assert sum(p["won"].get("FA", 0) + p["won"].get("FV", 0) for p in provs) == nat["seats"]["Sumar"]
    return {
        "id": "provincias-29n",
        "title": "Elecciones al Congreso del 29 de noviembre de 2026: resultados provisionales por provincia",
        "source": SOURCE,
        "election": "2026-11-29",
        "notes": [
            "Porcentaje sobre voto válido de la provincia, solo de las candidaturas con escaño en algún lugar de España.",
            "Resultados provisionales: sin el voto de los residentes en el extranjero (CERA).",
            "PP incluye la coalición UPN-PP en Navarra. FV es Compromís–Front Valencià.",
        ],
        "provinces": sorted(provs, key=lambda p: p["geo"]),
    }


def geo_norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z]", "", s)
