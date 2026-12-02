"""AN02. ¿Acertaron las encuestas del 29N? Las encuestas publicadas frente al resultado.

Datos, todos guardados en data/base (no se vuelven a descargar):
- encuestas.json: encuestas de 2023 a 2026, serie cerrada el 2 de diciembre de 2026 (datasets/encuestas.py).
- encuestas-2023.json: encuestas de las generales de 2023, con el mismo lector, para comparar.
- resultados-29n.json: resultados provisionales del Ministerio del Interior (datasets/resultados_29n.py).
- congreso-202307.json: resultados de 2023 (Infoelectoral).

Error de una encuesta = su dato menos el resultado, en puntos de voto válido. Para cada empresa se toma su última
encuesta publicable: trabajo de campo terminado en los 14 días anteriores a la veda (del 10 al 23 de noviembre de 2026;
del 4 al 17 de julio de 2023). El error medio de una empresa es la media del error absoluto en los cuatro partidos que
dan todas: PP, PSOE, Vox y Sumar (Frente Amplio en 2026).
"""

import datetime as dt
import json
import statistics as st

from datasets import encuestas, resultados_29n
from lib.output import BASE_DIR, chart

from .. import elecciones as E
from ..common import bi

BIG = ["PP", "PSOE", "Vox", "Sumar"]
WINDOW_2026 = ("2026-11-10", "2026-11-23")
WINDOW_2023 = ("2023-07-04", "2023-07-17")
VEDA_2026 = ("2026-11-24", "2026-11-28")
# Un título no empieza por cifra
WORDS_ES = ["ninguna", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"]
WORDS_EN = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]  # sin el día de la votación: sus sondeos son otra cosa

SOURCE = {**encuestas.SOURCE, "dataset": "Encuestas recopiladas con su enlace original",
          "also": [{"name": "Resultados del 29N: Ministerio del Interior (provisionales)", "url": resultados_29n.SOURCE["url"]}]}
SOURCE_2023 = {**encuestas.SOURCE, "dataset": "Encuestas de 2023 y de 2026",
               "also": [{"name": "Encuestas de 2023: Wikipedia", "url": encuestas.SOURCE_2023["url"]},
                        {"name": "Resultados: Ministerio del Interior", "url": resultados_29n.SOURCE["url"]}]}

LABEL = {"PP": bi("PP", "PP"), "PSOE": bi("PSOE", "PSOE"), "Vox": bi("Vox", "Vox"), "Sumar": bi("Sumar/FA", "Sumar/FA"),
         "SALF": bi("SALF", "SALF"), "Podemos": bi("Podemos", "Podemos")}


def _load(name: str) -> dict:
    return json.loads((BASE_DIR / f"{name}.json").read_text())


def _result_2026() -> dict:
    return _load("resultados-29n")["share"]


def _result_2023() -> dict:
    nat = next(p for p in _load("congreso-202307")["provinces"] if p["geo"] == "ES")
    valid = sum(nat["votes"].values()) + nat["blank"]
    return {k: 100 * v / valid for k, v in nat["votes"].items()}


def _start(p: dict) -> str:
    """Primer día del trabajo de campo (para desempatar dos encuestas de una empresa que terminan el mismo día)."""
    first = p["fieldwork"].split("–")[0].strip()
    year = int(p["date"][:4])
    parsed = encuestas._fieldwork_end(first, year) if any(c.isalpha() for c in first) else None
    if not parsed:  # «17–21 Nov»: el mes es el del final
        try:
            parsed = dt.date.fromisoformat(p["date"]).replace(day=int(first)).isoformat()
        except ValueError:
            parsed = p["date"]
    return parsed if parsed <= p["date"] else p["date"]


