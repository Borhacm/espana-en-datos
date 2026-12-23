"""Tema Ciencia e I+D (código CI): cuántos investigadores tiene España frente a Europa y dónde trabajan, cuánto se gasta en
I+D en cada comunidad y quién lo ejecuta, cómo evolucionó el gasto real desde la crisis de 2008 y quién lo paga.

El gasto en I+D en % del PIB, España frente a la UE, ya está en el tema Productividad (prt2-id): aquí no se repite."""

from lib import geo, sources
from lib.output import THEMES, chart

from .common import bi, dec, es_num, ordinal_en, pct
from .educacion import NUTS2

THEMES["ciencia"] = {"code": "CI", "title": "Ciencia e I+D"}

EUROSTAT_RD = {"name": "Eurostat, estadísticas de I+D", "license": "CC BY 4.0"}
SMALL = ("18", "19")   # Ceuta y Melilla: muy poco gasto en I+D, no protagonizan titulares
SECTORS = {
    "BES": bi("Empresas", "Businesses"),
    "HES": bi("Universidades", "Universities"),
    "GOV": bi("Administraciones públicas", "Government"),
    "PNP": bi("Instituciones sin fines de lucro", "Non-profit institutions"),
}


def _src(dataset: str) -> dict:
    return {**EUROSTAT_RD, "dataset": dataset, "url": f"https://ec.europa.eu/eurostat/databrowser/view/{dataset}/default/table"}


def _art(code: str, lang: str) -> str:
    """Nombre de la comunidad con artículo cuando lo lleva en una frase («el País Vasco», «the Canary Islands»)."""
    name = geo.ccaa_name(code, lang)
    if lang == "es":
        return "el País Vasco" if code == "16" else name
    return f"the {name}" if code in ("04", "05", "10", "16") else name


def _is_eu(c: str | None) -> bool:
    return bool(c) and (c == "EU27" or c in geo.EU27)


# ---------- España frente a Europa ----------

def europa_investigadores():
    """Investigadores en equivalencia a jornada completa por cada cien ocupados, países de la UE."""
    raw = sources.eurostat("rd_p_perslf", prof_pos="RSE", sex="T", sectperf="TOTAL", unit="PC_EMP_FTE", sinceTimePeriod="2015")
    v = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in raw if _is_eu(geo.from_eurostat(r["geo"]))}
    # Último año con España, la UE y al menos 26 de los 27 países
    last = max(t for (c, t) in v if c == "ESP" and ("EU27", t) in v and sum((m, t) in v for m in geo.EU27) >= 26)
    members = [c for c in geo.EU27 if (c, last) in v]
    missing = [c for c in geo.EU27 if c not in members]
    per1000 = {c: round(10 * v[(c, last)], 1) for c in [*members, "EU27"]}
    rank = 1 + sum(1 for c in members if v[(c, last)] > v[("ESP", last)])
    above = sum(1 for c in members if v[(c, last)] > v[("ESP", last)])
    series = {c: {t: round(10 * v[(c, t)], 1) for t in ("2015", "2019", last) if (c, t) in v} for c in ("ESP", "EU27")}
    assert per1000["ESP"] < per1000["EU27"], per1000
    # Gasto por investigador (PPS) en el último año común
    gerd = sources.eurostat("rd_e_gerdtot", unit="MIO_PPS", sectperf="TOTAL", geo=["ES", "EU27_2020"], sinceTimePeriod="2019")
    fte = sources.eurostat("rd_p_persocc", prof_pos="RSE", sex="T", sectperf="TOTAL", unit="FTE", geo=["ES", "EU27_2020"],
                           sinceTimePeriod="2019")
    g = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in gerd}
    f = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in fte}
    py = max(t for (c, t) in g if all((x, t) in g and (x, t) in f for x in ("ESP", "EU27")))
    per_res = {c: round(1000 * g[(c, py)] / f[(c, py)]) for c in ("ESP", "EU27")}   # miles de PPS por investigador
    rows = [{"geo": c, "time": last, "value": per1000[c]} for c in [*members, "EU27"]]
    return chart(
        id="cie1-europa-investigadores",
        lens="europa", theme="ciencia",
        title=bi(f"España tiene {dec(per1000['ESP'], 'es')} investigadores por cada mil ocupados; la UE, {dec(per1000['EU27'], 'es')}",
                 f"Spain has {dec(per1000['ESP'], 'en')} researchers per thousand people in work; the EU, "
                 f"{dec(per1000['EU27'], 'en')}"),
        subtitle=bi(f"Investigadores en equivalencia a jornada completa por cada mil ocupados, {last}. España es la "
                    f"{rank}.ª de {len(members)}",
                    f"Researchers in full-time equivalents per thousand people in employment, {last}. Spain ranks "
                    f"{ordinal_en(rank)} of {len(members)}"),
        unit=bi("investigadores por mil ocupados", "researchers per thousand employed"),
        source=_src("rd_p_perslf"),
        notes={"es": ["Personas que se dedican a crear conocimiento nuevo en empresas, universidades, administraciones e "
                      "instituciones sin fines de lucro, contadas en jornadas completas (dos investigadores a media jornada "
                      "cuentan como uno), por cada mil ocupados. No incluye a técnicos ni a personal de apoyo.",
                      f"Los datos de {last} son provisionales o estimados en varios países."
                      + (f" Sin dato de {last}: {', '.join(geo.country_name(c, 'es') for c in missing)}." if missing else "")],
               "en": ["People engaged in creating new knowledge in businesses, universities, government and non-profit "
                      "institutions, counted in full-time equivalents (two half-time researchers count as one), per thousand "
                      "people in employment. It excludes technicians and support staff.",
                      f"Data for {last} are provisional or estimated in several countries."
                      + (f" No data for {last}: {', '.join(geo.country_name(c, 'en') for c in missing)}." if missing else "")]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "countries_above": above, "series": series,
               "spend_per_researcher_kpps": {"year": py, **per_res}},
    )


