import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Languages,
  Loader2,
  MapPin,
  Moon,
  RotateCcw,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { RegionFiscalData } from '../fiscal/types';
import type { ThemeMode } from '../utils/theme';
import {
  browserTranslator,
  detectBrowserKind,
  getBrowserNativeTranslateHint,
  isExternallyTranslatedByBrowser,
  loadSavedLanguage,
  type PageLanguage,
  type TranslateStateStatus,
} from '../utils/browserTranslate';
import { clampZoom, ZOOM_DEFAULT, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from '../utils/pageZoom';

interface HeaderProps {
  region: RegionFiscalData;
  zoomPct: number;
  onZoomChange: (nextZoomPct: number) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onReset: () => void;
}

export function Header({
  region,
  zoomPct,
  onZoomChange,
  theme,
  onToggleTheme,
  onReset,
}: HeaderProps) {
  const [draftZoom, setDraftZoom] = useState<number>(zoomPct);
  const isDraggingZoomRef = useRef(false);
  const draftZoomRef = useRef(zoomPct);

  useEffect(() => {
    if (!isDraggingZoomRef.current) {
      setDraftZoom(zoomPct);
      draftZoomRef.current = zoomPct;
    }
  }, [zoomPct]);

  const commitDraftZoom = () => {
    if (!isDraggingZoomRef.current) return;
    isDraggingZoomRef.current = false;
    const target = clampZoom(draftZoomRef.current);
    if (target !== zoomPct) {
      onZoomChange(target);
    }
  };
  const [lang, setLang] = useState<PageLanguage>(() =>
    isExternallyTranslatedByBrowser() ? 'en' : 'es'
  );
  const [translateStatus, setTranslateStatus] = useState<TranslateStateStatus>(() =>
    isExternallyTranslatedByBrowser() ? 'translated_browser' : 'idle'
  );
  const [downloadPct, setDownloadPct] = useState<number | null>(null);
  const [hintMode, setHintMode] = useState<'none' | 'enable_browser' | 'disable_browser'>('none');

  const zoomControlRef = useRef<HTMLDivElement>(null);
  const langPopoverRef = useRef<HTMLDivElement>(null);

  // Allow smooth mouse-wheel zoom directly on the zoom scroll control
  useEffect(() => {
    const el = zoomControlRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      onZoomChange(clampZoom(zoomPct + delta));
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [zoomPct, onZoomChange]);

  // Restore saved English preference automatically ONLY if on-device model is already downloaded
  useEffect(() => {
    let cancelled = false;
    if (loadSavedLanguage() !== 'en' || isExternallyTranslatedByBrowser()) return;

    void browserTranslator.checkNativeApiAvailability().then((avail) => {
      if (cancelled) return;
      if (avail === 'available' || avail === 'readily') {
        void browserTranslator.translateToEnglish({
          onStatusChange: (status, pct) => {
            if (cancelled) return;
            setTranslateStatus(status);
            setDownloadPct(pct ?? null);
            if (status === 'translated_api') setLang('en');
          },
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync automatically if the user triggers the browser's own toolbar/context-menu translator
  useEffect(() => {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const html = document.documentElement;

    const observer = new MutationObserver(() => {
      if (html.dataset.taxesApiTranslated === 'true') return;
      const externalEn = isExternallyTranslatedByBrowser();
      if (externalEn) {
        setLang('en');
        setTranslateStatus('translated_browser');
        setHintMode('none');
      } else if (browserTranslator.language === 'es') {
        setLang('es');
        setTranslateStatus('idle');
      }
    });

    observer.observe(html, { attributes: true, attributeFilter: ['class', 'lang'] });
    return () => observer.disconnect();
  }, []);

  // Dismiss helper popover on outside click or Escape
  useEffect(() => {
    if (hintMode === 'none') return;

    const handleClickOutside = (e: MouseEvent) => {
      if (langPopoverRef.current && !langPopoverRef.current.contains(e.target as Node)) {
        setHintMode('none');
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHintMode('none');
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [hintMode]);

  const handleSelectLanguage = async (target: PageLanguage) => {
    setHintMode('none');

    if (target === 'es') {
      if (translateStatus === 'translated_browser' && browserTranslator.language !== 'en') {
        setHintMode('disable_browser');
        return;
      }
      browserTranslator.restoreSpanish();
      setLang('es');
      setTranslateStatus('idle');
      setDownloadPct(null);
      return;
    }

    // Target === 'en'
    if (
      lang === 'en' &&
      (translateStatus === 'translated_api' || translateStatus === 'translated_browser')
    ) {
      return;
    }

    const ok = await browserTranslator.translateToEnglish({
      onStatusChange: (status, pct) => {
        setTranslateStatus(status);
        setDownloadPct(pct ?? null);
      },
    });

    if (ok) {
      setLang('en');
      setDownloadPct(null);
    } else {
      setLang(isExternallyTranslatedByBrowser() ? 'en' : 'es');
      setDownloadPct(null);
      setHintMode('enable_browser');
    }
  };

  const isBusy = translateStatus === 'downloading' || translateStatus === 'translating';
  const browserHint = getBrowserNativeTranslateHint(detectBrowserKind());

  return (
    <header className="@container sticky top-0 z-30 shrink-0 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 shadow-xs ring-1 ring-slate-800 sm:h-9 sm:w-9">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="h-5 w-5 sm:h-6 sm:w-6"
              aria-hidden="true"
            >
              <path d="M14 16H50V24.5H36.5V48H27.5V24.5H14V16Z" fill="#FFFFFF" />
              <rect x="40" y="39" width="10" height="9" rx="4.5" fill="#10B981" />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span
              translate="no"
              className="notranslate text-base font-bold tracking-tight text-slate-900 sm:text-lg"
            >
              Tax<span className="text-emerald-600">ES</span>
            </span>
            <span
              translate="no"
              className="notranslate hidden rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 sm:inline-block"
            >
              2027
            </span>
            <a
              href={`https://github.com/rorro6787/TaxES/releases/tag/v${__APP_VERSION__}`}
              target="_blank"
              rel="noopener noreferrer"
              translate="no"
              title={`Versión v${__APP_VERSION__} — ver notas de la versión en GitHub`}
              className="notranslate hidden rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition-colors hover:bg-slate-200/80 hover:text-slate-900 lg:inline-block"
            >
              v{__APP_VERSION__}
            </a>
          </div>
        </div>

        {/* Utility Toolbar: Region + Native Zoom Scroll + Native ES/EN Translate + Reset */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          {/* Active Region Badge */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 @[960px]:inline-flex">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{region.name}</span>
          </div>

          {/* Native CSS Zoom Scroll Control */}
          <div
            ref={zoomControlRef}
            translate="no"
            className="notranslate inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/90 px-1.5 sm:gap-1.5 sm:px-2"
            title="Zoom nativo de la página (arrastra, usa la rueda del ratón o pulsa el porcentaje para restablecer)"
          >
            <button
              type="button"
              onClick={() => onZoomChange(clampZoom(zoomPct - ZOOM_STEP))}
              disabled={draftZoom <= ZOOM_MIN}
              aria-label="Reducir zoom"
              className="hidden h-5 w-5 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-200/80 hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent sm:inline-flex cursor-pointer disabled:cursor-not-allowed"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <input
              type="range"
              aria-label="Zoom de la página"
              aria-valuetext={`${draftZoom} %`}
              min={ZOOM_MIN}
              max={ZOOM_MAX}
              step={ZOOM_STEP}
              value={draftZoom}
              onPointerDown={() => {
                isDraggingZoomRef.current = true;
                window.addEventListener('pointerup', commitDraftZoom, { once: true });
                window.addEventListener('pointercancel', commitDraftZoom, { once: true });
              }}
              onChange={(e) => {
                const next = clampZoom(Number(e.target.value));
                setDraftZoom(next);
                draftZoomRef.current = next;
                // Commit immediately for keyboard adjustments; defer pointer drags until release
                // so CSS zoom never shifts the slider track underneath the cursor mid-drag.
                if (!isDraggingZoomRef.current) {
                  onZoomChange(next);
                }
              }}
              onPointerUp={commitDraftZoom}
              onPointerCancel={commitDraftZoom}
              onBlur={commitDraftZoom}
              onDoubleClick={() => {
                isDraggingZoomRef.current = false;
                setDraftZoom(ZOOM_DEFAULT);
                draftZoomRef.current = ZOOM_DEFAULT;
                onZoomChange(ZOOM_DEFAULT);
              }}
              className="zoom-slider w-12 sm:w-20"
            />

            <button
              type="button"
              onClick={() => onZoomChange(clampZoom(zoomPct + ZOOM_STEP))}
              disabled={draftZoom >= ZOOM_MAX}
              aria-label="Aumentar zoom"
              className="hidden h-5 w-5 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-200/80 hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent sm:inline-flex cursor-pointer disabled:cursor-not-allowed"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                isDraggingZoomRef.current = false;
                setDraftZoom(ZOOM_DEFAULT);
                draftZoomRef.current = ZOOM_DEFAULT;
                onZoomChange(ZOOM_DEFAULT);
              }}
              title="Restablecer zoom al 100 %"
              className={`font-mono-num min-w-[38px] rounded px-1 py-0.5 text-center text-[11px] font-semibold transition-colors cursor-pointer ${
                draftZoom !== ZOOM_DEFAULT
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200/80'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {draftZoom}%
            </button>
          </div>

          {/* Native Browser ES / EN Translate Toggle */}
          <div ref={langPopoverRef} className="relative">
            <div
              translate="no"
              role="group"
              aria-label="Idioma / Language (traductor nativo del navegador)"
              className="notranslate inline-flex h-8 items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100/90 p-0.5"
            >
              <span className="hidden items-center pl-1.5 pr-0.5 text-slate-500 sm:inline-flex">
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                ) : (
                  <Languages className="h-3.5 w-3.5" />
                )}
              </span>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleSelectLanguage('es')}
                aria-pressed={lang === 'es'}
                title="Ver en español (original)"
                className={`h-full rounded-md px-2 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                  lang === 'es'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                ES
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleSelectLanguage('en')}
                aria-pressed={lang === 'en'}
                title="Traducir al inglés con el traductor nativo del navegador"
                className={`inline-flex h-full items-center gap-1 rounded-md px-2 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                  lang === 'en'
                    ? 'bg-slate-900 text-emerald-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>
                  {translateStatus === 'downloading' && downloadPct !== null
                    ? `${downloadPct}%`
                    : 'EN'}
                </span>
              </button>
            </div>

            {/* Browser-Native Translate Guidance Popover (when JS Translator API is unavailable or browser toolbar is active) */}
            {hintMode !== 'none' && (
              <div
                translate="no"
                role="dialog"
                aria-label="Traductor nativo del navegador"
                className="notranslate absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-lg ring-1 ring-slate-900/5 sm:w-80"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Languages className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      {hintMode === 'disable_browser'
                        ? 'Volver al español original'
                        : browserHint.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHintMode('none')}
                    aria-label="Cerrar aviso"
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {hintMode === 'enable_browser' ? (
                  <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                    <p>{browserHint.steps}</p>
                    <p className="text-[11px] text-slate-400">
                      Este navegador no expone su traductor por código (la API nativa{' '}
                      <code className="font-mono text-slate-500">Translator</code> funciona con un
                      clic en Chrome 138+ y Edge 148+).
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    La página está traducida desde la barra del navegador. Pulsa el icono de
                    traducción en tu barra de direcciones y elige «Mostrar original» para volver a
                    español.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Documentation Link (automatically matches active ES/EN language) */}
          <a
            href={
              lang === 'en'
                ? 'https://rorro6787.github.io/TaxES/docs/en/'
                : 'https://rorro6787.github.io/TaxES/docs/'
            }
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir documentación de TaxES"
            title="Documentación y guía de uso de TaxES"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 sm:px-3"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
            <span translate="no" className="notranslate hidden md:inline">
              Docs
            </span>
          </a>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            translate="no"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="notranslate inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Reset Button */}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:px-3 cursor-pointer"
            title="Restablecer valores por defecto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reiniciar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