def last_polls(rows: list[dict], window: tuple[str, str], panels: bool = False, need=BIG) -> dict[str, dict]:
    """Última encuesta de cada empresa en la ventana. Sin encuestas de partidos ni reestimaciones del CIS hechas por
    otras empresas; los paneles online, solo si se piden."""
    out: dict[str, dict] = {}
    for p in rows:
        if p["partisan"] or p["reestimate"] or p.get("veda") or (p["panel"] and not panels):
            continue
        if not (window[0] <= p["date"] <= window[1]) or not all(k in p["values"] for k in need):
            continue
        key = p["pollster"]
        if key not in out or (p["date"], _start(p)) > (out[key]["date"], _start(out[key])):
            out[key] = p
    return out


def _mae(values: dict, result: dict) -> float:
    return st.mean(abs(values[k] - result[k]) for k in BIG)


def _final_average() -> dict:
    avg = json.loads((BASE_DIR.parent / "charts" / "el1-encuestas.json").read_text())
    rows = [r for r in avg["rows"] if r["series"] == "avg"]
    last = max(r["date"] for r in rows)
    return {r["party"]: r["value"] for r in rows if r["date"] == last}


def media_resultado():
    """La media final de la web frente al resultado, por partido."""
    res = _result_2026()
    avg = _final_average()
    parties = ["PP", "PSOE", "Vox", "Sumar", "SALF", "Podemos"]
    rows = []
    for k in parties:
        rows += [{"geo": k, "time": "0-media", "value": avg[k]}, {"geo": k, "time": "1-resultado", "value": round(res[k], 1)}]
    err = {k: round(avg[k] - res[k], 2) for k in parties}
    mae = round(_mae(avg, res), 2)
    return chart(
        id="an02-media-resultado",
        lens="tiempo", theme="elecciones",
        title=bi(f"La media final de encuestas acertó con el PSOE y Sumar/FA, se quedó {E.d1(-err['PP'])} puntos corta con el PP "
                 f"y se pasó {E.d1(err['Vox'])} con Vox",
                 f"The final poll average got the PSOE and Sumar/FA right, fell {E.d1(-err['PP'], 'en')} points short for the PP "
                 f"and overshot Vox by {E.d1(err['Vox'], 'en')}"),
        subtitle=bi("Media de encuestas de esta web el 23 de noviembre, último día en que se podían publicar, y resultado del 29N. "
                    "% del voto válido",
                    "This site's poll average on 23 November, the last day polls could be published, and the 29 November result. "
                    "% of valid votes"),
        unit=bi("% del voto válido", "% of valid votes"),
        source=SOURCE,
        notes={"es": [
            "Media: la del seguimiento de encuestas (gráfico EL-1), con su corrección del efecto casa. Método en la metodología.",
            "Resultado: provisional del Ministerio del Interior, sin el voto exterior. PP incluye a UPN; Sumar/FA, a Unidad del "
            "Pueblo Canario y Compromís–Front Valencià, como en las encuestas.",
        ], "en": [
            "Average: the one in the poll tracker (chart EL-1), with its house-effect correction. Method in the methodology.",
            "Result: provisional figures from the Ministry of the Interior, excluding votes from abroad. PP includes UPN; "
            "Sumar/FA includes Unidad del Pueblo Canario and Compromís–Front Valencià, as in the polls.",
        ]},
        rows=rows,
        geos={k: {**LABEL[k], "rank": True, "party": True} for k in parties},
        extra={
            "dimensions": {"time": {"0-media": bi("Media del 23 de noviembre", "Average on 23 November"),
                                    "1-resultado": bi("Resultado del 29N", "29 November result")}},
            "errors": err, "mae_big4": mae,
            "result": {k: round(res[k], 2) for k in parties},
        },
    )


