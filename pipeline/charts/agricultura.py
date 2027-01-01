"""Tema Agricultura y alimentación (código AG): cuánto pesa el campo en la economía frente a la UE, qué produce, en qué
comunidades pesa más, cuánta tierra se riega, si la producción vale más por producir más o por precios más altos y quién
trabaja en el campo.

La sequía, las emisiones y los embalses están en Clima: aquí no se repiten."""

from lib import geo, sources
from lib.output import THEMES, chart

from .common import bi, dec, ine_ccaa

THEMES["agricultura"] = {"code": "AG", "title": "Agricultura y alimentación"}

CRE_TABLE = 80148   # INE, Contabilidad Regional: VAB por ramas de actividad y comunidad, precios corrientes
ESYRCE_YEAR = 2025  # MAPA, ESYRCE: resultados definitivos de 2025 (tabla 3.2, publicada el 4/9/2026)
ESYRCE_URL = ("https://www.mapa.gob.es/es/dam/jcr:37c119de-e42d-4597-923f-b7b7ccffb6df/"
              "3.2%20Distribuci%C3%B3n%20General%20de%20Grupos%20de%20cultivos%20y%20Cubiertas%20de%20suelo."
              "2026-09-04-08-45-29.xlsx")
ESYRCE_PAGE = "https://www.mapa.gob.es/es/estadistica/temas/estadisticas-agrarias/agricultura/esyrce/"

LIC_INE = "Reutilización libre citando la fuente"
SMALL = ("18", "19")


def _eurostat(dataset: str, name: str) -> dict:
    return {"name": name, "dataset": dataset, "license": "CC BY 4.0",
            "url": f"https://ec.europa.eu/eurostat/databrowser/view/{dataset}/default/table"}


EAA = "Eurostat, cuentas económicas de la agricultura"


def _art(code: str, lang: str) -> str:
    """Nombre de la comunidad con artículo cuando lo lleva en una frase."""
    name = geo.ccaa_name(code, lang)
    if lang == "es":
        return "el País Vasco" if code == "16" else name
    return f"the {name}" if code in ("04", "05", "10", "16") else name


def _last_final(flags: dict, geo_code: str = "ESP") -> str:
    """Último año con dato de España que Eurostat no marca como estimación ('e')."""
    return max(t for (g, t), f in flags.items() if g == geo_code and "e" not in f)


# ---------- España frente a Europa ----------

