"""N09. Paro registrado y afiliación a la Seguridad Social en noviembre de 2026, por comunidad.

Datos:
- Paro registrado: SEPE, Estadística de empleo mensual, tabla 6.2 (demandantes parados por comunidad y provincia), de
  noviembre de 2019, 2025 y 2026. En noviembre de 2026 coinciden con el avance del SEPE (evolprovsectores.xls).
- Afiliación: Seguridad Social, ficheros de afiliados medios de 2025 y 2026 (hoja Tabla_3_6: afiliados medios del mes por
  provincia, régimen y sexo). Se suman las provincias de cada comunidad y se dejan fuera los cuidadores no profesionales
  (convenios especiales de personas que cuidan a un familiar dependiente, que no son una relación laboral).

Se compara noviembre con noviembre: así se descuenta la estacionalidad (el fin de la temporada de verano, la campaña de
Navidad, la aceituna). La Seguridad Social publica series desestacionalizadas solo para el total de España, no por
comunidad.
"""

from collections import Counter, defaultdict

from openpyxl import load_workbook
from python_calamine import CalamineWorkbook

from lib import geo
from lib.http import fetch
from lib.output import chart

from ..common import bi, dec, pct

MONTH = "noviembre de 2026"
SEPE_URLS = {
    2019: "https://www.sepe.es/SiteSepe/contenidos/que_es_el_sepe/estadisticas/datos_estadisticos/empleo/datos/2019/noviembre_2019/ESTADISTICA_DE_EMPLEO.xls",
    2025: "https://www.sepe.es/SiteSepe/contenidos/que_es_el_sepe/estadisticas/datos_estadisticos/empleo/datos/2025/Noviembre_2025/ESTADISTICA-DE-EMPLEO.xls",
    2026: "https://www.sepe.es/SiteSepe/contenidos/que_es_el_sepe/estadisticas/datos_estadisticos/empleo/datos/2026/Noviembre_2026/ESTAD-STICA_DE_EMPLEO.xls",
}
SS_URLS = {
    2025: "https://www.seg-social.es/wps/wcm/connect/wss/426ff44b-aea3-4c72-adbe-e46a35bb2ca4/Afiliaci%C3%B3n+2025.xlsx?MOD=AJPERES",
    2026: "https://www.seg-social.es/wps/wcm/connect/wss/5c0b48bd-a31d-4fad-a4d4-e0ad3a3decbe/Afiliaci%C3%B3n+2026_CNAE25.xlsx?MOD=AJPERES",
}
SEPE_SOURCE = {
    "name": "SEPE, Estadística de empleo (paro registrado)",
    "dataset": "Tabla 6.2: demandantes parados por comunidad autónoma y provincia, noviembre de 2019, 2025 y 2026",
    "url": "https://www.sepe.es/HomeSepe/que-es-el-sepe/estadisticas/empleo/estadisticas-nuevas.html",
    "license": "Reutilización libre citando la fuente (Ley 37/2007)",
}
SS_SOURCE = {
    "name": "Seguridad Social, afiliados medios",
    "dataset": "Afiliados medios por provincia y régimen, noviembre de 2025 y 2026",
    "url": "https://www.seg-social.es/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/Estadisticas/EST8/EST10/EST290/EST291",
    "license": "Reutilización libre citando la fuente (Ley 37/2007)",
}

# Nombres de las comunidades en las tablas del SEPE (en mayúsculas y sin tildes)
SEPE_CCAA = {
    "ANDALUCIA": "01", "ARAGON": "02", "PRINCIPADO DE ASTURIAS": "03", "ILLES BALEARS": "04", "CANARIAS": "05",
    "CANTABRIA": "06", "CASTILLA Y LEON": "07", "CASTILLA-LA MANCHA": "08", "CATALUÑA": "09", "COM. VALENCIANA": "10",
    "EXTREMADURA": "11", "GALICIA": "12", "COM. DE MADRID": "13", "REGION DE MURCIA": "14", "COM. FORAL DE NAVARRA": "15",
    "PAIS VASCO": "16", "LA RIOJA": "17", "CEUTA": "18", "MELILLA": "19",
}

# Nombres cortos: el ranking corta las etiquetas largas en móvil
SHORT = {"07": "C. y León", "08": "C.-La Mancha", "10": "C. Valenciana"}
SHORT_EN = {"04": "Balearic Is.", "05": "Canary Is.", "07": "Castile-León", "08": "C.-La Mancha", "10": "Valencian C."}