def europa_sectores():
    """Dónde trabajan los investigadores: reparto por sector, España frente a la UE."""
    raw = sources.eurostat("rd_p_persocc", prof_pos="RSE", sex=["T", "F"], unit=["FTE", "HC"], geo=["ES", "EU27_2020"],
                           sinceTimePeriod="2015")
    v = {(geo.from_eurostat(r["geo"]), r["unit"], r["sex"], r["sectperf"], r["time"]): r["value"] for r in raw}
    sec = [*SECTORS, "TOTAL"]
    year = max(t for (c, u, s, k, t) in v if c == "EU27" and u == "FTE" and s == "T"
               and all(("EU27", "FTE", "T", x, t) in v and ("ESP", "FTE", "T", x, t) in v for x in sec))
    share = {c: {k: round(100 * v[(c, "FTE", "T", k, year)] / v[(c, "FTE", "T", "TOTAL", year)], 1) for k in SECTORS}
             for c in ("ESP", "EU27")}
    for c in share:   # los sectores suman el total
        assert abs(sum(v[(c, "FTE", "T", k, year)] for k in SECTORS) - v[(c, "FTE", "T", "TOTAL", year)]) < 5, c
    assert share["ESP"]["BES"] < share["EU27"]["BES"] and share["ESP"]["HES"] > share["EU27"]["HES"], share
    # Mujeres entre los investigadores (personas físicas), último año con dato
    wy = {c: max(t for (cc, u, s, k, t) in v if cc == c and u == "HC" and s == "F" and k == "TOTAL") for c in ("ESP", "EU27")}
    women = {c: {"year": wy[c], "value": round(100 * v[(c, "HC", "F", "TOTAL", wy[c])] / v[(c, "HC", "T", "TOTAL", wy[c])], 1)}
             for c in ("ESP", "EU27")}
    # Investigadores en España: total y en empresas, desde 2015
    es_total = {t: v[("ESP", "FTE", "T", "TOTAL", t)] for t in ("2015", "2019", year)}
    es_bes = {t: v[("ESP", "FTE", "T", "BES", t)] for t in ("2015", "2019", year)}
    rows = [{"geo": k, "time": t, "value": share[c][k]} for k in SECTORS for t, c in (("0-ue", "EU27"), ("1-espana", "ESP"))]
    return chart(
        id="cie2-europa-sectores",
        lens="europa", theme="ciencia",
        title=bi(f"El {dec(share['ESP']['BES'], 'es')} % de los investigadores españoles trabaja en empresas; en la UE, el "
                 f"{dec(share['EU27']['BES'], 'es')} %",
                 f"{dec(share['ESP']['BES'], 'en')}% of Spanish researchers work in businesses; in the EU, "
                 f"{dec(share['EU27']['BES'], 'en')}%"),
        subtitle=bi(f"Investigadores por sector en el que trabajan, {year}, en % del total, en equivalencia a jornada completa. "
                    f"Punto hueco: media de la UE; punto lleno: España",
                    f"Researchers by the sector they work in, {year}, as % of the total, in full-time equivalents. "
                    f"Hollow dot: EU average; solid dot: Spain"),
        unit=bi("% de los investigadores", "% of researchers"),
        source=_src("rd_p_persocc"),
        notes={"es": ["Reparto de los investigadores, en jornadas completas, según el sector en el que hacen la investigación. "
                      "Universidades incluye los hospitales universitarios; administraciones, los organismos públicos de "
                      "investigación como el CSIC.",
                      f"Los porcentajes están redondeados a un decimal. Datos de {year}, el último año con todos los sectores "
                      f"de la UE."],
               "en": ["Breakdown of researchers, in full-time equivalents, by the sector in which they carry out research. "
                      "Universities include university hospitals; government includes public research bodies such as CSIC, "
                      "Spain's national research council.",
                      f"Percentages are rounded to one decimal place. Data for {year}, the latest year with all EU sectors."]},
        rows=rows,
        geos={k: {**label, "aggregate": True} for k, label in SECTORS.items()},
        extra={"dimensions": {"time": {"0-ue": bi("Media de la UE", "EU average"), "1-espana": bi("España", "Spain")}},
               "year": year, "shares": share, "women_share_hc": women,
               "researchers_fte_es": {t: round(x) for t, x in es_total.items()},
               "researchers_fte_es_business": {t: round(x) for t, x in es_bes.items()}},
    )


