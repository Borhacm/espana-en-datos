import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/ci*.json (Eurostat, descargados el 23 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a23.md.
// Otras fuentes: Ley 27/2014 del Impuesto sobre Sociedades, artículos 35 y 39 (BOE-A-2014-12328, texto consolidado),
// y la evaluación de la deducción por I+D+i de la AIReF (Spending Review, fase II, 29 de octubre de 2020).
const theme: Theme = {
  id: "ciencia",
  code: "CI",
  slug: { es: "ciencia", en: "science" },
  title: {
    es: "Ciencia e I+D: cuánto invierte España y quién lo paga",
    en: "Science and R&D: how much Spain invests and who pays for it",
  },
  status: "published",
  published: "2026-12-23",
  order: 19,
  dek: {
    es: "España tiene menos investigadores que la media de la UE y, sobre todo, menos en las empresas: cuatro de cada diez trabajan en una, frente a casi seis en Europa. Su gasto en I+D se hundió con la crisis de 2008, tardó once años en recuperarse y desde 2019 crece más deprisa que el europeo. La mitad se concentra en Madrid y Cataluña, y las empresas pagan menos de la mitad. Con la nueva legislatura y los fondos europeos de recuperación a punto de terminar, la pregunta es si ese ritmo se mantiene.",
    en: "Spain has fewer researchers than the EU average and, above all, fewer in businesses: four in ten work for one, against almost six in Europe. Its R&D spending collapsed with the 2008 crisis, took eleven years to recover and since 2019 has grown faster than Europe's. Half of it is concentrated in Madrid and Catalonia, and businesses pay for less than half. With the new parliament and the European recovery funds about to end, the question is whether that pace can be sustained.",
  },
  lenses: {
    europa: {
      lede: {
        es: "Que España gasta en I+D menos que la media de la UE, y que la diferencia está en las empresas, se analiza en el tema Productividad. Aquí se mira quién hace esa investigación: cuántos investigadores hay y dónde trabajan.",
        en: "That Spain spends less on R&D than the EU average, and that the difference lies in businesses, is analysed in the Productivity topic. Here we look at who does that research: how many researchers there are and where they work.",
      },
      body: [
        p(
          "En 2025, España tenía 8,8 investigadores en jornada completa por cada mil ocupados, frente a 11,2 en la UE. Diecisiete países tienen más, entre ellos Suecia (21,9), Finlandia (20,9), Francia y Portugal (13,2 los dos) y Alemania (12,5); Italia tiene menos (7,7). Desde 2015, España ha pasado de 6,9 a 8,8 y la UE, de 8,5 a 11,2: los dos han crecido, pero la distancia se ha ampliado de 1,6 a 2,4 investigadores por mil ocupados. Cada investigador, además, tiene menos medios: en 2024, el gasto en I+D por investigador fue de unos 145.000 euros en paridad de poder de compra en España y de unos 174.000 en la UE.",
          "In 2025, Spain had 8.8 full-time researchers per thousand people in work, against 11.2 in the EU. Seventeen countries have more, including Sweden (21.9), Finland (20.9), France and Portugal (13.2 each) and Germany (12.5); Italy has fewer (7.7). Since 2015, Spain has gone from 6.9 to 8.8 and the EU from 8.5 to 11.2: both have grown, but the gap has widened from 1.6 to 2.4 researchers per thousand employed. Each researcher also has fewer resources: in 2024, R&D spending per researcher was about 145,000 euros in purchasing power standards in Spain and about 174,000 in the EU.",
        ),
        { fig: "cie1-europa-investigadores", code: "E1" },
        p(
          "La mayor diferencia con Europa está en dónde trabajan. En España, la universidad es el primer empleador de investigadores (44,2 %, frente al 31,5 % en la UE) y las administraciones públicas, con organismos como el CSIC, emplean el 14,6 % (10,1 % en la UE). Las empresas, en cambio, emplean menos de la mitad. Es el sector que más crece: los investigadores en empresas han aumentado un 66,9 % desde 2015, hasta 75.375 en jornada completa en 2024, frente al 50,6 % del total. La investigación española también es menos masculina que la europea: las mujeres son el 41,6 % de los investigadores en España (2024) y el 34,3 % en la UE (2023).",
          "The biggest difference with Europe lies in where they work. In Spain, universities are the largest employer of researchers (44.2%, against 31.5% in the EU) and government, with bodies such as CSIC, Spain's national research council, employs 14.6% (10.1% in the EU). Businesses, on the other hand, employ less than half. It is the fastest-growing sector: researchers in businesses have increased by 66.9% since 2015, to 75,375 full-time equivalents in 2024, against 50.6% for the total. Spanish research is also less male-dominated than European research: women are 41.6% of researchers in Spain (2024) and 34.3% in the EU (2023).",
        ),
        { fig: "cie2-europa-sectores", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "La investigación está mucho más concentrada que la población. Y no es solo cuánto se gasta: en las comunidades que más invierten, la hacen sobre todo las empresas; en las que menos, las universidades y las administraciones.",
        en: "Research is far more concentrated than population. And it is not only how much is spent: in the regions that invest most, it is mainly done by businesses; in those that invest least, by universities and government.",
      },
      body: [
        p(
          "Solo cuatro comunidades gastan en I+D más por habitante que la media española (492 euros en 2024): Madrid (985), el País Vasco (946), Navarra (919) y Cataluña (685). En el otro extremo están Canarias (137), Baleares (143), Castilla-La Mancha (148) y Extremadura (178). Madrid y Cataluña reúnen el 51,8 % de todo el gasto en I+D de España con el 30,9 % de la población. Andalucía, la comunidad más poblada (17,8 % de los habitantes), hace el 9,6 % del gasto. El dato se asigna a la comunidad donde se investiga: la sede de muchos organismos públicos y de grandes empresas en Madrid explica parte de su cifra.",
          "Only four regions spend more on R&D per person than the Spanish average (492 euros in 2024): Madrid (985), the Basque Country (946), Navarre (919) and Catalonia (685). At the other end are the Canary Islands (137), the Balearic Islands (143), Castilla-La Mancha (148) and Extremadura (178). Madrid and Catalonia account for 51.8% of all R&D spending in Spain with 30.9% of the population. Andalusia, the most populous region (17.8% of inhabitants), accounts for 9.6% of spending. The figure is assigned to the region where the research is done: the headquarters of many public bodies and large companies in Madrid explain part of its figure.",
        ),
        { fig: "cid1-comunidades-habitante", code: "D1" },
        p(
          "En España, las empresas hacen el 55,7 % del gasto en I+D, pero el reparto cambia mucho de una comunidad a otra. En el País Vasco y Navarra, las empresas hacen en torno a tres cuartas partes; en nueve de las 17 comunidades, más de la mitad. En las otras ocho, la mayor parte la hacen las universidades y las administraciones, sobre todo en Extremadura, Canarias, Cantabria y Andalucía, donde las empresas hacen menos del 38 %. En Madrid, las administraciones hacen el 28,3 %, la parte más alta de la península, por los organismos públicos de investigación que tienen allí su sede. Desde 2008 ha subido la parte de las empresas en Asturias (del 43,1 % al 59,8 %) y Baleares (del 20,6 % al 40,0 %), y ha bajado en La Rioja (del 56,3 % al 38,7 %) y en el País Vasco (del 80,9 % al 75,5 %).",
          "In Spain, businesses carry out 55.7% of R&D spending, but the split varies a lot from one region to another. In the Basque Country and Navarre, businesses do around three quarters; in nine of the 17 regions, more than half. In the other eight, most is done by universities and government, above all in Extremadura, the Canary Islands, Cantabria and Andalusia, where businesses do less than 38%. In Madrid, government does 28.3%, the highest share on the mainland, because of the public research bodies headquartered there. Since 2008 the business share has risen in Asturias (from 43.1% to 59.8%) and the Balearic Islands (from 20.6% to 40.0%), and fallen in La Rioja (from 56.3% to 38.7%) and the Basque Country (from 80.9% to 75.5%).",
        ),
        { fig: "cid2-comunidades-empresas", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "La crisis de 2008 se notó en la ciencia más que en casi nada: el gasto real tardó once años en volver a su nivel. Desde 2019 crece deprisa, y lo pagan cada vez más las empresas y el extranjero.",
        en: "The 2008 crisis hit science harder than almost anything: real spending took eleven years to return to its level. Since 2019 it has grown fast, and businesses and foreign sources pay for an increasing share.",
      },
      body: [
        p(
          "Descontada la inflación, el gasto en I+D casi se duplicó en España entre 2000 y 2008. Después cayó un 13,1 % hasta 2014, mientras en la UE solo estuvo por debajo del nivel de 2008 en 2009, y por muy poco. El recorte llegó a todos los sectores: en su peor año, el gasto de las empresas estaba un 16,3 % por debajo del de 2008; el de las administraciones, un 10,2 %, y el de las universidades, un 8,7 %. España no volvió al nivel de 2008 hasta 2019. Desde entonces, el gasto real ha crecido un 32,7 % en España y un 10,1 % en la UE. Estos datos no permiten separar cuánto de ese crecimiento se debe a los fondos europeos de recuperación. En 2025, el gasto real estaba un 33,5 % por encima del de 2008 en España y un 46,9 % en la UE.",
          "Adjusted for inflation, R&D spending almost doubled in Spain between 2000 and 2008. It then fell by 13.1% until 2014, while in the EU it was only below its 2008 level in 2009, and only slightly. The cut reached every sector: in their worst year, business spending was 16.3% below its 2008 level; government spending, 10.2%, and university spending, 8.7%. Spain did not return to the 2008 level until 2019. Since then, real spending has grown by 32.7% in Spain and 10.1% in the EU. This data cannot separate how much of that growth is due to the European recovery funds. In 2025, real spending was 33.5% above its 2008 level in Spain and 46.9% in the EU.",
        ),
        { fig: "cit1-gasto-real", code: "T1" },
        p(
          "Que una empresa haga la investigación no quiere decir que la pague. En 2024, las empresas financiaron el 47,7 % de la I+D hecha en España; las administraciones, el 38,6 %; el extranjero, el 8,8 %, y las universidades y las instituciones sin fines de lucro, el resto. En la UE, las empresas pagaron el 56,7 % en 2023, las administraciones el 30,1 % y el extranjero el 10,9 %. En 2009, en plena crisis, las administraciones llegaron a pagar el 47,1 % en España, más que las empresas. La financiación desde el extranjero ha pasado del 5,7 % en 2008 al 8,8 %, y más de la mitad de ella (el 5,0 % del total) llega de programas de la Comisión Europea.",
          "A business carrying out research does not mean it pays for it. In 2024, businesses funded 47.7% of the R&D done in Spain; government, 38.6%; foreign sources, 8.8%, and universities and non-profit institutions, the rest. In the EU, businesses paid for 56.7% in 2023, government for 30.1% and foreign sources for 10.9%. In 2009, in the middle of the crisis, government came to pay for 47.1% in Spain, more than businesses. Funding from abroad has risen from 5.7% in 2008 to 8.8%, and more than half of it (5.0% of the total) comes from European Commission programmes.",
        ),
        { fig: "cit2-financiacion", code: "T2" },

        { h: { es: "La ficha: la deducción por I+D+i en el Impuesto sobre Sociedades", en: "Policy file: the R&D and innovation tax credit in Corporate Income Tax" }, id: "ficha-deduccion" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Las empresas pueden restar de su Impuesto sobre Sociedades el 25 % de lo que gastan en investigación y desarrollo, el 42 % de lo que superen la media de los dos años anteriores, un 17 % adicional de los sueldos de investigadores dedicados en exclusiva y, en general, el 12 % de lo que gastan en innovación tecnológica. Estas deducciones no pueden superar el 25 % de la cuota del impuesto (el 50 % si las deducciones del año por I+D+i, junto con las de producciones audiovisuales, superan el 10 % de la cuota); lo que no se aplica se puede usar en los 18 años siguientes. Desde 2014, las empresas que lo prefieran pueden saltarse ese límite, o cobrarla si no tienen impuesto que pagar, a cambio de un descuento del 20 % y con un máximo de 3 millones al año.",
              en: "Companies can deduct from their Corporate Income Tax 25% of what they spend on research and development, 42% of the amount above the average of the two previous years, an additional 17% of the salaries of researchers working exclusively on it and, in general, 12% of what they spend on technological innovation. These credits cannot exceed 25% of the tax due (50% if the year's R&D and innovation credits, together with those for audiovisual productions, exceed 10% of the tax due); what is not used can be carried forward for 18 years. Since 2014, companies that choose to can bypass that ceiling, or have the credit paid out if they have no tax to pay, in exchange for a 20% discount and up to 3 million a year.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "Está en el artículo 35 de la Ley 27/2014, del Impuesto sobre Sociedades, que heredó una deducción que existía desde antes. Lo aplica la Agencia Tributaria; el Ministerio de Ciencia puede emitir informes que certifican que un proyecto es I+D.",
              en: "It is set out in article 35 of Law 27/2014 on Corporate Income Tax, which inherited a credit that already existed. The Tax Agency applies it; the Science Ministry can issue reports certifying that a project counts as R&D.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que las empresas inviertan en I+D más de lo que invertirían sin la deducción.",
              en: "Companies should invest more in R&D than they would without the credit.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con la evaluación que publicó la AIReF en 2020 y con la parte de la I+D que pagan las empresas (gráfico T2).",
              en: "With the evaluation published by AIReF, Spain's independent fiscal authority, in 2020 and with the share of R&D paid for by businesses (chart T2).",
            },
          },
        ] },
        p(
          "La AIReF concluyó que la deducción sí fomenta la inversión: la inversión privada en I+D+i aumenta 1,5 euros por cada euro que la administración central dedica al incentivo. Pero encontró mucha distancia entre lo que la deducción promete y lo que las empresas aplican: las deducciones generadas suponían un coste fiscal de unos 1.100 millones de euros, pero el aplicado en cada ejercicio era de unos 300 millones, por los límites y porque algunas empresas no tienen impuesto suficiente del que deducirlas. La vía sin límites de 2014 tampoco funcionaba como se esperaba, por sus requisitos. La AIReF propuso quitar algunos de ellos, acreditar la I+D de forma rápida y casi automática para las empresas que invierten poco en ella y publicar la lista de empresas beneficiarias. Esa evaluación usa datos anteriores a 2020: no mide lo que ha pasado después, y la subida de la parte que pagan las empresas desde 2010 no se puede atribuir a la deducción.",
          "AIReF concluded that the credit does encourage investment: private investment in R&D and innovation rises by 1.5 euros for every euro the central government devotes to the incentive. But it found a large gap between what the credit promises and what companies actually use: the credits generated amounted to a tax cost of about 1.1 billion euros, but the cost applied in each year was about 300 million, because of the ceilings and because some companies do not have enough tax to deduct them from. The 2014 route without ceilings did not work as expected either, because of its requirements. AIReF proposed removing some of them, certifying R&D quickly and almost automatically for companies that invest little in it and publishing the list of companies that benefit. That evaluation uses data from before 2020: it does not measure what has happened since, and the rise in the share paid by businesses since 2010 cannot be attributed to the credit.",
        ),
        p(
          "Lo que no dicen estos datos. Contar investigadores y euros no mide la calidad ni el resultado de la investigación: no dice cuántas patentes, artículos o productos nuevos salen de ella. Las cifras por comunidad asignan el gasto al lugar donde se investiga, no al que lo paga, y las sedes de empresas y organismos en Madrid pesan en su dato. Comparar el gasto real entre países con estándares de poder de compra es una aproximación. La I+D no incluye toda la innovación: una empresa puede mejorar sus productos sin un departamento de investigación. Y nada de esto permite atribuir los cambios a un gobierno: el gasto depende también del ciclo económico, de los fondos europeos, de las decisiones de las grandes empresas y de las comunidades autónomas, que financian buena parte de la investigación pública.",
          "What this data does not say. Counting researchers and euros does not measure the quality or the results of research: it does not say how many patents, papers or new products come out of it. The regional figures assign spending to the place where the research is done, not to the one that pays for it, and the headquarters of companies and public bodies in Madrid weigh on its figure. Comparing real spending across countries in purchasing power standards is an approximation. R&D does not include all innovation: a company can improve its products without a research department. And none of this allows the changes to be attributed to a government: spending also depends on the economic cycle, European funds, the decisions of large companies and the autonomous communities, which fund a large part of public research.",
        ),
        { see: { es: "Productividad y empresa: por qué España crece pero no converge", en: "Productivity and business: why Spain grows but does not catch up" }, href: "/productividad/" },
      ],
    },
  },
  sources: [
    { name: "Ley 27/2014, de 27 de noviembre, del Impuesto sobre Sociedades (artículos 35 y 39)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328" },
    { name: { es: "AIReF, Spending Review fase II: evaluación de la deducción por I+D+i en el Impuesto sobre Sociedades (2020)", en: "AIReF, Spending Review phase II: evaluation of the R&D and innovation tax credit in Corporate Income Tax (2020)" }, url: "https://www.airef.es/es/noticias/la-airef-propone-cambios-en-la-deduccion-por-i-d-i-para-mejorar-su-eficacia-y-transparencia/" },
  ],
};

export default theme;