def error_empresas():
    """Error medio de la última encuesta publicable de cada empresa."""
    res = _result_2026()
    polls = _load("encuestas")["rows"]
    last = last_polls(polls, WINDOW_2026, panels=True)
    rows, geos, detail = [], {}, {}
    for firm, p in last.items():
        key = firm
        name = "CIS (estimación oficial)" if firm == "CIS" else firm
        name_en = "CIS (official estimate)" if firm == "CIS" else firm
        if p["panel"]:
            name, name_en = f"{firm} (panel)", f"{firm} (panel)"
        rows.append({"geo": key, "time": "2026", "value": round(_mae(p["values"], res), 2)})
        geos[key] = {"es": name, "en": name_en, "rank": True}
        detail[key] = {"date": p["date"], "commissioner": p["commissioner"], "panel": p["panel"],
                       "error": {k: round(p["values"][k] - res[k], 1) for k in BIG}}
    avg = _final_average()
    rows.append({"geo": "media", "time": "2026", "value": round(_mae(avg, res), 2)})
    geos["media"] = {"es": "Media de esta web", "en": "This site's average", "rank": True}
    firms = [r for r in rows if r["geo"] != "media" and not detail[r["geo"]]["panel"]]
    best = min(firms, key=lambda r: r["value"])
    worst = max(firms, key=lambda r: r["value"])
    pp_under = sum(1 for f in firms if detail[f["geo"]]["error"]["PP"] < 0)
    vox_over = sum(1 for f in firms if detail[f["geo"]]["error"]["Vox"] > 0)
    simple = {k: st.mean(last[f["geo"]]["values"][k] for f in firms) for k in BIG}
    return chart(
        id="an02-error-empresas",
        lens="tiempo", theme="elecciones",
        title=bi(f"La última encuesta de {best['geo']} se desvió {E.d1(best['value'])} puntos de media; la del "
                 f"{worst['geo']}, {E.d1(worst['value'])}",
                 f"{best['geo']}'s final poll was off by {E.d1(best['value'], 'en')} points on average; the "
                 f"{worst['geo']}'s, by {E.d1(worst['value'], 'en')}"),
        subtitle=bi("Error medio de la última encuesta de cada empresa antes de la veda, en puntos, en PP, PSOE, Vox y Sumar/FA",
                    "Average error of each pollster's last poll before the ban, in points, across PP, PSOE, Vox and Sumar/FA"),
        unit=bi("puntos", "points"),
        source=SOURCE,
        notes={"es": [
            "Error medio: la media de la diferencia, sin signo, entre la encuesta y el resultado en los cuatro partidos que dan todas "
            "las empresas.",
            f"Última encuesta de cada empresa con trabajo de campo terminado entre el 10 y el 23 de noviembre. Si una empresa "
            "publicó dos el mismo día, la de trabajo de campo más reciente.",
            "Sin encuestas de partidos ni reestimaciones del CIS hechas por otras empresas. El panel online de Electomanía no entra "
            "en la media de la web, pero se muestra.",
            "Resultado: provisional del Ministerio del Interior, sin el voto exterior.",
        ], "en": [
            "Average error: the mean of the difference, ignoring sign, between the poll and the result for the four parties that "
            "every pollster reports.",
            "Each pollster's last poll with fieldwork ending between 10 and 23 November. If a pollster published two on the same "
            "day, the one with the most recent fieldwork.",
            "Excluding party polls and re-estimates of CIS data by other companies. Electomanía's online panel does not enter this "
            "site's average, but it is shown.",
            "Result: provisional figures from the Ministry of the Interior, excluding votes from abroad.",
        ]},
        rows=rows,
        geos=geos,
        extra={
            "detail": detail, "firms": len(firms), "pp_under": pp_under, "vox_over": vox_over,
            "simple_mean": {k: round(v, 2) for k, v in simple.items()},
            "simple_mae": round(_mae(simple, res), 2),
            "simple_gap": round(simple["PP"] - simple["PSOE"], 2),
            "result_gap": round(res["PP"] - res["PSOE"], 2),
            "simple_pp_vox": round(simple["PP"] + simple["Vox"], 2),
            "result_pp_vox": round(res["PP"] + res["Vox"], 2),
        },
    )


