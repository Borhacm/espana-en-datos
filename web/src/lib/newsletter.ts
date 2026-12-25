// Aviso semanal por correo. La lista, la doble confirmación y los envíos los lleva Brevo, que lee el RSS de la web.
// Aquí solo va la dirección de cada formulario (Brevo > Formularios > Compartir > HTML simple, atributo `action`).
// Es pública: no es una clave. Mientras una esté vacía, en ese idioma no sale el formulario, ni sus páginas, ni su
// texto de privacidad. La guía para configurar Brevo está en editorial/CORREO.md.
import type { Bi, Lang } from "./i18n";

const FORMS: Bi = {
  es: "",
  en: "",
};

/** Dirección del formulario, o vacío si no está configurado. NEWSLETTER_TEST_URL sirve para verlo en un build de prueba. */
export function formUrl(lang: Lang): string {
  const url = FORMS[lang] || process.env.NEWSLETTER_TEST_URL || "";
  if (FORMS[lang] && !/^https:\/\/[a-z0-9]+\.sibforms\.com\/serve\//.test(url)) throw new Error(`Correo: la dirección del formulario (${lang}) no es de Brevo. Revisa web/src/lib/newsletter.ts`);
  return url;
}

/** Páginas a las que Brevo devuelve al lector: tras enviar el formulario y tras confirmar desde el correo */
export const STEPS = {
  sent: { es: "/suscripcion/revisa-tu-correo/", en: "/en/newsletter/check-your-email/" },
  confirmed: { es: "/suscripcion/confirmada/", en: "/en/newsletter/confirmed/" },
} as const;
export type Step = keyof typeof STEPS;

/** Rutas de esas páginas en un idioma; ninguna si no hay formulario */
export const stepPaths = (lang: Lang) => (formUrl(lang) ? (Object.keys(STEPS) as Step[]) : [])
  .map((step) => ({ params: { step: STEPS[step][lang].split("/").at(-2)! }, props: { step } }));
