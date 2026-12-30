"""Tema Igualdad entre mujeres y hombres (código IG): brecha salarial por hora frente a la UE, por qué trabajan a jornada
parcial las mujeres, brecha salarial anual y brecha de empleo por comunidad, cuánto de la brecha anual desaparece al medir
por hora y cómo ha cambiado la diferencia de empleo desde la crisis.

Los salarios medios y el salario mínimo están en la nota n02: aquí no se repiten."""

from collections import defaultdict

from lib import geo, sources
from lib.output import THEMES, chart

from .common import annual, bi, dec, ine_ccaa, ordinal_en

THEMES["igualdad"] = {"code": "IG", "title": "Igualdad entre mujeres y hombres"}

EES_ANNUAL = 28191   # INE, Encuesta Anual de Estructura Salarial: ganancia media anual por sexo y comunidad
EES_HOURLY = 28203   # INE, EAES: salario por hora por sexo, comunidad y sector
EES_SHIFT = 28187    # INE, EAES: ganancia media anual por sexo y tipo de jornada
EPA_RATE = 14508     # INE, EPA: tasas de empleo por edad, sexo y comunidad (trimestral)

LIC_INE = "Reutilización libre citando la fuente"
SMALL = ("18", "19")


def _eurostat(dataset: str, name: str) -> dict:
    return {"name": name, "dataset": dataset, "license": "CC BY 4.0",
            "url": f"https://ec.europa.eu/eurostat/databrowser/view/{dataset}/default/table"}


def _ees(tables) -> dict:
    tables = list(tables)
    label = f"Tabla {tables[0]}" if len(tables) == 1 else "Tablas " + ", ".join(map(str, tables[:-1])) + f" y {tables[-1]}"
    return {"name": "INE, Encuesta Anual de Estructura Salarial", "dataset": label, "license": LIC_INE,
            "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={tables[0]}"}


def _art(code: str, lang: str) -> str:
    """Nombre de la comunidad con artículo cuando lo lleva en una frase."""
    name = geo.ccaa_name(code, lang)
    if lang == "es":
        return "el País Vasco" if code == "16" else name
    return f"the {name}" if code in ("04", "05", "10", "16") else name


def _cap(s: str) -> str:
    return s[0].upper() + s[1:]


def _gap(women: float, men: float) -> float:
    """Brecha en % del salario de los hombres, como la calculan el INE y Eurostat."""
    return round(100 * (1 - women / men), 1)


# ---------- Lectura de la Encuesta Anual de Estructura Salarial ----------

def _annual_by_region() -> dict:
    """{(sexo, comunidad, año): ganancia media anual}"""
    out = {}
    for r in sources.ine_table(EES_ANNUAL):
        p = r["series"].split(". ")
        if p[-1] != "Media":
            continue
        code = ine_ccaa(p[1])
        if code:
            out[(p[0], code, r["year"])] = r["value"]
    return out


def _hourly_by_region() -> dict:
    """{(sexo, comunidad, año): salario por hora}, todas las secciones. El total nacional viene en series sin comunidad."""
    nat = {"Salario medio por hora de hombres": "Hombres", "Salario medio por hora de mujeres": "Mujeres",
           "Salario medio por hora": "Ambos sexos"}
    out = {}
    for r in sources.ine_table(EES_HOURLY):
        s = r["series"]
        if s in nat:
            out[(nat[s], "ES", r["year"])] = r["value"]
            continue
        p = s.split(". ")
        if len(p) == 5 and p[3] == "Todas las secciones":
            code = ine_ccaa(p[1])
            if code and code != "ES":
                out[(p[0], code, r["year"])] = r["value"]
    return out


# ---------- España frente a Europa ----------

