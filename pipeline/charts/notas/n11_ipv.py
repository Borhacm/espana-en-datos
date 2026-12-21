"""N11. El precio de la vivienda en el tercer trimestre de 2026, por comunidad.

Datos: INE, Índice de Precios de Vivienda (IPV), tabla 79563: variación anual publicada por el INE (tercer trimestre de
2026 frente al tercer trimestre de 2025) del índice general, de la vivienda nueva y de la de segunda mano, por comunidad.

El tema Vivienda usa medias anuales desde 2015 (vid1-comunidades): esta nota solo mira el último trimestre publicado.
Se usa la variación anual que publica el INE, no una calculada a partir del índice, para que las cifras coincidan con
las de su nota de prensa.
"""

from collections import defaultdict

from lib import geo, sources
from lib.output import chart

from ..common import bi, dec, ine_ccaa

TABLE = 79563
PERIOD, PREV = "2026Q3", "2025Q3"
SOURCE = {
    "name": "INE, Índice de Precios de Vivienda",
    "dataset": f"Tabla {TABLE}: índices por comunidad autónoma, general, vivienda nueva y de segunda mano",
    "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={TABLE}",
    "license": "Reutilización libre citando la fuente",
}
TYPES = {"General": "general", "Vivienda nueva": "nueva", "Vivienda segunda mano": "usada"}
SMALL = ("18", "19")  # Ceuta y Melilla: pocas compraventas, índice muy volátil

SHORT = {"07": "C. y León", "08": "C.-La Mancha", "10": "C. Valenciana"}
SHORT_EN = {"04": "Balearic Is.", "05": "Canary Is.", "07": "Castile-León", "08": "C.-La Mancha", "10": "Valencian C."}


def _geos(codes) -> dict:
    return {c: {"es": "España" if c == "ES" else SHORT.get(c, geo.CCAA[c]),
                "en": "Spain" if c == "ES" else SHORT_EN.get(c, geo.CCAA_EN[c]), "ccaa": c != "ES", "aggregate": c == "ES"}
            for c in sorted(set(codes))}


def _data() -> dict[str, dict[str, dict[str, float]]]:
    """{tipo: {geo: {periodo: variación anual}}}"""
    out = defaultdict(lambda: defaultdict(dict))
    for r in sources.ine_table(TABLE, last=12):
        place, kind, measure = (s.strip() for s in r["series"].rsplit(". ", 2))
        if measure != "Variación anual" or kind not in TYPES:
            continue
        code = ine_ccaa(place)
        assert code, place
        out[TYPES[kind]][code][r["period"]] = r["value"]
    assert len(out["general"]) == 20 and all(PERIOD in v for v in out["general"].values()), "IPV: falta el trimestre"
    return out


# Comunidades que llevan artículo en la frase («en el País Vasco», «in the Basque Country»)
ARTICLE = {"es": {"16": "el ", "10": "la "}, "en": {"16": "the ", "05": "the ", "04": "the ", "10": "the "}}


def _name(code: str, lang: str) -> str:
    return ARTICLE[lang].get(code, "") + geo.ccaa_name(code, lang)


