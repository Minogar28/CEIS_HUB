import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  ExternalLink,
  FlaskConical,
  Code2,
  GraduationCap,
  AtSign,
  Mail,
  MapPin,
  UserCircle,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { ApplyModal } from '@/components/seedbeds/ApplyModal';
import { getSeedbed } from '@/services/seedbedService';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { formatDate } from '@/lib/utils';
import { ROUTES } from '@/routes/routes';
import { SEEDBED_STATUS_LABEL, type SeedbedStatus } from '@/types/seedbed.types';

const STATUS_VARIANT: Record<SeedbedStatus, 'success' | 'warning' | 'secondary'> = {
  activo: 'success',
  en_formacion: 'warning',
  inactivo: 'secondary',
};

const PROJECT_STATUS_LABEL: Record<string, string> = {
  en_curso: 'En curso',
  finalizado: 'Finalizado',
  propuesto: 'Propuesto',
};

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: React.ReactNode }> = ({
  icon,
  label,
  value,
}) => (
  <div className="flex items-start gap-3">
    <div className="shrink-0 w-8 h-8 rounded-lg bg-surface-3 text-fg-muted flex items-center justify-center">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wider font-semibold text-fg-subtle">{label}</p>
      <div className="text-sm text-fg break-words">{value}</div>
    </div>
  </div>
);

