import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  Landmark,
  Layers,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import { AdvancedOptionsModal } from './components/AdvancedOptionsModal';
import { BasicSetupCard } from './components/BasicSetupCard';
import { BenefitsDrawer } from './components/BenefitsDrawer';
import { EmployerCostPanel } from './components/EmployerCostPanel';
import { FiscalGuide2027 } from './components/FiscalGuide2027';
import { Header } from './components/Header';
import { IrpfBracketsPanel } from './components/IrpfBracketsPanel';
import { OverviewStory } from './components/OverviewStory';
import { RegionComparator } from './components/RegionComparator';
import { SalaryChartsPanel } from './components/SalaryChartsPanel';
import { TruncateTooltip } from './components/TruncateTooltip';
import { calculatePayroll, compareAllRegions, createDefaultPayrollInput } from './fiscal/engine';
import type { PayrollInput, RegionId } from './fiscal/types';
import { formatEUR, formatPct } from './utils/format';
import { applyNativePageZoom, loadSavedZoom, saveZoom } from './utils/pageZoom';
import { applyTheme, loadInitialTheme, saveTheme, type ThemeMode } from './utils/theme';

type ResultTab = 'resumen' | 'graficos' | 'tramos' | 'coste_empresa' | 'comparador' | 'guia';

const RESULT_TABS: { id: ResultTab; label: string; icon: typeof ReceiptText }[] = [
  { id: 'resumen', label: 'Resumen', icon: ReceiptText },
  { id: 'graficos', label: 'Percentil', icon: Activity },
  { id: 'tramos', label: 'Tramos IRPF', icon: Layers },
  { id: 'coste_empresa', label: 'Coste empresa', icon: Building2 },
  { id: 'comparador', label: 'Comparar CCAA', icon: BarChart3 },
  { id: 'guia', label: 'Normativa', icon: BookOpen },
];

