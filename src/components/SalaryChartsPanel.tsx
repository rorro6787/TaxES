import { useMemo, useState } from 'react';
import {
  Activity,
  Home,
  Info,
  MapPin,
  TrendingUp,
  Users,
} from 'lucide-react';
import { REGION_ORDER, REGIONS_2027 } from '../fiscal/data2027';
import {
  AEAT_TERRITORY_SALARIES_2025,
  AGE_GROUP_STATS_2027,
  calculateOecdConsumptionUnits,
  calculateSalaryPercentile,
  fitLogNormal,
  getCombinedBenchmark,
  getKeyPercentiles,
  logNormalPdf,
  REGION_SALARY_BENCHMARKS_2027,
  SPAIN_EPA_SALARY_2025,
  SPAIN_EQUIVALENT_NET_MEDIAN_2027,
  SPAIN_POVERTY_THRESHOLD_1ADULT_ECV,
  SPAIN_SALARY_BENCHMARK_2027,
  type SalaryAgeGroupId,
} from '../fiscal/salaryStats2027';
import type { PayrollInput, PayrollResult, RegionId } from '../fiscal/types';
import { formatEURInt, formatPct } from '../utils/format';
import { TruncateTooltip } from './TruncateTooltip';

interface SalaryChartsPanelProps {
  input: PayrollInput;
  result: PayrollResult;
  onSelectRegion: (id: RegionId) => void;
}

type ComparisonScope = 'spain' | 'region' | 'region_age';

