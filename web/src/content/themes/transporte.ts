import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/tr*.json (Eurostat e INE, descargados el 25 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a24.md; evidencia con cita literal en editorial/investigacion/a24.md.
// Otras fuentes: Ley 38/2015 del Sector Ferroviario (art. 47 y disposición transitoria primera, BOE-A-2015-10440),
// Real Decreto-ley 11/2022 (BOE-A-2022-10557), balances e informe anual de la CNMC (2025 y 2026) y AIReF (2020).
const theme: Theme = {
  id: "transporte",
  code: "TR",
  slug: { es: "transporte", en: "transport" },
  title: {
    es: "Transporte: el tren gana terreno, pero el coche sigue mandando",
    en: "Transport: rail is gaining ground, but the car still dominates",
  },
  status: "published",
  published: "2026-12-25",
  order: 20,
  dek: {
    es: "Cada habitante de España viaja en tren menos que la media europea, pero pocos países han visto crecer tanto su tren desde 2019. El cambio se concentra en la alta velocidad, abierta a la competencia en 2021: casi ha duplicado sus viajeros y sus billetes son más baratos, aunque las empresas pierden dinero en casi todos los corredores. El coche sigue haciendo ocho de cada diez kilómetros por tierra, y los aeropuertos mueven más pasajeros que antes de la pandemia. Con la nueva legislatura quedan dos preguntas abiertas: qué parte de la red pendiente se construye y qué pasa con las cercanías, que llevan a la gran mayoría de los viajeros del tren.",
    en: "Each person in Spain travels by train less than the European average, but few countries have seen rail grow so much since 2019. The change is concentrated in high-speed rail, opened to competition in 2021: it has almost doubled its passengers and its tickets are cheaper, although the operators are losing money on almost every route. The car still accounts for eight in ten kilometres travelled over land, and airports handle more passengers than before the pandemic. With the new parliament, two questions remain open: how much of the pending network gets built, and what happens to suburban rail, which carries the vast majority of rail passengers.",
  },
  lenses: {
    europa: {
      lede: {
        es: "España no está entre los países de la UE donde más se usa el tren, pero sí entre los que más lo han aumentado desde la pandemia. Aun así, el coche pesa en los desplazamientos por tierra lo mismo que en el resto de Europa.",
        en: "Spain is not among the EU countries where rail is used most, but it is among those where its use has grown most since the pandemic. Even so, the car weighs as much in land travel as in the rest of Europe.",
      },
      body: [
        p(
          "En 2025, cada habitante de España recorrió de media 779 kilómetros en tren, contando cercanías, media y larga distancia. Es el 13.º de los 24 países de la UE con dato: en Hungría (1.692), Austria (1.629) y Francia (1.606) se recorre más del doble, y en Alemania, 1.337. Italia (943) está por encima y Portugal (601), por debajo. La última media de la UE que publica Eurostat es de 2023: 958 kilómetros por habitante, frente a 720 en España. Lo que distingue a España es el crecimiento: los kilómetros recorridos en tren han aumentado un 32,7 % desde 2019, el cuarto mayor aumento de los 22 países con dato de los dos años, detrás de Croacia (69,8 %), Eslovenia (60,5 %) y Portugal (35,5 %). En Francia crecieron un 18,3 % y en Alemania un 11,5 %; en Italia bajaron un 1,8 %.",
          "In 2025, each person in Spain travelled on average 779 kilometres by train, counting suburban, regional and long-distance services. That ranks 13th of the 24 EU countries with data: in Hungary (1,692), Austria (1,629) and France (1,606) people travel more than twice as far, and in Germany, 1,337. Italy (943) is above and Portugal (601) below. The latest EU average published by Eurostat, the EU's statistics office, is for 2023: 958 kilometres per inhabitant, against 720 in Spain. What sets Spain apart is growth: kilometres travelled by train have risen by 32.7% since 2019, the fourth-largest increase among the 22 countries with data for both years, behind Croatia (69.8%), Slovenia (60.5%) and Portugal (35.5%). In France they grew by 18.3% and in Germany by 11.5%; in Italy they fell by 1.8%.",
        ),
        { fig: "tre1-europa-tren", code: "E1" },
        p(
          "Ese aumento ha acercado a España a la media europea en el reparto entre medios de transporte, pero no ha cambiado lo esencial: el coche manda. En 2024 hizo el 80,8 % de los kilómetros recorridos por tierra en España, frente al 82,5 % en la UE. El tren hizo el 8,8 %, casi lo mismo que en la UE (8,9 %) y más que en 2019, cuando hacía el 7,1 % y el coche, el 84,6 %. La diferencia con Europa está en el autobús: el 10,4 % en España y el 8,6 % en la UE, aunque en España pesa menos que en 2005 (12,9 %). No incluye el avión, que en un país con islas y grandes distancias hace una parte de los viajes largos.",
          "That growth has brought Spain close to the European average in the split between modes of transport, but it has not changed the basics: the car rules. In 2024 it accounted for 80.8% of the kilometres travelled over land in Spain, against 82.5% in the EU. Rail accounted for 8.8%, almost the same as in the EU (8.9%) and more than in 2019, when it made up 7.1% and the car 84.6%. The difference with Europe lies in buses and coaches: 10.4% in Spain and 8.6% in the EU, although in Spain their share is lower than in 2005 (12.9%). This excludes air travel, which in a country with islands and long distances makes up part of long journeys.",
        ),
        { fig: "tre2-europa-reparto", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "Dentro de España, el avión pesa mucho más en las islas y en las comunidades con los grandes aeropuertos, y el número de coches por habitante cambia en más de 180 por cada mil de una comunidad a otra.",
        en: "Within Spain, air travel weighs far more on the islands and in the regions with the big airports, and the number of cars per inhabitant varies by more than 180 per thousand from one region to another.",
      },
      body: [
        p(
          "En 2024 pasaron por los aeropuertos españoles 259,7 millones de pasajeros, 5,3 por habitante (un viaje de ida y vuelta cuenta dos veces). Las dos comunidades insulares están muy por encima: Baleares, con 36,9 pasajeros por habitante, y Canarias, con 21,2. Juntas mueven el 35,8 % de los pasajeros con el 7,1 % de la población. Les siguen Madrid (9,4) y Cataluña (7,3), con los dos mayores aeropuertos: Madrid mueve el 25,4 % de los pasajeros con el 14,4 % de la población. La Comunitat Valenciana (5,5) y Andalucía (4,3) están cerca de la media. En el interior el avión apenas cuenta: Murcia, Aragón, Navarra y Castilla y León no llegan a un pasajero por habitante, y Castilla-La Mancha, Extremadura y La Rioja no aparecen en esta estadística. Son pasajeros de los aeropuertos de cada comunidad, no viajes de sus habitantes: incluyen a los turistas.",
          "In 2024, 259.7 million passengers passed through Spanish airports, 5.3 per inhabitant (a return trip counts twice). The two island regions are far above that: the Balearic Islands, with 36.9 passengers per inhabitant, and the Canary Islands, with 21.2. Together they handle 35.8% of passengers with 7.1% of the population. They are followed by Madrid (9.4) and Catalonia (7.3), with the two largest airports: Madrid handles 25.4% of passengers with 14.4% of the population. The Valencian Community (5.5) and Andalusia (4.3) are close to the average. Inland, air travel hardly counts: Murcia, Aragon, Navarre and Castile and León have fewer than one passenger per inhabitant, and Castilla-La Mancha, Extremadura and La Rioja do not appear in these statistics. These are passengers at each region's airports, not trips by its residents: they include tourists.",
        ),
        { fig: "trd1-comunidades-avion", code: "D1" },
        p(
          "En 2024 había en España 543 turismos por cada mil habitantes, 68 más que en 2010 (475). Con la serie nacional de Eurostat, en 2025 eran 550, por debajo de la media de la UE (583). Por comunidades, Extremadura (631), Baleares (616), Galicia (611), Canarias (609) y Madrid (606) tienen más coches por habitante; Cataluña (450), el País Vasco (478) y Aragón (499), menos. Desde 2010, el número de coches por habitante apenas ha cambiado en Cataluña (2 más por cada mil) y ha crecido más en Extremadura (137), Castilla-La Mancha (136) y Canarias (133). El dato asigna cada coche al domicilio de su titular, y las flotas de alquiler y de renting cuentan donde se matriculan, que no siempre es donde circulan: puede elevar el dato de algunas comunidades.",
          "In 2024 Spain had 543 passenger cars per thousand inhabitants, 68 more than in 2010 (475). Using Eurostat's national series, in 2025 there were 550, below the EU average (583). By region, Extremadura (631), the Balearic Islands (616), Galicia (611), the Canary Islands (609) and Madrid (606) have more cars per inhabitant; Catalonia (450), the Basque Country (478) and Aragon (499), fewer. Since 2010, the number of cars per inhabitant has barely changed in Catalonia (2 more per thousand) and has grown most in Extremadura (137), Castilla-La Mancha (136) and the Canary Islands (133). The figure assigns each car to its owner's address, and rental and leasing fleets count where they are registered, which is not always where they are driven: this can raise the figure for some regions.",
        ),
        { fig: "trd2-comunidades-coches", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "Tras la pandemia, el tren y el avión no solo se han recuperado: mueven más viajeros que en 2019. En el tren, el cambio se concentra en la alta velocidad, abierta a la competencia desde 2021.",
        en: "After the pandemic, rail and air have not only recovered: they carry more passengers than in 2019. In rail, the change is concentrated in high-speed services, open to competition since 2021.",
      },
      body: [
        p(
          "Los viajeros de alta velocidad crecieron despacio entre 2015 (19,4 millones) y 2019. Tras el hundimiento de la pandemia, se dispararon: 23,6 millones en 2022, 31,8 en 2023, 39,0 en 2024 y 43,8 en 2025, un 95,7 % más que en 2019. La alta velocidad lleva ya el 83,5 % de los viajeros de larga distancia (el 64,8 % en 2019), y el resto de trenes de larga distancia ha bajado de 12,2 a 8,7 millones. La media distancia saltó de 33,8 millones en 2022 a 50,4 en 2023, después de que el Real Decreto-ley 11/2022 creara desde septiembre de 2022 abonos gratuitos de Renfe para la media distancia; estos datos no permiten separar el efecto de esa medida. Las cercanías, que no salen en el gráfico, siguen siendo el grueso del tren: 595,2 millones de viajeros en 2025, un 4,7 % más que en 2019. El resto del transporte público también tiene más viajeros que antes de la pandemia: un 17,2 % más en autobús urbano, un 14,2 % más en metro y un 27,7 % más en autobús interurbano. En los diez primeros meses de 2026, en cambio, los viajeros de alta velocidad bajaron un 10,0 % frente al mismo periodo de 2025.",
          "High-speed rail passengers grew slowly between 2015 (19.4 million) and 2019. After the collapse during the pandemic, they soared: 23.6 million in 2022, 31.8 in 2023, 39.0 in 2024 and 43.8 in 2025, 95.7% more than in 2019. High-speed services now carry 83.5% of long-distance rail passengers (64.8% in 2019), and other long-distance trains have fallen from 12.2 to 8.7 million. Regional rail jumped from 33.8 million in 2022 to 50.4 million in 2023, after Royal Decree-law 11/2022 introduced free Renfe multi-trip passes for regional rail from September 2022; this data cannot separate the effect of that measure. Suburban rail, which is not shown in the chart, is still the bulk of rail travel: 595.2 million passengers in 2025, 4.7% more than in 2019. The rest of public transport also has more passengers than before the pandemic: 17.2% more on urban buses, 14.2% more on metros and 27.7% more on intercity buses. In the first ten months of 2026, however, high-speed passengers fell by 10.0% compared with the same period of 2025.",
        ),
        { fig: "trt1-tren-servicios", code: "T1" },
        p(
          "En los aeropuertos, la pandemia redujo los pasajeros de 2020 al 25,3 % de los de 2019. España recuperó el nivel de 2019 en 2023, un año antes que el conjunto de la UE, y en 2025 pasaron por sus aeropuertos 272,1 millones de pasajeros. Los aeropuertos españoles suman ya el 24,9 % de los pasajeros de la UE, frente al 22,1 % en 2019. Han crecido los vuelos internacionales (un 20,4 % más que en 2019) y también los nacionales (un 14,2 % más): que el tren gane viajeros no ha reducido los vuelos dentro de España, que pasaron de 42,6 a 48,7 millones de pasajeros. La CNMC estima que la liberalización llevó al tren 0,9 millones de viajeros que antes volaban y 3,7 millones que iban por carretera.",
          "At airports, the pandemic cut passengers in 2020 to 25.3% of the 2019 level. Spain regained its 2019 level in 2023, a year before the EU as a whole, and in 2025 272.1 million passengers passed through its airports. Spanish airports now account for 24.9% of EU passengers, against 22.1% in 2019. International flights have grown (20.4% more than in 2019) and so have domestic ones (14.2% more): rail gaining passengers has not reduced flights within Spain, which rose from 42.6 to 48.7 million passengers. The CNMC, Spain's competition and markets regulator, estimates that liberalisation brought to rail 0.9 million passengers who used to fly and 3.7 million who used to travel by road.",
        ),
        { fig: "trt2-avion", code: "T2" },

        { h: { es: "La ficha: la liberalización de la alta velocidad", en: "Policy file: the liberalisation of high-speed rail" }, id: "ficha-liberalizacion" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Desde diciembre de 2020, otras empresas además de Renfe pueden vender billetes de tren en los servicios comerciales, como la alta velocidad de larga distancia. Ouigo empezó el 11 de mayo de 2021 en el Madrid-Barcelona, y desde enero de 2025 Renfe (con sus marcas AVE y AVLO), Ouigo e Iryo compiten en los corredores Madrid-Barcelona, Madrid-Levante y Madrid-Sur. Las cercanías y la media distancia, que tienen obligaciones de servicio público, siguen en manos de Renfe por adjudicación directa: según la CNMC, en septiembre de 2025 España no había empezado a abrirlas a la competencia.",
              en: "Since December 2020, companies other than Renfe can sell train tickets on commercial services, such as long-distance high-speed rail. Ouigo started on 11 May 2021 on the Madrid-Barcelona route, and since January 2025 Renfe (with its AVE and AVLO brands), Ouigo and Iryo compete on the Madrid-Barcelona, Madrid-East coast and Madrid-South corridors. Suburban and regional services, which carry public service obligations, remain with Renfe through direct award: according to the CNMC, as of September 2025 Spain had not begun to open them to competition.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "El artículo 47 de la Ley 38/2015, del Sector Ferroviario, dice que el transporte de viajeros se presta en libre competencia. Lo introdujo el Real Decreto-ley 23/2018, que traspuso directivas europeas y fue convalidado en enero de 2019, para el horario de servicio que empezó el 14 de diciembre de 2020. Lo supervisa la CNMC.",
              en: "Article 47 of Law 38/2015 on the Railway Sector states that passenger transport is provided under free competition. It was introduced by Royal Decree-law 23/2018, which transposed European directives and was validated by parliament in January 2019, for the timetable that began on 14 December 2020. The CNMC supervises it.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Más trenes, billetes más baratos y más viajeros, que usen más una red de alta velocidad que costó mucho construir.",
              en: "More trains, cheaper tickets and more passengers, making greater use of a high-speed network that cost a great deal to build.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con los viajeros de alta velocidad del INE (gráfico T1), con los balances de la CNMC y con la evaluación de la inversión en alta velocidad que publicó la AIReF en 2020.",
              en: "With INE's high-speed passenger figures (chart T1), with the CNMC's assessments and with the evaluation of high-speed rail investment published by AIReF, Spain's independent fiscal authority, in 2020.",
            },
          },
        ] },
        p(
          "Según la CNMC, descontada la inflación, los billetes de alta velocidad costaban en 2025 un 50 % menos que en 2019 en el Madrid-Valencia y en torno a un 40 % menos en los demás corredores, y la alta velocidad comercial tuvo 44,5 millones de viajeros, el doble que en 2019 (la CNMC usa una definición algo distinta de la del INE). En su balance de 2025, el regulador estimó un beneficio para la sociedad de 503,9 millones de euros en 2024. Pero la competencia también tiene un coste para las empresas: pasaron de 133 millones de beneficios en 2019 a 99,5 millones de pérdidas en 2024, y en 2025 solo en el Madrid-Barcelona los ingresos por billetes superaron los costes. Es una evaluación del propio supervisor y sin grupo de control: no separa cuánto del aumento de viajeros se debe a la competencia y cuánto a la recuperación tras la pandemia.",
          "According to the CNMC, adjusted for inflation, high-speed tickets cost 50% less in 2025 than in 2019 on the Madrid-Valencia route and around 40% less on the other corridors, and commercial high-speed services carried 44.5 million passengers, twice as many as in 2019 (the CNMC uses a slightly different definition from INE's). In its 2025 assessment, the regulator estimated a benefit to society of 503.9 million euros in 2024. But competition also has a cost for the companies: they went from 133 million in profits in 2019 to 99.5 million in losses in 2024, and in 2025 only on the Madrid-Barcelona route did ticket revenue exceed costs. It is an evaluation by the supervisor itself and without a control group: it does not separate how much of the rise in passengers is due to competition and how much to the recovery after the pandemic.",
        ),
        p(
          "La otra cara es la inversión. En 2020, antes de la llegada de la competencia, la AIReF concluyó que la alta velocidad tiene rentabilidades socioeconómicas entre nulas y mínimas en todos los corredores, y que usar más la red es la única forma de aumentar la rentabilidad social de lo ya invertido. También constató el contraste con las cercanías: entre 1990 y 2018 recibieron 3.600 millones de euros de inversión, frente a 55.888 millones de la alta velocidad, aunque llevaban el 90 % de los viajeros del tren. No hemos encontrado una evaluación independiente que actualice ese cálculo con los viajeros de después de la liberalización.",
          "The other side is investment. In 2020, before competition arrived, AIReF concluded that high-speed rail shows socio-economic returns between zero and minimal on every corridor, and that using the network more is the only way to raise the social return on what has already been invested. It also noted the contrast with suburban rail: between 1990 and 2018 it received 3.6 billion euros of investment, against 55.9 billion for high-speed rail, even though it carried 90% of rail passengers. We have not found an independent evaluation that updates that calculation with post-liberalisation passenger numbers.",
        ),
        p(
          "Lo que no dicen estos datos. Contar viajeros y kilómetros no mide la calidad del servicio: ni la puntualidad, ni las incidencias, ni cuánto se tarda en llegar al trabajo. Los pasajeros de avión de cada comunidad son los de sus aeropuertos, incluidos los turistas, no los viajes de quienes viven en ella. Los kilómetros en coche son estimaciones y cada país las calcula a su manera. El crecimiento del tren desde 2019 coincide con la competencia en la alta velocidad, con los abonos gratuitos y con la recuperación tras la pandemia, y estos datos no permiten separar unos de otros. Tampoco dicen nada de las emisiones del transporte, que se tratan en el tema Clima.",
          "What this data does not say. Counting passengers and kilometres does not measure the quality of the service: not punctuality, not disruptions, not how long it takes to get to work. Each region's air passengers are those at its airports, including tourists, not trips by the people who live there. Car kilometres are estimates and each country calculates them in its own way. The growth of rail since 2019 coincides with competition in high-speed services, with free season tickets and with the recovery after the pandemic, and this data cannot separate one from another. Nor does it say anything about transport emissions, which are covered in the Climate topic.",
        ),
        { see: { es: "Clima: temperaturas, sequía y emisiones", en: "Climate: temperatures, drought and emissions" }, href: "/clima/" },
        { see: { es: "Energía: precio de la luz, renovables y dependencia", en: "Energy: electricity prices, renewables and dependency" }, href: "/energia/" },
      ],
    },
  },
  sources: [
    { name: "Ley 38/2015, de 29 de septiembre, del sector ferroviario (artículo 47 y disposición transitoria primera)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10440" },
    { name: "Real Decreto-ley 11/2022, de 25 de junio (abonos y títulos multiviaje de Renfe)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2022-10557" },
    { name: { es: "CNMC, Informe anual del sector ferroviario de 2025 (nota de prensa, 17 de julio de 2026)", en: "CNMC, 2025 annual report on the railway sector (press release, 17 July 2026)" }, url: "https://www.cnmc.es/prensa/inf-anual-ferro-25-20260717" },
    { name: { es: "CNMC, Balance de la liberalización del transporte de viajeros por ferrocarril (septiembre de 2025)", en: "CNMC, Assessment of the liberalisation of rail passenger transport (September 2025)" }, url: "https://www.cnmc.es/sites/default/files/6148400.pdf" },
    { name: { es: "CNMC, nota de prensa del balance de la liberalización (22 de septiembre de 2025)", en: "CNMC, press release on the liberalisation assessment (22 September 2025)" }, url: "https://www.cnmc.es/prensa/balance-liberalizacion-ferroviaria-2024-20250922" },
    { name: { es: "AIReF, Spending Review fase II: Infraestructuras de transporte (2020)", en: "AIReF, Spending Review phase II: Transport infrastructure (2020)" }, url: "https://www.airef.es/es/noticias/la-airef-constata-el-fuerte-esfuerzo-inversor-en-la-alta-velocidad-frente-a-una-inversion-insuficiente-en-cercanias-y-propone-poner-el-foco-en-los-criterios-de-movilidad/" },
  ],
};

export default theme;