def europa_brecha():
    raw = sources.eurostat("sdg_05_20", sinceTimePeriod="2010")
    v = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in raw}
    eu_codes = [*geo.EU27, "EU27"]
    last = max(t for (c, t) in v if c == "ESP" and ("EU27", t) in v and sum((m, t) in v for m in geo.EU27) >= 26)
    members = [c for c in geo.EU27 if (c, last) in v]
    missing = [c for c in geo.EU27 if c not in members]
    es, eu = v[("ESP", last)], v[("EU27", last)]
    assert es < eu, (es, eu)
    lower = sorted((c for c in members if v[(c, last)] < es), key=lambda c: v[(c, last)])
    rank_low = 1 + len(lower)          # puesto de España empezando por la brecha más baja
    first = min(t for (c, t) in v if c == "ESP")
    series = {c: {t: v[(c, t)] for t in sorted({t for (cc, t) in v if cc == c})} for c in ("ESP", "EU27")}
    peak = max(series["ESP"], key=series["ESP"].get)
    rows = [{"geo": c, "time": last, "value": v[(c, last)]} for c in eu_codes if (c, last) in v]
    return chart(
        id="ige1-europa-brecha",
        lens="europa", theme="igualdad",
        title=bi(f"Por hora, las mujeres cobran en España un {dec(es, 'es')} % menos que los hombres; en la UE, un "
                 f"{dec(eu, 'es')} %",
                 f"Per hour, women in Spain earn {dec(es, 'en')}% less than men; in the EU, {dec(eu, 'en')}% less"),
        subtitle=bi(f"Brecha salarial de género sin ajustar: diferencia entre el salario bruto por hora de hombres y mujeres, en % "
                    f"del de los hombres, {last}. España tiene la {rank_low}.ª más baja de {len(members)}",
                    f"Unadjusted gender pay gap: difference between men's and women's gross hourly earnings, as % of men's, "
                    f"{last}. Spain has the {ordinal_en(rank_low)} lowest of {len(members)}"),
        unit=bi("% del salario por hora de los hombres", "% of men's hourly earnings"),
        source=_eurostat("sdg_05_20", "Eurostat, brecha salarial de género"),
        notes={"es": ["Diferencia entre el salario bruto medio por hora de los hombres y el de las mujeres, en % del de los "
                      "hombres. Es una brecha sin ajustar: no compara a personas con el mismo puesto, sector o experiencia.",
                      "Eurostat la calcula para empresas de diez o más trabajadores y sin la administración pública, la defensa "
                      "ni la seguridad social obligatoria: por eso no coincide con la del INE para todos los asalariados "
                      "(gráfico T1).",
                      "Una brecha baja no quiere decir por sí sola más igualdad: puede ser menor donde trabajan menos mujeres, "
                      f"si las que lo hacen tienen más estudios y mejores sueldos. Los datos de {last} son provisionales."
                      + (f" Sin dato de {last}: {', '.join(geo.country_name(c, 'es') for c in missing)}." if missing else "")],
               "en": ["Difference between men's and women's average gross hourly earnings, as % of men's. It is an unadjusted "
                      "gap: it does not compare people in the same job, sector or with the same experience.",
                      "Eurostat calculates it for firms with ten or more employees, excluding public administration, defence and "
                      "compulsory social security: that is why it does not match INE's figure for all employees (chart T1).",
                      "A low gap does not by itself mean more equality: it can be smaller where fewer women work, if those who "
                      f"do are more educated and better paid. Data for {last} are provisional."
                      + (f" No data for {last}: {', '.join(geo.country_name(c, 'en') for c in missing)}." if missing else "")]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank_lowest": rank_low, "lower_than_spain": lower, "series": series, "first_year": first,
               "spain_peak": {"year": peak, "value": series["ESP"][peak]}},
    )


REASONS = {
    "paro": (["NF_FTJOB"], bi("No encuentra jornada completa", "Could not find a full-time job")),
    "cuidados": (["FAM_CARE"], bi("Cuida de hijos o de adultos dependientes", "Looks after children or dependent adults")),
    "familia": (["FAM_OTH", "PER_OTH"], bi("Otros motivos familiares o personales", "Other family or personal reasons")),
    "estudios": (["EDUC_TNG"], bi("Estudios o formación", "Education or training")),
    "salud": (["ILL_DIS_OWN"], bi("Enfermedad o discapacidad", "Own illness or disability")),
    "otros": (["OTH"], bi("Otros motivos", "Other reasons")),
}


