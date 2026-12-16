"""Tema Justicia (código JU): España frente a la UE (duración y litigiosidad de los asuntos civiles, Cuadro de Indicadores de la
Justicia en la UE), comunidades (duración y carga por juez, CGPJ) y evolución desde 2016 (asuntos ingresados, resueltos y
pendientes, CGPJ)."""

import io
import statistics
import urllib.parse
import zipfile

import openpyxl

from lib import geo
from lib.http import fetch
from lib.output import THEMES, chart

from .common import bi, dec, ordinal_en

THEMES["justicia"] = {"code": "JU", "title": "Justicia"}

EUJS_ZIP = ("https://commission.europa.eu/document/download/926bcd02-9354-4517-889a-557aae16b189_en"
            "?filename=2026_EUJS_quantitative.zip")
EUJS_PAGE = ("https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/upholding-rule-law/"
             "eu-justice-scoreboard_en")
CGPJ = "https://www.poderjudicial.es/stfls/ESTADISTICA/FICHEROS/"
CGPJ_SERIES = "3002 Series estadisticas/Series Asuntos.xlsx"
CGPJ_JUDGES = "2002 Caracteristicas de jueces y magistrados/Años anteriores/Series características jueces 2006-2026.xlsx"
CGPJ_SERIES_PAGE = ("https://www.poderjudicial.es/cgpj/es/Temas/Estadistica-Judicial/Estadistica-por-temas/"
                    "Actividad-de-los-organos-judiciales/Juzgados-y-Tribunales/Series-estadisticas-de-actividad-de-los-organos/")

EUJS_SRC = {"name": "Comisión Europea, Cuadro de Indicadores de la Justicia en la UE 2026 (estudio de la CEPEJ)",
            "license": "Reutilización libre citando la fuente (Decisión 2011/833/UE)", "url": EUJS_PAGE}
CGPJ_SRC = {"name": "CGPJ, Estadística Judicial", "license": "Reutilización libre citando la fuente"}

# Nombres de los ficheros del CGPJ -> código de comunidad (los TSJ; Ceuta y Melilla dependen del de Andalucía)
CGPJ_CCAA = {"andalucia": "01", "aragon": "02", "asturias": "03", "illes balears": "04", "baleares": "04", "canarias": "05",
             "cantabria": "06", "castilla y leon": "07", "castilla-la mancha": "08", "cataluna": "09",
             "comunitat valenciana": "10", "comunidad valenciana": "10", "c. valenciana": "10", "extremadura": "11",
             "galicia": "12", "madrid": "13", "murcia": "14", "navarra": "15", "pais vasco": "16", "la rioja": "17",
             "rioja": "17", "espana": "ES", "total": "ES"}
JURIS = {"Serie Civil": "civil", "Serie Penal": "penal", "Serie Contencioso": "contencioso", "Serie Social": "social",
         "Serie Total": "total"}
JURIS_LABELS = {"civil": bi("Civil", "Civil"), "penal": bi("Penal", "Criminal"),
                "contencioso": bi("Contencioso-administrativo", "Administrative"), "social": bi("Social (laboral)", "Labour")}
START = 2016   # Ley 41/2015: desde 2016 la policía deja de enviar a los juzgados los atestados sin autor conocido


def _norm(s: str) -> str:
    from .common import _norm as n
    return n(str(s)).strip()


def _cgpj_book(path: str):
    url = CGPJ + urllib.parse.quote(path)
    return openpyxl.load_workbook(fetch(url, ".xlsx"), read_only=True, data_only=True)


def _cgpj_series() -> dict:
    """{(jurisdicción, concepto, comunidad): {año: asuntos}} de las series del CGPJ (2001-último año)."""
    wb = _cgpj_book(CGPJ_SERIES)
    out = {}
    for sheet, jur in JURIS.items():
        years, concept = None, None
        for r in wb[sheet].iter_rows(values_only=True):
            r = [x for x in r if x is not None]
            if not r:
                continue
            if isinstance(r[0], str) and len(r) > 2 and all(isinstance(y, int) and 1990 < y < 2100 for y in r[1:]):
                concept = {"ingresados": "in", "resueltos": "res", "en tramite": "pend"}[_norm(r[0])]
                years = r[1:]
                continue
            code = CGPJ_CCAA.get(_norm(r[0]))
            if code and years:
                out[(jur, concept, code)] = dict(zip(years, r[1:]))
    return out


