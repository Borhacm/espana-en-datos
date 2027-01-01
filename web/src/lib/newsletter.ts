// Aviso semanal por correo. La lista, la doble confirmación y los envíos los lleva Brevo, que lee el RSS de la web.
// Aquí solo va la dirección de cada formulario (Brevo > Formularios > Compartir > HTML simple, atributo `action`).
// Es pública: no es una clave. Mientras una esté vacía, en ese idioma no sale el formulario, ni sus páginas, ni su
// texto de privacidad. La guía para configurar Brevo está en editorial/CORREO.md.
import type { Bi, Lang } from "./i18n";

const FORMS: Bi = {
  es: "https://c7447798.sibforms.com/serve/MUIFAEW5DGIVCT58cf5P_4Jlz_RDejyXS1KsS-3ITvdAhXPvGn36QWYfzRplN0PH_6isFAsGpSWxZT8crOYrbFJ8osmeDSmQguqSF2neq8-1x4WrGG83R-RZ_yZdNsplKp5259AB0b0RwNgKjEdqFZt23xnxkEHUGDmD3r1nkglrrrNCJBFMqtbR8-hF4gD425hiN97MEdVlI81ASg==",
  en: "https://c7447798.sibforms.com/serve/MUIFAI3NmNdge1lo9YJ9Z4G7dUvmByvgpkb6A0AN2eor6PeiOOcvYOdjopTQd0GS_ArsxfFT6i7soNscufBUojbnomWHG-BPufRCN-UBDEryXw_fSz-aIPq3k--m5EOboCalW06tjhi0BqiDzPpDcT1uKiZuzoxlQapG0yX31KsAMmCex8MKRcNxKq-Pvc0sHAndgH2tWV-KDkSAIQ==",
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
