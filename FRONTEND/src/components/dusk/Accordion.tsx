/**
 * Acordeón animado con Motion, al estilo del Motion Accordion de DuskUI: los paneles abren con un
 * resorte y su contenido aparece con un fundido; un resaltado suave se desliza entre los
 * elementos bajo el cursor y el abierto lleva un contorno discreto. Los paneles cerrados siguen
 * en el DOM como `inert`: no reciben foco y los lectores de pantalla los saltan.
 *
 * Patrón WAI-ARIA: cada disparador es un botón dentro de un encabezado, con aria-expanded y
 * aria-controls; flechas, Inicio y Fin mueven el foco entre disparadores.
 */
import React, { createContext, useContext, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/helpers/utils';

interface AccordionContextValue {
  open: string[];
  toggle: (value: string) => void;
  hovered: string | null;
  setHovered: (value: string | null) => void;
  highlightId: string;
  reduced: boolean;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const ItemContext = createContext<{ value: string; isOpen: boolean; triggerId: string; panelId: string } | null>(null);

const useAccordion = () => {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error('Los elementos del acordeón van dentro de <Accordion>');
  return ctx;
};
const useItem = () => {
  const ctx = useContext(ItemContext);
  if (!ctx) throw new Error('AccordionTrigger y AccordionContent van dentro de <AccordionItem>');
  return ctx;
};

export interface AccordionProps {
  /** Uno abierto a la vez, o varios. */
  type?: 'single' | 'multiple';
  /** Abiertos al montar. */
  defaultValue?: string[];
  className?: string;
  children: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({ type = 'multiple', defaultValue = [], className, children }) => {
  const [open, setOpen] = useState<string[]>(defaultValue);
  const [hovered, setHovered] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const highlightId = useId();
  const reduced = Boolean(useReducedMotion());

  const toggle = (value: string) =>
    setOpen((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : type === 'single' ? [value] : [...prev, value]));

  // Flechas, Inicio y Fin recorren los disparadores
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const triggers = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-accordion-trigger]') ?? []);
    const current = triggers.indexOf(document.activeElement as HTMLElement);
    if (current === -1) return;
    e.preventDefault();
    const last = triggers.length - 1;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? last : e.key === 'ArrowDown' ? (current === last ? 0 : current + 1) : current === 0 ? last : current - 1;
    triggers[next]?.focus();
  };

  return (
    <AccordionContext.Provider value={{ open, toggle, hovered, setHovered, highlightId, reduced }}>
      <div ref={rootRef} className={cn('space-y-2', className)} onKeyDown={onKeyDown} onMouseLeave={() => setHovered(null)}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

export const AccordionItem: React.FC<{ value: string; className?: string; children: React.ReactNode }> = ({ value, className, children }) => {
  const { open, hovered, setHovered, highlightId, reduced } = useAccordion();
  const isOpen = open.includes(value);
  const id = useId();

  return (
    <ItemContext.Provider value={{ value, isOpen, triggerId: `${id}-trigger`, panelId: `${id}-panel` }}>
      <div
        onMouseEnter={() => setHovered(value)}
        className={cn(
          'relative rounded-2xl border transition-colors duration-200',
          isOpen ? 'border-border bg-surface shadow-sm' : 'border-transparent',
          className
        )}
      >
        {/* Resaltado que se desliza entre elementos bajo el cursor */}
        <AnimatePresence>
          {hovered === value && !isOpen && (
            <motion.span
              layoutId={highlightId}
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-2xl bg-surface-3/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
        </AnimatePresence>
        <div className="relative">{children}</div>
      </div>
    </ItemContext.Provider>
  );
};

export const AccordionTrigger: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => {
  const { toggle, reduced } = useAccordion();
  const { value, isOpen, triggerId, panelId } = useItem();
  return (
    <h3 className="m-0">
      <button
        type="button"
        id={triggerId}
        data-accordion-trigger
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => toggle(value)}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary',
          className
        )}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <motion.span
          aria-hidden
          className="shrink-0 text-fg-subtle"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
    </h3>
  );
};

export const AccordionContent: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => {
  const { reduced } = useAccordion();
  const { isOpen, triggerId, panelId } = useItem();
  return (
    <motion.div
      id={panelId}
      role="region"
      aria-labelledby={triggerId}
      inert={!isOpen}
      initial={false}
      animate={{ height: isOpen ? 'auto' : 0 }}
      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32, mass: 0.9 }}
      className="overflow-hidden"
    >
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : -4 }}
        transition={reduced ? { duration: 0 } : { duration: isOpen ? 0.25 : 0.12, delay: isOpen ? 0.05 : 0 }}
        className={cn('px-4 pb-4', className)}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export default Accordion;
