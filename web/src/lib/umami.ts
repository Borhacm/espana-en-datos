// Contador sin cookies (Umami Cloud, datos en la UE). Cuenta también a quien rechaza las cookies de GA4.
// El identificador es público: va en el HTML. Vacío = contador apagado y sin mención en la privacidad.
// España y Europa en datos comparten identificador; en Umami se separan por dominio.
export const UMAMI_ID: string = import.meta.env.PUBLIC_UMAMI_ID ?? "9e3b5839-4de4-40f4-bc7c-75549101e8ae";
export const UMAMI_SRC = "https://cloud.umami.is/script.js";
export const UMAMI_DOMAIN = "espanaendatos.bocal.online";
