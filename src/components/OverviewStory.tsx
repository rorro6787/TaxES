import { ArrowRight, CreditCard, Info, Sparkles, TrendingDown } from 'lucide-react';
import type { PayrollInput, PayrollResult } from '../fiscal/types';
import { formatEUR, formatPct, formatSignedEUR } from '../utils/format';

interface OverviewStoryProps {
  input: PayrollInput;
  result: PayrollResult;
  onGoToTab: (tab: 'tramos' | 'coste_empresa' | 'comparador') => void;
  onToggleAeatMode: (useAeat: boolean) => void;
}

export function OverviewStory({ input, result, onGoToTab, onToggleAeatMode }: OverviewStoryProps) {
  const { irpf, socialSecurity: ss, benefits, region } = result;
  const isForal = region.regime === 'foral_pv' || region.regime === 'foral_navarra';

  const totalCost = Math.max(1, ss.costeTotalEmpresaAnual);
  const pctPocket = (result.netAnnual / totalCost) * 100;
  const pctIrpf = (irpf.cuotaLiquidaTotal / totalCost) * 100;
  const pctWorkerSS = (ss.totalTrabajadorAnual / totalCost) * 100;
  const pctEmployerSS = (ss.totalEmpresaAnual / totalCost) * 100;

  return (
    <div className="space-y-6">
      {/* 1. DISTRIBUCIÓN VISUAL DEL COSTE EMPRESA */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Distribución de cada 100 € que paga tu empresa
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Recibes el <strong className="text-emerald-700">{formatPct(pctPocket, 1)}</strong> del
              coste laboral total ({formatEUR(ss.costeTotalEmpresaAnual)}/año).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGoToTab('coste_empresa')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
          >
            Ver detalle coste empresa
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Stacked Bar */}
        <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${pctPocket}%` }}
            className="bg-emerald-500 transition-all duration-300"
            title={`Neto para ti: ${formatPct(pctPocket, 1)}`}
          />
          <div
            style={{ width: `${pctIrpf}%` }}
            className="bg-blue-600 transition-all duration-300"
            title={`IRPF: ${formatPct(pctIrpf, 1)}`}
          />
          <div
            style={{ width: `${pctWorkerSS}%` }}
            className="bg-amber-400 transition-all duration-300"
            title={`Tu Seguridad Social: ${formatPct(pctWorkerSS, 1)}`}
          />
          <div
            style={{ width: `${pctEmployerSS}%` }}
            className="bg-slate-400 transition-all duration-300"
            title={`SS Empresa: ${formatPct(pctEmployerSS, 1)}`}
          />
        </div>

        {/* 4 Aligned Legend Cells */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Neto para ti
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono-num text-sm font-bold text-slate-900">
                {formatPct(pctPocket, 1)}
              </span>
              <span className="font-mono-num text-xs text-slate-500">
                {formatEUR(result.netAnnual)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              IRPF
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono-num text-sm font-bold text-slate-900">
                {formatPct(pctIrpf, 1)}
              </span>
              <span className="font-mono-num text-xs text-slate-500">
                {formatEUR(irpf.cuotaLiquidaTotal)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Tu Seg. Social
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono-num text-sm font-bold text-slate-900">
                {formatPct(pctWorkerSS, 1)}
              </span>
              <span className="font-mono-num text-xs text-slate-500">
                {formatEUR(ss.totalTrabajadorAnual)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              SS Empresa
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono-num text-sm font-bold text-slate-900">
                {formatPct(pctEmployerSS, 1)}
              </span>
              <span className="font-mono-num text-xs text-slate-500">
                {formatEUR(ss.totalEmpresaAnual)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DESGLOSE CLARO DE LA NÓMINA (TABLA ESCANEABLE ANUAL Y MENSUAL) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Desglose de tu nómina</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Del salario bruto al neto en tu cuenta ({result.payFrequency} pagas · {region.name}).
            </p>
          </div>

          {!isForal && (
            <div className="inline-flex h-8 rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onToggleAeatMode(false)}
                className={`rounded-md px-2.5 font-semibold transition-all cursor-pointer ${
                  !input.useAeatWithholdingForMonthly
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                IRPF real ({region.shortName})
              </button>
              <button
                type="button"
                onClick={() => onToggleAeatMode(true)}
                className={`rounded-md px-2.5 font-semibold transition-all cursor-pointer ${
                  input.useAeatWithholdingForMonthly
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Retención AEAT
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-4 py-3 sm:px-6">Concepto</th>
                <th className="hidden px-4 py-3 text-right whitespace-nowrap sm:table-cell">
                  Tipo / Info
                </th>
                <th className="px-3 py-3 text-right whitespace-nowrap sm:px-4">Anual</th>
                <th className="px-4 py-3 text-right whitespace-nowrap sm:px-6">Mes normal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Bruto */}
              <tr className="bg-white">
                <td className="px-5 py-3.5 sm:px-6">
                  <div className="font-semibold text-slate-900">Salario bruto</div>
                  {(result.privatePlusResidenciaAnnual > 0 ||
                    benefits.totalCompanyExtraCostBeforeSS > 0) && (
                    <div className="mt-0.5 text-xs text-slate-500">
                      {result.privatePlusResidenciaAnnual > 0 &&
                        `Incluye +${formatEUR(result.privatePlusResidenciaAnnual)} Plus Residencia`}
                      {result.privatePlusResidenciaAnnual > 0 &&
                        benefits.totalCompanyExtraCostBeforeSS > 0 &&
                        ' · '}
                      {benefits.totalCompanyExtraCostBeforeSS > 0 &&
                        `Incluye +${formatEUR(benefits.totalCompanyExtraCostBeforeSS)} extras empresa`}
                    </div>
                  )}
                </td>
                <td className="hidden px-4 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap sm:table-cell">
                  100 %
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right font-bold text-slate-900 whitespace-nowrap sm:px-4">
                  {formatEUR(result.totalCompensationPackageAnnual)}
                </td>
                <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-slate-700 whitespace-nowrap sm:px-6">
                  {formatEUR(result.brutoMesOrdinario)}
                </td>
              </tr>

              {/* Seguridad Social */}
              <tr className="bg-white">
                <td className="px-5 py-3.5 sm:px-6">
                  <div className="font-medium text-slate-800">Seguridad Social trabajador</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {`CC, desempleo, FP y MEI 2027 (${formatPct(ss.meiTrabajadorRate)})`}
                    {ss.cappedAtMax && ' · Base topada + Solidaridad'}
                  </div>
                </td>
                <td className="font-mono-num hidden px-4 py-3.5 text-right text-xs font-semibold text-amber-700 whitespace-nowrap sm:table-cell">
                  {formatPct(ss.effectiveWorkerRate)}
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right font-semibold text-amber-700 whitespace-nowrap sm:px-4">
                  −{formatEUR(ss.totalTrabajadorAnual)}
                </td>
                <td className="font-mono-num px-4 py-3.5 text-right text-amber-700 whitespace-nowrap sm:px-6">
                  −{formatEUR(result.ssMesOrdinario)}
                </td>
              </tr>

              {/* IRPF Total */}
              <tr className="bg-white">
                <td className="px-5 py-3.5 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-800">IRPF ({region.name})</span>
                    <button
                      type="button"
                      onClick={() => onGoToTab('tramos')}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      Ver tramos →
                    </button>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {!isForal ? (
                      <>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-medium text-blue-700">
                          Estado {formatPct(irpf.tipoEfectivoEstatal)}
                        </span>
                        <span className="rounded bg-violet-50 px-1.5 py-0.5 font-medium text-violet-700">
                          {region.shortName} {formatPct(irpf.tipoEfectivoAutonomico)}
                        </span>
                      </>
                    ) : (
                      <span className="rounded bg-violet-50 px-1.5 py-0.5 font-medium text-violet-700">
                        100 % Hacienda Foral
                      </span>
                    )}
                    {irpf.deduccionCeutaMelillaLaPalma > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
                        <Sparkles className="h-3 w-3" />
                        −60 % (−{formatEUR(irpf.deduccionCeutaMelillaLaPalma)})
                      </span>
                    )}
                    {irpf.deduccionSmi2027 > 0 && (
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 font-medium text-sky-700">
                        Deducción SMI (−{formatEUR(irpf.deduccionSmi2027)})
                      </span>
                    )}
                  </div>
                </td>
                <td className="font-mono-num hidden px-4 py-3.5 text-right text-xs font-semibold text-blue-700 whitespace-nowrap sm:table-cell">
                  {formatPct(irpf.tipoEfectivoTotal)}
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right font-semibold text-blue-700 whitespace-nowrap sm:px-4">
                  −{formatEUR(irpf.cuotaLiquidaTotal)}
                </td>
                <td className="font-mono-num px-4 py-3.5 text-right text-blue-700 whitespace-nowrap sm:px-6">
                  −{formatEUR(result.irpfMesOrdinario)}
                </td>
              </tr>

              {/* Neto Final */}
              <tr className="bg-emerald-50/60">
                <td className="px-5 py-4 sm:px-6">
                  <div className="font-bold text-emerald-950">Salario neto</div>
                  <div className="mt-0.5 text-xs text-emerald-800/80">
                    {result.inKindAnnual > 0
                      ? `Incluye ${formatEUR(result.inKindAnnual / 12)}/mes en tarjetas/vales`
                      : 'Importe líquido en cuenta bancaria'}
                  </div>
                </td>
                <td className="font-mono-num hidden px-4 py-4 text-right text-xs font-bold text-emerald-800 whitespace-nowrap sm:table-cell">
                  {formatPct(
                    result.totalCompensationPackageAnnual > 0
                      ? (result.netAnnual / result.totalCompensationPackageAnnual) * 100
                      : 0,
                    1
                  )}
                </td>
                <td className="font-mono-num px-3 py-4 text-right text-sm font-bold text-emerald-800 whitespace-nowrap sm:px-4 sm:text-base">
                  {formatEUR(result.netAnnual)}
                </td>
                <td className="font-mono-num px-4 py-4 text-right text-sm font-bold text-emerald-800 whitespace-nowrap sm:px-6 sm:text-base">
                  {formatEUR(result.netoMesOrdinario)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Nota de ajuste en la Declaración de la Renta (si aplica) */}
        {!isForal && Math.abs(irpf.diferenciaDeclaracionRenta) >= 1 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-600 sm:px-6">
            Diferencia estimada en la Declaración de la Renta frente a retención estándar AEAT:{' '}
            <strong className="font-mono-num text-slate-900">
              {irpf.diferenciaDeclaracionRenta < 0
                ? `${formatEUR(Math.abs(irpf.diferenciaDeclaracionRenta))} a devolver`
                : `${formatEUR(irpf.diferenciaDeclaracionRenta)} a pagar`}
            </strong>{' '}
            ({formatSignedEUR(irpf.diferenciaDeclaracionRenta)}).
          </div>
        )}
      </section>

      {/* 3. COMPARATIVA 14 PAGAS (SOLO SI 14 PAGAS) */}
      {result.payFrequency === 14 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Desglose de tus 14 pagas</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Las 2 pagas extra (junio y diciembre) salen más altas porque la Seguridad Social se
              cotiza prorrateada en los 12 meses ordinarios (0 € SS en la extra, solo IRPF).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold text-slate-500">Mes normal (×10 meses)</div>
              <div className="font-mono-num mt-1.5 text-xl font-bold text-slate-900">
                {formatEUR(result.netoMesOrdinario)}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                IRPF −{formatEUR(result.irpfMesOrdinario)} · SS −{formatEUR(result.ssMesOrdinario)}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-xs font-semibold text-emerald-800">Cada paga extra (×2)</div>
              <div className="font-mono-num mt-1.5 text-xl font-bold text-emerald-800">
                {formatEUR(result.netoPagaExtra)}
              </div>
              <div className="mt-1 text-xs text-emerald-800/80">
                IRPF −{formatEUR(result.irpfPagaExtra)} · 0 € Seguridad Social
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-white">
              <div className="text-xs font-semibold text-emerald-400">
                Junio y Diciembre (juntas)
              </div>
              <div className="font-mono-num mt-1.5 text-xl font-bold">
                {formatEUR(result.netoMesConExtra)}
              </div>
              <div className="mt-1 text-xs text-slate-300">Nómina ordinaria + paga extra</div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <p>
              <strong className="font-semibold text-slate-800">Nota sobre tu nómina real:</strong>{' '}
              este cálculo asume 14 pagas brutas iguales (
              <span className="font-mono-num">bruto anual / 14</span>). Si tu convenio excluye
              pluses mensuales de las pagas extra (por ejemplo, la extra solo incluye salario base y
              antigüedad, sin plus de convenio, transporte o incentivos), el bruto de la extra será
              menor que el de un mes normal y su neto puede quedar igual o por debajo. En el caso de{' '}
              <strong className="font-medium text-slate-700">funcionarios públicos</strong> (régimen
              no modelado específicamente en este simulador general), además del recorte en sueldo
              base y trienios en las extras, las cuotas de MUFACE o Clases Pasivas sí se descuentan
              en 14 pagas.
            </p>
          </div>
        </section>
      )}

      {/* 4. RESUMEN DE BENEFICIOS Y RETRIBUCIÓN FLEXIBLE (SOLO SI ACTIVOS) */}
      {benefits.hasAnyBenefitOrExtra && (
        <section className="rounded-2xl border border-emerald-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Retribución flexible y extras activos
                </h2>
                <p className="text-xs text-slate-500">
                  Tratamiento fiscal en IRPF y Seguridad Social de cada concepto.
                </p>
              </div>
            </div>

            {benefits.flexIrpfSavingsAnnual > 0 && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-emerald-900 ring-1 ring-emerald-200">
                <TrendingDown className="h-4 w-4 text-emerald-600" />
                <div className="text-xs">
                  Ahorro IRPF:{' '}
                  <strong className="font-mono-num text-emerald-700">
                    {formatEUR(benefits.flexIrpfSavingsAnnual)}/año
                  </strong>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {benefits.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                    {item.flexMode && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.flexMode === 'company_extra'
                            ? 'bg-indigo-50 text-indigo-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.flexMode === 'company_extra' ? 'Extra empresa' : 'De tu bruto'}
                      </span>
                    )}
                    {item.exemptIrpf > 0 && item.taxableIrpf === 0 && (
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        Exento IRPF
                      </span>
                    )}
                    {item.exemptIrpf === 0 && (
                      <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                        Tributa IRPF
                      </span>
                    )}
                    {item.exemptIrpf > 0 && item.taxableIrpf > 0 && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                        Exento {formatEUR(item.exemptIrpf)} · Tributa {formatEUR(item.taxableIrpf)}
                      </span>
                    )}
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        item.exemptSS ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.exemptSS ? 'Sin SS' : 'Cotiza SS'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{item.note}</p>
                </div>
                <div className="font-mono-num shrink-0 text-sm font-bold text-slate-900">
                  {formatEUR(item.totalAnnual)}/año
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
