import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Send, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import type { FormDefinition, FormPayload, FormQuestion, QuestionType } from '@/types/forms.types';
import { CHOICE_TYPES, QUESTION_TYPES, newQuestion, validateForm } from '../helpers/forms';

interface FormEditorModalProps {
  form: FormDefinition | null;
  canPublish: boolean;
  onClose: () => void;
  onSave: (payload: FormPayload, andPublish: boolean) => Promise<boolean>;
}

const QuestionEditor: React.FC<{
  index: number;
  total: number;
  question: FormQuestion;
  error?: string;
  onChange: (q: FormQuestion) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}> = ({ index, total, question: q, error, onChange, onMove, onDuplicate, onRemove }) => {
  const isChoice = CHOICE_TYPES.includes(q.type);
  const changeType = (type: QuestionType) =>
    onChange({
      ...q,
      type,
      options: CHOICE_TYPES.includes(type) ? (q.options.length >= 2 ? q.options : ['Opción 1', 'Opción 2']) : [],
      scaleMax: type === 'scale' ? q.scaleMax ?? 5 : undefined,
    });

  return (
    <li className="rounded-xl border border-border bg-surface p-4" aria-label={`Pregunta ${index + 1}`}>
      <div className="flex flex-wrap items-start gap-3">
        <span className="mt-2 text-xs font-semibold tabular-nums text-fg-muted">{index + 1}.</span>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
            <Input
              id={`pregunta-${q.id}`}
              label="Pregunta"
              value={q.title}
              error={error}
              maxLength={300}
              onChange={(e) => onChange({ ...q, title: e.target.value })}
            />
            <Select
              id={`tipo-${q.id}`}
              label="Tipo"
              value={q.type}
              options={QUESTION_TYPES}
              onChange={(e) => changeType(e.target.value as QuestionType)}
            />
          </div>
          <Input
            id={`ayuda-${q.id}`}
            label="Texto de ayuda (opcional)"
            value={q.description}
            maxLength={500}
            onChange={(e) => onChange({ ...q, description: e.target.value })}
          />

          {isChoice && (
            <fieldset className="space-y-2">
              <legend className="mb-1 text-xs font-semibold text-fg">Opciones</legend>
              {q.options.map((option, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    id={`opcion-${q.id}-${i}`}
                    aria-label={`Opción ${i + 1}`}
                    value={option}
                    maxLength={200}
                    onChange={(e) => onChange({ ...q, options: q.options.map((o, j) => (j === i ? e.target.value : o)) })}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2"
                    title="Quitar opción"
                    aria-label={`Quitar opción ${i + 1}`}
                    disabled={q.options.length <= 2}
                    onClick={() => onChange({ ...q, options: q.options.filter((_, j) => j !== i) })}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                disabled={q.options.length >= 50}
                onClick={() => onChange({ ...q, options: [...q.options, `Opción ${q.options.length + 1}`] })}
              >
                Agregar opción
              </Button>
            </fieldset>
          )}

          {q.type === 'scale' && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                id={`escala-${q.id}`}
                label="Escala de 1 a"
                value={String(q.scaleMax ?? 5)}
                options={[3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: String(n) }))}
                onChange={(e) => onChange({ ...q, scaleMax: Number(e.target.value) })}
              />
              <Input
                id={`bajo-${q.id}`}
                label="Etiqueta del 1"
                value={q.lowLabel ?? ''}
                maxLength={60}
                onChange={(e) => onChange({ ...q, lowLabel: e.target.value })}
              />
              <Input
                id={`alto-${q.id}`}
                label="Etiqueta del máximo"
                value={q.highLabel ?? ''}
                maxLength={60}
                onChange={(e) => onChange({ ...q, highLabel: e.target.value })}
              />
            </div>
          )}

          <Switch checked={q.required} onChange={(required) => onChange({ ...q, required })} label="Respuesta obligatoria" />
        </div>

        <div className="flex gap-1 sm:flex-col">
          <Button variant="ghost" size="sm" className="p-2" aria-label="Subir pregunta" title="Subir" disabled={index === 0} onClick={() => onMove(-1)}>
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            aria-label="Bajar pregunta"
            title="Bajar"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2" aria-label="Duplicar pregunta" title="Duplicar" onClick={onDuplicate}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" aria-label="Eliminar pregunta" title="Eliminar" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </li>
  );
};