def europa_parcial():
    raw = sources.eurostat("lfsa_epgar", geo=["ES", "EU27_2020"], age="Y15-64", sex=["F", "M"], unit="PC",
                           sinceTimePeriod="2015")
    v = {(geo.from_eurostat(r["geo"]), r["sex"], r["reason"], r["time"]): r["value"] for r in raw}
    codes = [c for cs, _ in REASONS.values() for c in cs]
    last = max(t for (g, s, k, t) in v if all((x, "F", c, t) in v for x in ("ESP", "EU27") for c in codes))
    share = {(g, s): {k: round(sum(v[(g, s, c, last)] for c in cs), 1) for k, (cs, _) in REASONS.items()}
             for g in ("ESP", "EU27") for s in ("F", "M")}
    for key, d in share.items():
        assert abs(sum(d.values()) - 100) < 0.6, (key, sum(d.values()))
    es, eu = share[("ESP", "F")], share[("EU27", "F")]
    assert es["paro"] > eu["paro"] and es["cuidados"] < eu["cuidados"], (es, eu)
    # Cuántas personas trabajan a jornada parcial y qué parte son mujeres
    pt = sources.eurostat("lfsa_eppga", geo=["ES", "EU27_2020"], age="Y15-64", sex=["F", "M"], unit="PC",
                          time=last)
    pts = {(geo.from_eurostat(r["geo"]), r["sex"]): r["value"] for r in pt}
    num = sources.eurostat("lfsa_epgaed", geo=["ES", "EU27_2020"], age="Y15-64", sex=["F", "M", "T"], worktime="PT",
                           isced11="TOTAL", unit="THS_PER", time=last)
    n = {(geo.from_eurostat(r["geo"]), r["sex"]): r["value"] for r in num}
    women_share = {g: round(100 * n[(g, "F")] / n[(g, "T")], 1) for g in ("ESP", "EU27") if (g, "F") in n and (g, "T") in n}
    first = min(t for (g, s, k, t) in v if g == "ESP" and s == "F" and k == "NF_FTJOB")
    involuntary_first = {g: v.get((g, "F", "NF_FTJOB", first)) for g in ("ESP", "EU27")}
    rows = [{"geo": k, "time": t, "value": share[(g, "F")][k]} for k in REASONS for t, g in (("0-ue", "EU27"), ("1-espana", "ESP"))]
    return chart(
        id="ige2-europa-parcial",
        lens="europa", theme="igualdad",
        title=bi(f"El {dec(es['paro'], 'es')} % de las españolas con jornada parcial no encuentra una completa; en la UE, el "
                 f"{dec(eu['paro'], 'es')} %",
                 f"{dec(es['paro'], 'en')}% of Spanish women working part-time cannot find a full-time job; in the EU, "
                 f"{dec(eu['paro'], 'en')}%"),
        subtitle=bi(f"Mujeres de 15 a 64 años con jornada parcial según el motivo principal, {last}, en %. Punto hueco: media de "
                    f"la UE; punto lleno: España",
                    f"Women aged 15 to 64 working part-time by main reason, {last}, in %. Hollow dot: EU average; solid dot: "
                    f"Spain"),
        unit=bi("% de las mujeres con jornada parcial", "% of women working part-time"),
        source=_eurostat("lfsa_epgar", "Eurostat, Encuesta de Población Activa de la UE"),
        notes={"es": ["Reparto de las mujeres ocupadas a jornada parcial según el motivo principal que dan en la Encuesta de "
                      "Población Activa. Los motivos suman 100.",
                      "«Otros motivos familiares o personales» reúne dos categorías de Eurostat. Es lo que responde cada "
                      "persona: quien cuida a sus hijos y además no encuentra jornada completa elige un solo motivo."],
               "en": ["Breakdown of women in part-time employment by the main reason they give in the Labour Force Survey. The "
                      "reasons add up to 100.",
                      "\"Other family or personal reasons\" combines two Eurostat categories. It is each person's own answer: "
                      "someone who looks after their children and also cannot find a full-time job chooses only one reason."]},
        rows=rows,
        geos={k: {**label, "aggregate": True} for k, (_, label) in REASONS.items()},
        extra={"dimensions": {"time": {"0-ue": bi("Media de la UE", "EU average"), "1-espana": bi("España", "Spain")}},
               "year": last, "shares": {f"{g}_{s}": d for (g, s), d in share.items()},
               "part_time_rate": {f"{g}_{s}": x for (g, s), x in pts.items()},
               "women_share_of_part_time": women_share,
               "involuntary_first": {"year": first, **involuntary_first}},
    )


