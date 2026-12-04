"""Genera los datos de la web en data/.

Uso (desde pipeline/):
    uv run run.py                  datasets base y todos los gráficos (usa la caché de data/raw)
    uv run run.py --refresh        vuelve a descargar todo
    uv run run.py --only encuestas solo lo que contenga "encuestas" en su nombre

Una ejecución con --only no modifica lo demás.
"""

import sys
import traceback

from datasets import cis, congreso, elecciones, encuestas, escanos, generales, gobiernos, participacion, provincias_29n, resultados_29n
from lib import http
from lib.output import write, write_base

# (nombre, función, json compacto)
BASE = [
    ("gobiernos", gobiernos.build, False),
    ("encuestas", encuestas.build, False),
    # Serie cerrada: después del 29N no se vuelve a descargar (ver editorial/MANUAL.md)
    ("encuestas-2023", encuestas.build_2023, False),
    ("resultados-29n", resultados_29n.build, False),
    ("provincias-29n", provincias_29n.build, False),
    ("congreso-202307", lambda: elecciones.build("202307"), True),
    ("escanos-2026", escanos.build, False),
    ("congreso-xv", congreso.build, True),
    ("congreso-explorador", congreso.build_explorer, True),
    ("participacion", participacion.build, False),
    ("generales-escanos", generales.build, False),
    ("cis-problemas", cis.build, False),
]
# Datasets que dependen de los gráficos (se escriben después de ellos)
LATE = [("simulador", lambda: __import__("charts.elecciones", fromlist=["simulador"]).simulador(), True)]


def main(args: list[str]) -> int:
    http.REFRESH = "--refresh" in args
    only = args[args.index("--only") + 1] if "--only" in args else None
    failed = []

    for name, build, compact in BASE:
        if only and only not in name:
            continue
        try:
            d = build()
        except Exception:
            failed.append(name)
            traceback.print_exc()
            continue
        path = write_base(d, compact)
        for w in d.get("warnings", []):
            print(f"AVISO {name}: {w}")
        print(f"ok  base/{path.name:<28} {path.stat().st_size // 1024:>6} KB")

    try:
        from charts import BUILDERS
    except ImportError:
        BUILDERS = []
    built = []
    for build in BUILDERS:
        if only and only not in build.__module__:
            continue
        try:
            result = build()
        except Exception:
            failed.append(f"{build.__module__}.{build.__name__}")
            traceback.print_exc()
            continue
        # Un constructor puede devolver un gráfico o varios (si comparten el cálculo)
        for c in result if isinstance(result, list) else [result]:
            built.append(c)
            print(f"ok  {c['id']:<32} {len(c['rows']):>6} filas")
    write(built)

    for name, build, compact in LATE:
        if only and only not in name and only not in "charts.elecciones":
            continue
        try:
            path = write_base(build(), compact)
            print(f"ok  base/{path.name:<28} {path.stat().st_size // 1024:>6} KB")
        except Exception:
            failed.append(name)
            traceback.print_exc()

    for name in failed:
        print(f"ERR {name}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
