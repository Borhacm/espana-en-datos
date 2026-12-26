# Manual de los vídeos

Procedimiento de la rutina «España en datos: vídeos a YouTube» (lunes, miércoles y viernes, después de la de publicación). Hace dos cosas: mete en la cola el vídeo de la última pieza y publica el que toca. Cómo funciona el generador: [video/README.md](../video/README.md).

**Nadie revisa antes de publicar.** Valen las reglas 1, 2, 3 y 6 de [MANUAL.md](MANUAL.md) (cifras, neutralidad, veda y español sin rayas). Ante una duda seria, no publiques y explícalo en el resumen.

## 1. Preparar

`git checkout main && git pull --ff-only`, `cd video && npm ci` y `npm run cola`. Hacen falta Node 22.19 o posterior, `ffmpeg` y `uv`.

## 2. Revisar lo anterior

Busca en `cola.yaml` los publicados cuyo enlace sea de `app.metricool.com` y míralos en Metricool (`getScheduledPosts`):

- **`PUBLISHED`:** `npm run cola -- publicado <gráfico> youtube <publicUrl>` cambia el enlace por el de YouTube.
- **Error:** borra su bloque `publicado` para que vuelva a la cola, dilo en el resumen y no publiques nada más hoy.
- **Pendiente:** déjalo como está.

## 3. Añadir el vídeo de la última pieza

Mira en `editorial/calendario.yaml` y en `web/src/content/` qué piezas se han publicado desde el último vídeo añadido. Si ninguna es nueva, o no tiene gráficos de líneas (`line`) ni rankings (`rank`), pasa al paso 4. No añadas encuestas de intención de voto.

1. Elige **un** gráfico: el que cuente el hallazgo principal y se entienda sin leer la pieza.
2. Escribe `video/guiones/<id>.txt`: cuatro o cinco frases, unos 20 segundos. Empieza con una pregunta o el dato que sorprende, explica lo que se ve y termina con lo que significa. Modelos: los que ya hay en la carpeta.
3. Añade la entrada al final de `cola.yaml`, con la fecha de hoy, `redes: [youtube]`, título, texto y etiquetas.
4. **Comprueba cada frase del guion, el título y el texto contra el JSON.** La cola solo mira que las cifras existan: no ve si se atribuyen a quien no toca, ni si «casi el doble», «la que más» o «no ha parado de crecer» son verdad. Ceuta y Melilla, fuera de los extremos, como en los artículos.
5. `npm run cola -- crear` y mira varios fotogramas del vídeo (`ffmpeg`): que el gráfico llegue donde dice la voz, que nada se corte y que los subtítulos se lean.
6. Commit en `main` y `git pull --rebase origin main && git push origin main`. El workflow `videos.yml` sube el vídeo a la release.

## 4. Publicar el que toca

1. `npm run cola -- siguiente`. Si sale `[]`, no hay nada que publicar.
2. La dirección `video` tiene que dar 206: `curl -sL -r 0-99 -o /dev/null -w "%{http_code}" <video>` (con `-I` GitHub responde 401 aunque el vídeo esté). Si acabas de subir el commit, espera hasta 15 minutos a que termine `videos.yml`. Si no llega a dar 206, no publiques.
3. Mira en Metricool que no haya ya una publicación con ese título.
4. Prográmalo en Metricool (`createScheduledPost`, marca 7149935, solo YouTube) para hoy a las 18:00 de Madrid o, si ya ha pasado, para dentro de 10 minutos. `titulo`, `texto`, `etiquetas` y `privacidad` van tal cual; tipo `short`, categoría `EDUCATION`, `madeForKids: false`, `autoPublish: true`.
5. Solo si lo acepta: `npm run cola -- publicado <gráfico> youtube <plannerUrl>`, commit y push a `main`. Si el push falla, repítelo: sin esa anotación, el vídeo saldría dos veces.

Como mucho, un vídeo al día. No edites ni borres nada que ya esté en Metricool o en YouTube.

## 5. Terminar

Resumen breve en español: qué vídeo sale y a qué hora, qué se ha añadido a la cola, cuántas publicaciones van este mes de las 20 y cualquier problema.
