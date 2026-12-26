import { useState, type ReactNode } from 'react';

interface TruncateTooltipProps {
  children: ReactNode;
  className?: string;
  align?: 'left' | 'right';
}

/**
 * Truncates text onto a single line with ellipsis (`...`) and displays an instant
 * hover tooltip with the full text whenever the content actually overflows (`scrollWidth > clientWidth`).
 * Reads live `textContent` on hover so browser-translated text (ES/EN) is always shown accurately.
 */
export function TruncateTooltip({
  children,
  className = '',
  align = 'left',
}: TruncateTooltipProps) {
  const [tooltipText, setTooltipText] = useState<string | null>(null);

  const handleEnter = (el: HTMLSpanElement) => {
    if (el.scrollWidth > el.clientWidth + 1) {
      const text = (el.textContent ?? '').trim();
      if (text) setTooltipText(text);
    } else {
      setTooltipText(null);
    }
  };

  return (
    <span className="relative min-w-0 max-w-full">
      <span
        onMouseEnter={(e) => handleEnter(e.currentTarget)}
        onMouseLeave={() => setTooltipText(null)}
        onFocus={(e) => handleEnter(e.currentTarget)}
        onBlur={() => setTooltipText(null)}
        title={tooltipText ?? undefined}
        className={`block truncate ${className}`}
      >
        {children}
      </span>

      {tooltipText && (
        <span
          role="tooltip"
          translate="no"
          className={`notranslate pointer-events-none absolute top-full z-40 mt-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium normal-case tracking-normal text-white shadow-md ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {tooltipText}
        </span>
      )}
    </span>
  );
}
