import { p, type Note } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/n12-*.json (INE, Estadística Continua de Población, tabla 59591).
// Tabla de verificación: editorial/registro/n12.md.
const note: Note = {
  id: "n12",
  code: "N12",
  slug: { es: "poblacion-provincias-2026", en: "population-by-province-2026" },
  title: {
    es: "La población crece en 49 de las 52 provincias en un año, y tres de cada cuatro nuevos residentes tienen nacionalidad extranjera",
    en: "Population grows in 49 of the 52 provinces in a year, and three in four new residents have a foreign nationality",
  },
  dek: {
    es: "Entre octubre de 2025 y octubre de 2026 España ha ganado 414.418 residentes, un 0,8 %. Solo pierden población Cáceres, Córdoba y Melilla. En 23 provincias baja la población de nacionalidad española y la extranjera compensa esa caída.",
    en: "Between October 2025 and October 2026 Spain gained 414,418 residents, 0.8%. Only Cáceres, Córdoba and Melilla lose population. In 23 provinces the population with Spanish nationality falls and the foreign-national population makes up for that fall.",
  },
  published: "2026-12-28",
  lens: "dentro",
  theme: "territorio",
  body: [
    p("La Estadística Continua de Población del INE estima cada trimestre cuántas personas residen en cada provincia. Esta nota compara el último dato, el del 1 de octubre de 2026, todavía provisional, con el de un año antes. El tema Territorio mira lo que ha pasado desde 2001 con el padrón municipal, una estadística distinta cuyas cifras no coinciden del todo con estas.", "INE, Spain's statistics office, estimates every quarter how many people live in each province in its Continuous Population Statistics. This note compares the latest figure, for 1 October 2026, which is still provisional, with the figure a year earlier. The Territory topic looks at what has happened since 2001 using the municipal register, a different statistic whose figures do not fully match these."),
    p("España tenía el 1 de octubre 49.935.642 residentes, 414.418 más que un año antes. Casi la mitad del aumento se concentra en cuatro provincias: Madrid (83.559 personas más), Alicante (41.764), Valencia (39.364) y Barcelona (33.458). En proporción, crecen más Castellón (2,2 %), Alicante (2,0 %), Toledo (1,9 %) y Guadalajara (1,5 %). Pierden población Cáceres (-0,2 %), Córdoba y Melilla (-0,1 % en las dos).", "On 1 October Spain had 49,935,642 residents, 414,418 more than a year earlier. Almost half of the increase is concentrated in four provinces: Madrid (83,559 more people), Alicante (41,764), Valencia (39,364) and Barcelona (33,458). In proportion, Castellón (2.2%), Alicante (2.0%), Toledo (1.9%) and Guadalajara (1.5%) grow most. Cáceres (-0.2%), Córdoba and Melilla (-0.1% each) lose population."),
    { fig: "n12-poblacion-provincias", code: "1" },
    p("De los 414.418 nuevos residentes, 312.897 son de nacionalidad extranjera: el 75,5 %. La población de nacionalidad española crece en España en 101.521 personas, pero baja en 23 provincias, sobre todo del interior y del noroeste. En Asturias, por ejemplo, hay 2.111 residentes de nacionalidad española menos y 10.343 de nacionalidad extranjera más. Solo en cuatro provincias baja la población extranjera: Las Palmas, Santa Cruz de Tenerife, Girona y Melilla.", "Of the 414,418 new residents, 312,897 have a foreign nationality: 75.5%. The population with Spanish nationality grows by 101,521 people in Spain as a whole, but falls in 23 provinces, mostly in the interior and the north-west. In Asturias, for example, there are 2,111 fewer residents with Spanish nationality and 10,343 more with a foreign nationality. The foreign-national population falls in only four provinces: Las Palmas, Santa Cruz de Tenerife, Girona and Melilla."),
    { fig: "n12-nacionalidad", code: "2" },
    p("Estos datos no separan los nacimientos y las defunciones de las llegadas y las salidas, ni dicen si quien llega viene de otra provincia o del extranjero. Tampoco miden el lugar de nacimiento: quien obtiene la nacionalidad española pasa de un grupo a otro sin moverse, lo que hace crecer la población española y frena la extranjera. Un año es poco tiempo, y el dato de 2026 se revisará.", "This data does not separate births and deaths from arrivals and departures, nor does it say whether newcomers come from another province or from abroad. Nor does it measure place of birth: someone who acquires Spanish nationality moves from one group to the other without moving, which makes the Spanish population grow and slows the foreign one. A year is a short time, and the 2026 figure will be revised."),
    { see: { es: "Territorio: la España que se vacía y la que crece", en: "Territory: the Spain that is emptying and the Spain that is growing" }, href: "/territorio/" },
    { see: { es: "Inmigración en datos", en: "Immigration in data" }, href: "/inmigracion/" },
  ],
};

export default note;
