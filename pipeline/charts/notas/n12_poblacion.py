"""N12. Dónde ha crecido la población en el último año, provincia a provincia.

Datos: INE, Estadística Continua de Población (ECP), tabla 59591: población residente por provincia y nacionalidad
(española o extranjera), todas las edades y ambos sexos, a 1 de enero, abril, julio y octubre. Se compara el último dato
(1 de octubre de 2026, provisional) con el mismo de un año antes (1 de octubre de 2025, definitivo).

La tabla se pide filtrada (todas las edades, ambos sexos): entera no se puede descargar por la API («restricciones de
volumen»). El tema Territorio usa el padrón municipal desde 2001 (ted1-provincias): esta nota solo mira el último año.
"""

import json

from lib import geo
from lib.http import fetch
from lib.output import chart
from lib.sources import INE_API

from ..common import bi, dec

TABLE = 59591
URL = f"{INE_API}/DATOS_TABLA/{TABLE}?nult=8&tv=356:15668&tv=18:451&tip=M"
NOW, PREV = (2026, 22), (2025, 22)  # FK_Periodo 22: población a 1 de octubre
SOURCE = {
    "name": "INE, Estadística Continua de Población",
    "dataset": f"Tabla {TABLE}: población residente por provincia, sexo, grupo de edad y nacionalidad (española/extranjera)",
    "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={TABLE}",
    "license": "Reutilización libre citando la fuente",
}
NAT = {"Total": "total", "Española": "es", "Extranjera": "ext"}
SMALL = ("51", "52")  # Ceuta y Melilla: poca población, variaciones volátiles


def _data() -> dict[str, dict[str, dict[tuple, float]]]:
    """{provincia o "ES": {total|es|ext: {(año, periodo): población}}}"""
    out = {}
    for s in json.loads(fetch(URL, ".json").read_text()):
        meta = {m["FK_Variable"]: m for m in s["MetaData"]}
        place = "ES" if 349 in meta else meta[115]["Codigo"]
        nat = NAT[meta[141]["Nombre"]]
        out.setdefault(place, {})[nat] = {(d["Anyo"], d["FK_Periodo"]): d["Valor"] for d in s["Data"] if d.get("Valor") is not None}
    assert set(out) == set(geo.PROVINCIAS) | {"ES"}, sorted(out)
    for p, v in out.items():
        assert all(NOW in v[k] and PREV in v[k] for k in NAT.values()), p
        for t in (NOW, PREV):  # la española y la extranjera suman el total
            assert abs(v["es"][t] + v["ext"][t] - v["total"][t]) < 1, (p, t)
    return out


def _geos(codes) -> dict:
    g = {p: {"es": geo.PROVINCIAS[p][0], "en": geo.PROVINCIAS[p][0], "rank": True} for p in codes if p != "ES"}
    g["ES"] = {"es": "España", "en": "Spain", "aggregate": True}
    return g


def _count(n: int, total: int, lang: str) -> str:
    if n == total:
        return "todas las provincias" if lang == "es" else "every province"
    return f"{n} de las {total} provincias" if lang == "es" else f"{n} of the {total} provinces"


def poblacion():
    d = _data()
    ch = {p: (v["total"][NOW] / v["total"][PREV] - 1) * 100 for p, v in d.items()}
    provs = [p for p in d if p != "ES"]
    grow = [p for p in provs if d[p]["total"][NOW] > d[p]["total"][PREV]]
    fall = sorted((p for p in provs if p not in grow), key=ch.get)
    big = [p for p in provs if p not in SMALL]
    top = sorted(big, key=lambda p: -ch[p])[:3]
    rows = [{"geo": p, "time": "2025-2026", "value": round(ch[p], 2), "pop": int(d[p]["total"][NOW]),
             "pop_prev": int(d[p]["total"][PREV]), "change": int(d[p]["total"][NOW] - d[p]["total"][PREV])} for p in sorted(d)]
    es = ch["ES"]
    t1, t2 = top[0], top[1]
    name = lambda p: geo.PROVINCIAS[p][0]
    return chart(
        id="n12-poblacion-provincias",
        lens="dentro", theme="territorio",
        title=bi(f"La población crece en {_count(len(grow), 52, 'es')} en un año; donde más, en {name(t1)} "
                 f"({dec(ch[t1], 'es')} %) y {name(t2)} ({dec(ch[t2], 'es')} %)",
                 f"Population grows in {_count(len(grow), 52, 'en')} in a year; most of all in {name(t1)} "
                 f"({dec(ch[t1], 'en')}%) and {name(t2)} ({dec(ch[t2], 'en')}%)"),
        subtitle=bi(f"Variación de la población residente entre el 1 de octubre de 2025 y el 1 de octubre de 2026, en %. "
                    f"En España, {dec(es, 'es')} %",
                    f"Change in resident population between 1 October 2025 and 1 October 2026, in %. In Spain, {dec(es, 'en')}%"),
        unit=bi("% de variación", "% change"),
        source=SOURCE,
        notes={"es": [
            "Población residente según la Estadística Continua de Población del INE, que la estima cada trimestre a partir "
            "del padrón y de otros registros. El dato de 2026 es provisional.",
            "No es el padrón municipal que usa el tema Territorio: las cifras de las dos estadísticas no coinciden del todo.",
            "Ceuta y Melilla tienen poca población y su variación cambia mucho de un año a otro: no se usan en el titular.",
        ], "en": [
            "Resident population according to INE's Continuous Population Statistics, which estimates it every quarter from "
            "the municipal register and other records. The 2026 figure is provisional.",
            "It is not the municipal register used in the Territory topic: the figures from the two statistics do not fully "
            "match.",
            "Ceuta and Melilla have small populations and their change varies a lot from one year to the next: they are not "
            "used in the headline.",
        ]},
        rows=rows,
        geos=_geos(d),
        extra={"spain": round(es, 2), "grow": len(grow), "fall": fall, "top": [(p, round(ch[p], 2)) for p in top]},
    )


