# Manual de los vídeos

Procedimiento de la rutina «En datos: vídeos a YouTube» (**uno al día**). Publica en el canal de YouTube «en datos», que comparten España en datos y Europa en datos. Hace dos cosas: mete en la cola los vídeos de las piezas nuevas de las dos webs y publica el que toca, alternando una web y otra. Cómo funciona el generador: [video/README.md](../video/README.md).

**Nadie revisa antes de publicar.** Valen las reglas 1, 2, 3 y 6 de [MANUAL.md](MANUAL.md) (cifras, neutralidad, veda y español sin rayas). Ante una duda seria, no publiques y explícalo en el resumen.

## 1. Preparar

`git checkout main && git pull --ff-only`, `cd video && npm ci` y `npm run cola`. Hacen falta Node 22.19 o posterior, `ffmpeg` y `uv`.

## 2. Revisar lo anterior

Los vídeos se suben a YouTube desde GitHub, y antes de subir uno se comprueba solo que el anterior salió en público. Aquí solo hay que cerrar los que se programaron con el método antiguo: si en `cola.yaml` queda algún enlace de `app.metricool.com`, míralo en Metricool (`getScheduledPosts`):

- **`PUBLISHED`:** `npm run cola -- publicado <gráfico> youtube <publicUrl>` cambia el enlace por el de YouTube.
- **Error:** borra su bloque `publicado` para que vuelva a la cola, dilo en el resumen y no publiques nada más hoy.
- **Pendiente:** déjalo como está.

## 3. Añadir vídeos

Sale uno al día y las dos webs publican menos que eso: el resto se saca de piezas anteriores. Mantén **entre 2 y 3 vídeos pendientes por web** y añade, como mucho, uno por web en cada ejecución.

- **España:** mira en `editorial/calendario.yaml` y en `web/src/content/` qué piezas se han publicado desde el último vídeo añadido. Si no hay ninguna nueva, sirve una anterior sin vídeo cuyo dato siga vigente.
- **Europa:** `npm run cola -- actualizar-europa` descarga la última versión de su web en `video/.europa/` (no edites nada ahí: es una copia). Elige la pieza más reciente de `video/.europa/web/src/content/` que no tenga vídeo; si no hay ninguna nueva, sirve una anterior. Sus gráficos llevan `europa/` delante en todas las órdenes y en la cola: `europa/vig1-precio-real`, con el guion en `video/guiones/europa/vig1-precio-real.txt`. Si no añades ninguno de Europa, deja `europa.ref` como estaba (`git checkout europa.ref`).

Solo valen los gráficos de líneas (`line`) y los rankings (`rank`); los de Europa con objetivos o filtros dan error al crear el vídeo. Si no hay nada que añadir, pasa al paso 4. No añadas encuestas de intención de voto.

1. Elige **un** gráfico: el que cuente el hallazgo principal y se entienda sin leer la pieza.
2. Escribe `video/guiones/<id>.txt` siguiendo «Cómo se cuenta», más abajo.
3. Añade la entrada al final de `cola.yaml`, con la fecha de hoy, `redes: [youtube]`, título (el gancho, en 60 caracteres como mucho), texto y etiquetas. **Sin enlaces:** YouTube no los admite en el canal. La fuente se añade sola.
4. **Comprueba cada frase del guion, el título y el texto contra el JSON.** La cola solo mira que las cifras existan: no ve si se atribuyen a quien no toca, ni si «casi el doble», «la que más» o «no ha parado de crecer» son verdad. Ceuta y Melilla, fuera de los extremos, como en los artículos. En Europa, no confundas la UE con la zona del euro, y respeta las cautelas de las notas del gráfico al comparar países.
5. Graba la voz (abajo, «La voz»). Sin grabación, el vídeo ni se genera ni se publica.
6. `npm run cola -- crear` y mira varios fotogramas (`ffmpeg`), incluidos el primero y el último: que se entienda sin sonido, que nada se corte ni se pise y que el gráfico llegue donde dice la voz. Cada vídeo tarda unos 4 minutos.
7. Commit en `main` y `git pull --rebase origin main && git push origin main`. El workflow `videos.yml` sube el vídeo a la release.

### Cómo se cuenta

