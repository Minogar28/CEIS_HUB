import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { createSeedbed, getSeedbed, updateSeedbed } from '@/services/seedbedService';
import { seedbedSchema, type SeedbedFormValues } from '@/lib/validations/seedbed.schema';
import { ROUTES } from '@/routes/routes';
import {
  RESEARCH_LINES,
  SEEDBED_STATUS_LABEL,
  type ResearchLine,
  type Seedbed,
  type SeedbedPayload,
  type SeedbedStatus,
} from '@/types/seedbed.types';
import { ApiError } from '@/lib/apiError';

const LINE_OPTIONS = RESEARCH_LINES.map((line) => ({ value: line, label: line }));
const STATUS_OPTIONS = (Object.keys(SEEDBED_STATUS_LABEL) as SeedbedStatus[]).map((status) => ({
  value: status,
  label: SEEDBED_STATUS_LABEL[status],
}));

const EMPTY: SeedbedFormValues = {
  name: '',
  acronym: '',
  researchLine: RESEARCH_LINES[0],
  description: '',
  fullDescription: '',
  status: 'en_formacion',
  foundedAt: new Date().toISOString().slice(0, 10),
  tutorName: '',
  tutorEmail: '',
  tutorDepartment: '',
  leaderName: '',
  leaderStudentCode: '',
  leaderEmail: '',
  capacity: '',
  meetingSchedule: '',
  meetingPlace: '',
  contactEmail: '',
  instagram: '',
  github: '',
  website: '',
  logoUrl: '',
  tags: '',
};

/** Aplana el semillero del backend a los campos planos del formulario. */
function toFormValues(seedbed: Seedbed): SeedbedFormValues {
  return {
    name: seedbed.name,
    acronym: seedbed.acronym,
    researchLine: seedbed.researchLine,
    description: seedbed.description,
    fullDescription: seedbed.fullDescription,
    status: seedbed.status,
    foundedAt: seedbed.foundedAt.slice(0, 10),
    tutorName: seedbed.tutor.name,
    tutorEmail: seedbed.tutor.email,
    tutorDepartment: seedbed.tutor.department ?? '',
    leaderName: seedbed.leader.name,
    leaderStudentCode: seedbed.leader.studentCode,
    leaderEmail: seedbed.leader.email,
    capacity: seedbed.capacity === null ? '' : String(seedbed.capacity),
    meetingSchedule: seedbed.meetingSchedule,
    meetingPlace: seedbed.meetingPlace,
    contactEmail: seedbed.contactEmail,
    instagram: seedbed.socialLinks?.instagram ?? '',
    github: seedbed.socialLinks?.github ?? '',
    website: seedbed.socialLinks?.website ?? '',
    logoUrl: seedbed.logoUrl ?? '',
    tags: seedbed.tags.join(', '),
  };
}