def nacionalidad():
    d = _data()
    rows, fall_es, fall_ext = [], [], []
    for p in sorted(d):
        v = d[p]
        base = v["total"][PREV]
        des, dext = v["es"][NOW] - v["es"][PREV], v["ext"][NOW] - v["ext"][PREV]
        rows.append({"geo": p, "time": "espanola", "value": round(des / base * 100, 2), "change": int(des)})
        rows.append({"geo": p, "time": "extranjera", "value": round(dext / base * 100, 2), "change": int(dext)})
        if p != "ES":
            (des < 0) and fall_es.append(p)
            (dext < 0) and fall_ext.append(p)
    es = d["ES"]
    total = es["total"][NOW] - es["total"][PREV]
    share = (es["ext"][NOW] - es["ext"][PREV]) / total * 100
    n = len(fall_es)
    return chart(
        id="n12-nacionalidad",
        lens="dentro", theme="territorio",
        title=bi(f"La población de nacionalidad española baja en {n} de las 52 provincias; "
                 f"la extranjera sube en {52 - len(fall_ext)}",
                 f"The Spanish-national population falls in {n} of the 52 provinces; "
                 f"the foreign-national one rises in {52 - len(fall_ext)}"),
        subtitle=bi(f"Aportación de cada nacionalidad a la variación de la población entre el 1 de octubre de 2025 y el de "
                    f"2026, en puntos porcentuales. En España, la extranjera aporta el {dec(share, 'es')} % del aumento",
                    f"Contribution of each nationality to the change in population between 1 October 2025 and 1 October "
                    f"2026, in percentage points. In Spain, foreign nationals account for {dec(share, 'en')}% of the increase"),
        unit=bi("puntos porcentuales", "percentage points"),
        source=SOURCE,
        notes={"es": [
            "Variación de la población de nacionalidad española y de la extranjera, dividida por la población total de la "
            "provincia un año antes. Las dos suman la variación total de la provincia.",
            "Es nacionalidad, no lugar de nacimiento: quien obtiene la nacionalidad española pasa de un grupo a otro sin "
            "moverse, y los nacidos en el extranjero con nacionalidad española cuentan como españoles. La tabla no separa los "
            "nacimientos y las defunciones de las migraciones.",
        ], "en": [
            "Change in the population with Spanish nationality and with foreign nationality, divided by the province's total "
            "population a year earlier. The two add up to the province's total change.",
            "This is nationality, not place of birth: someone who acquires Spanish nationality moves from one group to the "
            "other without moving, and people born abroad with Spanish nationality count as Spanish. The table does not "
            "separate births and deaths from migration.",
        ]},
        rows=rows,
        geos=_geos(d),
        extra={"dimensions": {"time": {"espanola": bi("Nacionalidad española", "Spanish nationality"),
                                       "extranjera": bi("Nacionalidad extranjera", "Foreign nationality")}},
               "foreign_share": round(share, 1), "fall_spanish": fall_es, "fall_foreign": fall_ext,
               "abs": {"total": int(total), "spanish": int(es["es"][NOW] - es["es"][PREV]),
                       "foreign": int(es["ext"][NOW] - es["ext"][PREV]), "pop": int(es["total"][NOW])}},
    )


BUILDERS = [poblacion, nacionalidad]
