import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ThemeToggleButtonProps {
  variant?: 'header' | 'darkHeader' | 'footer';
  showLabel?: boolean;
}

export function ThemeToggleButton({
  variant = 'header',
  showLabel = false,
}: ThemeToggleButtonProps) {
  const { isDark, toggleTheme } = useTheme();

  const label = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
  const ariaLabel = isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن';

  const variantClasses =
    variant === 'darkHeader'
      ? 'min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 border border-white/10'
      : variant === 'footer'
      ? 'min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
      : 'min-h-[40px] min-w-[40px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-amber-300 dark:border-slate-700';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={ariaLabel}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      className={`flex items-center justify-center gap-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${variantClasses}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 shrink-0" />
      ) : (
        <Moon className="w-4 h-4 shrink-0" />
      )}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
