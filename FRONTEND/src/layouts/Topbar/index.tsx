import { AccountMenu } from '@/components/account/AccountMenu';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MenuToggler } from './MenuToggler';

interface TopbarProps {
  title: string;
  onMenuOpen: () => void;
}

/**
 * Barra superior del panel: toggle de menú, título de sección, tema y usuario.
 * En modo claro va en el azul del CEIS (blanco sobre #0f4c81 = 8,86:1) para no
 * perderse con el fondo; en modo oscuro conserva la superficie de siempre.
 */
export const Topbar: React.FC<TopbarProps> = ({ title, onMenuOpen }) => (
  <header className="sticky top-0 z-30 border-b border-ceis-dark bg-ceis-dark dark:border-border dark:bg-surface">
    <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <MenuToggler onClick={onMenuOpen} />
        <div className="min-w-0">
          <h1 className="text-base font-bold text-white dark:text-fg truncate">{title}</h1>
          <p className="text-xs text-white/80 dark:text-fg-muted truncate">
            Consejo Estudiantil de Ingeniería de Sistemas
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle tone="onDark" />
        <AccountMenu showName tone="onDark" />
      </div>
    </div>
  </header>
);