def _cgpj_judges() -> dict:
    """{comunidad: {año: jueces y magistrados en activo a 1 de enero}}; 'ES' es el total con los órganos centrales."""
    wb = _cgpj_book(CGPJ_JUDGES)
    out, years = {}, None
    for r in wb["total"].iter_rows(values_only=True):
        r = [x for x in r if x is not None]
        if not r:
            continue
        if all(isinstance(y, int) and 1990 < y < 2100 for y in r) and len(r) > 5:
            years = r
            continue
        code = CGPJ_CCAA.get(_norm(r[0]))
        if code and years:
            out[code] = dict(zip(years, r[1:]))
        elif _norm(r[0]) == "organos centrales":
            out["central"] = dict(zip(years, r[1:]))
    return out


def _cgpj_judges_ratio() -> dict:
    """{comunidad: jueces por 100.000 habitantes} del último año de la hoja 'ratio' del CGPJ."""
    wb = _cgpj_book(CGPJ_JUDGES)
    out, years = {}, None
    for r in wb["ratio"].iter_rows(values_only=True):
        r = [x for x in r if x is not None]
        if not r:
            continue
        if all(isinstance(y, int) and 1990 < y < 2100 for y in r) and len(r) > 5:
            years = r
            continue
        code = CGPJ_CCAA.get(_norm(r[0]))
        if code and years:
            out[code] = round(r[1], 1)
    return {"year": years[0], "values": out}


def _eujs(sheet: str) -> dict:
    """Una hoja del fichero de datos del Cuadro de Indicadores: {ISO3: {año: valor}} con los valores numéricos."""
    z = zipfile.ZipFile(fetch(EUJS_ZIP, ".zip"))
    name = next(n for n in z.namelist() if n.endswith(".xlsx"))
    wb = openpyxl.load_workbook(io.BytesIO(z.read(name)), read_only=True, data_only=True)
    out, hdr = {}, None
    for r in wb[sheet].iter_rows(values_only=True):
        if r and r[0] == "CC No":
            hdr = list(r)
        elif hdr and r and isinstance(r[0], (int, float)) and r[1]:
            iso = geo.from_eurostat(r[1])
            assert iso, r[1]
            out[iso] = {h: v for h, v in zip(hdr[3:], r[3:]) if isinstance(h, int) and isinstance(v, (int, float))}
    assert len(out) == 27, sorted(out)
    return out


def _int(v: float, lang: str) -> str:
    """Entero con separador de miles: 1.715 en español, 1,715 en inglés."""
    s = f"{round(v):,}"
    return s.replace(",", ".") if lang == "es" else s


def _rank_desc(val: dict, iso3: str = "ESP") -> int:
    return sorted(val, key=lambda c: -val[c]).index(iso3) + 1


# ---------- España frente a Europa ----------