/** Constructor de formularios: lo que se arma aquí es lo que se publica en Google Forms. */
export const FormEditorModal: React.FC<FormEditorModalProps> = ({ form, canPublish, onClose, onSave }) => {
  const [title, setTitle] = useState(form?.title ?? '');
  const [description, setDescription] = useState(form?.description ?? '');
  const [showOnSite, setShowOnSite] = useState(form?.showOnSite ?? false);
  const [questions, setQuestions] = useState<FormQuestion[]>(form?.questions.length ? form.questions : [newQuestion()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<'save' | 'publish' | null>(null);

  const update = (i: number, q: FormQuestion) => setQuestions((list) => list.map((item, j) => (j === i ? q : item)));
  const move = (i: number, dir: -1 | 1) =>
    setQuestions((list) => {
      const next = [...list];
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });

  const submit = async (andPublish: boolean) => {
    const found = validateForm(title, questions);
    if (andPublish && !questions.length) found.questions = 'Agrega al menos una pregunta antes de publicar.';
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(first === 'title' ? 'titulo-formulario' : `pregunta-${questions[Number(first.slice(1))]?.id}`)?.focus();
      return;
    }
    setSaving(andPublish ? 'publish' : 'save');
    const ok = await onSave(
      {
        title: title.trim(),
        description: description.trim(),
        showOnSite,
        questions: questions.map((q) => ({ ...q, title: q.title.trim(), options: q.options.map((o) => o.trim()) })),
      },
      andPublish
    );
    if (!ok) setSaving(null);
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={form ? 'Editar formulario' : 'Nuevo formulario'}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="outline" size="sm" isLoading={saving === 'save'} disabled={saving !== null} onClick={() => submit(false)}>
            Guardar borrador
          </Button>
          {canPublish && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Send className="h-4 w-4" />}
              isLoading={saving === 'publish'}
              disabled={saving !== null}
              onClick={() => submit(true)}
            >
              {form?.googleFormId ? 'Guardar y publicar cambios' : 'Guardar y publicar'}
            </Button>
          )}
        </>
      }
    >
      <form
        id="form-editor"
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(false);
        }}
      >
        <Input
          id="titulo-formulario"
          label="Título"
          value={title}
          error={errors.title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Encuesta de bienestar 2027-I"
        />
        <Textarea
          id="descripcion-formulario"
          label="Descripción"
          value={description}
          maxLength={2000}
          rows={3}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Para qué es el formulario y hasta cuándo está abierto."
        />
        <Switch
          checked={showOnSite}
          onChange={setShowOnSite}
          label="Mostrarlo en el sitio"
          description="Mientras esté abierto aparece en el inicio para que cualquiera lo responda."
        />

        <section aria-labelledby="preguntas" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 id="preguntas" className="text-sm font-semibold text-fg">
              Preguntas <span className="font-normal text-fg-muted">({questions.length})</span>
            </h3>
          </div>
          {errors.questions && <p className="text-xs font-medium text-rose-600">{errors.questions}</p>}
          <ol className="space-y-3">
            {questions.map((q, i) => (
              <QuestionEditor
                key={q.id}
                index={i}
                total={questions.length}
                question={q}
                error={errors[`q${i}`]}
                onChange={(next) => update(i, next)}
                onMove={(dir) => move(i, dir)}
                onDuplicate={() => setQuestions((list) => [...list.slice(0, i + 1), { ...newQuestion(q.type), ...q, id: newQuestion().id }, ...list.slice(i + 1)])}
                onRemove={() => setQuestions((list) => list.filter((_, j) => j !== i))}
              />
            ))}
          </ol>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            disabled={questions.length >= 60}
            onClick={() => setQuestions((list) => [...list, newQuestion()])}
          >
            Agregar pregunta
          </Button>
        </section>

        {form?.googleFormId && (
          <p className="rounded-xl bg-surface-2 p-3 text-xs text-fg-muted">
            Al publicar los cambios se reemplazan las preguntas del formulario de Google. Las respuestas ya recibidas se conservan en Google.
          </p>
        )}
      </form>
    </Modal>
  );
};

export default FormEditorModal;
