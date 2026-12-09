"""Tema Turismo (código TU): cuánto pesa frente a Europa, dónde se concentra, de dónde llegan los turistas, cuánto gastan
y la ficha de las viviendas turísticas."""

from collections import defaultdict

from lib import geo, sources
from lib.output import THEMES, chart

from .common import annual, bi, dec, es_num, ordinal_en, pct
from .educacion import NUTS2

THEMES["turismo"] = {"code": "TU", "title": "Turismo"}

FRONTUR_TABLE = 75719   # INE, FRONTUR: turistas internacionales por país de residencia (mensual)
EGATUR_TABLE = 75715    # INE, EGATUR: gasto de los turistas internacionales por país de residencia (mensual)
CPI_TABLE = 24077       # INE, IPC: índice general nacional (mensual)
VTE_TABLE = 39364       # INE, Viviendas turísticas en España (estadística experimental)
VTE_PCT_TABLE = 39365   # INE, porcentaje de viviendas turísticas sobre el total de viviendas

EUROSTAT_TOUR = {"name": "Eurostat, estadísticas de turismo", "license": "CC BY 4.0"}
INE_FRONTUR = {"name": "INE, Movimientos Turísticos en Fronteras (FRONTUR)", "dataset": f"Tabla {FRONTUR_TABLE}",
               "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={FRONTUR_TABLE}", "license": "Reutilización libre citando la fuente"}
INE_EGATUR = {"name": "INE, Encuesta de Gasto Turístico (EGATUR)", "dataset": f"Tabla {EGATUR_TABLE}",
              "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={EGATUR_TABLE}", "license": "Reutilización libre citando la fuente"}
INE_CPI = {"name": "INE, Índice de Precios de Consumo", "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={CPI_TABLE}"}
INE_VTE = {"name": "INE, Viviendas turísticas en España (estadística experimental)", "dataset": f"Tablas {VTE_TABLE} y {VTE_PCT_TABLE}",
           "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={VTE_TABLE}", "license": "Reutilización libre citando la fuente"}

MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre",
             "diciembre"]
MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
             "December"]
SMALL = ("18", "19")   # Ceuta y Melilla: muy pocas plazas turísticas, no protagonizan titulares


def _eu_rank(values: dict, iso3: str = "ESP") -> int:
    return sorted((c for c in values if c != "EU27"), key=lambda c: -values[c]).index(iso3) + 1


# ---------- España frente a Europa ----------