def europa_duracion():
    t = _eujs("Fig(5)DT.Lit.civ&comm")
    last = max(y for y in t["ESP"])
    val = {c: round(v[last], 0) for c, v in t.items() if last in v}
    n = len(val)
    rank = _rank_desc(val)
    slower = sorted((c for c in val if val[c] > val["ESP"]), key=lambda c: -val[c])
    med = statistics.median(val.values())
    adm = _eujs("Fig(7)DT.Admin")
    rows = [{"geo": c, "time": str(last), "value": val[c]} for c in sorted(val)]
    return chart(
        id="jue1-europa-duracion",
        lens="europa", theme="justicia",
        title=bi(f"Un pleito civil tarda {dec(val['ESP'], 'es', 0)} días en primera instancia en España, "
                 f"el {rank}.º plazo más largo de {n} países de la UE",
                 f"A civil lawsuit takes {dec(val['ESP'], 'en', 0)} days at first instance in Spain, "
                 f"the {ordinal_en(rank)} longest of {n} EU countries"),
        subtitle=bi(f"Tiempo estimado para resolver los asuntos civiles y mercantiles contenciosos en primera instancia, "
                    f"{last}, en días. Mediana de los {n} países: {dec(med, 'es', 0)} días",
                    f"Estimated time to resolve litigious civil and commercial cases at first instance, {last}, in days. "
                    f"Median of the {n} countries: {dec(med, 'en', 0)} days"),
        unit=bi("días", "days"),
        source={**EUJS_SRC, "dataset": "Gráfico 5"},
        notes={"es": ["Días que se tardaría en resolver los asuntos pendientes al final del año al ritmo de resolución de ese "
                      "año: asuntos pendientes divididos entre asuntos resueltos, por 365. No es la duración media de los "
                      "asuntos terminados, sino una estimación que la CEPEJ calcula igual para todos los países.",
                      "Pleitos entre partes en materia civil y mercantil (reclamaciones de dinero, contratos, "
                      "arrendamientos...); excluye los asuntos no contenciosos y los registros. Irlanda no da el dato."],
               "en": ["Days it would take to resolve the cases pending at the end of the year at that year's resolution rate: "
                      "pending cases divided by resolved cases, times 365. It is not the average length of completed cases, "
                      "but an estimate that CEPEJ calculates in the same way for every country.",
                      "Disputes between parties in civil and commercial matters (money claims, contracts, tenancies...); "
                      "excludes non-litigious cases and registry matters. Ireland does not provide the figure."]},
        rows=rows,
        geos=geo.country_table(val),
        extra={"rank_slowest": rank, "countries": n, "slower_than_spain": slower, "median": med,
               "big_countries": {c: val.get(c) for c in ("DEU", "FRA", "ITA", "PRT")},
               "spain_series": {y: round(v, 0) for y, v in sorted(t["ESP"].items())},
               "spain_administrative_first_instance": {y: round(v, 0) for y, v in sorted(adm["ESP"].items())},
               "administrative_median": statistics.median(v[last] for v in adm.values() if last in v)},
    )


def europa_litigiosidad():
    inc = _eujs("Fig(2)Incoming.Lit.civ&comm")
    pend = _eujs("Fig(13)Pending.Lit.civ&comm")
    clr = _eujs("Fig(10)CR.Lit.civ&comm")
    last = max(inc["ESP"])
    val = {c: round(v[last], 2) for c, v in inc.items() if last in v}
    n = len(val)
    rank = _rank_desc(val)
    above = sorted((c for c in val if val[c] > val["ESP"]), key=lambda c: -val[c])
    med = statistics.median(val.values())
    pv = {c: v[last] for c, v in pend.items() if last in v}
    cv = {c: round(100 * v[last], 0) for c, v in clr.items() if last in v}
    rows = [{"geo": c, "time": str(last), "value": val[c]} for c in sorted(val)]
    return chart(
        id="jue2-europa-litigiosidad",
        lens="europa", theme="justicia",
        title=bi(f"España recibe {dec(val['ESP'], 'es')} pleitos civiles nuevos por cada 100 habitantes, "
                 f"la {rank}.ª cifra más alta de la UE",
                 f"Spain receives {dec(val['ESP'], 'en')} new civil lawsuits per 100 inhabitants, "
                 f"the {ordinal_en(rank)} highest figure in the EU"),
        subtitle=bi(f"Asuntos civiles y mercantiles contenciosos ingresados en primera instancia por cada 100 habitantes, "
                    f"{last}. Mediana de los {n} países: {dec(med, 'es')}",
                    f"Incoming litigious civil and commercial cases at first instance per 100 inhabitants, {last}. "
                    f"Median of the {n} countries: {dec(med, 'en')}"),
        unit=bi("asuntos por 100 habitantes", "cases per 100 inhabitants"),
        source={**EUJS_SRC, "dataset": "Gráficos 2, 10 y 13"},
        notes={"es": ["Demandas nuevas en pleitos civiles y mercantiles en primera instancia en el año, por cada 100 habitantes.",
                      "Cuántos asuntos llegan a los tribunales depende también de qué se tramita en ellos en cada país: en "
                      "unos, reclamaciones como los procesos monitorios o los desahucios se resuelven fuera de los juzgados o "
                      "se cuentan de otra forma. Las comparaciones entre países deben leerse con cautela."],
               "en": ["New lawsuits in civil and commercial disputes at first instance during the year, per 100 inhabitants.",
                      "How many cases reach the courts also depends on what is handled there in each country: in some, claims "
                      "such as payment orders or evictions are dealt with outside the courts or counted differently. "
                      "Comparisons between countries should be read with caution."]},
        rows=rows,
        geos=geo.country_table(val),
        extra={"rank": rank, "countries": n, "above_spain": above, "median": med,
               "spain_series": {y: round(v, 2) for y, v in sorted(inc["ESP"].items())},
               "pending_per_100": {c: round(v, 2) for c, v in pv.items()},
               "pending_rank": _rank_desc(pv), "pending_spain_series": {y: round(v, 2) for y, v in sorted(pend["ESP"].items())},
               "clearance_rate_pct": cv,
               "clearance_rank_lowest": sorted(cv, key=lambda c: cv[c]).index("ESP") + 1,
               "clearance_spain_series": {y: round(100 * v, 0) for y, v in sorted(clr["ESP"].items())}},
    )


