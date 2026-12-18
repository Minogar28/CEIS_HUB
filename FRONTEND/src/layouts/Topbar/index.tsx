import { AccountMenu } from '@/components/account/AccountMenu';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MenuToggler } from './MenuToggler';

interface TopbarProps {
  title: string;
  onMenuOpen: () => void;
}

/** Barra superior del panel: toggle de menú, título de sección, tema y usuario. */
export const Topbar: React.FC<TopbarProps> = ({ title, onMenuOpen }) => (
  <header className="sticky top-0 z-30 border-b border-border bg-surface">
    <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <MenuToggler onClick={onMenuOpen} />
        <div className="min-w-0">
          <h1 className="text-base font-bold text-fg truncate">{title}</h1>
          <p className="text-xs text-fg-muted truncate">
            Consejo Estudiantil de Ingeniería de Sistemas
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <AccountMenu showName />
      </div>
    </div>
  </header>
);