# ---------- España por dentro ----------

def _regional(units, years=None):
    raw = sources.eurostat("rd_e_gerdreg", unit=units, geo=list(NUTS2), sinceTimePeriod="2008")
    return {(NUTS2[r["geo"]], r["sectperf"], r["unit"], r["time"]): r["value"] for r in raw}


def comunidades_habitante():
    v = _regional(["EUR_HAB", "MIO_EUR", "PC_GDP"])
    last = max(t for (c, s, u, t) in v if c == "13" and u == "EUR_HAB")   # último año con datos por comunidad
    codes = sorted(c for c in set(NUTS2.values()) if (c, "TOTAL", "EUR_HAB", last) in v)
    assert len(codes) == 20, codes
    per = {c: round(v[(c, "TOTAL", "EUR_HAB", last)]) for c in codes}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=per.get), min(main, key=per.get)
    # Reparto del gasto y de la población entre comunidades
    spend = {c: v[(c, "TOTAL", "MIO_EUR", last)] for c in codes}
    pop = {c: spend[c] * 1e6 / v[(c, "TOTAL", "EUR_HAB", last)] for c in codes}
    regions = [c for c in codes if c != "ES"]
    share_spend = {c: round(100 * spend[c] / sum(spend[r] for r in regions), 1) for c in regions}
    share_pop = {c: round(100 * pop[c] / sum(pop[r] for r in regions), 1) for c in regions}
    above = sorted((c for c in main if per[c] > per["ES"]), key=lambda c: -per[c])
    rows = [{"geo": c, "time": last, "value": per[c]} for c in codes]
    return chart(
        id="cid1-comunidades-habitante",
        lens="dentro", theme="ciencia",
        title=bi(f"{_art(hi, 'es')[0].upper()}{_art(hi, 'es')[1:]} gasta en I+D {es_num(per[hi])} euros por habitante; "
                 f"{_art(lo, 'es')}, {es_num(per[lo])}",
                 f"{_art(hi, 'en')[0].upper()}{_art(hi, 'en')[1:]} spends {es_num(per[hi])} euros per person on R&D; "
                 f"{_art(lo, 'en')}, {es_num(per[lo])}"),
        subtitle=bi(f"Gasto en I+D por habitante, {last}, en euros. España: {es_num(per['ES'])} euros",
                    f"R&D spending per person, {last}, in euros. Spain: {es_num(per['ES'])} euros"),
        unit=bi("euros por habitante", "euros per person"),
        source=_src("rd_e_gerdreg"),
        notes={"es": ["Gasto en I+D que ejecutan en cada comunidad las empresas, las universidades, las administraciones y las "
                      "instituciones sin fines de lucro, dividido por su población. Se asigna a la comunidad donde se hace la "
                      "investigación, no a la que la paga.",
                      "Datos de la Estadística sobre Actividades de I+D del INE, publicados por Eurostat. Ceuta y Melilla "
                      "apenas tienen gasto en I+D."],
               "en": ["R&D spending carried out in each region by businesses, universities, government and non-profit "
                      "institutions, divided by its population. It is assigned to the region where the research is done, not "
                      "the one that pays for it.",
                      "Data from INE's R&D Activities Statistics, published by Eurostat. Ceuta and Melilla have hardly any R&D "
                      "spending."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"spend_share": share_spend, "population_share": share_pop, "above_spain": above,
               "spend_mio_eur": {c: round(spend[c]) for c in codes}},
    )


def comunidades_empresas():
    v = _regional(["MIO_EUR"])
    last = max(t for (c, s, u, t) in v if c == "13" and s == "BES")   # último año con datos por comunidad
    BASE = "2008"
    share = {c: round(100 * v[(c, "BES", "MIO_EUR", last)] / v[(c, "TOTAL", "MIO_EUR", last)], 1)
             for c in set(NUTS2.values()) if (c, "BES", "MIO_EUR", last) in v and v.get((c, "TOTAL", "MIO_EUR", last))}
    codes = sorted(share)
    assert len(codes) == 18 and not set(SMALL) & set(codes), codes   # Eurostat no publica la parte de las empresas en Ceuta y Melilla
    share_base = {c: round(100 * v[(c, "BES", "MIO_EUR", BASE)] / v[(c, "TOTAL", "MIO_EUR", BASE)], 1) for c in codes}
    main = [c for c in codes if c != "ES"]
    hi, lo = max(main, key=share.get), min(main, key=share.get)
    over_half = sorted((c for c in main if share[c] > 50), key=lambda c: -share[c])
    gov = {c: round(100 * v[(c, "GOV", "MIO_EUR", last)] / v[(c, "TOTAL", "MIO_EUR", last)], 1)
           for c in codes if (c, "GOV", "MIO_EUR", last) in v}
    rows = [{"geo": c, "time": last, "value": share[c]} for c in codes]
    return chart(
        id="cid2-comunidades-empresas",
        lens="dentro", theme="ciencia",
        title=bi(f"Las empresas hacen el {dec(share[hi], 'es')} % de la I+D en {_art(hi, 'es')} y el "
                 f"{dec(share[lo], 'es')} % en {_art(lo, 'es')}",
                 f"Businesses carry out {dec(share[hi], 'en')}% of R&D in {_art(hi, 'en')} and "
                 f"{dec(share[lo], 'en')}% in {_art(lo, 'en')}"),
        subtitle=bi(f"Parte del gasto en I+D de cada comunidad que ejecutan las empresas, {last}, en %. España: "
                    f"{dec(share['ES'], 'es')} %",
                    f"Share of each region's R&D spending carried out by businesses, {last}, in %. Spain: "
                    f"{dec(share['ES'], 'en')}%"),
        unit=bi("% del gasto en I+D", "% of R&D spending"),
        source=_src("rd_e_gerdreg"),
        notes={"es": ["Gasto en I+D que hacen las empresas en cada comunidad, en % de todo el gasto en I+D de la comunidad. El "
                      "resto lo hacen universidades, administraciones e instituciones sin fines de lucro.",
                      "Mide quién hace la investigación, no quién la paga: una empresa que investiga con una subvención "
                      "pública cuenta como empresa. Eurostat no publica el dato de Ceuta y Melilla."],
               "en": ["R&D spending by businesses in each region, as % of all the region's R&D spending. The rest is done by "
                      "universities, government and non-profit institutions.",
                      "It measures who carries out the research, not who pays for it: a business doing research with a public "
                      "grant counts as a business. Eurostat does not publish the figure for Ceuta and Melilla."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"share_2008": share_base, "over_half": over_half, "government_share": gov},
    )


# ---------- España en el tiempo ----------

def tiempo_real():
    raw = sources.eurostat("rd_e_gerdtot", unit="MIO_PPS_KP05", sectperf=["TOTAL", "BES", "GOV", "HES"],
                           geo=["ES", "EU27_2020"], sinceTimePeriod="2000")
    v = {(geo.from_eurostat(r["geo"]), r["sectperf"], int(r["time"])): r["value"] for r in raw}
    years = sorted(y for (c, s, y) in v if c == "ESP" and s == "TOTAL" and ("EU27", "TOTAL", y) in v)
    BASE, last = 2008, years[-1]
    idx = {c: {y: round(100 * v[(c, "TOTAL", y)] / v[(c, "TOTAL", BASE)], 1) for y in years} for c in ("ESP", "EU27")}
    low = min((y for y in years if y > BASE), key=lambda y: v[("ESP", "TOTAL", y)])
    drop = pct(v[("ESP", "TOTAL", BASE)], v[("ESP", "TOTAL", low)])
    back = min(y for y in years if y > low and v[("ESP", "TOTAL", y)] >= v[("ESP", "TOTAL", BASE)])
    eu_below = [y for y in years if y > BASE and v[("EU27", "TOTAL", y)] < v[("EU27", "TOTAL", BASE)]]
    sectors = {s: pct(v[("ESP", s, BASE)], v[("ESP", s, last)]) for s in ("BES", "GOV", "HES")}
    sectors_low = {s: pct(v[("ESP", s, BASE)], min(v[("ESP", s, y)] for y in years if y > BASE)) for s in ("BES", "GOV", "HES")}
    since_2019 = {c: pct(v[(c, "TOTAL", 2019)], v[(c, "TOTAL", last)]) for c in ("ESP", "EU27")}
    assert drop < 0 and back > low, (drop, back)
    rows = [{"geo": c, "time": str(y), "value": idx[c][y]} for c in ("ESP", "EU27") for y in years]
    return chart(
        id="cit1-gasto-real",
        lens="tiempo", theme="ciencia",
        title=bi(f"El gasto real en I+D cayó un {dec(-drop, 'es')} % entre {BASE} y {low} y no recuperó el nivel de {BASE} "
                 f"hasta {back}",
                 f"Real R&D spending fell by {dec(-drop, 'en')}% between {BASE} and {low} and did not regain its {BASE} level "
                 f"until {back}"),
        subtitle=bi(f"Gasto en I+D a precios constantes, índice {BASE} = 100, España y UE, {years[0]}-{last}",
                    f"R&D spending at constant prices, index {BASE} = 100, Spain and EU, {years[0]}-{last}"),
        unit=bi(f"Índice ({BASE} = 100)", f"Index ({BASE} = 100)"),
        source=_src("rd_e_gerdtot"),
        notes={"es": ["Gasto total en I+D ejecutado en el país, descontada la inflación: en estándares de poder de compra a "
                      "precios de 2005, la medida de volumen que publica Eurostat.",
                      f"Los datos de {last} son provisionales."],
               "en": ["Total R&D spending carried out in the country, adjusted for inflation: in purchasing power standards at "
                      "2005 prices, the volume measure published by Eurostat.",
                      f"Data for {last} are provisional."]},
        rows=rows,
        geos=geo.country_table(["ESP", "EU27"]),
        extra={"ref_line": {"value": 100, "label": bi(str(BASE), str(BASE))},
               "short_labels": {"ESP": bi("España", "Spain"), "EU27": bi("UE", "EU")},
               "low": {"year": low, "change": drop}, "recovered": back, "eu_years_below_base": eu_below,
               "change_since_base": {"ESP": pct(v[("ESP", "TOTAL", BASE)], v[("ESP", "TOTAL", last)]),
                                     "EU27": pct(v[("EU27", "TOTAL", BASE)], v[("EU27", "TOTAL", last)])},
               "change_since_2019": since_2019, "sectors_since_base": sectors, "sectors_low": sectors_low},
    )


FUND = {
    "empresas": (["BES"], bi("Empresas", "Businesses")),
    "administraciones": (["GOV"], bi("Administraciones públicas", "Government")),
    "extranjero": (["ROW"], bi("Extranjero", "Abroad")),
    "otros": (["HES", "PNP"], bi("Universidades y sin fines de lucro", "Universities and non-profits")),
}


def tiempo_financiacion():
    raw = sources.eurostat("rd_e_gerdfund", unit="MIO_EUR", sectperf="TOTAL", geo=["ES", "EU27_2020"],
                           sectfund=["TOTAL", "BES", "GOV", "HES", "PNP", "ROW", "ROW_EC"], sinceTimePeriod="2000")
    v = {(geo.from_eurostat(r["geo"]), r["sectfund"], int(r["time"])): r["value"] for r in raw}
    years = sorted(y for (c, s, y) in v if c == "ESP" and s == "TOTAL" and all(("ESP", k, y) in v for k in ("BES", "GOV", "ROW")))
    last = years[-1]
    share = {k: {y: 100 * sum(v.get(("ESP", s, y), 0) for s in ss) / v[("ESP", "TOTAL", y)] for y in years}
             for k, (ss, _) in FUND.items()}
    for y in years:
        assert abs(sum(share[k][y] for k in FUND) - 100) < 0.5, y
    r1 = lambda k, y: round(share[k][y], 1)
    gov_peak = max(years, key=lambda y: share["administraciones"][y])
    bes_low = min(years, key=lambda y: share["empresas"][y])
    eu_year = max(y for (c, s, y) in v if c == "EU27" and s == "BES" and ("EU27", "GOV", y) in v and ("EU27", "TOTAL", y) in v)
    eu = {s: round(100 * v[("EU27", s, eu_year)] / v[("EU27", "TOTAL", eu_year)], 1) for s in ("BES", "GOV", "ROW")}
    ec = {y: round(100 * v[("ESP", "ROW_EC", y)] / v[("ESP", "TOTAL", y)], 1) for y in (2008, last) if ("ESP", "ROW_EC", y) in v}
    assert r1("empresas", last) < 50 and r1("empresas", last) > r1("empresas", gov_peak), (r1("empresas", last),)
    rows = [{"time": str(y), "series": k, "value": r1(k, y)} for k in FUND for y in years]
    return chart(
        id="cit2-financiacion",
        lens="tiempo", theme="ciencia",
        title=bi(f"Las empresas pagan el {dec(r1('empresas', last), 'es')} % de la I+D que se hace en España; en {gov_peak}, "
                 f"el {dec(r1('empresas', gov_peak), 'es')} %",
                 f"Businesses pay for {dec(r1('empresas', last), 'en')}% of the R&D done in Spain; in {gov_peak}, "
                 f"{dec(r1('empresas', gov_peak), 'en')}%"),
        subtitle=bi(f"Gasto en I+D ejecutado en España según quién lo financia, en % del total, {years[0]}-{last}",
                    f"R&D spending carried out in Spain by source of funds, as % of the total, {years[0]}-{last}"),
        unit=bi("% del gasto en I+D", "% of R&D spending"),
        source=_src("rd_e_gerdfund"),
        notes={"es": ["Reparto del gasto en I+D hecho en España según quién pone el dinero, lo ejecute quien lo ejecute. "
                      "Extranjero incluye los programas de la Comisión Europea y las empresas y organismos de otros países.",
                      "Los fondos europeos que reparten las administraciones españolas, como los del Plan de Recuperación, "
                      "cuentan como financiación de las administraciones. No incluye las deducciones fiscales por I+D, que "
                      "reducen lo que pagan las empresas pero no se cuentan como financiación pública."],
               "en": ["Breakdown of R&D spending carried out in Spain by who provides the money, whoever carries it out. Abroad "
                      "includes European Commission programmes and businesses and bodies in other countries.",
                      "EU funds distributed by Spanish government, such as those of the Recovery Plan, count as government "
                      "funding. It does not include R&D tax credits, which reduce what businesses pay but are not counted as "
                      "public funding."]},
        rows=rows,
        extra={"dimensions": {"series": {k: lab for k, (_, lab) in FUND.items()}},
               "short_labels": {"empresas": bi("Empresas", "Businesses"), "administraciones": bi("Sector público", "Government"),
                                "extranjero": bi("Extranjero", "Abroad"), "otros": bi("Otros", "Other")},
               "snapshot": {str(y): {k: r1(k, y) for k in FUND} for y in (years[0], 2008, gov_peak, bes_low, last)},
               "government_peak": gov_peak, "business_low": bes_low, "eu": {"year": eu_year, **eu},
               "european_commission": ec},
    )


BUILDERS = [europa_investigadores, europa_sectores, comunidades_habitante, comunidades_empresas, tiempo_real,
            tiempo_financiacion]
