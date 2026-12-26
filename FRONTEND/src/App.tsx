import { AuthProvider } from '@/states/AuthContext';
import { ThemeProvider } from '@/states/ThemeContext';
import AppRoutes from '@/routes/Router';
import { Toaster } from 'sonner';
import { CustomCursor } from '@/components/dusk/CustomCursor';
import { RequiredPasswordChange } from '@/components/account/RequiredPasswordChange';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

/** Debe coincidir con --toast-duration de .ceis-toast en index.css (la línea de tiempo). */
const TOAST_DURATION = 5000;
const TOAST_ICONS = {
  success: <CircleCheck aria-hidden />,
  info: <Info aria-hidden />,
  warning: <TriangleAlert aria-hidden />,
  error: <CircleAlert aria-hidden />,
  close: <X className="h-4 w-4" aria-hidden />,
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        {/* Avisos con forma de alerta: los estilos están en index.css (.ceis-toast) */}
        <Toaster
          position="top-right"
          closeButton
          duration={TOAST_DURATION}
          toastOptions={{ unstyled: true, classNames: { toast: 'ceis-toast' } }}
          icons={TOAST_ICONS}
        />
        {/* Punto y anillo con resorte en toda la página; en táctil o con movimiento reducido no se dibuja */}
        <CustomCursor scope="page" />
        <RequiredPasswordChange />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
