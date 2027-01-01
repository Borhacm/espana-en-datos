# Manual de los vídeos

Procedimiento de la rutina «España en datos: vídeos a YouTube» (lunes, miércoles y viernes, después de la de publicación). Publica en el canal de YouTube «en datos», que comparten España en datos y Europa en datos. Hace dos cosas: mete en la cola los vídeos de las piezas nuevas de las dos webs y publica el que toca, alternando una web y otra. Cómo funciona el generador: [video/README.md](../video/README.md).

**Nadie revisa antes de publicar.** Valen las reglas 1, 2, 3 y 6 de [MANUAL.md](MANUAL.md) (cifras, neutralidad, veda y español sin rayas). Ante una duda seria, no publiques y explícalo en el resumen.

## 1. Preparar

`git checkout main && git pull --ff-only`, `cd video && npm ci` y `npm run cola`. Hacen falta Node 22.19 o posterior, `ffmpeg` y `uv`.

## 2. Revisar lo anterior

Busca en `cola.yaml` los publicados cuyo enlace sea de `app.metricool.com` y míralos en Metricool (`getScheduledPosts`):

- **`PUBLISHED`:** `npm run cola -- publicado <gráfico> youtube <publicUrl>` cambia el enlace por el de YouTube.
- **Error:** borra su bloque `publicado` para que vuelva a la cola, dilo en el resumen y no publiques nada más hoy.
- **Pendiente:** déjalo como está.

## 3. Añadir vídeos

Salen tres a la semana y las dos webs publican más piezas que eso, así que la cola no lo recoge todo: **si una web tiene ya 3 vídeos pendientes, no le añadas más.** En cada ejecución, como mucho uno por web.

- **España:** mira en `editorial/calendario.yaml` y en `web/src/content/` qué piezas se han publicado desde el último vídeo añadido.
- **Europa:** `npm run cola -- actualizar-europa` descarga la última versión de su web en `video/.europa/` (no edites nada ahí: es una copia). Elige la pieza más reciente de `video/.europa/web/src/content/` que no tenga vídeo; si no hay ninguna nueva, sirve una anterior. Sus gráficos llevan `europa/` delante en todas las órdenes y en la cola: `europa/vig1-precio-real`, con el guion en `video/guiones/europa/vig1-precio-real.txt`. Si no añades ninguno de Europa, deja `europa.ref` como estaba (`git checkout europa.ref`).

Solo valen los gráficos de líneas (`line`) y los rankings (`rank`); los de Europa con objetivos o filtros dan error al crear el vídeo. Si no hay nada que añadir, pasa al paso 4. No añadas encuestas de intención de voto.

1. Elige **un** gráfico: el que cuente el hallazgo principal y se entienda sin leer la pieza.
2. Escribe `video/guiones/<id>.txt`: cuatro o cinco frases, unos 20 segundos. Empieza con una pregunta o el dato que sorprende, explica lo que se ve y termina con lo que significa. Modelos: los que ya hay en la carpeta.
3. Añade la entrada al final de `cola.yaml`, con la fecha de hoy, `redes: [youtube]`, título, texto y etiquetas.
4. **Comprueba cada frase del guion, el título y el texto contra el JSON.** La cola solo mira que las cifras existan: no ve si se atribuyen a quien no toca, ni si «casi el doble», «la que más» o «no ha parado de crecer» son verdad. Ceuta y Melilla, fuera de los extremos, como en los artículos. En Europa, no confundas la UE con la zona del euro, y respeta las cautelas de las notas del gráfico al comparar países.
5. `npm run cola -- crear` y mira varios fotogramas del vídeo (`ffmpeg`): que el gráfico llegue donde dice la voz, que nada se corte y que los subtítulos se lean.
6. Commit en `main` y `git pull --rebase origin main && git push origin main`. El workflow `videos.yml` sube el vídeo a la release.

## 4. Publicar el que toca

1. `npm run cola -- siguiente`. Ya alterna las dos webs: publica lo que diga. Si sale `[]`, no hay nada que publicar.
2. La dirección `video` tiene que dar 206: `curl -sL -r 0-99 -o /dev/null -w "%{http_code}" <video>` (con `-I` GitHub responde 401 aunque el vídeo esté). Si acabas de subir el commit, espera hasta 15 minutos a que termine `videos.yml`. Si no llega a dar 206, no publiques.
3. Mira en Metricool que no haya ya una publicación con ese título.
4. Prográmalo en Metricool (`createScheduledPost`, marca 7149935, solo YouTube) para hoy a las 18:00 de Madrid o, si ya ha pasado, para dentro de 10 minutos. `titulo`, `texto`, `etiquetas` y `privacidad` van tal cual; tipo `short`, categoría `EDUCATION`, `madeForKids: false`, `autoPublish: true`.
5. Solo si lo acepta: `npm run cola -- publicado <gráfico> youtube <plannerUrl>`, commit y push a `main`. Si el push falla, repítelo: sin esa anotación, el vídeo saldría dos veces.

Como mucho, un vídeo al día. No edites ni borres nada que ya esté en Metricool o en YouTube.

## 5. Terminar

Resumen breve en español: qué vídeo sale y a qué hora, qué se ha añadido a la cola, cuántas publicaciones van este mes de las 20 y cualquier problema.
