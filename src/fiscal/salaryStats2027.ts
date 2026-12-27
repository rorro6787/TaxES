import type { FamilySituation, RegionId } from './types';

export type SalaryAgeGroupId = '18_24' | '25_34' | '35_44' | '45_54' | '55_plus';

export type SalaryComparisonScope = 'spain' | 'spain_age' | 'region' | 'region_age';

export interface SalaryBenchmark {
  mean: number;
  median: number;
  /** True when median or region figure is estimated (e.g. Ceuta/Melilla via AEAT or age-group median). */
  isEstimated?: boolean;
  /** Official AEAT 2025 raw average salary when INE EAES does not publish the territory separately. */
  aeatMean2025?: number;
}

export interface AgeGroupStats extends SalaryBenchmark {
  id: SalaryAgeGroupId;
  label: string;
  shortLabel: string;
  /** Official INE EAES 2024 mean is exact; median is estimated proportionally (INE only publishes mean by age). */
  medianIsEstimated: true;
}

/**
 * DATOS 100 % OFICIALES INE — Encuesta Anual de Estructura Salarial (EAES 2024, publicada en mayo de 2026).
 * Última estadística oficial definitiva con desglose completo por Comunidad Autónoma, percentiles y grupos de edad.
 */
export const SPAIN_SALARY_BENCHMARK_2027: SalaryBenchmark = {
  mean: 29540.26,
  median: 24497.17,
};

/**
 * Percentiles y moda oficiales exactos de España (INE EAES 2024, Tabla 28191, publicada mayo 2026).
 */
export const SPAIN_OFFICIAL_PERCENTILES_EAES_2024 = {
  p10: 12018.46,
  p25: 17457.47,
  p50: 24497.17,
  p75: 36969.61,
  p90: 52515.27,
  mode: 16520.18,
  referenceYear: 2024,
  publishedDate: 'mayo 2026',
} as const;

/**
 * Referencia más reciente agregada de España: INE Decil de Salarios del Empleo Principal (EPA 2025,
 * publicada en noviembre de 2026). Salarios brutos mensuales en 12 pagas y su equivalente anual (×12).
 */
export const SPAIN_EPA_SALARY_2025 = {
  monthlyMean: 2497.2,
  annualMeanEq12: 29966.4,
  monthlyMedian: 2092.4,
  annualMedianEq12: 25108.8,
  yoyMeanGrowthPct: 4.7,
  yoyMedianGrowthPct: 4.5,
  p30Monthly: 1639.1,
  p70Monthly: 2818.7,
  publishedDate: 'noviembre 2026',
} as const;

/**
 * Ratio nacional mediana/media oficial INE EAES 2024 (24.497,17 / 29.540,26 = 0,8292808).
 * Se usa exclusivamente para estimar la mediana por edad (ya que el INE solo publica la media por edad).
 */
const NATIONAL_MEDIAN_TO_MEAN_RATIO =
  SPAIN_SALARY_BENCHMARK_2027.median / SPAIN_SALARY_BENCHMARK_2027.mean;

/**
 * Ganancia media anual bruta OFICIAL por franja de edad en España (INE EAES 2024, Tabla 28201, publicada mayo 2026).
 * Nota metodológica: el INE publica oficialmente la media aritmética por grupo de edad, no la mediana individualizada;
 * la mediana mostrada en cada franja es una estimación proporcional sobre la media oficial INE.
 */
export const AGE_GROUP_STATS_2027: AgeGroupStats[] = [
  {
    id: '18_24',
    label: 'Menos de 25 años',
    shortLabel: '< 25',
    mean: 15135.59,
    median: Math.round(15135.59 * 0.89), // Menor asimetría en sueldos iniciales (concentrados cerca del SMI)
    isEstimated: true,
    medianIsEstimated: true,
  },
  {
    id: '25_34',
    label: '25 a 34 años',
    shortLabel: '25–34',
    mean: 25103.3,
    median: Math.round(25103.3 * 0.85),
    isEstimated: true,
    medianIsEstimated: true,
  },
  {
    id: '35_44',
    label: '35 a 44 años',
    shortLabel: '35–44',
    mean: 29533.45,
    median: Math.round(29533.45 * NATIONAL_MEDIAN_TO_MEAN_RATIO),
    isEstimated: true,
    medianIsEstimated: true,
  },
  {
    id: '45_54',
    label: '45 a 54 años',
    shortLabel: '45–54',
    mean: 32200.51,
    median: Math.round(32200.51 * 0.82),
    isEstimated: true,
    medianIsEstimated: true,
  },
  {
    id: '55_plus',
    label: '55 años o más',
    shortLabel: '55+',
    mean: 32036.58,
    median: Math.round(32036.58 * 0.81),
    isEstimated: true,
    medianIsEstimated: true,
  },
];