# ---------- España por dentro ----------

def _ccaa_codes(s, key):
    return sorted(c for (j, k, c) in s if (j, k) == key and c != "ES")


def comunidades_duracion():
    s = _cgpj_series()
    codes = _ccaa_codes(s, ("civil", "pend"))
    assert len(codes) == 17, codes
    last = max(s[("civil", "res", "ES")])
    dt = {c: round(365 * s[("civil", "pend", c)][last] / s[("civil", "res", c)][last], 0) for c in [*codes, "ES"]}
    dt_prev = {c: round(365 * s[("civil", "pend", c)][2019] / s[("civil", "res", c)][2019], 0) for c in [*codes, "ES"]}
    dt_total = {c: round(365 * s[("total", "pend", c)][last] / s[("total", "res", c)][last], 0) for c in [*codes, "ES"]}
    hi, lo = max(codes, key=dt.get), min(codes, key=dt.get)
    above = sorted((c for c in codes if dt[c] > dt["ES"]), key=lambda c: -dt[c])
    rows = [{"geo": c, "time": str(last), "value": dt[c]} for c in [*codes, "ES"]]
    return chart(
        id="jud1-comunidades-duracion",
        lens="dentro", theme="justicia",
        title=bi(f"Los asuntos civiles pendientes tardarían {dec(dt[hi], 'es', 0)} días en resolverse en "
                 f"{geo.ccaa_name(hi, 'es')} y {dec(dt[lo], 'es', 0)} en {geo.ccaa_name(lo, 'es')}",
                 f"Pending civil cases would take {dec(dt[hi], 'en', 0)} days to resolve in {geo.ccaa_name(hi, 'en')} "
                 f"and {dec(dt[lo], 'en', 0)} in {geo.ccaa_name(lo, 'en')}"),
        subtitle=bi(f"Tiempo estimado para resolver los asuntos civiles en trámite al final de {last}, en días. "
                    f"España: {dec(dt['ES'], 'es', 0)} días",
                    f"Estimated time to resolve the civil cases pending at the end of {last}, in days. "
                    f"Spain: {dec(dt['ES'], 'en', 0)} days"),
        unit=bi("días", "days"),
        source={**CGPJ_SRC, "dataset": "Series estadísticas: asuntos ingresados, resueltos y en trámite",
                "url": CGPJ_SERIES_PAGE},
        notes={"es": [f"Asuntos civiles en trámite al final de {last} divididos entre los resueltos en el año, por 365: el mismo "
                      "cálculo que usa la Comisión Europea para comparar países. Incluye todos los órganos de la jurisdicción "
                      "civil de cada comunidad, en todas las instancias, y todo tipo de asuntos civiles, no solo los pleitos.",
                      "Por eso la cifra de España no coincide con la del gráfico europeo, que solo cuenta los pleitos en "
                      "primera instancia. Ceuta y Melilla están incluidas en Andalucía, cuyo Tribunal Superior de "
                      "Justicia las abarca."],
               "en": [f"Civil cases pending at the end of {last} divided by those resolved during the year, times 365: the same "
                      "calculation the European Commission uses to compare countries. It covers every civil court in each "
                      "region, at all instances, and all types of civil case, not only disputes.",
                      "That is why the figure for Spain differs from the one in the European chart, which only counts disputes "
                      "at first instance. Ceuta and Melilla are included in Andalusia, whose High Court of Justice covers "
                      "them."]},
        rows=rows,
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"above_spain": above, "days_2019": dt_prev, "days_all_jurisdictions": dt_total,
               "pending": {c: s[("civil", "pend", c)][last] for c in [*codes, "ES"]},
               "resolved": {c: s[("civil", "res", c)][last] for c in [*codes, "ES"]},
               "incoming": {c: s[("civil", "in", c)][last] for c in [*codes, "ES"]}},
    )


