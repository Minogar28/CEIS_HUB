import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { useTheme, type ThemeMode } from '@/hooks/useTheme';

const OPTIONS: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'light', label: 'Claro', icon: <Sun className="w-3.5 h-3.5" /> },
  { mode: 'system', label: 'Sistema', icon: <Monitor className="w-3.5 h-3.5" /> },
  { mode: 'dark', label: 'Oscuro', icon: <Moon className="w-3.5 h-3.5" /> },
];

export interface ThemeToggleProps {
  /** 'switch' alterna claro/oscuro con un botón; 'group' muestra las 3 opciones. */
  variant?: 'switch' | 'group';
  /** 'onDark': botón sobre la barra azul del panel (blanco en modo claro; en oscuro, igual que siempre). */
  tone?: 'default' | 'onDark';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'switch', tone = 'default', className }) => {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  if (variant === 'group') {
    return (
      <div
        role="radiogroup"
        aria-label="Tema de la interfaz"
        className={cn('inline-flex items-center gap-1 p-1 rounded-xl bg-surface-3', className)}
      >
        {OPTIONS.map((opt) => (
          <button
            key={opt.mode}
            type="button"
            role="radio"
            aria-checked={theme === opt.mode}
            onClick={() => setTheme(opt.mode)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer',
              theme === opt.mode
                ? 'bg-surface text-fg shadow-sm'
                : 'text-fg-muted hover:text-fg'
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={resolvedTheme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      aria-label={resolvedTheme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={cn(
        'inline-flex items-center justify-center w-9 h-9 rounded-xl transition-all cursor-pointer focus:outline-none focus:ring-2',
        tone === 'onDark'
          ? 'text-white hover:bg-white/10 focus:ring-white/80 dark:text-fg-muted dark:hover:bg-surface-3 dark:hover:text-fg dark:focus:ring-ceis-primary/40'
          : 'text-fg-muted hover:bg-surface-3 hover:text-fg focus:ring-ceis-primary/40',
        className
      )}
    >
      {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
};

export default ThemeToggle;
