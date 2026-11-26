import { useStore } from '../context/StoreContext';
import { THEME_OPTIONS } from '../types';

interface ThemeSwitcherProps {
  variant?: 'footer' | 'surface' | 'header';
}

export function ThemeSwitcher({ variant = 'surface' }: ThemeSwitcherProps) {
  const { theme, setTheme, showToast } = useStore();

  if (variant === 'header') {
    return (
      <div
        role="group"
        aria-label="Color theme"
        className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-[var(--kpp-border)] bg-[var(--kpp-surface)] shrink-0"
      >
        {THEME_OPTIONS.map((option) => {
          const active = theme === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setTheme(option.id);
                showToast(`Theme: ${option.label}`);
              }}
              aria-label={`Switch to ${option.label} theme`}
              aria-pressed={active}
              title={option.label}
              className={`w-4 h-4 rounded-full transition-transform cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kpp-accent)] ${
                active
                  ? 'ring-2 ring-offset-2 ring-[var(--kpp-text)] ring-offset-[var(--kpp-surface)] scale-110'
                  : 'opacity-80 hover:opacity-100 hover:scale-105 border border-black/15'
              }`}
              style={{ backgroundColor: option.swatch }}
            />
          );
        })}
      </div>
    );
  }

  const isFooter = variant === 'footer';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {THEME_OPTIONS.map((option) => {
        const active = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              setTheme(option.id);
              showToast(`Theme changed to ${option.label}`);
            }}
            aria-pressed={active}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              isFooter
                ? active
                  ? 'border-white bg-white/15 text-white'
                  : 'border-white/20 text-[var(--kpp-footer-muted)] hover:border-white/50 hover:text-white'
                : active
                ? 'border-[var(--kpp-accent)] bg-[var(--kpp-accent-soft)] text-[var(--kpp-text)]'
                : 'border-[var(--kpp-border-strong)] bg-[var(--kpp-surface)] text-[var(--kpp-text-secondary)] hover:border-[var(--kpp-text)]'
            }`}
          >
            <span
              className="w-3 h-3 rounded-full shrink-0 border border-black/20"
              style={{ backgroundColor: option.swatch }}
              aria-hidden="true"
            />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