def europa_peso():
    """Peso de la agricultura, la ganadería, la silvicultura y la pesca en el valor añadido de cada país de la UE."""
    raw = sources.eurostat("nama_10_a10", unit="CP_MEUR", na_item="B1G", nace_r2=["A", "TOTAL"], sinceTimePeriod="2010")
    v = {(geo.from_eurostat(r["geo"]), r["nace_r2"], r["time"]): r["value"] for r in raw if geo.from_eurostat(r["geo"])}
    last = max(t for (c, n, t) in v if c == "ESP" and n == "A")
    members = [c for c in geo.EU27 if (c, "A", last) in v and (c, "TOTAL", last) in v]
    assert len(members) == 27 and ("EU27", "A", last) in v, members
    share = {c: round(100 * v[(c, "A", last)] / v[(c, "TOTAL", last)], 1) for c in [*members, "EU27"]}
    share_2010 = {c: round(100 * v[(c, "A", "2010")] / v[(c, "TOTAL", "2010")], 1) for c in ("ESP", "EU27", "FRA", "ITA", "DEU")}
    rank = 1 + sum(1 for c in members if share[c] > share["ESP"])   # con empates, el mejor puesto
    above = sorted((c for c in members if share[c] > share["ESP"]), key=lambda c: -share[c])
    big = {c: share[c] for c in ("FRA", "ITA", "DEU")}
    assert share["ESP"] > share["EU27"] and share["ESP"] > max(big.values()), (share["ESP"], share["EU27"], big)
    # Producción de la rama agraria: puesto de España entre los productores de la UE
    out = sources.eurostat("aact_eaa01", am_item="AM180000", indic_agr="PRD_BP", unit="MIO_EUR", time=last)
    o = {geo.from_eurostat(r["geo"]): r["value"] for r in out if geo.from_eurostat(r["geo"])}
    producers = sorted((c for c in geo.EU27 if c in o), key=lambda c: -o[c])
    prod_rank = producers.index("ESP") + 1
    prod_share = round(100 * o["ESP"] / o["EU27"], 1)
    rows = [{"geo": c, "time": last, "value": share[c]} for c in [*members, "EU27"]]
    return chart(
        id="age1-europa-peso",
        lens="europa", theme="agricultura",
        title=bi(f"El campo genera el {dec(share['ESP'], 'es')} % del valor añadido en España; en la UE, el "
                 f"{dec(share['EU27'], 'es')} %",
                 f"Farming generates {dec(share['ESP'], 'en')}% of value added in Spain; in the EU, "
                 f"{dec(share['EU27'], 'en')}%"),
        subtitle=bi(f"Valor añadido bruto de la agricultura, la ganadería, la silvicultura y la pesca, {last}, en % del valor "
                    f"añadido total. Por encima de España hay {len(above)} de los 27 países",
                    f"Gross value added of agriculture, livestock, forestry and fishing, {last}, as % of total value added. "
                    f"There are {len(above)} of the 27 countries above Spain"),
        unit=bi("% del valor añadido", "% of value added"),
        source=_eurostat("nama_10_a10", "Eurostat, cuentas nacionales"),
        notes={"es": ["Parte del valor añadido bruto de cada país, a precios corrientes, que generan la agricultura, la "
                      "ganadería, la silvicultura y la pesca (sección A de la CNAE). No incluye la industria de la "
                      "alimentación ni el comercio de alimentos.",
                      f"Los datos de {last} son provisionales. El valor añadido agrario depende mucho de las cosechas y de los "
                      "precios de cada año."],
               "en": ["Share of each country's gross value added, at current prices, generated by agriculture, livestock, "
                      "forestry and fishing (NACE section A). It excludes the food industry and food retail.",
                      f"Data for {last} are provisional. Agricultural value added depends heavily on each year's harvests and "
                      "prices."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "above_spain": above, "share_2010": share_2010,
               "output": {"year": last, "rank": prod_rank, "share_of_eu": prod_share,
                          "top": {c: round(o[c] / 1000, 1) for c in producers[:5]}, "EU27": round(o["EU27"] / 1000, 1)}},
    )


# Grupos de productos de la producción de la rama agraria (suman el total, AM180000). Códigos restados con "-".
GROUPS = {
    "hortalizas": (["AM040000", "AM050000"], bi("Hortalizas, patatas, plantas y flores", "Vegetables, potatoes, plants and flowers")),
    "fruta": (["AM060000", "-AM064000", "-AM065000"], bi("Fruta (sin uva ni aceituna)", "Fruit (excluding grapes and olives)")),
    "olivar": (["AM065000", "AM080000"], bi("Aceituna y aceite de oliva", "Olives and olive oil")),
    "vid": (["AM064000", "AM070000"], bi("Uva y vino", "Grapes and wine")),
    "cereales": (["AM010000"], bi("Cereales", "Cereals")),
    "otros_cultivos": (["AM020000", "AM030000", "AM090000"], bi("Otros cultivos (industriales y forrajes)",
                                                                  "Other crops (industrial and fodder)")),
    "porcino": (["AM112000"], bi("Porcino", "Pigs")),
    "bovino": (["AM111000"], bi("Vacuno", "Cattle")),
    "aves": (["AM115000", "AM122000"], bi("Aves y huevos", "Poultry and eggs")),
    "leche": (["AM121000"], bi("Leche", "Milk")),
    "otros_ganado": (["AM113000", "AM114000", "AM119000", "AM129000"], bi("Ovino, caprino y otros animales",
                                                                          "Sheep, goats and other animals")),
    "servicios": (["AM150000", "AM170000"], bi("Servicios y actividades secundarias", "Services and secondary activities")),
}


def europa_composicion():
    raw = sources.eurostat("aact_eaa01", geo=["ES", "EU27_2020"], indic_agr="PRD_BP", unit="MIO_EUR", sinceTimePeriod="2010")
    v = {(geo.from_eurostat(r["geo"]), r["am_item"], r["time"]): r["value"] or 0 for r in raw}
    flags = {(geo.from_eurostat(r["geo"]), r["time"]): r["flag"] for r in raw if r["am_item"] == "AM180000"}
    last = _last_final(flags)

    def part(g, t, codes):
        return sum(-v.get((g, c[1:], t), 0) if c.startswith("-") else v.get((g, c, t), 0) for c in codes)

    share = {}
    for g in ("ESP", "EU27"):
        for t in ("2010", last):
            tot = v[(g, "AM180000", t)]
            share[(g, t)] = {k: round(100 * part(g, t, cs) / tot, 1) for k, (cs, _) in GROUPS.items()}
            assert abs(sum(share[(g, t)].values()) - 100) < 0.6, (g, t, sum(share[(g, t)].values()))
    es, eu = share[("ESP", last)], share[("EU27", last)]
    fv = {g: round(share[(g, last)]["hortalizas"] + share[(g, last)]["fruta"], 1) for g in ("ESP", "EU27")}
    assert fv["ESP"] > fv["EU27"] and es["leche"] < eu["leche"], (fv, es["leche"], eu["leche"])
    biggest = max((k for k in GROUPS if k != "servicios"), key=es.get)
    total_bn = round(v[("ESP", "AM180000", last)] / 1000, 1)
    rows = [{"geo": k, "time": t, "value": share[(g, last)][k]} for k in GROUPS for t, g in (("0-ue", "EU27"), ("1-espana", "ESP"))]
    return chart(
        id="age2-europa-composicion",
        lens="europa", theme="agricultura",
        title=bi(f"Fruta y hortalizas son el {dec(fv['ESP'], 'es')} % de lo que produce el campo español; en la UE, el "
                 f"{dec(fv['EU27'], 'es')} %",
                 f"Fruit and vegetables make up {dec(fv['ESP'], 'en')}% of Spanish farm output; in the EU, "
                 f"{dec(fv['EU27'], 'en')}%"),
        subtitle=bi(f"Producción de la rama agraria por producto, {last}, en % del valor total a precios básicos. Punto hueco: "
                    f"media de la UE; punto lleno: España",
                    f"Output of the agricultural industry by product, {last}, as % of total value at basic prices. Hollow dot: "
                    f"EU average; solid dot: Spain"),
        unit=bi("% de la producción agraria", "% of agricultural output"),
        source=_eurostat("aact_eaa01", EAA),
        notes={"es": ["Reparto del valor de lo que producen las explotaciones agrarias de cada territorio, a precios básicos "
                      "(lo que cobran más las subvenciones ligadas al producto). Los grupos suman 100.",
                      "«Fruta y hortalizas» del título suma los dos primeros grupos; incluye plantas, flores y patatas, pero "
                      "no la uva ni la aceituna. La aceituna y el aceite van juntos porque unas explotaciones venden la "
                      "aceituna a la almazara y otras producen el aceite. No incluye la pesca ni la silvicultura."],
               "en": ["Breakdown of the value of what farms in each area produce, at basic prices (what they are paid plus "
                      "product-linked subsidies). The groups add up to 100.",
                      "\"Fruit and vegetables\" in the title adds the first two groups; it includes plants, flowers and "
                      "potatoes, but not grapes or olives. Olives and olive oil go together because some farms sell their "
                      "olives to the mill and others produce the oil. Fishing and forestry are not included."]},
        rows=rows,
        geos={k: {**label, "aggregate": True} for k, (_, label) in GROUPS.items()},
        extra={"dimensions": {"time": {"0-ue": bi("Media de la UE", "EU average"), "1-espana": bi("España", "Spain")}},
               "year": last, "shares": {f"{g}_{t}": d for (g, t), d in share.items()},
               "fruit_veg": fv, "biggest_group": biggest, "total_bn_eur": total_bn},
    )


# ---------- España por dentro ----------

def _cre() -> dict:
    """{(rama, comunidad): {año: VAB}} con rama 'agr' o 'vab' (total)."""
    out = {}
    for r in sources.ine_table(CRE_TABLE):
        if not r["series"].endswith("Dato base. Precios corrientes"):
            continue
        parts = r["series"].split(". ")
        code = ine_ccaa(parts[0])
        if code is None:
            continue
        if parts[1] == "Agricultura, ganadería, silvicultura y pesca":
            out.setdefault(("agr", code), {})[r["year"]] = r["value"]
        elif parts[1] == "Total CNAE":
            out.setdefault(("vab", code), {})[r["year"]] = r["value"]
    return out


def comunidades_peso():
    d = _cre()
    codes = sorted({c for (k, c) in d if k == "agr"})
    assert len(codes) == 20, codes
    last = max(d[("agr", "ES")])
    share = {c: round(100 * d[("agr", c)][last] / d[("vab", c)][last], 1) for c in codes}
    share_2000 = {c: round(100 * d[("agr", c)][2000] / d[("vab", c)][2000], 1) for c in codes}
    # Reparto del valor añadido agrario de España entre comunidades
    dist = {c: round(100 * d[("agr", c)][last] / d[("agr", "ES")][last], 1) for c in codes if c != "ES"}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=share.get), min(main, key=share.get)
    above_5 = sorted((c for c in main if share[c] >= 5), key=lambda c: -share[c])
    lower_than_2000 = [c for c in main if share[c] < share_2000[c]]
    rows = [{"geo": c, "time": str(last), "value": share[c]} for c in codes]
    return chart(
        id="agd1-comunidades-peso",
        lens="dentro", theme="agricultura",
        title=bi(f"El campo genera el {dec(share[hi], 'es')} % del valor añadido en {_art(hi, 'es')} y el "
                 f"{dec(share[lo], 'es')} % en {_art(lo, 'es')}",
                 f"Farming generates {dec(share[hi], 'en')}% of value added in {_art(hi, 'en')} and "
                 f"{dec(share[lo], 'en')}% in {_art(lo, 'en')}"),
        subtitle=bi(f"Valor añadido bruto de la agricultura, la ganadería, la silvicultura y la pesca, {last}, en % del valor "
                    f"añadido total de cada comunidad. España: {dec(share['ES'], 'es')} %",
                    f"Gross value added of agriculture, livestock, forestry and fishing, {last}, as % of each region's total "
                    f"value added. Spain: {dec(share['ES'], 'en')}%"),
        unit=bi("% del valor añadido", "% of value added"),
        source={"name": "INE, Contabilidad Regional de España", "dataset": f"Tabla {CRE_TABLE}", "license": LIC_INE,
                "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={CRE_TABLE}"},
        notes={"es": ["Parte del valor añadido bruto de cada comunidad, a precios corrientes, que generan la agricultura, la "
                      "ganadería, la silvicultura y la pesca. Se calcula sobre el valor añadido total, no sobre el PIB, como "
                      "en el gráfico E1.",
                      f"El dato de {last} es una primera estimación del INE y puede revisarse."],
               "en": ["Share of each region's gross value added, at current prices, generated by agriculture, livestock, "
                      "forestry and fishing. It is calculated on total value added, not on GDP, as in chart E1.",
                      f"The {last} figure is an initial INE estimate and may be revised."]},
        rows=rows,
        geos=geo.ccaa_table(codes),
        extra={"share_2000": share_2000, "distribution": dist,
               "spain_bn_eur": {"agr": {"2000": round(d[("agr", "ES")][2000] / 1e6, 1), str(last): round(d[("agr", "ES")][last] / 1e6, 1)},
                                "total": {"2000": round(d[("vab", "ES")][2000] / 1e6, 1), str(last): round(d[("vab", "ES")][last] / 1e6, 1)}}, "at_least_5": above_5, "lower_than_2000": lower_than_2000},
    )


