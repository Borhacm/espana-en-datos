# Vídeos para LinkedIn, Shorts y Reels

Convierte cualquier gráfico de líneas o ranking de la web en un vídeo vertical (MP4, 1080 × 1350, 30 fps, sin sonido salvo con `--voz`, de entre 11 y 15 segundos) con su portada en PNG.

```
cd video
npm ci                                  la primera vez
npm run crear -- --lista                gráficos disponibles
npm run crear -- ent1-generacion        vídeo en español
```

Salen en `video/salida/` (no se sube a git). Hace falta Node 22.19 o posterior y `ffmpeg`.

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
| `--voz` | Con locución y subtítulos, a partir de `guiones/<id>.txt`. Sale con `-voz` en el nombre |
| `--en` | Versión en inglés |

Ejemplo completo:

```
npm run crear -- ent1-generacion --destacar solar,carbon --marcar solar:2019 --nota "La hidráulica y otras fuentes no se muestran."
```

## Shorts y Reels

`--vertical` deja sin contenido lo que tapa la aplicación (220 px arriba, 370 abajo y 150 a la derecha del gráfico) y empieza a dibujar medio segundo antes. La letra es mayor y los rankings de más de 14 filas se resumen a unas 10 (con `--filas 20` salen todas las comunidades).

## Voz

`--voz` necesita [uv](https://docs.astral.sh/uv/) y un guion en `guiones/<id>.txt`, con una frase por línea:

```
[2019] En 2019, la alta velocidad movía a 22,4 millones de viajeros.
[2020] Llegó la pandemia y se desplomó.
```

- **Marcas:** `[2019]` hace que las líneas lleguen a ese año con esa frase; en un ranking, `[España]` saca esa fila con la suya. Son opcionales.
- **Cifras:** se escriben con números. Si una no está en los datos del gráfico ni en sus textos, no se crea el vídeo. Lo dicho con palabras («casi el doble», «no ha parado de crecer») y a qué se refiere cada cifra hay que comprobarlo a mano.
- **Subtítulos:** en 9:16 van en una franja propia, debajo del gráfico y de la fuente; en LinkedIn, sobre la fuente. Más abajo no, porque ahí Shorts y Reels ponen el nombre del canal y el título.
- **Duración:** la de la locución. Con unas 45 palabras, unos 20 segundos.
- **Voz:** se genera en local con [Piper](https://github.com/OHF-Voice/piper1-gpl); la primera vez descarga 80 MB en `.voz/`. Solo español.
- **Al publicar hay que citarla:** «Voz sintética a partir del Sharvard Corpus (Aubanel, García Lecumberri y Cooke), CC BY 3.0».

## Cola de publicación

`cola.yaml` dice qué vídeos salen, cuándo y con qué título y texto. De momento, solo en YouTube.

| Orden | Qué hace |
|---|---|
| `npm run cola` | Revisa la cola y la enseña |
| `npm run cola -- crear` | Genera los vídeos pendientes en `salida/cola/` |
| `npm run cola -- siguiente` | Da en JSON lo que toca publicar hoy: como mucho, un vídeo por red |
| `npm run cola -- publicado <gráfico> <red> <enlace>` | Anota que ha salido, para no repetirlo |

**Añadir un vídeo:** su guion en `guiones/<id>.txt` y su entrada en `cola.yaml`. La cola no admite cifras que no estén en los datos del gráfico (tampoco en el título y el texto), gráficos sin página publicada ni repetidos. El enlace, la fuente y la cita de la voz se añaden solos a la descripción.

**Al llegar a `main`,** el workflow `videos.yml` genera los pendientes y los sube a la release «videos». El nombre lleva una huella de los datos, el guion y la plantilla: si algo de eso cambia, se genera otro archivo.

**Publicar** lo hace una rutina de Claude con el conector de Metricool, siguiendo [editorial/VIDEOS.md](../editorial/VIDEOS.md).

El plan gratis de Metricool admite 20 publicaciones al mes, contando cada red. La cola se para al llegar, pero solo cuenta las suyas.

## Prueba de subida directa a YouTube

Sirve para saber si YouTube deja publicar desde un proyecto propio, sin Metricool. `youtube.mjs` sube un vídeo **oculto** y vigila unos minutos si sigue así o YouTube lo pasa a privado. No toca la cola.

**Preparación, una sola vez:**

1. En [Google Cloud](https://console.cloud.google.com/projectcreate), con la cuenta de Google que gestiona el canal, crea un proyecto y activa [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
2. En [Google Auth Platform](https://console.cloud.google.com/auth/overview), configura la aplicación con público «Personal». No se puede cambiar después. Si no aparece, o no deja autorizar el canal, usa un proyecto «Externo» y pásalo a «En producción»: en «Prueba», el permiso caduca a los 7 días.
3. En «Clientes», crea uno de tipo «Aplicación web» con esta dirección de redirección: `https://developers.google.com/oauthplayground`.
4. En [OAuth Playground](https://developers.google.com/oauthplayground/), abre la rueda dentada, marca «Use your own OAuth credentials» y pon el ID y el secreto del cliente. Sin esto, el permiso se anula a las 24 horas.
5. En el paso 1 de esa página, escribe estos dos permisos, separados por un espacio, autoriza y elige el canal «en datos»: `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
6. Pulsa «Exchange authorization code for tokens» y copia el «Refresh token».
7. En GitHub, en [los secretos de Actions](https://github.com/Borhacm/espana-en-datos/settings/secrets/actions), guarda `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` y `YOUTUBE_REFRESH_TOKEN`.

**Prueba:** en Actions, «Vídeos de la cola», «Run workflow», con esta rama. Primero `comprobar`, que solo mira que el permiso sea del canal correcto; después, `prueba`. El resultado sale al final del registro: `FUNCIONA`, `BLOQUEADO` o `SIN RESULTADO`. El vídeo de prueba se borra a mano en YouTube Studio.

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