# ---------- España por dentro ----------

def comunidades_brecha():
    a, h = _annual_by_region(), _hourly_by_region()
    last = max(y for (s, c, y) in a if c == "ES" and s == "Mujeres")
    codes = sorted(c for (s, c, y) in a if s == "Mujeres" and y == last and ("Hombres", c, y) in a)
    gap = {c: _gap(a[("Mujeres", c, last)], a[("Hombres", c, last)]) for c in codes}
    hourly = {c: _gap(h[("Mujeres", c, last)], h[("Hombres", c, last)]) for c in codes
              if ("Mujeres", c, last) in h and ("Hombres", c, last) in h}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    assert len(main) == 17, codes
    hi, lo = max(main, key=gap.get), min(main, key=gap.get)
    above20 = sorted((c for c in main if gap[c] >= 20), key=lambda c: -gap[c])
    pay = {c: {"mujeres": round(a[("Mujeres", c, last)]), "hombres": round(a[("Hombres", c, last)])} for c in codes}
    women_more_hourly = [c for c in main if hourly.get(c, 1) < 0]
    rows = [{"geo": c, "time": str(last), "value": gap[c]} for c in codes]
    return chart(
        id="igd1-comunidades-brecha",
        lens="dentro", theme="igualdad",
        title=bi(f"La brecha salarial anual va del {dec(gap[hi], 'es')} % de {_art(hi, 'es')} al {dec(gap[lo], 'es')} % de "
                 f"{_art(lo, 'es')}",
                 f"The annual pay gap ranges from {dec(gap[hi], 'en')}% in {_art(hi, 'en')} to {dec(gap[lo], 'en')}% in "
                 f"{_art(lo, 'en')}"),
        subtitle=bi(f"Diferencia entre la ganancia media anual de hombres y mujeres asalariados, en % de la de los hombres, {last}. "
                    f"España: {dec(gap['ES'], 'es')} %",
                    f"Difference between male and female employees' average annual earnings, as % of men's, {last}. Spain: "
                    f"{dec(gap['ES'], 'en')}%"),
        unit=bi("% de la ganancia anual de los hombres", "% of men's annual earnings"),
        source=_ees([EES_ANNUAL, EES_HOURLY]),
        notes={"es": ["Diferencia entre lo que ganan al año, en bruto, los hombres y las mujeres asalariados de cada comunidad, en "
                      "% de lo que ganan los hombres. Incluye a quienes trabajan a jornada parcial o solo parte del año.",
                      "Se asigna a la comunidad donde está el centro de trabajo. El INE no publica Ceuta y Melilla por separado."],
               "en": ["Difference between what male and female employees in each region earn a year, gross, as % of what men "
                      "earn. It includes those who work part-time or only part of the year.",
                      "It is assigned to the region where the workplace is. INE does not publish Ceuta and Melilla separately."]},
        rows=rows,
        geos=geo.ccaa_table(codes),
        extra={"hourly_gap": hourly, "annual_pay": pay, "at_least_20": above20, "women_more_per_hour": women_more_hourly},
    )


def _last4(rs):
    rs = sorted(rs, key=lambda r: r["period"])[-4:]
    return sum(r["value"] for r in rs) / 4, rs[0]["period"], rs[-1]["period"]


