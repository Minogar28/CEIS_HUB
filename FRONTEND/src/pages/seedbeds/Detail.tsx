import { buttonClasses } from '@/components/ui/buttonStyles';
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  ExternalLink,
  Code2,
  GraduationCap,
  AtSign,
  Mail,
  MapPin,
  UserCircle,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { formatDate } from '@/helpers/utils';
import { ROUTES } from '@/routes/routes';
import { SEEDBED_STATUS_LABEL } from '@/types/seedbeds.types';
import { useSeedbedDetail } from './hooks/useSeedbedDetail';
import { STATUS_VARIANT } from './helpers/seedbeds';
import { ApplyModal } from './components/ApplyModal';
import { InfoRow } from './components/InfoRow';
import { AttachmentCard, MembersCard, ProjectsCard } from './components/SeedbedDetailCards';

export const SeedbedDetail: React.FC = () => {
  const { seedbed, isLoading, applyOpen, setApplyOpen, reload, isFull, canApply } = useSeedbedDetail();
  useReactionsFor('seedbeds', seedbed ? [seedbed.id] : []);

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
          <Avatar name={seedbed.acronym} src={seedbed.logoUrl} size="xl" shape="rounded" />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {seedbed.researchLine && <Badge variant="primary">{seedbed.researchLine}</Badge>}
              <Badge variant={STATUS_VARIANT[seedbed.status]}>{SEEDBED_STATUS_LABEL[seedbed.status]}</Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">{seedbed.acronym}</h1>
            <p className="text-fg-muted mt-1">{seedbed.name}</p>
            <p className="text-fg-muted text-sm sm:text-base mt-3 max-w-3xl">{seedbed.description}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <ReactionHeart type="seedbeds" id={seedbed.id} title={seedbed.name} size={20} />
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
              className="flex-1 lg:flex-none"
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
              <p className="text-sm text-fg-muted leading-relaxed whitespace-pre-line">{seedbed.fullDescription || seedbed.description}</p>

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

            <AttachmentCard seedbedId={seedbed.id} />
            {seedbed.projects.length > 0 && <ProjectsCard projects={seedbed.projects} />}
            {seedbed.members.length > 0 && <MembersCard members={seedbed.members} capacity={seedbed.capacity} />}
          </div>

          {/* Barra lateral */}
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-sm font-bold text-fg mb-4">Información</h2>
              <div className="space-y-4">
                <InfoRow
                  icon={<GraduationCap className="w-4 h-4" />}
                  label={(seedbed.tutors.length || (seedbed.teachers?.length ?? 0)) > 1 ? 'Docentes tutores' : 'Docente tutor'}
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
                              <span className="block text-sm text-fg-muted">{tutor.department}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : seedbed.teachers?.length ? (
                      <div className="space-y-1">
                        {seedbed.teachers.map((teacher) => (
                          <div key={teacher}>{teacher}</div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-fg-muted">Por asignar</span>
                    )
                  }
                />
                {seedbed.leader.name && (
                  <InfoRow
                    icon={<UserCircle className="w-4 h-4" />}
                    label="Estudiante líder"
                    value={
                      <>
                        {seedbed.leader.name}
                        {seedbed.leader.studentCode && (
                          <span className="block text-sm text-fg-muted">Código {seedbed.leader.studentCode}</span>
                        )}
                      </>
                    }
                  />
                )}
                {seedbed.meetingSchedule && (
                  <InfoRow icon={<Clock className="w-4 h-4" />} label="Horario" value={seedbed.meetingSchedule} />
                )}
                {seedbed.meetingPlace && (
                  <InfoRow icon={<MapPin className="w-4 h-4" />} label="Lugar de reunión" value={seedbed.meetingPlace} />
                )}
                <InfoRow
                  icon={<Users className="w-4 h-4" />}
                  label="Cupos"
                  value={
                    seedbed.capacity === null
                      ? 'Sin límite definido'
                      : `${seedbed.members.length} de ${seedbed.capacity} ocupados`
                  }
                />
                {seedbed.foundedAt && (
                  <InfoRow
                    icon={<CalendarDays className="w-4 h-4" />}
                    label="Fundado"
                    value={formatDate(seedbed.foundedAt)}
                  />
                )}
                {seedbed.contactEmail && (
                  <InfoRow
                    icon={<Mail className="w-4 h-4" />}
                    label="Contacto"
                    value={
                      <a href={`mailto:${seedbed.contactEmail}`} className="text-ceis-primary hover:underline break-all">
                        {seedbed.contactEmail}
                      </a>
                    }
                  />
                )}
              </div>

              {seedbed.socialLinks &&
                (seedbed.socialLinks.instagram || seedbed.socialLinks.github || seedbed.socialLinks.website) && (
                  <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-border">
                    {seedbed.socialLinks.instagram && (
                      <a
                        href={seedbed.socialLinks.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                      >
                        <AtSign className="w-3.5 h-3.5" /> Instagram
                      </a>
                    )}
                    {seedbed.socialLinks.github && (
                      <a
                        href={seedbed.socialLinks.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                      >
                        <Code2 className="w-3.5 h-3.5" /> GitHub
                      </a>
                    )}
                    {seedbed.socialLinks.website && (
                      <a
                        href={seedbed.socialLinks.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-3 text-xs font-medium text-fg-muted hover:text-fg transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Sitio web
                      </a>
                    )}
                  </div>
                )}
            </Card>

            <Link to={ROUTES.seedbeds} className={buttonClasses({ variant: 'outline', className: 'w-full' })}>
              <ArrowLeft className="w-4 h-4" aria-hidden />
              Ver todos los semilleros
            </Link>
          </div>
        </div>

        <ApplyModal open={applyOpen} seedbed={seedbed} onClose={() => setApplyOpen(false)} onSuccess={reload} />
      </div>
    </>
  );
};

export default SeedbedDetail;
