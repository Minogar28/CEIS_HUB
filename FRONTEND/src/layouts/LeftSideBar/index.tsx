import { useRef } from 'react';
import { X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { LogoBox } from './LogoBox';
import { AppMenu } from './AppMenu';

interface LeftSideBarProps {
  open: boolean;
  onClose: () => void;
}

/** Cajón del menú en móvil: es un diálogo, así que retiene el foco y lo devuelve al botón. */
const MobileDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const ref = useRef<HTMLElement>(null);
  useDialogFocus(ref, true);
  return (
    <div className="lg:hidden fixed inset-0 z-100 flex">
      <div className="absolute inset-0 bg-overlay backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Menú del panel"
        tabIndex={-1}
        className="relative w-72 max-w-[85vw] flex flex-col bg-surface border-r border-border h-full focus:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="absolute top-3 right-2 p-3 rounded-lg text-fg-subtle hover:bg-surface-3 hover:text-fg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <LogoBox onClick={onClose} />
        <AppMenu onNavigate={onClose} />
      </aside>
    </div>
  );
};

/** Wrapper responsive del menú lateral: fijo en desktop, drawer en móvil. */
export const LeftSideBar: React.FC<LeftSideBarProps> = ({ open, onClose }) => (
  <>
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
      <LogoBox />
      <AppMenu />
    </aside>

    {open && <MobileDrawer onClose={onClose} />}
  </>
);
