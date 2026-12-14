"""N10. Cuánta electricidad ha venido de renovables en 2026, mes a mes.

Datos: Red Eléctrica (REE), API REData, «estructura de la generación» mensual por tecnología del sistema eléctrico
nacional (península, Baleares, Canarias, Ceuta y Melilla). Se descargan los años 2015 a 2026; la serie mensual que se
dibuja empieza en enero de 2023 y el año en curso termina en noviembre (diciembre está incompleto). Las comparaciones
entre años se hacen con los mismos meses, de enero a noviembre.

REE clasifica cada tecnología como renovable o no renovable: la cuota renovable es la suma de las tecnologías
renovables sobre la generación total.
"""

import json
from collections import defaultdict

from lib.http import fetch
from lib.output import chart

from ..common import bi, dec

URL = ("https://apidatos.ree.es/es/datos/generacion/estructura-generacion?start_date={y}-01-01T00:00"
       "&end_date={y}-12-31T23:59&time_trunc=month")
YEARS = range(2015, 2027)
FIRST_DRAWN = 2023          # la serie mensual dibujada empieza aquí
LAST = "2026-11"            # último mes completo
SOURCE = {
    "name": "Red Eléctrica, REData",
    "dataset": "Estructura de la generación por tecnologías, sistema eléctrico nacional, mensual",
    "url": "https://www.ree.es/es/datos/generacion/estructura-generacion",
    "license": "Reutilización libre citando la fuente",
}
MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
             "noviembre", "diciembre"]
MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
             "November", "December"]
TECH = {
    "fotovoltaica": ("Solar fotovoltaica", bi("Solar fotovoltaica", "Solar photovoltaic"), bi("Fotovoltaica", "Solar PV")),
    "eolica": ("Eólica", bi("Eólica", "Wind"), bi("Eólica", "Wind")),
    "nuclear": ("Nuclear", bi("Nuclear", "Nuclear"), bi("Nuclear", "Nuclear")),
    "ciclo": ("Ciclo combinado", bi("Ciclo combinado (gas natural)", "Combined cycle (natural gas)"),
              bi("Ciclo comb.", "Comb. cycle")),
    "hidraulica": ("Hidráulica", bi("Hidráulica", "Hydro"), bi("Hidráulica", "Hydro")),
}


def _data():
    """GWh por mes y tecnología, y GWh renovables y totales por mes, de 2015 a noviembre de 2026."""
    tech, ren, tot = defaultdict(dict), defaultdict(float), {}
    for y in YEARS:
        d = json.loads(fetch(URL.format(y=y), ".json").read_text())
        for x in d["included"]:
            kind = x["attributes"]["type"]
            for v in x["attributes"]["values"]:
                m = v["datetime"][:7]
                if m > LAST:
                    continue
                gwh = v["value"] / 1000
                if x["type"] == "Generación total":
                    tot[m] = gwh
                    continue
                tech[x["type"]][m] = tech[x["type"]].get(m, 0) + gwh
                if kind == "Renovable":
                    ren[m] += gwh
                else:
                    assert kind == "No-Renovable", kind
    months = sorted(tot)
    assert months[0] == "2015-01" and months[-1] == LAST and len(months) == 12 * 11 + 11, months[-1]
    for m in months:  # las tecnologías suman la generación total
        assert abs(sum(t.get(m, 0) for t in tech.values()) - tot[m]) < 1, m
    return tech, ren, tot, months


def _mtime(m: str) -> str:
    y, mo = int(m[:4]), int(m[5:])
    return str(round(y + (mo - 1) / 12, 2)).removesuffix(".0")


def _lab(m: str) -> dict:
    return bi(f"{MONTHS_ES[int(m[5:]) - 1].capitalize()} de {m[:4]}", f"{MONTHS_EN[int(m[5:]) - 1]} {m[:4]}")


def _jan_nov(series: dict, tot: dict, y: int) -> tuple[float, float]:
    """GWh y % del total de enero a noviembre del año `y`."""
    ms = [f"{y}-{i:02d}" for i in range(1, 12)]
    s = sum(series.get(m, 0) for m in ms)
    return s, 100 * s / sum(tot[m] for m in ms)


