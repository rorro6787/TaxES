import { MapPin, Trophy } from 'lucide-react';
import type { RegionComparisonItem, RegionId } from '../fiscal/types';
import { formatEUR, formatPct, formatSignedEUR } from '../utils/format';

interface RegionComparatorProps {
  items: RegionComparisonItem[];
  selectedRegionId: RegionId;
  grossAnnual: number;
  onSelectRegion: (id: RegionId) => void;
}

export function RegionComparator({
  items,
  selectedRegionId,
  grossAnnual,
  onSelectRegion,
}: RegionComparatorProps) {
  const best = items[0];
  const worst = items[items.length - 1];
  const spread = best && worst ? best.netAnnual - worst.netAnnual : 0;
  const maxNet = Math.max(1, best?.netAnnual ?? 1);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden lg:flex lg:h-full lg:flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Comparativa de las 19 Comunidades y Ciudades Autónomas
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Con tu bruto anual ({formatEUR(grossAnnual)}) y situación actual. Haz clic en una fila para seleccionarla.
          </p>
        </div>

        {best && worst && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-950">
            Diferencia máx.:{' '}
            <strong className="font-mono-num text-emerald-800">{formatEUR(spread)}/año</strong>{' '}
            <span className="text-emerald-700">
              ({best.shortName} vs {worst.shortName})
            </span>
          </div>
        )}
      </div>

      <div className="subtle-scrollbar divide-y divide-slate-100 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {items.map((item, idx) => {
          const isSelected = item.regionId === selectedRegionId;
          const isForal = item.regime === 'foral_pv' || item.regime === 'foral_navarra';
          const isCM = item.regime === 'ceuta_melilla';
          const barPct = Math.max(15, (item.netAnnual / maxNet) * 100);

          return (
            <button
              key={item.regionId}
              type="button"
              onClick={() => onSelectRegion(item.regionId)}
              className={`block w-full px-5 py-3.5 text-left transition-colors cursor-pointer sm:px-6 ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {isSelected && <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                      <span className="text-sm font-semibold">{item.regionName}</span>
                      {isCM && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            isSelected
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          −60 % IRPF
                        </span>
                      )}
                      {isForal && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            isSelected
                              ? 'bg-violet-500/30 text-violet-200'
                              : 'bg-violet-100 text-violet-800'
                          }`}
                        >
                          Foral
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-0.5 text-xs ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {isForal
                        ? `IRPF Foral ${formatPct(item.tipoEfectivoTotal)}`
                        : `IRPF ${formatPct(item.tipoEfectivoTotal)} (${formatPct(item.tipoEfectivoEstatal)} est. + ${formatPct(item.tipoEfectivoAutonomico)} aut.)`}
                      {' · '}
                      <span className="font-mono-num">{formatEUR(item.irpfTotal)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-mono-num text-base font-bold ${
                      isSelected ? 'text-emerald-400' : 'text-slate-900'
                    }`}
                  >
                    {formatEUR(item.netAnnual)}
                    <span
                      className={`ml-1 font-sans text-[11px] font-normal ${
                        isSelected ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      /año
                    </span>
                  </div>
                  <div
                    className={`font-mono-num text-xs font-semibold ${
                      isSelected
                        ? 'text-slate-300'
                        : item.differenceVsSelected > 0
                          ? 'text-emerald-600'
                          : item.differenceVsSelected < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                    }`}
                  >
                    {isSelected
                      ? 'Selección actual'
                      : formatSignedEUR(item.differenceVsSelected)}
                  </div>
                </div>
              </div>

              <div
                className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${
                  isSelected ? 'bg-white/15' : 'bg-slate-100'
                }`}
              >
                <div
                  style={{ width: `${barPct}%` }}
                  className={`h-full rounded-full transition-all ${
                    isSelected ? 'bg-emerald-400' : 'bg-emerald-500/80'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
