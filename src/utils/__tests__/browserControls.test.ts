import { describe, expect, it } from 'vitest';
import {
  detectBrowserKind,
  getBrowserNativeTranslateHint,
  preserveWhitespace,
  shouldTranslateText,
} from '../browserTranslate';
import {
  clampZoom,
  ZOOM_DEFAULT,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP,
} from '../pageZoom';
import { loadInitialTheme } from '../theme';

describe('Theme utilities (theme.ts)', () => {
  it('defaults cleanly to light mode in non-browser environments', () => {
    expect(loadInitialTheme()).toBe('light');
  });
});

describe('Native page zoom utilities (pageZoom.ts)', () => {
  it('clamps and snaps zoom values to valid 5% steps within [75, 150]', () => {
    expect(clampZoom(100)).toBe(ZOOM_DEFAULT);
    expect(clampZoom(50)).toBe(ZOOM_MIN);
    expect(clampZoom(220)).toBe(ZOOM_MAX);
    expect(clampZoom(103)).toBe(105);
    expect(clampZoom(102)).toBe(100);
    expect(clampZoom(Number.NaN)).toBe(ZOOM_DEFAULT);
    expect(clampZoom(ZOOM_DEFAULT + ZOOM_STEP)).toBe(105);
  });
});

describe('Browser native translate utilities (browserTranslate.ts)', () => {
  it('identifies translatable natural language and skips numbers, euros, percentages and codes', () => {
    expect(shouldTranslateText('Neto mensual')).toBe(true);
    expect(shouldTranslateText(' del bruto')).toBe(true);
    expect(shouldTranslateText('€/año')).toBe(true);
    expect(shouldTranslateText('Más de 300.000,00 €')).toBe(true);
    expect(shouldTranslateText('TÚ · P72')).toBe(true);

    expect(shouldTranslateText('')).toBe(false);
    expect(shouldTranslateText('   ')).toBe(false);
    expect(shouldTranslateText('35.000,00 €')).toBe(false);
    expect(shouldTranslateText('−190,17 €')).toBe(false);
    expect(shouldTranslateText('19,50 %')).toBe(false);
    expect(shouldTranslateText('2027')).toBe(false);
    expect(shouldTranslateText('25k')).toBe(false);
    expect(shouldTranslateText('15k €')).toBe(false);
    expect(shouldTranslateText('P50')).toBe(false);
    expect(shouldTranslateText('A1')).toBe(false);
    expect(shouldTranslateText('km')).toBe(false);
  });

  it('preserves exact leading and trailing whitespace around translated fragments', () => {
    expect(preserveWhitespace(' del bruto', 'of gross')).toBe(' of gross');
    expect(preserveWhitespace('Bruto: ', 'Gross:')).toBe('Gross: ');
    expect(preserveWhitespace('  / mes total\n', '/ month total')).toBe('  / month total\n');
    expect(preserveWhitespace('Resumen', 'Summary')).toBe('Summary');
  });

  it('detects major browsers accurately and returns tailored native translate guidance', () => {
    expect(
      detectBrowserKind(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
      )
    ).toBe('safari');
    expect(
      detectBrowserKind(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:132.0) Gecko/20100101 Firefox/132.0'
      )
    ).toBe('firefox');
    expect(
      detectBrowserKind(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0'
      )
    ).toBe('edge');
    expect(
      detectBrowserKind(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
      )
    ).toBe('chrome');

    expect(getBrowserNativeTranslateHint('safari').title).toContain('Safari');
    expect(getBrowserNativeTranslateHint('firefox').title).toContain('Firefox');
    expect(getBrowserNativeTranslateHint('chrome').title).toContain('Chrome');
    expect(getBrowserNativeTranslateHint('edge').title).toContain('Edge');
  });
});
