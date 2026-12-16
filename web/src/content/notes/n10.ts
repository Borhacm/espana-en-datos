import { p, type Note } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/n10-*.json (Red Eléctrica, REData, estructura de la generación mensual).
// Tabla de verificación: editorial/registro/n10.md.
const note: Note = {
  id: "n10",
  code: "N10",
  slug: { es: "electricidad-renovable-2026", en: "renewable-electricity-2026" },
  title: {
    es: "La fotovoltaica ya es la primera fuente de electricidad, pero la cuota renovable apenas cambia en 2026",
    en: "Solar PV is now the leading source of electricity, but the renewable share barely changes in 2026",
  },
  dek: {
    es: "De enero a noviembre, el 56,3 % de la electricidad generada en España fue renovable, frente al 56,2 % de 2025. La fotovoltaica produjo 8,7 TWh más; la eólica y la hidráulica, menos.",
    en: "From January to November, 56.3% of the electricity generated in Spain was renewable, against 56.2% in 2025. Solar PV produced 8.7 TWh more; wind and hydro, less.",
  },
  published: "2026-12-14",
  lens: "tiempo",
  theme: "energia",
  body: [
    p("Red Eléctrica, el operador del sistema, publica cada mes cuánta electricidad produce cada tecnología. De enero a noviembre de 2026 se generaron en España 260,2 teravatios hora (TWh), un 4,2 % más que en los mismos meses de 2025, y el 56,3 % salió de fuentes renovables. Es casi lo mismo que un año antes (56,2 %), algo menos que en 2024 (57,6 %, el porcentaje más alto de la serie, que empieza en 2015) y mucho más que en 2015 (36,3 %).", "Red Eléctrica, Spain's grid operator, publishes every month how much electricity each technology produces. From January to November 2026 Spain generated 260.2 terawatt hours (TWh), 4.2% more than in the same months of 2025, and 56.3% came from renewable sources. That is almost the same as a year earlier (56.2%), somewhat less than in 2024 (57.6%, the highest share in the series, which starts in 2015) and much more than in 2015 (36.3%)."),
    { fig: "n10-renovables-mes", code: "1" },
    p("El porcentaje de cada mes se mueve mucho más que el del año: en 2026 fue del 63,4 % en febrero y del 48,6 % en octubre, y solo en cinco de los once meses superó al del mismo mes de 2025. La eólica y la hidráulica dependen del viento y de la lluvia, y la fotovoltaica, de las horas de sol.", "The monthly share moves much more than the annual one: in 2026 it was 63.4% in February and 48.6% in October, and it beat the same month of 2025 in only five of the eleven months. Wind and hydro depend on wind and rainfall, and solar PV on hours of sunshine."),
    p("Lo que sí cambia es el reparto. La fotovoltaica generó 57,2 TWh, 8,7 más que un año antes, y con el 22,0 % del total es por primera vez en la serie la tecnología que más electricidad produce de enero a noviembre, por delante de la eólica (20,4 %) y la nuclear (18,9 %). En junio llegó al 29,6 %, su mes más alto desde 2015. La eólica produjo 0,7 TWh menos y la hidráulica, 2,2 TWh menos.", "What does change is the mix. Solar PV generated 57.2 TWh, 8.7 more than a year earlier, and with 22.0% of the total it is for the first time in the series the technology producing the most electricity from January to November, ahead of wind (20.4%) and nuclear (18.9%). In June it reached 29.6%, its highest month since 2015. Wind produced 0.7 TWh less and hydro 2.2 TWh less."),
    { fig: "n10-tecnologias", code: "2" },
    p("Las centrales de ciclo combinado, que queman gas natural, también generaron más: 45,3 TWh, 4,5 más que en 2025, y pasan del 16,3 % al 17,4 % del total. Estos datos no dicen por qué: influyen la demanda, las exportaciones, el viento y la lluvia de cada año y cómo se opera la red, y no permiten atribuir los cambios a ninguna política. Diciembre aún no está completo y los datos de los últimos meses son provisionales.", "Combined-cycle plants, which burn natural gas, also generated more: 45.3 TWh, 4.5 more than in 2025, rising from 16.3% to 17.4% of the total. This data does not say why: demand, exports, each year's wind and rainfall and how the grid is operated all play a part, and the changes cannot be attributed to any policy. December is not yet complete and data for the latest months are provisional."),
    { see: { es: "Energía: precio de la luz, renovables y dependencia", en: "Energy: electricity prices, renewables and dependency" }, href: "/energia/" },
  ],
};

export default note;
