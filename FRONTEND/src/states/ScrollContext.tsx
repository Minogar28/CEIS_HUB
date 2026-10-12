import React, { createContext, useContext } from 'react';
import { useWindowScroll, type ScrollInfo } from '@/hooks/useWindowScroll';

const ScrollContext = createContext<ScrollInfo | undefined>(undefined);

/**
 * Suscribe una única vez el listener de scroll de la ventana (vía useWindowScroll)
 * y lo comparte por contexto. Evita que BackToTop, ScrollProgressBar y el
 * auto-ocultado del header de PublicLayout registren cada uno su propio listener.
 */
export const ScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scrollInfo = useWindowScroll();
  return <ScrollContext.Provider value={scrollInfo}>{children}</ScrollContext.Provider>;
};

/** Lee la posición/dirección/progreso de scroll compartidos por ScrollProvider. */
export function useScrollInfo(): ScrollInfo {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollInfo debe usarse dentro de un ScrollProvider');
  }
  return context;
}
