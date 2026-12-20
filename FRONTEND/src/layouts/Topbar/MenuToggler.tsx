import { Menu } from 'lucide-react';

export const MenuToggler: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Abrir menú"
    className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white dark:text-fg-muted dark:hover:bg-surface-3 dark:hover:text-fg dark:focus-visible:outline-ceis-primary cursor-pointer"
  >
    <Menu className="w-5 h-5" />
  </button>
);