def comparacion_2023():
    """Error con signo de la media simple de las últimas encuestas, en 2023 y en 2026."""
    r26, r23 = _result_2026(), _result_2023()
    last26 = last_polls(_load("encuestas")["rows"], WINDOW_2026)
    last23 = last_polls(_load("encuestas-2023")["rows"], WINDOW_2023)

    def mean(last):
        return {k: st.mean(p["values"][k] for p in last.values()) for k in BIG}

    m26, m23 = mean(last26), mean(last23)
    keys = BIG + ["PP+Vox"]
    for m in (m26, m23):
        m["PP+Vox"] = m["PP"] + m["Vox"]
    r26 = {**r26, "PP+Vox": r26["PP"] + r26["Vox"]}
    r23 = {**r23, "PP+Vox": r23["PP"] + r23["Vox"]}
    rows = []
    for k in keys:
        rows += [{"geo": k, "time": "0-2023", "value": round(m23[k] - r23[k], 1)},
                 {"geo": k, "time": "1-2026", "value": round(m26[k] - r26[k], 1)}]
    geos = {**{k: {**LABEL[k], "rank": True, "party": True} for k in BIG},
            "PP+Vox": {"es": "PP + Vox", "en": "PP + Vox", "rank": True}}
    mae23, mae26 = _mae(m23, r23), _mae(m26, r26)
    return chart(
        id="an02-comparacion-2023",
        lens="tiempo", theme="elecciones",
        title=bi(f"En 2023 las encuestas se pasaron con el PP y se quedaron cortas con el PSOE; en 2026 fallaron menos, pero "
                 f"repartieron mal el voto entre PP y Vox",
                 f"In 2023 the polls overshot the PP and fell short for the PSOE; in 2026 they missed by less, but split the vote "
                 f"between PP and Vox wrongly"),
        subtitle=bi("Media simple de la última encuesta de cada empresa antes de la veda, menos el resultado, en puntos. "
                    "Positivo: las encuestas le daban más de lo que sacó",
                    "Simple mean of each pollster's last poll before the ban, minus the result, in points. Positive: the polls "
                    "gave the party more than it got"),
        unit=bi("puntos", "points"),
        source=SOURCE_2023,
        notes={"es": [
            "Última encuesta de cada empresa con trabajo de campo terminado en los 14 días anteriores a la veda: del 4 al 17 de "
            "julio de 2023 y del 10 al 23 de noviembre de 2026. Sin paneles online, encuestas de partidos ni reestimaciones.",
            "Se usa la media simple, y no la media de la web, porque esta no existía en 2023: así los dos años se miden igual.",
            "Sumar: la coalición Sumar en 2023; Frente Amplio con Unidad del Pueblo Canario y Compromís–Front Valencià en 2026.",
            "Resultados de 2023: Infoelectoral, con voto exterior. De 2026: provisionales, sin voto exterior. PP no incluye a UPN "
            "en 2023, que concurrió por separado, y sí en 2026, que fue en coalición.",
        ], "en": [
            "Each pollster's last poll with fieldwork ending in the 14 days before the ban: 4 to 17 July 2023 and 10 to 23 "
            "November 2026. Excluding online panels, party polls and re-estimates.",
            "The simple mean is used rather than this site's average because the latter did not exist in 2023: that way both "
            "years are measured the same way.",
            "Sumar: the Sumar coalition in 2023; Frente Amplio with Unidad del Pueblo Canario and Compromís–Front Valencià in 2026.",
            "2023 results: Infoelectoral, including votes from abroad. 2026: provisional, excluding votes from abroad. PP excludes "
            "UPN in 2023, which ran separately, and includes it in 2026, when they ran in coalition.",
        ]},
        rows=rows,
        geos=geos,
        extra={
            "dimensions": {"time": {"0-2023": bi("2023", "2023"), "1-2026": bi("2026", "2026")}},
            "firms": {"2023": len(last23), "2026": len(last26)},
            "mae": {"2023": round(mae23, 2), "2026": round(mae26, 2)},
            "gap": {"2023": {"polls": round(m23["PP"] - m23["PSOE"], 2), "result": round(r23["PP"] - r23["PSOE"], 2)},
                    "2026": {"polls": round(m26["PP"] - m26["PSOE"], 2), "result": round(r26["PP"] - r26["PSOE"], 2)}},
            "mean": {"2023": {k: round(v, 2) for k, v in m23.items()}, "2026": {k: round(v, 2) for k, v in m26.items()}},
            "result": {"2023": {k: round(r23[k], 2) for k in keys}, "2026": {k: round(r26[k], 2) for k in keys}},
        },
    )


