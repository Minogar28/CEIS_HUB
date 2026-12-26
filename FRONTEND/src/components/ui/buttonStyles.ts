import { cn } from '@/helpers/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98] cursor-pointer focus-visible:ring-offset-surface';

const variants: Record<ButtonVariant, string> = {
  // Un solo color (sin degradado): turquesa de la marca algo más oscuro para 5:1 con el texto blanco
  primary: 'bg-ceis-primary-strong hover:bg-ceis-primary-deep text-white shadow-md hover:shadow-lg focus-visible:ring-ceis-primary/40',
  secondary: 'bg-surface-3 text-fg hover:brightness-95 dark:hover:brightness-125 focus-visible:ring-border-strong',
  outline: 'border-2 border-border bg-transparent hover:bg-surface-3 text-fg focus-visible:ring-border-strong',
  ghost: 'bg-transparent hover:bg-surface-3 text-fg-muted hover:text-fg focus-visible:ring-border-strong',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-md focus-visible:ring-rose-500',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-8 px-3 py-1.5 text-[13px] gap-1.5',
  md: 'min-h-10 px-4 py-2.5 text-sm gap-2',
  lg: 'min-h-12 px-6 py-3 text-base gap-2.5',
};

/** El aspecto de botón, también para enlaces: así nunca hace falta un `<button>` dentro de un `<a>`. */
export const buttonClasses = ({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) => cn(base, variants[variant], sizes[size], className);
