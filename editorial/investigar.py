# /// script
# requires-python = ">=3.10"
# dependencies = ["pypdfium2>=4"]
# ///
"""Comprueba la evidencia de una pieza (paso «Investigar la evidencia» del manual).

  uv run editorial/investigar.py <id>

Lee editorial/investigacion/<id>.md, abre cada enlace y busca en él la cita literal.
Termina con error si alguna evidencia que se va a usar no se puede comprobar.

Lo que NO comprueba: que la cita sostenga la afirmación. Eso es la segunda lectura, y la hace quien
prepara la pieza (campo «Segunda lectura»).
"""

import html
import re
import sys
import unicodedata
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

FOLDER = Path(__file__).resolve().parent / "investigacion"
TIPOS = {"norma", "sentencia", "informe oficial", "evaluación", "estudio"}
USOS = {"ficha", "texto", "contexto", "descartada"}
CAMPOS = ("Tipo", "Uso", "Enlace", "Fecha", "Cita", "Límite", "Segunda lectura")
MIN_CITA = 25  # caracteres: una cita más corta aparece en cualquier parte


def leer(texto: str) -> list[dict]:
    """Cada evidencia es un bloque «### E1. Afirmación» con líneas «- Campo: valor»."""
    out = []
    for bloque in re.split(r"^(?=#{2,3} )", texto, flags=re.M):
        m = re.match(r"### (E\d+)\. (.+)", bloque)
        if m:
            e = {"id": m[1], "afirmación": m[2].strip()}
            for campo, valor in re.findall(r"^- ([^:\n]+): *(.*)$", bloque, re.M):
                e[campo.strip()] = valor.strip()
            out.append(e)
    return out


def normalizar(t: str) -> str:
    """Solo letras y cifras: ignora espacios, guiones de corte y comillas, pero no el separador decimal."""
    t = unicodedata.normalize("NFKC", t).lower()
    t = re.sub(r"(?<=\d)[.,](?=\d)", "·", t)
    return "".join(c for c in t if c.isalnum() or c in "·%")


def contiene(pagina: str, cita: str) -> bool:
    """Todos los trozos de la cita (separados por [...]) están en la página y en ese orden."""
    pagina, desde = normalizar(pagina), 0
    for trozo in (normalizar(x) for x in re.split(r"\[(?:\.\.\.|…)\]", cita)):
        if not trozo:
            continue
        # Si el trozo empieza o acaba en cifra, que no sea parte de otra mayor (5 % dentro de 15 %)
        patron = (r"(?<![\d·])" if trozo[0].isdigit() else "") + re.escape(trozo)
        patron += r"(?![\d·])" if trozo[-1].isdigit() else ""
        m = re.compile(patron).search(pagina, desde)
        if not m:
            return False
        desde = m.end()
    return True


def descargar(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "es,en;q=0.8"})
    with urllib.request.urlopen(req, timeout=40) as r:
        datos, charset = r.read(), r.headers.get_content_charset() or "utf-8"
    if datos[:5] == b"%PDF-":
        import pypdfium2
        return "\n".join(p.get_textpage().get_text_range() for p in pypdfium2.PdfDocument(datos))
    t = datos.decode(charset, errors="replace")
    t = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", t)
    return html.unescape(re.sub(r"<[^>]+>", " ", t))


def abrir(url: str) -> tuple[str, str]:
    """(texto, error). Dos intentos: algunas webs oficiales cortan la descarga."""
    error = ""
    for _ in range(2):
        try:
            return descargar(url), ""
        except Exception as ex:  # red, HTTP o PDF dañado: para el resultado es lo mismo, no se ha leído
            error = f"{type(ex).__name__}: {ex}"
    return "", error


def defectos(e: dict) -> list[str]:
    out = [f"falta «{c}»" for c in CAMPOS if not e.get(c)]
    if e.get("Tipo") and e["Tipo"] not in TIPOS:
        out.append(f"tipo desconocido «{e['Tipo']}»")
    if e.get("Tipo") == "norma" and not e.get("Vigencia"):
        out.append("es una norma y falta «Vigencia»")
    if e.get("Cita") and len(normalizar(e["Cita"])) < MIN_CITA:
        out.append("la cita es demasiado corta para comprobarla")
    if e.get("Segunda lectura") and not e["Segunda lectura"].lower().startswith("sí"):
        out.append("la segunda lectura no la confirma")
    return out


def main(pid: str) -> int:
    f = FOLDER / f"{pid}.md"
    if not f.exists():
        sys.exit(f"No existe {f}. Copia editorial/investigacion/PLANTILLA.md")
    todas = leer(f.read_text(encoding="utf-8"))
    malos_usos = [e["id"] for e in todas if e.get("Uso") not in USOS]
    if malos_usos:
        sys.exit(f"«Uso» ausente o desconocido en: {', '.join(malos_usos)} (vale: {', '.join(sorted(USOS))})")
    ids = [e["id"] for e in todas]
    if len(ids) != len(set(ids)):
        sys.exit("Hay números de evidencia repetidos")
    usadas = [e for e in todas if e["Uso"] != "descartada"]
    if not usadas:
        sys.exit("No hay ninguna evidencia en uso")

    urls = sorted({e["Enlace"] for e in usadas if e.get("Enlace")})
    with ThreadPoolExecutor(6) as pool:
        paginas = dict(zip(urls, pool.map(abrir, urls)))

    fallos = 0
    for e in usadas:
        problemas = defectos(e)
        texto, error = paginas.get(e.get("Enlace", ""), ("", ""))
        if error:
            problemas.append(f"no se ha podido abrir el enlace ({error})")
        elif e.get("Enlace") and e.get("Cita") and not contiene(texto, e["Cita"]):
            problemas.append("la cita no está en el enlace")
        fallos += bool(problemas)
        print(f"{'MAL' if problemas else 'ok '} {e['id']:4s}{e['afirmación']}")
        for p in problemas:
            print(f"         {p}")

    print(f"\n{len(usadas) - fallos} de {len(usadas)} evidencias comprobadas; {len(todas) - len(usadas)} descartadas.")
    if fallos:
        print("Corrige las que fallan o márcalas «Uso: descartada». Lo que no se comprueba no se publica.")
    return 1 if fallos else 0


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1].startswith("-"):
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
