# Vídeos para LinkedIn, Shorts y Reels

Convierte cualquier gráfico de líneas o ranking de la web en un vídeo vertical (MP4, 1080 × 1350, 30 fps, sin sonido, de entre 11 y 15 segundos) con su portada en PNG.

```
cd video
npm ci                                  la primera vez
npm run crear -- --lista                gráficos disponibles
npm run crear -- ent1-generacion        vídeo en español
```

Salen en `video/salida/` (no se sube a git). Hace falta Node 22.19 o posterior y `ffmpeg`.

## Las dos webs

Sirve para España en datos y para [Europa en datos](https://github.com/Borhacm/europa-en-datos), que tienen la misma estructura. Los gráficos de Europa llevan `europa/` delante, también en la cola y en los guiones:

```
npm run crear -- europa/vig1-precio-real --vertical
```

Sus datos se descargan solos en `.europa/` (no se sube a git), en la versión que dice `europa.ref`. `npm run cola -- actualizar-europa` la pone al día: si cambian los datos de un vídeo pendiente, se genera otra vez. El código está en `origen.mjs`. Los gráficos con objetivos o filtros todavía no se dibujan.

## Opciones

| Opción | Qué hace |
|---|---|
| `--destacar solar,carbon` | Líneas: esas series en grande y en color; las demás, en gris. Rankings: esas filas en ocre, además de España y la UE; vale el nombre (`--destacar Andalucía`) |
| `--filas 28` | Solo rankings: cuántas filas se ven |
| `--sin-posicion` | Solo rankings: sin el número de posición |
| `--marcar solar:2019` | Solo líneas: para un momento en ese dato y deja la cifra escrita. Admite varias, separadas por comas |
| `--titulo "..."` | Otro titular. Comprueba sus cifras contra el JSON: el automático ya está verificado, este no |
| `--nota "..."` | Frase añadida a la fuente, por ejemplo qué no se muestra |
| `--vertical` | 1080 × 1920 para YouTube Shorts e Instagram Reels. Sale con `-vertical` en el nombre |
| `--voz` | Short con locución, apertura y cierre, a partir de `guiones/<id>.txt`. Va con `--vertical` |
| `--en` | Versión en inglés |

Ejemplo completo:

```
npm run crear -- ent1-generacion --destacar solar,carbon --marcar solar:2019 --nota "La hidráulica y otras fuentes no se muestran."
```

## Shorts y Reels

`--vertical` deja sin contenido lo que tapa la aplicación (220 px arriba, 370 abajo y 150 a la derecha del gráfico) y empieza a dibujar medio segundo antes. La letra es mayor y los rankings de más de 14 filas se resumen a unas 10 (con `--filas 20` salen todas las comunidades).

## Shorts con voz

`--voz`, siempre con `--vertical`, usa otra plantilla (`plantilla-corto.html`): fondo oscuro, 1440 × 2560 a 60 fps y tres escenas, que son apertura, gráfico y cierre. El guion, en `guiones/<id>.txt`, tiene dos partes: lo que se lee y lo que se dice.

```
gancho: La alta velocidad perdió a dos de cada tres viajeros
titular: Viajeros de alta velocidad en España
unidad: Millones al año
series: alta
cierre: Casi el doble de viajeros que antes de la pandemia
pregunta: ¿Has cambiado el coche o el avión por el tren?
---
La alta velocidad perdió a dos de cada tres viajeros en un solo año. Mira lo que pasó después.
[2019] En 2019, estos trenes movían a 22,4 millones de viajeros.
```

- **Ficha:** las cinco primeras son obligatorias, menos `series`. Opcionales: `series` (solo esas líneas), `destacar` (líneas o filas en color), `ocultar` (filas fuera del ranking) y `nombre <clave>: …` (otro nombre para una serie).
- **Frases:** la primera va con la apertura y la última con el cierre. Se enseñan enteras, así que no pasan de 105 caracteres.
- **Marcas:** `[2019]` hace que las líneas lleguen a ese año con esa frase; en un ranking, `[España]` saca esa fila con la suya.
- **Cifras:** con números. Si una no está en los datos del gráfico ni en sus textos, no se crea el vídeo. Lo dicho con palabras («casi el doble») y a qué se refiere cada cifra hay que comprobarlo a mano.
- **Voz:** la grabación de `voces/<id>/`, que hace vidIQ (cómo, en [editorial/VIDEOS.md](../editorial/VIDEOS.md)). Si no la hay o el guion ha cambiado, sale con [Piper](https://github.com/OHF-Voice/piper1-gpl), que necesita [uv](https://docs.astral.sh/uv/) y solo sirve de borrador: la cola no lo publica.

## Cola de publicación

`cola.yaml` dice qué vídeos salen, cuándo y con qué título y texto. De momento, solo en YouTube.

| Orden | Qué hace |
|---|---|
| `npm run cola` | Revisa la cola y la enseña |
| `npm run cola -- voces` | Da las frases que faltan por grabar, agrupadas en encargos |
| `npm run cola -- guardar-voz <gráfico> <voz> <url>…` | Guarda la grabación de un guion, una dirección por frase |
| `npm run cola -- crear` | Genera en `salida/cola/` los vídeos pendientes que tengan voz |
| `npm run cola -- siguiente` | Da en JSON lo que toca publicar hoy: como mucho, un vídeo por red, de la web que no salió la última vez si hay alguno |
| `npm run cola -- publicado <gráfico> <red> <enlace>` | Anota que ha salido, para no repetirlo |
| `npm run cola -- actualizar-europa` | Pasa a la última versión de Europa en datos |

**Añadir un vídeo:** su guion en `guiones/<id>.txt` y su entrada en `cola.yaml`. La cola no admite cifras que no estén en los datos del gráfico (tampoco en el título y el texto), gráficos sin página publicada ni repetidos. La fuente se añade sola a la descripción. Sin enlaces: YouTube no los admite en un canal nuevo.

**Al llegar a `main`,** el workflow `videos.yml` genera los pendientes y los sube a la release «videos». El nombre lleva una huella de los datos, el guion y la plantilla: si algo de eso cambia, se genera otro archivo.

**Publicar** lo hace el mismo workflow, cuando se lo pide una rutina de Claude que sigue [editorial/VIDEOS.md](../editorial/VIDEOS.md).

## Subida a YouTube

`youtube.mjs` sube el vídeo que toca con la API de YouTube, sin intermediarios ni tope mensual propio. Se lanza desde Actions, «Vídeos de la cola», «Run workflow», o con `gh api -X POST repos/Borhacm/espana-en-datos/actions/workflows/videos.yml/dispatches -f ref=main -f 'inputs[youtube]=publicar'`.

| Opción | Qué hace |
|---|---|
| `publicar` | Programa el vídeo para las 18:00 de Madrid, o para dentro de 15 minutos si ya es tarde, y anota el enlace en `cola.yaml`. Solo desde `main` |
| `ensayo` | Las mismas comprobaciones, sin subir ni anotar nada |
| `comprobar` | Mira que el permiso sea del canal «en datos» |
| `prueba` | Sube un vídeo **oculto** y vigila si YouTube lo pasa a privado. Se borra a mano en YouTube Studio |

**Antes de subir** comprueba que el vídeo anterior salió en público y que no hay ya uno con el mismo título en el canal. Si lo hay, solo lo anota: por eso, si algo falla a medias, basta con repetir.

**Al programar,** el vídeo queda privado en YouTube hasta su hora. Es lo normal.

**Si dice `invalid_grant`,** el permiso ha caducado: repite los pasos 4 a 7 y cambia `YOUTUBE_REFRESH_TOKEN`.

**Preparación, una sola vez:**

1. En [Google Cloud](https://console.cloud.google.com/projectcreate), con la cuenta de Google que gestiona el canal, crea un proyecto y activa [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
2. En [Google Auth Platform](https://console.cloud.google.com/auth/overview), configura la aplicación con público «Personal». No se puede cambiar después. Si no aparece, o no deja autorizar el canal, usa un proyecto «Externo» y pásalo a «En producción»: en «Prueba», el permiso caduca a los 7 días.
3. En «Clientes», crea uno de tipo «Aplicación web» con esta dirección de redirección: `https://developers.google.com/oauthplayground`.
4. En [OAuth Playground](https://developers.google.com/oauthplayground/), abre la rueda dentada, marca «Use your own OAuth credentials» y pon el ID y el secreto del cliente. Sin esto, el permiso se anula a las 24 horas.
5. En el paso 1 de esa página, escribe estos dos permisos, separados por un espacio, autoriza y elige el canal «en datos»: `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
6. Pulsa «Exchange authorization code for tokens» y copia el «Refresh token».
7. En GitHub, en [los secretos de Actions](https://github.com/Borhacm/espana-en-datos/settings/secrets/actions), guarda `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` y `YOUTUBE_REFRESH_TOKEN`.

Para comprobarlo, lanza `comprobar` y después `prueba`: el resultado sale al final del registro, `FUNCIONA`, `BLOQUEADO` o `SIN RESULTADO`.

## Rankings

Duran 15 segundos. Salen primero las barras grises, después la UE y lo que se destaque, y España al final. El resultado se queda quieto el resto del tiempo.

- **Filas:** con más de 22 (países, provincias) se ven unas 10, para que se lean en un móvil: los dos extremos, España, la UE y los territorios que cita el titular. El vídeo dice cuántas faltan. Para verlas todas, `--filas` con el total.
- **Posición:** se cuenta sobre la lista completa y los empates la comparten. No llevan número la UE, la media de España ni, entre las comunidades, Ceuta y Melilla. Se quita con `--sin-posicion`.

## Al publicar

Sube el MP4 como vídeo y el PNG como miniatura: el primer fotograma está casi vacío.

## Cómo funciona

- `construir.mjs` lee `data/charts/<id>.json` y la configuración del gráfico en `web/src/content/charts/`. Titular, subtítulo, fuentes y colores son los de la web.
- `plantilla.html` dibuja y anima con GSAP. La posición entre dos fechas se interpola; la cifra escrita es siempre la del último dato real. En los rankings, la cifra aparece cuando la barra termina de crecer.
- `crear.mjs` renderiza con [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0), en local y con la telemetría desactivada. La versión está fijada en `package.json`.

Solo gráficos `line` y `rank`. Los demás (`dumbbell`, `stack`, mapas, matrices) todavía no.
