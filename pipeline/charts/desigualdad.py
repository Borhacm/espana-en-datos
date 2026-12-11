"""Tema Desigualdad y pobreza (código DS): España frente a la UE (riesgo de pobreza o exclusión y efecto de las prestaciones),
comunidades (pobreza de ingresos y carencia material) y evolución desde 2008 (pobreza por edad y coeficiente de Gini)."""

from collections import defaultdict

from lib import geo, sources
from lib.output import THEMES, chart

from .common import bi, dec, ine_ccaa, ordinal_en

THEMES["desigualdad"] = {"code": "DS", "title": "Desigualdad y pobreza"}

POV_CCAA_TABLE = 9963     # INE, ECV: tasa de riesgo de pobreza por comunidades autónomas
AROPE_CCAA_TABLE = 67989  # INE, ECV: AROPE (objetivo Europa 2030) y sus componentes por comunidades autónomas
POV_AGE_TABLE = 9958      # INE, ECV: tasa de riesgo de pobreza por edad y sexo
POV_FIXED_TABLE = 59962   # INE, ECV: tasa de riesgo de pobreza con umbral fijo en 2008 por edad y sexo

EUROSTAT_SILC = {"name": "Eurostat, encuesta de condiciones de vida (EU-SILC)", "license": "CC BY 4.0"}
INE_ECV = {"name": "INE, Encuesta de Condiciones de Vida", "license": "Reutilización libre citando la fuente"}
SMALL = ("18", "19")   # Ceuta y Melilla: muestras muy pequeñas, no protagonizan titulares


def _members_rank(values: dict, iso3: str = "ESP") -> int:
    """Puesto de un país entre los 27, de mayor a menor."""
    return sorted((c for c in values if c != "EU27"), key=lambda c: -values[c]).index(iso3) + 1


def _where(code: str, lang: str) -> str:
    """Nombre de una comunidad con artículo cuando lo lleva: «el País Vasco», «the Basque Country»."""
    name = geo.ccaa_name(code, lang)
    if lang == "es":
        return {"16": "el ", "10": "la "}.get(code, "") + name
    return ("the " if code in ("04", "05", "10", "16") else "") + name


def _ine_es(table: int) -> dict:
    """Series del INE sin la variante con alquiler imputado: {nombre de la serie: {año: valor}}."""
    out = defaultdict(dict)
    for r in sources.ine_table(table):
        if "alquiler imputado" not in r["series"]:
            out[r["series"]][r["period"]] = r["value"]
    return out


# ---------- España frente a Europa ----------