export const SeedbedDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [applyOpen, setApplyOpen] = useState(false);

  const {
    data: seedbed,
    isLoading,
    error,
    reload,
  } = useAsyncResource(() => getSeedbed(slug ?? ''), [slug]);

  // Un slug inexistente devuelve al listado en vez de dejar la página en blanco
  useEffect(() => {
    if (!error) return;
    toast.error(error.message);
    navigate(ROUTES.seedbeds, { replace: true });
  }, [error, navigate]);

  if (isLoading) {
    return (
      <>
        <ScrollProgressBar />
        <div className="flex items-center justify-center py-32">
          <Spinner size="lg" />
        </div>
      </>
    );
  }

  if (!seedbed) return null;

  const isFull = seedbed.capacity !== null && seedbed.members.length >= seedbed.capacity;
  const canApply = seedbed.status === 'activo' && !isFull;

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Migas de pan */}
      <nav className="flex items-center gap-1.5 text-xs text-fg-muted mb-6" aria-label="Ruta">
        <Link to={ROUTES.home} className="hover:text-ceis-primary transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={ROUTES.seedbeds} className="hover:text-ceis-primary transition-colors">
          Semilleros
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-fg font-medium">{seedbed.acronym}</span>
      </nav>

      {/* Encabezado */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-6 mb-8">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-lg shrink-0 overflow-hidden">
          {seedbed.logoUrl ? (
            <img src={seedbed.logoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <FlaskConical className="w-8 h-8" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="primary">{seedbed.researchLine}</Badge>
            <Badge variant={STATUS_VARIANT[seedbed.status]}>
              {SEEDBED_STATUS_LABEL[seedbed.status]}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
            {seedbed.acronym}
          </h1>
          <p className="text-fg-muted mt-1">{seedbed.name}</p>
          <p className="text-fg-muted text-sm sm:text-base mt-3 max-w-3xl">{seedbed.description}</p>
        </div>

        <div className="shrink-0">
          <Button
            variant="primary"
            size="lg"
            disabled={!canApply}
            onClick={() => setApplyOpen(true)}
            title={
              seedbed.status !== 'activo'
                ? 'Este semillero no recibe postulaciones actualmente'
                : isFull
                  ? 'El semillero alcanzó su cupo máximo'
                  : undefined
            }
            className="w-full lg:w-auto"
          >
            {canApply ? 'Postularme' : isFull ? 'Cupos agotados' : 'No disponible'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Columna principal */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-fg mb-3">Sobre el semillero</h2>
            <p className="text-sm text-fg-muted leading-relaxed whitespace-pre-line">
              {seedbed.fullDescription}
            </p>

            {seedbed.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-5 pt-5 border-t border-border">
                {seedbed.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </Card>

          {seedbed.projects.length > 0 && (
            <Card className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-fg mb-4">Proyectos</h2>
              <div className="space-y-3">
                {seedbed.projects.map((project) => (
                  <div key={project.id} className="p-4 rounded-2xl bg-surface-2 border border-border">
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h3 className="text-sm font-bold text-fg">{project.title}</h3>
                      <Badge
                        variant={project.status === 'finalizado' ? 'secondary' : 'success'}
                        className="shrink-0"
                      >
                        {PROJECT_STATUS_LABEL[project.status] ?? project.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-fg-muted">{project.description}</p>
                    <p className="text-xs text-fg-subtle mt-2">{project.year}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {seedbed.members.length > 0 && (
            <Card className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-fg mb-4">
                Integrantes{' '}
                <span className="text-sm font-normal text-fg-muted">
                  ({seedbed.members.length}
                  {seedbed.capacity !== null && ` de ${seedbed.capacity}`})
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {seedbed.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-surface-2 border border-border"
                  >
                    <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center text-xs font-bold">
                      {member.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-fg truncate">{member.name}</p>
                      <p className="text-xs text-fg-muted truncate">
                        {member.role} · Semestre {member.semester}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Barra lateral */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-sm font-bold text-fg mb-4">Información</h2>
            <div className="space-y-4">
              <InfoRow
                icon={<GraduationCap className="w-4 h-4" />}
                label={seedbed.tutors.length > 1 ? 'Docentes tutores' : 'Docente tutor'}
                value={
                  seedbed.tutors.length > 0 ? (
                    <div className="space-y-2.5">
                      {seedbed.tutors.map((tutor) => (
                        <div key={tutor.userId}>
                          {tutor.name}
                          <a
                            href={`mailto:${tutor.email}`}
                            className="block text-xs text-ceis-primary hover:underline"
                          >
                            {tutor.email}
                          </a>
                          {tutor.department && (
                            <span className="block text-xs text-fg-muted">{tutor.department}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-fg-muted">Por asignar</span>
                  )
                }
              />
              <InfoRow
                icon={<UserCircle className="w-4 h-4" />}
                label="Estudiante líder"
                value={
                  <>
                    {seedbed.leader.name}
                    <span className="block text-xs text-fg-muted">
                      Código {seedbed.leader.studentCode}
                    </span>
                  </>
                }
              />
              <InfoRow
                icon={<Clock className="w-4 h-4" />}
                label="Horario"
                value={seedbed.meetingSchedule}
              />
              <InfoRow
                icon={<MapPin className="w-4 h-4" />}
                label="Lugar de reunión"
                value={seedbed.meetingPlace}
              />
              <InfoRow
                icon={<Users className="w-4 h-4" />}
                label="Cupos"
                value={
                  seedbed.capacity === null
                    ? 'Sin límite definido'
                    : `${seedbed.members.length} de ${seedbed.capacity} ocupados`
                }
              />
              <InfoRow
                icon={<CalendarDays className="w-4 h-4" />}
                label="Fundado"
                value={formatDate(seedbed.foundedAt)}
              />
              <InfoRow
                icon={<Mail className="w-4 h-4" />}
                label="Contacto"
                value={
                  <a
                    href={`mailto:${seedbed.contactEmail}`}
                    className="text-ceis-primary hover:underline break-all"
                  >
                    {seedbed.contactEmail}
                  </a>
                }
              />
            </div>

            {seedbed.socialLinks &&
              (seedbed.socialLinks.instagram ||
                seedbed.socialLinks.github ||
                seedbed.socialLinks.website) && (
                <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-border">
                  {seedbed.socialLinks.instagram && (
                    <a
                      href={seedbed.socialLinks.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                    >
                      <AtSign className="w-3.5 h-3.5" /> Instagram
                    </a>
                  )}
                  {seedbed.socialLinks.github && (
                    <a
                      href={seedbed.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" /> GitHub
                    </a>
                  )}
                  {seedbed.socialLinks.website && (
                    <a
                      href={seedbed.socialLinks.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Sitio web
                    </a>
                  )}
                </div>
              )}
          </Card>

          <Link to={ROUTES.seedbeds}>
            <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />} className="w-full">
              Ver todos los semilleros
            </Button>
          </Link>
        </div>
      </div>

      <ApplyModal
        open={applyOpen}
        seedbed={seedbed}
        onClose={() => setApplyOpen(false)}
        onSuccess={reload}
      />
    </div>
    </>
  );
};

export default SeedbedDetail;
