import { useState } from 'react';
import { ChevronDown, ChevronUp, Columns2, Layers, Sparkles } from 'lucide-react';
import type { PayrollResult } from '../fiscal/types';
import { formatBracketRange, formatEUR, formatPct } from '../utils/format';

interface IrpfBracketsPanelProps {
  result: PayrollResult;
  childAlimonyAnnual: number;
}

export function IrpfBracketsPanel({ result, childAlimonyAnnual }: IrpfBracketsPanelProps) {
  const [view, setView] = useState<'dual' | 'combined'>('dual');
  const [showTechDetail, setShowTechDetail] = useState(false);

  const { irpf, region } = result;
  const isForal = region.regime === 'foral_pv' || region.regime === 'foral_navarra';
  const has60 = irpf.deduccionCeutaMelillaLaPalma > 0;
  const isCeutaMelilla = region.regime === 'ceuta_melilla';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        {/* Header + View Switch */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tramos de IRPF en {region.name} (2027)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tipo marginal{' '}
              <strong className="font-mono-num text-slate-800">
                {formatPct(irpf.tipoMarginalTotalEfectivo)}
              </strong>{' '}
              · Tipo medio real{' '}
              <strong className="font-mono-num text-emerald-700">
                {formatPct(irpf.tipoEfectivoTotal)}
              </strong>
            </p>
          </div>

          {!isForal && (
            <div className="inline-flex h-9 rounded-xl bg-slate-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => setView('dual')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 font-semibold transition-all cursor-pointer ${
                  view === 'dual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Estatal y {region.shortName}
              </button>
              <button
                type="button"
                onClick={() => setView('combined')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 font-semibold transition-all cursor-pointer ${
                  view === 'combined'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Combinada
              </button>
            </div>
          )}
        </div>

        {/* 3 Key Summary Metrics */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">Base liquidable general</div>
            <div className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {formatEUR(irpf.baseLiquidableGeneral)}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Sobre la que se aplican las escalas
            </div>
          </div>

          {!isForal ? (
            <>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <div className="text-xs font-semibold text-blue-800">Parte Estatal</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-blue-950">
                  {formatEUR(irpf.cuotaLiquidaEstatal)}
                </div>
                <div className="font-mono-num mt-0.5 text-[11px] text-blue-700">
                  {formatPct(irpf.tipoEfectivoEstatal)} medio · Mín.{' '}
                  {formatEUR(irpf.minimoPersonalFamiliarEstatal)}
                </div>
              </div>

              <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <div className="text-xs font-semibold text-violet-800">
                  {isCeutaMelilla
                    ? `Complementaria (${region.shortName})`
                    : `Parte Autonómica (${region.shortName})`}
                </div>
                <div className="font-mono-num mt-1 text-xl font-bold text-violet-950">
                  {formatEUR(irpf.cuotaLiquidaAutonomica)}
                </div>
                <div className="font-mono-num mt-0.5 text-[11px] text-violet-700">
                  {formatPct(irpf.tipoEfectivoAutonomico)} medio · Mín.{' '}
                  {formatEUR(irpf.minimoPersonalFamiliarAutonomico)}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4 sm:col-span-2">
              <div className="text-xs font-semibold text-violet-800">
                Régimen Foral · {region.name} (0 % escala estatal)
              </div>
              <div className="font-mono-num mt-1 text-xl font-bold text-violet-950">
                {formatEUR(irpf.cuotaLiquidaTotal)}
              </div>
              <div className="mt-0.5 text-[11px] text-violet-700">
                Tras deducciones forales en cuota de{' '}
                <strong className="font-mono-num">{formatEUR(irpf.deduccionesForalesCuota)}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Special Alerts */}
        {has60 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>
                Bonificación del 60 % aplicada (
                {region.id === 'canarias' ? 'La Palma' : region.name}):
              </strong>{' '}
              Se descuenta −{formatEUR(irpf.deduccionCeutaMelillaLaPalma)} sobre la cuota íntegra;
              solo tributas el 40 %.
            </span>
          </div>
        )}

        {childAlimonyAnnual > 0 && !isForal && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
            <strong>Anualidades por alimentos ({formatEUR(childAlimonyAnnual)}):</strong> Escalas
            aplicadas por separado (arts. 64 y 75 LIRPF) y mínimo personal incrementado en +1.980 €.
          </div>
        )}

        {/* DUAL VIEW: TWO ALIGNED BRACKET CARDS */}
        {!isForal && view === 'dual' && (
          <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Escala Estatal */}
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-200 bg-blue-50/60 px-4 py-3">
                <h3 className="text-xs font-bold text-blue-950 uppercase tracking-wide">
                  Escala Estatal
                </h3>
                <span className="text-[11px] font-medium text-blue-700">9,50 % – 24,50 %</span>
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {irpf.tramosEstatales.map((row) => {
                  const widthPct =
                    row.to !== null && row.to > row.from
                      ? Math.min(100, (row.taxableBaseInBracket / (row.to - row.from)) * 100)
                      : row.taxableBaseInBracket > 0
                        ? 100
                        : 0;
                  return (
                    <div
                      key={row.index}
                      className={`px-4 py-3 ${
                        row.isMarginal ? 'bg-blue-50/60' : row.isActive ? 'bg-white' : 'opacity-45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-medium text-slate-900 tabular-nums">
                          <span>{formatBracketRange(row.from, row.to)}</span>
                          {row.isMarginal && (
                            <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              Tu tramo
                            </span>
                          )}
                        </div>
                        <span className="font-mono-num font-bold text-blue-700">
                          {formatPct(row.rate)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${widthPct}%` }}
                          className="h-full rounded-full bg-blue-500 transition-all"
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                        <span>Base: {formatEUR(row.taxableBaseInBracket)}</span>
                        <span className="font-mono-num font-semibold text-slate-800">
                          {formatEUR(row.quotaInBracket)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Escala Autonómica / Complementaria */}
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-200 bg-violet-50/60 px-4 py-3">
                <h3 className="text-xs font-bold text-violet-950 uppercase tracking-wide">
                  {isCeutaMelilla
                    ? `Escala Complementaria · ${region.shortName}`
                    : `Escala Autonómica · ${region.shortName}`}
                </h3>
                <span className="text-[11px] font-medium text-violet-700">
                  {formatPct(region.scale[0].rate)} –{' '}
                  {formatPct(region.scale[region.scale.length - 1].rate)}
                </span>
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {irpf.tramosAutonomicos.map((row) => {
                  const widthPct =
                    row.to !== null && row.to > row.from
                      ? Math.min(100, (row.taxableBaseInBracket / (row.to - row.from)) * 100)
                      : row.taxableBaseInBracket > 0
                        ? 100
                        : 0;
                  return (
                    <div
                      key={row.index}
                      className={`px-4 py-3 ${
                        row.isMarginal
                          ? 'bg-violet-50/60'
                          : row.isActive
                            ? 'bg-white'
                            : 'opacity-45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-medium text-slate-900 tabular-nums">
                          <span>{formatBracketRange(row.from, row.to)}</span>
                          {row.isMarginal && (
                            <span className="rounded bg-violet-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              Tu tramo
                            </span>
                          )}
                        </div>
                        <span className="font-mono-num font-bold text-violet-700">
                          {formatPct(row.rate)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${widthPct}%` }}
                          className="h-full rounded-full bg-violet-500 transition-all"
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                        <span>Base: {formatEUR(row.taxableBaseInBracket)}</span>
                        <span className="font-mono-num font-semibold text-slate-800">
                          {formatEUR(row.quotaInBracket)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* COMBINED / FORAL TABLE VIEW */}
        {(isForal || view === 'combined') && (
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
            <div className="subtle-scrollbar overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50">
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 whitespace-nowrap">
                    <th className="px-4 py-3">Tramo de base</th>
                    {!isForal && <th className="px-3 py-3 text-right text-blue-700">Estado</th>}
                    <th className="px-3 py-3 text-right text-violet-700">
                      {isForal ? region.shortName : isCeutaMelilla ? 'Complem.' : region.shortName}
                    </th>
                    <th className="px-3 py-3 text-right text-slate-900">
                      {has60 ? 'Nominal' : 'Total'}
                    </th>
                    {has60 && (
                      <th className="px-3 py-3 text-right text-emerald-700">Real (−60 %)</th>
                    )}
                    <th className="px-3 py-3 text-right">Base</th>
                    <th className="px-4 py-3 text-right">Cuota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {irpf.tramosCombinados.map((row, idx) => (
                    <tr
                      key={idx}
                      className={
                        row.isMarginal
                          ? 'bg-emerald-50/70 font-semibold text-slate-900'
                          : row.isActive
                            ? 'text-slate-800'
                            : 'text-slate-400'
                      }
                    >
                      <td className="px-4 py-3 tabular-nums">
                        <div className="flex items-center gap-2">
                          <span>{formatBracketRange(row.from, row.to)}</span>
                          {row.isMarginal && (
                            <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              Tu tramo
                            </span>
                          )}
                        </div>
                      </td>
                      {!isForal && (
                        <td className="font-mono-num px-3 py-3 text-right text-blue-700">
                          {formatPct(row.stateRate)}
                        </td>
                      )}
                      <td className="font-mono-num px-3 py-3 text-right text-violet-700">
                        {formatPct(row.regionalRate)}
                      </td>
                      <td className="font-mono-num px-3 py-3 text-right font-bold text-slate-900">
                        {formatPct(row.nominalCombinedRate)}
                      </td>
                      {has60 && (
                        <td className="font-mono-num px-3 py-3 text-right font-bold text-emerald-700">
                          {formatPct(row.effectiveCombinedRate)}
                        </td>
                      )}
                      <td className="font-mono-num px-3 py-3 text-right">
                        {formatEUR(row.taxableInSlice)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right">
                        {formatEUR(row.totalTaxInSlice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Collapsible Technical Audit (Modelo 100) */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setShowTechDetail(!showTechDetail)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
          >
            {showTechDetail ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
            Ver liquidación técnica Modelo 100 ({region.legalSource})
          </button>

          {showTechDetail && (
            <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Rendimiento íntegro IRPF</span>
                  <span className="font-mono-num font-semibold">
                    {formatEUR(irpf.rendimientoIntegro)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">− Cotizaciones deducibles</span>
                  <span className="font-mono-num text-rose-700">
                    −{formatEUR(irpf.cotizacionesDeducibles)}
                  </span>
                </div>
                {irpf.gastosArt19f > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">− Otros gastos (art. 19.2.f)</span>
                    <span className="font-mono-num text-rose-700">
                      −{formatEUR(irpf.gastosArt19f)}
                    </span>
                  </div>
                )}
                {irpf.reduccionArt20 > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>− Reducción rendimientos trabajo</span>
                    <span className="font-mono-num">−{formatEUR(irpf.reduccionArt20)}</span>
                  </div>
                )}
                {irpf.reduccionTributacionConjunta > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>− Tributación conjunta</span>
                    <span className="font-mono-num">
                      −{formatEUR(irpf.reduccionTributacionConjunta)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>= Base Liquidable General</span>
                  <span className="font-mono-num">{formatEUR(irpf.baseLiquidableGeneral)}</span>
                </div>
              </div>

              <div className="space-y-2">
                {!isForal ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Cuota íntegra estatal</span>
                      <span className="font-mono-num">{formatEUR(irpf.cuotaIntegraEstatal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        Cuota íntegra {isCeutaMelilla ? 'complementaria' : 'autonómica'}
                      </span>
                      <span className="font-mono-num">
                        {formatEUR(irpf.cuotaIntegraAutonomica)}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Cuota bruta foral</span>
                      <span className="font-mono-num">{formatEUR(irpf.cuotaBrutaAutonomica)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-800">
                      <span>− Deducciones forales en cuota</span>
                      <span className="font-mono-num">
                        −{formatEUR(irpf.deduccionesForalesCuota)}
                      </span>
                    </div>
                  </>
                )}
                {irpf.deduccionCeutaMelillaLaPalma > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>− Deducción 60 %</span>
                    <span className="font-mono-num">
                      −{formatEUR(irpf.deduccionCeutaMelillaLaPalma)}
                    </span>
                  </div>
                )}
                {irpf.deduccionSmi2027 > 0 && (
                  <div className="flex justify-between text-sky-700">
                    <span>− Deducción SMI 2027</span>
                    <span className="font-mono-num">−{formatEUR(irpf.deduccionSmi2027)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>= IRPF Líquido Total</span>
                  <span className="font-mono-num">{formatEUR(irpf.cuotaLiquidaTotal)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
