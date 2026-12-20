import { z } from 'zod';
import type { SelectOption } from '@/components/ui/Select';
import type { Shift } from '@/types/ceis.types';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';

/**
 * Jornada del estudiante en inscripciones y postulaciones. Mismos valores que pensums y
 * representantes ('day' diurna, 'night' nocturna); lo valida BACKEND/src/Validators/common.js.
 */
export const SHIFT_OPTIONS: SelectOption[] = (['day', 'night'] as const).map((value) => ({
  value,
  label: CURRICULUM_SHIFT_LABELS[value],
}));

/** Opciones del filtro de las tablas del panel. */
export const SHIFT_FILTER_OPTIONS: SelectOption[] = [{ value: 'all', label: 'Todas' }, ...SHIFT_OPTIONS];

/** Etiqueta corta; los registros anteriores a la jornada no la tienen. */
export const shiftLabel = (shift?: Shift | null) => (shift ? CURRICULUM_SHIFT_LABELS[shift] : 'Sin jornada');

/**
 * Campo obligatorio: arranca vacío ('') para que el estudiante la elija, no se presupone ninguna.
 * El tipo sigue admitiendo '' (el formulario lo necesita como valor inicial); al enviar ya no puede venir vacío.
 */
export const requiredShiftField = z
  .union([z.enum(['day', 'night']), z.literal('')])
  .refine((value: string) => value.length > 0, 'Selecciona tu jornada');
