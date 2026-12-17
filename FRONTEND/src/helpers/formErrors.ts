import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';
import { ApiError } from './apiError';

/**
 * Lleva los errores de validación del backend ({ fields: { campo: mensaje } }) a
 * los inputs del formulario y muestra el mensaje general. Los campos anidados
 * llegan con notación de punto ("author.name"), igual que los nombres de RHF.
 */
export function applyServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: unknown,
  fallback = 'No se pudo guardar. Intenta de nuevo.'
): void {
  const apiError = error instanceof ApiError ? error : null;
  if (apiError?.fields) {
    for (const [field, message] of Object.entries(apiError.fields)) {
      form.setError(field as Path<T>, { type: 'server', message });
    }
  }
  toast.error(apiError?.message ?? fallback);
}

/** "a, b , c" → ['a','b','c'] sin vacíos ni duplicados. */
export const splitList = (value: string): string[] =>
  [...new Set(value.split(',').map((s) => s.trim()).filter(Boolean))];