/** Reconstruye el payload anidado que espera la API. */
function toPayload(values: SeedbedFormValues): SeedbedPayload {
  return {
    name: values.name,
    acronym: values.acronym.toUpperCase(),
    researchLine: values.researchLine as ResearchLine,
    description: values.description,
    fullDescription: values.fullDescription,
    status: values.status,
    foundedAt: new Date(values.foundedAt).toISOString(),
    tutor: {
      name: values.tutorName,
      email: values.tutorEmail,
      department: values.tutorDepartment || undefined,
    },
    leader: {
      name: values.leaderName,
      studentCode: values.leaderStudentCode,
      email: values.leaderEmail,
    },
    capacity: values.capacity === '' ? null : Number(values.capacity),
    meetingSchedule: values.meetingSchedule,
    meetingPlace: values.meetingPlace,
    contactEmail: values.contactEmail,
    socialLinks: {
      instagram: values.instagram || undefined,
      github: values.github || undefined,
      website: values.website || undefined,
    },
    logoUrl: values.logoUrl || undefined,
    tags: (values.tags ?? '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

const Section: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({
  title,
  hint,
  children,
}) => (
  <Card className="p-5 sm:p-6">
    <div className="mb-4">
      <h3 className="text-sm font-bold text-fg">{title}</h3>
      {hint && <p className="text-xs text-fg-muted mt-0.5">{hint}</p>}
    </div>
    <div className="space-y-4">{children}</div>
  </Card>
);

export const SeedbedForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [isLoading, setIsLoading] = useState(isEditing);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SeedbedFormValues>({
    resolver: zodResolver(seedbedSchema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (!id) return;
    getSeedbed(id)
      .then((seedbed) => reset(toFormValues(seedbed)))
      .catch((error) => {
        toast.error(
          error instanceof ApiError ? error.message : 'No se pudo cargar el semillero'
        );
        navigate(ROUTES.adminSeedbeds, { replace: true });
      })
      .finally(() => setIsLoading(false));
  }, [id, reset, navigate]);

  const onSubmit = async (values: SeedbedFormValues) => {
    try {
      const payload = toPayload(values);
      if (id) {
        await updateSeedbed(id, payload);
        toast.success('Semillero actualizado');
      } else {
        await createSeedbed(payload);
        toast.success('Semillero creado');
      }
      navigate(ROUTES.adminSeedbeds);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) setError(field as keyof SeedbedFormValues, { message });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo guardar el semillero');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <PageHeader
        title={isEditing ? 'Editar semillero' : 'Nuevo semillero'}
        description="Los datos marcados aparecerán en la ficha pública del semillero."
        backTo={ROUTES.adminSeedbeds}
        actions={
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
          >
            {isEditing ? 'Guardar cambios' : 'Crear semillero'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <Section title="Identidad" hint="Cómo se presenta el semillero en el sitio.">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Nombre del semillero"
                placeholder="Semillero de Ingeniería de Software"
                className="sm:col-span-2"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Sigla"
                placeholder="SIDCA"
                error={errors.acronym?.message}
                {...register('acronym')}
              />
            </div>

            <Select
              label="Línea de investigación"
              options={LINE_OPTIONS}
              error={errors.researchLine?.message}
              {...register('researchLine')}
            />

            <Textarea
              label="Resumen"
              placeholder="Una o dos frases que describan el enfoque del semillero"
              rows={2}
              maxLength={220}
              showCount
              error={errors.description?.message}
              {...register('description')}
            />

            <Textarea
              label="Descripción extendida"
              placeholder="Objetivos, metodología, líneas de trabajo y proyección del semillero"
              rows={6}
              error={errors.fullDescription?.message}
              {...register('fullDescription')}
            />

            <Input
              label="URL del logo (opcional)"
              placeholder="https://…"
              error={errors.logoUrl?.message}
              {...register('logoUrl')}
            />
          </Section>

          <Section title="Estado y cupos">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Estado"
                options={STATUS_OPTIONS}
                error={errors.status?.message}
                {...register('status')}
              />
              <Input
                label="Fecha de fundación"
                type="date"
                error={errors.foundedAt?.message}
                {...register('foundedAt')}
              />
              <Input
                label="Cupos"
                inputMode="numeric"
                placeholder="Sin límite"
                helperText="Vacío = sin límite"
                error={errors.capacity?.message}
                {...register('capacity')}
              />
            </div>
          </Section>
        </div>

        <div className="space-y-4">
          <Section title="Responsables">
            <Input
              label="Docente tutor"
              placeholder="Ing. Nombre Apellido"
              error={errors.tutorName?.message}
              {...register('tutorName')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Correo del tutor"
                type="email"
                placeholder="tutor@unicartagena.edu.co"
                error={errors.tutorEmail?.message}
                {...register('tutorEmail')}
              />
              <Input
                label="Departamento (opcional)"
                placeholder="Programa de Ingeniería de Sistemas"
                error={errors.tutorDepartment?.message}
                {...register('tutorDepartment')}
              />
            </div>

            <div className="pt-2 border-t border-border" />

            <Input
              label="Estudiante líder"
              placeholder="Nombres y apellidos"
              error={errors.leaderName?.message}
              {...register('leaderName')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Código estudiantil"
                inputMode="numeric"
                placeholder="0222010045"
                error={errors.leaderStudentCode?.message}
                {...register('leaderStudentCode')}
              />
              <Input
                label="Correo del líder"
                type="email"
                placeholder="lider@unicartagena.edu.co"
                error={errors.leaderEmail?.message}
                {...register('leaderEmail')}
              />
            </div>
          </Section>

          <Section title="Reuniones y contacto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Horario"
                placeholder="Miércoles 4:00 p.m. a 6:00 p.m."
                error={errors.meetingSchedule?.message}
                {...register('meetingSchedule')}
              />
              <Input
                label="Lugar"
                placeholder="Sala de Sistemas 2"
                error={errors.meetingPlace?.message}
                {...register('meetingPlace')}
              />
            </div>
            <Input
              label="Correo de contacto"
              type="email"
              placeholder="semillero@unicartagena.edu.co"
              error={errors.contactEmail?.message}
              {...register('contactEmail')}
            />
            <Input
              label="Etiquetas"
              placeholder="software, calidad, ágil"
              helperText="Sepáralas con comas"
              error={errors.tags?.message}
              {...register('tags')}
            />
          </Section>

          <Section title="Redes (opcional)">
            <Input
              label="Instagram"
              placeholder="https://instagram.com/…"
              error={errors.instagram?.message}
              {...register('instagram')}
            />
            <Input
              label="GitHub"
              placeholder="https://github.com/…"
              error={errors.github?.message}
              {...register('github')}
            />
            <Input
              label="Sitio web"
              placeholder="https://…"
              error={errors.website?.message}
              {...register('website')}
            />
          </Section>
        </div>
      </div>
    </form>
  );
};

export default SeedbedForm;
