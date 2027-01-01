// Sube a YouTube el vídeo que toca de la cola, sin intermediarios. Uso en README.md, «Subida a YouTube»
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { parse } from "yaml";

const CANAL = "UCYkOIgzXxD3_k4k4JMVQMoQ"; // «en datos»
const API = "https://www.googleapis.com";
const PAUSA = Number(process.env.YOUTUBE_PAUSA_MS ?? 20_000), VUELTAS = 45; // 15 minutos
const CALMA = 9; // vueltas que tiene que aguantar en oculto una vez procesado: 3 minutos

async function pedir(url, opciones, que) {
  const r = await fetch(url, opciones);
  if (r.ok) return r;
  const e = (await r.json().catch(() => ({}))).error;
  const motivo = typeof e === "string" ? e : [e?.errors?.[0]?.reason, e?.message].filter(Boolean).join(": ");
  throw new Error(`${que}: ${r.status} ${motivo}${e === "invalid_grant" ? " (el permiso ha caducado o se ha retirado: hay que autorizar otra vez)" : ""}`);
}

/** Cabecera con un permiso de una hora, sacado del permanente */
async function entrar() {
  const claves = { client_id: "YOUTUBE_CLIENT_ID", client_secret: "YOUTUBE_CLIENT_SECRET", refresh_token: "YOUTUBE_REFRESH_TOKEN" };
  const faltan = Object.values(claves).filter((v) => !process.env[v]?.trim());
  if (faltan.length) throw new Error(`Faltan secretos: ${faltan.join(", ")}`);
  const cuerpo = new URLSearchParams({ grant_type: "refresh_token" });
  for (const [k, v] of Object.entries(claves)) cuerpo.set(k, process.env[v].trim());
  const { access_token } = await (await pedir("https://oauth2.googleapis.com/token", { method: "POST", body: cuerpo }, "Google no da acceso")).json();
  return { authorization: `Bearer ${access_token}` };
}

/** Nada se sube si el permiso es de otro canal */
async function comprobarCanal(auth) {
  const { items = [] } = await (await pedir(`${API}/youtube/v3/channels?part=snippet&mine=true`, { headers: auth }, "No se puede leer el canal")).json();
  if (items[0]?.id !== CANAL) throw new Error(`El permiso es de otro canal: ${items[0] ? `${items[0].snippet.title} (${items[0].id})` : "ninguno"}. Tiene que ser «en datos» (${CANAL})`);
  console.log(`Canal correcto: ${items[0].snippet.title}`);
}

