const eurFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const eurIntFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numFormatter = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatEUR(value: number): string {
  return eurFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatEURInt(value: number): string {
  return eurIntFormatter.format(Number.isFinite(value) ? Math.round(value) : 0);
}

export function formatPct(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} %`;
}

export function formatSignedEUR(value: number): string {
  const abs = formatEUR(Math.abs(value));
  if (Math.abs(value) < 0.005) return formatEUR(0);
  return value > 0 ? `+${abs}` : `−${abs}`;
}

export function formatBracketRange(from: number, to: number | null): string {
  const f = from === 0 ? '0 €' : `${numFormatter.format(from)} €`;
  if (to === null) {
    return `Más de ${numFormatter.format(from)} €`;
  }
  return `${f} – ${numFormatter.format(to)} €`;
}
