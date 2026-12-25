"""Tema Transporte (código TR): cuánto se viaja en tren en España frente a Europa y qué peso tiene frente al coche y el
autobús, cuántos pasajeros mueven los aeropuertos de cada comunidad y cuántos coches hay por habitante, cómo ha cambiado
el tren desde la liberalización de la alta velocidad y cómo se han recuperado los aeropuertos desde 2019.

Las emisiones del transporte ya están en el tema Clima (cle2-europa-sectores): aquí no se repiten."""

from collections import defaultdict

from lib import geo, sources
from lib.output import THEMES, chart

from .common import bi, dec, es_num, ordinal_en, pct
from .educacion import NUTS2

THEMES["transporte"] = {"code": "TR", "title": "Transporte"}

EUROSTAT_TRANSPORT = {"name": "Eurostat, estadísticas de transporte", "license": "CC BY 4.0"}
INE_TP_TABLE = 49359
INE_TP = {"name": "INE, Estadística de Transporte de Personas", "dataset": f"Tabla {INE_TP_TABLE}",
          "url": f"https://www.ine.es/jaxiT3/Tabla.htm?t={INE_TP_TABLE}", "license": "Reutilización libre citando la fuente"}
SMALL = ("18", "19")   # Ceuta y Melilla: no protagonizan titulares


def _src(dataset: str, label: str | None = None) -> dict:
    return {**EUROSTAT_TRANSPORT, "dataset": label or dataset,
            "url": f"https://ec.europa.eu/eurostat/databrowser/view/{dataset}/default/table"}


def _art(code: str, lang: str) -> str:
    """Nombre de la comunidad con artículo cuando lo lleva en una frase («el País Vasco», «the Canary Islands»)."""
    name = geo.ccaa_name(code, lang)
    if lang == "es":
        return "el País Vasco" if code == "16" else name
    return f"the {name}" if code in ("04", "05", "10", "16") else name


def _cap(s: str) -> str:
    return s[0].upper() + s[1:]


# ---------- España frente a Europa ----------

