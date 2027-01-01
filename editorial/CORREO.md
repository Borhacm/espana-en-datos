# Correo semanal

Brevo guarda la lista, pide la confirmación y manda cada semana lo nuevo del RSS. La web solo lleva el formulario
(`web/src/components/Signup.astro`), que no aparece hasta que su dirección está en `web/src/lib/newsletter.ts`.

## Estado (1 de enero de 2027)

Hecho: dominio, remitente (`no-responder@bocal.online`, sin respuestas), listas, formularios y sus direcciones en la web.
Las campañas RSS están guardadas sin activar y en envío manual: cada semana Brevo deja un borrador y se envía a mano.
El alta completa está probada con un correo real en los dos idiomas. Falta activar las campañas.

El texto legal está en `web/src/views/Privacy.astro`.

## Puesta en marcha

1. **Cuenta y dominio.** Crea la cuenta gratuita en Brevo y verifica `bocal.online` como dominio de envío (te da unos
   registros DNS). Remitente: «España en datos».
2. **Comprobar el RSS.** En las integraciones, busca «RSS campaign» y confirma que el plan gratuito deja activarla. Si no
   deja, para aquí: el resto depende de eso.
3. **Dos listas:** «España en datos (es)» y «Spain in data (en)».
4. **Un formulario por lista,** con doble confirmación, un solo campo (correo) y sin captcha. Páginas de vuelta:

   | | Tras enviar | Tras confirmar |
   |---|---|---|
   | Español | `https://espanaendatos.bocal.online/suscripcion/revisa-tu-correo/` | `https://espanaendatos.bocal.online/suscripcion/confirmada/` |
   | Inglés | `https://espanaendatos.bocal.online/en/newsletter/check-your-email/` | `https://espanaendatos.bocal.online/en/newsletter/confirmed/` |

5. **Una campaña RSS semanal por lista:**

   | | Fuente | Día propuesto |
   |---|---|---|
   | Español | `https://espanaendatos.bocal.online/rss.xml` | sábado |
   | Inglés | `https://espanaendatos.bocal.online/en/rss.xml` | domingo |

   El plan gratuito manda 300 correos al día en toda la cuenta. Por eso cada lista de las dos webs sale un día distinto.
6. **Conectar la web.** En cada formulario, Compartir > HTML simple: copia el atributo `action` en `FORMS`.
7. **Probar** el alta completa con un correo propio, en los dos idiomas, antes de publicar.

Para ver el formulario sin configurar nada: `NEWSLETTER_TEST_URL=https://example.com npm run build`.