async function subir(auth, video, { snippet, status }, avisar = false) {
  const sesion = await pedir(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=${avisar}`, {
    method: "POST",
    headers: { ...auth, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(video.length) },
    body: JSON.stringify({ snippet, status }),
  }, "YouTube no acepta la subida");
  return (await pedir(sesion.headers.get("location"), { method: "PUT", headers: { ...auth, "content-type": "video/mp4" }, body: video }, "La subida se ha cortado")).json();
}

const leerVideos = async (auth, ids) => (await (await pedir(`${API}/youtube/v3/videos?part=status&id=${ids.join(",")}`, { headers: auth }, "No se puede leer el vídeo")).json()).items ?? [];
const fallido = (s) => ["failed", "rejected", "deleted"].includes(s.uploadStatus);
const motivo = (s) => `${s.uploadStatus} ${s.failureReason ?? s.rejectionReason ?? ""}`.trim();

/** Las 18:00 de hoy en Madrid o, si faltan menos de 15 minutos o ya han pasado, dentro de 15 */
export function horaDeSalida(ahora = new Date()) {
  const madrid = (opciones, d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", ...opciones }).format(d);
  const dia = madrid({}, ahora);
  const seis = ["+01:00", "+02:00"].map((z) => new Date(`${dia}T18:00:00${z}`)).find((d) => madrid({ hour: "2-digit", hourCycle: "h23" }, d) === "18");
  const pronto = new Date(ahora.getTime() + 15 * 60_000);
  return seis > pronto ? seis : pronto;
}

/** Si el último vídeo público de la cola sigue en privado al día siguiente, algo falla: no se sube otro */
async function revisarAnterior(auth) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const cola = parse(readFileSync(join(import.meta.dirname, "cola.yaml"), "utf8")) ?? [];
  const ultimo = cola.filter((e) => e.publicado?.youtube?.fecha < hoy && e.privacidad !== "oculto").sort((a, b) => b.publicado.youtube.fecha.localeCompare(a.publicado.youtube.fecha))[0];
  const id = ultimo?.publicado.youtube.enlace.match(/(?:shorts\/|youtu\.be\/|[?&]v=)([\w-]{11})/)?.[1];
  if (!id) return;
  const s = (await leerVideos(auth, [id]))[0]?.status;
  if (!s) return console.log(`Aviso: el vídeo anterior ya no está en el canal (${ultimo.grafico})`);
  if (fallido(s) || s.privacyStatus !== "public") throw new Error(`El vídeo anterior no ha salido (${ultimo.grafico}, ${id}): ${motivo(s)}, «${s.privacyStatus}». No se sube otro hasta resolverlo`);
  console.log(`El anterior salió bien: ${ultimo.grafico}`);
}

/** Vídeo del canal con ese título, por si se subió y no llegó a anotarse. La lista de subidas de un canal es su id con UU */
async function yaSubido(auth, titulo) {
  const r = await pedir(`${API}/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=UU${CANAL.slice(2)}`, { headers: auth }, "No se puede leer la lista de vídeos");
  const ids = ((await r.json()).items ?? []).filter((v) => v.snippet.title === titulo).map((v) => v.snippet.resourceId.videoId);
  return ids.length ? (await leerVideos(auth, ids)).find((v) => !fallido(v.status)) : undefined;
}

/** Programa el vídeo de `cola.mjs siguiente`. Con ensayo, hace todas las comprobaciones y no sube nada */
async function publicar(ruta, ensayo = false) {
  const [f, ...resto] = JSON.parse(readFileSync(ruta, "utf8")).filter((v) => v.red === "youtube");
  if (resto.length) throw new Error("Hay más de un vídeo para hoy");
  const auth = await entrar();
  await comprobarCanal(auth);
  await revisarAnterior(auth);
  if (!f) return console.log("Hoy no toca ningún vídeo");

  const previo = await yaSubido(auth, f.titulo);
  let id = previo?.id;
  if (previo) {
    if (f.privacidad === "public" && previo.status.privacyStatus !== "public" && !previo.status.publishAt) throw new Error(`Ya está en el canal, pero «${previo.status.privacyStatus}» y sin hora de salida: https://youtu.be/${id}. Hay que mirarlo en YouTube Studio`);
    console.log(`Ya estaba en el canal, no se sube otra vez: ${f.titulo}`);
  } else {
    const video = Buffer.from(await (await pedir(f.video, {}, `El vídeo todavía no está en la release (${f.video})`)).arrayBuffer());
    if (video.toString("latin1", 4, 8) !== "ftyp") throw new Error(`No es un MP4: ${f.video}`);
    // Con publishAt, YouTube exige privado y lo abre a su hora. Uno oculto no se programa: saldría público
    const salida = f.privacidad === "public" ? horaDeSalida() : null;
    const datos = {
      snippet: { title: f.titulo, description: f.texto, tags: f.etiquetas, categoryId: "27", defaultLanguage: "es", defaultAudioLanguage: "es" },
      status: { ...(salida ? { privacyStatus: "private", publishAt: salida.toISOString() } : { privacyStatus: f.privacidad }), selfDeclaredMadeForKids: false },
    };
    const cuando = salida ? `sale el ${salida.toLocaleString("es-ES", { timeZone: "Europe/Madrid", dateStyle: "short", timeStyle: "short" })}, hora de Madrid` : "oculto, sin hora";
    if (ensayo) return console.log(`ENSAYO, no se sube nada: ${f.grafico}, ${(video.length / 1e6).toFixed(1)} MB, ${cuando}\n${JSON.stringify(datos, null, 2)}`);
    const subido = await subir(auth, video, datos, true);
    id = subido.id;
    console.log(`Subido: ${f.grafico}, ${cuando}`);
    if (salida && !subido.status?.publishAt) throw new Error(`YouTube no ha aceptado la hora de salida de https://youtu.be/${id}. Hay que mirarlo en YouTube Studio`);
  }
  if (ensayo) return;
  for (let i = 0; i < VUELTAS; i++) {
    const s = (await leerVideos(auth, [id]))[0]?.status;
    if (s && fallido(s)) throw new Error(`YouTube no ha podido con el vídeo: ${motivo(s)}`);
    if (s?.uploadStatus === "processed") break;
    if (i === VUELTAS - 1) console.log("Aviso: YouTube sigue procesando el vídeo");
    await esperar(PAUSA);
  }
  const enlace = `https://www.youtube.com/shorts/${id}`;
  console.log(enlace);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `grafico=${f.grafico}\nenlace=${enlace}\n`);
}

/** Sube un vídeo oculto y vigila si YouTube lo deja así o lo pasa a privado */
async function prueba(ruta) {
  if (!ruta) throw new Error("Uso: node youtube.mjs prueba <vídeo.mp4>");
  const auth = await entrar();
  await comprobarCanal(auth);
  const { id } = await subir(auth, readFileSync(ruta), {
    snippet: {
      title: "Prueba de subida (se borrará)", categoryId: "27", defaultLanguage: "es",
      description: "Prueba técnica.\nVoz sintética a partir del Sharvard Corpus (Aubanel, García Lecumberri y Cooke), CC BY 3.0.",
    },
    status: { privacyStatus: "unlisted", selfDeclaredMadeForKids: false },
  });
  console.log(`Subido: https://youtu.be/${id}`);

  let bien = 0;
  for (let i = 0; i < VUELTAS; i++) {
    await esperar(PAUSA);
    const s = (await leerVideos(auth, [id]))[0]?.status;
    if (!s) continue; // recién subido puede tardar en aparecer
    if (fallido(s)) throw new Error(`YouTube no ha podido con el vídeo: ${motivo(s)}`);
    if (s.privacyStatus !== "unlisted") throw new Error(`BLOQUEADO: se subió oculto y YouTube lo ha dejado en «${s.privacyStatus}»`);
    if (s.uploadStatus !== "processed") continue;
    // Segunda opinión, sin identificarse: si alguien de fuera no puede verlo, tampoco vale
    const fuera = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    bien = fuera.ok ? bien + 1 : 0;
    if (bien >= CALMA) return console.log("FUNCIONA: sigue oculto y se ve desde fuera con el enlace. Ya se puede borrar en YouTube Studio.");
  }
  throw new Error("SIN RESULTADO: el vídeo no ha terminado de procesarse o no se ve desde fuera. Míralo en YouTube Studio antes de repetir.");
}

const [orden, ruta] = process.argv.slice(2);
const ordenes = { comprobar: async () => comprobarCanal(await entrar()), prueba: () => prueba(ruta), ensayo: () => publicar(ruta, true), publicar: () => publicar(ruta) };
if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  if (!Object.hasOwn(ordenes, orden ?? "")) { console.error("Órdenes: comprobar, prueba <vídeo.mp4>, ensayo <siguiente.json> y publicar <siguiente.json>"); process.exit(1); }
  ordenes[orden]().catch((e) => { console.error(e.message); process.exit(1); });
}
