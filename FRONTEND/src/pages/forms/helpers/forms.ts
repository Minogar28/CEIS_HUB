import type { FormQuestion, FormStatus, QuestionType } from '@/types/forms.types';

export const FORM_STATUS_META: Record<FormStatus, { label: string; variant: 'secondary' | 'success' | 'warning' }> = {
  borrador: { label: 'Borrador', variant: 'secondary' },
  publicado: { label: 'Abierto', variant: 'success' },
  cerrado: { label: 'Cerrado', variant: 'warning' },
};

export const FORM_STATUS_FILTER = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'borrador', label: 'Borradores' },
  { value: 'publicado', label: 'Abiertos' },
  { value: 'cerrado', label: 'Cerrados' },
];

export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'short', label: 'Respuesta corta' },
  { value: 'paragraph', label: 'Párrafo' },
  { value: 'choice', label: 'Opción única' },
  { value: 'checkbox', label: 'Casillas (varias)' },
  { value: 'dropdown', label: 'Lista desplegable' },
  { value: 'scale', label: 'Escala lineal' },
  { value: 'date', label: 'Fecha' },
];

export const CHOICE_TYPES: QuestionType[] = ['choice', 'checkbox', 'dropdown'];

let counter = 0;
const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `q-${Date.now()}-${counter++}`;

export const newQuestion = (type: QuestionType = 'short'): FormQuestion => ({
  id: newId(),
  title: '',
  description: '',
  type,
  required: false,
  options: CHOICE_TYPES.includes(type) ? ['Opción 1', 'Opción 2'] : [],
  scaleMax: type === 'scale' ? 5 : undefined,
});

/** Las mismas reglas que valida el backend (Validators/forms.js), para avisar antes de enviar. */
export function validateForm(title: string, questions: FormQuestion[]): Record<string, string> {
  const errors: Record<string, string> = {};
  if (title.trim().length < 3) errors.title = 'El título es obligatorio';
  questions.forEach((q, i) => {
    if (!q.title.trim()) errors[`q${i}`] = 'Escribe la pregunta';
    else if (CHOICE_TYPES.includes(q.type)) {
      const options = q.options.map((o) => o.trim());
      if (options.length < 2) errors[`q${i}`] = 'Agrega al menos dos opciones';
      else if (options.some((o) => !o)) errors[`q${i}`] = 'Hay una opción vacía';
      else if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) errors[`q${i}`] = 'Las opciones no se pueden repetir';
    }
  });
  return errors;
}