def europa_pernoctaciones():
    """Pernoctaciones de no residentes en alojamientos turísticos de cada país de la UE."""
    raw = sources.eurostat("tour_occ_ninat", unit="NR", nace_r2="I551-I553", c_resid=["FOR", "TOTAL"], sinceTimePeriod="2015")
    years = sorted({r["time"] for r in raw if r["geo"] == "EU27_2020" and r["c_resid"] == "FOR"})
    last = years[-1]
    v = {(geo.from_eurostat(r["geo"]), r["c_resid"], r["time"]): r["value"] for r in raw if geo.from_eurostat(r["geo"])}
    members = [c for c in geo.EU27 if (c, "FOR", last) in v]
    assert len(members) == 27, members
    eu_total = v[("EU27", "FOR", last)]
    assert abs(sum(v[(c, "FOR", last)] for c in members) - eu_total) < 1e6, "la suma de países no cuadra con la UE"
    rows = [{"geo": c, "time": last, "value": round(v[(c, "FOR", last)] / 1e6, 1)} for c in members]
    share = {c: round(100 * v[(c, "FOR", last)] / eu_total, 1) for c in members}
    rank = _eu_rank(share)
    second = sorted(members, key=lambda c: -share[c])[1]
    foreign_share_es = round(100 * v[("ESP", "FOR", last)] / v[("ESP", "TOTAL", last)], 1)
    foreign_share_eu = round(100 * eu_total / v[("EU27", "TOTAL", last)], 1)
    share_2019 = round(100 * v[("ESP", "FOR", "2019")] / v[("EU27", "FOR", "2019")], 1)
    assert rank == 1, rank
    return chart(
        id="tue1-europa-pernoctaciones",
        lens="europa", theme="turismo",
        title=bi(f"España recibe el {dec(share['ESP'], 'es')} % de las noches que los turistas extranjeros pasan en la UE, más que ningún otro país",
                 f"Spain receives {dec(share['ESP'], 'en')}% of the nights foreign tourists spend in the EU, more than any other country"),
        subtitle=bi(f"Pernoctaciones de no residentes en hoteles, campings y apartamentos turísticos, {last}, en millones. "
                    f"{geo.country_name(second, 'es')}: {dec(share[second], 'es')} % del total de la UE",
                    f"Nights spent by non-residents in hotels, campsites and holiday apartments, {last}, in millions. "
                    f"{geo.country_name(second, 'en')}: {dec(share[second], 'en')}% of the EU total"),
        unit=bi("Millones de noches", "Million nights"),
        source={**EUROSTAT_TOUR, "dataset": "tour_occ_ninat",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/tour_occ_ninat/default/table"},
        notes={"es": ["Noches que pasan en alojamientos turísticos de cada país las personas que residen en otro país, incluidos "
                      "los de otros países de la UE. Hoteles, campings y apartamentos y otros alojamientos de corta estancia "
                      "registrados.",
                      "No incluye las viviendas de particulares que se alquilan a turistas a través de plataformas si no "
                      "figuran en los registros de alojamientos turísticos de cada país, ni las estancias en casas de amigos "
                      "o familiares."],
               "en": ["Nights spent in each country's tourist accommodation by people who live in another country, including "
                      "those from other EU countries. Hotels, campsites, holiday apartments and other registered short-stay "
                      "accommodation.",
                      "It does not include private homes rented to tourists through platforms unless they appear in each "
                      "country's registers of tourist accommodation, nor stays with friends or relatives."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"share_eu": share, "share_eu_2019": {"ESP": share_2019}, "rank": rank,
               "foreign_share_of_nights": {"ESP": foreign_share_es, "EU27": foreign_share_eu}},
    )


def europa_ingresos():
    """Ingresos por viajes de la balanza de pagos en % del PIB."""
    bop = sources.eurostat("bop_its6_det", bop_item="SD", stk_flow=["CRE", "DEB"], partner="WRL_REST", currency="MIO_EUR",
                           sinceTimePeriod="2015")
    gdp = sources.eurostat("nama_10_gdp", na_item="B1GQ", unit="CP_MEUR", sinceTimePeriod="2015")
    b = {(geo.from_eurostat(r["geo"]), r["stk_flow"], r["time"]): r["value"] for r in bop if geo.from_eurostat(r["geo"])}
    g = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in gdp if geo.from_eurostat(r["geo"])}
    years = sorted({t for (c, f, t) in b if c == "ESP"})
    last = years[-1]
    members = [c for c in geo.EU27 if (c, "CRE", last) in b and (c, last) in g]
    assert len(members) == 27, members
    share = {c: round(100 * b[(c, "CRE", last)] / g[(c, last)], 1) for c in members}
    # Media de la UE: suma de los ingresos de los 27 entre la suma de su PIB (incluye los viajes entre países de la UE)
    eu = round(100 * sum(b[(c, "CRE", last)] for c in members) / sum(g[(c, last)] for c in members), 1)
    share["EU27"] = eu
    net = {c: round(100 * (b[(c, "CRE", last)] - b[(c, "DEB", last)]) / g[(c, last)], 1) for c in members if (c, "DEB", last) in b}
    rank = _eu_rank(share)
    above = sorted((c for c in members if share[c] > share["ESP"]), key=lambda c: -share[c])
    credits_bn = {c: round(b[(c, "CRE", last)] / 1000, 1) for c in members}
    top_abs = sorted(members, key=lambda c: -credits_bn[c])
    es_series = {t: round(100 * b[("ESP", "CRE", t)] / g[("ESP", t)], 2) for t in years if ("ESP", t) in g}
    big = {c: share[c] for c in ("FRA", "ITA")}
    assert max(big.values()) < 3, big
    rows = [{"geo": c, "time": last, "value": share[c]} for c in [*members, "EU27"]]
    return chart(
        id="tue2-europa-ingresos",
        lens="europa", theme="turismo",
        title=bi(f"Los visitantes extranjeros gastan el equivalente al {dec(share['ESP'], 'es')} % del PIB español; "
                 f"en Francia o Italia, menos del 3 %",
                 f"Foreign visitors spend the equivalent of {dec(share['ESP'], 'en')}% of GDP in Spain; "
                 f"in France or Italy, less than 3%"),
        subtitle=bi(f"Ingresos por viajes de la balanza de pagos, {last}, en % del PIB. España es el {rank}.º de 27; "
                    f"media de la UE: {dec(eu, 'es')} %",
                    f"Travel receipts in the balance of payments, {last}, as % of GDP. Spain ranks {ordinal_en(rank)} of 27; "
                    f"EU average: {dec(eu, 'en')}%"),
        unit=bi("% del PIB", "% of GDP"),
        source={"name": "Eurostat, balanza de pagos y cuentas nacionales", "dataset": "bop_its6_det y nama_10_gdp",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/bop_its6_det/default/table", "license": "CC BY 4.0"},
        notes={"es": ["Ingresos por viajes: lo que gastan en cada país las personas que residen en otro, en viajes de ocio, de "
                      "trabajo o de estudios, incluidas las excursiones de un día, dividido por el PIB del mismo año.",
                      "No es el peso del turismo en la economía: no incluye el gasto de los turistas residentes ni el "
                      "transporte internacional, y no descuenta lo que se importa para atender a los visitantes.",
                      "Media de la UE: ingresos de los 27 países entre la suma de su PIB."],
               "en": ["Travel receipts: what people living in another country spend in each country on leisure, business or "
                      "study trips, including day trips, divided by GDP in the same year.",
                      "It is not tourism's weight in the economy: it excludes spending by resident tourists and international "
                      "transport, and does not subtract what is imported to serve visitors.",
                      "EU average: receipts of the 27 countries divided by the sum of their GDP."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "above_spain": above, "net_pct_gdp": net, "credits_bn_eur": credits_bn, "top_absolute": top_abs[:3],
               "spain_series_pct_gdp": es_series},
    )


# ---------- España por dentro ----------

def _nuts_nights():
    raw = sources.eurostat("tour_occ_nin2", unit="NR", nace_r2="I551-I553", c_resid=["FOR", "TOTAL"], geo=list(NUTS2),
                           sinceTimePeriod="2019")
    v = {(NUTS2[r["geo"]], r["c_resid"], r["time"]): r["value"] for r in raw}
    last = max(t for (c, k, t) in v if c == "ES" and k == "TOTAL")
    assert all((c, k, last) in v for c in NUTS2.values() for k in ("FOR", "TOTAL")), "faltan comunidades"
    return v, last


def comunidades_habitante():
    v, last = _nuts_nights()
    pop = sources.eurostat("demo_r_d2jan", sex="T", age="TOTAL", geo=list(NUTS2), sinceTimePeriod="2024")
    p = {(NUTS2[r["geo"]], r["time"]): r["value"] for r in pop}
    pyear = last if ("ES", last) in p else max(t for (c, t) in p if c == "ES")
    per = {c: round(v[(c, "TOTAL", last)] / p[(c, pyear)], 1) for c in NUTS2.values()}
    main = [c for c in per if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=per.get), min(main, key=per.get)
    nights_m = {c: round(v[(c, "TOTAL", last)] / 1e6, 1) for c in NUTS2.values()}
    share_nights = {c: round(100 * v[(c, "TOTAL", last)] / v[("ES", "TOTAL", last)], 1) for c in NUTS2.values() if c != "ES"}
    share_pop = {c: round(100 * p[(c, pyear)] / p[("ES", pyear)], 1) for c in NUTS2.values() if c != "ES"}
    change_2019 = {c: pct(v[(c, "TOTAL", "2019")], v[(c, "TOTAL", last)]) for c in NUTS2.values()}
    rows = [{"geo": c, "time": last, "value": per[c]} for c in NUTS2.values()]
    return chart(
        id="tud1-comunidades-habitante",
        lens="dentro", theme="turismo",
        title=bi(f"{geo.ccaa_name(hi, 'es')} recibe {es_num(per[hi])} noches de turistas al año por habitante; "
                 f"{geo.ccaa_name(lo, 'es')}, {es_num(per[lo])}",
                 f"The {geo.ccaa_name(hi, 'en')} receive {es_num(per[hi])} tourist nights a year per inhabitant; "
                 f"{geo.ccaa_name(lo, 'en')}, {es_num(per[lo])}"),
        subtitle=bi(f"Pernoctaciones en hoteles, campings y apartamentos turísticos por habitante, {last}. "
                    f"España: {dec(per['ES'], 'es')}",
                    f"Nights spent in hotels, campsites and holiday apartments per inhabitant, {last}. "
                    f"Spain: {dec(per['ES'], 'en')}"),
        unit=bi("Noches por habitante", "Nights per inhabitant"),
        source={**EUROSTAT_TOUR, "dataset": "tour_occ_nin2 y demo_r_d2jan",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/tour_occ_nin2/default/table"},
        notes={"es": [f"Noches que pasan los turistas, residentes en España o no, en los alojamientos turísticos registrados de "
                      f"cada comunidad, divididas por su población a 1 de enero de {pyear}.",
                      "No incluye las viviendas turísticas que no figuran en los registros de alojamientos ni las estancias "
                      "en segundas residencias o casas de familiares. Mide presión turística, no gasto.",
                      "Ceuta y Melilla tienen muy pocas plazas turísticas."],
               "en": [f"Nights spent by tourists, whether resident in Spain or not, in each region's registered tourist "
                      f"accommodation, divided by its population on 1 January {pyear}.",
                      "It does not include holiday homes that are not in accommodation registers, nor stays in second homes or "
                      "with relatives. It measures tourist pressure, not spending.",
                      "Ceuta and Melilla have very few tourist beds."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"nights_million": nights_m, "share_nights": share_nights, "share_population": share_pop,
               "change_since_2019": change_2019, "population_year": pyear},
    )


def comunidades_extranjeros():
    v, last = _nuts_nights()
    share = {c: round(100 * v[(c, "FOR", last)] / v[(c, "TOTAL", last)], 1) for c in NUTS2.values()}
    main = [c for c in share if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=share.get), min(main, key=share.get)
    # Reparto de las noches de extranjeros y de residentes entre comunidades
    for_dist = {c: round(100 * v[(c, "FOR", last)] / v[("ES", "FOR", last)], 1) for c in NUTS2.values() if c != "ES"}
    dom = {c: v[(c, "TOTAL", last)] - v[(c, "FOR", last)] for c in NUTS2.values()}
    dom_dist = {c: round(100 * dom[c] / dom["ES"], 1) for c in NUTS2.values() if c != "ES"}
    rows = [{"geo": c, "time": last, "value": share[c]} for c in NUTS2.values()]
    return chart(
        id="tud2-comunidades-extranjeros",
        lens="dentro", theme="turismo",
        title=bi(f"En {geo.ccaa_name(hi, 'es')}, el {es_num(share[hi])} % de las noches de turistas son de extranjeros; "
                 f"en {geo.ccaa_name(lo, 'es')}, el {es_num(share[lo])} %",
                 f"In the {geo.ccaa_name(hi, 'en')}, {es_num(share[hi])}% of tourist nights are spent by foreigners; "
                 f"in {geo.ccaa_name(lo, 'en')}, {es_num(share[lo])}%"),
        subtitle=bi(f"Pernoctaciones de no residentes en España sobre el total, en hoteles, campings y apartamentos turísticos, "
                    f"{last}, en %. España: {dec(share['ES'], 'es')} %",
                    f"Nights spent by non-residents of Spain as a share of the total, in hotels, campsites and holiday "
                    f"apartments, {last}, in %. Spain: {dec(share['ES'], 'en')}%"),
        unit=bi("% de las noches", "% of nights"),
        source={**EUROSTAT_TOUR, "dataset": "tour_occ_nin2",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/tour_occ_nin2/default/table"},
        notes={"es": ["Parte de las noches en alojamientos turísticos registrados que pasan personas que no residen en España. "
                      "El resto son de residentes en España, de la misma comunidad o de otra.",
                      "Se clasifica por el país de residencia, no por la nacionalidad."],
               "en": ["Share of nights in registered tourist accommodation spent by people who do not live in Spain. The rest "
                      "are spent by residents of Spain, from the same region or another.",
                      "Classified by country of residence, not nationality."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"foreign_nights_distribution": for_dist, "resident_nights_distribution": dom_dist},
    )


# ---------- España en el tiempo ----------

ORIGIN = {"Reino Unido": "uk", "Alemania": "de", "Francia": "fr",
          "Estados Unidos de América": "fuera", "Resto América": "fuera", "Resto del Mundo": "fuera"}
GROUPS = {
    "uk": bi("Reino Unido", "United Kingdom"),
    "de": bi("Alemania", "Germany"),
    "fr": bi("Francia", "France"),
    "europa": bi("Resto de Europa", "Rest of Europe"),
    "fuera": bi("Fuera de Europa", "Outside Europe"),
}
SHORT = {"uk": bi("R. Unido", "UK"), "de": bi("Alemania", "Germany"), "fr": bi("Francia", "France"),
         "europa": bi("Resto Europa", "Rest Europe"), "fuera": bi("Fuera Europa", "Outside Europe")}


def _frontur():
    raw = [r for r in sources.ine_table(FRONTUR_TABLE) if r["series"].endswith("Turista. Dato base. Total Nacional")]
    by = defaultdict(dict)
    for r in raw:
        by[r["series"].split(".")[0]][r["period"]] = r["value"]
    return by


def origen():
    by = _frontur()
    total = by.pop("Total")
    years = sorted({int(p[:4]) for p in total})
    full = [y for y in years if all(f"{y}-{m:02d}" in total for m in range(1, 13))]
    groups = defaultdict(lambda: defaultdict(float))
    for c, s in by.items():
        g = ORIGIN.get(c, "europa")   # el resto son países o grupos europeos (Rusia y Suiza se agrupan con el resto desde 2022 y 2026)
        for p, val in s.items():
            groups[g][int(p[:4])] += val if int(p[:4]) in full else 0
    for y in full:   # la suma de los grupos cuadra con el total (en 2020 el INE no publica algunos países en junio, julio y agosto)
        t = sum(total[f"{y}-{m:02d}"] for m in range(1, 13))
        assert abs(sum(groups[g][y] for g in GROUPS) - t) < 0.005 * t, y
    BASE, last = 2019, full[-1]
    rows = [{"time": str(y), "series": g, "value": round(100 * groups[g][y] / groups[g][BASE], 1),
             "tourists": round(groups[g][y])} for g in GROUPS for y in full if y >= 2016]
    change = {g: pct(groups[g][BASE], groups[g][last]) for g in GROUPS}
    tot = {y: sum(groups[g][y] for g in GROUPS) for y in full}
    added = {g: round((groups[g][last] - groups[g][BASE]) / 1e6, 2) for g in GROUPS}
    share = {str(y): {g: round(100 * groups[g][y] / tot[y], 1) for g in GROUPS} for y in (2016, BASE, last)}
    # Estacionalidad: parte de las llegadas de junio a septiembre
    summer = {str(y): round(100 * sum(total[f"{y}-{m:02d}"] for m in (6, 7, 8, 9)) / tot[y], 1) for y in full}
    # Año en curso: enero hasta el último mes publicado, frente a los mismos meses del año anterior
    cy = max(years)
    lm = max(int(p[5:]) for p in total if p.startswith(str(cy)))
    ytd = sum(total[f"{cy}-{m:02d}"] for m in range(1, lm + 1))
    ytd_prev = sum(total[f"{cy - 1}-{m:02d}"] for m in range(1, lm + 1))
    assert change["uk"] < change["fuera"] and change["de"] < change["fuera"], change
    return chart(
        id="tut1-origen",
        lens="tiempo", theme="turismo",
        title=bi(f"Desde {BASE}, los turistas británicos aumentan un {es_num(change['uk'])} % y los alemanes, un "
                 f"{es_num(change['de'])} %; los de fuera de Europa, un {es_num(change['fuera'])} %",
                 f"Since {BASE}, British tourists have increased by {es_num(change['uk'])}% and Germans by "
                 f"{es_num(change['de'])}%; those from outside Europe, by {es_num(change['fuera'])}%"),
        subtitle=bi(f"Turistas internacionales que llegan a España por país de residencia, índice {BASE} = 100, 2016-{last}. "
                    f"En total, {dec(tot[last] / 1e6, 'es')} millones en {last}",
                    f"International tourists arriving in Spain by country of residence, index {BASE} = 100, 2016-{last}. "
                    f"In total, {dec(tot[last] / 1e6, 'en')} million in {last}"),
        unit=bi(f"Índice ({BASE} = 100)", f"Index ({BASE} = 100)"),
        source=INE_FRONTUR,
        notes={"es": ["Turistas: visitantes que residen fuera de España y pasan al menos una noche. Se clasifican por país de "
                      "residencia, no por nacionalidad.",
                      "«Resto de Europa» incluye a los demás países europeos que el INE publica por separado (Italia, Países "
                      "Bajos, Portugal, Bélgica, Irlanda, países nórdicos y Suiza) y al resto de Europa. «Fuera de Europa»: "
                      "Estados Unidos, resto de América y resto del mundo.",
                      "En 2020 y 2021 las llegadas se hundieron por la pandemia."],
               "en": ["Tourists: visitors who live outside Spain and stay at least one night. They are classified by country of "
                      "residence, not nationality.",
                      "«Rest of Europe» includes the other European countries that INE publishes separately (Italy, the "
                      "Netherlands, Portugal, Belgium, Ireland, the Nordic countries and Switzerland) and the rest of Europe. "
                      "«Outside Europe»: the United States, the rest of the Americas and the rest of the world.",
                      "In 2020 and 2021 arrivals collapsed because of the pandemic."]},
        rows=rows,
        extra={"dimensions": {"series": GROUPS}, "short_labels": SHORT,
               "ref_line": {"value": 100, "label": bi(str(BASE), str(BASE))},
               "change_since_2019": change, "added_million": added, "total_million": {str(y): round(t / 1e6, 2) for y, t in tot.items()},
               "share": share, "summer_share": summer,
               "ytd": {"year": cy, "last_month": lm, "tourists": round(ytd), "previous": round(ytd_prev), "change": pct(ytd_prev, ytd)}},
    )


def gasto():
    eg = [r for r in sources.ine_table(EGATUR_TABLE) if r["series"] == "Total. Turista. Gasto total. Total Nacional. Dato base"]
    spend = annual(eg)   # millones de euros al mes, media anual
    by = _frontur()
    tour = annual([{"year": int(p[:4]), "period": p, "value": v} for p, v in by["Total"].items()])
    cpi = annual([r for r in sources.ine_table(CPI_TABLE) if r["series"] == "Nacional. Índice general. Índice"])
    years = sorted(y for y in set(spend) & set(tour) & set(cpi) if y >= 2016)
    BASE, last = 2019, years[-1]
    nominal = {y: spend[y] * 12 for y in years}
    real = {y: nominal[y] * cpi[last] / cpi[y] for y in years}
    n = {y: tour[y] * 12 for y in years}
    idx = lambda s, y: round(100 * s[y] / s[BASE], 1)
    rows = [{"time": str(y), "series": k, "value": idx(s, y)} for k, s in (("nominal", nominal), ("real", real), ("turistas", n))
            for y in years]
    ch_nom, ch_real, ch_n = pct(nominal[BASE], nominal[last]), pct(real[BASE], real[last]), pct(n[BASE], n[last])
    per_tourist_real = pct(real[BASE] / n[BASE], real[last] / n[last])
    cpi_change = pct(cpi[BASE], cpi[last])
    # Duración y gasto diario (media anual de los datos mensuales ponderada por turistas: aproximación con el total)
    dur = annual([r for r in sources.ine_table(EGATUR_TABLE)
                  if r["series"] == "Total. Turista. Duración media de los viajes. Total Nacional. Dato base"])
    daily = annual([r for r in sources.ine_table(EGATUR_TABLE)
                    if r["series"] == "Total. Turista. Gasto medio diario por persona. Total Nacional. Dato base"])
    return chart(
        id="tut2-gasto",
        lens="tiempo", theme="turismo",
        title=bi(f"El gasto de los turistas extranjeros ha crecido un {dec(ch_nom, 'es')} % desde {BASE}; descontada la "
                 f"inflación, un {dec(ch_real, 'es')} %",
                 f"Foreign tourists' spending has grown by {dec(ch_nom, 'en')}% since {BASE}; adjusted for inflation, "
                 f"by {dec(ch_real, 'en')}%"),
        subtitle=bi(f"Gasto total de los turistas internacionales en euros corrientes y en euros de {last}, y número de turistas, "
                    f"índice {BASE} = 100, 2016-{last}",
                    f"Total spending by international tourists in current euros and in {last} euros, and number of tourists, "
                    f"index {BASE} = 100, 2016-{last}"),
        unit=bi(f"Índice ({BASE} = 100)", f"Index ({BASE} = 100)"),
        source={**INE_EGATUR, "also": [INE_FRONTUR, INE_CPI]},
        notes={"es": ["Gasto de los turistas internacionales durante su viaje a España, incluido el transporte internacional "
                      "y los paquetes turísticos, suma de los datos mensuales.",
                      f"Euros de {last}: gasto deflactado con el IPC general de España. Los precios que pagan los turistas "
                      "(hoteles, restaurantes, vuelos) pueden haber subido más o menos que el IPC.",
                      "En 2020 y 2021 el gasto y las llegadas se hundieron por la pandemia."],
               "en": ["Spending by international tourists during their trip to Spain, including international transport and "
                      "package holidays, sum of the monthly data.",
                      f"{last} euros: spending deflated with Spain's general CPI. The prices tourists pay (hotels, restaurants, "
                      "flights) may have risen more or less than the CPI.",
                      "In 2020 and 2021 spending and arrivals collapsed because of the pandemic."]},
        rows=rows,
        extra={"dimensions": {"series": {"nominal": bi("Gasto (euros corrientes)", "Spending (current euros)"),
                                         "real": bi(f"Gasto (euros de {last})", f"Spending ({last} euros)"),
                                         "turistas": bi("Turistas", "Tourists")}},
               "short_labels": {"nominal": bi("Gasto", "Spending"), "real": bi("Gasto real", "Real spending"),
                                "turistas": bi("Turistas", "Tourists")},
               "ref_line": {"value": 100, "label": bi(str(BASE), str(BASE))},
               "spending_bn": {str(y): round(nominal[y] / 1000, 1) for y in years},
               "tourists_change": ch_n, "real_per_tourist_change": per_tourist_real, "cpi_change": cpi_change,
               "avg_stay_days": {str(y): round(dur[y], 2) for y in (BASE, last) if y in dur},
               "daily_spend_eur": {str(y): round(daily[y], 1) for y in (BASE, last) if y in daily}},
    )


VTE_CCAA = {"Total Nacional": "ES", "Andalucía": "01", "Aragón": "02", "Asturias, Principado de": "03", "Balears, Illes": "04",
            "Canarias": "05", "Cantabria": "06", "Castilla y León": "07", "Castilla - La Mancha": "08", "Cataluña": "09",
            "Comunitat Valenciana": "10", "Extremadura": "11", "Galicia": "12", "Madrid, Comunidad de": "13",
            "Murcia, Región de": "14", "Navarra, Comunidad Foral de": "15", "País Vasco": "16", "Rioja, La": "17",
            "Ceuta": "18", "Melilla": "19"}


def _vte(table: int, measure: str) -> dict:
    out = {}
    for r in sources.ine_table(table):
        name, _, rest = r["series"].partition(". ")
        if name in VTE_CCAA and rest.startswith(measure):
            out.setdefault((VTE_CCAA[name], r["period"]), r["value"])   # Cantabria, La Rioja...: comunidad y provincia coinciden
    return out


def _mtime(p: str) -> str:
    y, m = int(p[:4]), int(p[5:])
    return str(round(y + (m - 1) / 12, 2)).removesuffix(".0")


def viviendas_turisticas():
    n = _vte(VTE_TABLE, "Viviendas turísticas. Dato base")
    share = _vte(VTE_PCT_TABLE, "Porcentaje de viviendas turísticas")
    periods = sorted(p for (c, p) in n if c == "ES")
    last = periods[-1]
    prev = f"{int(last[:4]) - 1}{last[4:]}"   # mismo mes del año anterior
    assert prev in periods, (last, prev)
    peak = max(periods, key=lambda p: n[("ES", p)])
    rows = [{"time": _mtime(p), "series": "viviendas", "value": round(n[("ES", p)] / 1000, 1), "homes": round(n[("ES", p)])}
            for p in periods]
    lab = lambda p: bi(f"{MONTHS_ES[int(p[5:]) - 1].capitalize()} de {p[:4]}", f"{MONTHS_EN[int(p[5:]) - 1]} {p[:4]}")
    ch = pct(n[("ES", prev)], n[("ES", last)])
    ch_peak = pct(n[("ES", peak)], n[("ES", last)])
    codes = [c for c in VTE_CCAA.values() if c != "ES"]
    ch_ccaa = {c: pct(n[(c, prev)], n[(c, last)]) for c in codes if (c, prev) in n and (c, last) in n}
    falls = sum(1 for c in ch_ccaa if ch_ccaa[c] < 0)
    share_last = {c: share.get((c, last)) for c in [*codes, "ES"] if (c, last) in share}
    lm_es, lm_en = MONTHS_ES[int(last[5:]) - 1], MONTHS_EN[int(last[5:]) - 1]
    events = [
        {"time": 2025.25, "label": bi("Nuevas viviendas turísticas: permiso de la comunidad de vecinos (abril de 2025)",
                                      "New holiday lets: residents' association approval (April 2025)")},
        {"time": 2025.5, "label": bi("Registro único obligatorio para anunciarse (julio de 2025)",
                                     "Single register required to advertise (July 2025)")},
    ]
    return chart(
        id="tut3-viviendas-turisticas",
        lens="tiempo", theme="turismo",
        title=bi(f"Las viviendas turísticas anunciadas caen un {es_num(-ch)} % en un año, hasta {es_num(n[('ES', last)] / 1000)}.000",
                 f"Advertised holiday lets fall by {es_num(-ch)}% in a year, to {es_num(n[('ES', last)] / 1000)},000"),
        subtitle=bi(f"Viviendas turísticas anunciadas en las principales plataformas, en miles, de agosto de {periods[0][:4]} a "
                    f"{lm_es} de {last[:4]}. Máximo: {lab(peak)['es'].lower()}",
                    f"Holiday lets advertised on the main platforms, in thousands, August {periods[0][:4]} to {lm_en} "
                    f"{last[:4]}. Peak: {lab(peak)['en']}"),
        unit=bi("Miles de viviendas", "Thousand homes"),
        source=INE_VTE,
        notes={"es": ["Estadística experimental del INE: cuenta las viviendas que se anuncian para alquiler turístico en las "
                      "principales plataformas en línea, eliminando los anuncios repetidos, en una fecha de cada medición.",
                      "Las mediciones no son siempre del mismo mes (agosto y febrero hasta 2024; desde entonces, noviembre y "
                      "mayo) y el turismo tiene temporadas: compárense meses iguales.",
                      "Una vivienda puede dejar de anunciarse sin dejar de alquilarse a turistas, por ejemplo si se alquila "
                      "por otros canales."],
               "en": ["INE experimental statistic: it counts homes advertised for holiday rental on the main online platforms, "
                      "removing duplicate listings, on one date in each measurement.",
                      "Measurements are not always taken in the same month (August and February until 2024; since then, "
                      "November and May) and tourism is seasonal: compare like months.",
                      "A home may stop being advertised without ceasing to be let to tourists, for example if it is let through "
                      "other channels."]},
        rows=rows,
        extra={"dimensions": {"series": {"viviendas": bi("Viviendas turísticas", "Holiday lets")}},
               "short_labels": {"viviendas": bi("Viviendas", "Homes")},
               "time_labels": {_mtime(p): lab(p) for p in periods}, "events": events,
               "last": last, "previous": prev, "peak": peak, "change_year": ch, "change_from_peak": ch_peak,
               "change_year_ccaa": ch_ccaa, "ccaa_falling": falls, "ccaa_count": len(ch_ccaa),
               "share_of_dwellings_last": share_last,
               "homes": {p: round(n[("ES", p)]) for p in periods}},
    )


BUILDERS = [europa_pernoctaciones, europa_ingresos, comunidades_habitante, comunidades_extranjeros, origen, gasto,
            viviendas_turisticas]