def escanos():
    """Escaños de PP y Vox que proyectaba cada empresa, frente a los que sacaron."""
    res = _load("resultados-29n")["seats"]
    actual = res["PP"] + res["Vox"]
    last = last_polls(_load("encuestas")["rows"], WINDOW_2026, panels=True, need=[])
    rows, geos, detail = [], {}, {}
    for firm, p in last.items():
        s = p.get("seats") or {}
        if "PP" not in s or "Vox" not in s:
            continue
        proj = s["PP"] + s["Vox"]
        name = f"{firm} (panel)" if p["panel"] else firm
        rows.append({"geo": firm, "time": "2026", "value": proj - actual})
        geos[firm] = {"es": name, "en": name, "rank": True}
        detail[firm] = {"date": p["date"], "pp": s["PP"], "vox": s["Vox"], "pp_vox": proj, "panel": p["panel"]}
    firms = [d for d in detail.values() if not d["panel"]]
    majority = sum(1 for d in firms if d["pp_vox"] >= 176)
    above = sum(1 for d in firms if d["pp_vox"] > actual)
    vox_above = sum(1 for d in firms if d["vox"] > res["Vox"])
    return chart(
        id="an02-escanos",
        lens="tiempo", theme="elecciones",
        title=bi(f"PP y Vox sacaron {actual} escaños: {majority} de {len(firms)} empresas les daban mayoría absoluta y {above}, "
                 "más escaños de los que obtuvieron",
                 f"PP and Vox won {actual} seats: {majority} of {len(firms)} pollsters gave them an absolute majority and {above} "
                 "gave them more seats than they won"),
        subtitle=bi(f"Escaños de PP y Vox en la última encuesta de cada empresa antes de la veda, menos los {actual} que "
                    "obtuvieron. La mayoría absoluta está en 176",
                    f"PP and Vox seats in each pollster's last poll before the ban, minus the {actual} they won. An absolute "
                    "majority is 176"),
        unit=bi("escaños", "seats"),
        source=SOURCE,
        notes={"es": [
            "Si la empresa da un rango, se usa el punto medio. PP incluye a UPN, como en la mayoría de las empresas.",
            "Última encuesta de cada empresa con trabajo de campo terminado entre el 10 y el 23 de noviembre que publicó escaños. "
            "Sin encuestas de partidos ni reestimaciones. El panel de Electomanía se muestra, pero no cuenta en el título.",
            "Escaños: resultados provisionales del Ministerio del Interior.",
        ], "en": [
            "Where the pollster gives a range, the midpoint is used. PP includes UPN, as with most pollsters.",
            "Each pollster's last poll with fieldwork ending between 10 and 23 November that published seats. Excluding party "
            "polls and re-estimates. Electomanía's panel is shown but does not count in the title.",
            "Seats: provisional results from the Ministry of the Interior.",
        ]},
        rows=rows,
        geos=geos,
        extra={"detail": detail, "actual": actual, "majority": majority, "above": above, "firms": len(firms),
               "vox_actual": res["Vox"], "vox_above": vox_above,
               "median_proj": st.median(d["pp_vox"] for d in firms)},
    )


