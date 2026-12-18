const { z, idParam, listQuery, email, password, studentCode, semester, personName, entityId } = require('./common');

const status = z.enum(['active', 'inactive']);

const optionalText = (max) => z.string().trim().max(max).optional();

const fields = {
  firstName: personName('El nombre'),
  lastName: personName('El apellido'),
  email,
  studentCode: studentCode.optional().or(z.literal('').transform(() => undefined)),
  semester: semester.optional().nullable(),
  documentType: optionalText(20),
  documentNumber: optionalText(20),
  phone: optionalText(20),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida').optional().nullable(),
  roleIds: z.array(entityId).max(20).optional(),
  status: status.optional(),
};

const list = {
  query: listQuery.extend({
    status: z.enum(['active', 'inactive', 'all']).optional(),
    roleId: z.union([entityId, z.literal('all')]).optional(),
  }),
};

const create = {
  body: z.object({
    ...fields,
    username: z.string().trim().min(3).max(100).regex(/^[a-z0-9._-]+$/i, 'Usuario inválido').optional(),
    password: password.optional(),
  }),
};

const update = { params: idParam, body: z.object(fields).partial() };

const byId = { params: idParam };

module.exports = { list, create, update, byId };