ESYRCE_CCAA = {
    "GALICIA": "12", "PRINCIPADO DE ASTURIAS": "03", "CANTABRIA": "06", "PAÍS VASCO": "16",
    "COMUNIDAD FORAL DE NAVARRA": "15", "LA RIOJA": "17", "ARAGÓN": "02", "CATALUÑA": "09", "ILLES BALEARS": "04",
    "CASTILLA Y LEÓN": "07", "COMUNIDAD DE MADRID": "13", "CASTILLA-LA MANCHA": "08", "COMUNITAT VALENCIANA": "10",
    "REGIÓN DE MURCIA": "14", "EXTREMADURA": "11", "ANDALUCÍA": "01", "CANARIAS": "05", "ESPAÑA": "ES",
}


def comunidades_regadio():
    import openpyxl

    from lib.http import fetch

    wb = openpyxl.load_workbook(fetch(ESYRCE_URL, ".xlsx"), read_only=True, data_only=True)
    ws = wb["C06 TIERRAS DE CULTIVO TOT"]
    hdr = [str(c or "").strip() for c in next(r for r in ws.iter_rows(values_only=True) if r[1] == "Secano")]
    assert hdr[1:4] == ["Secano", "Regadío", "Invernadero"], hdr
    land = {}
    for row in ws.iter_rows(values_only=True):
        name = str(row[0] or "").strip()
        if name in ESYRCE_CCAA:
            sec, reg, inv, tot = (row[i] or 0 for i in (1, 2, 3, 4))
            assert abs(sec + reg + inv - tot) < 1, (name, sec, reg, inv, tot)
            land[ESYRCE_CCAA[name]] = {"secano": sec, "regadio": reg, "invernadero": inv, "total": tot}
    assert len(land) == 18, sorted(land)
    share = {c: round(100 * (x["regadio"] + x["invernadero"]) / x["total"], 1) for c, x in land.items()}
    main = [c for c in land if c != "ES"]
    hi, lo = max(main, key=share.get), min(main, key=share.get)
    # Qué parte de la superficie regada de España está en cada comunidad
    irrigated = {c: x["regadio"] + x["invernadero"] for c, x in land.items()}
    dist = {c: round(100 * irrigated[c] / irrigated["ES"], 1) for c in main}
    greenhouse = {c: round(100 * land[c]["invernadero"] / land["ES"]["invernadero"], 1) for c in main}
    rows = [{"geo": c, "time": str(ESYRCE_YEAR), "value": share[c]} for c in sorted(land)]
    return chart(
        id="agd2-comunidades-regadio",
        lens="dentro", theme="agricultura",
        title=bi(f"Se riega el {dec(share[hi], 'es')} % de la tierra de cultivo en {_art(hi, 'es')} y el "
                 f"{dec(share[lo], 'es')} % en {_art(lo, 'es')}",
                 f"{dec(share[hi], 'en')}% of cropland is irrigated in {_art(hi, 'en')} and {dec(share[lo], 'en')}% in "
                 f"{_art(lo, 'en')}"),
        subtitle=bi(f"Superficie de regadío e invernadero, en % de las tierras de cultivo de cada comunidad, {ESYRCE_YEAR}. "
                    f"España: {dec(share['ES'], 'es')} %",
                    f"Irrigated and greenhouse area, as % of each region's cropland, {ESYRCE_YEAR}. Spain: "
                    f"{dec(share['ES'], 'en')}%"),
        unit=bi("% de la tierra de cultivo", "% of cropland"),
        source={"name": "MAPA, Encuesta sobre Superficies y Rendimientos de Cultivos (ESYRCE)",
                "dataset": f"Tabla 3.2, resultados definitivos de {ESYRCE_YEAR}", "url": ESYRCE_PAGE,
                "license": "Reutilización libre citando la fuente (Ley 37/2007)"},
        notes={"es": ["Parte de las tierras de cultivo (herbáceos, leñosos, barbechos y huertos) que se riega o está bajo "
                      "invernadero. No incluye prados, pastos ni monte.",
                      "Es una encuesta por muestreo de parcelas, hecha entre mayo y agosto: mide la superficie preparada para "
                      "regar, no cuánta agua se usa ni si ese año hubo agua suficiente. El MAPA no publica Ceuta y Melilla."],
               "en": ["Share of cropland (arable crops, permanent crops, fallow land and kitchen gardens) that is irrigated or "
                      "under greenhouses. Meadows, pasture and woodland are excluded.",
                      "It is a sample survey of plots, carried out between May and August: it measures land set up for "
                      "irrigation, not how much water is used or whether there was enough water that year. The Ministry does "
                      "not publish Ceuta and Melilla."]},
        rows=rows,
        geos=geo.ccaa_table(sorted(land)),
        extra={"hectares": {c: {k: round(x) for k, x in v.items()} for c, v in land.items()},
               "share_of_spain_irrigated": dist, "share_of_spain_greenhouse": greenhouse},
    )


