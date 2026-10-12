import { Menu } from 'lucide-react';

export const MenuToggler: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Abrir menú"
    className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-fg-muted hover:bg-surface-3 hover:text-fg cursor-pointer"
  >
    <Menu className="w-5 h-5" />
  </button>
);
