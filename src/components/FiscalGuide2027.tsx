import { AlertCircle, BookOpen, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { ESCALA_ESTATAL_2027, REGION_ORDER, REGIONS_2027 } from '../fiscal/data2027';
import type { RegionId } from '../fiscal/types';
import { formatBracketRange, formatPct } from '../utils/format';

interface FiscalGuide2027Props {
  onSelectRegion: (id: RegionId) => void;
}

export function FiscalGuide2027({ onSelectRegion }: FiscalGuide2027Props) {
  return (
    <div className="space-y-6">
      {/* Novedades 2027 */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Normativa Fiscal y Laboral · España 2027
            </h2>
            <p className="text-xs text-slate-500">
              LIRPF, presupuestos autonómicos y forales 2027 aprobados en dic. 2026, RD 1013/2026,
              RDL 38/2026 y RDL 46/2026.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              1. Seguridad Social 2027
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Base máx. <strong className="font-mono-num text-slate-900">5.340,96 €/mes</strong>{' '}
              (+4,7 % RDL 46/2026; proyecto de Orden 5.341,20 €), base mín.{' '}
              <strong className="font-mono-num text-slate-900">1.500,33 €/mes</strong>, MEI{' '}
              <strong className="text-slate-900">1,00 %</strong> (0,17 % trabajador / 0,83 %
              empresa) y Cuota de Solidaridad (1,38 % / 1,50 % / 1,75 %).
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              2. SMI 2027 Exento
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              SMI de <strong className="font-mono-num text-slate-900">18.004 €/año</strong>{' '}
              (1.286 € × 14, RD 1013/2026) con deducción DA 61.ª / art. 85.3 RIRPF de{' '}
              <strong className="font-mono-num text-slate-900">1.033,58 €</strong> (RDL 38/2026,
              sin otras rentas no exentas &gt; 6.500 €) hasta 23.171,89 €.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              3. Escalas Autonómicas y Forales 2027
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Rebajas aprobadas para 2027 en Madrid (−0,50 %), Andalucía, Aragón y Galicia (−0,25 %
              hasta 52,5–60k), Extremadura (7,5 % / 9,5 %), CyL (8,75 %), C. Valenciana (Ley
              5/2026), deflactación en Canarias (+2,3 %) y País Vasco (+3 %), y mínimos +5 % en
              Navarra.
            </p>
          </div>
        </div>
      </section>

      {/* Ceuta/Melilla vs Canarias */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="flex flex-col justify-between rounded-2xl border border-emerald-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div>
            <div className="flex items-center gap-2 text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold">Ceuta y Melilla (Art. 65 y 68.4 LIRPF)</h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  Escala estatal + complementaria estatal (tope 22,50 % desde 60.000 €).
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  <strong>Deducción exacta del 60 %</strong> sobre la cuota íntegra, aplicable
                  directamente en retenciones mensuales.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  Opciones integradas para Plus de Residencia (+25 %) y bonificación SS empresa 75 %
                  en contratos indefinidos (RDL 22/2026).
                </span>
              </li>
            </ul>
          </div>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onSelectRegion('ceuta')}
              className="h-8 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Simular Ceuta
            </button>
            <button
              type="button"
              onClick={() => onSelectRegion('melilla')}
              className="h-8 rounded-lg border border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
            >
              Simular Melilla
            </button>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-sky-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div>
            <div className="flex items-center gap-2 text-sky-950">
              <AlertCircle className="h-4 w-4 text-sky-600" />
              <h3 className="text-sm font-bold">Canarias e Isla de La Palma</h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                <span>
                  <strong>Sin deducción general del 60 %</strong> en IRPF: tributa 100 % de cuota
                  estatal + autonómica.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                <span>
                  Escala propia de 7 tramos deflactados para 2027 (9,00 % hasta 14.064 € – 26,00 %)
                  y mínimo autonómico de 5.606 €.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                <span>
                  <strong>Isla de La Palma (−60 %):</strong> prorrogada para 2026 (RDL 23/2026);
                  pendiente de prórroga estatal para 2027 (disponible como simulación opcional).
                </span>
              </li>
            </ul>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onSelectRegion('canarias')}
              className="h-8 rounded-lg bg-sky-700 px-3 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              Simular Canarias
            </button>
          </div>
        </section>
      </div>

      {/* Escala Estatal + 19 Regiones */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <h3 className="text-sm font-bold text-slate-900">
          Escala Estatal 2027 (Art. 63) y las 19 Regiones
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {ESCALA_ESTATAL_2027.map((b, i) => (
            <div
              key={i}
              className="rounded-lg border border-blue-200 bg-blue-50/50 px-2.5 py-1.5 text-xs"
            >
              <span className="text-slate-600">{formatBracketRange(b.from, b.to)}:</span>{' '}
              <strong className="font-mono-num text-blue-800">{formatPct(b.rate)}</strong>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {REGION_ORDER.map((id) => {
            const r = REGIONS_2027[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectRegion(id)}
                className="rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-slate-400 hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    {r.name}
                  </span>
                  <span className="font-mono-num shrink-0 text-[11px] font-semibold text-slate-700">
                    {formatPct(r.minCombinedRate, 1)}–{formatPct(r.maxCombinedRate, 1)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">{r.summary}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
