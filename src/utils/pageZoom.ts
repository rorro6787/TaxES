export const ZOOM_MIN = 75;
export const ZOOM_MAX = 150;
export const ZOOM_STEP = 5;
export const ZOOM_DEFAULT = 100;

const ZOOM_STORAGE_KEY = 'taxes_page_zoom_pct';

export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return ZOOM_DEFAULT;
  const snapped = Math.round(value / ZOOM_STEP) * ZOOM_STEP;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, snapped));
}

export function loadSavedZoom(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return ZOOM_DEFAULT;
    const raw = window.localStorage.getItem(ZOOM_STORAGE_KEY);
    if (!raw) return ZOOM_DEFAULT;
    return clampZoom(Number(raw));
  } catch {
    return ZOOM_DEFAULT;
  }
}

export function saveZoom(pct: number): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const clamped = clampZoom(pct);
    if (clamped === ZOOM_DEFAULT) {
      window.localStorage.removeItem(ZOOM_STORAGE_KEY);
    } else {
      window.localStorage.setItem(ZOOM_STORAGE_KEY, String(clamped));
    }
  } catch {
    // Ignore storage errors (private browsing / restricted storage)
  }
}

/**
 * Applies native CSS `zoom` on the document root element (<html>),
 * supported natively across Chrome, Edge, Safari, and Firefox 126+.
 */
export function applyNativePageZoom(pct: number): number {
  const clamped = clampZoom(pct);
  const factor = clamped / 100;

  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    root.style.setProperty('--app-zoom', String(factor));
    // Clear inline zoom at 100% so default rendering stays completely untouched
    root.style.zoom = clamped === ZOOM_DEFAULT ? '' : String(factor);
  }

  return clamped;
}