Un vídeo cuenta **una sola idea**, en 25 o 30 segundos: de cinco a siete frases de 105 caracteres como mucho. No es leer el gráfico en voz alta.

1. **Gancho** (primera frase, a pantalla completa). Algo que quien mira no espera, o una pregunta que quiera responder: «La provincia que más crece no es Madrid». Tiene que decir de qué se habla y ser verdad tal cual. Nada de «hoy vamos a ver».
2. **Desarrollo** (tres o cuatro frases con el gráfico). Cada una añade algo y empuja a la siguiente: lo que se creería, lo que pasa de verdad, el extremo contrario, el porqué si la pieza lo sostiene. Pocas cifras, las que se recuerdan.
3. **Cierre** (última frase, a pantalla completa). Responde al gancho con la conclusión y termina con una pregunta que se pueda contestar en los comentarios. Nunca acabes en una cifra suelta.

La ficha de arriba del guion es lo que se lee en pantalla: `gancho`, `titular` y `unidad` del gráfico, `cierre` y `pregunta`. Quita del gráfico lo que no se cuenta (`series`, `ocultar`) y destaca lo que sí (`destacar`). Si una fila visible contradice lo que se dice (Ceuta por encima de «la comunidad donde más sube»), ocúltala y dilo en el texto de `cola.yaml` si cambia la lectura.

### La voz

La graba vidIQ con una voz de ElevenLabs, siempre la misma: **Carolina, `UOIqAnmS11Reiei1Ytkc`**. Cuesta 14 créditos por encargo de hasta 1.000 letras, unos tres vídeos, y la cuenta recibe 20 gratis al día. **No compres créditos.**

1. `npm run cola -- voces` da los encargos pendientes, ya agrupados.
2. Reclama los créditos del día (`vidiq_daily_credits_claim`) y mira el saldo (`vidiq_balance`). Si no llega para un encargo, déjalo para mañana.
3. `vidiq_voiceover_generate` con `scriptLines` tal cual, ese `voiceId` y `maxCredits: 14`. Si no acaba en el momento, `vidiq_job_poll`. No repitas un encargo ya cobrado.
4. Reparte los audios (uno por frase, en orden) entre los guiones del encargo: `npm run cola -- guardar-voz <gráfico> Carolina <url 1> <url 2> …`. Se guardan en `video/voces/`, que va en el commit.

Si cambias una frase del guion, su grabación deja de valer y hay que repetirla: grábalo cuando esté cerrado.

## 4. Publicar el que toca

1. `npm run cola -- siguiente`. Ya alterna las dos webs y solo da vídeos con voz grabada: publica lo que diga. Si sale `[]`, no hay nada que publicar.
2. La dirección `video` tiene que dar 206: `curl -sL -r 0-99 -o /dev/null -w "%{http_code}" <video>` (con `-I` GitHub responde 401 aunque el vídeo esté). Si acabas de subir el commit, espera hasta 40 minutos a que termine `videos.yml`. Si no llega a dar 206, no publiques.
3. Lánzalo: `gh api -X POST repos/Borhacm/espana-en-datos/actions/workflows/videos.yml/dispatches -f ref=main -f 'inputs[youtube]=publicar'`. Lo programa para las 18:00 de Madrid, o para dentro de 15 minutos si ya es tarde, y anota el enlace en `cola.yaml` con su propio commit en `main`.
4. Espera a que termine (unos minutos) y lee el registro del trabajo `youtube`. Ha ido bien si acaba en verde y el vídeo consta como publicado en `cola.yaml` después de un `git pull`. En YouTube estará privado hasta su hora.
5. Si falla, el registro dice por qué. Repítelo **una vez**: si el vídeo llegó a subirse, lo reconoce por el título y solo lo anota. Si vuelve a fallar, déjalo y explícalo en el resumen. `invalid_grant` significa que el permiso ha caducado y Borja tiene que renovarlo.

Como mucho, un vídeo al día. **No lo publiques por Metricool** aunque falle la subida: saldría dos veces. No edites ni borres nada que ya esté en YouTube.

## 5. Terminar

Resumen breve en español: qué vídeo sale y a qué hora, qué se ha añadido a la cola, cuántos créditos de vidIQ quedan y cualquier problema.
