import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/em*.json (INE y Eurostat, descargados el 9 de octubre de 2026).
// Tabla de verificación: editorial/registro/a02.md.
// Evaluaciones citadas: AIReF, Documento técnico 8/25 (22 de septiembre de 2025), y Banco de España, Informe Anual 2023,
// capítulo 3, recuadro 3.1.
const theme: Theme = {
  id: "empleo",
  code: "EM",
  slug: { es: "empleo", en: "jobs" },
  title: { es: "Empleo: la reforma laboral, tres años después", en: "Jobs: the labour reform, three years on" },
  status: "published",
  published: "2026-10-09",
  updated: "2026-10-19",
  order: 3,
  dek: {
    es: "La reforma laboral de diciembre de 2021 cambió los contratos de trabajo. Desde entonces, los asalariados temporales del sector privado han pasado del 23,7 % al 12,4 %. Parte de ese cambio se ha ido a los fijos discontinuos, y el paro juvenil sigue entre los más altos de la UE.",
    en: "The labour reform of December 2021 changed employment contracts. Since then, temporary employees in the private sector have gone from 23.7% to 12.4%. Part of that change has gone into permanent seasonal contracts, and youth unemployment is still among the highest in the EU.",
  },
  lenses: {
    europa: {
      lede: { es: "España ha dejado de ser una excepción en temporalidad. En paro juvenil, todavía no.", en: "Spain is no longer an exception on temporary work. On youth unemployment, not yet." },
      body: [
        p("El empleo será uno de los temas de la campaña del 29N, y la reforma laboral de 2021 es el cambio en los contratos de trabajo más importante de los últimos años. Su objetivo principal era reducir la temporalidad, uno de los rasgos que más distinguían al mercado de trabajo español del europeo.", "Jobs will be one of the issues of the 29 November campaign, and the 2021 labour reform is the most important change to employment contracts in recent years. Its main aim was to reduce temporary employment, one of the features that most set the Spanish labour market apart from the rest of Europe."),
        p("En 2021, el 25,4 % de los asalariados españoles de 15 a 64 años tenía un contrato temporal, el segundo porcentaje más alto de la UE, solo por detrás de los Países Bajos. En 2025 era el 15,4 %. La media europea también bajó, pero mucho menos: del 14,0 % al 12,6 %. La distancia con la UE ha pasado de 11,4 a 2,8 puntos. España es ahora la tercera, por detrás de los Países Bajos (25,5 %) y Polonia (15,7 %), y casi igual que Francia y Portugal (15,2 %).", "In 2021, 25.4% of Spanish employees aged 15 to 64 had a temporary contract, the second highest share in the EU, behind only the Netherlands. In 2025 it was 15.4%. The European average also fell, but much less: from 14.0% to 12.6%. The gap with the EU has narrowed from 11.4 to 2.8 points. Spain is now third, behind the Netherlands (25.5%) and Poland (15.7%), and almost level with France and Portugal (15.2%)."),
        { fig: "eme1-europa-temporalidad", code: "E1" },
        p("El paro de los jóvenes también ha bajado, pero sigue lejos de la media. En 2021, el 35,0 % de los menores de 25 años que querían trabajar no encontraba empleo; en 2025, el 24,9 %. En la UE, el 15,2 %. España tiene la segunda tasa más alta de los 26 países con datos, tras Rumanía (26,1 %). Grecia, que en 2021 tenía una tasa parecida (35,5 %), ha bajado al 19,1 %, e Italia, del 29,7 % al 20,6 %.", "Youth unemployment has also fallen, but it is still far from the average. In 2021, 35.0% of under-25s who wanted to work could not find a job; in 2025, 24.9%. In the EU, 15.2%. Spain has the second highest rate of the 26 countries with data, after Romania (26.1%). Greece, which had a similar rate in 2021 (35.5%), has fallen to 19.1%, and Italy from 29.7% to 20.6%."),
        { fig: "eme2-europa-paro-juvenil", code: "E2" },
      ],
    },
    dentro: {
      lede: { es: "La temporalidad ha bajado en todas las comunidades, y más donde era más alta.", en: "Temporary employment has fallen in every region, and most where it was highest." },
      body: [
        p("En el sector privado, el porcentaje de asalariados con contrato temporal ha bajado en las 17 comunidades entre 2021 y el último año (del tercer trimestre de 2025 al segundo de 2026). Las mayores bajadas están, en general, donde la temporalidad era más alta: Andalucía (del 35,3 % al 18,1 %), Extremadura (15,4 puntos menos), Murcia (15,1) y Canarias (14,1). Las menores, en Navarra (6,4 puntos) y el País Vasco (6,8).", "In the private sector, the share of employees on temporary contracts has fallen in all 17 regions between 2021 and the last year (from the third quarter of 2025 to the second of 2026). The largest falls are, in general, where temporary employment was highest: Andalusia (from 35.3% to 18.1%), Extremadura (15.4 points lower), Murcia (15.1) and the Canary Islands (14.1). The smallest, in Navarre (6.4 points) and the Basque Country (6.8)."),
        p("Las diferencias se han estrechado, pero siguen ahí. Andalucía (18,1 %), Extremadura (17,2 %) y Murcia (15,2 %) tienen los porcentajes más altos; Madrid (9,3 %), Cataluña (10,2 %) y Galicia (10,3 %), los más bajos.", "The differences have narrowed, but they are still there. Andalusia (18.1%), Extremadura (17.2%) and Murcia (15.2%) have the highest shares; Madrid (9.3%), Catalonia (10.2%) and Galicia (10.3%), the lowest."),
        { fig: "emd1-temporalidad-comunidades", code: "D1" },
        p("El otro problema persistente es el paro de larga duración. En el último año, el 35,4 % de los parados llevaba un año o más buscando empleo, frente al 47,8 % de 2021, cuando todavía pesaban los despidos de la pandemia. Canarias (45,2 %) y Castilla-La Mancha (40,6 %) tienen los porcentajes más altos. Baleares, con el 19,3 %, el más bajo, y también la mayor bajada desde 2021 (24,7 puntos).", "The other persistent problem is long-term unemployment. In the last year, 35.4% of the unemployed had been looking for work for a year or more, against 47.8% in 2021, when pandemic lay-offs still weighed heavily. The Canary Islands (45.2%) and Castile-La Mancha (40.6%) have the highest shares. The Balearic Islands, at 19.3%, have the lowest, and also the largest fall since 2021 (24.7 points)."),
        { fig: "emd2-paro-larga-comunidades", code: "D2" },
      ],
    },
    tiempo: {
      lede: { es: "La temporalidad del sector privado está en su nivel más bajo desde, al menos, 2008. La del sector público ha bajado mucho menos.", en: "Temporary employment in the private sector is at its lowest level since at least 2008. In the public sector it has fallen much less." },
      body: [
        { h: { es: "La ficha: la reforma laboral de 2021", en: "Policy file: the 2021 labour reform" }, id: "ficha-reforma" },
        { steps: [
          { title: { es: "Qué es.", en: "What it is." }, text: { es: "El Real Decreto-ley 32/2021, de 28 de diciembre, pactado por el Gobierno con los sindicatos y las organizaciones empresariales. Eliminó el contrato de obra y servicio, limitó los contratos temporales a causas concretas y de duración corta, endureció el encadenamiento de contratos y amplió el uso del contrato fijo discontinuo.", en: "Royal Decree-law 32/2021 of 28 December, agreed by the government with the trade unions and employers' organisations. It abolished the project-based contract (obra y servicio), limited temporary contracts to specific, short-term causes, tightened the rules on chaining contracts and widened the use of the permanent seasonal contract (fijo discontinuo)." } },
          { title: { es: "Cuándo.", en: "When." }, text: { es: "Entró en vigor el 31 de diciembre de 2021, pero los cambios en los contratos rigen desde el 30 de marzo de 2022.", en: "It came into force on 31 December 2021, but the contract changes have applied since 30 March 2022." } },
          { title: { es: "Qué debería pasar.", en: "What should happen." }, text: { es: "Menos contratos temporales y empleos más estables. El riesgo que señalaban sus críticos era que los temporales se convirtieran en indefinidos igual de inestables, en especial fijos discontinuos.", en: "Fewer temporary contracts and more stable jobs. The risk its critics pointed to was that temporary contracts would turn into permanent ones that were just as unstable, especially permanent seasonal ones." } },
          { title: { es: "Con qué lo comparamos.", en: "What we compare it with." }, text: { es: "Con el sector público, que contrata sobre todo con sus propias normas. No es una comparación perfecta: a la vez se aprobó la Ley 20/2021 para reducir la temporalidad de los interinos.", en: "With the public sector, which mostly hires under its own rules. It is not a perfect comparison: Law 20/2021 to reduce temporary employment among interim staff was passed at the same time." } },
        ] },
        p(
          "Entre 2021 y el último año, la temporalidad ha bajado 11,3 puntos en el sector privado, hasta el 12,4 %, el nivel más bajo de la serie, que empieza en 2008. En el sector público ha bajado 4,2 puntos, hasta el 27,0 %. El gráfico lo cuenta en cuatro pasos.",
          "Between 2021 and the last year, temporary employment fell 11.3 points in the private sector, to 12.4%, the lowest level in the series, which starts in 2008. In the public sector it fell 4.2 points, to 27.0%. The chart tells it in four steps.",
        ),
        // Historia guiada. Cifras trimestrales de emt1: privado 2008T1 30,9 · mínimo antes de 2022 21,2 (2020T2) ·
        // 2021T4 24,1 · 2022T2 20,0 · 2023T1 14,0 · 2026T2 12,3; público 2022T1 32,7 (máximo) · 2026T2 27,3.
        {
          fig: "emt1-temporalidad-sectores",
          code: "T1",
          story: [
            {
              text: {
                es: "Entre 2008 y 2021, la temporalidad del sector privado subía y bajaba con el ciclo, pero no bajó del 21 % en ningún trimestre. A finales de 2021, uno de cada cuatro asalariados del sector privado tenía un contrato temporal.",
                en: "Between 2008 and 2021, temporary employment in the private sector rose and fell with the cycle, but it did not drop below 21% in any quarter. At the end of 2021, one in four private-sector employees had a temporary contract.",
              },
              view: {
                series: ["privado"],
                upto: 2021.75,
                marks: [
                  { series: "privado", time: 2008, label: { es: "2008: 30,9 %", en: "2008: 30.9%" } },
                  { series: "privado", time: 2021.75, label: { es: "Final de 2021: 24,1 %", en: "End of 2021: 24.1%" } },
                ],
              },
            },
            {
              text: {
                es: "Los nuevos contratos de la reforma laboral rigen desde el 30 de marzo de 2022. En menos de un año, la temporalidad del sector privado bajó 10 puntos: del 24,1 % a finales de 2021 al 14,0 % a comienzos de 2023.",
                en: "The new contracts of the labour reform have applied since 30 March 2022. In less than a year, private-sector temporary employment fell 10 points: from 24.1% at the end of 2021 to 14.0% at the start of 2023.",
              },
              view: {
                series: ["privado"],
                from: 2020,
                marks: [
                  { series: "privado", time: 2021.75, label: { es: "24,1 %", en: "24.1%" } },
                  { series: "privado", time: 2023, label: { es: "14,0 %", en: "14.0%" } },
                ],
              },
            },
            {
              text: {
                es: "En el sector público, que contrata sobre todo con sus propias normas, la temporalidad siguió subiendo hasta el 32,7 % a comienzos de 2022. Desde entonces ha bajado, pero mucho menos: en el segundo trimestre de 2026 estaba en el 27,3 %.",
                en: "In the public sector, which mostly hires under its own rules, temporary employment kept rising to 32.7% at the start of 2022. It has fallen since, but much less: in the second quarter of 2026 it stood at 27.3%.",
              },
              view: {
                series: ["privado", "publico"],
                from: 2020,
                marks: [
                  { series: "publico", time: 2022, label: { es: "32,7 %", en: "32.7%" } },
                  { series: "publico", time: 2026.25, label: { es: "27,3 %", en: "27.3%" } },
                ],
              },
            },
            {
              text: {
                es: "La serie completa: el sector privado está en su nivel más bajo desde, al menos, 2008, y el público, en un nivel parecido al de 2019.",
                en: "The full series: the private sector is at its lowest level since at least 2008, and the public sector at a level similar to 2019.",
              },
              view: {},
            },
          ],
        },
        p("Una parte del cambio ha ido a los fijos discontinuos, un contrato indefinido para trabajos de temporada o intermitentes en el que no se cobra entre un periodo de actividad y el siguiente. Eran el 2,5 % de los asalariados del sector privado en 2021 y el 4,1 % en el último año. Si se suman a los temporales, el porcentaje baja del 26,2 % al 16,5 %: casi 10 puntos, menos que la temporalidad sola, pero una caída grande.", "Part of the change has gone into permanent seasonal contracts (fijos discontinuos), a permanent contract for seasonal or intermittent work in which no wage is paid between one period of activity and the next. They were 2.5% of private-sector employees in 2021 and 4.1% in the last year. If they are added to temporary workers, the share falls from 26.2% to 16.5%: almost 10 points, less than temporary employment alone, but still a big drop."),
        { fig: "emt2-fijos-discontinuos", code: "T2" },
        p("Lo que dicen las evaluaciones independientes. El Banco de España (Informe Anual 2023) concluyó que la estabilidad del empleo en su conjunto había aumentado ligeramente, porque pesan mucho más los contratos indefinidos, aunque los nuevos indefinidos, y en especial los fijos discontinuos, duran algo menos que antes. De los contratos firmados en marzo de 2022, el 16,1 % seguía activo un año después, frente al 11 % de los firmados en marzo de 2017 y 2018. Advierte de que la comparación no es causal.", "What the independent evaluations say. The Bank of Spain (Annual Report 2023) concluded that job stability as a whole had increased slightly, because permanent contracts weigh much more, although new permanent contracts, and especially permanent seasonal ones, last somewhat less than before. Of the contracts signed in March 2022, 16.1% were still active a year later, against 11% of those signed in March 2017 and 2018. It warns that the comparison is not causal."),
        p("La AIReF (documento técnico de septiembre de 2025) compara los sectores y ocupaciones más expuestos a la temporalidad con los demás. Encuentra que la reforma redujo un poco la probabilidad de perder el empleo y mejoró algo la de encontrarlo, y que aumentó el paso de contratos temporales a fijos discontinuos, pero no encuentra un efecto claro en el paso a indefinidos ordinarios ni en el crecimiento del empleo total. Pide cautela: son efectos medios, en pocos años y con muchos otros cambios a la vez.", "AIReF, Spain's independent fiscal authority (technical paper, September 2025), compares the sectors and occupations most exposed to temporary employment with the rest. It finds that the reform slightly reduced the probability of losing a job and somewhat improved the probability of finding one, and that it increased the shift from temporary to permanent seasonal contracts, but it finds no clear effect on the shift to ordinary permanent contracts or on total job growth. It urges caution: these are average effects, over a few years and with many other changes at the same time."),
        p("En resumen: la temporalidad ha bajado mucho más en el sector privado que en el público y que en Europa, y las dos evaluaciones relacionan esa caída con la reforma. Lo que sigue en discusión es cuánto más estable es el empleo que la ha sustituido.", "In short: temporary employment has fallen much more in the private sector than in the public sector and than in Europe, and both evaluations link that fall to the reform. What is still under debate is how much more stable the jobs that replaced it are."),
        p("Lo que no dicen estos datos. La EPA es una encuesta de personas, no un registro de contratos: dice cuántos asalariados tienen un contrato temporal, pero no cuántos contratos se firman ni cuánto duran. Para eso hacen falta los registros de afiliación a la Seguridad Social, que son los que usan el Banco de España y la AIReF. El sector público no es un grupo de comparación perfecto, porque a la vez tuvo su propia ley contra la temporalidad. Y la tasa de paro juvenil se calcula sobre los jóvenes que buscan trabajo, no sobre todos: muchos menores de 25 años estudian y no cuentan como activos.", "What this data does not say. The EPA (Labour Force Survey) is a survey of people, not a register of contracts: it says how many employees have a temporary contract, but not how many contracts are signed or how long they last. That requires Social Security registration records, which are what the Bank of Spain and AIReF use. The public sector is not a perfect comparison group, because it had its own law against temporary employment at the same time. And the youth unemployment rate is calculated over young people looking for work, not all of them: many under-25s are studying and do not count as active."),
        { see: { es: "Nota: salarios reales y salario mínimo desde 2008", en: "Note: real wages and the minimum wage since 2008" }, href: "/notas/salarios-reales-salario-minimo/" },
        { see: { es: "La legislatura en datos: paro, crecimiento y tasa de empleo desde 2023", en: "The parliament in data: unemployment, growth and the employment rate since 2023" }, href: "/la-legislatura-en-datos/" },
      ],
    },
  },
  sources: [
    { name: { es: "BOE: Real Decreto-ley 32/2021, de medidas urgentes para la reforma laboral", en: "BOE (official gazette): Royal Decree-law 32/2021 on urgent measures for labour reform" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-21788" },
    { name: { es: "BOE: Ley 20/2021, de medidas urgentes para la reducción de la temporalidad en el empleo público", en: "BOE: Law 20/2021 on urgent measures to reduce temporary employment in the public sector" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-21651" },
    { name: { es: "AIReF: Documento técnico sobre el análisis del mercado laboral y el impacto de las medidas de reforma implementadas (DT 8/25)", en: "AIReF: Technical paper on the labour market and the impact of the reform measures (DT 8/25)" }, url: "https://www.airef.es/wp-content/uploads/2025/09/Documentos-tecnicos-macro-opinion-sostenibilidad/250922_DT_Analisis_mercado_laboral.pdf" },
    { name: { es: "Banco de España: Informe Anual 2023, capítulo 3 (recuadro 3.1)", en: "Bank of Spain: Annual Report 2023, chapter 3 (box 3.1)" }, url: "https://www.bde.es/f/webbe/SES/Secciones/Publicaciones/PublicacionesAnuales/InformesAnuales/23/Fich/InfAnual_2023_Cap3.pdf" },
  ],
};

export default theme;
