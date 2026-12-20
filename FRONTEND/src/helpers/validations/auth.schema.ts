import { z } from 'zod';

/** Dominio institucional de la Universidad de Cartagena. */
export const INSTITUTIONAL_DOMAIN = '@unicartagena.edu.co';

const password = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .regex(/[a-z]/, 'Debe incluir al menos una letra minúscula')
  .regex(/[A-Z]/, 'Debe incluir al menos una letra mayúscula')
  .regex(/[0-9]/, 'Debe incluir al menos un número');

/** Misma regla que el backend (Validators/common.js#personName). */
export const personName = (requiredMessage: string) =>
  z.string().trim().min(2, requiredMessage).max(100, 'Es demasiado largo');

export const loginSchema = z.object({
  // El backend acepta el correo o el nombre de usuario
  email: z.string().trim().min(1, 'Ingresa tu correo o nombre de usuario'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/** Confirmar el correo del registro: se pide la clave que se eligió al registrarse. */
export const verifyEmailSchema = z.object({
  password: z.string().min(1, 'Escribe la contraseña que elegiste al registrarte'),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export const registerSchema = z
  .object({
    firstName: personName('Ingresa tus nombres'),
    lastName: personName('Ingresa tus apellidos'),
    email: z
      .string()
      .min(1, 'El correo es obligatorio')
      .email('Ingresa un correo válido')
      .refine(
        (value) => value.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN),
        `Debes usar tu correo institucional (${INSTITUTIONAL_DOMAIN})`
      ),
    studentCode: z
      .string()
      .min(1, 'El código estudiantil es obligatorio')
      .regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
    semester: z.coerce
      .number<number>({ error: 'Selecciona tu semestre' })
      .int()
      .min(1, 'El semestre mínimo es 1')
      .max(10, 'El semestre máximo es 10'),
    password,
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
    website: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'El correo es obligatorio').email('Ingresa un correo válido'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Ingresa tu contraseña actual'),
    password,
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })
  .refine((data) => data.password !== data.currentPassword, {
    message: 'Debe ser distinta de la actual',
    path: ['password'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
