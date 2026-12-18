import { p, type Theme } from "../../lib/content-types";

// Cifras comprobadas contra data/charts/id*.json (Eurostat e INE, descargados el 18 de diciembre de 2026).
// Tabla de verificación en editorial/registro/a22.md.
// Otras fuentes: Real Decreto-ley 4/2025 (BOE-A-2025-7093), convalidado por el Congreso (Resolución de 8 de mayo de 2025).
const theme: Theme = {
  id: "industria",
  code: "ID",
  slug: { es: "industria", en: "industry" },
  title: {
    es: "Industria y exportaciones: qué fabrica y qué vende España",
    en: "Industry and exports: what Spain makes and sells",
  },
  status: "published",
  published: "2026-12-18",
  order: 18,
  dek: {
    es: "La industria pesa en España menos que en la mayoría de los países de la UE y produce lo mismo que antes de la pandemia, mientras Alemania o Italia producen menos. En lo que vende, los alimentos y los productos químicos pesan hoy más que hace dos décadas, y los coches y la maquinaria, menos; y depende de Estados Unidos menos que la media de la UE. Pero sus exportaciones de bienes han crecido desde 2019 por los precios, no por las cantidades: en volumen, vende menos que entonces. Es el punto de partida de la nueva legislatura, con los aranceles estadounidenses de fondo.",
    en: "Industry weighs less in Spain than in most EU countries and produces the same as before the pandemic, while Germany or Italy produce less. In what it sells, food and chemicals weigh more than two decades ago, and cars and machinery less; and it depends on the United States less than the EU average. But its goods exports have grown since 2019 because of prices, not quantities: in volume, it sells less than it did then. That is the starting point for the new parliament, with US tariffs in the background.",
  },
  lenses: {
    europa: {
      lede: {
        es: "La industria manufacturera genera en España una parte del valor añadido menor que en la media de la UE, y la distancia ha crecido desde 2000. España también vende a Estados Unidos una parte menor de sus exportaciones que la mayoría de los grandes países europeos.",
        en: "Manufacturing generates a smaller share of value added in Spain than the EU average, and the gap has widened since 2000. Spain also sells a smaller share of its exports to the United States than most of the large European countries.",
      },
      body: [
        p(
          "En 2025, la industria manufacturera generó el 11,7 % del valor añadido de la economía española, frente al 15,8 % en el conjunto de la UE. Solo seis países tienen una industria con menos peso: Francia (11,2 %), Grecia, Letonia, Malta, Chipre y Luxemburgo. En Alemania es el 19,4 % y en Italia, el 16,7 %. En 2000, la industria manufacturera generaba el 17,9 % del valor añadido en España y el 19,4 % en la UE: desde entonces, su peso ha bajado 6,2 puntos en España y 3,6 en la UE. La mayor parte de esa caída llegó antes de 2019; desde entonces, en España apenas ha cambiado (11,8 % en 2019). Que pese menos no quiere decir que produzca menos: el resto de la economía ha crecido más deprisa. Cuánto produce cada trabajador se analiza en el tema Productividad.",
          "In 2025, manufacturing generated 11.7% of value added in the Spanish economy, against 15.8% in the EU as a whole. Only six countries have an industry that weighs less: France (11.2%), Greece, Latvia, Malta, Cyprus and Luxembourg. In Germany it is 19.4% and in Italy 16.7%. In 2000, manufacturing generated 17.9% of value added in Spain and 19.4% in the EU: since then, its weight has fallen by 6.2 points in Spain and 3.6 in the EU. Most of that fall came before 2019; since then, it has barely changed in Spain (11.8% in 2019). Weighing less does not mean producing less: the rest of the economy has grown faster. How much each worker produces is analysed in the Productivity topic.",
        ),
        { fig: "ide1-europa-peso", code: "E1" },
        p(
          "España exportó en 2025 bienes por valor de 394.400 millones de euros. El 61,8 % fue a otros países de la UE. A Estados Unidos fueron 17.100 millones, el 4,3 % del total y el 11,3 % de lo que se vende fuera de la UE. En el conjunto de la UE, Estados Unidos recibe el 8,2 % de las exportaciones; en Italia, el 10,8 %; en Alemania, el 9,3 %, y en Francia, el 7,7 %. En 2019 recibía el 4,6 % de las exportaciones españolas.",
          "Spain exported goods worth 394.4 billion euros in 2025. 61.8% went to other EU countries. 17.1 billion went to the United States, 4.3% of the total and 11.3% of what is sold outside the EU. In the EU as a whole, the United States takes 8.2% of exports; in Italy, 10.8%; in Germany, 9.3%, and in France, 7.7%. In 2019 it took 4.6% of Spain's exports.",
        ),
        { fig: "ide2-europa-eeuu", code: "E2" },

        { h: { es: "La ficha: el plan de respuesta a los aranceles de Estados Unidos", en: "Policy file: the response plan to US tariffs" }, id: "ficha-aranceles" },
        { steps: [
          {
            title: { es: "Qué es.", en: "What it is." },
            text: {
              es: "El Real Decreto-ley 4/2025 aprobó medidas de apoyo a las empresas afectadas por los aranceles que anunció Estados Unidos en 2025: una línea de avales del Estado de hasta 5.000 millones de euros para que los bancos y el ICO les presten, un límite mayor para las operaciones del Fondo para la Internacionalización de la Empresa (FIEM, de 500 a 700 millones) y para los seguros de exportación que CESCE emite por cuenta del Estado (de 9.000 a 15.000 millones). Según la exposición de motivos, el plan moviliza 14.100 millones, 7.400 de ellos de nueva financiación.",
              en: "Royal Decree-law 4/2025 approved support measures for companies hit by the tariffs the United States announced in 2025: a line of state guarantees of up to 5 billion euros so that banks and ICO, Spain's official credit institute, lend to them, a higher ceiling for operations of the Business Internationalisation Fund (FIEM, from 500 to 700 million) and for the export insurance that CESCE, Spain's export credit agency, issues on behalf of the State (from 9 to 15 billion). According to its preamble, the plan mobilises 14.1 billion, 7.4 billion of it in new funding.",
            },
          },
          {
            title: { es: "Quién y cuándo.", en: "Who and when." },
            text: {
              es: "Lo aprobó el Gobierno el 8 de abril de 2025, entró en vigor al día siguiente y el Congreso lo convalidó en mayo de 2025. Los avales se pueden conceder hasta el 30 de junio de 2026, un plazo que el Consejo de Ministros puede ampliar.",
              en: "The Government approved it on 8 April 2025, it came into force the following day and Congress validated it in May 2025. The guarantees can be granted until 30 June 2026, a deadline the Council of Ministers can extend.",
            },
          },
          {
            title: { es: "Qué debería pasar.", en: "What should happen." },
            text: {
              es: "Que las empresas que venden a Estados Unidos, o que son proveedoras de las que lo hacen, no se queden sin liquidez y puedan buscar otros mercados.",
              en: "Companies that sell to the United States, or supply those that do, should not run short of liquidity and should be able to look for other markets.",
            },
          },
          {
            title: { es: "Con qué lo comparamos.", en: "What we compare it with." },
            text: {
              es: "Con las exportaciones de bienes a Estados Unidos y al resto del mundo en los mismos meses del año anterior, según Eurostat.",
              en: "With goods exports to the United States and to the rest of the world in the same months of the previous year, according to Eurostat.",
            },
          },
        ] },
        p(
          "De enero a octubre de 2026, España vendió a Estados Unidos bienes por 15.160 millones de euros, un 6,1 % más que en los mismos meses de 2025, mientras el total de sus exportaciones creció un 3,8 %. Estados Unidos pasó del 4,3 % al 4,4 % de lo exportado. Estos datos no miden el efecto del plan: no dicen cuántas empresas han usado los avales ni qué habría pasado sin ellos, y las cifras en euros también suben con los precios. El propio real decreto-ley preveía un impacto moderado en el conjunto de la economía, por el poco peso de Estados Unidos, y muy desigual entre sectores y territorios.",
          "From January to October 2026, Spain sold goods worth 15.16 billion euros to the United States, 6.1% more than in the same months of 2025, while its total exports grew by 3.8%. The United States went from 4.3% to 4.4% of exports. These figures do not measure the effect of the plan: they do not say how many companies have used the guarantees or what would have happened without them, and figures in euros also rise with prices. The royal decree-law itself expected a moderate impact on the economy as a whole, because of the small weight of the United States, and a very uneven one across sectors and regions.",
        ),
      ],
    },
    dentro: {
      lede: {
        es: "La industria se concentra en el valle del Ebro y en el norte, y pesa muy poco en las islas. Desde 2019, la producción ha crecido en unas comunidades y caído en otras, y en el conjunto de España está donde estaba, mejor que en los grandes países industriales de Europa.",
        en: "Industry is concentrated in the Ebro valley and the north, and weighs very little on the islands. Since 2019, output has grown in some regions and fallen in others, and in Spain as a whole it is where it was, better than in Europe's big industrial countries.",
      },
      body: [
        p(
          "En Navarra, la industria manufacturera genera el 25,4 % del valor añadido; en La Rioja, el 21,9 %; en el País Vasco, el 19,7 %, y en Aragón, el 17,8 %. En el otro extremo están Baleares (2,4 %), Canarias (2,8 %), Madrid (5,5 %) y Andalucía (7,7 %). Por tamaño, Cataluña genera el 24,9 % del valor añadido manufacturero de España, la Comunidad Valenciana el 11,0 %, el País Vasco el 9,5 % y Madrid el 9,4 %. Desde 2000, el peso de la industria ha bajado en todas las comunidades, y más en Cataluña (de 24,9 % a 15,3 %), el País Vasco (de 28,8 % a 19,7 %) y la Comunidad Valenciana (de 21,2 % a 13,8 %).",
          "In Navarre, manufacturing generates 25.4% of value added; in La Rioja, 21.9%; in the Basque Country, 19.7%, and in Aragon, 17.8%. At the other end are the Balearic Islands (2.4%), the Canary Islands (2.8%), Madrid (5.5%) and Andalusia (7.7%). By size, Catalonia generates 24.9% of Spain's manufacturing value added, the Valencian Community 11.0%, the Basque Country 9.5% and Madrid 9.4%. Since 2000, industry's weight has fallen in every region, most in Catalonia (from 24.9% to 15.3%), the Basque Country (from 28.8% to 19.7%) and the Valencian Community (from 21.2% to 13.8%).",
        ),
        { fig: "idd1-comunidades-peso", code: "D1" },
        p(
          "En 2025, la industria manufacturera española produjo un 0,3 % menos que en 2019, según Eurostat. En la UE produjo un 2,7 % más, pero con grandes diferencias: Polonia, un 27,5 % más; Francia, un 3,8 % menos; Italia, un 6,1 % menos, y Alemania, un 11,3 % menos. Dentro de España, en 2025 se fabricaron un 4,5 % más bienes de consumo que en 2019 y un 3,6 % menos bienes intermedios, los que usan otras empresas. De enero a octubre de 2026, la producción industrial ha crecido un 1,1 % frente a los mismos meses de 2025.",
          "In 2025, Spanish manufacturing produced 0.3% less than in 2019, according to Eurostat. In the EU it produced 2.7% more, but with large differences: Poland, 27.5% more; France, 3.8% less; Italy, 6.1% less, and Germany, 11.3% less. Within Spain, 4.5% more consumer goods were made in 2025 than in 2019 and 3.6% fewer intermediate goods, those used by other companies. From January to October 2026, industrial output has grown by 1.1% compared with the same months of 2025.",
        ),
        p(
          "Por comunidades, la producción industrial creció entre 2019 y 2025 en siete de las 17, sobre todo en Extremadura (10,3 %), Aragón (6,8 %) y Madrid (6,7 %), y cayó en diez, más en La Rioja (10,7 %), Cantabria (8,4 %) y el País Vasco (7,9 %). Este índice incluye la producción de electricidad, que en algunas comunidades pesa mucho, y una fábrica grande que abre o cierra puede moverlo en una comunidad pequeña.",
          "By region, industrial output grew between 2019 and 2025 in seven of the 17, above all in Extremadura (10.3%), Aragon (6.8%) and Madrid (6.7%), and fell in ten, most in La Rioja (10.7%), Cantabria (8.4%) and the Basque Country (7.9%). This index includes electricity generation, which weighs heavily in some regions, and one large factory opening or closing can move it in a small region.",
        ),
        { fig: "idd2-comunidades-produccion", code: "D2" },
      ],
    },
    tiempo: {
      lede: {
        es: "En dos décadas, España ha cambiado lo que vende: pesan menos los coches y la maquinaria, y más los alimentos y los productos químicos. Y desde la pandemia, sus exportaciones crecen en euros porque lo que vende es más caro, no porque venda más.",
        en: "In two decades, Spain has changed what it sells: cars and machinery weigh less, and food and chemicals more. And since the pandemic, its exports have grown in euros because what it sells is more expensive, not because it sells more.",
      },
      body: [
        p(
          "Las exportaciones de bienes de España pasaron de 132.900 millones de euros en 2002 a 394.400 millones en 2025. En ese tiempo, la maquinaria y el material de transporte, donde están los automóviles y sus piezas, siguen siendo el primer grupo, pero han pasado del 40,4 % al 29,2 % del total. Han ganado peso los alimentos, bebidas y tabaco (del 13,9 % al 17,5 %) y los productos químicos, entre ellos los medicamentos (del 10,8 % al 15,9 %). Los combustibles y la energía han pasado del 3,0 % al 6,3 %.",
          "Spain's goods exports went from 132.9 billion euros in 2002 to 394.4 billion in 2025. Over that period, machinery and transport equipment, which includes cars and car parts, remains the largest group, but it has fallen from 40.4% to 29.2% of the total. Food, drinks and tobacco (from 13.9% to 17.5%) and chemicals, including medicines (from 10.8% to 15.9%), have gained weight. Fuels and energy have gone from 3.0% to 6.3%.",
        ),
        { fig: "idt1-composicion", code: "T1" },
        p(
          "Desde 2019, el valor de las exportaciones de bienes ha crecido un 32,2 %, pero su volumen ha bajado un 5,5 %: lo que ha subido es el valor unitario, una aproximación al precio, un 41,7 %. La caída del volumen es mayor en la maquinaria y el material de transporte (14,3 %) y en las otras manufacturas (13,1 %), y también bajan los alimentos (4,5 %), cuyo valor unitario ha subido un 54,7 %. Crecen en volumen los productos químicos (18,4 %) y los combustibles (17,2 %). El volumen exportado más alto desde 2015 fue el de 2017.",
          "Since 2019, the value of goods exports has grown by 32.2%, but their volume has fallen by 5.5%: what has risen is the unit value, an approximation of price, by 41.7%. The fall in volume is largest in machinery and transport equipment (14.3%) and in other manufactured goods (13.1%), and food also falls (4.5%), with its unit value up 54.7%. Chemicals (18.4%) and fuels (17.2%) grow in volume. The highest volume exported since 2015 was in 2017.",
        ),
        { fig: "idt2-volumen-precio", code: "T2" },
        p(
          "Lo que no dicen estos datos. El peso de la industria en el valor añadido no dice si produce más o menos, solo si crece más o menos que el resto de la economía. Las exportaciones de bienes no incluyen los servicios, como el turismo o la consultoría, ni dicen qué parte de lo exportado se fabricó con piezas importadas. El valor unitario es una aproximación al precio: sube también si se venden productos más caros, y no se puede separar del todo una cosa de otra. Las exportaciones por comunidad no se han podido incluir porque su fuente oficial (DataComex) exige registro. Y nada de esto permite atribuir los cambios a un gobierno: la industria depende de los precios de la energía, de la demanda europea, de las decisiones de las multinacionales y de la política comercial de otros países.",
          "What this data does not say. Industry's weight in value added does not say whether it produces more or less, only whether it grows more or less than the rest of the economy. Goods exports do not include services, such as tourism or consultancy, nor do they say how much of what is exported was made with imported parts. Unit value is an approximation of price: it also rises if more expensive products are sold, and the two cannot be fully separated. Exports by region could not be included because their official source (DataComex) requires registration. And none of this allows the changes to be attributed to a government: industry depends on energy prices, European demand, the decisions of multinationals and other countries' trade policy.",
        ),
        { see: { es: "Productividad y empresa: por qué España crece pero no converge", en: "Productivity and business: why Spain grows but does not catch up" }, href: "/productividad/" },
      ],
    },
  },
  sources: [
    { name: "Real Decreto-ley 4/2025, de 8 de abril, de medidas urgentes de respuesta a la amenaza arancelaria y de relanzamiento comercial", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2025-7093" },
  ],
};

export default theme;
