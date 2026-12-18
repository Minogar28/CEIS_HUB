import { z } from 'zod';
import { optionalImageSchema } from '@/helpers/media';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona una fecha');
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Ingresa una URL válida (https://…)');

/** Mismas reglas que BACKEND/src/Validators/content.js (events). */
export const eventFormSchema = z
  .object({
    title: z.string().trim().min(5, 'El título debe tener al menos 5 caracteres').max(200),
    // Sale del catálogo de tipos (editable en Catálogos)
    type: z.string().min(1, 'Selecciona un tipo de evento'),
    status: z.enum(['open', 'closed', 'finished']),
    startDate: isoDate,
    endDate: z.union([isoDate, z.literal('')]),
    time: z.string().trim().max(60),
    location: z.string().trim().max(200),
    isVirtual: z.boolean(),
    virtualLink: optionalUrl,
    description: z.string().trim().min(10, 'Describe el evento (mín. 10 caracteres)').max(400),
    fullDescription: z.string().trim().max(20000),
    imageUrl: optionalImageSchema,
    /** Vacío = sin límite de cupos. */
    capacity: z
      .string()
      .trim()
      .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) > 0), 'Debe ser un número mayor que 0'),
    speakerName: z.string().trim().max(120),
    speakerRole: z.string().trim().max(120),
    speakerOrganization: z.string().trim().max(120),
    /** Una por línea. */
    requirements: z.string().max(4000),
    /** Separadas por comas. */
    tags: z.string().max(800),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    path: ['endDate'],
    message: 'La fecha de fin no puede ser anterior al inicio',
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;
