import { p, type Note } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/n09-*.json (SEPE, tabla 6.2 de la Estadística de empleo; Seguridad Social,
// afiliados medios por provincia). Tabla de verificación: editorial/registro/n09.md.
const note: Note = {
  id: "n09",
  code: "N09",
  slug: { es: "paro-afiliacion-noviembre-2026", en: "unemployment-jobs-november-2026" },
  title: {
    es: "En noviembre la afiliación crece en todas las comunidades, pero el paro registrado sube en 14 de las 17",
    en: "In November registrations grow in every region, but registered unemployment rises in 14 of the 17",
  },
  dek: {
    es: "Hay 774.638 afiliados más que hace un año, un 3,6 %, y 6.562 parados registrados menos, un 0,3 %. Sin Andalucía, donde el paro registrado baja en 64.479 personas, el del resto de España sube.",
    en: "There are 774,638 more registered workers than a year ago, 3.6%, and 6,562 fewer registered unemployed, 0.3%. Leaving out Andalusia, where registered unemployment falls by 64,479 people, it rises in the rest of Spain.",
  },
  published: "2026-12-07",
  lens: "dentro",
  theme: "empleo",
  body: [
    p("El SEPE y la Seguridad Social publicaron a primeros de diciembre los datos de noviembre, los primeros tras las elecciones del 29N. Son registros administrativos, no la Encuesta de Población Activa: el paro registrado cuenta a quienes se inscriben en un servicio público de empleo, y la afiliación, las altas en la Seguridad Social. Para quitar el efecto de la temporada, esta nota compara noviembre con noviembre.", "The SEPE (Spain's public employment service) and Social Security published the November data in early December, the first after the 29 November election. They are administrative records, not the Labour Force Survey: registered unemployment counts people who sign on with a public employment service, and registrations count people signed up with Social Security. To remove the seasonal effect, this note compares November with November."),
    p("En el total de España el paro registrado casi no se mueve: 2.418.399 personas, 6.562 menos que en noviembre de 2025. Detrás de esa cifra hay movimientos opuestos. Andalucía resta 64.479 parados registrados, un 10,8 %, y Canarias y Extremadura bajan un 3,9 %. En las otras 14 comunidades sube, desde un 0,4 % en Castilla-La Mancha hasta un 7,5 % en Aragón y un 11,2 % en Baleares, donde noviembre es temporada baja.", "For Spain as a whole registered unemployment barely moves: 2,418,399 people, 6,562 fewer than in November 2025. Behind that figure are opposite movements. Andalusia subtracts 64,479 registered unemployed, 10.8%, and the Canary Islands and Extremadura fall 3.9%. In the other 14 regions it rises, from 0.4% in Castile-La Mancha to 7.5% in Aragon and 11.2% in the Balearic Islands, where November is the low season."),
    { fig: "n09-paro-ccaa", code: "1" },
    p("La afiliación cuenta otra historia: 22.502.273 afiliados medios, 774.638 más que hace un año. Sube en todas las comunidades, desde un 1,1 % en Extremadura y un 1,9 % en Castilla y León hasta un 4,5 % en la Comunidad Valenciana y un 5,5 % en Baleares. Andalucía, Cataluña, Madrid y Murcia crecen lo mismo, un 3,9 %, aunque el paro registrado baja en la primera y sube en las otras tres.", "Registrations tell another story: 22,502,273 average registered workers, 774,638 more than a year ago. They rise in every region, from 1.1% in Extremadura and 1.9% in Castile and León to 4.5% in the Valencian Community and 5.5% in the Balearic Islands. Andalusia, Catalonia, Madrid and Murcia grow by the same amount, 3.9%, although registered unemployment falls in the first and rises in the other three."),
    { fig: "n09-afiliacion-ccaa", code: "2" },
    p("Que el empleo y el paro registrado vayan en direcciones distintas no es una contradicción: los nuevos afiliados pueden venir de fuera del paro (personas que no estaban inscritas, jóvenes, inmigrantes) y no todos los desempleados se inscriben. Además, cada comunidad gestiona su servicio de empleo, y los cambios en cómo inscribe o da de baja a los demandantes también mueven la cifra. Estos datos no permiten separar esos efectos ni atribuirlos a ningún gobierno. Con más perspectiva, el paro registrado es hoy un 24,4 % menor que en noviembre de 2019 y ha bajado en todas las comunidades, desde un 2,2 % en el País Vasco hasta un 45,9 % en Baleares.", "Jobs and registered unemployment moving in different directions is not a contradiction: new registered workers can come from outside the unemployment register (people who were not signed on, young people, immigrants) and not all jobless people sign on. In addition, each region runs its own employment service, and changes in how it registers or removes job seekers also move the figure. This data cannot separate those effects or attribute them to any government. Over a longer period, registered unemployment is now 24.4% lower than in November 2019 and has fallen in every region, from 2.2% in the Basque Country to 45.9% in the Balearic Islands."),
    { see: { es: "Empleo: la reforma laboral, tres años después", en: "Jobs: the labour reform, three years on" }, href: "/empleo/" },
  ],
};

export default note;