def _geos(codes) -> dict:
    return {c: {"es": "España" if c == "ES" else SHORT.get(c, geo.CCAA[c]),
                "en": "Spain" if c == "ES" else SHORT_EN.get(c, geo.CCAA_EN[c]), "ccaa": c != "ES", "aggregate": c == "ES"}
            for c in sorted(set(codes))}


def _miles(n: float, lang: str) -> str:
    s = f"{round(n):,}"
    return s.replace(",", ".") if lang == "es" else s


def _paro(year: int) -> dict[str, int]:
    """Parados registrados en noviembre de `year` por comunidad y en total (tabla 6.2 del SEPE)."""
    wb = CalamineWorkbook.from_path(str(fetch(SEPE_URLS[year], ".xls")))
    sheet = next(s for s in wb.sheet_names if s.strip() == "6.2")
    rows = wb.get_sheet_by_name(sheet).to_python()
    assert f"NOVIEMBRE {year}" in str(rows[2][0]), rows[2]
    out = {}
    for r in rows:
        name = str(r[1]).strip()
        if name in SEPE_CCAA:
            out[SEPE_CCAA[name]] = int(r[2])
        elif name == "TOTAL ZONA GEOGRAFICA":
            out["ES"] = int(r[2])
    assert len(out) == 20, out
    assert sum(v for k, v in out.items() if k != "ES") == out["ES"], year
    return out


def _afiliacion(year: int) -> dict[str, float]:
    """Afiliados medios de noviembre de `year` por comunidad y en total, sin cuidadores no profesionales."""
    wb = load_workbook(fetch(SS_URLS[year], ".xlsx"), read_only=True, data_only=True)
    it = wb["Tabla_3_6"].iter_rows(values_only=True)
    head = next(it)
    i = {k: head.index(k) for k in ("PERIODO", "PROVINCIA", "AUXILIAR", "SALDOS")}
    out, carers = Counter(), 0.0
    for r in it:
        if str(r[i["PERIODO"]]) != f"{year}11":
            continue
        if r[i["AUXILIAR"]] == "CUIDADORES NO PROF":
            carers += r[i["SALDOS"]]
            continue
        assert r[i["AUXILIAR"]] == "SISTEMA", r
        out[geo.PROVINCIAS[f"{int(r[i['PROVINCIA']]):02d}"][1]] += r[i["SALDOS"]]
    assert len(out) == 19, out
    out["ES"] = sum(out.values())
    assert 20e6 < out["ES"] < 24e6, out["ES"]
    return dict(out), carers


def _data():
    paro = {y: _paro(y) for y in SEPE_URLS}
    afil = {}
    carers = {}
    for y in SS_URLS:
        afil[y], carers[y] = _afiliacion(y)
    return paro, afil, carers


def _rank(values: dict[str, float]) -> list[str]:
    return sorted((c for c in values if c != "ES"), key=lambda c: values[c])


