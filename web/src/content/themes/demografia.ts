import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/de*.json (INE, Eurostat), el Real Decreto-ley 2/2023 (BOE), el Estudio 1/2026 de la
// AIReF y el Apunte 2025/18 de Fedea. Tabla de verificación y guion: editorial/registro/a03.md.
const theme: Theme = {
  id: "demografia",
  code: "DE",
  slug: { es: "demografia", en: "demographics" },
  title: { es: "Demografía y pensiones: un país que envejece", en: "Demographics and pensions: an ageing country" },
  status: "published",
  published: "2026-10-14",
  updated: "2026-10-19",
  order: 4,
  dek: {
    es: "España gasta en pensiones el 13,2 % del PIB y su pensión mediana equivale al 81 % del salario mediano de quienes están a punto de jubilarse, la segunda proporción más alta de la UE. El gasto real ha subido un 53,5 % desde 2008, y por cada mayor de 64 hay menos personas trabajando que entonces. Cómo pagar las pensiones es una de las preguntas del 29N.",
    en: "Spain spends 13.2% of GDP on pensions and its median pension equals 81% of the median earnings of those about to retire, the second highest ratio in the EU. Real spending has risen 53.5% since 2008, and for every person over 64 there are fewer people in work than then. How to pay for pensions is one of the questions of the 29 November election.",
  },
  lenses: {
    europa: {
      lede: { es: "España gasta en pensiones algo más que la media europea, sus pensiones sustituyen una parte mayor del salario y se cobran durante más años.", en: "Spain spends somewhat more on pensions than the European average, its pensions replace a larger share of earnings and they are drawn for more years." },
      body: [
        p("Las pensiones son una de las preguntas que los partidos tendrán que responder antes del 29N. Para entender el debate hay tres datos de partida: cuánto se gasta, qué parte del sueldo sustituye la pensión y durante cuántos años se cobra.", "Pensions are one of the questions the parties will have to answer before 29 November. To understand the debate there are three starting figures: how much is spent, what share of earnings the pension replaces and for how many years it is drawn."),
        p("España dedicó a pensiones el 13,2 % del PIB en 2024, frente al 12,6 % de la media de la UE: el séptimo porcentaje más alto de los 27. En 2008 era el 9,2 %, por debajo de la media europea (11,8 %). La subida, de 4,0 puntos, es la segunda mayor de la UE después de la de Finlandia (4,2). La definición europea incluye las pensiones de jubilación, viudedad, orfandad e incapacidad, también las de los funcionarios.", "Spain spent 13.2% of GDP on pensions in 2024, against an EU average of 12.6%: the seventh highest share of the 27. In 2008 it was 9.2%, below the European average (11.8%). The rise, of 4.0 points, is the second largest in the EU after Finland's (4.2). The European definition includes old-age, survivors', orphans' and disability pensions, including those of civil servants."),
        { fig: "dee2-europa-pensiones", code: "E1" },
        p("Una razón de ese gasto es la cuantía. La pensión mediana de las personas de 65 a 74 años equivale al 81 % de la renta del trabajo mediana de las de 50 a 59, en bruto. En la UE, al 60 %. Solo Luxemburgo tiene una proporción más alta (88 %); Italia está justo detrás de España (80 %). Es una foto de dos grupos distintos en el mismo año, no la pensión que cobrará cada trabajador sobre su último sueldo, pero indica que en España la jubilación reduce menos los ingresos que en casi toda Europa.", "One reason for that spending is the amount. The median pension of people aged 65 to 74 equals 81% of the median earnings of people aged 50 to 59, gross. In the EU, 60%. Only Luxembourg has a higher ratio (88%); Italy is just behind Spain (80%). It is a snapshot of two different groups in the same year, not the pension each worker will receive relative to their last wage, but it shows that retirement cuts income less in Spain than in almost all of Europe."),
        { fig: "dee3-europa-sustitucion", code: "E2" },
        p("La otra razón es la duración. A los 65 años, a una persona que vive en España le quedan de media 21,9 años de vida, igual que en Francia y más que en ningún otro país de la UE, cuya media es de 20,2. En 1975 eran 15,2 años: una persona que se jubila a esa edad cobra hoy su pensión, de media, 6,7 años más que entonces.", "The other reason is duration. At 65, a person living in Spain can expect to live another 21.9 years on average, the same as in France and more than in any other EU country, where the average is 20.2. In 1975 it was 15.2 years: someone retiring at that age today draws their pension, on average, 6.7 years longer than then."),
        { fig: "dee4-europa-vida65", code: "E3" },
      ],
    },
    dentro: {
      lede: { es: "El envejecimiento es muy desigual entre comunidades, pero en todas hay hoy menos personas trabajando por cada mayor de 64 que en 2008.", en: "Ageing is very uneven across regions, but in all of them there are now fewer people in work for every person over 64 than in 2008." },
      body: [
        p("El 1 de enero de 2025 había en España 31,7 personas de 65 años o más por cada 100 de 16 a 64 años. La cifra va de 46,5 en Asturias, 44,7 en Castilla y León y 43,7 en Galicia a 24,5 en Baleares, 25,7 en Murcia y 26,1 en Canarias. En 1975, Asturias tenía 17,2, menos que Baleares (19,5): desde entonces ha sumado 29,3 puntos, la mayor subida de las 17 comunidades, y Baleares, 5,0, la menor. En esa diferencia influyen la fecundidad, la esperanza de vida y las migraciones, tanto la salida de jóvenes como la llegada de nuevos residentes.", "On 1 January 2025 there were 31.7 people aged 65 or over in Spain for every 100 aged 16 to 64. The figure ranges from 46.5 in Asturias, 44.7 in Castile and León and 43.7 in Galicia to 24.5 in the Balearic Islands, 25.7 in Murcia and 26.1 in the Canary Islands. In 1975, Asturias had 17.2, less than the Balearic Islands (19.5): since then it has added 29.3 points, the largest rise of the 17 regions, and the Balearic Islands 5.0, the smallest. Fertility, life expectancy and migration all play a part in that difference, both young people leaving and new residents arriving."),
        { fig: "ded1-dependencia-comunidades", code: "D1" },
        p("Esa tasa es demográfica: compara edades, no quién trabaja. Si se cuenta a los ocupados de todas las edades por cada persona de 65 años o más, España tenía 2,19 en el último año, frente a 2,79 en 2008. La cifra ha bajado en las 17 comunidades. Desde 2008 los ocupados han crecido un 9,8 % y los mayores de 64, un 39,6 %.", "That ratio is demographic: it compares ages, not who works. Counting people in work of all ages for every person aged 65 or over, Spain had 2.19 in the last year, against 2.79 in 2008. The figure has fallen in all 17 regions. Since 2008 the number of people in work has grown 9.8% and the number over 64, 39.6%."),
        p("Las diferencias territoriales se mantienen: en Baleares hay 2,98 ocupados por cada mayor de 64 y en Asturias, 1,50. Las pensiones las paga el sistema común de la Seguridad Social, así que estas diferencias no se traducen en pensiones distintas por comunidad, pero sí dibujan dónde pesa más el envejecimiento en los servicios que gestionan las comunidades, como la sanidad y los cuidados.", "The regional differences remain: in the Balearic Islands there are 2.98 people in work for every person over 64 and in Asturias, 1.50. Pensions are paid by the common Social Security system, so these differences do not mean different pensions by region, but they do show where ageing weighs most on the services the regions run, such as healthcare and long-term care."),
        { fig: "ded3-ocupados-mayores", code: "D2" },
      ],
    },
    tiempo: {
      lede: { es: "Nacen menos niños que nunca, el gasto en pensiones crece por más pensionistas y por pensiones más altas, y lo que pase con la dependencia dependerá sobre todo de las migraciones.", en: "Fewer children are born than ever, pension spending is growing because of more pensioners and higher pensions, and what happens to the dependency ratio will depend above all on migration." },
      body: [
        p(
          "En 1975 nacían en España 2,77 hijos por mujer; en 2024, 1,10, el dato más bajo de la serie. En la UE solo Malta tiene menos hijos por mujer, y ningún país llega a 2,1. El gráfico lo cuenta en cuatro pasos.",
          "In 1975 Spain had 2.77 children per woman; in 2024, 1.10, the lowest figure in the series. In the EU only Malta has fewer children per woman, and no country reaches 2.1. The chart tells it in four steps.",
        ),
        // Historia guiada. Cifras de det1: 1975 2,77 · 1981 2,04 · 1998 1,13 · 2008 1,44 · 2024 1,10 (mínimo).
        {
          fig: "det1-fecundidad",
          code: "T1",
          story: [
            {
              text: {
                es: "En 1981 el indicador bajó por primera vez de 2,1 hijos por mujer, el nivel con el que una población se mantiene sin migraciones. Siguió cayendo hasta 1,13 en 1998: en 23 años, más de 1,6 hijos menos por mujer.",
                en: "In 1981 the indicator fell below 2.1 children per woman for the first time, the level at which a population stays stable without migration. It kept falling to 1.13 in 1998: in 23 years, more than 1.6 fewer children per woman.",
              },
              view: {
                upto: 1998,
                marks: [
                  { series: "fecundidad", time: 1975, label: { es: "1975: 2,77", en: "1975: 2.77" } },
                  { series: "fecundidad", time: 1981, label: { es: "Baja de 2,1", en: "Below 2.1" } },
                  { series: "fecundidad", time: 1998, label: { es: "1998: 1,13", en: "1998: 1.13" } },
                ],
              },
            },
            {
              text: {
                es: "Durante diez años se recuperó, hasta 1,44 hijos por mujer en 2008. Fue el dato más alto desde 1988, lejos aún de 2,1.",
                en: "For ten years it recovered, up to 1.44 children per woman in 2008. It was the highest figure since 1988, still far from 2.1.",
              },
              view: {
                upto: 2008,
                marks: [{ series: "fecundidad", time: 2008, label: { es: "2008: 1,44", en: "2008: 1.44" } }],
              },
            },
            {
              text: {
                es: "Desde 2008 ha vuelto a bajar: en 12 de los 16 años siguientes el dato fue más bajo que el del año anterior. En 2024 llegó a 1,10, el más bajo de la serie.",
                en: "Since 2008 it has fallen again: in 12 of the following 16 years the figure was lower than the year before. In 2024 it reached 1.10, the lowest in the series.",
              },
              view: {
                from: 2008,
                marks: [{ series: "fecundidad", time: 2024, label: { es: "2024: 1,10", en: "2024: 1.10" } }],
              },
            },
            {
              text: {
                es: "La serie completa, de 1975 a 2024.",
                en: "The full series, from 1975 to 2024.",
              },
              view: {},
            },
          ],
        },
        p("¿Por qué sube el gasto? Entre 2008 y 2024, el gasto en pensiones descontada la inflación creció un 53,5 %. Hay dos motivos que se suman: el número de pensionistas aumentó un 21,4 %, hasta 10,4 millones, y el gasto real por pensionista, un 26,4 %. Aproximadamente, el 45 % de la subida se debe a que hay más pensionistas y el 55 %, a que cobran más.", "Why is spending rising? Between 2008 and 2024, pension spending adjusted for inflation grew 53.5%. Two reasons add up: the number of pensioners rose 21.4%, to 10.4 million, and real spending per pensioner 26.4%. Roughly, 45% of the rise is because there are more pensioners and 55% because they receive more."),
        p("La pensión media no sube solo porque se revaloricen las pensiones existentes. Los nuevos jubilados tuvieron, de media, sueldos más altos y carreras de cotización más largas que las personas cuyas pensiones dejan de pagarse. Por eso la pensión media puede crecer más que la inflación aunque cada pensión solo se actualice con ella.", "The average pension does not rise only because existing pensions are uprated. New retirees had, on average, higher wages and longer contribution records than the people whose pensions stop being paid. That is why the average pension can grow faster than inflation even though each pension is only uprated in line with it."),
        { fig: "det4-gasto-descomposicion", code: "T2" },
        p("¿Qué viene? Según las proyecciones del INE, la tasa de dependencia pasará de 31,7 en 2025 a 51,8 en 2050. Llegaría a 52,2 en 2054, bajaría un poco y volvería a subir hasta 53,1 en 2075.", "What comes next? According to INE's projections, the dependency ratio will go from 31.7 in 2025 to 51.8 in 2050. It would reach 52.2 in 2054, fall slightly and rise again to 53.1 in 2075."),
        p("El escenario central del INE supone que siguen llegando inmigrantes al ritmo de los últimos años. Si entraran tantas personas como salen, la tasa llegaría a 69,9 en 2050 y a 90,4 en 2075. La diferencia entre esos dos escenarios es mucho mayor que la que hay entre los de fecundidad alta y baja del propio INE: de los supuestos que prueba el INE, el saldo migratorio es el que más mueve la proyección.", "INE's central scenario assumes that immigrants keep arriving at the pace of recent years. If as many people arrived as left, the ratio would reach 69.9 in 2050 and 90.4 in 2075. The difference between those two scenarios is much larger than between INE's own high and low fertility scenarios: of the assumptions INE tests, net migration is the one that moves the projection most."),
        { fig: "det5-dependencia-proyeccion", code: "T3" },
        { see: { es: "Inmigración en datos: quién llega, dónde trabaja y cuánto pesa en la población", en: "Immigration in data: who arrives, where they work and how much they weigh in the population" }, href: "/inmigracion/" },

        { h: { es: "La ficha: la reforma de las pensiones de 2021 y 2023", en: "Policy file: the 2021 and 2023 pension reforms" }, id: "ficha-pensiones" },
        { steps: [
          { title: { es: "Qué es.", en: "What it is." }, text: { es: "Dos normas. La Ley 21/2021 vuelve a actualizar cada año las pensiones con la inflación media. El Real Decreto-ley 2/2023 sube los ingresos del sistema: una cotización finalista, el Mecanismo de Equidad Intergeneracional (MEI), que empieza en 0,6 puntos en 2023 y sube una décima al año hasta 1,2 en 2029; un aumento de la base máxima de cotización de 1,2 puntos al año por encima de la inflación entre 2024 y 2050; una cotización adicional de solidaridad sobre los salarios que superan esa base, desde 2025, y la posibilidad de calcular la pensión con los 29 últimos años descartando los 24 peores meses.", en: "Two laws. Law 21/2021 goes back to uprating pensions every year in line with average inflation. Royal Decree-law 2/2023 raises the system's revenue: an earmarked contribution, the Intergenerational Equity Mechanism (MEI), which starts at 0.6 points in 2023 and rises by a tenth a year to 1.2 in 2029; an increase in the maximum contribution base of 1.2 points a year above inflation between 2024 and 2050; an additional solidarity contribution on wages above that base, from 2025; and the option of calculating the pension over the last 29 years, discarding the 24 worst months." } },
          { title: { es: "Quién y cuándo.", en: "Who and when." }, text: { es: "La Ley 21/2021 la aprobaron las Cortes en diciembre de 2021. El Real Decreto-ley 2/2023 lo aprobó el Consejo de Ministros en marzo de 2023 y lo convalidó el Congreso.", en: "Parliament passed Law 21/2021 in December 2021. The Council of Ministers approved Royal Decree-law 2/2023 in March 2023 and Congress validated it." } },
          { title: { es: "Qué debería pasar.", en: "What should happen." }, text: { es: "Que las pensiones mantengan su poder de compra y que los nuevos ingresos cubran una parte del aumento del gasto. La norma incluye una cláusula de cierre: cada tres años, la AIReF comprueba si el gasto medio en pensiones entre 2022 y 2050, descontados los nuevos ingresos, supera el 13,3 % del PIB. Si lo supera, el Gobierno debe proponer medidas o, en su defecto, subir el MEI.", en: "Pensions should keep their purchasing power and the new revenue should cover part of the rise in spending. The law includes a safeguard clause: every three years, AIReF (Spain's independent fiscal authority) checks whether average pension spending between 2022 and 2050, net of the new revenue, exceeds 13.3% of GDP. If it does, the government must propose measures or, failing that, raise the MEI." } },
          { title: { es: "Con qué lo comparamos.", en: "What we compare it with." }, text: { es: "Con las proyecciones de gasto de la AIReF y de la Comisión Europea, y con el resto de las cuentas públicas.", en: "With the spending projections of AIReF and the European Commission, and with the rest of the public finances." } },
        ] },
        p("Lo que dicen las evaluaciones independientes. La AIReF (Estudio 1/2026, de mayo de 2026) concluye que la regla se cumple: el gasto neto de las nuevas medidas de ingresos será del 13,0 % del PIB de media entre 2022 y 2050, por debajo del 13,3 %. Esas medidas aportarían un 1,6 % del PIB al año de media, un 0,4 % el MEI. Pero la misma AIReF advierte de que la regla no es un buen indicador de sostenibilidad: prevé que el gasto bruto en pensiones pase del 13 % al 16,4 % del PIB entre 2025 y 2050, que las transferencias del Estado y de otros fondos de la Seguridad Social para pagarlas tengan que subir 2,3 puntos del PIB, hasta el 3,0 %, y que, si no cambian las políticas, la deuda pública llegue al 123 % del PIB en 2050.", "What the independent evaluations say. AIReF (Study 1/2026, May 2026) concludes that the rule is being met: spending net of the new revenue measures will average 13.0% of GDP between 2022 and 2050, below 13.3%. Those measures would bring in 1.6% of GDP a year on average, 0.4% from the MEI. But AIReF itself warns that the rule is not a good indicator of sustainability: it expects gross pension spending to go from 13% to 16.4% of GDP between 2025 and 2050, transfers from the State and other Social Security funds to pay for it to rise by 2.3 points of GDP, to 3.0%, and, if policies do not change, public debt to reach 123% of GDP in 2050."),
        p("Ángel de la Fuente (Fedea, abril de 2025) comparte esas dudas y discute cómo se aplicó la regla en su primera evaluación: critica que cuenten como ingresos del sistema transferencias del Estado y que se corrigieran al alza las previsiones de PIB, y recuerda que una décima arriba o abajo habría cambiado el resultado. La evidencia, por tanto, no es concluyente: la regla se cumple, pero no hay acuerdo en que eso garantice que el sistema sea sostenible sin nuevas medidas.", "Ángel de la Fuente (Fedea, April 2025) shares those doubts and questions how the rule was applied in its first evaluation: he criticises counting State transfers as system revenue and the upward revision of GDP forecasts, and points out that a tenth of a point either way would have changed the result. The evidence is therefore inconclusive: the rule is met, but there is no agreement that this guarantees the system is sustainable without new measures."),
        p("Lo que no dicen estos datos. El gasto en pensiones se mide de formas distintas: el de Eurostat incluye a los funcionarios y es más amplio que el de la Seguridad Social, y el de la AIReF tampoco coincide con ninguno de los dos, así que las cifras no se pueden sumar ni restar entre sí. Los ocupados de la EPA no son lo mismo que los afiliados que cotizan, ni todos los mayores de 64 cobran una pensión. La tasa de sustitución compara a dos grupos de personas distintos y no dice si las pensiones son suficientes, ni recoge la pobreza entre los mayores. Las proyecciones muestran qué pasaría si se cumplen sus supuestos, no lo que va a pasar. Y ninguno de estos datos permite atribuir a un Gobierno concreto la evolución del gasto, que depende sobre todo de la demografía y de reglas aprobadas a lo largo de décadas.", "What this data does not say. Pension spending is measured in different ways: Eurostat's includes civil servants and is broader than Social Security's, and AIReF's does not match either, so the figures cannot be added to or subtracted from each other. People in work in the EPA are not the same as contributors registered with Social Security, nor does everyone over 64 draw a pension. The replacement ratio compares two different groups of people and does not say whether pensions are adequate, nor does it capture poverty among older people. Projections show what would happen if their assumptions held, not what will happen. And none of this data makes it possible to attribute the trend in spending to a particular government: it depends above all on demographics and on rules passed over decades."),
      ],
    },
  },
  sources: [
    { name: { es: "BOE: Ley 21/2021, de garantía del poder adquisitivo de las pensiones", en: "BOE (official gazette): Law 21/2021 guaranteeing the purchasing power of pensions" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-21652" },
    { name: { es: "BOE: Real Decreto-ley 2/2023, de ampliación de derechos de los pensionistas y nuevo marco de sostenibilidad del sistema público de pensiones", en: "BOE: Royal Decree-law 2/2023 extending pensioners' rights and setting a new sustainability framework for the public pension system" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2023-6967" },
    { name: { es: "AIReF: Estudio de evaluación de la regla de gasto de pensiones (Estudio 1/2026, 29 de mayo de 2026)", en: "AIReF: Evaluation of the pension spending rule (Study 1/2026, 29 May 2026)" }, url: "https://www.airef.es/wp-content/uploads/2026/05/Pensiones/Estudio_Regla_Gasto_Pensiones-2026.pdf" },
    { name: { es: "AIReF: la AIReF constata el cumplimiento de la regla de gasto de pensiones, pero alerta de que la sostenibilidad no ha mejorado (nota de prensa, 31 de marzo de 2025)", en: "AIReF: the pension spending rule is met, but sustainability has not improved (press release, 31 March 2025)" }, url: "https://www.airef.es/wp-content/uploads/2025/03/Informe_regla_de_gasto_de_pensiones/Nota-de-prensa.pdf" },
    { name: "Ángel de la Fuente, Sobre la aplicación de la cláusula de salvaguarda del MEI: algunas dudas metodológicas (Fedea, Apuntes 2025/18)", url: "https://documentos.fedea.net/pubs/ap/2025/ap2025-18.pdf" },
    { name: { es: "INE: Proyecciones de Población 2026-2075", en: "INE: Population Projections 2026-2075" }, url: "https://www.ine.es/jaxiT3/Tabla.htm?t=36652" },
  ],
};

export default theme;
