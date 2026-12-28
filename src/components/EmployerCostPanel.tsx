import { Building2, UserCheck } from 'lucide-react';
import { EMPLOYER_ATEP_SECTORS, SEGURIDAD_SOCIAL_2027 } from '../fiscal/data2027';
import type { EmployerSectorId, PayrollInput, PayrollResult } from '../fiscal/types';
import { formatEUR, formatPct } from '../utils/format';

interface EmployerCostPanelProps {
  input: PayrollInput;
  result: PayrollResult;
  onSectorChange: (sector: EmployerSectorId) => void;
  onToggleCeutaMelillaBonus: (enabled: boolean) => void;
}

export function EmployerCostPanel({
  input,
  result,
  onSectorChange,
  onToggleCeutaMelillaBonus,
}: EmployerCostPanelProps) {
  const { socialSecurity: ss, benefits } = result;

  const employerRateTotal =
    result.totalCompensationPackageAnnual > 0
      ? (ss.totalEmpresaAnual / result.totalCompensationPackageAnnual) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Sector & Context Controls */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Coste total empresa y cotizaciones sociales (2027)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Base mensual de cotización aplicada:{' '}
              <strong className="font-mono-num text-slate-800">
                {formatEUR(ss.baseMensualAplicada)}
              </strong>{' '}
              (máx. {formatEUR(SEGURIDAD_SOCIAL_2027.baseMaximaMensual)}/mes · fórmula +4,7 % RDL
              46/2026; proyecto de Orden 5.341,20 €).
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Sobrecoste patronal</div>
            <div className="font-mono-num text-lg font-bold text-amber-700">
              +{formatEUR(ss.totalEmpresaAnual)}/año ({formatPct(employerRateTotal, 1)})
            </div>
          </div>
        </div>

        {/* Sector Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 text-xs font-semibold text-slate-600">Sector (AT/EP):</span>
          {Object.values(EMPLOYER_ATEP_SECTORS).map((sec) => {
            const active = input.employerSector === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSectorChange(sec.id)}
                className={`h-8 rounded-lg px-3 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {sec.label.split(',')[0]} ({sec.rate.toFixed(2)} %)
              </button>
            );
          })}
        </div>

        {(input.regionId === 'ceuta' || input.regionId === 'melilla') && (
          <div className="mt-4 space-y-2">
            <label className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-950 cursor-pointer">
              <input
                type="checkbox"
                checked={input.applyCeutaMelillaEmployerBonus75}
                onChange={(e) => onToggleCeutaMelillaBonus(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              <span>
                <strong>
                  Bonificación empresarial 75 % en {result.region.name} (RDL 22/2026):
                </strong>{' '}
                bonifica el 75 % de CC, Desempleo, FOGASA y FP en{' '}
                <strong>contratos indefinidos</strong> (y sustitución por IT) de sectores
                cualificados.
              </span>
            </label>
            {input.applyCeutaMelillaEmployerBonus75 && input.contractType === 'temporal' && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                Tu contrato actual es <strong>temporal</strong>: la bonificación del 75 % (art. 31
                RDL 1/2023 mod. RDL 22/2026) solo aplica a contratos indefinidos (o sustitución IT),
                por lo que no se descuenta en esta simulación.
              </p>
            )}
          </div>
        )}
      </section>

      {/* SIDE-BY-SIDE: EMPLOYER VS WORKER */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* COLUMNA 1: EMPRESA */}
        <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Cotizaciones empresa</h3>
                <p className="text-xs text-slate-500">Pagadas aparte de tu salario bruto</p>
              </div>
            </div>
            <span className="font-mono-num rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
              +{formatPct(employerRateTotal, 1)}
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100 px-5 text-sm">
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Contingencias Comunes</div>
                <div className="text-xs text-slate-500">
                  {formatPct(ss.empresaCCRate)} sobre base
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.empresaCC)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.empresaCC / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Desempleo</div>
                <div className="text-xs text-slate-500">
                  {formatPct(ss.empresaDesempleoRate)} ({input.contractType})
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.empresaDesempleo)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.empresaDesempleo / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Accidentes de Trabajo (AT/EP)</div>
                <div className="text-xs text-slate-500">
                  Tarifa orientativa CNAE-2025 · {formatPct(ss.empresaATEPRate)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.empresaATEP)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.empresaATEP / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">MEI 2027 (empresa)</div>
                <div className="text-xs text-slate-500">{formatPct(ss.empresaMEIRate)}</div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.empresaMEI)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.empresaMEI / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Formación + FOGASA</div>
                <div className="text-xs text-slate-500">
                  FP {formatPct(ss.empresaFPRate)} + FOGASA {formatPct(ss.empresaFogasaRate)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.empresaFP + ss.empresaFogasa)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR((ss.empresaFP + ss.empresaFogasa) / 12)}/mes
                </div>
              </div>
            </div>

            {ss.empresaSolidaridad > 0 && (
              <div className="flex items-center justify-between py-3 text-amber-900">
                <div>
                  <div className="font-medium">Cuota Solidaridad 2027</div>
                  <div className="text-xs text-amber-700">
                    1,15 % / 1,25 % / 1,46 % sobre exceso
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-num font-semibold">
                    {formatEUR(ss.empresaSolidaridad)}
                  </div>
                  <div className="font-mono-num text-[11px]">
                    {formatEUR(ss.empresaSolidaridad / 12)}/mes
                  </div>
                </div>
              </div>
            )}

            {ss.empresaBonificacionCeutaMelilla > 0 && (
              <div className="flex items-center justify-between py-3 text-emerald-700">
                <div>
                  <div className="font-medium">− Bonificación Ceuta / Melilla (75 %)</div>
                  <div className="text-xs text-emerald-600">RDL 22/2026</div>
                </div>
                <div className="text-right">
                  <div className="font-mono-num font-semibold">
                    −{formatEUR(ss.empresaBonificacionCeutaMelilla)}
                  </div>
                  <div className="font-mono-num text-[11px]">
                    −{formatEUR(ss.empresaBonificacionCeutaMelilla / 12)}/mes
                  </div>
                </div>
              </div>
            )}

            {benefits.giftsIngresoACuentaEmpresa > 0 && (
              <div className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-slate-900">Ingreso a cuenta regalos</div>
                  <div className="text-xs text-slate-500">Asumido por la empresa</div>
                </div>
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(benefits.giftsIngresoACuentaEmpresa)}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-900 px-5 py-4 text-white">
            <div>
              <div className="text-xs text-slate-400">Total cotizaciones empresa</div>
              <div className="font-mono-num text-base font-bold text-amber-400">
                {formatEUR(ss.totalEmpresaAnual)} / año
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Mensual</div>
              <div className="font-mono-num text-sm font-semibold">
                {formatEUR(ss.totalEmpresaMensual)}
              </div>
            </div>
          </div>
        </section>

        {/* COLUMNA 2: TRABAJADOR */}
        <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Tus cotizaciones</h3>
                <p className="text-xs text-slate-500">
                  Descontadas en nómina · 100 % deducibles IRPF
                </p>
              </div>
            </div>
            <span className="font-mono-num rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
              {formatPct(ss.effectiveWorkerRate)}
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100 px-5 text-sm">
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Contingencias Comunes</div>
                <div className="text-xs text-slate-500">
                  {formatPct(ss.contingenciasComunesRate)} sobre base
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.contingenciasComunes)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.contingenciasComunes / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Desempleo</div>
                <div className="text-xs text-slate-500">
                  {formatPct(ss.desempleoRate)} sobre base
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.desempleo)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.desempleo / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">Formación Profesional</div>
                <div className="text-xs text-slate-500">
                  {formatPct(ss.formacionProfesionalRate)} sobre base
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.formacionProfesional)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.formacionProfesional / 12)}/mes
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900">MEI 2027 (trabajador)</div>
                <div className="text-xs text-slate-500">0,17 % sobre base</div>
              </div>
              <div className="text-right">
                <div className="font-mono-num font-semibold text-slate-900">
                  {formatEUR(ss.meiTrabajador)}
                </div>
                <div className="font-mono-num text-[11px] text-slate-400">
                  {formatEUR(ss.meiTrabajador / 12)}/mes
                </div>
              </div>
            </div>

            {ss.solidaridadTotalTrabajador > 0 && (
              <div className="flex items-center justify-between py-3 text-amber-900">
                <div>
                  <div className="font-medium">Cuota Solidaridad 2027</div>
                  <div className="text-xs text-amber-700">
                    0,23 % / 0,25 % / 0,29 % sobre exceso ({formatEUR(ss.excessMonthlyOverMax)}/mes)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-num font-semibold">
                    {formatEUR(ss.solidaridadTotalTrabajador)}
                  </div>
                  <div className="font-mono-num text-[11px]">
                    {formatEUR(ss.solidaridadTotalTrabajador / 12)}/mes
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-100 px-5 py-4">
            <div>
              <div className="text-xs text-slate-500">Total cotizaciones trabajador</div>
              <div className="font-mono-num text-base font-bold text-slate-900">
                {formatEUR(ss.totalTrabajadorAnual)} / año
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Mensual</div>
              <div className="font-mono-num text-sm font-bold text-slate-900">
                {formatEUR(ss.totalTrabajadorMesOrdinario)}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