def europa_arope():
    raw = sources.eurostat("ilc_peps01n", unit="PC", age="TOTAL", sex="T", sinceTimePeriod="2015")
    v = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in raw if geo.from_eurostat(r["geo"])}
    last = max(t for (c, t) in v if c == "ESP")
    members = [c for c in geo.EU27 if (c, last) in v]
    assert len(members) == 27 and ("EU27", last) in v, members
    val = {c: v[(c, last)] for c in [*members, "EU27"]}
    rank = _members_rank(val)
    above = sorted((c for c in members if val[c] > val["ESP"]), key=lambda c: -val[c])
    big = {c: val[c] for c in ("DEU", "FRA", "ITA", "PRT")}
    series_es = {t: v[("ESP", t)] for (c, t) in sorted(v) if c == "ESP"}
    rows = [{"geo": c, "time": last, "value": val[c]} for c in [*members, "EU27"]]
    return chart(
        id="dse1-europa-arope",
        lens="europa", theme="desigualdad",
        title=bi(f"El {dec(val['ESP'], 'es')} % de la población de España está en riesgo de pobreza o exclusión, "
                 f"la {rank}.ª tasa más alta de la UE",
                 f"{dec(val['ESP'], 'en')}% of Spain's population is at risk of poverty or social exclusion, "
                 f"the {ordinal_en(rank)} highest rate in the EU"),
        subtitle=bi(f"Población en riesgo de pobreza o exclusión social (indicador AROPE), {last}, en %. "
                    f"Media de la UE: {dec(val['EU27'], 'es')} %",
                    f"Population at risk of poverty or social exclusion (AROPE indicator), {last}, in %. "
                    f"EU average: {dec(val['EU27'], 'en')}%"),
        unit=bi("% de la población", "% of the population"),
        source={**EUROSTAT_SILC, "dataset": "ilc_peps01n",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/ilc_peps01n/default/table"},
        notes={"es": ["Personas que cumplen al menos una de tres condiciones: renta por debajo del 60 % de la mediana de su "
                      "país (riesgo de pobreza), carencia material y social severa o vivir en un hogar con muy baja "
                      "intensidad en el trabajo.",
                      "La renta es la del año anterior a la encuesta. El umbral de pobreza es relativo y distinto en cada país: "
                      "mide cuántos se quedan lejos de la renta típica de su país, no el nivel de vida absoluto."],
               "en": ["People meeting at least one of three conditions: income below 60% of their country's median (at risk of "
                      "poverty), severe material and social deprivation, or living in a household with very low work "
                      "intensity.",
                      "Income is that of the year before the survey. The poverty threshold is relative and differs between "
                      "countries: it measures how many people fall far behind their country's typical income, not absolute "
                      "living standards."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "above_spain": above, "big_countries": big, "spain_series": series_es},
    )


def europa_transferencias():
    """Cuánto reducen la tasa de riesgo de pobreza las transferencias sociales distintas de las pensiones."""
    f = dict(statinfo="MED_EI", rskpovth="B_60", sex="T", unit="PC", sinceTimePeriod="2015")
    ages = ["TOTAL", "Y_LT18", "Y18-64", "Y_GE65"]
    after = sources.eurostat("ilc_li02", age=ages, **f)
    before = sources.eurostat("ilc_li10", age=ages, **f)
    before_all = sources.eurostat("ilc_li09", age="TOTAL", **f)
    A = {(geo.from_eurostat(r["geo"]), r["age"], r["time"]): r["value"] for r in after if geo.from_eurostat(r["geo"])}
    B = {(geo.from_eurostat(r["geo"]), r["age"], r["time"]): r["value"] for r in before if geo.from_eurostat(r["geo"])}
    B0 = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in before_all if geo.from_eurostat(r["geo"])}
    last = max(t for (c, a, t) in B if c == "ESP" and a == "TOTAL")
    members = [c for c in geo.EU27 if (c, "TOTAL", last) in A and (c, "TOTAL", last) in B]
    assert len(members) == 27, members
    red = lambda c, a="TOTAL", t=last: round(100 * (B[(c, a, t)] - A[(c, a, t)]) / B[(c, a, t)], 1)
    val = {c: red(c) for c in [*members, "EU27"]}
    rank = _members_rank(val)
    below = sorted((c for c in members if val[c] < val["ESP"]), key=lambda c: val[c])
    by_age = {c: {a: {"before": B[(c, a, last)], "after": A[(c, a, last)], "reduction": red(c, a)} for a in ages}
              for c in ("ESP", "EU27")}
    assert val["ESP"] < val["EU27"], val
    rows = [{"geo": c, "time": last, "value": val[c]} for c in [*members, "EU27"]]
    return chart(
        id="dse2-europa-transferencias",
        lens="europa", theme="desigualdad",
        title=bi(f"Las prestaciones, sin contar las pensiones, reducen la pobreza un {dec(val['ESP'], 'es')} % en España "
                 f"y un {dec(val['EU27'], 'es')} % en la UE",
                 f"Social benefits other than pensions cut poverty by {dec(val['ESP'], 'en')}% in Spain; "
                 f"in the EU, by {dec(val['EU27'], 'en')}%"),
        subtitle=bi(f"Reducción de la tasa de riesgo de pobreza por las transferencias sociales distintas de las pensiones, "
                    f"{last}, en %. España es la {rank}.ª de 27",
                    f"Reduction in the at-risk-of-poverty rate due to social transfers other than pensions, {last}, in %. "
                    f"Spain ranks {ordinal_en(rank)} of 27"),
        unit=bi("% de reducción", "% reduction"),
        source={**EUROSTAT_SILC, "dataset": "ilc_li02 e ilc_li10",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/ilc_li10/default/table"},
        notes={"es": ["Diferencia entre la tasa de riesgo de pobreza calculada sin las transferencias sociales distintas de las "
                      "pensiones (prestaciones por desempleo, por hijos, de vivienda, de inclusión social, de enfermedad o "
                      "discapacidad, becas) y la tasa real, en porcentaje de la primera. Las pensiones de jubilación y "
                      "supervivencia se cuentan como renta en los dos casos.",
                      "Es un cálculo contable con el mismo umbral: no tiene en cuenta que, sin prestaciones, las personas "
                      "podrían trabajar o ingresar de otra forma."],
               "en": ["Difference between the at-risk-of-poverty rate calculated without social transfers other than pensions "
                      "(unemployment, child, housing, social inclusion, sickness or disability benefits, education "
                      "allowances) and the actual rate, as a percentage of the former. Old-age and survivors' pensions are "
                      "counted as income in both cases.",
                      "It is an accounting calculation with the same threshold: it does not consider that, without benefits, "
                      "people might work or obtain income in other ways."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "below_spain": below, "by_age": by_age,
               "before_all_transfers": {c: B0.get((c, last)) for c in ("ESP", "EU27")},
               "spain_series": {t: red("ESP", "TOTAL", t) for t in sorted({t for (c, a, t) in B if c == "ESP"})
                                if ("ESP", "TOTAL", t) in A}},
    )


# ---------- España por dentro ----------

def comunidades_pobreza():
    s = _ine_es(POV_CCAA_TABLE)
    v = {}
    for name, by in s.items():
        code = ine_ccaa(name.split(". ")[0])
        if code and "Tasa de riesgo de pobreza" in name:
            v[code] = by
    assert len(v) == 20, sorted(v)
    last = max(v["ES"])
    val = {c: v[c][last] for c in v}
    main = [c for c in val if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=val.get), min(main, key=val.get)
    above = sorted((c for c in main if val[c] > val["ES"]), key=lambda c: -val[c])
    avg3 = {c: round(sum(v[c][str(y)] for y in range(int(last) - 2, int(last) + 1)) / 3, 1) for c in v}
    first = min(v["ES"])
    rows = [{"geo": c, "time": last, "value": val[c]} for c in v]
    return chart(
        id="dsd1-comunidades-pobreza",
        lens="dentro", theme="desigualdad",
        title=bi(f"En {_where(lo, 'es')} vive en riesgo de pobreza el {dec(val[lo], 'es')} % de la población; "
                 f"en {_where(hi, 'es')}, el {dec(val[hi], 'es')} %",
                 f"In {_where(lo, 'en')}, {dec(val[lo], 'en')}% of the population is at risk of poverty; "
                 f"in {_where(hi, 'en')}, {dec(val[hi], 'en')}%"),
        subtitle=bi(f"Tasa de riesgo de pobreza con el umbral nacional, {last}, en %. España: {dec(val['ES'], 'es')} %",
                    f"At-risk-of-poverty rate using the national threshold, {last}, in %. Spain: {dec(val['ES'], 'en')}%"),
        unit=bi("% de la población", "% of the population"),
        source={**INE_ECV, "dataset": f"Tabla {POV_CCAA_TABLE}", "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={POV_CCAA_TABLE}"},
        notes={"es": ["Personas cuya renta por unidad de consumo del año anterior a la encuesta está por debajo del 60 % de la "
                      "mediana de España. El umbral es el mismo para todas las comunidades.",
                      "No tiene en cuenta que los precios, sobre todo los de la vivienda, son distintos en cada comunidad: "
                      "con un umbral propio de cada comunidad, las diferencias serían menores.",
                      "Es una encuesta: en las comunidades pequeñas el error de muestreo es grande y los cambios de un año a "
                      "otro deben leerse con cautela. Ceuta y Melilla tienen muestras muy pequeñas."],
               "en": ["People whose income per consumption unit in the year before the survey is below 60% of the Spanish "
                      "median. The threshold is the same for every region.",
                      "It does not take into account that prices, above all housing, differ between regions: with a "
                      "threshold specific to each region, the differences would be smaller.",
                      "It is a survey: in small regions the sampling error is large and year-to-year changes should be read "
                      "with caution. Ceuta and Melilla have very small samples."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"above_spain": above, "avg_last3": avg3, "first_year": first,
               "first_year_values": {c: v[c].get(first) for c in v}},
    )


def _arope_ccaa():
    out = defaultdict(dict)
    for r in sources.ine_table(AROPE_CCAA_TABLE):
        parts = r["series"].split(". ")
        code = ine_ccaa(parts[0])
        comp = parts[2]
        key = ("arope" if comp.startswith("Tasa de riesgo de pobreza o exclusión") else
               "pobreza" if comp.startswith("En riesgo de pobreza") else
               "carencia" if comp.startswith("Con carencia material") else
               "baja_intensidad" if comp.startswith("Viviendo en hogares") else None)
        if code and key:
            out[(code, key)][r["period"]] = r["value"]
    return out


def comunidades_carencia():
    d = _arope_ccaa()
    codes = sorted({c for (c, k) in d})
    assert len(codes) == 20, codes
    last = max(d[("ES", "carencia")])
    years = [str(y) for y in range(int(last) - 2, int(last) + 1)]
    avg = lambda c, k: round(sum(d[(c, k)][y] for y in years) / len(years), 1)
    car = {c: avg(c, "carencia") for c in codes}
    pov = {c: avg(c, "pobreza") for c in codes}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    pov_order = sorted(main, key=pov.get)               # de menos a más pobreza
    car_order = sorted(main, key=lambda c: -car[c])     # de más a menos carencia
    for c in ("13", "09"):   # Madrid y Cataluña: entre las cinco con menos pobreza y con carencia en la media o por encima
        assert pov_order.index(c) < 5 and car[c] >= car["ES"], (c, pov[c], car[c])
    rows = [{"geo": c, "time": f"{years[0]}-{years[-1]}", "value": car[c]} for c in codes]
    return chart(
        id="dsd2-comunidades-carencia",
        lens="dentro", theme="desigualdad",
        title=bi("Madrid y Cataluña tienen poca pobreza de ingresos, pero tanta carencia material severa como la media",
                 "Madrid and Catalonia have little income poverty, but as much severe material deprivation as the average"),
        subtitle=bi(f"Personas con carencia material y social severa, media de {years[0]} a {years[-1]}, en %. "
                    f"España: {dec(car['ES'], 'es')} %",
                    f"People in severe material and social deprivation, average {years[0]} to {years[-1]}, in %. "
                    f"Spain: {dec(car['ES'], 'en')}%"),
        unit=bi("% de la población", "% of the population"),
        source={**INE_ECV, "dataset": f"Tabla {AROPE_CCAA_TABLE}",
                "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={AROPE_CCAA_TABLE}"},
        notes={"es": ["Personas que no pueden permitirse al menos 7 de 13 conceptos básicos: por ejemplo, mantener la vivienda "
                      "a una temperatura adecuada, afrontar un gasto imprevisto, comer carne o pescado cada dos días, ir de "
                      "vacaciones una semana al año o estar al día en el alquiler, la hipoteca o los recibos.",
                      "A diferencia de la tasa de riesgo de pobreza, no depende de un umbral de renta: mide lo que los hogares "
                      "no pueden pagar donde viven.",
                      "Media de tres años para reducir el error de muestreo, que en esta medida es mayor que en la de "
                      "pobreza. Ceuta y Melilla tienen muestras muy pequeñas."],
               "en": ["People who cannot afford at least 7 of 13 basic items: for example, keeping their home adequately warm, "
                      "facing an unexpected expense, eating meat or fish every second day, a week's holiday a year, or "
                      "keeping up with rent, mortgage or bills.",
                      "Unlike the at-risk-of-poverty rate, it does not depend on an income threshold: it measures what "
                      "households cannot pay for where they live.",
                      "Three-year average to reduce sampling error, which is larger for this measure than for poverty. Ceuta "
                      "and Melilla have very small samples."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"years": years, "poverty_avg": pov, "poverty_order_low_to_high": pov_order,
               "deprivation_order_high_to_low": car_order,
               "low_work_intensity_avg": {c: avg(c, "baja_intensidad") for c in codes},
               "arope_avg": {c: avg(c, "arope") for c in codes},
               "last_year": {c: {k: d[(c, k)][last] for k in ("arope", "pobreza", "carencia", "baja_intensidad")} for c in codes}},
    )


# ---------- España en el tiempo ----------

AGES = {"Menos de 18 años": "menores", "De 18 a 64 años": "adultos", "65 y más años": "mayores"}
AGE_LABELS = {"menores": bi("Menores de 18 años", "Under 18"), "adultos": bi("De 18 a 64 años", "18 to 64"),
              "mayores": bi("65 años o más", "65 and over")}
AGE_SHORT = {"menores": bi("Menores", "Under 18"), "adultos": bi("18-64", "18-64"), "mayores": bi("65 o más", "65+")}


def _by_age(table: int, needle: str) -> dict:
    out = {}
    for name, by in _ine_es(table).items():
        if "Ambos sexos" not in name or needle not in name:
            continue
        parts = name.split(". ")
        for label, key in {**AGES, "Total": "total"}.items():
            if label in parts:
                out[key] = by
    return out


def edades():
    v = _by_age(POV_AGE_TABLE, "Tasa de riesgo de pobreza")
    assert set(AGES.values()) <= set(v), sorted(v)
    years = sorted(v["menores"])
    first, last = years[0], years[-1]
    # Los menores tienen la tasa más alta todos los años
    assert all(v["menores"][y] > max(v["adultos"][y], v["mayores"][y]) for y in years)
    assert v["mayores"][last] < v["mayores"][first] and v["menores"][last] >= v["menores"][first]
    low_65 = min(years, key=lambda y: v["mayores"][y])
    fixed = _by_age(POV_FIXED_TABLE, "umbral fijo")
    fixed_total = next(by for name, by in _ine_es(POV_FIXED_TABLE).items()
                       if name.startswith("Total Nacional. Ambos sexos. Total."))
    rows = [{"time": y, "series": k, "value": v[k][y]} for k in ("menores", "adultos", "mayores") for y in years]
    return chart(
        id="dst1-edades",
        lens="tiempo", theme="desigualdad",
        title=bi(f"Desde {first}, la pobreza de los mayores de 65 años baja del {dec(v['mayores'][first], 'es')} % al "
                 f"{dec(v['mayores'][last], 'es')} %; la de los menores de 18, no",
                 f"Since {first}, poverty among over-65s has fallen from {dec(v['mayores'][first], 'en')}% to "
                 f"{dec(v['mayores'][last], 'en')}%; among under-18s, it has not"),
        subtitle=bi(f"Tasa de riesgo de pobreza por edad, {first}-{last}, en %. Menores de 18 años en {last}: "
                    f"{dec(v['menores'][last], 'es')} %",
                    f"At-risk-of-poverty rate by age, {first}-{last}, in %. Under-18s in {last}: "
                    f"{dec(v['menores'][last], 'en')}%"),
        unit=bi("% de cada grupo", "% of each group"),
        source={**INE_ECV, "dataset": f"Tablas {POV_AGE_TABLE} y {POV_FIXED_TABLE}",
                "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={POV_AGE_TABLE}"},
        notes={"es": ["Personas de cada edad cuya renta por unidad de consumo del año anterior a la encuesta está por debajo del "
                      "60 % de la mediana de España de ese año.",
                      "El umbral se mueve con la renta mediana: en la crisis de 2008 a 2014 bajó, y las pensiones, que se "
                      "mantuvieron, dejaron a muchos mayores por encima de él. Con el umbral fijado en 2008 (tabla 59962 del "
                      "INE), la pobreza de los mayores también baja, pero de forma más gradual."],
               "en": ["People of each age whose income per consumption unit in the year before the survey is below 60% of that "
                      "year's Spanish median.",
                      "The threshold moves with median income: during the 2008-2014 crisis it fell, and pensions, which held "
                      "steady, left many older people above it. With the threshold fixed in 2008 (INE table 59962), poverty "
                      "among older people also falls, but more gradually."]},
        rows=rows,
        extra={"dimensions": {"series": AGE_LABELS}, "short_labels": AGE_SHORT,
               "total": v.get("total"), "low_65_year": low_65,
               "fixed_threshold_2008": {k: fixed[k] for k in fixed}, "fixed_threshold_2008_total": fixed_total},
    )


def gini():
    g = sources.eurostat("ilc_di12", age="TOTAL", statinfo="GINI_HND", sinceTimePeriod="2005")
    s = sources.eurostat("ilc_di11", age="TOTAL", sex="T", unit="RAT", sinceTimePeriod="2005")
    G = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in g if geo.from_eurostat(r["geo"])}
    S = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in s if geo.from_eurostat(r["geo"])}
    es_years = sorted(t for (c, t) in G if c == "ESP")
    first_es, last = es_years[0], es_years[-1]
    assert G[("ESP", last)] == min(G[("ESP", t)] for t in es_years), "el último año no es el mínimo"
    peak = max(es_years, key=lambda t: G[("ESP", t)])
    members = [c for c in geo.EU27 if (c, last) in G]
    assert len(members) == 27
    rank = _members_rank({c: G[(c, last)] for c in members})
    START = "2008"
    rows = [{"geo": c, "time": t, "value": G[(c, t)]} for (c, t) in sorted(G) if c in ("ESP", "EU27") and t >= START]
    return chart(
        id="dst2-gini",
        lens="tiempo", theme="desigualdad",
        title=bi(f"El índice de Gini de España baja a {dec(G[('ESP', last)], 'es')}, el más bajo desde que empieza la serie en {first_es}; "
                 f"en la UE, {dec(G[('EU27', last)], 'es')}",
                 f"Spain's Gini index falls to {dec(G[('ESP', last)], 'en')}, the lowest since the series began in {first_es}; "
                 f"in the EU, {dec(G[('EU27', last)], 'en')}"),
        subtitle=bi(f"Coeficiente de Gini de la renta disponible equivalente (0: todos tienen la misma renta; 100: una persona "
                    f"la tiene toda), {START}-{last}",
                    f"Gini coefficient of equivalised disposable income (0: everyone has the same income; 100: one person "
                    f"has it all), {START}-{last}"),
        unit=bi("Índice de Gini", "Gini index"),
        source={**EUROSTAT_SILC, "dataset": "ilc_di12 e ilc_di11",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/ilc_di12/default/table"},
        notes={"es": ["Mide cuánto se aleja el reparto de la renta disponible de los hogares, ajustada por su tamaño, de un "
                      "reparto igual. Incluye las prestaciones y descuenta impuestos y cotizaciones.",
                      "La renta es la del año anterior a la encuesta. No incluye la riqueza (viviendas, ahorros) ni el valor "
                      "de los servicios públicos como la sanidad o la educación.",
                      "La serie de la UE de 27 países empieza en 2010."],
               "en": ["It measures how far the distribution of households' disposable income, adjusted for household size, is "
                      "from an equal distribution. It includes benefits and deducts taxes and contributions.",
                      "Income is that of the year before the survey. It does not include wealth (homes, savings) or the value of "
                      "public services such as health or education.",
                      "The 27-country EU series starts in 2010."]},
        rows=rows,
        geos=geo.country_table(["ESP", "EU27"]),
        extra={"rank": rank, "peak": {"year": peak, "value": G[("ESP", peak)]},
               "gini_es": {t: G[("ESP", t)] for t in es_years},
               "s80s20": {c: {t: S[(c, t)] for (cc, t) in sorted(S) if cc == c} for c in ("ESP", "EU27")},
               "gini_eu_last": {c: G[(c, last)] for c in members}},
    )


BUILDERS = [europa_arope, europa_transferencias, comunidades_pobreza, comunidades_carencia, edades, gini]
