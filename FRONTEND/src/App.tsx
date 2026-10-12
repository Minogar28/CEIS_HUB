import { AuthProvider } from '@/states/AuthContext';
import { ThemeProvider } from '@/states/ThemeContext';
import AppRoutes from '@/routes/Router';
import { Toaster } from 'sonner';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        <Toaster richColors position="top-right" closeButton />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