def renovables_mes():
    tech, ren, tot, months = _data()
    drawn = [m for m in months if int(m[:4]) >= FIRST_DRAWN]
    share = {m: round(100 * ren[m] / tot[m], 1) for m in months}
    year = {y: _jan_nov(ren, tot, y) for y in YEARS}
    pc = {y: round(year[y][1], 1) for y in YEARS}
    gen = {y: _jan_nov(tot, tot, y)[0] for y in YEARS}
    m26 = [m for m in drawn if m.startswith("2026")]
    hi, lo = max(m26, key=lambda m: share[m]), min(m26, key=lambda m: share[m])
    above_2025 = [m for m in m26 if share[m] > share[f"2025-{m[5:]}"]]
    best = max(YEARS, key=lambda y: year[y][1])
    rows = [{"time": _mtime(m), "series": "renovables", "value": share[m], "month": m,
             "renewable_gwh": round(ren[m]), "total_gwh": round(tot[m])} for m in drawn]
    close = abs(pc[2026] - pc[2025]) < 0.5
    return chart(
        id="n10-renovables-mes",
        lens="tiempo", theme="energia",
        title=bi(f"De enero a noviembre, el {dec(pc[2026], 'es')} % de la electricidad fue renovable, "
                 f"{'casi lo mismo que en' if close else 'frente al ' + dec(pc[2025], 'es') + ' % de'} 2025",
                 f"From January to November, {dec(pc[2026], 'en')}% of electricity was renewable, "
                 f"{'almost the same as in' if close else 'against ' + dec(pc[2025], 'en') + '% in'} 2025"),
        subtitle=bi(f"Generación con fuentes renovables, en % del total, mes a mes, de enero de {FIRST_DRAWN} a noviembre de "
                    f"2026. De enero a noviembre: {dec(pc[2023], 'es')} % en 2023, {dec(pc[2024], 'es')} % en 2024 y "
                    f"{dec(pc[2025], 'es')} % en 2025",
                    f"Generation from renewable sources, % of total, month by month, January {FIRST_DRAWN} to November "
                    f"2026. January to November: {dec(pc[2023], 'en')}% in 2023, {dec(pc[2024], 'en')}% in 2024 and "
                    f"{dec(pc[2025], 'en')}% in 2025"),
        unit=bi("% de la generación", "% of generation"),
        source=SOURCE,
        notes={"es": [
            "Electricidad generada con tecnologías renovables (hidráulica, eólica, solar fotovoltaica y térmica, "
            "biocombustibles, residuos renovables y otras) sobre la generación total del sistema eléctrico nacional, "
            "con las islas, Ceuta y Melilla.",
            "Generación, no consumo: incluye la electricidad que se exporta.",
            "Los datos de los últimos meses son provisionales y REE puede revisarlos. Diciembre de 2026 no está completo y "
            "no se incluye.",
        ], "en": [
            "Electricity generated with renewable technologies (hydro, wind, solar photovoltaic and thermal, biofuels, "
            "renewable waste and others) over total generation in the national electricity system, including the islands, "
            "Ceuta and Melilla.",
            "Generation, not consumption: it includes electricity that is exported.",
            "Data for the latest months are provisional and REE may revise them. December 2026 is incomplete and is not "
            "included.",
        ]},
        rows=rows,
        extra={"dimensions": {"series": {"renovables": bi("Renovables", "Renewables")}},
               "short_labels": {"renovables": bi("Renovables", "Renewables")},
               "time_labels": {_mtime(m): _lab(m) for m in drawn},
               "jan_nov": {str(y): {"renewable_share": round(year[y][1], 2), "renewable_gwh": round(year[y][0]),
                                    "total_gwh": round(gen[y])} for y in YEARS},
               "highest_year_jan_nov": best,
               "month_high_2026": hi, "month_low_2026": lo,
               "months_2026_above_2025": above_2025},
    )


