"""Registro de gráficos. Cada tema es un módulo (charts/<tema>.py) con BUILDERS; añádelo aquí.
Las notas (charts/notas/) se registran solas."""

from . import agricultura, autonomias, ciencia, clima, congreso, demografia, desigualdad, educacion, elecciones, empleo, energia, fiscalidad, igualdad, industria, inmigracion, jovenes, justicia, legislatura, notas, productividad, sanidad, territorio, transporte, turismo, vivienda

BUILDERS = [*elecciones.BUILDERS, *congreso.BUILDERS, *vivienda.BUILDERS, *legislatura.BUILDERS, *empleo.BUILDERS, *demografia.BUILDERS, *inmigracion.BUILDERS, *autonomias.BUILDERS, *sanidad.BUILDERS, *educacion.BUILDERS, *fiscalidad.BUILDERS, *energia.BUILDERS, *productividad.BUILDERS, *jovenes.BUILDERS, *territorio.BUILDERS, *clima.BUILDERS, *turismo.BUILDERS, *desigualdad.BUILDERS, *justicia.BUILDERS, *industria.BUILDERS, *ciencia.BUILDERS, *transporte.BUILDERS, *igualdad.BUILDERS, *agricultura.BUILDERS, *notas.BUILDERS]