def comunidades_carga():
    s = _cgpj_series()
    j = _cgpj_judges()
    codes = _ccaa_codes(s, ("total", "in"))
    last = max(s[("total", "in", "ES")])
    # El total de España incluye además los órganos centrales (Tribunal Supremo, Audiencia Nacional): menos del 1 %
    incoming = {c: s[("total", "in", c)][last] for c in codes}
    incoming["ES"] = sum(incoming.values())
    assert 0 < s[("total", "in", "ES")][last] / incoming["ES"] - 1 < 0.01
    # Jueces en activo a 1 de enero del año de la actividad
    judges = {c: j[c][last] for c in codes}
    judges["ES"] = sum(judges.values())
    load = {c: round(incoming[c] / judges[c], 0) for c in [*codes, "ES"]}
    hi, lo = max(codes, key=load.get), min(codes, key=load.get)
    dt_total = {c: 365 * s[("total", "pend", c)][last] / s[("total", "res", c)][last] for c in codes}
    corr = statistics.correlation([load[c] for c in codes], [dt_total[c] for c in codes])
    rows = [{"geo": c, "time": str(last), "value": load[c]} for c in [*codes, "ES"]]
    return chart(
        id="jud2-comunidades-carga",
        lens="dentro", theme="justicia",
        title=bi(f"Cada juez de {geo.ccaa_name(hi, 'es')} recibió {_int(load[hi], 'es')} asuntos nuevos en {last}; "
                 f"en {geo.ccaa_name(lo, 'es')}, {_int(load[lo], 'es')}",
                 f"Each judge in {geo.ccaa_name(hi, 'en')} received {_int(load[hi], 'en')} new cases in {last}; "
                 f"in {geo.ccaa_name(lo, 'en')}, {_int(load[lo], 'en')}"),
        subtitle=bi(f"Asuntos ingresados en todas las jurisdicciones por juez o magistrado en activo, {last}. "
                    f"España: {_int(load['ES'], 'es')}",
                    f"Incoming cases in all jurisdictions per serving judge, {last}. Spain: {_int(load['ES'], 'en')}"),
        unit=bi("asuntos por juez", "cases per judge"),
        source={**CGPJ_SRC, "dataset": "Series estadísticas de asuntos y series de características de los jueces 2006-2026",
                "url": CGPJ_SERIES_PAGE},
        notes={"es": [f"Asuntos ingresados en {last} en los órganos judiciales de cada comunidad (civiles, penales, "
                      "contencioso-administrativos y sociales) divididos entre los jueces y magistrados en activo en esa "
                      f"comunidad el 1 de enero de {last}. Sin los órganos centrales (Tribunal Supremo y Audiencia Nacional), "
                      "también en el dato de España.",
                      "Es una medida de demanda, no de productividad: un asunto penal de un juzgado de guardia y un pleito "
                      "civil complejo cuentan lo mismo, y la proporción de cada tipo cambia entre comunidades. No incluye a "
                      "los jueces sustitutos ni al resto del personal de los juzgados."],
               "en": [f"Cases received in {last} by the courts of each region (civil, criminal, administrative and labour) "
                      f"divided by the judges serving in that region on 1 January {last}. Excludes the central courts "
                      "(Supreme Court and National High Court), also in the figure for Spain.",
                      "It is a measure of demand, not of productivity: a criminal matter at a duty court and a complex civil "
                      "lawsuit count the same, and the mix of cases differs between regions. It does not include substitute "
                      "judges or other court staff."]},
        rows=rows,
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"judges": judges, "judges_central": j["central"][last], "judges_total_cgpj": j["ES"][last],
               "judges_per_100k": _cgpj_judges_ratio(),
               "incoming": incoming, "incoming_spain_with_central_courts": s[("total", "in", "ES")][last],
               "correlation_load_vs_days_all_jurisdictions": round(corr, 2),
               "days_all_jurisdictions": {c: round(v, 0) for c, v in dt_total.items()}},
    )


