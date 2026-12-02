"""Resultados provisionales de las elecciones al Congreso del 29 de noviembre de 2026, ámbito nacional.

Fuente: Ministerio del Interior, web de resultados provisionales (resultados.29neleccionesgenerales.es), escrutinio
del Congreso. La web no responde a clientes sin navegador (CloudFront devuelve 403), así que las cifras se copiaron de
la página el 2 de diciembre de 2026 y se comprobaron una a una contra la tabla de resultados de Wikipedia, que cita la
misma fuente. Los resultados provisionales no incluyen el voto de los residentes en el extranjero (CERA); el escrutinio
definitivo lo publicará la Junta Electoral Central y, después, Infoelectoral.

Cuando Infoelectoral publique el fichero 02202611, datasets/elecciones.py lo podrá leer con build("202611").
"""

SOURCE = {
    "name": "Ministerio del Interior, resultados provisionales del 29N (Congreso)",
    "url": "https://resultados.29neleccionesgenerales.es/escrutinio/congreso",
    "license": "Información pública (Ley 37/2007 de reutilización)",
}
ELECTION = "2026-11-29"
RETRIEVED = "2026-12-02"

# Votos y escaños por candidatura, tal como los da Interior (las que tienen más de 50.000 votos)
CANDIDACIES = {
    "PP": (9_203_551, 132),
    "UPN-PP": (118_540, 2),
    "PSOE": (8_168_941, 116),
    "VOX": (4_555_225, 52),
    "FA": (1_434_767, 10),
    "NC-BC, PODEMOS, IU, SUMAR": (77_357, 0),  # Unidad del Pueblo Canario
    "COMPROMIS-EUPV-PODEM-ERPV": (395_727, 3),  # Compromís–Front Valencià
    "ERC": (849_520, 11),
    "ADELANTE ANDALUCÍA": (541_427, 4),
    "EH BILDU": (514_281, 7),
    "SALF": (462_618, 0),
    "JXCAT": (428_895, 5),
    "BNG": (287_072, 3),
    "EAJ-PNV": (257_067, 3),
    "CCA-1ºCAN": (129_066, 2),
    "PODEMOS": (91_891, 0),
    "FO": (89_676, 0),
    "PACMA": (83_764, 0),
    "ALHORA": (54_128, 0),
    "D21": (53_262, 0),
}
VALID = 28_290_539  # votos válidos: a candidaturas + en blanco
BLANK = 359_232
NULL = 303_309
VOTERS = 28_593_848
CENSUS = 35_957_796  # censo de residentes en España (CER)

# Las mismas series que las encuestas (datasets/encuestas.py). Como en la tabla de Wikipedia que recoge las encuestas:
# PP incluye UPN en Navarra; Sumar/FA es Frente Amplio, más Unidad del Pueblo Canario y Compromís–Front Valencià.
SERIES = {
    "PP": ["PP", "UPN-PP"],
    "PSOE": ["PSOE"],
    "Vox": ["VOX"],
    "Sumar": ["FA", "NC-BC, PODEMOS, IU, SUMAR", "COMPROMIS-EUPV-PODEM-ERPV"],
    "ERC": ["ERC"],
    "Junts": ["JXCAT"],
    "EH Bildu": ["EH BILDU"],
    "PNV": ["EAJ-PNV"],
    "BNG": ["BNG"],
    "CC": ["CCA-1ºCAN"],
    "AA": ["ADELANTE ANDALUCÍA"],
    "Podemos": ["PODEMOS"],
    "SALF": ["SALF"],
}


def build() -> dict:
    assert sum(s for _, s in CANDIDACIES.values()) == 350
    share = {k: round(100 * sum(CANDIDACIES[c][0] for c in cs) / VALID, 2) for k, cs in SERIES.items()}
    seats = {k: sum(CANDIDACIES[c][1] for c in cs) for k, cs in SERIES.items()}
    return {
        "id": "resultados-29n",
        "title": "Elecciones al Congreso del 29 de noviembre de 2026: resultados provisionales nacionales",
        "source": SOURCE,
        "election": ELECTION,
        "notes": [
            "Porcentaje sobre voto válido (candidaturas + en blanco), el mismo denominador que usan las encuestas.",
            "Resultados provisionales: sin el voto de los residentes en el extranjero (CERA).",
            "PP incluye UPN en Navarra. Sumar es la serie de Frente Amplio, con Unidad del Pueblo Canario y Compromís–Front "
            "Valencià, como en las encuestas.",
        ],
        "valid": VALID, "blank": BLANK, "null": NULL, "voters": VOTERS, "census": CENSUS,
        "turnout": round(100 * VOTERS / CENSUS, 2),
        "share": share,
        "seats": seats,
        "candidacies": {k: {"votes": v, "seats": s} for k, (v, s) in CANDIDACIES.items()},
        "retrieved": RETRIEVED,
    }
