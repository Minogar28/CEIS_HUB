import { AuthProvider } from '@/context/AuthContext';
import AppRoutes from '@/routes/AppRoutes';
import { Toaster } from 'sonner';

export function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster richColors position="top-right" closeButton />
    </AuthProvider>
  );
}

export default App;

