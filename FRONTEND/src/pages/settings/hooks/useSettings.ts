import { useState } from 'react';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';
import { resetAllMockData } from '@/mocks/db';

/** Preferencias de la página de configuración + reseteo de la capa mock. */
export function useSettings() {
  const { theme, resolvedTheme } = useTheme();
  const [resetOpen, setResetOpen] = useState(false);

  const resetDemoData = () => {
    resetAllMockData();
    toast.success('Datos de demostración restaurados. Recargando…');
    setTimeout(() => window.location.reload(), 700);
  };

  return { theme, resolvedTheme, resetOpen, setResetOpen, resetDemoData };
}
