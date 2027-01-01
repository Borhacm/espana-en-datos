import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/ag*.json (Eurostat, INE y MAPA, descargados el 1 de enero de 2027).
// Tabla de verificación en editorial/registro/a26.md; evidencia con cita literal en editorial/investigacion/a26.md.
// Otras fuentes: Ley 12/2013 de la cadena alimentaria (BOE-A-2013-8554, texto consolidado), CNMC (IPN/CNMC/015/20),
// Gil y Freixa, Papeles de Economía Española 179 (Funcas, 2024), y nota del Ministerio de Agricultura de 14/2/2024.
const theme: Theme = {
  id: "agricultura",
  code: "AG",
  slug: { es: "agricultura", en: "agriculture" },
  title: {
    es: "Agricultura: el campo pesa más que en la media de la UE, y su producción vale más sobre todo por los precios",
    en: "Agriculture: farming weighs more than the EU average, and its output is worth more mainly because of prices",
  },
  status: "published",
  published: "2027-01-01",
  order: 22,
  dek: {
    es: "El campo genera en España una parte de la economía mayor que en la media de la UE y que en Francia, Italia o Alemania, y su producción se parece poco a la europea: más fruta, hortalizas, aceite y porcino, menos leche. Desde 2010 lo que produce vale mucho más, pero sobre todo porque han subido los precios, y la sequía de 2022 y 2023 mostró cuánto depende de la lluvia. Lo trabajan cada vez menos los agricultores y sus familias y cada vez más asalariados. Al empezar la legislatura, la ley que obliga a pagar al agricultor al menos lo que le cuesta producir sigue sin una evaluación independiente.",
    en: "Farming generates a larger share of Spain's economy than the EU average or France, Italy or Germany, and its output looks little like Europe's: more fruit, vegetables, olive oil and pork, less milk. Since 2010 what it produces has become worth much more, but mainly because prices have risen, and the 2022 and 2023 drought showed how much it depends on rain. It is worked less and less by farmers and their families and more and more by paid employees. As the new parliament begins, the law requiring farmers to be paid at least what it costs them to produce still has no independent evaluation.",
  },
  lenses: {
    europa: {
      lede: {
        es: "España es uno de los grandes productores agrarios de la UE, y el campo pesa en su economía más de una vez y media que en la media europea. Lo que produce es distinto: es la huerta y la granja de porcino de Europa más que su lechería.",
        en: "Spain is one of the EU's big agricultural producers, and farming weighs more than one and a half times as much in its economy as in the European average. What it produces is different: it is Europe's orchard and pig farm more than its dairy.",
      },
      body: [
        p(
          "En 2025, la agricultura, la ganadería, la silvicultura y la pesca generaron el 3,0 % del valor añadido de España, frente al 1,8 % de la media de la UE, el 2,3 % de Italia, el 1,6 % de Francia y el 0,9 % de Alemania. Solo cuatro países tenían un peso mayor: Letonia (5,3 %), Grecia (4,1 %), Hungría (3,2 %) y Finlandia (3,1 %); Croacia, Polonia y Rumanía empatan con España al redondear. En 2010 el peso en España era del 2,6 %, y el de la UE, el mismo que ahora. Medido en euros, España es el cuarto productor agrario de la UE: sus explotaciones produjeron 71.800 millones de euros en 2025, el 12,9 % del total europeo, por detrás de Francia (93.000 millones), Alemania (78.000) e Italia (74.300).",
          "In 2025, agriculture, livestock, forestry and fishing generated 3.0% of Spain's value added, against 1.8% for the EU average, 2.3% in Italy, 1.6% in France and 0.9% in Germany. Only four countries had a larger share: Latvia (5.3%), Greece (4.1%), Hungary (3.2%) and Finland (3.1%); Croatia, Poland and Romania tie with Spain once rounded. In 2010 the share in Spain was 2.6%, and the EU's the same as now. Measured in euros, Spain is the EU's fourth-largest agricultural producer: its farms produced 71.8 billion euros in 2025, 12.9% of the European total, behind France (93.0 billion), Germany (78.0 billion) and Italy (74.3 billion).",
        ),
        p(
          "Ese 3,0 % se queda corto para medir lo que la comida supone en la economía: no incluye la industria de la alimentación, que transforma lo que sale del campo, ni el comercio de alimentos. Y depende mucho de cada campaña, porque el valor añadido sube y baja con las cosechas y los precios.",
          "That 3.0% falls short of measuring what food means for the economy: it does not include the food industry, which processes what comes out of the fields, or food retail. And it depends heavily on each season, because value added rises and falls with harvests and prices.",
        ),
        { fig: "age1-europa-peso", code: "E1" },
        p(
          "Las hortalizas, las patatas, las plantas y las flores son el grupo que más vale en el campo español (el 19,4 % de la producción en 2025), y con la fruta suman casi un tercio. El porcino es el 15,9 %, el doble que en la UE (7,9 %), y ha ganado peso desde 2010, cuando era el 12,2 %. La aceituna y el aceite son el 8,5 %, cuatro veces la media europea (2,1 %). En cambio, la leche, que en la UE es el 15,4 % de lo que produce el campo, en España es el 6,8 %, y los cereales pesan menos (7,3 % frente a 9,6 %).",
          "Vegetables, potatoes, plants and flowers are the most valuable group in Spanish farming (19.4% of output in 2025), and together with fruit they add up to almost a third. Pigs account for 15.9%, twice the EU figure (7.9%), and have gained weight since 2010, when they were 12.2%. Olives and olive oil are 8.5%, four times the European average (2.1%). By contrast, milk, which makes up 15.4% of farm output in the EU, is 6.8% in Spain, and cereals weigh less (7.3% against 9.6%).",
        ),
        { fig: "age2-europa-composicion", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "El campo es casi una décima parte de la economía en Extremadura y en Castilla-La Mancha, y casi nada en Madrid. El regadío, que hace posible buena parte de la fruta y la hortaliza, se concentra en el sur y el este.",
        en: "Farming is almost a tenth of the economy in Extremadura and Castile-La Mancha, and almost nothing in Madrid. Irrigation, which makes much of the fruit and vegetable output possible, is concentrated in the south and east.",
      },
      body: [
        p(
          "En siete comunidades el campo genera el 5 % o más del valor añadido: Extremadura (9,5 %), Castilla-La Mancha (9,0 %), Aragón (7,3 %), Andalucía (7,1 %), Galicia (6,1 %), Castilla y León (5,9 %) y Murcia (5,6 %). En Madrid es el 0,1 %, en Baleares el 0,5 % y en el País Vasco el 0,6 %. Andalucía sola genera el 31,2 % del valor añadido agrario de España. En el conjunto del país, el peso ha bajado del 4,1 % de 2000 al 3,0 %, y ha bajado en todas las comunidades salvo en Aragón, donde ha pasado del 5,9 % al 7,3 %. No es que el campo genere menos: en euros corrientes, su valor añadido casi se ha duplicado desde 2000 (de 24.200 a 46.600 millones), pero el del conjunto de la economía se ha multiplicado por 2,6.",
          "In seven regions farming generates 5% or more of value added: Extremadura (9.5%), Castile-La Mancha (9.0%), Aragon (7.3%), Andalusia (7.1%), Galicia (6.1%), Castile and León (5.9%) and Murcia (5.6%). In Madrid it is 0.1%, in the Balearic Islands 0.5% and in the Basque Country 0.6%. Andalusia alone generates 31.2% of Spain's agricultural value added. For the country as a whole, the share has fallen from 4.1% in 2000 to 3.0%, and it has fallen in every region except Aragon, where it has risen from 5.9% to 7.3%. It is not that farming generates less: in current euros, its value added has almost doubled since 2000 (from 24.2 to 46.6 billion), but that of the economy as a whole has grown 2.6-fold.",
        ),
        { fig: "agd1-comunidades-peso", code: "D1" },
        p(
          "En 2025 se regaban o estaban bajo invernadero 3,7 millones de hectáreas, el 22,3 % de la tierra de cultivo de España, según la encuesta de superficies del Ministerio de Agricultura. La proporción es mayor en Canarias, donde hay poca tierra de cultivo, en la Comunitat Valenciana (43,6 %), Murcia (37,2 %), Andalucía (32,3 %) y Navarra (32,0 %), y mínima en Galicia y Asturias (1,6 %), donde llueve más. Por superficie, Andalucía tiene el 30,4 % del regadío de España y el 78,5 % de los invernaderos, seguida de Castilla-La Mancha (15,6 % del regadío), Aragón (11,2 %) y Castilla y León (10,9 %). Cuánta agua hay en los embalses para ese regadío es otra historia, que se cuenta en Clima.",
          "In 2025, 3.7 million hectares were irrigated or under greenhouses, 22.3% of Spain's cropland, according to the Ministry of Agriculture's crop area survey. The proportion is highest in the Canary Islands, where there is little cropland, the Valencian Community (43.6%), Murcia (37.2%), Andalusia (32.3%) and Navarre (32.0%), and lowest in Galicia and Asturias (1.6%), where it rains more. By area, Andalusia has 30.4% of Spain's irrigated land and 78.5% of its greenhouses, followed by Castile-La Mancha (15.6% of irrigated land), Aragon (11.2%) and Castile and León (10.9%). How much water there is in the reservoirs for that irrigation is another story, told in Climate.",
        ),
        { fig: "agd2-comunidades-regadio", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "Desde 2010, el campo produce más y cobra más por lo que produce, pero la subida de precios ha pesado más. La sequía hundió las cosechas en 2022 y 2023, y quien trabaja la tierra es cada vez más a menudo un asalariado.",
        en: "Since 2010, farming has produced more and been paid more for what it produces, but rising prices have weighed more. The drought sank harvests in 2022 and 2023, and the person working the land is more and more often a paid employee.",
      },
      body: [
        p(
          "Entre 2010 y 2025, el valor de la producción agraria española creció un 77,7 %. Se puede separar en dos partes: el volumen producido subió un 30,0 % y los precios que reciben las explotaciones, un 36,8 %. Hasta 2021 el crecimiento venía sobre todo de producir más. Después llegó la sequía: entre 2021 y 2023 el volumen cayó un 15,3 %, mientras los precios subían un 37,3 %. También se encareció lo que compran las explotaciones (energía, fertilizantes, piensos): en 2022, sus precios estaban un 55,4 % por encima de los de 2010. Con las lluvias, el volumen de 2025 volvió a estar un 18,3 % por encima del de 2023. En la media de la UE el volumen creció mucho menos desde 2010 (10,5 %) y los precios, más (44,6 %).",
          "Between 2010 and 2025, the value of Spanish agricultural output grew by 77.7%. It can be split into two parts: the volume produced rose by 30.0% and the prices farms receive by 36.8%. Until 2021 growth came mainly from producing more. Then came the drought: between 2021 and 2023 volume fell by 15.3%, while prices rose by 37.3%. What farms buy (energy, fertilisers, feed) also became dearer: in 2022, its prices were 55.4% above 2010 levels. With the rains, volume in 2025 was again 18.3% above 2023. In the EU average, volume grew much less since 2010 (10.5%) and prices more (44.6%).",
        ),
        p(
          "La primera estimación de Eurostat para 2026 apunta a que el valor de la producción caerá un 3,6 %, sobre todo por precios más bajos. Es una estimación y puede cambiar. ¿Por qué suben los alimentos en la tienda, por lo que cobra el agricultor o por los márgenes de la cadena? Un estudio de José M. Gil y Ester Freixa en Papeles de Economía Española (Funcas) concluye que no hay una respuesta general: a veces suben los precios en origen y los márgenes se moderan, y otras veces ocurre lo contrario, según el producto y el año.",
          "Eurostat's first estimate for 2026 suggests that the value of output will fall by 3.6%, mainly because of lower prices. It is an estimate and may change. Why does food get dearer in the shops: because of what farmers are paid or because of margins along the chain? A study by José M. Gil and Ester Freixa in Papeles de Economía Española (published by Funcas, a savings banks' think tank) concludes that there is no general answer: sometimes farm-gate prices rise and margins moderate, and at other times the opposite happens, depending on the product and the year.",
        ),
        { fig: "agt1-valor-precio-volumen", code: "T1" },
        p(
          "El trabajo en el campo ha caído un 12,7 % desde 2010, de 964.000 a 841.000 unidades de trabajo anual (el equivalente a una persona a jornada completa durante un año), y ha cambiado de manos. El de los titulares de las explotaciones y sus familias ha bajado un 29,6 %; el asalariado ha subido un 10,8 % y desde 2018 es mayor que el familiar. En la media de la UE el trabajo agrario ha caído más (27,8 %) y sigue siendo sobre todo familiar: los asalariados hacen el 32,3 %.",
          "Farm work has fallen by 12.7% since 2010, from 964,000 to 841,000 annual work units (the equivalent of one person working full-time for a year), and it has changed hands. Work by farm holders and their families has fallen by 29.6%; paid work has risen by 10.8% and since 2018 it has exceeded family work. In the EU average farm work has fallen more (27.8%) and is still mostly done by families: paid employees do 32.3%.",
        ),
        { fig: "agt2-trabajo", code: "T2" },

        { h: { es: "La ficha: la Ley de la cadena alimentaria", en: "Policy file: the food supply chain law" }, id: "ficha-cadena" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Obliga a que el precio que cobra el agricultor o el ganadero en su contrato sea superior a su coste efectivo de producción, que incluye semillas, fertilizantes, energía, piensos, maquinaria y también la mano de obra propia y de su familia. Además, cada eslabón de la cadena debe pagar al anterior al menos el coste de producción en que haya incurrido: es la prohibición de la «destrucción de valor».",
              en: "It requires the price farmers are paid under their contract to be higher than their actual cost of production, which includes seeds, fertilisers, energy, feed, machinery and also their own and their family's labour. In addition, each link in the chain must pay the previous one at least the production cost it has incurred: this is the ban on \"value destruction\".",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "La Ley 12/2013 de la cadena alimentaria se aprobó en 2013. La obligación de cubrir costes llegó con el Real Decreto-ley 5/2020, tramitado después como Ley 8/2020, y la reforzó la Ley 16/2021, en vigor desde el 16 de diciembre de 2021. Vigilan su cumplimiento la Agencia de Información y Control Alimentarios (AICA) y las comunidades autónomas.",
              en: "Law 12/2013 on the food supply chain was passed in 2013. The obligation to cover costs came with Royal Decree-law 5/2020, later passed as Law 8/2020, and was reinforced by Law 16/2021, in force since 16 December 2021. Compliance is monitored by the Food Information and Control Agency (AICA) and the regional governments.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que los agricultores y ganaderos no vendan por debajo de lo que les cuesta producir y que el poder de negociación de la industria y la distribución no se traslade a precios de ruina en origen.",
              en: "Farmers should not sell below what it costs them to produce, and the bargaining power of industry and retailers should not translate into ruinous farm-gate prices.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con los precios de la media de la UE. Entre 2021 y 2023 los precios agrarios subieron más en España que en la UE, pero coincidió con una sequía que hundió la producción española, y desde 2010 han subido menos que en la UE. Ninguna de las dos comparaciones aísla el efecto de la ley.",
              en: "With prices in the EU average. Between 2021 and 2023 agricultural prices rose more in Spain than in the EU, but this coincided with a drought that sank Spanish output, and since 2010 they have risen less than in the EU. Neither comparison isolates the effect of the law.",
            },
          },
        ] },
        p(
          "El Ministerio de Agricultura sostiene que la reforma funciona y que los precios en origen subieron de forma muy significativa entre 2022 y 2023, incluso descontando la inflación, aunque reconoce dificultades en su aplicación en algunos casos. Antes de aprobarse, la Comisión Nacional de los Mercados y la Competencia (CNMC) advirtió de que la obligación de cubrir costes podía favorecer el uso de índices comunes de costes y provocar alineamientos de precios, y de que prohibir la destrucción de valor suponía de hecho prohibir la venta a pérdida en toda la cadena. No se ha encontrado una evaluación independiente que mida el efecto de la ley en los precios y compare con un grupo de control.",
          "The Ministry of Agriculture maintains that the reform works and that farm-gate prices rose very significantly between 2022 and 2023, even after discounting inflation, although it acknowledges difficulties in applying it in some cases. Before it was passed, the National Markets and Competition Commission (CNMC, Spain's competition authority) warned that the obligation to cover costs could encourage the use of common cost indices and lead to price alignment, and that banning value destruction amounted in practice to banning below-cost sales throughout the chain. No independent evaluation has been found that measures the law's effect on prices against a control group.",
        ),
        p(
          "Lo que no dicen estos datos. El valor añadido y la producción miden lo que se genera en el campo, no la renta de cada agricultor, que depende también de las ayudas de la PAC, de los costes y del tamaño de su explotación. Los precios de estos gráficos son los que cobran las explotaciones, no los que paga el consumidor. El regadío de la encuesta es superficie preparada para regar, no agua disponible ni consumida. Las unidades de trabajo anual cuentan trabajo, no personas, y no dicen cuántos temporeros ni de qué nacionalidad. Y las cifras de un año concreto dependen mucho de la lluvia: comparar comunidades o países en un solo año puede confundir una mala cosecha con un cambio de fondo. Nada de esto permite atribuir a un gobierno las subidas o bajadas de la producción o de los precios.",
          "What this data does not say. Value added and output measure what is generated on farms, not each farmer's income, which also depends on CAP subsidies, costs and the size of the holding. The prices in these charts are those received by farms, not those paid by consumers. Irrigated land in the survey is land set up for irrigation, not water available or used. Annual work units count work, not people, and do not say how many seasonal workers there are or their nationality. And figures for any single year depend heavily on rainfall: comparing regions or countries in a single year can mistake a bad harvest for a lasting change. None of this allows rises or falls in output or prices to be attributed to a government.",
        ),
        { see: { es: "Clima: emisiones, calor y embalses", en: "Climate: emissions, heat and reservoirs" }, href: "/clima/" },
        { see: { es: "Industria y exportaciones: qué fabrica y qué vende España", en: "Industry and exports: what Spain makes and sells" }, href: "/industria/" },
      ],
    },
  },
  sources: [
    { name: { es: "Ley 12/2013, de 2 de agosto, de medidas para mejorar el funcionamiento de la cadena alimentaria (texto consolidado)", en: "Ley 12/2013, de 2 de agosto, de medidas para mejorar el funcionamiento de la cadena alimentaria (consolidated text)" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2013-8554" },
    { name: { es: "CNMC, Informe sobre el Anteproyecto de Ley por la que se modifica la Ley 12/2013 (IPN/CNMC/015/20, 2020)", en: "CNMC, Report on the draft bill amending Law 12/2013 (IPN/CNMC/015/20, 2020)" }, url: "https://www.cnmc.es/sites/default/files/3127002_3.pdf" },
    { name: { es: "José M. Gil y Ester Freixa, «Márgenes e inflación en la cadena de valor alimentaria», Papeles de Economía Española 179, Funcas (2024)", en: "José M. Gil and Ester Freixa, «Márgenes e inflación en la cadena de valor alimentaria» (Margins and inflation in the food value chain), Papeles de Economía Española 179, Funcas (2024)" }, url: "https://www.funcas.es/wp-content/uploads/2024/04/PEE-179_Gil_Freixa.pdf" },
    { name: { es: "Ministerio de Agricultura, Pesca y Alimentación, «La Ley de la cadena alimentaria funciona y hay que fortalecer su aplicación», nota de prensa (14/2/2024)", en: "Ministry of Agriculture, Fisheries and Food, «La Ley de la cadena alimentaria funciona y hay que fortalecer su aplicación» (The food chain law works and its application must be strengthened), press release (14/2/2024)" }, url: "https://www.mapa.gob.es/es/prensa/ultimas-noticias/luis-planas-la-ley-de-la-cadena-alimentaria-funciona-y-hay-que-fortalecer-su-aplicaci%C3%B3n/tcm:30-675246" },
  ],
};

export default theme;
