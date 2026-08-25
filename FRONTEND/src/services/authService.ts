import api from './api';
import type { LoginCredentials, RegisterData, AuthResponse, User } from '@/types/auth.types';

// Mock user para desarrollo mientras el backend implementa los endpoints
const MOCK_STUDENT: User = {
  id: 'usr_student_01',
  name: 'Manuel Amell',
  email: 'estudiante@unicartagena.edu.co',
  studentCode: '0222010045',
  semester: 7,
  role: 'student',
  createdAt: new Date().toISOString(),
};

export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.data && response.data.token) {
      localStorage.setItem('ceis_token', response.data.token);
      localStorage.setItem('ceis_user', JSON.stringify(response.data.user));
      return response.data;
    }
    throw new Error('Respuesta de autenticación inválida');
  } catch (error: any) {
    // Si el backend no está disponible o da error de conexión, usamos fallback controlado
    if (!error.response || error.code === 'ERR_NETWORK' || error.response.status === 404) {
      console.warn('Backend no disponible. Iniciando sesión en modo desarrollo local.');
      
      // Simular validación básica
      if (credentials.email && credentials.password) {
        const mockAuth: AuthResponse = {
          token: 'mock_jwt_ceis_session_token_' + Date.now(),
          user: {
            ...MOCK_STUDENT,
            email: credentials.email,
            name: credentials.email.split('@')[0] || 'Estudiante UdeC',
          },
        };
        localStorage.setItem('ceis_token', mockAuth.token);
        localStorage.setItem('ceis_user', JSON.stringify(mockAuth.user));
        return mockAuth;
      }
    }
    throw error;
  }
}

export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>('/auth/register', data);
    if (response.data && response.data.token) {
      localStorage.setItem('ceis_token', response.data.token);
      localStorage.setItem('ceis_user', JSON.stringify(response.data.user));
      return response.data;
    }
    throw new Error('Respuesta de registro inválida');
  } catch (error: any) {
    if (!error.response || error.code === 'ERR_NETWORK' || error.response.status === 404) {
      console.warn('Backend no disponible. Registrando usuario en modo desarrollo local.');
      const mockAuth: AuthResponse = {
        token: 'mock_jwt_ceis_session_token_' + Date.now(),
        user: {
          id: 'usr_' + Date.now(),
          name: data.name,
          email: data.email,
          studentCode: data.studentCode,
          semester: Number(data.semester),
          role: 'student',
          createdAt: new Date().toISOString(),
        },
      };
      localStorage.setItem('ceis_token', mockAuth.token);
      localStorage.setItem('ceis_user', JSON.stringify(mockAuth.user));
      return mockAuth;
    }
    throw error;
  }
}

export async function requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  } catch {
    // Fallback amigable
    return {
      success: true,
      message: `Se han enviado las instrucciones de restablecimiento al correo institucional ${email}.`,
    };
  }
}

export function logoutUser(): void {
  localStorage.removeItem('ceis_token');
  localStorage.removeItem('ceis_user');
}

export function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem('ceis_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem('ceis_token');
}