def _qlabel(p: str, lang: str) -> str:
    y, q = p.split("Q")
    return f"{['primer', 'segundo', 'tercer', 'cuarto'][int(q) - 1]} trimestre de {y}" if lang == "es" else \
        f"{['first', 'second', 'third', 'fourth'][int(q) - 1]} quarter of {y}"


def comunidades_empleo():
    by = defaultdict(list)
    for r in sources.ine_table(EPA_RATE):
        p = r["series"].split(". ")
        if r["series"].startswith("Total Nacional. Tasa de empleo de la población.") and p[-1] == "De 25 a 54 años":
            if p[2] in ("Hombres", "Mujeres"):
                by[("ES", p[2])].append(r)
        elif r["series"].startswith("Tasa de empleo de la población. ") and p[-1] == "De 25 a 54 años" \
                and p[2] in ("Hombres", "Mujeres"):
            code = ine_ccaa(p[1])
            if code and code != "ES":
                by[(code, p[2])].append(r)
    codes = sorted({c for (c, s) in by})
    assert len(codes) == 20, codes
    rate, p0, p1 = {}, None, None
    for key, rs in by.items():
        rate[key], p0, p1 = _last4(rs)
    gap = {c: round(rate[(c, "Hombres")] - rate[(c, "Mujeres")], 1) for c in codes}
    first_year = 2008
    gap_2008 = {c: round(annual(by[(c, "Hombres")])[first_year] - annual(by[(c, "Mujeres")])[first_year], 1) for c in codes}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=gap.get), min(main, key=gap.get)
    narrowed = [c for c in main if gap[c] < gap_2008[c]]
    rates = {c: {"mujeres": round(rate[(c, "Mujeres")], 1), "hombres": round(rate[(c, "Hombres")], 1)} for c in codes}
    rows = [{"geo": c, "time": p1, "value": gap[c]} for c in codes]
    return chart(
        id="igd2-comunidades-empleo",
        lens="dentro", theme="igualdad",
        title=bi(f"La diferencia de empleo entre hombres y mujeres es de {dec(gap[hi], 'es')} puntos en {_art(hi, 'es')} y "
                 f"de {dec(gap[lo], 'es')} en {_art(lo, 'es')}",
                 f"The employment gap between men and women is {dec(gap[hi], 'en')} points in {_art(hi, 'en')} and "
                 f"{dec(gap[lo], 'en')} in {_art(lo, 'en')}"),
        subtitle=bi(f"Tasa de empleo de los hombres menos la de las mujeres, de 25 a 54 años, en puntos, media del "
                    f"{_qlabel(p0, 'es')} al {_qlabel(p1, 'es')}. España: {dec(gap['ES'], 'es')}",
                    f"Men's employment rate minus women's, aged 25 to 54, in points, average from the {_qlabel(p0, 'en')} to "
                    f"the {_qlabel(p1, 'en')}. Spain: {dec(gap['ES'], 'en')}"),
        unit=bi("puntos de diferencia", "percentage points"),
        source={"name": "INE, Encuesta de Población Activa", "dataset": f"Tabla {EPA_RATE}", "license": LIC_INE,
                "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={EPA_RATE}"},
        notes={"es": ["Diferencia, en puntos, entre el porcentaje de hombres y el de mujeres de 25 a 54 años que tienen empleo. "
                      "Media de los cuatro últimos trimestres para quitar el efecto de la temporada.",
                      "Se usa la edad central para no mezclar la diferencia con los estudios o la jubilación. En Ceuta y Melilla "
                      "la muestra de la EPA es pequeña y el dato varía mucho de un trimestre a otro."],
               "en": ["Difference, in points, between the percentage of men and of women aged 25 to 54 who are in work. Average "
                      "of the last four quarters to remove seasonal effects.",
                      "The core working age is used so that the gap is not mixed up with education or retirement. In Ceuta and "
                      "Melilla the EPA sample is small and the figure varies a lot from one quarter to the next."]},
        rows=rows,
        geos=geo.ccaa_table(codes),
        extra={"rates": rates, "gap_2008": gap_2008, "narrowed_since_2008": narrowed, "period": [p0, p1]},
    )