# ---------- España en el tiempo ----------

def ingresados_resueltos():
    s = _cgpj_series()
    years = [y for y in sorted(s[("total", "in", "ES")]) if y >= START]
    first, last = years[0], years[-1]
    inc, res = s[("total", "in", "ES")], s[("total", "res", "ES")]
    more_in = [y for y in years if inc[y] > res[y]]
    g_in, g_res = 100 * (inc[last] / inc[first] - 1), 100 * (res[last] / res[first] - 1)
    assert g_in > g_res > 0
    rows = [{"time": str(y), "series": k, "value": round(v[y] / 1e6, 3)}
            for k, v in (("ingresados", inc), ("resueltos", res)) for y in years]
    by_j = {jur: {"in": {y: s[(jur, "in", "ES")][y] for y in years}, "res": {y: s[(jur, "res", "ES")][y] for y in years}}
            for jur in ("civil", "penal", "contencioso", "social")}
    return chart(
        id="jut1-ingresados-resueltos",
        lens="tiempo", theme="justicia",
        title=bi(f"Los juzgados resuelven un {dec(g_res, 'es', 0)} % más asuntos que en {first}, "
                 f"pero reciben un {dec(g_in, 'es', 0)} % más",
                 f"The courts resolve {dec(g_res, 'en', 0)}% more cases than in {first}, "
                 f"but receive {dec(g_in, 'en', 0)}% more"),
        subtitle=bi(f"Asuntos ingresados y resueltos en todos los órganos judiciales, {first}-{last}, en millones",
                    f"Cases received and resolved by all courts, {first}-{last}, in millions"),
        unit=bi("millones de asuntos", "millions of cases"),
        source={**CGPJ_SRC, "dataset": "Series estadísticas: asuntos ingresados, resueltos y en trámite",
                "url": CGPJ_SERIES_PAGE},
        notes={"es": ["Asuntos que entran en los juzgados y tribunales cada año y asuntos que terminan, en todas las "
                      "jurisdicciones e instancias.",
                      f"La serie empieza en {first} porque, desde ese año, la policía deja de remitir a los juzgados los "
                      "atestados de delitos sin autor conocido (Ley 41/2015): los asuntos penales ingresados cayeron casi a "
                      "la mitad y los años anteriores no son comparables."],
               "en": ["Cases entering the courts each year and cases completed, in all jurisdictions and instances.",
                      f"The series starts in {first} because, from that year, the police stopped sending the courts reports of "
                      "offences with no known perpetrator (Law 41/2015): incoming criminal cases fell by almost half and earlier "
                      "years are not comparable."]},
        rows=rows,
        extra={"dimensions": {"series": {"ingresados": bi("Ingresados", "Received"), "resueltos": bi("Resueltos", "Resolved")}},
               "short_labels": {"ingresados": bi("Ingresados", "Received"), "resueltos": bi("Resueltos", "Resolved")},
               "years_more_incoming": more_in,
               "civil_incoming_peak_since_2001": max(s[("civil", "in", "ES")], key=s[("civil", "in", "ES")].get), "growth_incoming_pct": round(g_in, 1), "growth_resolved_pct": round(g_res, 1),
               "by_jurisdiction": by_j},
    )


