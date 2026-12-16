import { p, type Note } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/n08-*.json, data/base/resultados-29n.json (Interior, provisionales),
// data/base/provincias-29n.json (Interior vía Wikipedia) y data/base/congreso-202307.json (Infoelectoral).
// Tabla de verificación: editorial/registro/n08.md.
const note: Note = {
  id: "n08",
  code: "N08",
  slug: { es: "resultados-29n-cambios", en: "results-what-changed" },
  title: {
    es: "El 29N Vox ganó 19 escaños y el PSOE perdió voto en 33 de las 52 circunscripciones",
    en: "On 29 November Vox gained 19 seats and the PSOE lost vote share in 33 of the 52 constituencies",
  },
  dek: {
    es: "El escrutinio provisional deja a los mismos dos partidos en cabeza que en 2023, pero con menos peso: PP y PSOE pasan del 65,0 % al 61,8 % del voto válido. Vox sube en todas las provincias en las que se presentó hace tres años.",
    en: "The provisional count leaves the same two parties in the lead as in 2023, but with less weight: the PP and PSOE go from 65.0% to 61.8% of the valid vote. Vox rises in every province where it stood three years ago.",
  },
  published: "2026-12-04",
  lens: "dentro",
  theme: "elecciones",
  body: [
    p("Con el escrutinio provisional del Ministerio del Interior, el PP sigue siendo el partido más votado y el PSOE el segundo, como en julio de 2023. Entre los dos suman el 61,8 % del voto válido, frente al 65,0 % de entonces, y 250 de los 350 escaños. Vox pasa del 12,4 % al 16,1 %. Sumar/FA baja del 12,3 % al 6,7 %, aunque no es la misma candidatura: Podemos, que en 2023 iba dentro de Sumar, se presentó solo y sacó el 0,3 %, sin escaño. Adelante Andalucía, sin diputados en 2023, obtiene 4.", "According to the provisional count by the Ministry of the Interior, the PP is still the party with most votes and the PSOE the second, as in July 2023. Together they take 61.8% of the valid vote, against 65.0% then, and 250 of the 350 seats. Vox goes from 12.4% to 16.1%. Sumar/FA falls from 12.3% to 6.7%, although it is not the same list: Podemos, which ran inside Sumar in 2023, stood alone and won 0.3%, with no seat. Adelante Andalucía, with no deputies in 2023, wins 4."),
    { fig: "n08-escanos", code: "1" },
    p("Por provincias, el cambio más uniforme es el de Vox: mejora desde 0,5 puntos en Gipuzkoa hasta 7,9 en La Rioja, y solo baja en Ceuta y Melilla. Las mayores caídas del PSOE están en Sevilla (7,8 puntos), Cádiz (7,4) y Málaga (6,8), las tres provincias en las que Adelante Andalucía sacó escaño, y en Barcelona (6,0), donde ERC sube del 12,3 % al 19,4 %. El PP, que pierde 0,3 puntos en el total, sube en 23 circunscripciones y baja en 29.", "By province, the most uniform change is Vox's: it gains from 0.5 points in Gipuzkoa to 7.9 in La Rioja, and only falls in Ceuta and Melilla. The PSOE's largest falls are in Seville (7.8 points), Cádiz (7.4) and Málaga (6.8), the three provinces where Adelante Andalucía won a seat, and in Barcelona (6.0), where ERC rises from 12.3% to 19.4%. The PP, which loses 0.3 points overall, rises in 23 constituencies and falls in 29."),
    { fig: "n08-provincias", code: "2" },
    p("Lo que no dicen estos datos. Son resultados provisionales, sin el voto de los residentes en el extranjero: el escrutinio definitivo de las juntas electorales puede mover algún escaño. Comparar porcentajes tampoco dice cuántos votantes pasaron de un partido a otro, ni por qué; para eso hacen falta encuestas postelectorales. Y la coincidencia de una caída del PSOE con la entrada de Adelante Andalucía o con la subida de ERC no prueba que los votos fueran de uno a otro.", "What this data does not say. These are provisional results, without the vote of residents abroad: the final count by the electoral boards may shift a seat. Comparing shares does not say how many voters moved from one party to another, or why; that requires post-election surveys. And the fact that a PSOE fall coincides with Adelante Andalucía's entry or ERC's rise does not prove that votes went from one to the other."),
    { see: { es: "Cuánto cuesta un escaño en cada provincia", en: "The cost of a seat in each province" }, href: "/notas/cuanto-cuesta-un-escano/" },
    { see: { es: "Elecciones generales del 29N", en: "29 November general election" }, href: "/elecciones-29n/" },
  ],
  sources: [
    { name: { es: "Ministerio del Interior, resultados provisionales del 29N (Congreso)", en: "Ministry of the Interior, provisional results of 29 November (Congress)" }, url: "https://resultados.29neleccionesgenerales.es/escrutinio/congreso" },
  ],
};

export default note;