# ---------- España en el tiempo ----------

def tiempo_anual_hora():
    a, h = _annual_by_region(), _hourly_by_region()
    shift = defaultdict(dict)
    for r in sources.ine_table(EES_SHIFT):
        p = r["series"].split(". ")
        if p[1] == "Jornada a tiempo completo":
            shift[p[0]][r["year"]] = r["value"]
    years = sorted(y for (s, c, y) in a if s == "Mujeres" and c == "ES" and ("Mujeres", "ES", y) in h
                   and y in shift["Mujeres"])
    first, last = years[0], years[-1]
    series = {
        "anual": {y: _gap(a[("Mujeres", "ES", y)], a[("Hombres", "ES", y)]) for y in years},
        "hora": {y: _gap(h[("Mujeres", "ES", y)], h[("Hombres", "ES", y)]) for y in years},
        "completa": {y: _gap(shift["Mujeres"][y], shift["Hombres"][y]) for y in years},
    }
    ann, hr = series["anual"][last], series["hora"][last]
    assert ann > hr > 0, (ann, hr)
    ratio = round(ann / hr, 2)
    peak = max(years, key=lambda y: series["anual"][y])
    rows = [{"time": str(y), "series": k, "value": series[k][y]} for k in series for y in years]
    return chart(
        id="igt1-anual-hora",
        lens="tiempo", theme="igualdad",
        title=bi(f"Al año, las mujeres ganan un {dec(ann, 'es')} % menos que los hombres; por hora, la diferencia es la mitad",
                 f"Over a year, women earn {dec(ann, 'en')}% less than men; per hour, the gap is half that"),
        subtitle=bi(f"Brecha salarial entre hombres y mujeres asalariados, en % del salario de los hombres, {first}-{last}: "
                    f"ganancia anual, ganancia anual con jornada completa y salario por hora",
                    f"Pay gap between male and female employees, as % of men's pay, {first}-{last}: annual earnings, annual "
                    f"earnings in full-time jobs and hourly pay"),
        unit=bi("% del salario de los hombres", "% of men's pay"),
        source=_ees([EES_ANNUAL, EES_HOURLY, EES_SHIFT]),
        notes={"es": ["Tres maneras de medir la misma brecha con la Encuesta Anual de Estructura Salarial, para todos los "
                      "asalariados: lo que se gana al año, lo que ganan al año quienes trabajan a jornada completa y el salario "
                      "por hora.",
                      "La diferencia entre la brecha anual y la de por hora viene sobre todo de trabajar menos horas pagadas al "
                      "año (jornada parcial, contratos de parte del año), pero también de complementos y pagas que no se "
                      "reparten igual. El salario por hora de esta encuesta no coincide con el de Eurostat (gráfico E1), que "
                      "deja fuera a las empresas pequeñas y a la administración pública."],
               "en": ["Three ways of measuring the same gap with the Annual Wage Structure Survey, for all employees: what is "
                      "earned in a year, what full-time workers earn in a year and hourly pay.",
                      "The difference between the annual gap and the hourly gap comes mainly from working fewer paid hours a "
                      "year (part-time work, contracts for part of the year), but also from bonuses and payments that are not "
                      "shared equally. This survey's hourly pay does not match Eurostat's (chart E1), which leaves out small "
                      "firms and public administration."]},
        rows=rows,
        extra={"dimensions": {"series": {"anual": bi("Ganancia anual", "Annual earnings"),
                                         "completa": bi("Anual, jornada completa", "Annual, full-time"),
                                         "hora": bi("Por hora", "Per hour")}},
               "short_labels": {"anual": bi("Anual", "Annual"), "completa": bi("Jornada completa", "Full-time"),
                                "hora": bi("Por hora", "Per hour")},
               "series_values": {k: {str(y): x for y, x in d.items()} for k, d in series.items()},
               "ratio_annual_hourly": ratio, "annual_peak": {"year": peak, "value": series["anual"][peak]},
               "pay": {"mujeres": round(a[("Mujeres", "ES", last)]), "hombres": round(a[("Hombres", "ES", last)]),
                       "mujeres_hora": h[("Mujeres", "ES", last)], "hombres_hora": h[("Hombres", "ES", last)],
                       "mujeres_completa": round(shift["Mujeres"][last]), "hombres_completa": round(shift["Hombres"][last])}},
    )