export function SalaryChartsPanel({
  input,
  result,
  onSelectRegion,
}: SalaryChartsPanelProps) {
  const [scope, setScope] = useState<ComparisonScope>('region_age');
  const [ageGroup, setAgeGroup] = useState<SalaryAgeGroupId>('25_34');

  const gross = result.totalCompensationPackageAnnual;
  const region = result.region;

  const benchmark = useMemo(
    () => getCombinedBenchmark(scope, input.regionId, ageGroup),
    [scope, input.regionId, ageGroup]
  );

  const percentile = useMemo(
    () => calculateSalaryPercentile(gross, benchmark),
    [gross, benchmark]
  );

  const keyPercentiles = useMemo(
    () => getKeyPercentiles(benchmark, scope === 'spain'),
    [benchmark, scope]
  );

  const topPct = Math.max(0.1, 100 - percentile);
  const diffVsMedian = gross - benchmark.median;
  const diffVsMean = gross - benchmark.mean;

  const activeAgeObj =
    AGE_GROUP_STATS_2027.find((a) => a.id === ageGroup) ?? AGE_GROUP_STATS_2027[1];

  const scopeTitle =
    scope === 'spain'
      ? 'toda España'
      : scope === 'region'
        ? region.name
        : `${region.shortName} (${activeAgeObj.shortLabel} años)`;

  // --- SVG Bell Curve Geometry ---
  const chartGeom = useMemo(() => {
    const W = 760;
    const H = 250;
    const padL = 24;
    const padR = 24;
    const padT = 36;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const params = fitLogNormal(benchmark);
    const minX = 8000;
    const maxX = Math.max(85000, Math.ceil((Math.max(gross, benchmark.mean * 2.4) + 8000) / 10000) * 10000);

    const steps = 140;
    const points: { xVal: number; yVal: number }[] = [];
    let maxY = 0;

    for (let i = 0; i <= steps; i++) {
      const xVal = minX + ((maxX - minX) * i) / steps;
      const yVal = logNormalPdf(xVal, params);
      if (yVal > maxY) maxY = yVal;
      points.push({ xVal, yVal });
    }

    const toSvgX = (val: number) => {
      const clamped = Math.max(minX, Math.min(maxX, val));
      return padL + ((clamped - minX) / (maxX - minX)) * innerW;
    };

    const toSvgY = (density: number) => {
      if (maxY <= 0) return padT + innerH;
      return padT + innerH - (density / maxY) * innerH;
    };

    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.xVal).toFixed(1)} ${toSvgY(p.yVal).toFixed(1)}`)
      .join(' ');

    const baseY = padT + innerH;
    const fullAreaPath = `${linePath} L ${toSvgX(maxX).toFixed(1)} ${baseY} L ${toSvgX(minX).toFixed(1)} ${baseY} Z`;

    // Shaded area up to user's gross salary
    const clampedUser = Math.max(minX, Math.min(maxX, gross));
    const userPoints = points.filter((p) => p.xVal <= clampedUser);
    const userDensity = logNormalPdf(clampedUser, params);
    const userX = toSvgX(clampedUser);
    const userY = toSvgY(userDensity);

    let shadedPath = '';
    if (userPoints.length > 0) {
      const seg = userPoints
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.xVal).toFixed(1)} ${toSvgY(p.yVal).toFixed(1)}`)
        .join(' ');
      shadedPath = `${seg} L ${userX.toFixed(1)} ${userY.toFixed(1)} L ${userX.toFixed(1)} ${baseY} L ${toSvgX(minX).toFixed(1)} ${baseY} Z`;
    }

    // Generate clean X-axis ticks
    const tickStep = maxX <= 95000 ? 15000 : maxX <= 150000 ? 25000 : 40000;
    const ticks: number[] = [];
    for (let v = 15000; v <= maxX; v += tickStep) {
      ticks.push(v);
    }

    return {
      W,
      H,
      padT,
      baseY,
      linePath,
      fullAreaPath,
      shadedPath,
      userX,
      userY,
      medianX: toSvgX(benchmark.median),
      meanX: toSvgX(benchmark.mean),
      ticks,
      toSvgX,
    };
  }, [benchmark, gross]);

  // --- Bar Chart 1: Official INE EAES 2024 CCAA sorted by median (plus selected region if Ceuta/Melilla) ---
  const sortedRegions = useMemo(() => {
    const allOfficial = REGION_ORDER.filter(
      (id) => !REGION_SALARY_BENCHMARKS_2027[id].isEstimated
    )
      .map((id) => ({
        id,
        name: REGIONS_2027[id].shortName,
        fullName: REGIONS_2027[id].name,
        ...REGION_SALARY_BENCHMARKS_2027[id],
      }))
      .sort((a, b) => b.median - a.median);

    const pickedIds = new Set<RegionId>([
      allOfficial[0].id,
      allOfficial[1].id,
      allOfficial[2].id,
      allOfficial[3].id,
      input.regionId,
      allOfficial[allOfficial.length - 2].id,
      allOfficial[allOfficial.length - 1].id,
    ]);

    return REGION_ORDER.filter((id) => pickedIds.has(id))
      .map((id) => ({
        id,
        name: REGIONS_2027[id].shortName,
        fullName: REGIONS_2027[id].name,
        ...REGION_SALARY_BENCHMARKS_2027[id],
      }))
      .sort((a, b) => b.median - a.median);
  }, [input.regionId]);

  const maxAgeChartVal = Math.max(
    gross * 1.08,
    ...AGE_GROUP_STATS_2027.map((a) => a.mean * 1.15)
  );

  const maxRegionChartVal = Math.max(
    gross * 1.08,
    ...sortedRegions.map((r) => r.mean * 1.15)
  );

  // --- OECD Equivalent Household Net Income ---
  const oecdUnits = calculateOecdConsumptionUnits(
    input.familySituation,
    input.numChildren,
    input.ascendants65to74
  );
  const equivalentNet = result.netAnnual / oecdUnits;
  const eqRatioPct = (equivalentNet / SPAIN_EQUIVALENT_NET_MEDIAN_2027) * 100;

  const oecdParts: string[] = [];
  if (input.familySituation === 'casado_conyuge_sin_rentas') oecdParts.push('cónyuge sin rentas');
  if (input.numChildren > 0) {
    oecdParts.push(`${input.numChildren} ${input.numChildren === 1 ? 'hijo' : 'hijos'}`);
  }
  if (input.ascendants65to74 > 0) {
    oecdParts.push(
      `${input.ascendants65to74} ${input.ascendants65to74 === 1 ? 'ascendiente' : 'ascendientes'}`
    );
  }
  const oecdUnitsFormatted = oecdUnits.toFixed(1).replace('.', ',');

  return (
    <div className="space-y-6">
      {/* 1. HERO PERCENTILE & DISTRIBUTION CURVE CARD */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        {/* Controls Row: Scope + Age Group */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Tu percentil salarial en {scopeTitle}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Datos oficiales INE Estructura Salarial (EAES 2024, publicada mayo 2026) · Último
              dato EPA 2025 (nov. 2026): media{' '}
              <strong className="font-mono-num text-slate-700">
                {formatEURInt(SPAIN_EPA_SALARY_2025.annualMeanEq12)}
              </strong>{' '}
              ({SPAIN_EPA_SALARY_2025.monthlyMean.toLocaleString('es-ES')} €/mes) y mediana{' '}
              <strong className="font-mono-num text-slate-700">
                {formatEURInt(SPAIN_EPA_SALARY_2025.annualMedianEq12)}
              </strong>
              .
            </p>
          </div>

          {/* Scope Toggle */}
          <div className="no-scrollbar inline-flex max-w-full h-9 items-center overflow-x-auto rounded-xl bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setScope('spain')}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                scope === 'spain'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              España
            </button>
            <button
              type="button"
              onClick={() => setScope('region')}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                scope === 'region'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {region.shortName}
            </button>
            <button
              type="button"
              onClick={() => setScope('region_age')}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                scope === 'region_age'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {region.shortName} + Edad
            </button>
          </div>
        </div>

        {/* Age Group Selector (visible when region_age is active, or always handy to explore) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-slate-500">Tu edad:</span>
            {AGE_GROUP_STATS_2027.map((g) => {
              const active = ageGroup === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setAgeGroup(g.id);
                    if (scope !== 'region_age') setScope('region_age');
                  }}
                  className={`h-7 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active && scope === 'region_age'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {g.shortLabel}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            Top {formatPct(topPct, topPct < 10 ? 1 : 0)} en {scopeTitle}
          </span>
        </div>

        {/* Percentile Headline + 3 Benchmark Metrics */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Percentil {Math.round(percentile)}
            </div>
            <div className="mt-1.5 text-sm leading-snug text-slate-200">
              Con <strong className="font-mono-num text-white">{formatEURInt(gross)}</strong> brutos
              al año, superas aproximadamente al{' '}
              <strong className="font-mono-num text-emerald-400">
                {formatPct(percentile, 1)}
              </strong>{' '}
              de los asalariados en {scopeTitle}.
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                Mediana (P50){benchmark.isEstimated ? ' · est.' : ' · INE oficial'}
              </span>
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {formatEURInt(benchmark.median)}
            </div>
            <div
              className={`font-mono-num mt-0.5 text-xs font-semibold ${
                diffVsMedian >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {diffVsMedian >= 0 ? '+' : '−'}
              {formatEURInt(Math.abs(diffVsMedian))} vs tu salario
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                Media salarial
                {scope === 'spain' || (scope === 'region' && !benchmark.isEstimated)
                  ? ' · INE oficial'
                  : ' · est.'}
              </span>
              <span className="h-2 w-2 rounded-full bg-amber-500" />
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {formatEURInt(benchmark.mean)}
            </div>
            <div
              className={`font-mono-num mt-0.5 text-xs font-semibold ${
                diffVsMean >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {diffVsMean >= 0 ? '+' : '−'}
              {formatEURInt(Math.abs(diffVsMean))} vs tu salario
            </div>
          </div>
        </div>

        {scope !== 'spain' && benchmark.aeatMean2025 !== undefined && (
          <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-600">
            <strong>Nota {region.name}:</strong> la EAES del INE no desagrega Ceuta y Melilla de
            forma independiente. Referencia oficial AEAT 2025 (Mercado de Trabajo):{' '}
            <strong className="font-mono-num text-slate-800">
              {formatEURInt(benchmark.aeatMean2025)}
            </strong>{' '}
            frente a{' '}
            <span className="font-mono-num">
              {formatEURInt(AEAT_TERRITORY_SALARIES_2025.spainMean)}
            </span>{' '}
            de media nacional AEAT (escalado a base EAES para comparar).
          </p>
        )}

        {/* SVG DISTRIBUTION BELL CURVE */}
        <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/40 p-3 sm:p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">
              Curva de distribución salarial ({scopeTitle})
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Tu posición ({formatEURInt(gross)})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Mediana ({formatEURInt(benchmark.median)})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Media ({formatEURInt(benchmark.mean)})
              </span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
            className="h-auto w-full max-w-full overflow-hidden"
            role="img"
            aria-label={`Distribución salarial en ${scopeTitle}. Tu salario está en el percentil ${Math.round(percentile)}.`}
          >
            <defs>
              <linearGradient id="userAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.03" />
              </linearGradient>
              <linearGradient id="baseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal baseline */}
            <line
              x1="24"
              y1={chartGeom.baseY}
              x2={chartGeom.W - 24}
              y2={chartGeom.baseY}
              stroke="#cbd5e1"
              strokeWidth="1"
            />

            {/* Full curve fill */}
            <path d={chartGeom.fullAreaPath} fill="url(#baseAreaGrad)" />

            {/* Shaded area below user salary */}
            {chartGeom.shadedPath && (
              <path d={chartGeom.shadedPath} fill="url(#userAreaGrad)" />
            )}

            {/* Main distribution curve stroke */}
            <path
              d={chartGeom.linePath}
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Median dashed line */}
            <line
              x1={chartGeom.medianX}
              y1={chartGeom.padT + 10}
              x2={chartGeom.medianX}
              y2={chartGeom.baseY}
              stroke="#6366f1"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text
              x={chartGeom.medianX}
              y={chartGeom.padT + 4}
              textAnchor="middle"
              className="fill-indigo-600 text-[10px] font-semibold"
            >
              Mediana
            </text>

            {/* Mean dashed line (offset label slightly if close to median) */}
            <line
              x1={chartGeom.meanX}
              y1={chartGeom.padT + 22}
              x2={chartGeom.meanX}
              y2={chartGeom.baseY}
              stroke="#f59e0b"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text
              x={chartGeom.meanX + (Math.abs(chartGeom.meanX - chartGeom.medianX) < 38 ? 20 : 0)}
              y={chartGeom.padT + 17}
              textAnchor="middle"
              className="fill-amber-600 text-[10px] font-semibold"
            >
              Media
            </text>

            {/* User marker line & pin */}
            <line
              x1={chartGeom.userX}
              y1={chartGeom.padT - 8}
              x2={chartGeom.userX}
              y2={chartGeom.baseY}
              stroke="#059669"
              strokeWidth="2.5"
            />
            <circle
              cx={chartGeom.userX}
              cy={chartGeom.userY}
              r="5.5"
              fill="#059669"
              stroke="#ffffff"
              strokeWidth="2.5"
            />

            {/* User Pill Label */}
            <g transform={`translate(${Math.min(chartGeom.W - 62, Math.max(62, chartGeom.userX))}, 12)`}>
              <rect
                x="-46"
                y="-11"
                width="92"
                height="20"
                rx="6"
                fill="#0f172a"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                className="fill-emerald-400 text-[10px] font-bold"
              >
                TÚ · P{Math.round(percentile)}
              </text>
            </g>

            {/* X-axis ticks */}
            {chartGeom.ticks.map((val) => {
              const x = chartGeom.toSvgX(val);
              return (
                <g key={val}>
                  <line
                    x1={x}
                    y1={chartGeom.baseY}
                    x2={x}
                    y2={chartGeom.baseY + 5}
                    stroke="#94a3b8"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={chartGeom.baseY + 19}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-medium"
                  >
                    {Math.round(val / 1000)}k €
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Key Percentiles Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {keyPercentiles.map((kp) => {
            const reached = gross >= kp.value;
            return (
              <div
                key={kp.label}
                className={`rounded-xl border px-3 py-2 text-center transition-colors ${
                  reached
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-slate-100 bg-slate-50/60'
                }`}
              >
                <div
                  className={`text-[10px] font-bold uppercase ${
                    reached ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {kp.label}
                </div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-slate-900">
                  {formatEURInt(kp.value)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. TWO SIDE-BY-SIDE COMPARISON BAR CHARTS: BY AGE & BY REGION */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Chart A: By Age Group */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Salario medio oficial por franja de edad (INE EAES 2024)
              </h3>
              <p className="text-xs text-slate-500">
                Medias oficiales INE (Tabla 28201) y mediana estimada · Línea verde: tu bruto (
                {formatEURInt(gross)}).
              </p>
            </div>
            <Users className="h-4 w-4 text-slate-400 shrink-0" />
          </div>

          <div className="relative space-y-3.5">
            {AGE_GROUP_STATS_2027.map((item) => {
              const isSelected = item.id === ageGroup;
              const medianPct = Math.min(100, (item.median / maxAgeChartVal) * 100);
              const meanPct = Math.min(100, (item.mean / maxAgeChartVal) * 100);
              const userPct = Math.min(100, (gross / maxAgeChartVal) * 100);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAgeGroup(item.id);
                    setScope('region_age');
                  }}
                  className="block w-full text-left group cursor-pointer"
                >
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span
                      className={`font-semibold ${
                        isSelected ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                      {isSelected && (
                        <span className="ml-1.5 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Tu grupo
                        </span>
                      )}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500">
                      Mediana <strong className="text-slate-800">{formatEURInt(item.median)}</strong> · Media {formatEURInt(item.mean)}
                    </span>
                  </div>
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    {/* Mean bar (lighter background extension) */}
                    <div
                      style={{ width: `${meanPct}%` }}
                      className="absolute inset-y-0 left-0 rounded-full bg-amber-200/80"
                    />
                    {/* Median bar */}
                    <div
                      style={{ width: `${medianPct}%` }}
                      className={`absolute inset-y-0 left-0 rounded-full transition-all ${
                        isSelected ? 'bg-slate-900' : 'bg-indigo-500/80'
                      }`}
                    />
                    {/* User vertical marker */}
                    <div
                      style={{ left: `${userPct}%` }}
                      className="absolute inset-y-0 w-0.5 bg-emerald-600"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Chart B: By Comunidad Autónoma */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Mediana y media por Comunidad Autónoma (INE EAES 2024)
              </h3>
              <p className="text-xs text-slate-500">
                España oficial: {formatEURInt(SPAIN_SALARY_BENCHMARK_2027.median)} mediana ·{' '}
                {formatEURInt(SPAIN_SALARY_BENCHMARK_2027.mean)} media. Haz clic para cambiar CCAA.
              </p>
            </div>
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
          </div>

          <div className="space-y-3">
            {sortedRegions.map((item) => {
              const isSelected = item.id === input.regionId;
              const medianPct = Math.min(100, (item.median / maxRegionChartVal) * 100);
              const meanPct = Math.min(100, (item.mean / maxRegionChartVal) * 100);
              const userPct = Math.min(100, (gross / maxRegionChartVal) * 100);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRegion(item.id)}
                  className="block w-full text-left group cursor-pointer"
                >
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span
                      className={`font-semibold ${
                        isSelected ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'
                      }`}
                    >
                      {item.name}
                      {isSelected && (
                        <span className="ml-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Tu CCAA
                        </span>
                      )}
                      {item.isEstimated && (
                        <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          est. AEAT
                        </span>
                      )}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500">
                      Mediana <strong className="text-slate-800">{formatEURInt(item.median)}</strong> · Media {formatEURInt(item.mean)}
                    </span>
                  </div>
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${meanPct}%` }}
                      className="absolute inset-y-0 left-0 rounded-full bg-amber-200/80"
                    />
                    <div
                      style={{ width: `${medianPct}%` }}
                      className={`absolute inset-y-0 left-0 rounded-full transition-all ${
                        isSelected ? 'bg-emerald-600' : 'bg-slate-400'
                      }`}
                    />
                    <div
                      style={{ left: `${userPct}%` }}
                      className="absolute inset-y-0 w-0.5 bg-slate-900"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. CONTEXT CARD: HIJOS, VIVIENDA Y PATRIMONIO */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Info className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">
            ¿Influyen los hijos, las propiedades o el patrimonio en este gráfico?
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="text-xs font-bold text-slate-900">1. Percentil salarial (arriba)</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Mide solo tu <strong>salario bruto individual</strong> frente a otros trabajadores
              (INE EAES). Aquí <strong>no influyen</strong> hijos, vivienda ni patrimonio.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
            <div className="flex flex-nowrap items-center justify-between gap-2">
              <TruncateTooltip className="text-xs font-bold text-emerald-950">
                2. Nivel de vida (OCDE)
              </TruncateTooltip>
              <span className="font-mono-num shrink-0 whitespace-nowrap rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                {oecdUnitsFormatted} u.c.
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-950/80">
              {oecdParts.length > 0
                ? `Al dividir tu neto entre tus cargas (${oecdParts.join(' + ')}), tu `
                : 'Sin cargas familiares a tu cargo, tu '}
              <strong>renta neta equivalente</strong> es{' '}
              <strong className="font-mono-num text-emerald-900">
                {formatEURInt(equivalentNet)}/año
              </strong>{' '}
              ({formatPct(eqRatioPct, 0)} de la mediana oficial INE ECV de{' '}
              {formatEURInt(SPAIN_EQUIVALENT_NET_MEDIAN_2027)}; umbral de pobreza 1 adulto:{' '}
              {formatEURInt(SPAIN_POVERTY_THRESHOLD_1ADULT_ECV)}).
              {input.familySituation === 'casado_conyuge_con_rentas' &&
                ' Calculado solo sobre tu salario individual.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Home className="h-3.5 w-3.5 text-slate-500" />
              3. Patrimonio y vivienda
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Tener vivienda pagada, alquiler o ahorros cambia mucho tu capacidad económica real,
              pero se mide en otra estadística aparte (<em>Encuesta Financiera de las Familias</em>{' '}
              del Banco de España).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
