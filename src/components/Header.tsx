import { MapPin, RotateCcw } from 'lucide-react';
import type { RegionFiscalData } from '../fiscal/types';

interface HeaderProps {
  region: RegionFiscalData;
  onReset: () => void;
}

export function Header({ region, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 shadow-xs ring-1 ring-slate-800">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M14 16H50V24.5H36.5V48H27.5V24.5H14V16Z" fill="#FFFFFF" />
              <rect x="40" y="39" width="10" height="9" rx="4.5" fill="#10B981" />
            </svg>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Tax<span className="text-emerald-600">ES</span>
            </span>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              2027
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:inline-flex">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            <span>{region.name}</span>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            title="Restablecer valores por defecto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