def tiempo_empleo():
    raw = sources.eurostat("lfsi_emp_a", geo=["ES", "EU27_2020"], age="Y20-64", sex=["F", "M"], unit="PC_POP",
                           indic_em="EMP_LFS")
    v = {(geo.from_eurostat(r["geo"]), r["sex"], int(r["time"])): r["value"] for r in raw}
    years = sorted(y for (g, s, y) in v if g == "ESP" and s == "F"
                   and all((x, k, y) in v for x in ("ESP", "EU27") for k in ("F", "M")))
    first, last = years[0], years[-1]
    gap = {g: {y: round(v[(g, "M", y)] - v[(g, "F", y)], 1) for y in years} for g in ("ESP", "EU27")}
    low = min(years, key=lambda y: gap["ESP"][y])
    peak = max(years, key=lambda y: gap["ESP"][y])
    women = {g: {y: v[(g, "F", y)] for y in (first, 2013, 2019, last)} for g in ("ESP", "EU27")}
    men = {g: {y: v[(g, "M", y)] for y in (first, 2013, 2019, last)} for g in ("ESP", "EU27")}
    es0, es1 = gap["ESP"][first], gap["ESP"][last]
    assert es1 < es0 and low == last, (es0, es1, low)
    rows = [{"geo": g, "time": str(y), "value": gap[g][y]} for g in ("ESP", "EU27") for y in years]
    return chart(
        id="igt2-empleo",
        lens="tiempo", theme="igualdad",
        title=bi(f"Desde {first}, la diferencia de empleo entre sexos ha bajado de {dec(es0, 'es')} a {dec(es1, 'es')} puntos, "
                 f"la menor de la serie",
                 f"Since {first}, the employment gap between the sexes has fallen from {dec(es0, 'en')} to {dec(es1, 'en')} "
                 f"points, the lowest on record"),
        subtitle=bi(f"Tasa de empleo de los hombres menos la de las mujeres, de 20 a 64 años, en puntos, España y UE, "
                    f"{first}-{last}",
                    f"Men's employment rate minus women's, aged 20 to 64, in points, Spain and EU, {first}-{last}"),
        unit=bi("puntos de diferencia", "percentage points"),
        source=_eurostat("lfsi_emp_a", "Eurostat, Encuesta de Población Activa de la UE"),
        notes={"es": ["Diferencia, en puntos, entre el porcentaje de hombres y el de mujeres de 20 a 64 años con empleo. Es el "
                      "indicador que usa la UE para sus objetivos de empleo.",
                      "La diferencia puede bajar porque sube el empleo de las mujeres o porque baja el de los hombres. Series "
                      "anuales de la Encuesta de Población Activa armonizada; desde 2021, con el nuevo reglamento europeo de la "
                      "encuesta, Eurostat marca los datos de España como de definición distinta."],
               "en": ["Difference, in points, between the percentage of men and of women aged 20 to 64 in work. It is the "
                      "indicator the EU uses for its employment targets.",
                      "The gap can narrow because women's employment rises or because men's falls. Annual series of the "
                      "harmonised Labour Force Survey; since 2021, under the new EU regulation for the survey, Eurostat flags "
                      "Spain's data as having a different definition."]},
        rows=rows,
        geos=geo.country_table(["ESP", "EU27"]),
        extra={"short_labels": {"ESP": bi("España", "Spain"), "EU27": bi("UE", "EU")},
               "gap": {g: {str(y): x for y, x in d.items()} for g, d in gap.items()},
               "women_rate": women, "men_rate": men, "lowest_year": low, "highest_year": peak},
    )


BUILDERS = [europa_brecha, europa_parcial, comunidades_brecha, comunidades_empleo, tiempo_anual_hora, tiempo_empleo]
