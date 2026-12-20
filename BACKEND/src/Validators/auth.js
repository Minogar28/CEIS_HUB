const { z, email, password, studentCode, semester, personName, honeypotField, patchBody } = require('./common');

const login = {
  body: z.object({
    // Acepta correo o nombre de usuario
    email: z.string().trim().min(1, 'El correo es obligatorio').max(255),
    password: z.string().min(1, 'La contraseña es obligatoria').max(128),
  }),
};

const register = {
  body: z.object({
    firstName: personName('El nombre'),
    lastName: personName('El apellido'),
    email,
    studentCode,
    semester,
    password,
    ...honeypotField,
  }),
};

const forgotPassword = { body: z.object({ email }) };

const resetPassword = {
  body: z.object({
    token: z.string().min(10, 'El enlace no es válido').max(200),
    password,
  }),
};

const verifyEmail = {
  body: z.object({
    token: z.string().min(10, 'El enlace no es válido').max(200),
    password: z.string({ error: 'Ingresa tu contraseña' }).min(1, 'Ingresa tu contraseña').max(128),
  }),
};

const changePassword = {
  body: z.object({
    currentPassword: z.string({ error: 'Ingresa tu contraseña actual' }).min(1, 'Ingresa tu contraseña actual').max(128),
    password,
  }),
};

/** Solo estos campos: correo, código, estado y roles los cambia un administrador. */
const updateProfile = {
  body: patchBody({
    firstName: personName('El nombre'),
    lastName: personName('El apellido'),
    phone: z.string().trim().max(20, 'Máximo 20 caracteres').regex(/^[\d\s()+-]*$/, 'Solo números, espacios y + ( ) -'),
    semester: semester.nullable(),
  }),
};

module.exports = { login, register, verifyEmail, forgotPassword, resetPassword, changePassword, updateProfile };
