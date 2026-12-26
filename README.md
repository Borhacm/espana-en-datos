# España en datos

España contada con datos abiertos: economía, vivienda, empleo, política y territorio, comparados con Europa, entre comunidades y con el pasado. Sustituye a la antigua web de espanaendatos.bocal.online (FastAPI en Render, archivada en `~/Spain-grpahic`).

Hermano de [Europa en datos](https://europa.bocal.online): misma arquitectura (Astro estático + D3, pipeline en Python que escribe JSON versionado en git), con la piel visual de bocal.online (Bricolage Grotesque + Inter, ink/paper/brand).

## Miradas

- **España frente a Europa**: España con la media de la UE y los países de su tamaño.
- **España por dentro**: diferencias entre comunidades y quién gobierna en cada una.
- **España en el tiempo**: desde 2008, la pandemia y el inicio de la legislatura.

## Especial elecciones del 29N

`/elecciones-29n/`: seguimiento de encuestas con media propia (EL-1), simulador de escaños, mapa de 2023 por provincia y municipio (EL-2) y presidencias autonómicas desde 1980 (EL-3). Metodología completa en `/metodologia/`.

**Veda electoral (LOREG, art. 69.7):** del 24 al 28 de noviembre no se pueden publicar encuestas. El seguimiento y la posición inicial del simulador se ocultan en el navegador esos días. Además, hay que **volver a publicar el 24 de noviembre** sin encuestas nuevas y no actualizar `encuestas` hasta las 21.00 del 29.

## Datos

```
pipeline/
  lib/          descargas con caché, geografía (códigos INE), lectores (Eurostat, OCDE, Wikipedia)
  datasets/     datasets base, reutilizados por varios gráficos:
                gobiernos (presidencias autonómicas), encuestas, elecciones (Infoelectoral),
                escanos (reparto de 2026 por población, LOREG art. 162)
  charts/       un módulo por tema; elecciones.py = especial 29N y datos del simulador
data/base/      salida de datasets/
data/charts/    un JSON por gráfico
data/geo/       geometrías (IGN vía es-atlas)
```

Uso, desde `pipeline/`:

```
uv run run.py                         todo (usa la caché de data/raw)
uv run run.py --refresh               vuelve a descargar todo
uv run run.py --only charts.elecciones  solo el especial
```

## Web

Desde `web/`: `npm run dev`, `npm run build`, `npm run check` (dibuja todos los gráficos sin interfaz con Playwright y comprueba que el simulador reproduce el resultado de 2023).

### Animación de los gráficos

- Cada gráfico hace su entrada una vez, cuando el lector llega a él. Líneas, rankings, comparaciones y matrices dejan en `ctx.scene` una función que los dibuja en cualquier punto entre 0 y 1 (`web/src/scripts/charts/motion.ts`); encuestas, gobiernos, mapa electoral y simulador usan GSAP (`intros.ts`).
- Las series de ocho fechas o más llevan «Reproducir», salvo en las historias guiadas. En las líneas, las etiquetas solo enseñan datos publicados, nunca cifras interpoladas.
- Un gráfico nuevo con estos renderizadores no necesita configurar nada. Con «menos movimiento» activado en el sistema no hay animación, y al imprimir todo sale en su estado final.

## Vídeos para LinkedIn, Shorts y Reels

Desde `video/`: `npm run crear -- <id del gráfico>` convierte un gráfico de líneas o un ranking en un vídeo vertical con su portada; con `--vertical`, en 9:16. Opciones en [video/README.md](video/README.md).

## Reglas editoriales

- Describir, no atribuir: que una comunidad gobernada por un partido tenga un dato mejor o peor no prueba que sea por ese partido. Las fichas de política comparan con grupo de control y citan evaluaciones independientes.
- Mismo formato y exigencia para todos los partidos.
- Cada cifra del texto, comprobada contra el JSON del gráfico antes de publicar.
- Publicación automática sin revisión previa (decisión de Borja, 6 de octubre de 2026): por eso las comprobaciones de `editorial/MANUAL.md` son obligatorias.

## Publicación editorial

La rutina «espana-publicacion» de la app de Claude (lunes, miércoles y viernes a las 8.30) actualiza las encuestas y publica la pieza del día de [editorial/calendario.yaml](editorial/calendario.yaml) siguiendo [editorial/MANUAL.md](editorial/MANUAL.md): nota los lunes, artículo con tres miradas los miércoles y viernes. Cada pieza deja su tabla de verificación en `editorial/registro/<id>.md`. El workflow de publicación vuelve a compilar la web solo al empezar la veda (24 de noviembre, 00.05) y al cerrar los colegios (29 de noviembre, 21.05).

Repositorio: `Borhacm/espana-en-datos`. Cada push a `main` se publica en https://espanaendatos.bocal.online con GitHub Pages (`.github/workflows/pages.yml`).

Proyecto independiente de [Bocal](https://bocal.online).
