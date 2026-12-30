// Fuentes de los gráficos en inglés. El pipeline escribe el nombre, la tabla y la licencia de cada fuente en español;
// en la versión inglesa se traducen las descripciones y las licencias. Un nombre que no esté aquí se muestra tal cual:
// el nombre oficial de una estadística sigue siendo una cita válida.
import type { Lang } from "./i18n";

const EXACT: Record<string, string> = {
  // Nombres
  "Banco de España, Boletín Estadístico": "Bank of Spain, Statistical Bulletin",
  "CIS, barómetros mensuales": "CIS (Spain's public polling institute), monthly barometers",
  "Congreso de los Diputados, datos abiertos de votaciones": "Congress of Deputies, open data on votes",
  "Eurostat, Encuesta de Población Activa de la UE": "Eurostat, EU Labour Force Survey",
  "Eurostat, cuentas nacionales": "Eurostat, national accounts",
  "Eurostat, cuentas de las administraciones públicas": "Eurostat, government finance statistics",
  "Eurostat, encuesta de condiciones de vida (EU-SILC)": "Eurostat, Survey on Income and Living Conditions (EU-SILC)",
  "Eurostat, salarios mínimos mensuales": "Eurostat, monthly minimum wages",
  "Eurostat, precios de la electricidad para los hogares": "Eurostat, electricity prices for household consumers",
  "Eurostat, balances energéticos": "Eurostat, energy balances",
  "Eurostat, inventario de gases de efecto invernadero (AEMA)": "Eurostat, greenhouse gas inventory (EEA)",
  "Eurostat, estadísticas de población": "Eurostat, population statistics",
  "Eurostat, grados-día de calefacción y refrigeración": "Eurostat, heating and cooling degree days",
  "Eurostat, estadísticas de turismo": "Eurostat, tourism statistics",
  "Eurostat, balanza de pagos y cuentas nacionales": "Eurostat, balance of payments and national accounts",
  "INE, Movimientos Turísticos en Fronteras (FRONTUR)": "INE, Tourist Movements at Borders (FRONTUR)",
  "INE, Encuesta de Gasto Turístico (EGATUR)": "INE, Tourist Expenditure Survey (EGATUR)",
  "INE, Viviendas turísticas en España (estadística experimental)": "INE, Holiday lets in Spain (experimental statistic)",
  "MITECO, Inventario Nacional de Emisiones de GEI desagregado por comunidades autónomas": "MITECO (Ministry for the Ecological Transition), National Greenhouse Gas Inventory broken down by region",
  "MITECO, Boletín Hidrológico: histórico de embalses": "MITECO (Ministry for the Ecological Transition), Hydrological Bulletin: reservoir history",
  "Eurostat, estadísticas estructurales de empresas": "Eurostat, structural business statistics",
  "Eurostat, estadísticas de I+D": "Eurostat, R&D statistics",
  "Eurostat, brecha salarial de género": "Eurostat, gender pay gap",
  "INE, Encuesta Anual de Estructura Salarial": "INE, Annual Wage Structure Survey",
  "Eurostat, estadísticas de transporte": "Eurostat, transport statistics",
  "INE, Estadística de Transporte de Personas": "INE, Passenger Transport Statistics",
  "INE, Contabilidad Regional de España": "INE, Spanish Regional Accounts",
  "INE, Encuesta de Condiciones de Vida": "INE, Living Conditions Survey",
  "INE, Encuesta de Presupuestos Familiares": "INE, Household Budget Survey",
  "Eurostat, sistema europeo de estadísticas de protección social (SEEPROS)": "Eurostat, European system of integrated social protection statistics (ESSPROS)",
  "Eurostat, SEEPROS": "Eurostat, ESSPROS",
  "Generalitat de Catalunya, fianzas de alquiler depositadas en el INCASÒL": "Catalan government, rental deposits lodged with INCASÒL",
  "INE, Encuesta Trimestral de Coste Laboral": "INE, Quarterly Labour Cost Survey",
  "INE, Encuesta de Población Activa": "INE, Labour Force Survey (EPA)",
  "INE, Estadística Continua de Población": "INE, Continuous Population Statistics",
  "INE, Indicadores Demográficos Básicos": "INE, Basic Demographic Indicators",
  "INE, cifras oficiales de población (revisión del padrón)": "INE, official population figures (municipal register)",
  "INE, Índice de Precios de Vivienda": "INE, House Price Index",
  "INE, Índice de Precios de Consumo": "INE, Consumer Price Index",
  "INE, Padrón de Españoles Residentes en el Extranjero": "INE, Register of Spaniards Resident Abroad (PERE)",
  "INE, Proyecciones de Población 2026-2075": "INE, Population Projections 2026-2075",
  "Ministerio del Interior, Infoelectoral": "Ministry of the Interior, Infoelectoral",
  "SEPE, Estadística de empleo (paro registrado)": "SEPE (Spain's public employment service), Employment Statistics (registered unemployment)",
  "Seguridad Social, afiliados medios": "Social Security, average registered workers",
  "Wikipedia, artículos de cada elección general al Congreso": "Spanish Wikipedia, articles on each general election to Congress",
  "Ministerio de Sanidad, Sistema de Información sobre Listas de Espera del SNS (SISLE-SNS)": "Ministry of Health, National Health System Waiting List Information System (SISLE-SNS)",
  "Ministerio de Sanidad, Estadística de Gasto Sanitario Público": "Ministry of Health, Public Health Expenditure Statistics",
  "Resultados de 2023: Ministerio del Interior": "2023 results: Ministry of the Interior",
  "Resultados del 29N: Ministerio del Interior (provisionales)": "29 November results: Ministry of the Interior (provisional)",
  "Resultados: Ministerio del Interior": "Results: Ministry of the Interior",
  "Ministerio del Interior (resultados provisionales del 29N) e Infoelectoral (2023)": "Ministry of the Interior (provisional results of 29 November) and Infoelectoral (2023)",
  "Ministerio del Interior (resultados provisionales del 29N, por circunscripción) e Infoelectoral (2023)": "Ministry of the Interior (provisional results of 29 November, by constituency) and Infoelectoral (2023)",
  "Resultados de 2023: Infoelectoral": "2023 results: Infoelectoral",
  "Encuestas de 2023: Wikipedia": "2023 polls: Wikipedia",
  "Encuestas de 2023 y de 2026": "2023 and 2026 polls",
  "Presidentes del Gobierno (La Moncloa)": "Prime ministers (La Moncloa)",
  "Sector público": "Public sector",
  "Senado, cuadro de gobiernos autonómicos": "Senate, table of regional governments",
  "Zonas de mercado residencial tensionado": "Stressed residential market areas",
  "IGN, vía es-atlas (geometrías)": "IGN (National Geographic Institute), via es-atlas (boundaries)",
  "BOE, Real Decreto 806/2026 de convocatoria (diputados por circunscripción)": "BOE (official gazette), Royal Decree 806/2026 calling the election (deputies per constituency)",
  "BOE, Real Decreto 126/2026 (salario mínimo de 2026: 1.221 euros al mes en 14 pagas)": "BOE (official gazette), Royal Decree 126/2026 (2026 minimum wage: 1,221 euros a month in 14 payments)",
  "Comisión Europea, Cuadro de Indicadores de la Justicia en la UE 2026 (estudio de la CEPEJ)": "European Commission, 2026 EU Justice Scoreboard (CEPEJ study)",
  "CGPJ, Estadística Judicial": "CGPJ (General Council of the Judiciary), Judicial Statistics",
  // Conjuntos de datos
  "Gráfico 5": "Figure 5",
  "Gráficos 2, 10 y 13": "Figures 2, 10 and 13",
  "Series estadísticas: asuntos ingresados, resueltos y en trámite": "Statistical series: cases received, resolved and pending",
  "Series estadísticas de asuntos y series de características de los jueces 2006-2026": "Statistical series on cases and on the characteristics of judges, 2006-2026",
  "Tabla 6.2: demandantes parados por comunidad autónoma y provincia, noviembre de 2019, 2025 y 2026": "Table 6.2: unemployed job seekers by region and province, November 2019, 2025 and 2026",
  "Afiliados medios por provincia y régimen, noviembre de 2025 y 2026": "Average registered workers by province and scheme, November 2025 and 2026",
  "Pregunta sobre los tres principales problemas de España (marginales de cada barómetro)": "Question on Spain's three main problems (results tables of each barometer)",
  "Tabla de resultados del Congreso de los Diputados, 1977-2023": "Results table for the Congress of Deputies, 1977-2023",
  "Cifras oficiales de población a 1 de enero de 2025": "Official population figures on 1 January 2025",
  "Convalidación o derogación de reales decretos-leyes": "Validation or repeal of royal decree-laws",
  "Encuestas recopiladas con su enlace original": "Polls collected with a link to the original",
  "Estudios sobre la Economía Española 2026/24, cuadro 9": "Estudios sobre la Economía Española 2026/24, table 9",
  "Ficheros MUNI 02202307": "MUNI 02202307 files",
  "Edición 2026, serie 1990-2024": "2026 edition, 1990-2024 series",
  "BD-Embalses (reserva semanal de cada embalse)": "BD-Embalses (weekly reserve of each reservoir)",
  "Ficheros MUNI de cada elección general (fichero 07)": "MUNI files for each general election (file 07)",
  "Presidencias autonómicas": "Regional presidencies",
  "Indicadores resumen, situación a 31 de diciembre de cada año": "Summary indicators, position on 31 December each year",
  "Serie 2002-2024, gasto real (devengo)": "2002-2024 series, actual spending (accrual basis)",
  "Votaciones nominales del Pleno, XV legislatura": "Roll-call votes in the plenary, 15th parliament",
  "Votaciones nominales del Pleno, legislaturas X a XV": "Roll-call votes in the plenary, 10th to 15th parliaments",
  "rd_e_gerdfund, rd_e_gerdtot y rd_e_gerdreg": "rd_e_gerdfund, rd_e_gerdtot and rd_e_gerdreg",
  "Estructura de la generación por tecnologías, sistema eléctrico nacional, mensual": "Generation mix by technology, national electricity system, monthly",
  // Licencias
  "Reutilización libre citando la fuente": "Free reuse with attribution",
  "Cita de un estudio publicado": "Citation of a published study",
  "Reutilización libre citando la fuente (Decisión 2011/833/UE)": "Free reuse with attribution (Decision 2011/833/EU)",
  "Reutilización libre citando la fuente (Ley 37/2007)": "Free reuse with attribution (Law 37/2007)",
  "Reutilización libre citando la fuente (aviso legal del Congreso)": "Free reuse with attribution (Congress legal notice)",
  "Información pública (Ley 37/2007 de reutilización)": "Public information (Law 37/2007 on re-use)",
  "CC BY-SA 4.0 (tabla de Wikipedia); Información pública (Infoelectoral)": "CC BY-SA 4.0 (Wikipedia table); public information (Infoelectoral)",
  "Llicència oberta d'ús d'informació (Catalunya)": "Open information use licence (Catalonia)",
};

const RULES: [RegExp, (...m: string[]) => string][] = [
  [/^Tabla (\d+)$/, (_, n) => `Table ${n}`],
  [/^Cuadro (\S+)$/, (_, n) => `Table ${n}`],
  [/^Tablas (.+)$/, (_, list) => `Tables ${list.replace(/ y /g, " and ")}`],
  [/^RDL (\S+) \(derogado el (\S+)\)$/, (_, d, date) => `RDL ${d} (struck down on ${date})`],
  [/^(\S+) y (\S+)$/, (_, a, b) => `${a} and ${b}`],
];

/** Texto de una fuente (nombre, tabla o licencia) en el idioma de la página */
export function srcText(s: string | undefined, lang: Lang): string {
  if (!s || lang === "es") return s ?? "";
  if (s in EXACT) return EXACT[s];
  for (const [re, f] of RULES) {
    const m = s.match(re);
    if (m) return f(...m);
  }
  return s;
}