def paro_ccaa():
    paro, _, _ = _data()
    ch = {c: pct(paro[2025][c], paro[2026][c]) for c in paro[2026]}
    ch19 = {c: pct(paro[2019][c], paro[2026][c]) for c in paro[2026]}
    rows = [{"geo": c, "time": "2026-11", "value": ch[c], "paro_2026_11": paro[2026][c], "paro_2025_11": paro[2025][c],
             "paro_2019_11": paro[2019][c], "change_since_2019": ch19[c]} for c in sorted(paro[2026])]
    regions = [c for c in ch if c not in ("ES", "18", "19")]  # las 17 comunidades, sin Ceuta y Melilla (volátiles)
    up = [c for c in ch if c != "ES" and paro[2026][c] > paro[2025][c]]
    down = [c for c in ch if c != "ES" and paro[2026][c] < paro[2025][c]]
    n_up = sum(1 for c in regions if c in up)
    lo = min(regions, key=lambda c: ch[c])
    return chart(
        id="n09-paro-ccaa",
        lens="dentro", theme="empleo",
        title=bi(f"El paro registrado apenas cambia en un año: sube en {n_up} de las 17 comunidades y baja un {dec(-ch[lo], 'es')} % en {geo.CCAA[lo]}",
                 f"Registered unemployment barely moves in a year: it rises in {n_up} of 17 regions and falls {dec(-ch[lo], 'en')}% in {geo.CCAA_EN[lo]}"),
        subtitle=bi(f"Variación del paro registrado entre noviembre de 2025 y {MONTH}, en %. En España, {dec(ch['ES'], 'es')} %",
                    f"Change in registered unemployment between November 2025 and November 2026, %. In Spain, {dec(ch['ES'], 'en')}%"),
        unit=bi("% de variación interanual", "% year-on-year change"),
        source=SEPE_SOURCE,
        notes={"es": [
            "Paro registrado: personas inscritas como demandantes de empleo en los servicios públicos de empleo que no tienen "
            "trabajo y lo buscan, el último día del mes. No es el paro de la EPA, que sale de una encuesta y sigue la definición "
            "internacional.",
            "Se compara con el mismo mes del año anterior para descontar la estacionalidad.",
            "Cada comunidad gestiona su servicio de empleo: los cambios en la forma de inscribir, renovar o dar de baja a los "
            "demandantes también mueven esta cifra.",
            "En los datos, paro_2019_11 y change_since_2019 dan el nivel de noviembre de 2019 y el cambio desde entonces.",
        ], "en": [
            "Registered unemployment: people registered as job seekers with the public employment services who have no job and "
            "are looking for one, on the last day of the month. It is not Labour Force Survey (EPA) unemployment, which comes "
            "from a survey and follows the international definition.",
            "The comparison is with the same month a year earlier, to remove seasonality.",
            "Each region runs its own employment service: changes in how job seekers are registered, renewed or removed also "
            "move this figure.",
            "In the data, paro_2019_11 and change_since_2019 give the November 2019 level and the change since then.",
        ]},
        rows=rows,
        geos=_geos(ch),
        extra={"facts": {"up": sorted(up), "down": sorted(down)}},
    )


def afiliacion_ccaa():
    _, afil, carers = _data()
    ch = {c: pct(afil[2025][c], afil[2026][c]) for c in afil[2026]}
    rows = [{"geo": c, "time": "2026-11", "value": ch[c], "afiliados_2026_11": round(afil[2026][c]),
             "afiliados_2025_11": round(afil[2025][c])} for c in sorted(afil[2026])]
    order = _rank(ch)
    lo, hi = order[0], order[-1]
    n_up = sum(1 for c in ch if c != "ES" and afil[2026][c] > afil[2025][c])
    all_up = n_up == 19
    es_txt = "en todas las comunidades" if all_up else f"en {n_up} comunidades"
    en_txt = "in every region" if all_up else f"in {n_up} regions"
    return chart(
        id="n09-afiliacion-ccaa",
        lens="dentro", theme="empleo",
        title=bi(f"La afiliación a la Seguridad Social crece un {dec(ch['ES'], 'es')} % en un año y sube {es_txt}",
                 f"Social Security registrations grow {dec(ch['ES'], 'en')}% in a year and rise {en_txt}"),
        subtitle=bi(f"Variación de los afiliados medios entre noviembre de 2025 y {MONTH}, en %",
                    "Change in average registered workers between November 2025 and November 2026, %"),
        unit=bi("% de variación interanual", "% year-on-year change"),
        source=SS_SOURCE,
        notes={"es": [
            "Afiliados medios del mes: media de las personas dadas de alta en la Seguridad Social cada día del mes, por la "
            "provincia de su cuenta de cotización. Una persona con dos empleos cuenta dos veces.",
            "No incluye a los cuidadores no profesionales (convenios especiales de quienes cuidan a un familiar dependiente): "
            f"{_miles(carers[2026], 'es')} en {MONTH}.",
            "Se compara con el mismo mes del año anterior para descontar la estacionalidad. La Seguridad Social publica datos "
            "desestacionalizados solo para el total de España.",
        ], "en": [
            "Average registered workers in the month: the average number of people registered with Social Security on each day "
            "of the month, by the province of their contribution account. A person with two jobs counts twice.",
            "It excludes non-professional carers (special agreements for people caring for a dependent relative): "
            f"{_miles(carers[2026], 'en')} in November 2026.",
            "The comparison is with the same month a year earlier, to remove seasonality. Social Security publishes seasonally "
            "adjusted data only for Spain as a whole.",
        ]},
        rows=rows,
        geos=_geos(ch),
        extra={"facts": {"lowest": lo, "highest": hi}},
    )


BUILDERS = [paro_ccaa, afiliacion_ccaa]
