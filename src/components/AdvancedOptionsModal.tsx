import { useEffect } from 'react';
import {
  Building2,
  FileText,
  RotateCcw,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { EMPLOYER_ATEP_SECTORS, NAVARRA_2027, PAIS_VASCO_2027, REGIONS_2027 } from '../fiscal/data2027';
import type {
  AgeBracket,
  DisabilityGrade,
  EmployerSectorId,
  PayrollInput,
} from '../fiscal/types';

interface AdvancedOptionsModalProps {
  open: boolean;
  input: PayrollInput;
  onClose: () => void;
  onChange: (next: PayrollInput) => void;
}

export function countActiveAdvancedOptions(input: PayrollInput): number {
  let count = 0;
  if (input.ageBracket !== 'under65') count++;
  if (input.taxpayerDisability !== 'none') count++;
  if (input.employerSector !== 'oficinas') count++;
  if (input.numChildren > 0 && input.childrenUnder3 > 0) count++;
  if (input.numChildren > 0 && input.childrenExclusive && input.familySituation !== 'monoparental') {
    count++;
  }
  if (input.ascendants65to74 > 0) count++;
  if (input.unionDuesAnnual > 0) count++;
  if (input.childAlimonyAnnual > 0) count++;
  if (input.tributacionConjunta) count++;
  if (input.geographicMobility) count++;
  if (input.isPartTime) count++;
  return count;
}

export function AdvancedOptionsModal({
  open,
  input,
  onClose,
  onChange,
}: AdvancedOptionsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (patch: Partial<PayrollInput>) => onChange({ ...input, ...patch });
  const activeCount = countActiveAdvancedOptions(input);
  const regionRegime = REGIONS_2027[input.regionId].regime;
  const isNavarra = regionRegime === 'foral_navarra';
  const isPaisVasco = regionRegime === 'foral_pv';

  const showJointOption =
    input.familySituation === 'casado_conyuge_sin_rentas' ||
    (input.familySituation === 'monoparental' && !isNavarra);

  const jointLabel = isPaisVasco
    ? `Tributación conjunta (−${PAIS_VASCO_2027.reduccionConjuntaMatrimonio.toLocaleString('es-ES')} € ref. Bizkaia)`
    : isNavarra
      ? `Tributación conjunta (+${NAVARRA_2027.minimoPersonalBase.toLocaleString('es-ES')} € mínimo cónyuge en cuota)`
      : `Tributación conjunta (${input.familySituation === 'monoparental' ? '−2.150 €' : '−3.400 €'})`;

  const jointDescription = isNavarra
    ? 'Aplica el mínimo personal del cónyuge sin rentas en la cuota conjunta (art. 75 TRLFIRPF).'
    : 'Reduce la base imponible general en la Declaración de la Renta.';

  const handleResetAdvanced = () => {
    update({
      ageBracket: 'under65',
      taxpayerDisability: 'none',
      employerSector: 'oficinas',
      childrenUnder3: 0,
      childrenExclusive: input.familySituation === 'monoparental',
      ascendants65to74: 0,
      unionDuesAnnual: 0,
      childAlimonyAnnual: 0,
      tributacionConjunta: false,
      geographicMobility: false,
      isPartTime: false,
    });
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
        aria-label="Más opciones personales y empresa"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
        }}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Opciones personales y empresa
              </h2>
              <p className="text-xs text-slate-500">
                Ajustes de IRPF personal, cargas familiares y cotización empresarial.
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

        {/* Scrollable Form Body */}
        <div className="subtle-scrollbar flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* 1. SITUACIÓN PERSONAL Y FAMILIAR */}
          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <User className="h-3.5 w-3.5 text-emerald-600" />
              Situación personal y familiar
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="advAge" className="block text-xs font-semibold text-slate-700">
                  Edad del contribuyente
                </label>
                <select
                  id="advAge"
                  value={input.ageBracket}
                  onChange={(e) => update({ ageBracket: e.target.value as AgeBracket })}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                >
                  <option value="under65">Menor de 65 años</option>
                  <option value="65to74">65 – 74 años</option>
                  <option value="75plus">75 años o más</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="advDisability"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Grado de discapacidad
                </label>
                <select
                  id="advDisability"
                  value={input.taxpayerDisability}
                  onChange={(e) =>
                    update({ taxpayerDisability: e.target.value as DisabilityGrade })
                  }
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                >
                  <option value="none">Ninguna</option>
                  <option value="33to64">33 % – 64 %</option>
                  <option value="65plus_or_mobility">≥ 65 % o movilidad reducida</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="advAscendants"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Ascendientes ≥ 65 años a cargo
                </label>
                <input
                  id="advAscendants"
                  type="number"
                  min={0}
                  max={4}
                  value={input.ascendants65to74}
                  onChange={(e) =>
                    update({ ascendants65to74: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                />
              </div>

              {input.numChildren > 0 && (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="advChildrenUnder3"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Hijos menores de 3 años
                    </label>
                    <input
                      id="advChildrenUnder3"
                      type="number"
                      min={0}
                      max={input.numChildren}
                      value={input.childrenUnder3}
                      onChange={(e) =>
                        update({
                          childrenUnder3: Math.min(
                            input.numChildren,
                            Math.max(0, Number(e.target.value) || 0)
                          ),
                        })
                      }
                      className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="advChildrenExclusive"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Aplicación del mínimo por descendientes
                    </label>
                    <select
                      id="advChildrenExclusive"
                      value={input.childrenExclusive ? '100' : '50'}
                      onChange={(e) => update({ childrenExclusive: e.target.value === '100' })}
                      className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                    >
                      <option value="50">Compartido entre ambos progenitores (50 %)</option>
                      <option value="100">Exclusivo para ti (100 %)</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {showJointOption && (
              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={input.tributacionConjunta}
                  onChange={(e) => update({ tributacionConjunta: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span>
                  <strong className="block text-slate-900">{jointLabel}</strong>
                  {jointDescription}
                </span>
              </label>
            )}
          </fieldset>

          {/* 2. GASTOS DEDUCIBLES Y CIRCUNSTANCIAS */}
          <fieldset className="space-y-4 border-t border-slate-100 pt-5">
            <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <FileText className="h-3.5 w-3.5 text-blue-600" />
              Gastos deducibles y circunstancias laborales
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="advUnion" className="block text-xs font-semibold text-slate-700">
                  Cuotas sindicales
                </label>
                <div className="relative">
                  <input
                    id="advUnion"
                    type="number"
                    min={0}
                    step={20}
                    value={input.unionDuesAnnual || ''}
                    onChange={(e) =>
                      update({ unionDuesAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white pr-14 pl-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">
                    €/año
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="advAlimony" className="block text-xs font-semibold text-slate-700">
                  Anualidades alimentos hijos
                </label>
                <div className="relative">
                  <input
                    id="advAlimony"
                    type="number"
                    min={0}
                    step={100}
                    value={input.childAlimonyAnnual || ''}
                    onChange={(e) =>
                      update({ childAlimonyAnnual: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white pr-14 pl-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">
                    €/año
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={input.geographicMobility}
                  onChange={(e) => update({ geographicMobility: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span>
                  <strong className="block text-slate-900">Movilidad geográfica</strong>
                  +2.000 € de gasto deducible en IRPF (Régimen Común).
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={input.isPartTime}
                  onChange={(e) => update({ isPartTime: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span>
                  <strong className="block text-slate-900">Jornada parcial</strong>
                  Ajusta base mínima de Seguridad Social.
                </span>
              </label>
            </div>
          </fieldset>

          {/* 3. EMPRESA Y COTIZACIÓN */}
          <fieldset className="space-y-3 border-t border-slate-100 pt-5">
            <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Building2 className="h-3.5 w-3.5 text-amber-600" />
              Empresa y cotización
            </legend>

            <div className="space-y-1.5">
              <label htmlFor="advSector" className="block text-xs font-semibold text-slate-700">
                Sector de actividad de la empresa (tarifa orientativa AT/EP · CNAE-2025)
              </label>
              <select
                id="advSector"
                value={input.employerSector}
                onChange={(e) =>
                  update({ employerSector: e.target.value as EmployerSectorId })
                }
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              >
                {Object.values(EMPLOYER_ATEP_SECTORS).map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.label} ({sec.rate.toFixed(2)} %)
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={handleResetAdvanced}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restablecer ({activeCount})
            </button>
          ) : (
            <span className="text-xs text-slate-500">Valores estándar activos</span>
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