# ---------- España en el tiempo ----------

def tiempo_precios():
    """Valor de la producción agraria descompuesto en volumen y precio, índices 2010 = 100."""
    raw = sources.eurostat("aact_eaa05", geo=["ES", "EU27_2020"], am_item=["AM180000", "AM200000"], indic_agr="PRD_BP",
                           unit="I10", p_adj=["NV", "VOL", "NP"], sinceTimePeriod="2010")
    v = {(geo.from_eurostat(r["geo"]), r["am_item"], r["p_adj"], r["time"]): r["value"] for r in raw}
    flags = {(geo.from_eurostat(r["geo"]), r["time"]): r["flag"] for r in raw
             if r["am_item"] == "AM180000" and r["p_adj"] == "NV"}
    last = _last_final(flags)
    years = [t for t in sorted({t for (g, i, p, t) in v if g == "ESP"}) if t <= last]
    first = years[0]
    keys = {"valor": "NV", "volumen": "VOL", "precio": "NP"}
    series = {k: {t: v[("ESP", "AM180000", p, t)] for t in years} for k, p in keys.items()}
    for t in years:   # valor = volumen x precio
        assert abs(series["valor"][t] - series["volumen"][t] * series["precio"][t] / 100) < 1.5, t
    val, vol, pr = (series[k][last] for k in ("valor", "volumen", "precio"))
    assert pr > vol, (pr, vol)
    vol_peak = max((t for t in years if t < "2023"), key=lambda t: series["volumen"][t])
    inputs = {t: v[("ESP", "AM200000", "NP", t)] for t in years}
    eu = {k: v[("EU27", "AM180000", p, last)] for k, p in keys.items()}
    eu_series = {k: {t: v[("EU27", "AM180000", p, t)] for t in years} for k, p in keys.items()}
    est = max(t for (g, i, p, t) in v if g == "ESP")
    estimate = {"year": est, **{k: v[("ESP", "AM180000", p, est)] for k, p in keys.items()}} if est > last else None
    rows = [{"time": t, "series": k, "value": series[k][t]} for k in keys for t in years]
    return chart(
        id="agt1-valor-precio-volumen",
        lens="tiempo", theme="agricultura",
        title=bi(f"Desde {first}, lo que produce el campo vale un {dec(val - 100, 'es')} % más, y los precios han subido "
                 f"más que el volumen",
                 f"Since {first}, farm output is worth {dec(val - 100, 'en')}% more, and prices have risen more than "
                 f"volume"),
        subtitle=bi(f"Producción de la rama agraria en España: valor a precios corrientes, volumen y precio, índice {first} = "
                    f"100, {first}-{last}",
                    f"Output of the agricultural industry in Spain: value at current prices, volume and price, index "
                    f"{first} = 100, {first}-{last}"),
        unit=bi(f"índice, {first} = 100", f"index, {first} = 100"),
        source=_eurostat("aact_eaa05", EAA),
        notes={"es": ["Valor de la producción agraria a precios básicos y sus dos componentes: el volumen (lo que se produce, a "
                      "precios constantes) y el precio (deflactor implícito). El valor es el volumen por el precio.",
                      "Son precios nominales, sin descontar la inflación general. El precio es el que reciben las explotaciones, "
                      f"no el que paga el consumidor en la tienda. Eurostat publica ya una estimación de {est} que no se "
                      "incluye porque aún puede cambiar bastante." if estimate else
                      "Son precios nominales, sin descontar la inflación general. El precio es el que reciben las explotaciones, "
                      "no el que paga el consumidor en la tienda."],
               "en": ["Value of agricultural output at basic prices and its two components: volume (what is produced, at "
                      "constant prices) and price (implicit deflator). Value is volume times price.",
                      "These are nominal prices, not adjusted for general inflation. The price is what farms receive, not what "
                      f"consumers pay in the shop. Eurostat has already published an estimate for {est}, which is left out "
                      "because it may still change considerably." if estimate else
                      "These are nominal prices, not adjusted for general inflation. The price is what farms receive, not what "
                      "consumers pay in the shop."]},
        rows=rows,
        extra={"dimensions": {"series": {"valor": bi("Valor", "Value"), "volumen": bi("Volumen", "Volume"),
                                         "precio": bi("Precio", "Price")}},
               "short_labels": {"valor": bi("Valor", "Value"), "volumen": bi("Volumen", "Volume"),
                                "precio": bi("Precio", "Price")},
               "series_values": series, "volume_peak_before_2023": {"year": vol_peak, "value": series["volumen"][vol_peak]},
               "input_prices": inputs, "eu_last": eu, "eu_series": eu_series, "estimate": estimate},
    )


