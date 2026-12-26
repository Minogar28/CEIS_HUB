import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Plus, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useEscapeKey } from '@/hooks/useEscapeKey';

export interface AddMenuOption {
  label: string;
  description: string;
  icon: LucideIcon;
  onSelect: () => void;
}

/** Un solo botón «Agregar» que reúne todo lo que se puede crear en la carpeta. */
export const AddMenu: React.FC<{ options: AddMenuOption[] }> = ({ options }) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeAndRestoreFocus = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);
  useEscapeKey(closeAndRestoreFocus, open);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Flechas arriba/abajo recorren las opciones
  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        ref={buttonRef}
        variant="primary"
        size="sm"
        leftIcon={<Plus className="h-4 w-4" />}
        rightIcon={<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        Agregar
      </Button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Agregar"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-border bg-surface p-1.5 shadow-xl animate-menu-in"
        >
          {options.map(({ label, description, icon: Icon, onSelect }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => {
                // El diálogo que se abra devolverá el foco aquí, no a una opción que ya no existe
                buttonRef.current?.focus();
                setOpen(false);
                onSelect();
              }}
              className="flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface-3 focus-visible:bg-surface-3 focus-visible:outline-none"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ceis-primary" aria-hidden />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-fg">{label}</span>
                <span className="block text-[13px] text-fg-muted">{description}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AddMenu;
