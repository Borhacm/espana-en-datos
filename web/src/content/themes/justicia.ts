import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/ju*.json (Comisión Europea, Cuadro de Indicadores de la Justicia en la UE 2026, y CGPJ,
// Estadística Judicial, descargados el 16 de diciembre de 2026). Tabla de verificación en editorial/registro/a21.md.
// Otras fuentes: Ley Orgánica 1/2025 de eficiencia del Servicio Público de Justicia (BOE) y Eurostat crim_just_job.
const theme: Theme = {
  id: "justicia",
  code: "JU",
  slug: { es: "justicia", en: "justice" },
  title: {
    es: "Justicia: cuántos jueces hay y cuánto tardan los asuntos",
    en: "Justice: how many judges there are and how long cases take",
  },
  status: "published",
  published: "2026-12-16",
  order: 17,
  dek: {
    es: "Los juzgados españoles resuelven cada año más asuntos, pero les llegan todavía más, y el número de jueces apenas ha cambiado en una década. El resultado es una cola que se ha duplicado desde 2016 y un pleito civil que, en primera instancia, tarda más que en casi todos los grandes países de la UE salvo Italia y Francia. La diferencia entre comunidades es grande: los asuntos civiles pendientes tardarían en resolverse casi cuatro veces más en Murcia que en Asturias. La nueva legislatura hereda una reforma, la ley de eficiencia de 2025, cuyos efectos todavía no se pueden medir.",
    en: "Spain's courts resolve more cases every year, but even more arrive, and the number of judges has barely changed in a decade. The result is a backlog that has doubled since 2016 and a civil lawsuit that, at first instance, takes longer than in almost all of the EU's large countries except Italy and France. The differences between regions are large: pending civil cases would take almost four times longer to resolve in Murcia than in Asturias. The new parliament inherits a reform, the 2025 efficiency law, whose effects cannot yet be measured.",
  },
  lenses: {
    europa: {
      lede: {
        es: "España no es el país más lento de la UE, pero está en el grupo de cola en los pleitos civiles, y es uno de los que más pleitos recibe por habitante. En 2024 resolvió muchos menos de los que entraron.",
        en: "Spain is not the slowest country in the EU, but it is in the slower group for civil lawsuits, and it is one of the countries that receive the most lawsuits per inhabitant. In 2024 it resolved far fewer than came in.",
      },
      body: [
        p(
          "La Comisión Europea compara cada año la justicia de los Estados miembros con datos que recoge la CEPEJ, el órgano del Consejo de Europa que evalúa los sistemas judiciales. Su medida de rapidez no es la duración de los asuntos terminados, que muchos países no publican, sino una estimación: cuántos días se tardaría en resolver los asuntos pendientes al ritmo al que se resuelven. En 2024, un pleito civil o mercantil en primera instancia tardaría 423 días en España, frente a una mediana de 248 días en los 26 países con datos. Solo Grecia (737), Chipre (682), Italia (584), Malta (491), Croacia (465), Finlandia (464) y Francia (434) estaban por encima. Alemania estaba en 232 días y Portugal en 263.",
          "Every year the European Commission compares Member States' justice systems using data collected by CEPEJ, the Council of Europe body that evaluates judicial systems. Its measure of speed is not the length of completed cases, which many countries do not publish, but an estimate: how many days it would take to resolve pending cases at the rate at which cases are being resolved. In 2024, a civil or commercial lawsuit at first instance would take 423 days in Spain, against a median of 248 days in the 26 countries with data. Only Greece (737), Cyprus (682), Italy (584), Malta (491), Croatia (465), Finland (464) and France (434) were higher. Germany was at 232 days and Portugal at 263.",
        ),
        p(
          "La cifra española ha empeorado: era de 318 días en 2014 y de 353 en 2019, y llegó a 444 en 2023. En los asuntos contencioso-administrativos, los pleitos contra las administraciones, la estimación para España es de 386 días en primera instancia, también por encima de la mediana de los países con datos (327).",
          "The Spanish figure has worsened: it was 318 days in 2014 and 353 in 2019, and reached 444 in 2023. In administrative cases, lawsuits against public authorities, the estimate for Spain is 386 days at first instance, also above the median of the countries with data (327).",
        ),
        { fig: "jue1-europa-duracion", code: "E1" },
        p(
          "Una razón de la espera es cuánto llega a los juzgados. En 2024 entraron en España 4,1 pleitos civiles y mercantiles nuevos por cada 100 habitantes, más del doble de la mediana europea (1,8). Solo Rumanía y Bélgica tenían más. La cifra española había sido de 2,7 en 2019 y de 3,1 en 2023.",
          "One reason for the wait is how much reaches the courts. In 2024, Spain received 4.1 new civil and commercial lawsuits per 100 inhabitants, more than twice the European median (1.8). Only Romania and Belgium had more. The Spanish figure had been 2.7 in 2019 and 3.1 in 2023.",
        ),
        p(
          "Con tanta entrada, los juzgados no dieron abasto. En 2024 resolvieron el equivalente al 82 % de los pleitos civiles que ingresaron; solo Irlanda (72 %), Finlandia (75 %) y Grecia (81 %) resolvieron una proporción menor. Al acabar el año había 3,9 pleitos civiles pendientes por cada 100 habitantes, la tercera cifra más alta tras Rumanía y Bélgica, frente a 2,5 en 2019.",
          "With so many cases coming in, the courts could not keep up. In 2024 they resolved the equivalent of 82% of the civil lawsuits they received; only Ireland (72%), Finland (75%) and Greece (81%) resolved a smaller share. At the end of the year there were 3.9 pending civil lawsuits per 100 inhabitants, the third highest figure after Romania and Belgium, against 2.5 in 2019.",
        ),
        { fig: "jue2-europa-litigiosidad", code: "E2" },
      ],
    },
    dentro: {
      lede: {
        es: "Con las mismas leyes y el mismo cuerpo de jueces, los plazos cambian mucho de una comunidad a otra. Parte de la diferencia está en cuántos asuntos recibe cada juez, pero no toda.",
        en: "With the same laws and the same body of judges, waiting times vary widely from one region to another. Part of the difference lies in how many cases each judge receives, but not all of it.",
      },
      body: [
        p(
          "Con el mismo cálculo que usa la Comisión Europea y los datos del Consejo General del Poder Judicial (CGPJ), los asuntos civiles en trámite al acabar 2025 tardarían 295 días en resolverse en el conjunto de España, frente a 254 en 2019. Cinco comunidades están por encima: Murcia (531 días), Castilla-La Mancha (398), Madrid (374), Canarias (305) y Andalucía (298). Las más rápidas son Asturias (137), La Rioja (148) y Navarra (167). En Madrid la estimación ha pasado de 245 días en 2019 a 374; en Murcia, de 364 a 531.",
          "Using the same calculation as the European Commission and data from the General Council of the Judiciary (CGPJ), the civil cases pending at the end of 2025 would take 295 days to resolve in Spain as a whole, against 254 in 2019. Five regions are above that figure: Murcia (531 days), Castile-La Mancha (398), Madrid (374), the Canary Islands (305) and Andalusia (298). The fastest are Asturias (137), La Rioja (148) and Navarre (167). In Madrid the estimate has risen from 245 days in 2019 to 374; in Murcia, from 364 to 531.",
        ),
        { fig: "jud1-comunidades-duracion", code: "D1" },
        p(
          "En España había 11,2 jueces por cada 100.000 habitantes a principios de 2026, según el CGPJ, con diferencias entre comunidades: 15,1 en Asturias, 9,2 en Cataluña y 9,0 en Castilla-La Mancha. Combinando jueces y asuntos, en 2025 cada juez recibió de media 1.415 asuntos nuevos de todas las jurisdicciones. Los que más, los de Cataluña (1.715), Canarias (1.654), Madrid (1.618), Murcia (1.580) y Baleares (1.527); los que menos, los de Cantabria (1.002), La Rioja (1.033), Galicia (1.076) y Asturias (1.078).",
          "Spain had 11.2 judges per 100,000 inhabitants at the start of 2026, according to the CGPJ, with differences between regions: 15.1 in Asturias, 9.2 in Catalonia and 9.0 in Castile-La Mancha. Combining judges and cases, in 2025 each judge received an average of 1,415 new cases across all jurisdictions. The most went to judges in Catalonia (1,715), the Canary Islands (1,654), Madrid (1,618), Murcia (1,580) and the Balearic Islands (1,527); the fewest to those in Cantabria (1,002), La Rioja (1,033), Galicia (1,076) and Asturias (1,078).",
        ),
        p(
          "Las comunidades donde cada juez recibe más asuntos tienden a tardar más en resolverlos, pero la relación no es estrecha (un coeficiente de correlación de 0,58 entre los asuntos por juez y el tiempo estimado de todas las jurisdicciones). Cataluña, con la mayor carga, tiene un tiempo estimado de 219 días para el conjunto de sus asuntos, por debajo del de España (229); Murcia y Castilla-La Mancha, con cargas parecidas o menores, están en 346 y 304. Influyen también el tipo de asuntos, las plazas vacantes o cubiertas por sustitutos, el personal y los medios de cada juzgado.",
          "Regions where each judge receives more cases tend to take longer to resolve them, but the relationship is not close (a correlation coefficient of 0.58 between cases per judge and the estimated time for all jurisdictions). Catalonia, with the heaviest load, has an estimated time of 219 days for all its cases, below Spain's (229); Murcia and Castile-La Mancha, with similar or smaller loads, are at 346 and 304. The type of cases, vacant posts or posts filled by substitutes, and the staff and resources of each court also play a part.",
        ),
        { fig: "jud2-comunidades-carga", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "En casi todos los años desde 2016 han entrado en los juzgados más asuntos de los que han salido. La diferencia se acumula: la cola de asuntos pendientes se ha duplicado, mientras el número de jueces ha subido menos de un 3 %.",
        en: "In almost every year since 2016, more cases have entered the courts than have left them. The difference accumulates: the backlog of pending cases has doubled, while the number of judges has risen by less than 3%.",
      },
      body: [
        p(
          "En 2016 ingresaron en los juzgados y tribunales 5,8 millones de asuntos y en 2025, 7,6 millones. Los resueltos pasaron de 6,0 a 7,4 millones. Desde 2017, todos los años salvo 2021 entraron más asuntos de los que se resolvieron. La subida más fuerte es la civil: de 1,9 millones de asuntos ingresados en 2016 a 3,6 millones en 2024, el máximo desde que empieza la serie del CGPJ, en 2001. En 2025 bajaron a 3,3 millones y, por primera vez desde 2021, los juzgados civiles resolvieron más asuntos de los que recibieron.",
          "In 2016 the courts received 5.8 million cases and in 2025, 7.6 million. Cases resolved rose from 6.0 to 7.4 million. Since 2017, every year except 2021 more cases came in than were resolved. The sharpest rise is in civil cases: from 1.9 million incoming cases in 2016 to 3.6 million in 2024, the highest since the CGPJ series began in 2001. In 2025 they fell to 3.3 million and, for the first time since 2021, the civil courts resolved more cases than they received.",
        ),
        { fig: "jut1-ingresados-resueltos", code: "T1" },
        p(
          "Al acabar 2025 quedaban 4,7 millones de asuntos en trámite, más del doble que en 2016 (2,2 millones). Los civiles son 2,7 millones, frente a 1,0 millones en 2016; los penales han pasado de 0,7 a 1,3 millones y los sociales, de 0,3 a 0,5. En 2025 los civiles bajaron ligeramente por primera vez desde 2016, pero los penales y los sociales siguieron subiendo. En el mismo periodo, los jueces en activo pasaron de 5.366 en enero de 2016 a 5.510 en enero de 2026. Por cada juez había 416 asuntos pendientes al acabar 2016 y 861 al acabar 2025.",
          "At the end of 2025 there were 4.7 million cases pending, more than twice as many as in 2016 (2.2 million). Civil cases account for 2.7 million, against 1.0 million in 2016; criminal cases have risen from 0.7 to 1.3 million and labour cases from 0.3 to 0.5 million. In 2025 civil cases fell slightly for the first time since 2016, but criminal and labour cases kept rising. Over the same period, the number of serving judges went from 5,366 in January 2016 to 5,510 in January 2026. There were 416 pending cases per judge at the end of 2016 and 861 at the end of 2025.",
        ),
        { fig: "jut2-pendientes", code: "T2" },

        { h: { es: "La ficha: la ley de eficiencia de la justicia", en: "Policy file: the justice efficiency law" }, id: "ficha-ley-eficiencia" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "La Ley Orgánica 1/2025, de medidas en materia de eficiencia del Servicio Público de Justicia, hace dos grandes cambios. Obliga, con excepciones, a intentar un medio adecuado de solución de controversias (una negociación, una mediación, una conciliación) antes de presentar una demanda civil. Y sustituye los juzgados unipersonales por tribunales de instancia, uno por partido judicial, con secciones especializadas y una oficina judicial común.",
              en: "Organic Law 1/2025, on measures for the efficiency of the Public Justice Service, makes two big changes. With exceptions, it requires parties to try an appropriate dispute resolution method (a negotiation, a mediation, a conciliation) before filing a civil lawsuit. And it replaces single-judge courts with courts of first instance, one per judicial district, with specialised sections and a shared court office.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "La aprobaron las Cortes y se publicó en el BOE el 3 de enero de 2025. Entró en vigor el 3 de abril de 2025, y con ella el requisito de negociar antes de demandar. Los tribunales de instancia se constituyeron en tres fases: el 1 de julio, el 1 de octubre y el 31 de diciembre de 2025.",
              en: "Parliament passed it and it was published in the BOE, the official gazette, on 3 January 2025. It came into force on 3 April 2025, and with it the requirement to negotiate before suing. The courts of first instance were set up in three phases: on 1 July, 1 October and 31 December 2025.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que lleguen menos pleitos civiles a los juzgados, porque una parte se resuelva antes con un acuerdo, y que los jueces y el personal se repartan mejor el trabajo dentro de cada tribunal. Si funciona, debería bajar la cola de asuntos pendientes y el tiempo estimado de resolución.",
              en: "Fewer civil lawsuits should reach the courts, because some will be settled beforehand, and judges and staff should share the work better within each court. If it works, the backlog of pending cases and the estimated time to resolution should fall.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con los asuntos ingresados, resueltos y pendientes del CGPJ antes y después de la reforma, y con la evolución de España en el Cuadro de Indicadores de la Justicia de la Comisión Europea, que hasta ahora llega a 2024.",
              en: "With the CGPJ's figures for cases received, resolved and pending before and after the reform, and with Spain's trend in the European Commission's Justice Scoreboard, which so far goes up to 2024.",
            },
          },
        ] },
        p(
          "Todavía no hay datos para saber si la reforma funciona. En 2025, el año en que entró en vigor, los asuntos civiles ingresados bajaron un 7,7 % después del máximo de 2024, y los pendientes civiles se estabilizaron. Pero es un solo año, la bajada empezó cuando ingresaban más asuntos que nunca y pueden haber influido otros factores, como el volumen de reclamaciones en serie de cada año. Los tribunales de instancia terminaron de constituirse el último día de 2025, así que ningún dato publicado recoge aún su efecto. No conocemos ninguna evaluación independiente de la ley publicada hasta ahora.",
          "There is not yet enough data to know whether the reform works. In 2025, the year it came into force, incoming civil cases fell by 7.7% after the 2024 peak, and pending civil cases levelled off. But it is a single year, the fall began when more cases were coming in than ever, and other factors may have played a part, such as the volume of mass claims in each year. The courts of first instance were only fully set up on the last day of 2025, so no published data yet captures their effect. We are not aware of any independent evaluation of the law published so far.",
        ),
        p(
          "Lo que no dicen estos datos. El tiempo estimado de resolución es un cálculo a partir de los asuntos pendientes y resueltos, no la duración real de cada asunto, que depende mucho de su tipo: un juicio rápido penal y una reclamación de una gran empresa cuentan igual. Tampoco miden la calidad de las sentencias ni cuántas se revocan en un recurso. Las comparaciones europeas dependen de qué tramita cada país en los juzgados y de cómo lo cuenta. No hay una comparación fiable de jueces por habitante: Eurostat la publica, pero la serie española cambia de criterio en 2017 (de 5.366 jueces a 2.969) y no coincide con la del CGPJ. Y nada de esto permite atribuir los plazos de una comunidad a su gobierno: el número de jueces y su distribución lo deciden el Gobierno central y el CGPJ, mientras que los funcionarios y los medios de los juzgados dependen en la mayoría de las comunidades del gobierno autonómico y en otras del Ministerio de Justicia.",
          "What this data does not say. The estimated time to resolution is a calculation based on pending and resolved cases, not the actual length of each case, which depends heavily on its type: a fast-track criminal trial and a claim by a large company count the same. Nor does it measure the quality of judgments or how many are overturned on appeal. European comparisons depend on what each country handles in its courts and how it counts it. There is no reliable comparison of judges per inhabitant: Eurostat publishes one, but the Spanish series changes criteria in 2017 (from 5,366 judges to 2,969) and does not match the CGPJ's. And none of this allows a region's waiting times to be attributed to its government: the number of judges and their distribution are decided by the central government and the CGPJ, while court staff and resources depend on the regional government in most regions and on the Ministry of Justice in others.",
        ),
        { see: { es: "Financiación autonómica: cuánto recibe cada comunidad", en: "Regional finance: how much each region receives" }, href: "/financiacion-autonomica/" },
      ],
    },
  },
  sources: [
    { name: "Ley Orgánica 1/2025, de 2 de enero, de medidas en materia de eficiencia del Servicio Público de Justicia", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2025-76" },
    { name: { es: "Comisión Europea, Cuadro de Indicadores de la Justicia en la UE 2026", en: "European Commission, 2026 EU Justice Scoreboard" }, url: "https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/upholding-rule-law/eu-justice-scoreboard_en" },
    { name: { es: "CGPJ, características de los jueces y magistrados, series 2006-2026 (jueces por 100.000 habitantes)", en: "CGPJ, characteristics of judges, 2006-2026 series (judges per 100,000 inhabitants)" }, url: "https://www.poderjudicial.es/cgpj/es/Temas/Estadistica-Judicial/Estadistica-por-temas/Estructura-judicial-y-recursos-humanos--en-la-administracion-de-justicia/Magistrados-y-jueces-de-carrera/Caracteristicas-y-numero-de-magistrados-y-jueces-de-carrera/" },
    { name: { es: "Eurostat, personal de la policía, la justicia y las prisiones (crim_just_job)", en: "Eurostat, police, court and prison personnel (crim_just_job)" }, url: "https://ec.europa.eu/eurostat/databrowser/view/crim_just_job/default/table" },
  ],
};

export default theme;
