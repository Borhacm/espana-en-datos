# Vídeos para LinkedIn

Convierte cualquier gráfico de líneas de la web en un vídeo vertical (MP4, 1080 × 1350, 30 fps, sin sonido, de 11,5 segundos en adelante) con su portada en PNG.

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
| `--destacar solar,carbon` | Esas series en grande y en color; las demás, en gris |
| `--marcar solar:2019` | Para un momento en ese dato y deja la cifra escrita. Admite varias, separadas por comas |
| `--titulo "..."` | Otro titular. Comprueba sus cifras contra el JSON: el automático ya está verificado, este no |
| `--nota "..."` | Frase añadida a la fuente, por ejemplo qué no se muestra |
| `--en` | Versión en inglés |

Ejemplo completo:

```
npm run crear -- ent1-generacion --destacar solar,carbon --marcar solar:2019 --nota "La hidráulica y otras fuentes no se muestran."
```

## Al publicar

Sube el MP4 como vídeo y el PNG como miniatura: el primer fotograma está casi vacío.

## Cómo funciona

- `construir.mjs` lee `data/charts/<id>.json` y la configuración del gráfico en `web/src/content/charts/`. Titular, subtítulo, fuentes y colores son los de la web.
- `plantilla.html` dibuja y anima con GSAP. La posición entre dos fechas se interpola; la cifra escrita es siempre la del último dato real.
- `crear.mjs` renderiza con [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0), en local y con la telemetría desactivada. La versión está fijada en `package.json`.

Solo gráficos `line`. Los rankings y los mapas todavía no.
