// Prueba de subida directa a YouTube, sin Metricool. Uso en README.md, «Prueba de subida directa a YouTube»
import { readFileSync } from "node:fs";
import { setTimeout as esperar } from "node:timers/promises";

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

async function subir(auth, ruta, { snippet, status }) {
  const video = readFileSync(ruta);
  const sesion = await pedir(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false`, {
    method: "POST",
    headers: { ...auth, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(video.length) },
    body: JSON.stringify({ snippet, status }),
  }, "YouTube no acepta la subida");
  return (await pedir(sesion.headers.get("location"), { method: "PUT", headers: { ...auth, "content-type": "video/mp4" }, body: video }, "La subida se ha cortado")).json();
}

/** Sube un vídeo oculto y vigila si YouTube lo deja así o lo pasa a privado */
async function prueba(ruta) {
  if (!ruta) throw new Error("Uso: node youtube.mjs prueba <vídeo.mp4>");
  const auth = await entrar();
  await comprobarCanal(auth);
  const { id } = await subir(auth, ruta, {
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
    const { items = [] } = await (await pedir(`${API}/youtube/v3/videos?part=status&id=${id}`, { headers: auth }, "No se puede leer el vídeo")).json();
    const s = items[0]?.status;
    if (!s) continue; // recién subido puede tardar en aparecer
    if (["failed", "rejected", "deleted"].includes(s.uploadStatus)) throw new Error(`YouTube no ha podido con el vídeo: ${s.uploadStatus} ${s.failureReason ?? s.rejectionReason ?? ""}`);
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
const ordenes = { comprobar: async () => comprobarCanal(await entrar()), prueba: () => prueba(ruta) };
if (!Object.hasOwn(ordenes, orden ?? "")) { console.error("Hay dos órdenes: comprobar y prueba <vídeo.mp4>"); process.exit(1); }
ordenes[orden]().catch((e) => { console.error(e.message); process.exit(1); });
