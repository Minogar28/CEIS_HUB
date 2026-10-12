import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  ResetPasswordPayload,
  User,
} from '@/types/auth.types';
import type { UserAccount } from '@/types/security.types';
import { ApiError } from '@/helpers/apiError';
import { delay, mockId } from '../db';
import { clearSessionUserId, getSessionUserId, setSessionUserId } from '../session';
import { rolesCollection } from './roles';
import { usersCollection } from './users';

/**
 * Convierte una cuenta del módulo de Seguridad en el usuario autenticado.
 * El backend hará lo mismo: unir los permisos de todos los roles del usuario.
 */
export function toAuthUser(account: UserAccount): User {
  const permissions = account.isSuperadmin
    ? []
    : Array.from(new Set(account.roles.flatMap((role) => role.permissions)));

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    studentCode: account.studentCode,
    semester: account.semester,
    roles: account.roles,
    permissions,
    isSuperadmin: account.isSuperadmin,
    tutoredSeedbedId: account.tutoredSeedbedId ?? null,
    status: account.status,
    createdAt: account.createdAt,
  };
}

export const authMock = {
  /**
   * Acepta cualquier contraseña de 6+ caracteres para las cuentas sembradas.
   * Correos de prueba: superadmin@ / admin@ / editor@ / estudiante@unicartagena.edu.co
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    await delay(500);
    const email = credentials.email.trim().toLowerCase();
    const account = usersCollection.all().find((u) => u.email.toLowerCase() === email);

    if (!account || credentials.password.length < 6) {
      throw new ApiError('Correo o contraseña incorrectos.', 401, 'INVALID_CREDENTIALS');
    }
    if (account.status === 'inactive') {
      throw new ApiError(
        'Tu cuenta está inactiva. Contacta al consejo estudiantil.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    usersCollection.update(account.id, { lastLoginAt: new Date().toISOString() });
    setSessionUserId(account.id);

    return { token: `mock_jwt_${account.id}_${Date.now()}`, user: toAuthUser(account) };
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    await delay(500);
    const email = data.email.trim().toLowerCase();

    if (usersCollection.all().some((u) => u.email.toLowerCase() === email)) {
      throw new ApiError('Ya existe una cuenta con ese correo.', 409, 'EMAIL_TAKEN', {
        email: 'Ya existe una cuenta con ese correo institucional.',
      });
    }

    const studentRole = rolesCollection.all().find((r) => r.slug === 'estudiante');
    if (!studentRole) {
      throw new ApiError('No se pudo asignar el rol por defecto.', 500, 'DEFAULT_ROLE_MISSING');
    }

    const account = usersCollection.insert({
      id: mockId('usr'),
      name: data.name,
      email,
      studentCode: data.studentCode,
      semester: data.semester,
      status: 'active',
      roles: [studentRole],
      isSuperadmin: false,
      createdAt: new Date().toISOString(),
    });

    setSessionUserId(account.id);
    return { token: `mock_jwt_${account.id}_${Date.now()}`, user: toAuthUser(account) };
  },

  /** Revalida la sesión al recargar la página. */
  async me(): Promise<User> {
    await delay(220);
    const userId = getSessionUserId();

    const account = userId ? usersCollection.find(userId) : undefined;
    if (!account) {
      throw new ApiError('Tu sesión expiró. Inicia sesión nuevamente.', 401, 'UNAUTHENTICATED');
    }

    return toAuthUser(account);
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    await delay(600);
    // Nunca se revela si el correo existe: evita enumerar cuentas
    return {
      message: `Si ${email} corresponde a una cuenta registrada, recibirás las instrucciones en tu bandeja.`,
    };
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    await delay(500);
    if (!payload.token) {
      throw new ApiError('El enlace de restablecimiento no es válido o expiró.', 400, 'INVALID_TOKEN');
    }
    return { message: 'Tu contraseña fue restablecida correctamente.' };
  },

  logout(): void {
    clearSessionUserId();
  },
};