def veda():
    """PP y Vox en la última encuesta publicable de cada empresa y en la que hizo durante la veda."""
    res = _result_2026()
    polls = _load("encuestas")["rows"]
    before = last_polls(polls, WINDOW_2026, need=["PP", "Vox"])
    during: dict[str, dict] = {}
    for p in polls:
        if not p.get("veda") or p["partisan"] or p["panel"] or p["reestimate"]:
            continue
        if not (VEDA_2026[0] <= p["date"] <= VEDA_2026[1]) or "PP" not in p["values"] or "Vox" not in p["values"]:
            continue
        f = p["pollster"]
        if f not in during or (p["date"], _start(p)) > (during[f]["date"], _start(during[f])):
            during[f] = p
    firms = sorted(set(before) & set(during))
    rows, geos, detail = [], {}, {}
    for f in firms:
        for party in ("PP", "Vox"):
            key = f"{f}|{party}"
            rows += [{"geo": key, "time": "0-antes", "value": before[f]["values"][party]},
                     {"geo": key, "time": "1-veda", "value": during[f]["values"][party]}]
            geos[key] = {"es": f"{f}: {party}", "en": f"{f}: {party}", "rank": True, "party": party}
        detail[f] = {"before": {"date": before[f]["date"], "PP": before[f]["values"]["PP"], "Vox": before[f]["values"]["Vox"]},
                     "during": {"date": during[f]["date"], "fieldwork": during[f]["fieldwork"],
                                "commissioner": during[f]["commissioner"],
                                "PP": during[f]["values"]["PP"], "Vox": during[f]["values"]["Vox"]}}
    # Cambios que superan el redondeo de las encuestas: Vox baja al menos un punto y el PP sube al menos medio
    moved = [f for f, d in detail.items()
             if d["before"]["Vox"] - d["during"]["Vox"] >= 1 and d["during"]["PP"] - d["before"]["PP"] >= 0.5]
    return chart(
        id="an02-veda",
        lens="tiempo", theme="elecciones",
        title=bi(f"{WORDS_ES[len(moved)].capitalize()} de las {WORDS_ES[len(firms)]} empresas que siguieron preguntando durante "
                 "la veda vieron bajar a Vox más de un punto y subir al PP",
                 f"{WORDS_EN[len(moved)].capitalize()} of the {WORDS_EN[len(firms)]} pollsters that kept asking during the ban "
                 "saw Vox fall by more than a point and the PP rise"),
        subtitle=bi("PP y Vox en la última encuesta publicable de cada empresa (hasta el 23 de noviembre) y en la que hizo "
                    f"durante la veda (del 24 al 28). Resultado: PP {E.d1(res['PP'])} %, Vox {E.d1(res['Vox'])} %",
                    "PP and Vox in each pollster's last publishable poll (up to 23 November) and in the one it conducted during "
                    f"the ban (24 to 28 November). Result: PP {E.d1(res['PP'], 'en')}%, Vox {E.d1(res['Vox'], 'en')}%"),
        unit=bi("% del voto válido", "% of valid votes"),
        source=SOURCE,
        notes={"es": [
            "Las encuestas de la veda no se podían publicar en España: se difundieron desde medios extranjeros o al cerrar los "
            "colegios. Wikipedia las marca aparte.",
            "Solo las empresas con una encuesta en cada periodo. Sin encuestas de partidos, paneles online ni sondeos del día de la "
            "votación. Si una empresa hizo varias en la veda, la última.",
            "Algunas encuestas de la veda empezaron su trabajo de campo antes del 24 y SW Demoscopia acumula entrevistas desde el 26 "
            "de octubre: en parte miden los mismos días que la encuesta anterior.",
        ], "en": [
            "Polls from the ban period could not be published in Spain: they were released through foreign outlets or when "
            "polling stations closed. Wikipedia lists them separately.",
            "Only pollsters with a poll in each period. Excluding party polls, online panels and election-day polls. If a "
            "pollster conducted several during the ban, the last one.",
            "Some ban-period polls started fieldwork before the 24th, and SW Demoscopia pools interviews from 26 October: in part "
            "they measure the same days as the previous poll.",
        ]},
        rows=rows,
        geos=geos,
        extra={
            "dimensions": {"time": {"0-antes": bi("Hasta el 23 de noviembre", "Up to 23 November"),
                                    "1-veda": bi("Durante la veda", "During the ban")}},
            "detail": detail, "moved": moved, "firms": len(firms),
        },
    )


BUILDERS = [media_resultado, error_empresas, comparacion_2023, escanos, veda]