/**
 * Referencia oficial AEAT 2025 (Mercado de Trabajo y Pensiones en las Fuentes Tributarias)
 * para España, Ceuta y Melilla (el INE EAES no desagrega Ceuta y Melilla de forma independiente).
 */
export const AEAT_TERRITORY_SALARIES_2025 = {
  spainMean: 25830,
  ceutaMean: 26981,
  melillaMean: 25203,
} as const;

const CEUTA_EAES_EQ_MEAN = Math.round(
  SPAIN_SALARY_BENCHMARK_2027.mean *
    (AEAT_TERRITORY_SALARIES_2025.ceutaMean / AEAT_TERRITORY_SALARIES_2025.spainMean)
);
const MELILLA_EAES_EQ_MEAN = Math.round(
  SPAIN_SALARY_BENCHMARK_2027.mean *
    (AEAT_TERRITORY_SALARIES_2025.melillaMean / AEAT_TERRITORY_SALARIES_2025.spainMean)
);

/**
 * Media y mediana bruta anual OFICIAL por Comunidad Autónoma (INE EAES 2024, Tabla 28191, publicada mayo 2026).
 * Para Ceuta y Melilla (no desagregadas independientemente en EAES), se escala la ratio oficial de la
 * Estadística de Mercado de Trabajo AEAT 2025 (Ceuta 26.981 € / Melilla 25.203 € vs España 25.830 €)
 * y se marca explícitamente `isEstimated: true`.
 */
export const REGION_SALARY_BENCHMARKS_2027: Record<RegionId, SalaryBenchmark> = {
  pais_vasco: { mean: 35170.28, median: 31912.13 },
  madrid: { mean: 34410.01, median: 28038 },
  navarra: { mean: 32605.28, median: 29385.02 },
  cataluna: { mean: 31730, median: 27133 },
  ceuta: {
    mean: CEUTA_EAES_EQ_MEAN,
    median: Math.round(CEUTA_EAES_EQ_MEAN * NATIONAL_MEDIAN_TO_MEAN_RATIO),
    isEstimated: true,
    aeatMean2025: AEAT_TERRITORY_SALARIES_2025.ceutaMean,
  },
  baleares: { mean: 29075, median: 24962 },
  melilla: {
    mean: MELILLA_EAES_EQ_MEAN,
    median: Math.round(MELILLA_EAES_EQ_MEAN * NATIONAL_MEDIAN_TO_MEAN_RATIO),
    isEstimated: true,
    aeatMean2025: AEAT_TERRITORY_SALARIES_2025.melillaMean,
  },
  asturias: { mean: 28562, median: 24197 },
  aragon: { mean: 28062, median: 24936 },
  la_rioja: { mean: 27855.4, median: 24501 },
  cantabria: { mean: 27097, median: 23247 },
  valencia: { mean: 26817, median: 22652 },
  galicia: { mean: 26547, median: 22603 },
  murcia: { mean: 26349, median: 21672 },
  castilla_y_leon: { mean: 26177.28, median: 22566.96 },
  andalucia: { mean: 26090, median: 21557 },
  castilla_la_mancha: { mean: 26062.05, median: 22046 },
  canarias: { mean: 25120.38, median: 20632 },
  extremadura: { mean: 24979.44, median: 20905 },
};

/**
 * Combina la referencia nacional o autonómica con la franja de edad seleccionada.
 */
export function getCombinedBenchmark(
  scope: SalaryComparisonScope,
  regionId: RegionId,
  ageGroupId: SalaryAgeGroupId
): SalaryBenchmark {
  if (scope === 'spain') {
    return SPAIN_SALARY_BENCHMARK_2027;
  }

  const ageStats =
    AGE_GROUP_STATS_2027.find((a) => a.id === ageGroupId) ?? AGE_GROUP_STATS_2027[2];

  if (scope === 'spain_age') {
    return {
      mean: ageStats.mean,
      median: ageStats.median,
      isEstimated: ageStats.isEstimated,
    };
  }

  const regionStats = REGION_SALARY_BENCHMARKS_2027[regionId];
  if (scope === 'region') {
    return regionStats;
  }

  const medianFactor = ageStats.median / SPAIN_SALARY_BENCHMARK_2027.median;
  const meanFactor = ageStats.mean / SPAIN_SALARY_BENCHMARK_2027.mean;

  const median = Math.round(regionStats.median * medianFactor);
  const rawMean = Math.round(regionStats.mean * meanFactor);
  // Garantizamos que la media sea al menos un 4% superior a la mediana para mantener asimetría log-normal válida
  const mean = Math.max(rawMean, Math.round(median * 1.04));

  return { mean, median, isEstimated: true, aeatMean2025: regionStats.aeatMean2025 };
}