def tecnologias_mes():
    tech, ren, tot, months = _data()
    drawn = [m for m in months if int(m[:4]) >= FIRST_DRAWN]
    rows = [{"time": _mtime(m), "series": k, "value": round(100 * tech[name].get(m, 0) / tot[m], 1), "month": m,
             "gwh": round(tech[name].get(m, 0))}
            for k, (name, _, _) in TECH.items() for m in drawn]
    # Cuota de enero a noviembre de cada tecnología y cada año, y cuál fue la primera
    yr = {y: {name: _jan_nov(s, tot, y) for name, s in tech.items()} for y in YEARS}
    leader = {y: max(yr[y], key=lambda n: yr[y][n][1]) for y in YEARS}
    assert leader[2026] == "Solar fotovoltaica", "el titular dice que la fotovoltaica es la primera fuente"
    first_time = all(leader[y] != "Solar fotovoltaica" for y in YEARS if y < 2026)
    assert first_time, "el texto dice que es la primera vez desde 2015"
    second = sorted(yr[2026], key=lambda n: -yr[2026][n][1])[1]
    assert second == "Eólica", second
    pv = round(yr[2026]["Solar fotovoltaica"][1], 1)
    wind = round(yr[2026]["Eólica"][1], 1)
    rest = round(100 - sum(yr[2026][TECH[k][0]][1] for k in TECH), 1)
    pv_months = {m: round(100 * tech["Solar fotovoltaica"].get(m, 0) / tot[m], 1) for m in months}
    pv_peak = max(months, key=lambda m: pv_months[m])
    return chart(
        id="n10-tecnologias",
        lens="tiempo", theme="energia",
        title=bi(f"La fotovoltaica es la primera fuente de electricidad de 2026, con el {dec(pv, 'es')} % hasta noviembre",
                 f"Solar PV is the leading source of electricity in 2026, with {dec(pv, 'en')}% up to November"),
        subtitle=bi(f"Generación por tecnología, en % del total, mes a mes, de enero de {FIRST_DRAWN} a noviembre de 2026. "
                    f"De enero a noviembre de 2026, la eólica, segunda, suma el {dec(wind, 'es')} %",
                    f"Generation by technology, % of total, month by month, January {FIRST_DRAWN} to November 2026. "
                    f"From January to November 2026, wind, in second place, accounts for {dec(wind, 'en')}%"),
        unit=bi("% de la generación", "% of generation"),
        source=SOURCE,
        notes={"es": [
            "Electricidad generada por cada tecnología sobre la generación total del sistema eléctrico nacional, con las "
            "islas, Ceuta y Melilla.",
            "No se dibujan la cogeneración, la solar térmica, el carbón, los motores y turbinas de las islas, los "
            f"biocombustibles, los residuos ni otras menores: entre todos, el {dec(rest, 'es')} % de enero a noviembre de 2026.",
            "La eólica y la hidráulica dependen del viento y de la lluvia de cada año y de cada mes; la fotovoltaica, de "
            "las horas de sol, que se concentran entre abril y septiembre.",
        ], "en": [
            "Electricity generated by each technology over total generation in the national electricity system, including "
            "the islands, Ceuta and Melilla.",
            "Not shown: cogeneration, solar thermal, coal, engines and turbines on the islands, biofuels, waste and other minor sources: together, "
            f"{dec(rest, 'en')}% from January to November 2026.",
            "Wind and hydro depend on the wind and rainfall of each year and month; solar PV on hours of sunshine, which "
            "are concentrated between April and September.",
        ]},
        rows=rows,
        extra={"dimensions": {"series": {k: label for k, (_, label, _) in TECH.items()}},
               "short_labels": {k: short for k, (_, _, short) in TECH.items()},
               "time_labels": {_mtime(m): _lab(m) for m in drawn},
               "jan_nov": {str(y): {name: {"gwh": round(yr[y][name][0]), "share": round(yr[y][name][1], 2)}
                                    for name in yr[y]} for y in YEARS},
               "leader_jan_nov": {str(y): leader[y] for y in YEARS},
               "pv_peak_month": pv_peak, "pv_peak_share": pv_months[pv_peak],
               "not_shown_share_2026": rest},
    )


BUILDERS = [renovables_mes, tecnologias_mes]