def general():
    d = _data()["general"]
    now = {c: v[PERIOD] for c, v in d.items()}
    regions = [c for c in now if c not in ("ES", *SMALL)]
    hi, lo = max(regions, key=now.get), min(regions, key=now.get)
    assert all(now[c] > 0 for c in now)
    rows = [{"geo": c, "time": PERIOD, "value": now[c], "variacion_2025q3": d[c][PREV]} for c in sorted(now)]
    es = now["ES"]
    return chart(
        id="n11-ipv-ccaa",
        lens="dentro", theme="vivienda",
        title=bi(f"La vivienda sube en todas las comunidades, desde un {dec(now[lo], 'es')} % en {_name(lo, 'es')} "
                 f"hasta un {dec(now[hi], 'es')} % en {_name(hi, 'es')}",
                 f"House prices rise in every region, from {dec(now[lo], 'en')}% in {_name(lo, 'en')} "
                 f"to {dec(now[hi], 'en')}% in {_name(hi, 'en')}"),
        subtitle=bi(f"Variación del precio de la vivienda entre el tercer trimestre de 2025 y el de 2026, en %. "
                    f"En España, {dec(es, 'es')} %",
                    f"Change in house prices between the third quarter of 2025 and that of 2026, %. In Spain, {dec(es, 'en')}%"),
        unit=bi("% de variación interanual", "% year-on-year change"),
        source=SOURCE,
        notes={"es": [
            "Índice de Precios de Vivienda: precio de las compraventas de vivienda libre, nueva y de segunda mano, a partir de "
            "las escrituras de los notarios. Variación anual publicada por el INE. Precios nominales, sin descontar la "
            "inflación. No mide alquileres.",
            "El índice compara viviendas de características parecidas de un periodo a otro: no es el precio medio por metro "
            "cuadrado.",
            "Ceuta y Melilla tienen pocas compraventas y su índice varía mucho de un trimestre a otro: no se usan en el titular.",
        ], "en": [
            "House Price Index: price of open-market home sales, new and existing, based on notarial deeds. Year-on-year change "
            "published by INE. Nominal prices, not adjusted for inflation. It does not measure rents.",
            "The index compares homes with similar characteristics from one period to the next: it is not the average price "
            "per square metre.",
            "Ceuta and Melilla have few sales and their index varies a lot from one quarter to the next: they are not used in "
            "the headline.",
        ]},
        rows=rows,
        geos=_geos(now),
    )


def nueva_usada():
    d = _data()
    new = {c: v[PERIOD] for c, v in d["nueva"].items() if PERIOD in v}
    used = {c: v[PERIOD] for c, v in d["usada"].items() if PERIOD in v}
    codes = sorted(set(new) & set(used))
    regions = [c for c in codes if c not in ("ES", *SMALL)]
    assert len(regions) == 17, regions
    more_used = [c for c in regions if used[c] > new[c]]
    rows = []
    for c in codes:
        rows.append({"geo": c, "time": "nueva", "value": new[c]})
        rows.append({"geo": c, "time": "usada", "value": used[c]})
    n = len(more_used)
    count_es = "todas las comunidades" if n == 17 else f"{n} de las 17 comunidades"
    count_en = "every region" if n == 17 else f"{n} of the 17 regions"
    return chart(
        id="n11-nueva-usada",
        lens="dentro", theme="vivienda",
        title=bi(f"La vivienda de segunda mano se encarece más que la nueva en {count_es}",
                 f"Existing homes become more expensive than new ones in {count_en}"),
        subtitle=bi(f"Variación del precio entre el tercer trimestre de 2025 y el de 2026, en %. En España, vivienda nueva "
                    f"{dec(new['ES'], 'es')} % y de segunda mano {dec(used['ES'], 'es')} %",
                    f"Price change between the third quarter of 2025 and that of 2026, %. In Spain, new homes "
                    f"{dec(new['ES'], 'en')}% and existing homes {dec(used['ES'], 'en')}%"),
        unit=bi("% de variación interanual", "% year-on-year change"),
        source=SOURCE,
        notes={"es": [
            "Variación anual del Índice de Precios de Vivienda para la vivienda nueva y para la de segunda mano, por comunidad.",
            "La vivienda nueva es una parte pequeña de las compraventas y su índice cambia mucho de un trimestre a otro: en "
            "algunas comunidades, la diferencia con la de segunda mano se invierte de un trimestre al siguiente.",
            "El INE no publica el índice de vivienda nueva de Ceuta y Melilla.",
        ], "en": [
            "Year-on-year change in the House Price Index for new homes and for existing homes, by region.",
            "New homes are a small share of sales and their index changes a lot from one quarter to the next: in some regions "
            "the gap with existing homes reverses from one quarter to the next.",
            "INE does not publish the new-home index for Ceuta and Melilla.",
        ]},
        rows=rows,
        geos=_geos(codes),
        extra={"dimensions": {"time": {"nueva": bi("Vivienda nueva", "New homes"),
                                       "usada": bi("Segunda mano", "Existing homes")}}},
    )


BUILDERS = [general, nueva_usada]