/**
 * Función de error erf(x) (aproximación Abramowitz & Stegun 7.1.26, precisión < 1.5e-7).
 */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export interface LogNormalParams {
  mu: number;
  sigma: number;
}

export function fitLogNormal(benchmark: SalaryBenchmark): LogNormalParams {
  const safeMedian = Math.max(1000, benchmark.median);
  const safeMean = Math.max(safeMedian * 1.03, benchmark.mean);
  const mu = Math.log(safeMedian);
  const sigma = Math.sqrt(2 * Math.log(safeMean / safeMedian));
  return { mu, sigma };
}

/**
 * Devuelve el percentil estimado (0,1 a 99,9) para un salario bruto dado mediante ajuste log-normal.
 */
export function calculateSalaryPercentile(
  grossAnnual: number,
  benchmark: SalaryBenchmark
): number {
  if (grossAnnual <= 0) return 0;
  const { mu, sigma } = fitLogNormal(benchmark);
  const z = (Math.log(grossAnnual) - mu) / sigma;
  const pct = normalCdf(z) * 100;
  return Math.max(0.1, Math.min(99.9, pct));
}

/**
 * Densidad de probabilidad log-normal en un punto x (para dibujar la curva).
 */
export function logNormalPdf(x: number, params: LogNormalParams): number {
  if (x <= 0) return 0;
  const { mu, sigma } = params;
  const z = (Math.log(x) - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (x * sigma * Math.sqrt(2 * Math.PI));
}

/**
 * Cuantiles clave (P10, P25, P50, P75, P90, P95).
 * Cuando el ámbito es toda España (`useOfficialSpainPercentiles = true`), P10, P25, P50, P75 y P90
 * son los valores OFICIALES EXACTOS publicados por el INE (EAES 2024, Tabla 28191).
 */
export function getKeyPercentiles(
  benchmark: SalaryBenchmark,
  useOfficialSpainPercentiles = false
) {
  const { mu, sigma } = fitLogNormal(benchmark);
  const q = (z: number) => Math.round(Math.exp(mu + sigma * z));

  if (useOfficialSpainPercentiles) {
    const off = SPAIN_OFFICIAL_PERCENTILES_EAES_2024;
    return [
      { label: 'P10', pct: 10, value: Math.round(off.p10), official: true },
      { label: 'P25', pct: 25, value: Math.round(off.p25), official: true },
      { label: 'P50 (Mediana)', pct: 50, value: Math.round(off.p50), official: true },
      { label: 'P75', pct: 75, value: Math.round(off.p75), official: true },
      { label: 'P90', pct: 90, value: Math.round(off.p90), official: true },
      { label: 'P95 (est.)', pct: 95, value: q(1.6449), official: false },
    ];
  }

  return [
    { label: 'P10 (est.)', pct: 10, value: q(-1.2816), official: false },
    { label: 'P25 (est.)', pct: 25, value: q(-0.6745), official: false },
    {
      label: 'P50 (Mediana)',
      pct: 50,
      value: Math.round(benchmark.median),
      official: !benchmark.isEstimated,
    },
    { label: 'P75 (est.)', pct: 75, value: q(0.6745), official: false },
    { label: 'P90 (est.)', pct: 90, value: q(1.2816), official: false },
    { label: 'P95 (est.)', pct: 95, value: q(1.6449), official: false },
  ];
}

/**
 * Calcula las unidades de consumo según la escala OCDE modificada (INE ECV):
 * 1,0 primer adulto + 0,5 segundo adulto (>= 14 años) + 0,3 por cada hijo menor de 14 años.
 */
export function calculateOecdConsumptionUnits(
  familySituation: FamilySituation,
  numChildren: number,
  ascendants = 0
): number {
  const hasDependentSpouse = familySituation === 'casado_conyuge_sin_rentas';
  return (
    1 +
    (hasDependentSpouse ? 0.5 : 0) +
    Math.max(0, numChildren) * 0.3 +
    Math.max(0, ascendants) * 0.5
  );
}

/**
 * Renta neta mediana equivalente por unidad de consumo en España (INE Encuesta de Condiciones de Vida,
 * último dato definitivo publicado en 2026: mediana 20.367 €, umbral de riesgo de pobreza 1 adulto 12.220,4 €,
 * media por unidad de consumo 22.943 €).
 */
export const SPAIN_EQUIVALENT_NET_MEDIAN_2027 = 20367;
export const SPAIN_EQUIVALENT_NET_MEAN_ECV = 22943;
export const SPAIN_POVERTY_THRESHOLD_1ADULT_ECV = 12220.4;
