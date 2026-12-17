const { z, idParam, email, semester, optionalUrl, optionalImage } = require('./common');

const fields = {
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(3, 'El nombre es obligatorio').max(120),
  role: z.string({ required_error: 'El cargo es obligatorio' }).trim().min(2, 'El cargo es obligatorio').max(120),
  semester,
  email,
  bio: z.string().trim().max(1000).default(''),
  avatar: optionalImage,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isExecutive: z.boolean().default(false),
  order: z.coerce.number().int().min(0).max(999).default(0),
};

const partial = z.object({
  name: fields.name,
  role: fields.role,
  semester,
  email,
  bio: z.string().trim().max(1000),
  avatar: optionalImage,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isExecutive: z.boolean(),
  order: z.coerce.number().int().min(0).max(999),
}).partial();

module.exports = {
  create: { body: z.object(fields) },
  update: { params: idParam, body: partial },
  byId: { params: idParam },
};
