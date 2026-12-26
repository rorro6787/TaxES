import {
  ChevronRight,
  Gift,
  MapPin,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { REGION_ORDER, REGIONS_2027 } from '../fiscal/data2027';
import type {
  BenefitsBreakdown,
  FamilySituation,
  PayrollInput,
  RegionId,
} from '../fiscal/types';
import { formatEUR } from '../utils/format';
import { countActiveAdvancedOptions } from './AdvancedOptionsModal';
import { TruncateTooltip } from './TruncateTooltip';

interface BasicSetupCardProps {
  input: PayrollInput;
  benefitsBreakdown: BenefitsBreakdown;
  solvedGrossAnnual?: number;
  onChange: (next: PayrollInput) => void;
  onOpenBenefits: () => void;
  onOpenAdvanced: () => void;
}

const SALARY_PRESETS = [
  { label: 'SMI', value: 18004 },
  { label: '25k', value: 25000 },
  { label: '35k', value: 35000 },
  { label: '50k', value: 50000 },
  { label: '80k', value: 80000 },
];

export function BasicSetupCard({
  input,
  benefitsBreakdown,
  solvedGrossAnnual,
  onChange,
  onOpenBenefits,
  onOpenAdvanced,
}: BasicSetupCardProps) {
  const region = REGIONS_2027[input.regionId];
  const update = (patch: Partial<PayrollInput>) => onChange({ ...input, ...patch });

  const comunRegions = REGION_ORDER.filter((id) => REGIONS_2027[id].groupLabel === 'Régimen Común');
  const ciudadesRegions = REGION_ORDER.filter(
    (id) => REGIONS_2027[id].groupLabel === 'Ciudades Autónomas'
  );
  const foralRegions = REGION_ORDER.filter((id) => REGIONS_2027[id].groupLabel === 'Régimen Foral');

  const activeBenefitsCount = benefitsBreakdown.items.length;
  const activeAdvancedCount = countActiveAdvancedOptions(input);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 px-5 py-4">
        <h1 className="text-base font-bold tracking-tight text-slate-900">
          Configura tu nómina
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Los cálculos se actualizan al instante.
        </p>
      </div>

      <div className="space-y-5 p-5">
        {/* 1. DIRECCIÓN + SALARIO */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => update({ direction: 'bruto_a_neto' })}
              className={`h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                input.direction === 'bruto_a_neto'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bruto → Neto
            </button>
            <button
              type="button"
              onClick={() => update({ direction: 'neto_a_bruto' })}
              className={`h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                input.direction === 'neto_a_bruto'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Neto → Bruto
            </button>
          </div>

          {input.direction === 'bruto_a_neto' ? (
            <div className="space-y-2.5">
              <label htmlFor="grossInput" className="block text-xs font-semibold text-slate-700">
                Salario bruto anual
              </label>
              <div className="relative">
                <input
                  id="grossInput"
                  type="number"
                  min={0}
                  max={2000000}
                  step={500}
                  value={input.grossAnnual || ''}
                  onChange={(e) =>
                    update({ grossAnnual: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num h-12 w-full rounded-xl border border-slate-300 bg-white pr-14 pl-3.5 text-xl font-bold text-slate-900 transition-colors focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  €/año
                </span>
              </div>

              <input
                aria-label="Ajustar salario bruto anual"
                type="range"
                min={15000}
                max={120000}
                step={500}
                value={Math.min(120000, Math.max(15000, input.grossAnnual))}
                onChange={(e) => update({ grossAnnual: Number(e.target.value) })}
                className="salary-slider"
              />

              <div translate="no" className="notranslate grid grid-cols-5 gap-1.5">
                {SALARY_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => update({ grossAnnual: p.value })}
                    className={`h-7 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      input.grossAnnual === p.value
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
              <label htmlFor="grossInput" className="block text-xs font-semibold text-emerald-950">
                Salario neto deseado
              </label>
              <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    id="grossInput"
                    type="number"
                    min={0}
                    step={50}
                    value={input.targetNet || ''}
                    onChange={(e) =>
                      update({ targetNet: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="font-mono-num h-10 w-full rounded-lg border border-emerald-300 bg-white pr-12 pl-3 text-base font-bold text-slate-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] font-semibold text-emerald-700">
                    {input.targetNetPeriod === 'monthly' ? '€/mes' : '€/año'}
                  </span>
                </div>
                <select
                  aria-label="Periodo del neto objetivo"
                  value={input.targetNetPeriod}
                  onChange={(e) =>
                    update({
                      targetNetPeriod: e.target.value as 'monthly' | 'annual',
                      targetNet: e.target.value === 'monthly' ? 2200 : 28000,
                    })
                  }
                  className="h-10 shrink-0 rounded-lg border border-emerald-300 bg-white pl-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="monthly">Al mes</option>
                  <option value="annual">Al año</option>
                </select>
              </div>
              {solvedGrossAnnual !== undefined && (
                <p className="text-xs text-emerald-900">
                  Bruto necesario:{' '}
                  <strong className="font-mono-num">{formatEUR(solvedGrossAnnual)}/año</strong>
                </p>
              )}
            </div>
          )}
        </div>

        {/* 2. COMUNIDAD / CIUDAD AUTÓNOMA */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label
            htmlFor="regionSelect"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Comunidad o Ciudad Autónoma
          </label>
          <select
            id="regionSelect"
            value={input.regionId}
            onChange={(e) => {
              const nextId = e.target.value as RegionId;
              update({
                regionId: nextId,
                applyCeutaMelilla60: nextId === 'ceuta' || nextId === 'melilla',
                applyLaPalma60: nextId === 'canarias' ? input.applyLaPalma60 : false,
              });
            }}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition-colors focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          >
            <optgroup label="Régimen Común (15 CCAA)">
              {comunRegions.map((id) => (
                <option key={id} value={id}>
                  {REGIONS_2027[id].name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Ciudades Autónomas (−60 % IRPF)">
              {ciudadesRegions.map((id) => (
                <option key={id} value={id}>
                  {REGIONS_2027[id].name} (−60 % IRPF)
                </option>
              ))}
            </optgroup>
            <optgroup label="Régimen Foral Propio">
              {foralRegions.map((id) => (
                <option key={id} value={id}>
                  {REGIONS_2027[id].name} (Foral)
                </option>
              ))}
            </optgroup>
          </select>

          {/* Compact territory-specific toggles */}
          {region.hasCeutaMelilla60 && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.applyCeutaMelilla60}
                  onChange={(e) => update({ applyCeutaMelilla60: e.target.checked })}
                  className="h-3.5 w-3.5 accent-emerald-700"
                />
                <span>Deducción −60 % IRPF ({region.name})</span>
              </label>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.applyCeutaMelillaPrivatePlus25}
                  onChange={(e) =>
                    update({ applyCeutaMelillaPrivatePlus25: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-emerald-700"
                />
                <span>Sumar Plus Residencia (+25 %)</span>
              </label>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.applyCeutaMelillaEmployerBonus75}
                  onChange={(e) =>
                    update({ applyCeutaMelillaEmployerBonus75: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-emerald-700"
                />
                <span>
                  Bonificación SS empresa 75 %{' '}
                  <span className="text-[11px] font-normal text-emerald-800/80">
                    (indefinidos)
                  </span>
                </span>
              </label>
              {input.applyCeutaMelillaEmployerBonus75 && input.contractType === 'temporal' && (
                <p className="rounded-lg bg-amber-100/80 px-2.5 py-1.5 text-[11px] text-amber-950">
                  El art. 31 RDL 1/2023 (mod. RDL 22/2026) aplica el 75 % a contratos indefinidos;
                  con contrato temporal no se bonifica.
                </p>
              )}
            </div>
          )}

          {region.hasLaPalmaOption && (
            <label className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs font-medium text-sky-950 cursor-pointer">
              <input
                type="checkbox"
                checked={input.applyLaPalma60}
                onChange={(e) => update({ applyLaPalma60: e.target.checked })}
                className="mt-0.5 h-3.5 w-3.5 accent-sky-700"
              />
              <span>
                Simular −60 % IRPF La Palma{' '}
                <span className="block text-[11px] font-normal text-sky-800/80">
                  Prorrogada hasta 2026 (RDL 23/2026); prórroga estatal 2027 pendiente de aprobación.
                </span>
              </span>
            </label>
          )}

          {(region.regime === 'foral_pv' || region.regime === 'foral_navarra') && (
            <p className="rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2 text-xs text-violet-900">
              <strong>Régimen Foral:</strong> 100 % tarifa propia de {region.shortName}.
            </p>
          )}
        </div>

        {/* 3. PAGAS Y CONTRATO (ALINEADOS A LA MISMA ALTURA) */}
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Pagas</span>
            <div className="grid h-10 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {([12, 14] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => update({ payFrequency: p })}
                  className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    input.payFrequency === p
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Contrato</span>
            <div className="grid h-10 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => update({ contractType: 'indefinido' })}
                className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  input.contractType === 'indefinido'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fijo
              </button>
              <button
                type="button"
                onClick={() => update({ contractType: 'temporal' })}
                className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  input.contractType === 'temporal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Temp.
              </button>
            </div>
          </div>
        </div>

        {/* 4. SITUACIÓN FAMILIAR E HIJOS */}
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="space-y-1.5">
            <label htmlFor="familySimple" className="block text-xs font-semibold text-slate-700">
              Situación familiar
            </label>
            <select
              id="familySimple"
              value={input.familySituation}
              onChange={(e) => {
                const sit = e.target.value as FamilySituation;
                const patch: Partial<PayrollInput> = { familySituation: sit };
                if (sit === 'monoparental') {
                  patch.numChildren = Math.max(1, input.numChildren);
                  patch.childrenExclusive = true;
                } else if (sit === 'soltero_sin_hijos' || sit === 'casado_conyuge_con_rentas') {
                  patch.tributacionConjunta = false;
                }
                update(patch);
              }}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            >
              <option value="soltero_sin_hijos">Soltero/a (sin cargas)</option>
              <option value="casado_conyuge_con_rentas">Casado/a (ambos trabajan)</option>
              <option value="casado_conyuge_sin_rentas">Casado/a (cónyuge ≤ 1.500 €)</option>
              <option value="monoparental">Familia monoparental</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Hijos a cargo</span>
            <div className="grid h-10 grid-cols-5 gap-1 rounded-xl bg-slate-100 p-1">
              {[0, 1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() =>
                    update({
                      numChildren: n,
                      childrenUnder3: Math.min(input.childrenUnder3, n),
                    })
                  }
                  className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    input.numChildren === n
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {n === 4 ? '4+' : n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5. ACCIONES SECUNDARIAS LIMPIAS */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onOpenBenefits}
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
              activeBenefitsCount > 0
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100/70'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Gift className="h-4 w-4 shrink-0 text-emerald-600" />
              <TruncateTooltip>
                <span>Retribución flexible y extras</span>
                {benefitsBreakdown.flexIrpfSavingsAnnual > 0 && (
                  <span className="ml-1.5 inline-flex items-center gap-0.5 text-[11px] text-emerald-700">
                    <Sparkles className="h-3 w-3" />−{formatEUR(benefitsBreakdown.flexIrpfSavingsAnnual)}
                  </span>
                )}
              </TruncateTooltip>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {activeBenefitsCount > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {activeBenefitsCount}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAdvanced}
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
              activeAdvancedCount > 0
                ? 'border-slate-400 bg-slate-100/80 text-slate-900 hover:bg-slate-100'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500" />
              <TruncateTooltip>Más opciones personales y empresa</TruncateTooltip>
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {activeAdvancedCount > 0 && (
                <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {activeAdvancedCount}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