def pendientes():
    s = _cgpj_series()
    j = _cgpj_judges()
    years = [y for y in sorted(s[("total", "pend", "ES")]) if y >= START]
    first, last = years[0], years[-1]
    tot = s[("total", "pend", "ES")]
    juris = ("civil", "penal", "social", "contencioso")
    # El total incluye unos pocos asuntos sin jurisdicción de las cuatro (menos de 200 al año)
    assert all(0 <= tot[y] - sum(s[(k, "pend", "ES")][y] for k in juris) < 200 for y in years)
    civ_share = 100 * s[("civil", "pend", "ES")][last] / tot[last]
    ratio = tot[last] / tot[first]
    assert tot[last] == max(tot[y] for y in years)
    judges = {y: j["ES"][y] for y in sorted(j["ES"]) if y >= first}   # a 1 de enero de cada año
    rows = [{"time": str(y), "series": k, "value": round(s[(k, "pend", "ES")][y] / 1e6, 3)} for k in juris for y in years]
    return chart(
        id="jut2-pendientes",
        lens="tiempo", theme="justicia",
        title=bi(f"Los asuntos pendientes al cerrar el año pasan de {dec(tot[first] / 1e6, 'es')} a "
                 f"{dec(tot[last] / 1e6, 'es')} millones desde {first}; el {dec(civ_share, 'es', 0)} % son civiles",
                 f"Cases pending at year-end rise from {dec(tot[first] / 1e6, 'en')} to {dec(tot[last] / 1e6, 'en')} million "
                 f"since {first}; {dec(civ_share, 'en', 0)}% are civil"),
        subtitle=bi(f"Asuntos en trámite al final de cada año por jurisdicción, {first}-{last}, en millones",
                    f"Cases pending at the end of each year by jurisdiction, {first}-{last}, in millions"),
        unit=bi("millones de asuntos", "millions of cases"),
        source={**CGPJ_SRC, "dataset": "Series estadísticas de asuntos y series de características de los jueces 2006-2026",
                "url": CGPJ_SERIES_PAGE},
        notes={"es": ["Asuntos que siguen abiertos el 31 de diciembre de cada año en todos los juzgados y tribunales, "
                      "por jurisdicción.",
                      "Un asunto pendiente no está necesariamente parado: incluye los que esperan juicio, los recurridos y los "
                      "que están en ejecución de sentencia, según cómo los registra cada órgano."],
               "en": ["Cases still open on 31 December each year in all courts, by jurisdiction.",
                      "A pending case is not necessarily stalled: it includes cases awaiting trial, appealed cases and those in "
                      "enforcement of judgment, depending on how each court records them."]},
        rows=rows,
        extra={"dimensions": {"series": JURIS_LABELS}, "short_labels": JURIS_LABELS,
               "total": {y: tot[y] for y in years}, "ratio_last_first": round(ratio, 2), "civil_share_pct": round(civ_share, 1),
               "judges_1_jan": judges,
               "pending_per_judge": {y: round(tot[y] / judges[y], 0) for y in years},
               "by_jurisdiction": {k: {y: s[(k, "pend", "ES")][y] for y in years} for k in juris}},
    )


BUILDERS = [europa_duracion, europa_litigiosidad, comunidades_duracion, comunidades_carga, ingresados_resueltos, pendientes]
