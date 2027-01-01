import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/ig*.json (Eurostat e INE, descargados el 30 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a25.md; evidencia con cita literal en editorial/investigacion/a25.md.
// Otras fuentes: Real Decreto 902/2020 (BOE-A-2020-12215, texto consolidado), Real Decreto-ley 39/2026 (BOE-A-2026-24121),
// EsadeEcPol (2025 y 2024), Banco de España (2020), Papers. Revista de Sociologia (2025) y NBER (2019).
const theme: Theme = {
  id: "igualdad",
  code: "IG",
  slug: { es: "igualdad", en: "gender-equality" },
  title: {
    es: "Igualdad: la brecha salarial por hora es de las más bajas de la UE, pero al año se dobla",
    en: "Equality: the hourly pay gap is among the lowest in the EU, but over a year it doubles",
  },
  status: "published",
  published: "2026-12-30",
  order: 21,
  dek: {
    es: "Por hora, las mujeres cobran en España menos que los hombres, pero la diferencia es de las más bajas de la UE y se ha reducido a la mitad desde 2008. Al año, la brecha dobla a la de por hora, porque las mujeres trabajan menos horas pagadas, y casi la mitad de las que tienen jornada parcial no la ha elegido. La diferencia de empleo es la menor de la serie, pero en varias comunidades supera los 11 puntos. Al empezar la nueva legislatura entran en vigor reglas de transparencia salarial que ningún dato publicado puede todavía medir.",
    en: "Per hour, women in Spain earn less than men, but the gap is among the lowest in the EU and has halved since 2008. Over a year, the gap is twice the hourly one, because women work fewer paid hours, and almost half of those working part-time have not chosen to. The employment gap is the lowest on record, but in several regions it exceeds 11 points. As the new parliament begins, pay transparency rules come into force whose effect no published data can yet measure.",
  },
  lenses: {
    europa: {
      lede: {
        es: "Medida por hora, la brecha salarial española es menor que la europea. Lo que distingue a España está en la jornada: muchas mujeres trabajan a tiempo parcial porque no encuentran otra cosa.",
        en: "Measured per hour, Spain's pay gap is smaller than Europe's. What sets Spain apart is working time: many women work part-time because they cannot find anything else.",
      },
      body: [
        p(
          "En 2024, el salario bruto por hora de las mujeres era en España un 7,3 % inferior al de los hombres, según Eurostat, frente al 11,1 % de media en la UE. Solo ocho países tenían una brecha menor: Luxemburgo (−0,8 %, donde las mujeres cobran algo más por hora), Bélgica (0,7 %), Rumanía (3,7 %), Polonia (4,0 %), Malta (4,9 %), Italia (5,3 %), Croacia (6,6 %) y Portugal (7,0 %). Las más altas están en Estonia (18,8 %), Chequia (18,5 %) y Austria (17,6 %); en Alemania es del 15,6 %. La brecha española ha bajado desde el 18,7 % de 2012, la más alta desde 2010, y la de la UE, desde el 16,4 %.",
          "In 2024, women's gross hourly earnings in Spain were 7.3% lower than men's, according to Eurostat, against an EU average of 11.1%. Only eight countries had a smaller gap: Luxembourg (−0.8%, where women earn slightly more per hour), Belgium (0.7%), Romania (3.7%), Poland (4.0%), Malta (4.9%), Italy (5.3%), Croatia (6.6%) and Portugal (7.0%). The highest are in Estonia (18.8%), Czechia (18.5%) and Austria (17.6%); in Germany it is 15.6%. Spain's gap has fallen from 18.7% in 2012, the highest since 2010, and the EU's from 16.4%.",
        ),
        p(
          "Es una brecha sin ajustar: compara a todas las mujeres asalariadas con todos los hombres, no a personas con el mismo puesto. Un estudio de EsadeEcPol con la Encuesta de Estructura Salarial concluye que, al comparar empleos y cualificaciones parecidos, la diferencia no desaparece: en 2022, las mujeres ganaban por hora «aproximadamente un 12-13 % menos». Y comparar dentro de cada sector, en lugar de reducirla, la amplía en unos 4 puntos. Esa parte que no se explica tampoco mide por sí sola discriminación: recoge todo lo que la encuesta no ve.",
          "It is an unadjusted gap: it compares all female employees with all male employees, not people in the same job. A study by EsadeEcPol, a think tank at Esade business school, using the Wage Structure Survey concludes that when similar jobs and qualifications are compared the difference does not disappear: in 2022, women earned approximately 12-13% less per hour. And comparing within each sector, rather than reducing it, widens it by about 4 points. That unexplained part does not by itself measure discrimination either: it captures everything the survey does not see.",
        ),
        { fig: "ige1-europa-brecha", code: "E1" },
        p(
          "El salario por hora no dice cuántas horas se trabajan. En 2025, el 21,3 % de las mujeres ocupadas de 15 a 64 años tenía jornada parcial, frente al 6,7 % de los hombres (en la UE, el 28,2 % y el 8,6 %), y las mujeres eran el 73,5 % de quienes trabajan a tiempo parcial. Lo que distingue a España es el motivo: la parte de las mujeres con jornada parcial que dice no encontrar una completa es 2,7 veces la media europea, aunque ha bajado desde el 60,1 % de 2015. Cuidar de hijos o de adultos dependientes es el motivo del 17,7 % de ellas, frente al 26,5 % en la UE; entre los hombres con jornada parcial en España, del 3,8 %.",
          "Hourly pay does not say how many hours are worked. In 2025, 21.3% of employed women aged 15 to 64 worked part-time, against 6.7% of men (in the EU, 28.2% and 8.6%), and women made up 73.5% of part-time workers. What sets Spain apart is the reason: the share of women working part-time who say they cannot find a full-time job is 2.7 times the European average, although it has fallen from 60.1% in 2015. Looking after children or dependent adults is the reason for 17.7% of them, against 26.5% in the EU; among men working part-time in Spain, for 3.8%.",
        ),
        { fig: "ige2-europa-parcial", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "La brecha salarial y la de empleo cambian mucho de una comunidad a otra. Y una brecha pequeña no siempre quiere decir que las mujeres ganen más: puede ser que los hombres ganen menos.",
        en: "The pay gap and the employment gap vary a lot from one region to another. And a small gap does not always mean that women earn more: it can mean that men earn less.",
      },
      body: [
        p(
          "En 2024, las asalariadas ganaron de media 26.905 euros brutos al año y los asalariados, 32.058. En cuatro comunidades la diferencia llega al 20 % o más: Cantabria (20,6 %), Navarra (20,4 %), Aragón (20,3 %) y Asturias (20,2 %). Las más bajas son las de Canarias (6,3 %), Baleares (7,6 %) y Extremadura (12,6 %). Canarias y Extremadura son también las dos comunidades donde los hombres ganan menos (25.924 y 26.661 euros), y en Canarias las mujeres ganan menos que la media de las mujeres en España (24.299 euros). Por hora, la diferencia es menor en todas las comunidades: va del 11,5 % de Madrid a Canarias, donde las mujeres cobran por hora un 1,1 % más que los hombres.",
          "In 2024, female employees earned on average 26,905 euros gross a year and male employees 32,058. In four regions the gap reaches 20% or more: Cantabria (20.6%), Navarre (20.4%), Aragon (20.3%) and Asturias (20.2%). The lowest are in the Canary Islands (6.3%), the Balearic Islands (7.6%) and Extremadura (12.6%). The Canary Islands and Extremadura are also the two regions where men earn least (25,924 and 26,661 euros), and in the Canary Islands women earn less than the average for women in Spain (24,299 euros). Per hour, the gap is smaller in every region: it ranges from 11.5% in Madrid to the Canary Islands, where women earn 1.1% more per hour than men.",
        ),
        { fig: "igd1-comunidades-brecha", code: "D1" },
        p(
          "La desigualdad no está solo en el sueldo, también en quién tiene empleo. Entre el cuarto trimestre de 2025 y el tercero de 2026, el 75,7 % de las mujeres de 25 a 54 años tenía empleo, frente al 84,5 % de los hombres: 8,8 puntos de diferencia. La distancia es mayor en Castilla-La Mancha, Murcia (13,5), Andalucía (11,9), Extremadura (11,5) y la Comunitat Valenciana (11,0), y menor en Galicia, Cantabria (4,7) y Madrid (6,1). En 2008 era de 17,7 puntos en España y se ha reducido desde entonces en todas las comunidades; donde más, en Extremadura (de 27,5 a 11,5 puntos) y Cantabria (de 19,5 a 4,7). En Ceuta (21,9) y Melilla (19,2) la diferencia es mayor, pero la muestra de la encuesta allí es pequeña.",
          "Inequality is not only about pay but also about who has a job. Between the fourth quarter of 2025 and the third quarter of 2026, 75.7% of women aged 25 to 54 were in work, against 84.5% of men: a gap of 8.8 points. The gap is widest in Castile-La Mancha, Murcia (13.5), Andalusia (11.9), Extremadura (11.5) and the Valencian Community (11.0), and narrowest in Galicia, Cantabria (4.7) and Madrid (6.1). In 2008 it was 17.7 points in Spain and it has narrowed since then in every region; most of all in Extremadura (from 27.5 to 11.5 points) and Cantabria (from 19.5 to 4.7). In Ceuta (21.9) and Melilla (19.2) the gap is wider, but the survey sample there is small.",
        ),
        { fig: "igd2-comunidades-empleo", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "La brecha salarial se ha reducido desde 2013, y más deprisa por hora que al año. La de empleo se cerró primero por la peor razón, la destrucción de empleo masculino en la crisis, y después porque el de las mujeres creció más.",
        en: "The pay gap has narrowed since 2013, and faster per hour than over the year. The employment gap closed first for the worst reason, the destruction of male jobs in the crisis, and later because women's employment grew faster.",
      },
      body: [
        p(
          "La Encuesta Anual de Estructura Salarial del INE permite medir la misma brecha de tres formas para todos los asalariados. Al año, la diferencia subió del 21,9 % de 2008 al 24,0 % de 2013 y desde entonces ha bajado hasta el 15,7 % de 2023 y el 16,1 % de 2024. Por hora, ha pasado del 15,7 % al 8,0 %, en línea con el estudio de EsadeEcPol. Entre quienes tienen jornada completa, la brecha anual ha bajado del 13,7 % al 5,6 %: si se deja fuera la jornada parcial, la mayor parte de la diferencia anual desaparece. La cifra por hora del INE es algo mayor que la de Eurostat (gráfico E1) porque incluye a la administración pública y a las empresas pequeñas.",
          "INE's Annual Wage Structure Survey makes it possible to measure the same gap in three ways for all employees. Over the year, the gap rose from 21.9% in 2008 to 24.0% in 2013 and has since fallen to 15.7% in 2023 and 16.1% in 2024. Per hour, it has gone from 15.7% to 8.0%, in line with the EsadeEcPol study. Among those working full-time, the annual gap has fallen from 13.7% to 5.6%: if part-time work is left out, most of the annual difference disappears. INE's hourly figure is somewhat higher than Eurostat's (chart E1) because it includes public administration and small firms.",
        ),
        p(
          "¿Qué papel tienen los hijos? El Banco de España estima que la penalización por hijo en los ingresos laborales de las madres es del 28 % a largo plazo, diez años después del nacimiento, y esa cifra incluye trabajar menos días y pasar a jornada parcial. Un artículo publicado en la revista Papers con la EPA de 2019 encuentra que el castigo a la maternidad en el salario «se disipa cuando se tiene en cuenta la parcialidad». No miden lo mismo: el primero sigue a las mismas personas antes y después de tener hijos y mide ingresos totales; el segundo compara a madres con mujeres sin hijos en un solo año. Pero los dos señalan a la jornada.",
          "What role do children play? The Bank of Spain estimates that the child penalty in mothers' labour earnings is 28% in the long term, ten years after the birth, and that figure includes working fewer days and moving to part-time work. An article in the journal Papers using the 2019 Labour Force Survey finds that the motherhood penalty in pay disappears once part-time work is taken into account. They do not measure the same thing: the first follows the same people before and after having children and measures total earnings; the second compares mothers with women without children in a single year. But both point to working time.",
        ),
        { fig: "igt1-anual-hora", code: "T1" },
        p(
          "La diferencia de empleo entre los 20 y los 64 años se cerró primero por la crisis: entre 2009 y 2013, la tasa de empleo de los hombres cayó del 71,0 % al 63,4 % y la de las mujeres, del 56,8 % al 53,8 %. Con la recuperación volvió a abrirse, hasta 12,1 puntos en 2018. Desde 2019, el empleo de las mujeres ha crecido más que el de los hombres (del 62,1 % al 67,6 %, frente al 74,0 % y el 77,1 %). La diferencia española (9,5 puntos en 2025) es ya casi igual a la de la UE (9,6), aunque las dos tasas siguen por debajo de las europeas: el 71,3 % de las mujeres y el 80,9 % de los hombres tienen empleo en la UE.",
          "The employment gap among 20 to 64-year-olds closed first because of the crisis: between 2009 and 2013, men's employment rate fell from 71.0% to 63.4% and women's from 56.8% to 53.8%. With the recovery it widened again, to 12.1 points in 2018. Since 2019, women's employment has grown more than men's (from 62.1% to 67.6%, against 74.0% and 77.1%). Spain's gap (9.5 points in 2025) is now almost the same as the EU's (9.6), although both rates remain below European ones: 71.3% of women and 80.9% of men are in work in the EU.",
        ),
        { fig: "igt2-empleo", code: "T2" },

        { h: { es: "La ficha: el registro retributivo y la transparencia salarial", en: "Policy file: pay records and pay transparency" }, id: "ficha-transparencia" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "Todas las empresas deben tener un registro retributivo de toda su plantilla. Las obligadas a justificar sus diferencias deben hacerlo cuando los salarios medios de un sexo superan a los del otro en al menos un 25 %, o en un 5 % en las empresas de cien o más trabajadores. Justificar no es lo mismo que corregir: el umbral obliga a explicar la diferencia, no la prohíbe ni prueba que haya discriminación.",
              en: "All companies must keep a pay record for their whole workforce. Those required to justify their differences must do so when the average pay of one sex exceeds the other's by at least 25%, or by 5% in companies with a hundred or more employees. Justifying is not the same as correcting: the threshold requires the difference to be explained, it does not ban it or prove discrimination.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "Lo regula el Real Decreto 902/2020, de igualdad retributiva entre mujeres y hombres. El Real Decreto-ley 39/2026, de 17 de noviembre, lo modificó para trasladar a la ley española la Directiva (UE) 2023/970 de transparencia retributiva; la nueva redacción, con el umbral del 5 %, está en vigor desde el 19 de noviembre de 2026 y su convalidación se publicó por resolución de 26 de noviembre. Las empresas de 150 o más trabajadores tendrán que informar de su brecha por primera vez antes del 8 de junio de 2027, y las de 50 a 149, antes del 8 de junio de 2031.",
              en: "It is governed by Royal Decree 902/2020 on equal pay between women and men. Royal Decree-law 39/2026, of 17 November, amended it to transpose into Spanish law Directive (EU) 2023/970 on pay transparency; the new wording, with the 5% threshold, has been in force since 19 November 2026, and its validation was published by a resolution of 26 November. Companies with 150 or more employees will have to report their gap for the first time before 8 June 2027, and those with 50 to 149, before 8 June 2031.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que las diferencias salariales que no se explican por el puesto, la jornada o la antigüedad se hagan visibles dentro de cada empresa y se reduzcan.",
              en: "Pay differences that are not explained by the job, working hours or seniority should become visible within each company and shrink.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Ningún dato de este artículo recoge todavía su efecto: los salarios llegan hasta 2024. La referencia más cercana es una evaluación de una ley danesa que obligó a las empresas a informar de los salarios por sexo.",
              en: "None of the data in this article can yet capture its effect: the pay data go up to 2024. The closest reference is an evaluation of a Danish law that required companies to report pay by sex.",
            },
          },
        ] },
        p(
          "En Dinamarca, esa obligación redujo la brecha salarial en torno a dos puntos, sobre todo porque los salarios de los hombres crecieron menos, según un estudio publicado por el NBER. Es otra ley, en otro país, y no permite predecir lo que pasará en España. Sobre los permisos de nacimiento iguales para madres y padres, la otra política que suele citarse, una revisión de EsadeEcPol concluye que la evidencia sobre su efecto en la brecha laboral «apunta a resultados contradictorios».",
          "In Denmark, that obligation reduced the pay gap by around two percentage points, \"primarily by slowing the wage growth for male employees\", according to a study published by the NBER (the US National Bureau of Economic Research). It is a different law in a different country, and it does not predict what will happen in Spain. On equal birth leave for mothers and fathers, the other policy often cited, a review by EsadeEcPol concludes that the evidence on its effect on the labour market gap points to contradictory results.",
        ),
        p(
          "Lo que no dicen estos datos. Ninguna brecha sin ajustar mide discriminación, y tampoco la parte que queda sin explicar al comparar puestos parecidos: recoge todo lo que las encuestas no observan. La Encuesta de Estructura Salarial solo cubre a los asalariados, no a los autónomos, y los últimos datos son de 2024: no pueden reflejar las reglas de noviembre de 2026. El motivo de la jornada parcial es lo que responde cada persona, que elige uno solo aunque tenga varios. Las cifras por comunidad dependen de qué sectores y empresas hay en cada una, así que no permiten ordenar comunidades por igualdad. Y nada de esto permite atribuir los cambios a un gobierno: la brecha y el empleo dependen también del ciclo económico, del nivel de estudios de cada generación y de cómo se reparten los cuidados en cada casa.",
          "What this data does not say. No unadjusted gap measures discrimination, and nor does the part left unexplained when similar jobs are compared: it captures everything the surveys do not observe. The Wage Structure Survey covers only employees, not the self-employed, and the latest data are for 2024: they cannot reflect the rules of November 2026. The reason for part-time work is each person's own answer, and they choose only one even if they have several. The regional figures depend on which sectors and companies each region has, so they do not allow regions to be ranked by equality. And none of this allows the changes to be attributed to a government: the gap and employment also depend on the economic cycle, the education level of each generation and how care is shared within each household.",
        ),
        { see: { es: "Nota: salarios reales y salario mínimo desde 2008", en: "Note: real wages and the minimum wage since 2008" }, href: "/notas/salarios-reales-salario-minimo/" },
        { see: { es: "Empleo: la reforma laboral, tres años después", en: "Jobs: the labour reform, three years on" }, href: "/empleo/" },
      ],
    },
  },
  sources: [
    { name: { es: "Real Decreto 902/2020, de 13 de octubre, de igualdad retributiva entre mujeres y hombres (texto consolidado)", en: "Real Decreto 902/2020, de 13 de octubre, de igualdad retributiva entre mujeres y hombres (consolidated text)" }, url: "https://www.boe.es/buscar/act.php?id=BOE-A-2020-12215" },
    { name: "Real Decreto-ley 39/2026, de 17 de noviembre", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24121" },
    { name: { es: "Claudia Hupkau y Jimena Contreras, «La brecha salarial de género en España: ¿qué factores contribuyen a su persistencia?», EsadeEcPol (2025)", en: "Claudia Hupkau and Jimena Contreras, «La brecha salarial de género en España: ¿qué factores contribuyen a su persistencia?» (The gender pay gap in Spain: what factors contribute to its persistence?), EsadeEcPol (2025)" }, url: "https://www.esade.edu/ecpol/es/publicaciones/la-brecha-salarial-de-genero-en-espana-que-factores-contribuyen-a-su-persistencia/" },
    { name: { es: "Banco de España, «The child penalty in Spain», Documentos Ocasionales (2020)", en: "Bank of Spain, «The child penalty in Spain», Occasional Papers (2020)" }, url: "https://www.bde.es/wbe/es/publicaciones/analisis-economico-investigacion/documentos-ocasionales/child-penalty-spain.html" },
    { name: { es: "«El penalti a la maternidad en España», Papers. Revista de Sociologia, vol. 110, núm. 3 (2025)", en: "«El penalti a la maternidad en España» (The motherhood penalty in Spain), Papers. Revista de Sociologia, vol. 110, no. 3 (2025)" }, url: "https://papers.uab.cat/article/view/v103-n3-jimenez-cascales" },
    { name: { es: "Bennedsen, Simintzi, Tsoutsoura y Wolfenzon, «Do Firms Respond to Gender Pay Gap Transparency?», NBER Working Paper 25435", en: "Bennedsen, Simintzi, Tsoutsoura and Wolfenzon, «Do Firms Respond to Gender Pay Gap Transparency?», NBER Working Paper 25435" }, url: "https://www.nber.org/papers/w25435" },
    { name: { es: "Farré, González, Hupkau y Ruiz-Valenzuela, «¿Qué sabemos sobre el uso de los permisos de paternidad en España?», EsadeEcPol Brief 46 (2024)", en: "Farré, González, Hupkau and Ruiz-Valenzuela, «¿Qué sabemos sobre el uso de los permisos de paternidad en España?» (What do we know about the use of paternity leave in Spain?), EsadeEcPol Brief 46 (2024)" }, url: "https://www.esade.edu/ecpol/wp-content/uploads/2024/03/AAFF_ESP_EsadeEcPol_Brief_46_Paternidad_mar24-final-1.pdf" },
  ],
};

export default theme;
