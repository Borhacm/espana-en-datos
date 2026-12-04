"""N08. Resultados del 29N: qué ha cambiado respecto a 2023.

Datos, todos guardados en data/base:
- resultados-29n.json: resultados provisionales nacionales del Ministerio del Interior (datasets/resultados_29n.py).
- provincias-29n.json: escaños y porcentaje por provincia del escrutinio provisional, de la tabla de Wikipedia que
  recoge los datos de Interior (datasets/provincias_29n.py).
- congreso-202307.json: resultados de julio de 2023 por provincia (Infoelectoral).

Para comparar lo mismo con lo mismo, el PP de 2023 suma los votos y el escaño de UPN, que en 2026 fue en coalición con
el PP en Navarra. Sumar es la coalición Sumar en 2023 y Frente Amplio con Compromís–Front Valencià (y Unidad del Pueblo
Canario, sin escaño) en 2026.
"""

import json

from lib.output import BASE_DIR, chart

from ..common import bi

PARTIES = ["PP", "PSOE", "Vox", "Sumar", "ERC", "Junts", "EH Bildu", "PNV", "BNG", "CC", "AA"]
LABEL = {"Sumar": bi("Sumar/FA", "Sumar/FA"), "AA": bi("Adelante And.", "Adelante And.")}
BIG = ["PP", "PSOE", "Vox"]
# Vox no presentó candidatura en Santa Cruz de Tenerife en 2023: no hay cambio que medir
NO_LIST_2023 = {"Vox": ["38"]}
CITIES = ["51", "52"]  # Ceuta y Melilla: un diputado, mucha volatilidad

SOURCE = {"name": "Ministerio del Interior (resultados provisionales del 29N) e Infoelectoral (2023)",
          "url": "https://resultados.29neleccionesgenerales.es/escrutinio/congreso",
          "license": "Información pública (Ley 37/2007 de reutilización)",
          "also": [{"name": "Resultados de 2023: Infoelectoral",
                    "url": "https://infoelectoral.interior.gob.es/es/elecciones-celebradas/resultados-electorales/"}]}
SOURCE_PROV = {"name": "Ministerio del Interior (resultados provisionales del 29N, por circunscripción) e Infoelectoral (2023)",
               "url": "https://es.wikipedia.org/wiki/Elecciones_generales_de_Espa%C3%B1a_de_2026#Por_circunscripciones",
               "license": "CC BY-SA 4.0 (tabla de Wikipedia); Información pública (Infoelectoral)",
               "also": [{"name": "Resultados de 2023: Infoelectoral",
                         "url": "https://infoelectoral.interior.gob.es/es/elecciones-celebradas/resultados-electorales/"}]}

TIME = {"2023": bi("2023", "2023"), "2026": bi("2026", "2026")}


def _load(name: str) -> dict:
    return json.loads((BASE_DIR / f"{name}.json").read_text())


def _with_upn(d: dict) -> dict:
    d = dict(d)
    if "UPN" in d:
        d["PP"] = d.get("PP", 0) + d.pop("UPN")
    return d


def es1(v: float) -> str:
    return f"{v:.1f}".replace(".", ",")


def en1(v: float) -> str:
    return f"{v:.1f}"


def escanos():
    nat23 = next(p for p in _load("congreso-202307")["provinces"] if p["geo"] == "ES")
    s23 = _with_upn(nat23["won"])
    s26 = _load("resultados-29n")["seats"]
    assert sum(s23.values()) == 350 and sum(s26.values()) == 350
    assert set(s23) | {k for k, v in s26.items() if v} <= set(PARTIES), "falta un partido con escaño"
    rows = []
    for k in PARTIES:
        rows.append({"geo": k, "time": "2023", "value": s23.get(k, 0)})
        rows.append({"geo": k, "time": "2026", "value": s26.get(k, 0)})
    big2_23, big2_26 = s23["PP"] + s23["PSOE"], s26["PP"] + s26["PSOE"]
    assert s26["Vox"] > s23["Vox"] and big2_26 < big2_23
    geos = {k: {**LABEL.get(k, bi(k, k)), "rank": True, "party": True} for k in PARTIES}
    return chart(
        id="n08-escanos",
        lens="dentro", theme="elecciones",
        title=bi(f"Vox pasa de {s23['Vox']} a {s26['Vox']} diputados y el PP y el PSOE suman {big2_26}, "
                 f"{big2_23 - big2_26} menos que en 2023",
                 f"Vox goes from {s23['Vox']} to {s26['Vox']} deputies and the PP and PSOE add up to {big2_26}, "
                 f"{big2_23 - big2_26} fewer than in 2023"),
        subtitle=bi("Escaños en el Congreso de cada candidatura con diputados en julio de 2023 (punto hueco) y en el escrutinio "
                    "provisional del 29 de noviembre de 2026 (punto lleno)",
                    "Seats in Congress for each list with deputies in July 2023 (hollow dot) and in the provisional count of "
                    "29 November 2026 (solid dot)"),
        unit=bi("escaños", "seats"),
        source=SOURCE,
        notes={"es": [
            "2023: resultados definitivos de Infoelectoral, con voto exterior (CERA). 2026: escrutinio provisional, sin voto "
            "exterior; el escrutinio definitivo de las juntas electorales puede mover algún escaño.",
            "PP incluye a UPN en los dos años: en 2023 se presentaron por separado en Navarra y en 2026, en coalición. "
            "Adelante And.: Adelante Andalucía.",
            "Sumar/FA: la coalición Sumar en 2023; Frente Amplio y Compromís–Front Valencià en 2026. No son la misma "
            "candidatura: Podemos, que formaba parte de Sumar en 2023, se presentó sola en 2026.",
        ], "en": [
            "2023: final results from Infoelectoral, including votes from abroad (CERA). 2026: provisional count, excluding "
            "votes from abroad; the final count by the electoral boards may shift a seat.",
            "PP includes UPN in both years: in 2023 they stood separately in Navarre and in 2026 in coalition. "
            "Adelante And.: Adelante Andalucía.",
            "Sumar/FA: the Sumar coalition in 2023; Frente Amplio and Compromís–Front Valencià in 2026. They are not the same "
            "list: Podemos, which was part of Sumar in 2023, stood alone in 2026.",
        ]},
        rows=rows, geos=geos,
        extra={"dimensions": {"time": TIME},
               "seats": {"2023": {k: s23.get(k, 0) for k in PARTIES}, "2026": {k: s26.get(k, 0) for k in PARTIES}}},
    )


