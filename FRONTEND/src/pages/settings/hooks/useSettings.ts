import { useTheme } from '@/hooks/useTheme';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getApiHealth } from '@/services/health.service';

/** Preferencias de la página de configuración + estado del backend. */
export function useSettings() {
  const { theme, resolvedTheme } = useTheme();
  const { data: health, isLoading: isCheckingHealth } = useAsyncResource(getApiHealth, []);

  return { theme, resolvedTheme, health, isCheckingHealth };
}