def europa_tren():
    """Kilómetros recorridos en tren por habitante y año, países de la UE."""
    raw = sources.eurostat("rail_pa_total", unit="MIO_PKM", sinceTimePeriod="2015")
    v = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in raw}
    # Último año con España y al menos 23 de los 27 países (Chipre y Malta no tienen tren)
    last = max(t for (c, t) in v if c == "ESP" and sum((m, t) in v for m in geo.EU27) >= 23)
    members = [c for c in geo.EU27 if (c, last) in v and v[(c, last)] > 0]
    missing = [c for c in geo.EU27 if c not in members and c not in ("CYP", "MLT")]
    pop_raw = sources.eurostat("demo_gind", indic_de="JAN", sinceTimePeriod="2015")
    pop = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in pop_raw}
    per = {c: round(1e6 * v[(c, last)] / pop[(c, last)]) for c in members}
    rank = 1 + sum(1 for c in members if per[c] > per["ESP"])
    # Crecimiento de los viajeros-kilómetro desde 2019
    growth = {c: pct(v[(c, "2019")], v[(c, last)]) for c in members if (c, "2019") in v}
    g_rank = 1 + sum(1 for c in growth if growth[c] > growth["ESP"])
    # UE: último año con el agregado de Eurostat
    eu_year = max(t for (c, t) in v if c == "EU27")
    eu_per = round(1e6 * v[("EU27", eu_year)] / pop[("EU27", eu_year)])
    es_same = round(1e6 * v[("ESP", eu_year)] / pop[("ESP", eu_year)])
    es_2019 = round(1e6 * v[("ESP", "2019")] / pop[("ESP", "2019")])
    rows = [{"geo": c, "time": last, "value": per[c]} for c in members]
    return chart(
        id="tre1-europa-tren",
        lens="europa", theme="transporte",
        title=bi(f"Cada habitante de España recorre {es_num(per['ESP'])} km al año en tren; en Francia, "
                 f"{es_num(per['FRA'])}",
                 f"Each person in Spain travels {es_num(per['ESP'])} km a year by train; in France, "
                 f"{es_num(per['FRA'])}"),
        subtitle=bi(f"Viajeros-kilómetro en tren por habitante, {last}. España es la {rank}.ª de {len(members)}",
                    f"Rail passenger-kilometres per inhabitant, {last}. Spain ranks {ordinal_en(rank)} of {len(members)}"),
        unit=bi("km por habitante", "km per inhabitant"),
        source={**_src("rail_pa_total", "rail_pa_total y demo_gind")},
        notes={"es": ["Kilómetros que recorren en tren todos los viajeros dentro de cada país en un año (viajeros-kilómetro), "
                      "divididos por su población a 1 de enero. Incluye cercanías, media y larga distancia, pero no metro ni "
                      "tranvía.",
                      "Cuenta los kilómetros recorridos en el país, sea cual sea la residencia del viajero. Chipre y Malta no "
                      "tienen tren." + (f" Sin dato de {last}: {', '.join(geo.country_name(c, 'es') for c in missing)}."
                                         if missing else "")],
               "en": ["Kilometres travelled by train by all passengers within each country in a year (passenger-kilometres), "
                      "divided by its population on 1 January. It includes suburban, regional and long-distance services, "
                      "but not metro or tram.",
                      "It counts kilometres travelled in the country, whatever the passenger's residence. Cyprus and Malta "
                      "have no railways." + (f" No data for {last}: {', '.join(geo.country_name(c, 'en') for c in missing)}."
                                              if missing else "")]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.country_table(r["geo"] for r in rows),
        extra={"rank": rank, "growth_since_2019": growth, "growth_rank": g_rank, "growth_countries": len(growth),
               "eu": {"year": eu_year, "per_inhabitant": eu_per, "spain_same_year": es_same},
               "spain_2019_per_inhabitant": es_2019,
               "pkm_mio": {t: v[("ESP", t)] for t in ("2015", "2019", last)}},
    )


MODES = {"CAR": bi("Coche", "Car"), "BUS_TOT": bi("Autobús", "Bus and coach"), "TRN": bi("Tren", "Train")}


def europa_reparto():
    """Reparto de los viajeros-kilómetro por tierra entre coche, autobús y tren, España frente a la UE."""
    raw = sources.eurostat("tran_hv_psmod", geo=["ES", "EU27_2020"], sinceTimePeriod="2005")
    v = {(geo.from_eurostat(r["geo"]), r["vehicle"], r["time"]): r["value"] for r in raw}
    year = max(t for (c, k, t) in v if all((x, m, t) in v for x in ("ESP", "EU27") for m in MODES))
    share = {c: {m: v[(c, m, year)] for m in MODES} for c in ("ESP", "EU27")}
    years = sorted({t for (c, k, t) in v if c == "ESP" and k == "TRN"})
    train = {c: {t: v[(c, "TRN", t)] for t in years if (c, "TRN", t) in v} for c in ("ESP", "EU27")}
    bus = {c: {t: v[(c, "BUS_TOT", t)] for t in ("2005", "2019", year) if (c, "BUS_TOT", t) in v} for c in ("ESP", "EU27")}
    car = {c: {t: v[(c, "CAR", t)] for t in ("2005", "2019", year) if (c, "CAR", t) in v} for c in ("ESP", "EU27")}
    for c in share:   # los tres modos suman 100
        assert abs(sum(share[c].values()) - 100) < 0.5, share
    rows = [{"geo": m, "time": t, "value": share[c][m]} for m in MODES for t, c in (("0-ue", "EU27"), ("1-espana", "ESP"))]
    return chart(
        id="tre2-europa-reparto",
        lens="europa", theme="transporte",
        title=bi(f"El tren ya suma el {dec(share['ESP']['TRN'], 'es')} % de los kilómetros que se recorren por tierra en España; "
                 f"en {years[0]}, el {dec(train['ESP'][years[0]], 'es')} %",
                 f"Rail now accounts for {dec(share['ESP']['TRN'], 'en')}% of kilometres travelled over land in Spain; in "
                 f"{years[0]}, {dec(train['ESP'][years[0]], 'en')}%"),
        subtitle=bi(f"Reparto de los viajeros-kilómetro por tierra entre coche, autobús y tren, {year}, en %. Punto hueco: "
                    f"media de la UE ({dec(share['EU27']['TRN'], 'es')} % en tren); punto lleno: España",
                    f"Split of passenger-kilometres over land between car, bus and train, {year}, in %. Hollow dot: EU "
                    f"average ({dec(share['EU27']['TRN'], 'en')}% by train); solid dot: Spain"),
        unit=bi("% de los viajeros-km", "% of passenger-km"),
        source=_src("tran_hv_psmod"),
        notes={"es": ["Parte de los kilómetros que recorren los viajeros por tierra dentro de cada país que se hacen en coche, "
                      "en autobús y en tren. No incluye el avión, el barco, la bicicleta ni los desplazamientos a pie.",
                      "Los kilómetros en coche son estimaciones de cada país y no siempre se miden igual. La serie de la UE "
                      "tiene saltos por cambios de método en algunos países: compárese mejor el último año."],
               "en": ["Share of the kilometres travelled by passengers over land within each country that are made by car, by "
                      "bus and coach and by train. It excludes air, sea, cycling and walking.",
                      "Car kilometres are national estimates and are not always measured the same way. The EU series has "
                      "breaks due to changes of method in some countries: the latest year is the best comparison."]},
        rows=rows,
        geos={k: {**label, "aggregate": True} for k, label in MODES.items()},
        extra={"dimensions": {"time": {"0-ue": bi("Media de la UE", "EU average"), "1-espana": bi("España", "Spain")}},
               "year": year, "shares": share, "train_series": train, "bus": bus, "car": car},
    )


# ---------- España por dentro ----------

def _population(years):
    raw = sources.eurostat("demo_r_d2jan", sex="T", age="TOTAL", geo=list(NUTS2), sinceTimePeriod=min(years))
    return {(NUTS2[r["geo"]], r["time"]): r["value"] for r in raw}


def comunidades_avion():
    """Pasajeros de avión por habitante en los aeropuertos de cada comunidad."""
    raw = sources.eurostat("tran_r_avpa_nm", tra_meas="PAS_CRD", unit="THS_PAS", geo=list(NUTS2), sinceTimePeriod="2019")
    v = {(NUTS2[r["geo"]], r["time"]): r["value"] for r in raw}
    last = max(t for (c, t) in v if c == "ES")
    pop = _population(["2019"])
    pyear = last if ("ES", last) in pop else max(t for (c, t) in pop if c == "ES")
    codes = sorted(c for c in NUTS2.values() if v.get((c, last)))
    without = sorted(c for c in NUTS2.values() if c not in codes)
    per = {c: round(1000 * v[(c, last)] / pop[(c, pyear)], 1) for c in codes}
    main = [c for c in codes if c not in ("ES", *SMALL)]
    hi = max(main, key=per.get)
    islands = ("04", "05")
    mainland = [c for c in main if c not in islands]
    top_main = max(mainland, key=per.get)
    regions = [c for c in codes if c != "ES"]
    share = {c: round(100 * v[(c, last)] / v[("ES", last)], 1) for c in regions}
    share_pop = {c: round(100 * pop[(c, pyear)] / pop[("ES", pyear)], 1) for c in regions}
    change = {c: pct(v[(c, "2019")], v[(c, last)]) for c in codes if v.get((c, "2019"))}
    rows = [{"geo": c, "time": last, "value": per[c]} for c in codes]
    return chart(
        id="trd1-comunidades-avion",
        lens="dentro", theme="transporte",
        title=bi(f"Los aeropuertos de {_art(hi, 'es')} mueven {dec(per[hi], 'es')} pasajeros por habitante; los de "
                 f"{_art(top_main, 'es')}, {dec(per[top_main], 'es')}",
                 f"Airports in {_art(hi, 'en')} handle {dec(per[hi], 'en')} passengers per inhabitant; those in "
                 f"{_art(top_main, 'en')}, {dec(per[top_main], 'en')}"),
        subtitle=bi(f"Pasajeros de avión que llegan o salen de los aeropuertos de cada comunidad, por habitante, {last}. "
                    f"España: {dec(per['ES'], 'es')}",
                    f"Air passengers arriving at or departing from each region's airports, per inhabitant, {last}. Spain: "
                    f"{dec(per['ES'], 'en')}"),
        unit=bi("pasajeros por habitante", "passengers per inhabitant"),
        source=_src("tran_r_avpa_nm", "tran_r_avpa_nm y demo_r_d2jan"),
        notes={"es": [f"Pasajeros que embarcan o desembarcan en los aeropuertos de cada comunidad en {last}, sean residentes o "
                      f"visitantes, divididos por su población a 1 de enero de {pyear}. Un viaje de ida y vuelta cuenta dos "
                      f"veces en cada aeropuerto.",
                      "Sin dato: " + ", ".join(geo.ccaa_name(c, "es") for c in without) + ", sin aeropuertos con tráfico "
                      "suficiente para esta estadística o con su dato sin publicar. Los vuelos entre dos aeropuertos "
                      "españoles cuentan en los dos."],
               "en": [f"Passengers boarding or leaving aircraft at each region's airports in {last}, whether residents or "
                      f"visitors, divided by its population on 1 January {pyear}. A return trip counts twice at each airport.",
                      "No data: " + ", ".join(geo.ccaa_name(c, "en") for c in without) + ", which have no airports with "
                      "enough traffic for these statistics or whose figure is not published. Flights between two Spanish "
                      "airports count at both."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"passengers_mio": {c: round(v[(c, last)] / 1000, 1) for c in codes}, "share_passengers": share,
               "share_population": share_pop, "change_since_2019": change, "without_data": without},
    )


def comunidades_coches():
    """Turismos por cada mil habitantes en cada comunidad."""
    raw = sources.eurostat("tran_r_vehst", vehicle="CAR", unit="P_THAB", geo=list(NUTS2), sinceTimePeriod="2010")
    v = {(NUTS2[r["geo"]], r["time"]): r["value"] for r in raw}
    last = max(t for (c, t) in v if c == "ES")
    codes = sorted(c for c in NUTS2.values() if (c, last) in v)
    main = [c for c in codes if c not in ("ES", *SMALL)]
    hi, lo = max(main, key=lambda c: v[(c, last)]), min(main, key=lambda c: v[(c, last)])
    low3 = sorted(main, key=lambda c: v[(c, last)])[:3]
    change = {c: round(v[(c, last)] - v[(c, "2010")]) for c in codes if (c, "2010") in v}
    eu_raw = sources.eurostat("road_eqs_carhab", unit="NR", geo=["ES", "EU27_2020"], sinceTimePeriod="2010")
    eu = {(geo.from_eurostat(r["geo"]), r["time"]): r["value"] for r in eu_raw}
    eu_year = max(t for (c, t) in eu if c == "EU27" and ("ESP", t) in eu)
    rows = [{"geo": c, "time": last, "value": v[(c, last)]} for c in codes]
    return chart(
        id="trd2-comunidades-coches",
        lens="dentro", theme="transporte",
        title=bi(f"{_cap(_art(hi, 'es'))} tiene {es_num(v[(hi, last)])} coches por cada mil habitantes; "
                 f"{_art(lo, 'es')}, {es_num(v[(lo, last)])}",
                 f"{_cap(_art(hi, 'en'))} has {es_num(v[(hi, last)])} cars per thousand inhabitants; {_art(lo, 'en')}, "
                 f"{es_num(v[(lo, last)])}"),
        subtitle=bi(f"Turismos matriculados por cada mil habitantes, {last}. España: {es_num(v[('ES', last)])}",
                    f"Registered passenger cars per thousand inhabitants, {last}. Spain: {es_num(v[('ES', last)])}"),
        unit=bi("coches por mil habitantes", "cars per thousand inhabitants"),
        source=_src("tran_r_vehst", "tran_r_vehst y road_eqs_carhab"),
        notes={"es": ["Turismos en circulación a 31 de diciembre, según el registro de vehículos de la DGT, por cada mil "
                      "habitantes. No incluye motos, furgonetas ni camiones.",
                      "Cada coche se asigna al domicilio de su titular. Las flotas de las empresas de alquiler y de renting "
                      "cuentan donde la empresa las matricula, que no siempre es donde circulan."],
               "en": ["Passenger cars on the road on 31 December, according to the DGT (Spain's traffic authority) vehicle "
                      "register, per thousand inhabitants. It excludes motorcycles, vans and lorries.",
                      "Each car is assigned to its owner's address. Fleets of rental and leasing companies count where the "
                      "company registers them, which is not always where they are driven."]},
        rows=sorted(rows, key=lambda r: r["geo"]),
        geos=geo.ccaa_table(r["geo"] for r in rows),
        extra={"lowest3": low3, "change_since_2010": change, "spain_2010": v.get(("ES", "2010")),
               "eu": {"year": eu_year, "EU27": eu[("EU27", eu_year)], "ESP": eu[("ESP", eu_year)]}},
    )


# ---------- España en el tiempo ----------

RAIL = {
    "alta": ("Alta Velocidad", bi("Alta velocidad", "High-speed")),
    "larga": ("Resto ferrocarril larga distancia", bi("Resto de larga distancia", "Other long-distance")),
    "media": ("Ferrocarril: Media distancia", bi("Media distancia", "Regional")),
}


def _ine_annual(rows, name):
    acc = defaultdict(list)
    for r in rows:
        if r["series"] == f"{name}. Viajeros transportados. Total Nacional" and "-" in r["period"]:
            acc[r["year"]].append(r["value"])
    return {y: sum(x) / 1000 for y, x in acc.items() if len(x) == 12}   # millones de viajeros, solo años completos


def tiempo_tren():
    raw = sources.ine_table(INE_TP_TABLE)
    s = {k: _ine_annual(raw, name) for k, (name, _) in RAIL.items()}
    cer = _ine_annual(raw, "Ferrocarril: Cercanías")
    tot = _ine_annual(raw, "Interurbano por ferrocarril")
    public = {k: _ine_annual(raw, name) for k, name in (("urban_bus", "Transporte urbano regular por autobús"),
                                                        ("metro", "Urbano por metro"),
                                                        ("intercity_bus", "Interurbano por autobús regular"))}
    years = sorted(set.intersection(*(set(x) for x in s.values())))
    last = years[-1]
    r1 = lambda k, y: round(s[k][y], 1)
    ave_change = pct(s["alta"][2019], s["alta"][last])
    ld = {y: s["alta"][y] + s["larga"][y] for y in years}
    ave_share = {y: round(100 * s["alta"][y] / ld[y], 1) for y in (years[0], 2019, last)}
    # Año parcial: enero-octubre del año en curso frente al mismo periodo del anterior
    months = defaultdict(dict)
    for r in raw:
        if r["series"] == "Alta Velocidad. Viajeros transportados. Total Nacional" and "-" in r["period"]:
            months[r["year"]][int(r["period"][-2:])] = r["value"]
    cur = max(months)
    ytd = None
    if cur > last:
        n = max(months[cur])
        ytd = {"year": cur, "months": n, "change": pct(sum(months[cur - 1][m] for m in range(1, n + 1)),
                                                        sum(months[cur][m] for m in range(1, n + 1)))}
    assert s["alta"][last] > s["alta"][2019] > s["larga"][2019], s
    rows = [{"time": str(y), "series": k, "value": r1(k, y)} for k in RAIL for y in years]
    return chart(
        id="trt1-tren-servicios",
        lens="tiempo", theme="transporte",
        title=bi(f"Los viajeros de alta velocidad pasaron de {dec(r1('alta', 2019), 'es')} millones en 2019 a "
                 f"{dec(r1('alta', last), 'es')} en {last}",
                 f"High-speed rail passengers rose from {dec(r1('alta', 2019), 'en')} million in 2019 to "
                 f"{dec(r1('alta', last), 'en')} million in {last}"),
        subtitle=bi(f"Viajeros de tren por tipo de servicio, en millones al año, {years[0]}-{last}. Sin cercanías",
                    f"Rail passengers by type of service, in millions a year, {years[0]}-{last}. Excluding suburban rail"),
        unit=bi("millones de viajeros", "million passengers"),
        source=INE_TP,
        notes={"es": ["Viajeros que suben a un tren de cada tipo de servicio en España, de todas las empresas, sumados los doce "
                      "meses del año. Media distancia incluye los trenes regionales y los de alta velocidad de media "
                      "distancia (Avant).",
                      "Las cercanías se dejan fuera del gráfico porque mueven diez veces más viajeros y borrarían las demás "
                      "líneas; el texto da sus cifras. El INE estima los datos de algunas empresas pequeñas."],
               "en": ["Passengers boarding a train of each type of service in Spain, from all operators, adding up the twelve "
                      "months of the year. Regional includes regional trains and medium-distance high-speed services (Avant).",
                      "Suburban rail is left out of the chart because it carries ten times as many passengers and would "
                      "flatten the other lines; the text gives its figures. INE estimates the data of some small operators."]},
        rows=rows,
        extra={"dimensions": {"series": {k: lab for k, (_, lab) in RAIL.items()}},
               "short_labels": {"alta": bi("Alta velocidad", "High-speed"), "larga": bi("Resto larga", "Other long"),
                                "media": bi("Media", "Regional")},
               "events": [{"time": "2020", "label": bi("Pandemia", "Pandemic")},
                          {"time": "2021", "label": bi("Llega la competencia", "Competition arrives")}],
               "high_speed_change_since_2019": ave_change, "high_speed_share_long_distance": ave_share,
               "suburban": {y: round(cer[y], 1) for y in (2019, 2020, last) if y in cer},
               "all_rail": {y: round(tot[y], 1) for y in (2019, last) if y in tot},
               "regional": {y: r1("media", y) for y in (2019, 2022, 2023, last)},
               "high_speed_ytd": ytd,
               "public_transport_mio": {k: {y: round(x[y], 1) for y in (2019, last)} for k, x in public.items()},
               "public_transport_change": {k: pct(x[2019], x[last]) for k, x in public.items()},
               "suburban_change": pct(cer[2019], cer[last])},
    )


def tiempo_avion():
    raw = sources.eurostat("avia_paoc", unit="PAS", tra_meas="PAS_CRD", freq="A", schedule="TOTAL",
                           tra_cov=["TOTAL", "NAT", "INTL"], geo=["ES", "EU27_2020"], sinceTimePeriod="2005")
    v = {(geo.from_eurostat(r["geo"]), r["tra_cov"], int(r["time"])): r["value"] for r in raw}
    years = sorted(y for (c, k, y) in v if c == "ESP" and k == "TOTAL" and ("EU27", "TOTAL", y) in v)
    BASE, last = 2019, years[-1]
    idx = {c: {y: round(100 * v[(c, "TOTAL", y)] / v[(c, "TOTAL", BASE)], 1) for y in years} for c in ("ESP", "EU27")}
    since = {c: pct(v[(c, "TOTAL", BASE)], v[(c, "TOTAL", last)]) for c in ("ESP", "EU27")}
    split = {k: pct(v[("ESP", k, BASE)], v[("ESP", k, last)]) for k in ("NAT", "INTL")}
    low = min(years, key=lambda y: v[("ESP", "TOTAL", y)])
    back = {c: min(y for y in years if y > low and v[(c, "TOTAL", y)] >= v[(c, "TOTAL", BASE)]) if any(
        y > low and v[(c, "TOTAL", y)] >= v[(c, "TOTAL", BASE)] for y in years) else None for c in ("ESP", "EU27")}
    es_share_eu = {y: round(100 * v[("ESP", "TOTAL", y)] / v[("EU27", "TOTAL", y)], 1) for y in (years[0], BASE, last)}
    assert since["ESP"] > since["EU27"] > 0, since
    rows = [{"geo": c, "time": str(y), "value": idx[c][y]} for c in ("ESP", "EU27") for y in years]
    return chart(
        id="trt2-avion",
        lens="tiempo", theme="transporte",
        title=bi(f"Los aeropuertos españoles movieron en {last} un {dec(since['ESP'], 'es')} % más de pasajeros que en "
                 f"{BASE}; los de la UE, un {dec(since['EU27'], 'es')} %",
                 f"Spanish airports handled {dec(since['ESP'], 'en')}% more passengers in {last} than in {BASE}; EU "
                 f"airports, {dec(since['EU27'], 'en')}%"),
        subtitle=bi(f"Pasajeros de avión, índice {BASE} = 100, España y UE, {years[0]}-{last}",
                    f"Air passengers, index {BASE} = 100, Spain and EU, {years[0]}-{last}"),
        unit=bi(f"Índice ({BASE} = 100)", f"Index ({BASE} = 100)"),
        source=_src("avia_paoc"),
        notes={"es": ["Pasajeros que embarcan o desembarcan en los aeropuertos de cada país, en vuelos nacionales e "
                      "internacionales. En la UE, un vuelo entre dos países miembros cuenta en los dos.",
                      "Incluye a los turistas extranjeros, que son la mayoría del tráfico internacional de España."],
               "en": ["Passengers boarding or leaving aircraft at each country's airports, on domestic and international "
                      "flights. In the EU, a flight between two member states counts in both.",
                      "It includes foreign tourists, who make up most of Spain's international traffic."]},
        rows=rows,
        geos=geo.country_table(["ESP", "EU27"]),
        extra={"ref_line": {"value": 100, "label": bi(str(BASE), str(BASE))},
               "short_labels": {"ESP": bi("España", "Spain"), "EU27": bi("UE", "EU")},
               "change_since_base": since, "spain_split_change": split, "low": {"year": low, "index": idx["ESP"][low]},
               "back_to_base": back, "spain_share_of_eu": es_share_eu,
               "passengers_mio": {c: {y: round(v[(c, "TOTAL", y)] / 1e6, 1) for y in (years[0], BASE, low, last)}
                                  for c in ("ESP", "EU27")},
               "spain_national_mio": {y: round(v[("ESP", "NAT", y)] / 1e6, 1) for y in (BASE, last)}},
    )


BUILDERS = [europa_tren, europa_reparto, comunidades_avion, comunidades_coches, tiempo_tren, tiempo_avion]
