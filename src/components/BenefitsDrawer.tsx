import { useEffect } from 'react';
import {
  AlertTriangle,
  Award,
  Baby,
  Car,
  Gift,
  GraduationCap,
  HeartPulse,
  Laptop,
  Plane,
  RotateCcw,
  Sparkles,
  TrainFront,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import { createDefaultBenefitsInput, getFlexItemMode } from '../fiscal/engine';
import type {
  BenefitsAndExtrasInput,
  BenefitsBreakdown,
  FlexBenefitId,
  FlexCompensationMode,
} from '../fiscal/types';
import { formatEUR } from '../utils/format';

interface BenefitsDrawerProps {
  open: boolean;
  benefits: BenefitsAndExtrasInput;
  breakdown: BenefitsBreakdown;
  onClose: () => void;
  onChange: (next: BenefitsAndExtrasInput) => void;
}

export function BenefitsDrawer({
  open,
  benefits,
  breakdown,
  onClose,
  onChange,
}: BenefitsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (patch: Partial<BenefitsAndExtrasInput>) => {
    onChange({ ...benefits, ...patch });
  };

  const setItemMode = (id: FlexBenefitId, mode: FlexCompensationMode) => {
    onChange({
      ...benefits,
      flexModes: {
        ...(benefits.flexModes ?? {}),
        [id]: mode,
      },
    });
  };

  const renderModeToggle = (id: FlexBenefitId) => {
    const mode = getFlexItemMode(benefits, id);
    return (
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
        <span className="text-[10px] font-medium text-slate-500">Origen:</span>
        <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setItemMode(id, 'salary_sacrifice')}
            className={`rounded-md px-2 py-0.5 font-semibold transition-all cursor-pointer ${
              mode === 'salary_sacrifice'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            De mi bruto
          </button>
          <button
            type="button"
            onClick={() => setItemMode(id, 'company_extra')}
            className={`rounded-md px-2 py-0.5 font-semibold transition-all cursor-pointer ${
              mode === 'company_extra'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Extra empresa
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centered Form Dialog */}
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Retribución flexible y extras"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
        }}
        className="relative z-10 flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
              <Gift className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Retribución flexible y extras</h2>
              <p className="text-xs text-slate-500">
                Tarjetas exentas de IRPF, bonus, dietas, kilometraje y regalos.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Cerrar formulario"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="subtle-scrollbar flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* Live savings highlight */}
          {breakdown.flexIrpfSavingsAnnual > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-950">
                    Ahorro en IRPF: {formatEUR(breakdown.flexIrpfSavingsAnnual)}/año
                  </p>
                  <p className="text-xs text-emerald-800">
                    Son{' '}
                    <strong className="font-mono-num">
                      {formatEUR(breakdown.flexIrpfSavingsMonthly)} más al mes
                    </strong>{' '}
                    libres de impuestos.
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                Exento: {formatEUR(breakdown.flexExemptIrpfAnnual)}
              </span>
            </div>
          )}

          {/* SECTION A: RETRIBUCIÓN FLEXIBLE */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Retribución flexible y beneficios en especie
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Elige en cada beneficio si sale{' '}
                <strong className="text-slate-700">de tu bruto</strong> (ahorras IRPF sin cambiar tu
                sueldo total, máx. 30 %) o si lo paga la empresa{' '}
                <strong className="text-emerald-700">aparte</strong> (extra sobre tu salario).
              </p>
            </div>

            {breakdown.flexExceeds30PctOrSmiCap && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <strong>Límite legal superado (30 % o SMI):</strong> El máximo permitido en
                  retribución flexible es{' '}
                  <strong className="font-mono-num">
                    {formatEUR(breakdown.maxAllowedSacrificeAnnual)}/año
                  </strong>
                  . El exceso tributa como salario normal.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Ticket Comida */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Utensils className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs">Tarjeta Comida</span>
                  </div>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    11 €/día
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Exento hasta ~2.420 €/año. Cotiza SS.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={benefits.mealVoucherAnnual || ''}
                      onChange={(e) =>
                        update({ mealVoucherAnnual: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                      €/año
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => update({ mealVoucherAnnual: 2420 })}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Máx
                  </button>
                </div>
                {renderModeToggle('meal')}
              </div>

              {/* Tarjeta Transporte */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <TrainFront className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs">Tarjeta Transporte</span>
                  </div>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    1.500 €/año
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Transporte público (125 €/mes). Cotiza SS.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={benefits.transportCardAnnual || ''}
                      onChange={(e) =>
                        update({ transportCardAnnual: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                      €/año
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => update({ transportCardAnnual: 1500 })}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Máx
                  </button>
                </div>
                {renderModeToggle('transport')}
              </div>

              {/* Cheque Guardería */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Baby className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs">Cheque Guardería</span>
                  </div>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    Sin límite
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  100 % exento IRPF (0–3 años). Cotiza SS.
                </p>
                <div className="relative mt-3">
                  <input
                    type="number"
                    min={0}
                    step={200}
                    value={benefits.childcareVoucherAnnual || ''}
                    onChange={(e) =>
                      update({ childcareVoucherAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                    €/año
                  </span>
                </div>
                {renderModeToggle('childcare')}
              </div>

              {/* Seguro Médico */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <HeartPulse className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs">Seguro Médico</span>
                  </div>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    500 €/pers.
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Exento 500 €/asegurado. Cotiza SS.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={benefits.healthInsuranceAnnual || ''}
                      onChange={(e) =>
                        update({ healthInsuranceAnnual: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                      €/año
                    </span>
                  </div>
                  <select
                    aria-label="Personas cubiertas en el seguro médico"
                    value={benefits.healthInsuranceInsuredCount}
                    onChange={(e) =>
                      update({ healthInsuranceInsuredCount: Number(e.target.value) })
                    }
                    className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-700"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} pers.
                      </option>
                    ))}
                  </select>
                </div>
                {renderModeToggle('health')}
              </div>

              {/* Formación */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <GraduationCap className="h-4 w-4 text-sky-600" />
                    <span className="text-xs">Formación puesto</span>
                  </div>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                    Sin IRPF ni SS
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Cursos vinculados a tu puesto de trabajo.
                </p>
                <div className="relative mt-3">
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={benefits.trainingAnnual || ''}
                    onChange={(e) =>
                      update({ trainingAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                    €/año
                  </span>
                </div>
                {renderModeToggle('training')}
              </div>

              {/* Acciones empresa */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs">Acciones empresa</span>
                  </div>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    12.000 €/año
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Exento IRPF si se mantienen 3 años.
                </p>
                <div className="relative mt-3">
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={benefits.companySharesAnnual || ''}
                    onChange={(e) =>
                      update({ companySharesAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                    €/año
                  </span>
                </div>
                {renderModeToggle('shares')}
              </div>
            </div>
          </div>

          {/* SECTION B: BONUS, DIETAS, KILOMETRAJE, TELETRABAJO Y REGALOS */}
          <div className="space-y-4 border-t border-slate-200 pt-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Bonus, dietas, kilometraje y otros extras
              </h3>
              <p className="text-xs text-slate-500">
                Conceptos adicionales a tu salario fijo anual.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Bonus */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Award className="h-4 w-4 text-indigo-600" />
                    <span className="text-xs">Bonus anual</span>
                  </div>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    Al marginal
                  </span>
                </div>
                <div className="relative mt-3">
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={benefits.bonusAnnual || ''}
                    onChange={(e) =>
                      update({ bonusAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                    €/año
                  </span>
                </div>
                <label className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={benefits.bonusIsMultiYear}
                    onChange={(e) => update({ bonusIsMultiYear: e.target.checked })}
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                  <span>Plurianual (&gt;2 años → −30 % IRPF)</span>
                </label>
                {breakdown.bonusAnnual > 0 && (
                  <p className="mt-2 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[11px] text-indigo-900">
                    Neto estimado:{' '}
                    <strong className="font-mono-num">
                      {formatEUR(breakdown.bonusNetEstimated)}
                    </strong>
                  </p>
                )}
              </div>

              {/* Regalos */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Gift className="h-4 w-4 text-rose-600" />
                    <span className="text-xs">Regalos / Cesta Navidad</span>
                  </div>
                  <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800">
                    Tributa y cotiza
                  </span>
                </div>
                <div className="relative mt-3">
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={benefits.giftsAnnual || ''}
                    onChange={(e) =>
                      update({ giftsAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                    €/año
                  </span>
                </div>
                <label className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={benefits.giftsTaxPaidByCompany}
                    onChange={(e) => update({ giftsTaxPaidByCompany: e.target.checked })}
                    className="h-3.5 w-3.5 accent-slate-900"
                  />
                  <span>Empresa asume el ingreso a cuenta</span>
                </label>
              </div>

              {/* Kilometraje */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Car className="h-4 w-4 text-sky-600" />
                    <span className="text-xs">Kilometraje</span>
                  </div>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                    0,26 €/km exento
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={benefits.mileageKmAnnual || ''}
                      onChange={(e) =>
                        update({ mileageKmAnnual: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-2.5 text-xs font-semibold text-slate-900"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[10px] text-slate-400">
                      km
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={benefits.mileageRatePerKm}
                      onChange={(e) =>
                        update({ mileageRatePerKm: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-2.5 text-xs font-semibold text-slate-900"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[10px] text-slate-400">
                      €/km
                    </span>
                  </div>
                </div>
              </div>

              {/* Dietas */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Plane className="h-4 w-4 text-sky-600" />
                    <span className="text-xs">Dietas de viaje</span>
                  </div>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                    Sin IRPF ni SS
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-slate-500">
                      Sin pernocta (días)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={250}
                      value={benefits.perDiemDaysNoOvernight || ''}
                      onChange={(e) =>
                        update({
                          perDiemDaysNoOvernight: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-slate-500">
                      Con pernocta (días)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={250}
                      value={benefits.perDiemDaysOvernight || ''}
                      onChange={(e) =>
                        update({
                          perDiemDaysOvernight: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900"
                    />
                  </div>
                </div>
                <label className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={benefits.perDiemAbroad}
                    onChange={(e) => {
                      const abroad = e.target.checked;
                      update({
                        perDiemAbroad: abroad,
                        perDiemPaidNoOvernight: abroad ? 48.08 : 26.67,
                        perDiemPaidOvernight: abroad ? 91.35 : 53.34,
                      });
                    }}
                    className="h-3.5 w-3.5 accent-sky-600"
                  />
                  <span>Viajes al extranjero (48,08 € / 91,35 €)</span>
                </label>
              </div>

              {/* Plus Teletrabajo */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Laptop className="h-4 w-4 text-slate-500" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900">
                        Plus de Teletrabajo
                      </span>
                      <p className="text-[11px] text-slate-500">
                        Compensación fija anual (tributa IRPF y cotiza SS).
                      </p>
                    </div>
                  </div>
                  <div className="relative w-36">
                    <input
                      type="number"
                      min={0}
                      step={60}
                      value={benefits.teleworkAllowanceAnnual || ''}
                      onChange={(e) =>
                        update({
                          teleworkAllowanceAnnual: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="0"
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-300 bg-white pr-12 pl-3 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-slate-400">
                      €/año
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
          {breakdown.items.length > 0 ? (
            <button
              type="button"
              onClick={() => onChange(createDefaultBenefitsInput())}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restablecer ({breakdown.items.length})
            </button>
          ) : (
            <span className="text-xs text-slate-500">Sin beneficios adicionales</span>
          )}
          <button
            type="submit"
            className="h-10 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
          >
            Aplicar y ver nómina
          </button>
        </div>
      </form>
    </div>
  );
}
