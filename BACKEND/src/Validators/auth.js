const { z, email, password, studentCode, semester, personName, honeypotField } = require('./common');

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

module.exports = { login, register, forgotPassword, resetPassword };
