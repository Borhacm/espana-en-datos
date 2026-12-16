import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/ds*.json (Eurostat e INE, descargados el 11 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a20.md.
// Otras fuentes: Ley 19/2021 del ingreso mínimo vital (BOE), quinta Opinión de la AIReF sobre el IMV (23 de julio de 2026,
// nota de prensa) y ficha de la AIReF «Ingreso Mínimo Vital 2025» (cuantía máxima de un adulto solo).
const theme: Theme = {
  id: "desigualdad",
  code: "DS",
  slug: { es: "desigualdad", en: "inequality" },
  title: {
    es: "Desigualdad y pobreza: España frente a Europa y entre comunidades",
    en: "Inequality and poverty: Spain compared with Europe and between regions",
  },
  status: "published",
  published: "2026-12-11",
  order: 16,
  dek: {
    es: "La desigualdad de la renta en España está en su nivel más bajo desde que empieza su serie en Eurostat, en 2005, pero una de cada cuatro personas sigue en riesgo de pobreza o exclusión, más que en casi toda la UE. La diferencia con Europa no está tanto en lo que ganan los hogares como en lo poco que corrigen las prestaciones distintas de las pensiones, y se nota sobre todo en los niños. Los mayores han dejado de estar entre los más expuestos a la pobreza; los menores siguen siéndolo. Para la nueva legislatura queda una prestación que debía cerrar ese hueco, el ingreso mínimo vital, que más de la mitad de los hogares con derecho no pide.",
    en: "Income inequality in Spain is at its lowest level since its Eurostat series began in 2005, but one in four people is still at risk of poverty or social exclusion, more than in almost all of the EU. The gap with Europe lies less in what households earn than in how little benefits other than pensions correct it, and it shows above all among children. Older people are no longer among those most exposed to poverty; children still are. The new parliament inherits a benefit meant to close that gap, the minimum living income, which more than half of the households entitled to it do not claim.",
  },
  lenses: {
    europa: {
      lede: {
        es: "España tiene una de las tasas de riesgo de pobreza o exclusión más altas de la UE. Antes de las prestaciones, sus hogares no son mucho más pobres que la media europea; después, sí, porque las prestaciones españolas distintas de las pensiones reducen la pobreza menos que las de casi todos los países.",
        en: "Spain has one of the highest rates of risk of poverty or social exclusion in the EU. Before benefits, its households are not much poorer than the European average; after them, they are, because Spanish benefits other than pensions reduce poverty less than those of almost every other country.",
      },
      body: [
        p(
          "En 2025, el 25,7 % de la población de España estaba en riesgo de pobreza o exclusión social, frente al 20,9 % en el conjunto de la UE. Solo Bulgaria (29,0 %), Grecia (27,5 %), Rumanía (27,4 %) y Lituania (26,3 %) tenían una tasa más alta. Italia, con el 22,6 %, Alemania, con el 21,2 %, Francia, con el 20,8 %, y Portugal, con el 18,6 %, quedan por debajo. La tasa española ha bajado desde el 28,7 % de 2015 y la de 2025 es la más baja de esa serie, pero la distancia con la UE sigue siendo de casi cinco puntos.",
          "In 2025, 25.7% of Spain's population was at risk of poverty or social exclusion, against 20.9% in the EU as a whole. Only Bulgaria (29.0%), Greece (27.5%), Romania (27.4%) and Lithuania (26.3%) had a higher rate. Italy, at 22.6%, Germany, at 21.2%, France, at 20.8%, and Portugal, at 18.6%, are below. The Spanish rate has fallen from 28.7% in 2015 and the 2025 figure is the lowest in that series, but the gap with the EU is still almost five points.",
        ),
        p(
          "El indicador suma tres situaciones: tener una renta por debajo del 60 % de la mediana del país, no poder permitirse varios gastos básicos o vivir en un hogar donde casi nadie trabaja. En España pesa sobre todo la primera: el 19,5 % de la población está por debajo de ese umbral de renta.",
          "The indicator combines three situations: having income below 60% of the national median, being unable to afford several basic expenses, or living in a household where almost nobody works. In Spain the first carries most weight: 19.5% of the population is below that income threshold.",
        ),
        { fig: "dse1-europa-arope", code: "E1" },
        p(
          "Si se quitaran todas las prestaciones, también las pensiones, el 41,9 % de la población de España quedaría por debajo del umbral de pobreza, algo menos que en la UE (42,8 %). Contando las pensiones pero no el resto de prestaciones (por desempleo, por hijos, de vivienda o de inclusión), la tasa sería del 25,4 % en España y del 24,4 % en la UE: apenas un punto de diferencia. Después de esas prestaciones, la tasa es del 19,5 % en España y del 16,3 % en la UE. La distancia se abre ahí.",
          "If all benefits were removed, pensions included, 41.9% of Spain's population would be below the poverty threshold, slightly less than in the EU (42.8%). Counting pensions but not other benefits (unemployment, child, housing or inclusion benefits), the rate would be 25.4% in Spain and 24.4% in the EU: barely one point apart. After those benefits, the rate is 19.5% in Spain and 16.3% in the EU. That is where the gap opens.",
        ),
        p(
          "Con los niños la diferencia es mayor. Sin esas prestaciones, el 35,0 % de los menores de 18 años de España estaría en riesgo de pobreza, frente al 32,7 % en la UE; con ellas, el 28,4 % y el 19,6 %. Las prestaciones reducen la pobreza infantil un 18,9 % en España y un 40,1 % en la UE. Solo Grecia, Rumanía, Letonia y Hungría reducen menos la pobreza del conjunto de la población.",
          "With children the difference is larger. Without those benefits, 35.0% of under-18s in Spain would be at risk of poverty, against 32.7% in the EU; with them, 28.4% and 19.6%. Benefits reduce child poverty by 18.9% in Spain and by 40.1% in the EU. Only Greece, Romania, Latvia and Hungary reduce poverty in the population as a whole by less.",
        ),
        { fig: "dse2-europa-transferencias", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "Con el mismo umbral de renta para toda España, la pobreza se concentra en el sur y el este. Pero la renta no lo cuenta todo: en Madrid y Cataluña, con pocos pobres según ese umbral, hay tantas personas que no pueden pagar lo básico como en el conjunto del país.",
        en: "With the same income threshold for the whole of Spain, poverty is concentrated in the south and east. But income does not tell the whole story: in Madrid and Catalonia, which have few poor people by that threshold, as many people cannot afford the basics as in the country as a whole.",
      },
      body: [
        p(
          "En 2025, siete comunidades tenían una tasa de riesgo de pobreza por encima de la de España (19,5 %): Andalucía (27,7 %), Murcia (26,7 %), Extremadura (26,2 %), la Comunidad Valenciana (26,0 %), Castilla-La Mancha (25,9 %), Canarias (22,9 %) y, por poco, Castilla y León (19,8 %). En el otro extremo están el País Vasco (9,3 %), Baleares (11,6 %), Navarra (12,3 %) y Madrid (12,7 %). Ceuta y Melilla superan el 35 %, aunque con muestras muy pequeñas. Andalucía tenía en 2008 casi la misma tasa que ahora (27,3 %); Extremadura ha bajado desde el 35,3 %.",
          "In 2025, seven regions had an at-risk-of-poverty rate above Spain's (19.5%): Andalusia (27.7%), Murcia (26.7%), Extremadura (26.2%), the Valencian Community (26.0%), Castile-La Mancha (25.9%), the Canary Islands (22.9%) and, narrowly, Castile and León (19.8%). At the other end are the Basque Country (9.3%), the Balearic Islands (11.6%), Navarre (12.3%) and Madrid (12.7%). Ceuta and Melilla exceed 35%, although with very small samples. Andalusia had almost the same rate in 2008 as now (27.3%); Extremadura has fallen from 35.3%.",
        ),
        p(
          "Este umbral es el mismo en toda España, unos ingresos por debajo del 60 % de la mediana nacional, y no tiene en cuenta que vivir en Madrid o en Baleares cuesta más que en Extremadura. Por eso conviene mirar también la carencia material y social severa, que no depende de la renta sino de lo que cada hogar no puede pagar donde vive.",
          "This threshold is the same throughout Spain, income below 60% of the national median, and does not take into account that living in Madrid or the Balearic Islands costs more than in Extremadura. That is why it is worth also looking at severe material and social deprivation, which does not depend on income but on what each household cannot afford where it lives.",
        ),
        { fig: "dsd1-comunidades-pobreza", code: "D1" },
        p(
          "En la media de 2023 a 2025, Madrid tiene la tercera tasa de pobreza más baja (13,3 %) y Cataluña, la quinta (13,7 %), pero el 8,6 % y el 8,8 % de sus habitantes sufren carencia material severa, como en el conjunto de España (8,5 %). Extremadura tiene el doble de pobreza de ingresos que Madrid (27,1 %) y menos carencia (6,4 %). Andalucía y Canarias están entre las de más pobreza por los dos indicadores, con un 11,4 % y un 10,4 % de carencia severa, y son también, con Asturias y sin contar Ceuta y Melilla, donde más menores de 65 años viven en hogares en los que casi nadie trabaja: alrededor del 12 %, frente al 4,5 % de Madrid.",
          "On average from 2023 to 2025, Madrid has the third lowest poverty rate (13.3%) and Catalonia the fifth (13.7%), but 8.6% and 8.8% of their inhabitants suffer severe material deprivation, as in Spain as a whole (8.5%). Extremadura has twice Madrid's income poverty (27.1%) and less deprivation (6.4%). Andalusia and the Canary Islands are among the regions with the most poverty on both indicators, with 11.4% and 10.4% in severe deprivation, and they are also, along with Asturias and leaving aside Ceuta and Melilla, where the most under-65s live in households where almost nobody works: around 12%, against 4.5% in Madrid.",
        ),
        { fig: "dsd2-comunidades-carencia", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "La desigualdad de la renta subió con la crisis de 2008 y ha bajado desde 2014 hasta su nivel más bajo. Por edades, la pobreza ha cambiado de cara: en 2008 los mayores de 65 años estaban casi tan expuestos como los niños; hoy lo están mucho menos, y los menores siguen siendo el grupo más pobre.",
        en: "Income inequality rose with the 2008 crisis and has fallen since 2014 to its lowest level. By age, poverty has changed face: in 2008 the over-65s were almost as exposed as children; today they are much less so, and under-18s remain the poorest group.",
      },
      body: [
        p(
          "En 2008, el 25,5 % de los mayores de 65 años y el 27,3 % de los menores de 18 estaban en riesgo de pobreza. En 2014 la tasa de los mayores había caído al 11,4 % y en 2025 es del 16,4 %; la de los menores es del 28,4 %, la más alta de los tres grupos de edad en todos los años desde 2008. La de las personas de 18 a 64 años subió del 16,5 % al 22,9 % entre 2008 y 2014 y ha bajado al 18,2 %.",
          "In 2008, 25.5% of over-65s and 27.3% of under-18s were at risk of poverty. By 2014 the rate for older people had fallen to 11.4% and in 2025 it is 16.4%; for under-18s it is 28.4%, the highest of the three age groups in every year since 2008. For people aged 18 to 64 it rose from 16.5% to 22.9% between 2008 and 2014 and has fallen to 18.2%.",
        ),
        p(
          "Parte de ese cambio es un efecto del umbral relativo: en la crisis bajó la renta mediana, y con ella el umbral, mientras las pensiones se mantenían. Con el umbral fijado en 2008, que también publica el INE, la pobreza del conjunto de la población llegó al 30,9 % en 2014 y es del 17,5 % en 2025. Medida así, en 2025 está por debajo de 2008 en los tres grupos: el 14,2 % de los mayores, el 16,4 % de los adultos y el 26,0 % de los menores.",
          "Part of that change is an effect of the relative threshold: during the crisis median income fell, and the threshold with it, while pensions held steady. With the threshold fixed in 2008, which INE also publishes, poverty in the population as a whole reached 30.9% in 2014 and is 17.5% in 2025. Measured that way, in 2025 it is below 2008 in all three groups: 14.2% of older people, 16.4% of adults and 26.0% of under-18s.",
        ),
        { fig: "dst1-edades", code: "T1" },
        p(
          "El índice de Gini, que va de 0 (todos con la misma renta) a 100 (una persona con toda), subió en España de 32,4 en 2008 a 34,7 en 2014 y ha bajado hasta 30,8 en 2025. Sigue por encima de la media de la UE (29,2) y es el noveno más alto de los 27. Otra medida dice lo mismo: el 20 % de la población con más renta ingresaba 6,9 veces lo que el 20 % con menos en 2015, el máximo de la serie, y 5,2 veces en 2025; en la UE, 4,6 veces.",
          "The Gini index, which runs from 0 (everyone with the same income) to 100 (one person with all of it), rose in Spain from 32.4 in 2008 to 34.7 in 2014 and has fallen to 30.8 in 2025. It is still above the EU average (29.2) and the ninth highest of the 27. Another measure says the same: the 20% of the population with the highest income received 6.9 times as much as the 20% with the lowest in 2015, the series peak, and 5.2 times in 2025; in the EU, 4.6 times.",
        ),
        { fig: "dst2-gini", code: "T2" },

        { h: { es: "La ficha: el ingreso mínimo vital", en: "Policy file: the minimum living income" }, id: "ficha-ingreso-minimo-vital" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Una prestación de la Seguridad Social para hogares sin recursos suficientes: completa sus ingresos hasta una renta garantizada que depende de cuántos adultos y menores viven en él. En 2025, para un adulto solo, el máximo era de 7.906 euros al año, con un 30 % más por cada persona adicional. Incluye un complemento por hijo, el complemento de ayuda para la infancia, que pueden pedir también hogares que no cobran el ingreso mínimo.",
              en: "A Social Security benefit for households without sufficient resources: it tops up their income to a guaranteed level that depends on how many adults and children live in them. In 2025, for a single adult, the maximum was 7,906 euros a year, with 30% more for each additional person. It includes a per-child supplement, the child support supplement, which households that do not receive the minimum income can also claim.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "Lo creó el Gobierno por decreto ley en mayo de 2020 y las Cortes lo convirtieron en la Ley 19/2021. Lo gestiona la Seguridad Social y convive con las rentas mínimas de las comunidades autónomas.",
              en: "The Government created it by decree-law in May 2020 and Parliament turned it into Law 19/2021. It is managed by Social Security and coexists with the regional governments' minimum income schemes.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que llegue a la mayoría de los hogares con derecho a él y que baje la pobreza, sobre todo la más severa y la de los hogares con niños, sin desanimar a trabajar.",
              en: "It should reach most of the households entitled to it and reduce poverty, above all the most severe poverty and that of households with children, without discouraging work.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con las evaluaciones anuales de la AIReF, la autoridad fiscal independiente, que le ha dedicado cinco Opiniones, la última en julio de 2026, y con lo que reducen la pobreza las prestaciones de otros países de la UE.",
              en: "With the annual evaluations by AIReF, Spain's independent fiscal authority, which has devoted five Opinions to it, the latest in July 2026, and with how much benefits reduce poverty in other EU countries.",
            },
          },
        ] },
        p(
          "La quinta Opinión de la AIReF, de julio de 2026, concluye que el ingreso mínimo vital ha reforzado la protección frente a la pobreza, pero con límites. En 2025 el número de beneficiarios creció un 16 % y la cobertura llegó al 44,2 %, pero el 52 % de los hogares con derecho seguía sin pedirlo, y el 71 % de los que podrían cobrar el complemento por hijo tampoco lo hacía. El 46 % de los hogares que lo reciben sigue cobrándolo cinco años después, y la cuarta Opinión detectó un efecto desincentivador sobre la participación laboral y pidió replantear el incentivo al empleo. En la comparación europea, España combina una renta garantizada relativamente alta con una cobertura y una reducción de la pobreza inferiores a la media.",
          "AIReF's fifth Opinion, from July 2026, concludes that the minimum living income has strengthened protection against poverty, but with limits. In 2025 the number of beneficiaries grew by 16% and coverage reached 44.2%, but 52% of entitled households still did not claim it, and 71% of those who could receive the child supplement did not either. 46% of the households receiving it are still doing so five years later, and the fourth Opinion found a disincentive effect on labour market participation and called for the work incentive to be redesigned. In the European comparison, Spain combines a relatively high guaranteed income with coverage and poverty reduction below the average.",
        ),
        p(
          "Estos datos no permiten saber cuánto de la bajada de la desigualdad desde 2014 se debe al ingreso mínimo vital, a la recuperación del empleo, a las subidas del salario mínimo o a las pensiones: todo ocurrió a la vez y la encuesta no separa los efectos.",
          "This data does not show how much of the fall in inequality since 2014 is due to the minimum living income, the recovery in employment, rises in the minimum wage or pensions: it all happened at the same time and the survey does not separate the effects.",
        ),
        p(
          "Lo que no dicen estos datos. Son encuestas: miden la renta del año anterior a la entrevista, tienen error de muestreo, que en las comunidades pequeñas es grande, y no recogen a quienes no viven en una vivienda, como las personas sin hogar. La pobreza que miden es relativa: cuántos se quedan lejos de la renta típica de su país, no si pueden vivir dignamente. No incluyen la riqueza, que se reparte mucho más desigual que la renta, ni el valor de la sanidad o la educación públicas. El umbral de pobreza es el mismo en toda España, aunque los precios no lo son. Y nada de esto permite atribuir a un gobierno la situación de una comunidad: influyen su estructura económica, su demografía, el precio de la vivienda y las rentas mínimas autonómicas, que cada comunidad diseña a su manera.",
          "What this data does not say. These are surveys: they measure income in the year before the interview, they have sampling error, which is large in small regions, and they do not cover people who do not live in a dwelling, such as the homeless. The poverty they measure is relative: how many people fall far behind their country's typical income, not whether they can live decently. They do not include wealth, which is distributed much more unequally than income, nor the value of public health care or education. The poverty threshold is the same across Spain, although prices are not. And none of this allows the situation of a region to be attributed to a government: its economic structure, demography, housing prices and regional minimum income schemes, which each region designs in its own way, all play a part.",
        ),
        { see: { es: "Jóvenes: emancipación, paro y vivienda", en: "Young people: leaving home, unemployment and housing" }, href: "/jovenes/" },
        { see: { es: "Salarios reales y salario mínimo", en: "Real wages and the minimum wage" }, href: "/notas/salarios-reales-salario-minimo/" },
      ],
    },
  },
  sources: [
    { name: "Ley 19/2021, de 20 de diciembre, por la que se establece el ingreso mínimo vital", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-21007" },
    { name: { es: "AIReF, quinta Opinión sobre el Ingreso Mínimo Vital (nota de prensa, 23 de julio de 2026)", en: "AIReF, fifth Opinion on the Minimum Living Income (press release, 23 July 2026)" }, url: "https://www.airef.es/wp-content/uploads/2026/07/IMV/260723-NDP-quinta-opinion-IMV.pdf" },
    { name: { es: "AIReF, Ingreso Mínimo Vital 2025 (cuantías de renta garantizada)", en: "AIReF, Minimum Living Income 2025 (guaranteed income amounts)" }, url: "https://www.airef.es/es/instrumentos/ingreso-minimo-vital-2025-2/" },
    { name: { es: "AIReF, «Cinco años evaluando el Ingreso Mínimo Vital: ¿qué hemos aprendido?» (24 de julio de 2026)", en: "AIReF, «Five years evaluating the Minimum Living Income: what have we learned?» (24 July 2026)" }, url: "https://www.airef.es/es/divulgacion/cinco-anos-evaluando-el-ingreso-minimo-vital-que-hemos-aprendido/" },
  ],
};

export default theme;