def provincias():
    base23 = _load("congreso-202307")
    p23 = {p["geo"]: p for p in base23["provinces"]}
    p26 = {p["geo"]: p for p in _load("provincias-29n")["provinces"]}
    nat26 = _load("resultados-29n")["share"]
    assert len(p26) == 52
    # Peso del voto exterior en 2023: votos a candidaturas de las provincias menos los de sus municipios
    muni = sum(sum(m["votes"].values()) for m in base23["municipalities"])
    prov = sum(sum(p["votes"].values()) for g, p in p23.items() if g != "ES")
    cera = 100 * (prov - muni) / prov
    rows, stats = [], {}
    for k in BIG:
        changes = {}
        for g, p in p26.items():
            o = p23[g]
            valid = sum(o["votes"].values()) + o["blank"]
            a = 100 * _with_upn(o["votes"]).get(k, 0) / valid
            b = p["share"][k]
            rows.append({"geo": g, "party": k, "time": "2023", "value": round(a, 2)})
            rows.append({"geo": g, "party": k, "time": "2026", "value": b})
            if g not in NO_LIST_2023.get(k, []):
                changes[g] = b - a
        nat = p23["ES"]
        a = 100 * _with_upn(nat["votes"]).get(k, 0) / (sum(nat["votes"].values()) + nat["blank"])
        rows.append({"geo": "ES", "party": k, "time": "2023", "value": round(a, 2)})
        rows.append({"geo": "ES", "party": k, "time": "2026", "value": nat26[k]})
        provs = {g: c for g, c in changes.items() if g not in CITIES}
        stats[k] = {
            "national": {"2023": round(a, 2), "2026": nat26[k]},
            "up": sum(1 for c in changes.values() if c > 0), "down": sum(1 for c in changes.values() if c < 0),
            "measured": len(changes),
            "up_provinces": sum(1 for c in provs.values() if c > 0), "provinces": len(provs),
            "max": max(provs, key=provs.get), "min": min(provs, key=provs.get),
            "change": {g: round(c, 2) for g, c in changes.items()},
        }
    vox, psoe = stats["Vox"], stats["PSOE"]
    assert vox["up_provinces"] == vox["provinces"], "Vox no sube en todas las provincias: cambia el titular"
    geos = {g: {"es": p23[g]["name"], "en": p23[g]["name"], "rank": True} for g in p26}
    geos["38"] = {"es": "S.C. Tenerife", "en": "S.C. Tenerife", "rank": True}
    geos["07"] = {"es": "Baleares", "en": "Balearic Is.", "rank": True}
    geos["ES"] = {"es": "España", "en": "Spain", "aggregate": True}
    return chart(
        id="n08-provincias",
        lens="dentro", theme="elecciones",
        title=bi(f"Vox sube en las {vox['provinces']} provincias en las que se presentó en 2023 y el PSOE baja en "
                 f"{psoe['down']} de las 52 circunscripciones",
                 f"Vox rises in all {vox['provinces']} provinces where it stood in 2023 and the PSOE falls in "
                 f"{psoe['down']} of the 52 constituencies"),
        subtitle=bi("Porcentaje del voto válido de cada partido en cada provincia, julio de 2023 (punto hueco) y escrutinio "
                    "provisional del 29 de noviembre de 2026 (punto lleno)",
                    "Each party's share of the valid vote in each province, July 2023 (hollow dot) and provisional count of "
                    "29 November 2026 (solid dot)"),
        unit=bi("% del voto válido", "% of valid vote"),
        source=SOURCE_PROV,
        notes={"es": [
            "Voto válido: a candidaturas y en blanco. 2023 incluye el voto exterior (CERA), el "
            f"{es1(cera)} % de los votos a "
            "candidaturas; 2026 no lo incluye. La diferencia cambia los porcentajes nacionales en menos de una décima.",
            "PP incluye a UPN en Navarra en los dos años.",
            "Vox no presentó candidatura en Santa Cruz de Tenerife en 2023: su 0 % de ese año no es comparable.",
            "Ceuta y Melilla eligen un diputado cada una y sus porcentajes varían mucho de una elección a otra.",
        ], "en": [
            "Valid vote: votes for lists plus blank ballots. 2023 includes votes from abroad (CERA), "
            f"{en1(cera)}% of votes for "
            "lists; 2026 does not. The difference changes national shares by less than a tenth of a point.",
            "PP includes UPN in Navarre in both years.",
            "Vox did not stand in Santa Cruz de Tenerife in 2023: its 0% that year is not comparable.",
            "Ceuta and Melilla elect one deputy each and their shares vary a lot from one election to the next.",
        ]},
        rows=rows, geos=geos,
        extra={"dimensions": {"time": TIME, "party": {k: bi(k, k) for k in BIG}}, "stats": stats, "cera_2023": round(cera, 2)},
    )


BUILDERS = [escanos, provincias]
