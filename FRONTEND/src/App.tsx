import { AuthProvider } from '@/states/AuthContext';
import { ThemeProvider } from '@/states/ThemeContext';
import AppRoutes from '@/routes/Router';
import { Toaster } from 'sonner';
import { UserCursor } from '@/components/effects/UserCursor';
import { RequiredPasswordChange } from '@/components/account/RequiredPasswordChange';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        <Toaster richColors position="top-right" closeButton />
        <UserCursor />
        <RequiredPasswordChange />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