export default function App() {
  const [input, setInput] = useState<PayrollInput>(() => createDefaultPayrollInput());
  const [activeTab, setActiveTab] = useState<ResultTab>('resumen');
  const [benefitsOpen, setBenefitsOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [zoomPct, setZoomPct] = useState<number>(() => loadSavedZoom());
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const tabContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const applied = applyNativePageZoom(zoomPct);
    saveZoom(applied);
  }, [zoomPct]);

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    tabContentRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  const zoomFactor = zoomPct / 100;
  const effectiveWidth = viewport.width / zoomFactor;
  const effectiveHeight = viewport.height / zoomFactor;
  const isDesktopGrid = effectiveWidth >= 1024;
  const minSplitHeight = effectiveWidth >= 1260 ? 640 : 740;
  const useSplitScroll = isDesktopGrid && effectiveHeight >= minSplitHeight;

  const result = useMemo(() => calculatePayroll(input), [input]);

  const comparison = useMemo(
    () => compareAllRegions(input, result.grossAnnual),
    [input, result.grossAnnual]
  );

  const handleSelectRegion = (regionId: RegionId) => {
    setInput((prev) => ({
      ...prev,
      regionId,
      applyCeutaMelilla60: regionId === 'ceuta' || regionId === 'melilla',
      applyLaPalma60: regionId === 'canarias' ? prev.applyLaPalma60 : false,
    }));
    if (activeTab === 'guia') {
      setActiveTab('resumen');
    }
  };

  const handleReset = () => {
    setInput(createDefaultPayrollInput());
  };

  const keepPct =
    result.totalCompensationPackageAnnual > 0
      ? (result.netAnnual / result.totalCompensationPackageAnnual) * 100
      : 0;

  return (
    <div
      data-split-scroll={useSplitScroll ? 'true' : 'false'}
      className={`bg-slate-50 text-slate-900 flex flex-col ${
        useSplitScroll ? 'h-full overflow-hidden' : 'min-h-full overflow-x-clip'
      }`}
    >
      <Header
        region={result.region}
        zoomPct={zoomPct}
        onZoomChange={setZoomPct}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onReset={handleReset}
      />

      {/* WIDE RESPONSIVE SPLIT WORKSPACE */}
      <main
        className={`mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 ${
          useSplitScroll ? 'flex min-h-0 flex-col py-5' : ''
        }`}
      >
        <div
          className={`grid gap-6 ${
            isDesktopGrid
              ? effectiveWidth >= 1536
                ? 'grid-cols-[400px_minmax(0,1fr)]'
                : effectiveWidth >= 1280
                  ? 'grid-cols-[370px_minmax(0,1fr)]'
                  : 'grid-cols-[350px_minmax(0,1fr)]'
              : 'grid-cols-1'
          } ${useSplitScroll ? 'min-h-0 flex-1 items-stretch' : 'items-start'}`}
        >
          {/* LEFT COLUMN: INDEPENDENTLY SCROLLABLE CONFIGURATOR */}
          <aside
            className={useSplitScroll ? 'subtle-scrollbar h-full min-h-0 overflow-y-auto pr-1' : ''}
          >
            <BasicSetupCard
              input={input}
              benefitsBreakdown={result.benefits}
              solvedGrossAnnual={
                input.direction === 'neto_a_bruto' ? result.grossAnnual : undefined
              }
              onChange={setInput}
              onOpenBenefits={() => setBenefitsOpen(true)}
              onOpenAdvanced={() => setAdvancedOpen(true)}
            />
          </aside>

          {/* RIGHT COLUMN: LIVE KPI STRIP + LEVEL TABS + SCROLLABLE ACTIVE VIEW */}
          <section
            className={`@container flex min-w-0 flex-col gap-5 ${
              useSplitScroll ? 'h-full min-h-0' : ''
            }`}
          >
            {/* ALWAYS-VISIBLE 4-KPI SUMMARY BAR */}
            <div className="grid shrink-0 grid-cols-1 gap-3 @[480px]:grid-cols-2 @[820px]:grid-cols-4 2xl:gap-4">
              {/* KPI 1: Neto mensual (Hero) */}
              <div className="min-w-0 rounded-2xl bg-slate-900 p-4 text-white shadow-xs flex flex-col justify-between 2xl:p-5">
                <div className="flex flex-nowrap items-center justify-between gap-2">
                  <TruncateTooltip className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400 2xl:text-xs">
                    Neto mensual
                  </TruncateTooltip>
                  <Wallet className="h-4 w-4 text-emerald-400 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="font-mono-num text-2xl font-bold tracking-tight sm:text-[26px]">
                    {formatEUR(result.netoMesOrdinario)}
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {result.payFrequency === 14
                      ? `12 meses · Extra: ${formatEUR(result.netoPagaExtra)}`
                      : '12 pagas iguales al año'}
                  </p>
                </div>
              </div>

              {/* KPI 2: Neto anual */}
              <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs flex flex-col justify-between 2xl:p-5">
                <div className="flex flex-nowrap items-center justify-between gap-1.5">
                  <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-slate-500 2xl:text-xs">
                    Neto anual
                  </span>
                  <TruncateTooltip
                    align="right"
                    className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 2xl:px-2 2xl:text-[11px]"
                  >
                    {formatPct(keepPct, 1)} del bruto
                  </TruncateTooltip>
                </div>
                <div className="mt-3">
                  <div className="font-mono-num text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
                    {formatEUR(result.netAnnual)}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Bruto:{' '}
                    <span className="font-mono-num font-medium text-slate-700">
                      {formatEUR(result.totalCompensationPackageAnnual)}
                    </span>
                  </p>
                </div>
              </div>

              {/* KPI 3: IRPF + SS trabajador */}
              <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs flex flex-col justify-between 2xl:p-5">
                <div className="flex flex-nowrap items-center justify-between gap-2">
                  <TruncateTooltip className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 2xl:text-xs">
                    IRPF ({result.region.shortName})
                  </TruncateTooltip>
                  <Landmark className="h-4 w-4 text-blue-600 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="font-mono-num text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
                    {formatEUR(result.irpf.cuotaLiquidaTotal)}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Medio{' '}
                    <strong className="font-mono-num text-slate-800">
                      {formatPct(result.irpf.tipoEfectivoTotal)}
                    </strong>{' '}
                    · SS{' '}
                    <span className="font-mono-num">
                      {formatPct(result.socialSecurity.effectiveWorkerRate)}
                    </span>
                  </p>
                </div>
              </div>

              {/* KPI 4: Coste empresa */}
              <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs flex flex-col justify-between 2xl:p-5">
                <div className="flex flex-nowrap items-center justify-between gap-2">
                  <TruncateTooltip className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 2xl:text-xs">
                    Coste empresa
                  </TruncateTooltip>
                  <Building2 className="h-4 w-4 text-amber-600 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="font-mono-num text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
                    {formatEUR(result.socialSecurity.costeTotalEmpresaAnual)}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-mono-num font-medium text-slate-700">
                      {formatEUR(result.socialSecurity.costeTotalEmpresaMensual)}
                    </span>{' '}
                    / mes total
                  </p>
                </div>
              </div>
            </div>

            {/* UNIFORM, SINGLE-ROW TAB BAR (ALL TABS EXACTLY LEVEL) */}
            <div className="shrink-0 border-b border-slate-200">
              <nav
                aria-label="Secciones de resultados"
                className="no-scrollbar -mb-px flex items-center gap-0.5 overflow-x-auto xl:gap-1"
              >
                {RESULT_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-xs font-semibold transition-colors cursor-pointer lg:h-10 lg:px-2.5 xl:px-3.5 xl:text-[13px] ${
                        isActive
                          ? 'border-slate-900 text-slate-900'
                          : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 xl:h-4 xl:w-4 ${
                          isActive ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* ACTIVE TAB CONTENT */}
            <div
              ref={tabContentRef}
              className={`min-w-0 ${
                useSplitScroll ? 'subtle-scrollbar min-h-0 flex-1 overflow-y-auto pr-1.5 pb-1' : ''
              }`}
            >
              {activeTab === 'resumen' && (
                <OverviewStory
                  input={input}
                  result={result}
                  onGoToTab={(next) => setActiveTab(next)}
                  onToggleAeatMode={(useAeat) =>
                    setInput((prev) => ({ ...prev, useAeatWithholdingForMonthly: useAeat }))
                  }
                />
              )}

              {activeTab === 'graficos' && (
                <SalaryChartsPanel
                  input={input}
                  result={result}
                  onSelectRegion={handleSelectRegion}
                />
              )}

              {activeTab === 'tramos' && (
                <IrpfBracketsPanel result={result} childAlimonyAnnual={input.childAlimonyAnnual} />
              )}

              {activeTab === 'coste_empresa' && (
                <EmployerCostPanel
                  input={input}
                  result={result}
                  onSectorChange={(sector) =>
                    setInput((prev) => ({ ...prev, employerSector: sector }))
                  }
                  onToggleCeutaMelillaBonus={(enabled) =>
                    setInput((prev) => ({
                      ...prev,
                      applyCeutaMelillaEmployerBonus75: enabled,
                    }))
                  }
                />
              )}

              {activeTab === 'comparador' && (
                <RegionComparator
                  items={comparison}
                  selectedRegionId={input.regionId}
                  grossAnnual={result.grossAnnual}
                  onSelectRegion={handleSelectRegion}
                />
              )}

              {activeTab === 'guia' && <FiscalGuide2027 onSelectRegion={handleSelectRegion} />}
            </div>
          </section>
        </div>
      </main>

      {/* SLIDE-OVER DRAWER FOR BENEFITS & EXTRAS */}
      <BenefitsDrawer
        open={benefitsOpen}
        benefits={input.benefits}
        breakdown={result.benefits}
        onClose={() => setBenefitsOpen(false)}
        onChange={(nextBenefits) => setInput((prev) => ({ ...prev, benefits: nextBenefits }))}
      />

      {/* MODAL FORM FOR ADVANCED PERSONAL & EMPLOYER OPTIONS */}
      <AdvancedOptionsModal
        open={advancedOpen}
        input={input}
        onClose={() => setAdvancedOpen(false)}
        onChange={setInput}
      />

      <footer
        className={`shrink-0 border-t border-slate-200 bg-white ${
          useSplitScroll ? 'mt-0' : 'mt-10'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-1.5 px-4 py-4 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-8 lg:py-3">
          <span>
            <strong translate="no" className="notranslate font-semibold text-slate-700">
              TaxES 2027
            </strong>{' '}
            <a
              href={`https://github.com/rorro6787/TaxES/releases/tag/v${__APP_VERSION__}`}
              target="_blank"
              rel="noopener noreferrer"
              translate="no"
              title={`Ver release v${__APP_VERSION__} en GitHub`}
              className="notranslate font-mono text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-emerald-600 hover:underline"
            >
              v{__APP_VERSION__}
            </a>{' '}
            · Simulador salarial, IRPF estatal, autonómico, foral y Seguridad Social
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 sm:justify-end">
            <span>LIRPF · RDL 46/2026 (MEI 1 %) · RDL 38/2026 (SMI 18.004 €)</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <a
              href="https://rorro6787.github.io/TaxES/docs/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-700 underline-offset-2 hover:text-emerald-600 hover:underline"
            >
              Documentación
            </a>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <a
              href="https://github.com/rorro6787/TaxES/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              translate="no"
              title="Licencia GNU GPL-3.0-or-later"
              className="notranslate font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
            >
              GPL-3.0
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
