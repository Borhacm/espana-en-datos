import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/tu*.json (Eurostat e INE, descargados el 9 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a19.md.
// Otras fuentes: Ley Orgánica 1/2025 (disposición final cuarta), Real Decreto 1312/2024 (y las sentencias del Tribunal
// Supremo de 2026 que anulan parte de él, según el BOE) y Garcia-López y otros (2020).
const theme: Theme = {
  id: "turismo",
  code: "TU",
  slug: { es: "turismo", en: "tourism" },
  title: {
    es: "Turismo: cuánto pesa, de dónde llegan y dónde se concentra",
    en: "Tourism: how much it weighs, where tourists come from and where they go",
  },
  status: "published",
  published: "2026-12-09",
  order: 15,
  dek: {
    es: "España es el país de la UE donde más noches pasan los turistas extranjeros, y lo que gastan pesa en su economía más del doble que en Francia o Italia. Pero ese turismo se concentra en unas pocas comunidades, sobre todo en las islas, y crece más por el número de visitantes que por lo que gasta cada uno. La nueva legislatura empieza con una pregunta abierta: qué hacer con las viviendas turísticas, cuyo número anunciado ha caído un 11 % en un año, después de que el Tribunal Supremo anulara parte del registro único creado en 2024.",
    en: "Spain is the EU country where foreign tourists spend the most nights, and what they spend weighs more than twice as much in its economy as in France or Italy. But that tourism is concentrated in a few regions, above all the islands, and it grows more through the number of visitors than through what each one spends. The new parliament starts with an open question: what to do about holiday lets, whose advertised number has fallen by 11% in a year, after the Supreme Court struck down part of the single register created in 2024.",
  },
  lenses: {
    europa: {
      lede: {
        es: "Ningún país de la UE recibe tantas noches de turistas extranjeros como España, e Italia se le acerca. Lo que gastan los visitantes pesa en la economía española mucho más que en la de los grandes países europeos.",
        en: "No EU country receives as many nights from foreign tourists as Spain, and Italy is closing in. What visitors spend weighs far more in Spain's economy than in those of the big European countries.",
      },
      body: [
        p(
          "En 2025, las personas que viven fuera de España pasaron 328,9 millones de noches en sus hoteles, campings y apartamentos turísticos: el 21,4 % de todas las que los turistas extranjeros pasaron en la UE. Italia le sigue de cerca, con el 19,6 %, y la distancia se ha estrechado: en 2019, España tenía el 22,0 % y Italia, el 16,2 %. Ningún otro país pasa del 10 %: Francia tiene el 9,8 % y Grecia, el 8,5 %. En España, el 64,1 % de las noches en estos alojamientos son de turistas extranjeros, frente al 48,9 % en el conjunto de la UE.",
          "In 2025, people living outside Spain spent 328.9 million nights in its hotels, campsites and holiday apartments: 21.4% of all the nights foreign tourists spent in the EU. Italy follows closely, with 19.6%, and the gap has narrowed: in 2019, Spain had 22.0% and Italy 16.2%. No other country exceeds 10%: France has 9.8% and Greece 8.5%. In Spain, 64.1% of nights in this accommodation are spent by foreign tourists, against 48.9% in the EU as a whole.",
        ),
        { fig: "tue1-europa-pernoctaciones", code: "E1" },
        p(
          "Lo que esos visitantes gastan en España, en viajes de ocio, de trabajo o de estudios, sumó 105.100 millones de euros en 2025 según la balanza de pagos, más que en ningún otro país de la UE: en Francia fueron 77.500 millones y en Italia, 56.700. En proporción a la economía, solo seis países, todos más pequeños, superan a España: Croacia (16,3 % del PIB), Malta, Chipre, Grecia, Portugal y Luxemburgo. Si se descuenta lo que gastan los residentes en España cuando viajan fuera, el saldo es del 4,2 % del PIB. Antes de la pandemia, en 2019, los ingresos por viajes equivalían al 5,7 % del PIB, y en 2025 alcanzaron el 6,2 %, la cifra más alta desde 2015, el primer año de la serie que usamos.",
          "What those visitors spend in Spain, on leisure, business or study trips, came to 105.1 billion euros in 2025 according to the balance of payments, more than in any other EU country: in France it was 77.5 billion and in Italy 56.7 billion. In proportion to the economy, only six countries, all smaller, are ahead of Spain: Croatia (16.3% of GDP), Malta, Cyprus, Greece, Portugal and Luxembourg. If what residents of Spain spend when they travel abroad is deducted, the balance is 4.2% of GDP. Before the pandemic, in 2019, travel receipts were equivalent to 5.7% of GDP, and in 2025 they reached 6.2%, the highest figure since 2015, the first year of the series we use.",
        ),
        { fig: "tue2-europa-ingresos", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "El turismo se reparte muy desigual: las islas reciben muchas más noches de turistas por habitante que el resto, y casi todas de extranjeros. En el interior, salvo en Madrid, el turismo es sobre todo de los propios residentes en España.",
        en: "Tourism is very unevenly spread: the islands receive far more tourist nights per inhabitant than anywhere else, and almost all from foreigners. Inland, except in Madrid, tourism is mostly by residents of Spain themselves.",
      },
      body: [
        p(
          "Canarias, con el 4,6 % de la población de España, concentra el 20,0 % de las noches que pasan los turistas en hoteles, campings y apartamentos: 102,3 millones en 2025, más que ninguna otra comunidad. Baleares, con el 2,5 % de la población, tiene el 14,3 %. Madrid está en el lado contrario: con el 14,5 % de la población, recibe el 6,4 % de las noches. En España hay 10,4 noches de turistas al año por habitante; en Baleares, 58,7, y en Canarias, 45,3.",
          "The Canary Islands, with 4.6% of Spain's population, account for 20.0% of the nights tourists spend in hotels, campsites and apartments: 102.3 million in 2025, more than any other region. The Balearic Islands, with 2.5% of the population, have 14.3%. Madrid is at the other end: with 14.5% of the population, it receives 6.4% of the nights. In Spain there are 10.4 tourist nights a year per inhabitant; in the Balearic Islands, 58.7, and in the Canary Islands, 45.3.",
        ),
        { fig: "tud1-comunidades-habitante", code: "D1" },
        p(
          "Desde 2019, las noches de turistas en estos alojamientos han crecido un 9,2 % en España, y más en varias comunidades con poco turismo: un 30,2 % en el País Vasco, un 27,5 % en Navarra y un 23,9 % en Galicia. En las comunidades más turísticas el aumento ha sido menor: un 6,5 % en Canarias, un 6,7 % en Cataluña y un 7,4 % en Baleares. Una parte del turismo de estas comunidades se aloja en viviendas turísticas, que no entran en estas cifras.",
          "Since 2019, tourist nights in this accommodation have grown by 9.2% in Spain, and by more in several regions with little tourism: 30.2% in the Basque Country, 27.5% in Navarre and 23.9% in Galicia. In the most touristic regions the increase has been smaller: 6.5% in the Canary Islands, 6.7% in Catalonia and 7.4% in the Balearic Islands. Part of these regions' tourism stays in holiday lets, which are not included in these figures.",
        ),
        p(
          "Los turistas extranjeros y los españoles no van a los mismos sitios. Tres comunidades reciben casi dos tercios de las noches de los extranjeros: Canarias, el 27,3 %; Baleares, el 20,3 %, y Cataluña, el 18,0 %. Las noches de los residentes en España se reparten más: Andalucía tiene el 19,2 %, Cataluña el 16,7 % y la Comunidad Valenciana el 13,2 %.",
          "Foreign and Spanish tourists do not go to the same places. Three regions receive almost two thirds of foreigners' nights: the Canary Islands, 27.3%; the Balearic Islands, 20.3%, and Catalonia, 18.0%. Nights spent by residents of Spain are more spread out: Andalusia has 19.2%, Catalonia 16.7% and the Valencian Community 13.2%.",
        ),
        { fig: "tud2-comunidades-extranjeros", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "España recibe hoy más turistas que antes de la pandemia, menos dependientes de sus tres mercados tradicionales y algo menos concentrados en verano. El gasto ha crecido sobre todo porque llegan más, no porque cada uno gaste mucho más, y las viviendas turísticas anunciadas han empezado a bajar.",
        en: "Spain receives more tourists today than before the pandemic, less dependent on its three traditional markets and slightly less concentrated in summer. Spending has grown mainly because more of them come, not because each spends much more, and the number of advertised holiday lets has started to fall.",
      },
      body: [
        p(
          "En 2025 llegaron a España 96,8 millones de turistas internacionales, 13,3 millones más que en 2019, y de enero a octubre de 2026 han sido 90,0 millones, un 4,9 % más que en los mismos meses de 2025. Los mercados tradicionales siguen siendo los mayores, pero pesan menos: el Reino Unido aportaba el 21,6 % de los turistas en 2019 y el 19,7 % en 2025, y Alemania, el 13,4 % y el 12,4 %. La mitad del aumento desde 2019 (6,9 millones de 13,3) viene del resto de Europa, de países como Italia, los Países Bajos, Portugal o Irlanda, y otros 2,8 millones, de fuera de Europa.",
          "In 2025, 96.8 million international tourists came to Spain, 13.3 million more than in 2019, and from January to October 2026 there were 90.0 million, 4.9% more than in the same months of 2025. The traditional markets are still the largest, but they weigh less: the United Kingdom supplied 21.6% of tourists in 2019 and 19.7% in 2025, and Germany 13.4% and 12.4%. Half of the increase since 2019 (6.9 million out of 13.3) comes from the rest of Europe, from countries such as Italy, the Netherlands, Portugal or Ireland, and another 2.8 million from outside Europe.",
        ),
        { fig: "tut1-origen", code: "T1" },
        p(
          "El turismo también se ha repartido algo más a lo largo del año. De junio a septiembre llegaron el 45,1 % de los turistas de 2019 y el 42,8 % de los de 2025.",
          "Tourism has also spread a little more across the year. June to September accounted for 45.1% of tourists in 2019 and 42.8% in 2025.",
        ),
        p(
          "En euros, los turistas internacionales gastaron 134.700 millones en 2025, frente a 91.900 millones en 2019. Pero los precios en España subieron un 21,7 % en ese tiempo y el número de turistas, un 15,9 %. Descontada la inflación, el gasto por turista solo es un 3,9 % mayor que en 2019. Es decir, el crecimiento del gasto se explica sobre todo por la subida de los precios y por la llegada de más turistas.",
          "In euros, international tourists spent 134.7 billion in 2025, against 91.9 billion in 2019. But prices in Spain rose by 21.7% over that period and the number of tourists by 15.9%. Adjusted for inflation, spending per tourist is only 3.9% higher than in 2019. In other words, the growth in spending is mainly explained by rising prices and by the arrival of more tourists.",
        ),
        { fig: "tut2-gasto", code: "T2" },

        { h: { es: "La ficha: las nuevas reglas para las viviendas turísticas", en: "Policy file: the new rules on holiday lets" }, id: "ficha-viviendas-turisticas" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Dos normas estatales. La Ley Orgánica 1/2025 (disposición final cuarta) reformó la Ley de Propiedad Horizontal: quien quiera dedicar un piso a vivienda turística necesita antes la aprobación de la comunidad de propietarios, por tres quintas partes de los propietarios y de las cuotas; las que ya funcionaban pueden seguir. El Real Decreto 1312/2024 creó un registro único de arrendamientos de corta duración: sin su número, las plataformas no pueden anunciar la vivienda.",
              en: "Two national rules. Organic Law 1/2025 (fourth final provision) amended the Horizontal Property Act: anyone wanting to use a flat as a holiday let first needs the approval of the residents' association, by three fifths of the owners and of the shares; those already operating may continue. Royal Decree 1312/2024 created a single register of short-term rentals: without its number, platforms may not advertise the home.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "La reforma de la propiedad horizontal la aprobaron las Cortes y rige desde el 3 de abril de 2025. El registro lo aprobó el Gobierno en diciembre de 2024 y se aplica desde el 1 de julio de 2025, en desarrollo de un reglamento europeo de 2024. En mayo y junio de 2026, tres sentencias del Tribunal Supremo anularon varios de sus artículos, entre ellos los que regulan el propio registro y el procedimiento para inscribirse.",
              en: "The property reform was passed by Parliament and has applied since 3 April 2025. The register was approved by the Government in December 2024 and has applied since 1 July 2025, implementing a 2024 European regulation. In May and June 2026, three Supreme Court rulings struck down several of its articles, including those governing the register itself and the procedure for registering.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que se abran menos viviendas turísticas nuevas en edificios de viviendas y que dejen de anunciarse las que no tienen número de registro.",
              en: "Fewer new holiday lets should open in residential buildings, and those without a registration number should stop being advertised.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con el número de viviendas turísticas que se anuncian en las principales plataformas, según la estadística experimental del INE, en el mismo mes del año anterior.",
              en: "With the number of holiday lets advertised on the main platforms, according to INE's experimental statistic, in the same month of the previous year.",
            },
          },
        ] },
        p(
          "En mayo de 2026 se anunciaban 341.001 viviendas turísticas, un 10,7 % menos que en mayo de 2025, y en noviembre de 2025, un 12,4 % menos que un año antes. El máximo de la serie, 403.267, es de agosto de 2024. Han bajado en 17 de los 19 territorios entre mayo de 2025 y mayo de 2026, más en Madrid (27,6 %), en Murcia (19,6 %) y en la Comunidad Valenciana (18,9 %); han subido en Extremadura y La Rioja. Donde más pesan es en Canarias, con el 4,4 % de las viviendas, y en Baleares, con el 3,3 %, frente al 1,3 % en España.",
          "In May 2026, 341,001 holiday lets were advertised, 10.7% fewer than in May 2025, and in November 2025, 12.4% fewer than a year earlier. The series peak, 403,267, was in August 2024. They have fallen in 17 of the 19 regions and autonomous cities between May 2025 and May 2026, most in Madrid (27.6%), Murcia (19.6%) and the Valencian Community (18.9%); they have risen in Extremadura and La Rioja. They weigh most in the Canary Islands, at 4.4% of homes, and the Balearic Islands, at 3.3%, against 1.3% in Spain.",
        ),
        { fig: "tut3-viviendas-turisticas", code: "T3" },
        p(
          "La caída coincide con las dos normas, pero no se les puede atribuir solo a ellas: comunidades autónomas y ayuntamientos también han aprobado sus propias limitaciones, las plataformas retiran anuncios por su cuenta y una vivienda puede dejar de anunciarse sin dejar de alquilarse a turistas. Si las viviendas turísticas encarecen la vivienda de alrededor es otra pregunta. Un estudio académico sobre Barcelona estima que la actividad de Airbnb subió los alquileres un 1,9 % en el barrio medio y un 7 % en el 10 % de barrios con más anuncios (Garcia-López, Jofre-Monseny, Martínez-Mazza y Segú, 2020). Es una estimación para una ciudad concreta: no se puede trasladar sin más al resto de España.",
          "The fall coincides with the two rules, but it cannot be attributed to them alone: regional governments and city councils have also adopted their own limits, platforms remove listings on their own initiative, and a home can stop being advertised without ceasing to be let to tourists. Whether holiday lets make nearby housing more expensive is another question. An academic study on Barcelona estimates that Airbnb activity raised rents by 1.9% in the average neighbourhood and by 7% in the 10% of neighbourhoods with the most listings (Garcia-López, Jofre-Monseny, Martínez-Mazza and Segú, 2020). It is an estimate for one specific city: it cannot simply be extended to the rest of Spain.",
        ),
        p(
          "Lo que no dicen estos datos. Las pernoctaciones de Eurostat solo cuentan hoteles, campings y apartamentos registrados: dejan fuera parte de las viviendas turísticas, las segundas residencias y las casas de familiares, que en España pesan mucho. Los ingresos por viajes no son el peso del turismo en el PIB: no incluyen el gasto de los turistas españoles y no descuentan lo que se importa para atenderlos. Gasto y llegadas miden la actividad, no si el turismo deja más o menos riqueza a quienes viven en cada lugar, ni sus costes en vivienda, agua o servicios públicos. Y nada de esto permite atribuir los récords o las caídas a un gobierno: el turismo depende también de la economía de los países de origen, de los precios de los vuelos y de lo que pasa en los destinos competidores.",
          "What this data does not say. Eurostat's nights only cover registered hotels, campsites and apartments: they leave out some holiday lets, second homes and stays with relatives, which carry great weight in Spain. Travel receipts are not tourism's weight in GDP: they exclude spending by Spanish tourists and do not subtract what is imported to serve visitors. Spending and arrivals measure activity, not whether tourism leaves more or less wealth for the people who live in each place, nor its costs in housing, water or public services. And none of this allows records or falls to be attributed to a government: tourism also depends on the economies of the countries tourists come from, on flight prices and on what happens in competing destinations.",
        ),
        { see: { es: "Vivienda: por qué es el tema de estas elecciones", en: "Housing: why it is the issue of this election" }, href: "/vivienda/" },
      ],
    },
  },
  sources: [
    { name: "Ley Orgánica 1/2025, de 2 de enero, de medidas en materia de eficiencia del Servicio Público de Justicia (disposición final cuarta: Ley de Propiedad Horizontal)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2025-76" },
    { name: { es: "Real Decreto 1312/2024, de 23 de diciembre, por el que se regula el procedimiento de Registro Único de Arrendamientos (en el BOE, con las sentencias del Tribunal Supremo de 19 y 21 de mayo y 1 de junio de 2026)", en: "Royal Decree 1312/2024 of 23 December on the Single Rental Register procedure (in the BOE, with the Supreme Court rulings of 19 and 21 May and 1 June 2026)" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2024-26931" },
    { name: "Garcia-López, Jofre-Monseny, Martínez-Mazza y Segú (2020), «Do short-term rental platforms affect housing markets? Evidence from Airbnb in Barcelona», Journal of Urban Economics, 119", url: "https://doi.org/10.1016/j.jue.2020.103278" },
  ],
};

export default theme;
