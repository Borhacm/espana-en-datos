import { p, type Note } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/n11-*.json (INE, Índice de Precios de Vivienda, tabla 79563).
// Tabla de verificación: editorial/registro/n11.md.
const note: Note = {
  id: "n11",
  code: "N11",
  slug: { es: "precio-vivienda-tercer-trimestre-2026", en: "house-prices-third-quarter-2026" },
  title: {
    es: "La vivienda sigue subiendo en todas las comunidades, pero algo menos que hace un año en 12 de las 17",
    en: "House prices keep rising in every region, but slightly less than a year ago in 12 of the 17",
  },
  dek: {
    es: "En el tercer trimestre de 2026 el precio de compraventa de la vivienda es un 11,9 % más alto que un año antes. Hace un año subía un 12,8 %. La de segunda mano se encarece más que la nueva en casi todas las comunidades.",
    en: "In the third quarter of 2026 home sale prices are 11.9% higher than a year earlier. A year ago they were rising 12.8%. Existing homes become more expensive than new ones in almost every region.",
  },
  published: "2026-12-21",
  lens: "dentro",
  theme: "vivienda",
  body: [
    p("El INE publicó a primeros de diciembre el Índice de Precios de Vivienda del tercer trimestre de 2026. Mide el precio de las compraventas de vivienda libre a partir de las escrituras de los notarios y compara viviendas parecidas de un periodo a otro. No mide alquileres. Esta nota compara el tercer trimestre con el mismo de 2025; el tema Vivienda mira la subida acumulada desde 2015 con medias anuales.", "INE, Spain's statistics office, published the House Price Index for the third quarter of 2026 in early December. It measures the price of open-market home sales from notarial deeds and compares similar homes from one period to the next. It does not measure rents. This note compares the third quarter with the same quarter of 2025; the Housing topic looks at the cumulative rise since 2015 using annual averages."),
    p("En España la vivienda cuesta un 11,9 % más que hace un año. Es una subida algo menor que la de un año antes, un 12,8 %, y el ritmo baja en 12 de las 17 comunidades. Donde más se frena es en Madrid, que pasa de un 14,2 % a un 11,7 %, el País Vasco, de un 11,6 % a un 9,2 %, y Baleares, de un 12,8 % a un 10,5 %. Asturias va en sentido contrario: de un 13,5 % a un 15,8 %, la mayor subida de las 17. Detrás vienen Castilla y León (14,9 %), Murcia (14,5 %) y La Rioja (14,4 %). Las menores, en el País Vasco, Navarra (9,5 %) y Cataluña (10,0 %).", "In Spain homes cost 11.9% more than a year ago. That is a slightly smaller rise than a year earlier, 12.8%, and the pace slows in 12 of the 17 regions. It slows most in Madrid, from 14.2% to 11.7%, the Basque Country, from 11.6% to 9.2%, and the Balearic Islands, from 12.8% to 10.5%. Asturias goes the other way: from 13.5% to 15.8%, the largest rise of the 17. Next come Castile and León (14.9%), Murcia (14.5%) and La Rioja (14.4%). The smallest are in the Basque Country, Navarre (9.5%) and Catalonia (10.0%)."),
    { fig: "n11-ipv-ccaa", code: "1" },
    p("En el total de España la vivienda de segunda mano sube un 12,1 % y la nueva, un 10,4 %. La usada se encarece más en 15 de las 17 comunidades; solo en Canarias (14,7 % la nueva y 11,8 % la usada) y en Castilla-La Mancha (11,9 % y 11,1 %) ocurre lo contrario. Las mayores diferencias están en Extremadura, donde la nueva sube un 3,9 % y la usada un 13,1 %, Baleares (5,4 % y 11,1 %) y el País Vasco (5,3 % y 9,9 %). Hay que leerlas con cautela: la vivienda nueva es una parte pequeña de las compraventas y su índice cambia mucho de un trimestre a otro.", "For Spain as a whole existing homes rise 12.1% and new ones 10.4%. Existing homes become more expensive in 15 of the 17 regions; only in the Canary Islands (14.7% for new homes and 11.8% for existing ones) and Castile-La Mancha (11.9% and 11.1%) is it the other way round. The largest gaps are in Extremadura, where new homes rise 3.9% and existing ones 13.1%, the Balearic Islands (5.4% and 11.1%) and the Basque Country (5.3% and 9.9%). They should be read with caution: new homes are a small share of sales and their index changes a lot from one quarter to the next."),
    { fig: "n11-nueva-usada", code: "2" },
    p("Estos datos describen precios, no sus causas. Un ritmo algo menor no significa que la vivienda se abarate: sigue subiendo en todas las comunidades, y lo hace sobre precios que ya habían subido mucho. El índice no dice cuántas viviendas se venden, ni a quién, ni separa el efecto de los tipos de interés, de la población o de las políticas de cada comunidad. Son precios nominales, sin descontar la inflación.", "This data describes prices, not their causes. A slightly slower pace does not mean housing is getting cheaper: prices keep rising in every region, on top of prices that had already risen a lot. The index does not say how many homes are sold or to whom, nor does it separate the effect of interest rates, population or each region's policies. These are nominal prices, not adjusted for inflation."),
    { see: { es: "Vivienda: por qué es el tema de estas elecciones", en: "Housing: why it is the issue of this election" }, href: "/vivienda/" },
  ],
};

export default note;