def tiempo_trabajo():
    """Trabajo agrario en unidades de trabajo anual: asalariado y no asalariado (titulares y familiares)."""
    raw = sources.eurostat("aact_ali01", geo=["ES", "EU27_2020"], sinceTimePeriod="2010")
    v = {(geo.from_eurostat(r["geo"]), r["am_item"], r["time"]): r["value"] for r in raw}
    flags = {(geo.from_eurostat(r["geo"]), r["time"]): r["flag"] for r in raw if r["am_item"] == "AM400000"}
    last = _last_final(flags)
    years = [t for t in sorted({t for (g, i, t) in v if g == "ESP"}) if t <= last]
    first = years[0]
    keys = {"asalariado": "AM420000", "no_asalariado": "AM410000"}
    series = {k: {t: v[("ESP", c, t)] for t in years} for k, c in keys.items()}
    total = {t: v[("ESP", "AM400000", t)] for t in years}
    share = {t: round(100 * series["asalariado"][t] / total[t], 1) for t in years}
    cross = next(t for t in years if series["asalariado"][t] > series["no_asalariado"][t])
    assert all(series["asalariado"][t] > series["no_asalariado"][t] for t in years if t >= cross), cross
    eu_share = {t: round(100 * v[("EU27", "AM420000", t)] / v[("EU27", "AM400000", t)], 1) for t in (first, last)}
    change = {k: round(100 * (series[k][last] / series[k][first] - 1), 1) for k in keys}
    change["total"] = round(100 * (total[last] / total[first] - 1), 1)
    eu_change = round(100 * (v[("EU27", "AM400000", last)] / v[("EU27", "AM400000", first)] - 1), 1)
    rows = [{"time": t, "series": k, "value": round(series[k][t], 1)} for k in keys for t in years]
    return chart(
        id="agt2-trabajo",
        lens="tiempo", theme="agricultura",
        title=bi(f"El trabajo asalariado es ya el {dec(share[last], 'es')} % del trabajo en el campo; en {first}, el "
                 f"{dec(share[first], 'es')} %",
                 f"Paid employees now do {dec(share[last], 'en')}% of farm work; in {first}, {dec(share[first], 'en')}%"),
        subtitle=bi(f"Trabajo agrario en España en miles de unidades de trabajo anual (UTA), asalariado y no asalariado "
                    f"(titulares de la explotación y sus familiares), {first}-{last}",
                    f"Farm labour in Spain in thousand annual work units (AWU), paid and unpaid (holders and their family "
                    f"members), {first}-{last}"),
        unit=bi("miles de UTA", "thousand AWU"),
        source=_eurostat("aact_ali01", EAA),
        notes={"es": ["Trabajo en la agricultura y la ganadería medido en unidades de trabajo anual: una UTA es el trabajo de "
                      "una persona a jornada completa durante un año. Dos personas a media jornada son una UTA.",
                      "No cuenta personas, sino trabajo: el empleo temporal de las campañas de recogida entra por las horas "
                      "trabajadas. No incluye la silvicultura ni la pesca."],
               "en": ["Work in agriculture and livestock measured in annual work units: one AWU is the work of one person "
                      "full-time for a year. Two people working half-time are one AWU.",
                      "It counts work, not people: seasonal harvest jobs are included through the hours worked. Forestry and "
                      "fishing are excluded."]},
        rows=rows,
        extra={"dimensions": {"series": {"asalariado": bi("Asalariado", "Paid employees"),
                                         "no_asalariado": bi("No asalariado (titulares y familiares)",
                                                             "Unpaid (holders and family)")}},
               "short_labels": {"asalariado": bi("Asalariado", "Paid"), "no_asalariado": bi("No asalariado", "Unpaid")},
               "total": total, "salaried_share": share, "crossover_year": cross, "eu_salaried_share": eu_share,
               "change_pct": change, "eu_total_change_pct": eu_change},
    )


BUILDERS = [europa_peso, europa_composicion, comunidades_peso, comunidades_regadio, tiempo_precios, tiempo_trabajo]
