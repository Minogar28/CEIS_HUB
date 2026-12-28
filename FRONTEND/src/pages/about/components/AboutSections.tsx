import React, { useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { SemesterRepresentatives } from '@/components/ceis/SemesterRepresentatives';
import { CoverflowGallery } from '@/components/dusk/CoverflowGallery';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ContentIcon } from '@/components/ui/ContentIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { mediaUrl } from '@/helpers/media';
import { cn, formatBytes } from '@/helpers/utils';
import type { BoardMember, BoardPeriod, SemesterRepresentative } from '@/types/ceis.types';
import type { PublicDocument } from '@/types/documents.types';
import type { SiteSection } from '@/types/site.types';
import { BoardLanyard } from './BoardLanyard';
import { BoardMemberCard } from './BoardMemberCard';
import {
  CarouselContent,
  CarouselDots,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
} from '@/components/dusk/Carousel';
import { CoverflowCarousel, CoverflowItem } from '@/components/dusk/CoverflowCarousel';

interface SectionProps {
  section: SiteSection;
}

const Heading: React.FC<{ title: string; subtitle?: string; centered?: boolean; children?: React.ReactNode }> = ({ title, subtitle, centered = false, children }) => (
  <div className={cn(centered ? 'text-center max-w-2xl mx-auto' : 'flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4')}>
    <div className="space-y-1">
      <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">{title}</h2>
      {subtitle && <p className="text-sm text-fg-muted">{subtitle}</p>}
    </div>
    {children}
  </div>
);

export const AboutHero: React.FC<SectionProps> = ({ section }) => (
  // Mismo fondo que el hero del inicio: azul de la marca, de un solo color
  <section className="relative rounded-2xl bg-ceis-dark text-white p-8 sm:p-14 overflow-hidden">
    <div className="relative z-10 max-w-3xl space-y-4">
      <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{section.title}</h1>
      {section.subtitle && <p className="text-base sm:text-lg text-slate-200 leading-relaxed">{section.subtitle}</p>}
    </div>
  </section>
);

export const Pillars: React.FC<SectionProps> = ({ section }) => (
  <section className="space-y-6">
    <Heading title={section.title} subtitle={section.subtitle} centered />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {section.items.map((pillar, i) => (
        <Card key={i} className="p-6 flex items-start gap-4 hover:border-ceis-primary/40">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
            <ContentIcon name={pillar.icon} className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <h3 className="font-bold text-base text-fg">{pillar.title}</h3>
            <p className="text-sm text-fg-muted leading-relaxed">{pillar.description}</p>
          </div>
        </Card>
      ))}
    </div>
  </section>
);

export interface BoardSectionProps extends SectionProps {
  period: BoardPeriod | null;
  members: BoardMember[];
  isLoading: boolean;
}

export const BoardSection: React.FC<BoardSectionProps> = ({ section, period, members, isLoading }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = members.find((m) => m.id === selectedId) ?? members[0];

  return (
  <section className="space-y-6">
    <Heading title={period ? `${section.title} · Periodo ${period.name}` : section.title} subtitle={period?.description || section.subtitle}>
      {members.length > 0 && (
        <Badge variant="primary" className="self-start sm:self-auto">
          {members.length === 1 ? '1 integrante' : `${members.length} integrantes`}
        </Badge>
      )}
    </Heading>

    {isLoading && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-48 rounded-2xl" />
        ))}
      </div>
    )}
    {/* Fotos de grupo del periodo vigente: completas, sin recortar cabezas, en coverflow */}
    {period && (period.groupPhotos?.length ?? 0) > 0 && (
      <div className="mx-auto w-full max-w-3xl">
        <CoverflowGallery
          label={`Fotos de grupo de la Junta Directiva, periodo ${period.name}`}
          photos={(period.groupPhotos ?? []).map((src, i) => ({
            src,
            alt: `Foto de grupo de la Junta Directiva, periodo ${period.name}${(period.groupPhotos?.length ?? 0) > 1 ? ` (${i + 1} de ${period.groupPhotos?.length})` : ''}`,
            caption: `Junta Directiva · periodo ${period.name}`,
          }))}
        />
      </div>
    )}
    {!isLoading && selected && (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(320px,2fr)_3fr] lg:gap-10">
        <div className="lg:sticky lg:top-24">
          <BoardLanyard member={selected} period={period?.name ?? ''} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {members.map((member) => (
            <BoardMemberCard key={member.id} member={member} selected={member.id === selected.id} onSelect={() => setSelectedId(member.id)} />
          ))}
        </div>
      </div>
    )}
    {!isLoading && members.length === 0 && (
      <EmptyState title="Junta directiva en conformación" description="Pronto publicaremos a los integrantes del periodo vigente." />
    )}
  </section>
  );
};

export const RepresentativesSection: React.FC<SectionProps & { representatives: SemesterRepresentative[] }> = ({ section, representatives }) =>
  representatives.length === 0 ? null : (
    <section className="space-y-6">
      <Heading title={section.title} subtitle={section.subtitle} />
      <SemesterRepresentatives representatives={representatives} />
    </section>
  );

export const DirectoratesSection: React.FC<SectionProps> = ({ section }) => {
  const items = section.items;
  const several = items.length > 1;

  return (
    <section className="space-y-6">
      <Heading title={section.title} subtitle={section.subtitle} centered />
      {several ? (
        // Las tarjetas llevan texto: las laterales no se atenúan y casi no se meten detrás de la elegida
        <CoverflowCarousel autoplay={6000} aria-label={section.title || 'Direcciones'} rotate={24} depth={100} overlap={0.04}>
          <CarouselContent className="gap-4 sm:gap-6">
            {items.map((item, i) => (
              <CoverflowItem key={i} className="h-80 basis-[78%] sm:h-80 sm:basis-1/2 lg:basis-[38%]">
                <Card className="flex h-full flex-col items-center gap-3 p-4 text-center sm:p-5">
                  {item.image && (
                    <img
                      src={mediaUrl(item.image)}
                      alt={`Emblema de la ${item.title}`}
                      loading="lazy"
                      draggable={false}
                      className="h-20 w-20 rounded-full object-cover shadow-md sm:h-24 sm:w-24"
                    />
                  )}
                  <h3 className="font-bold text-base text-fg leading-snug">{item.title}</h3>
                  <p className="text-sm text-fg-muted leading-relaxed">{item.description}</p>
                </Card>
              </CoverflowItem>
            ))}
          </CarouselContent>
          <div className="mt-4 flex items-center justify-between gap-3">
            <CarouselPrevious />
            <div className="flex items-center gap-2">
              <CarouselDots />
              <CarouselPlayToggle />
            </div>
            <CarouselNext />
          </div>
        </CoverflowCarousel>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {items.map((item, i) => (
            <Card key={i} className="p-5 sm:p-5 flex flex-col items-center text-center gap-3 hover:border-ceis-primary/40">
              {item.image && (
                <img src={mediaUrl(item.image)} alt={`Emblema de la ${item.title}`} className="w-24 h-24 rounded-full object-cover shadow-md" loading="lazy" />
              )}
              <h3 className="font-bold text-base text-fg leading-snug">{item.title}</h3>
              <p className="text-sm text-fg-muted leading-relaxed">{item.description}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
};

/** Historia del CEIS: el texto y, debajo, sus momentos en una línea de tiempo. Sin nada de eso, no aparece. */
export const HistorySection: React.FC<SectionProps> = ({ section }) =>
  !section.body && section.items.length === 0 ? null : (
    <section className="space-y-8">
      <Heading title={section.title} subtitle={section.subtitle} centered />
      {section.body && <p className="mx-auto max-w-3xl text-base leading-relaxed text-fg-muted whitespace-pre-line break-words">{section.body}</p>}
      {section.items.length > 0 && (
        <ol className="relative mx-auto max-w-3xl space-y-10 border-l border-border-strong pl-6 sm:pl-8">
          {section.items.map((moment, i) => (
            <li key={i} className="relative">
              <span aria-hidden className="absolute top-1.5 -left-[30px] h-3 w-3 rounded-full border-2 border-ceis-primary bg-surface sm:-left-[38px]" />
              {moment.badge && <p className="text-xs font-semibold uppercase tracking-wide text-ceis-primary tabular-nums">{moment.badge}</p>}
              <h3 className="mt-1 text-lg font-bold text-fg">{moment.title}</h3>
              {moment.description && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-fg-muted whitespace-pre-line">{moment.description}</p>}
              {moment.image && (
                <img
                  src={mediaUrl(moment.image)}
                  alt={moment.title}
                  loading="lazy"
                  className="mt-4 aspect-video w-full max-w-xl rounded-xl border border-border object-cover"
                />
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );

interface CommitteesSectionProps extends SectionProps {
  members: BoardMember[];
  representatives: SemesterRepresentative[];
}

/** El líder se guarda por nombre; si está en la junta vigente se muestra con su foto y su cargo. */
const findLeader = (name: string, members: BoardMember[], representatives: SemesterRepresentative[]) => {
  const member = members.find((m) => m.name === name);
  if (member) return { photo: member.avatar, detail: member.role };
  const rep = representatives.find((r) => r.name === name);
  if (rep) return { photo: rep.photo, detail: `Representante de ${rep.semester}.° semestre` };
  return null;
};

export const CommitteesSection: React.FC<CommitteesSectionProps> = ({ section, members, representatives }) => (
  <section className="space-y-6">
    <Heading title={section.title} subtitle={section.subtitle} centered />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {section.items.map((committee, i) => {
        const leader = committee.badge ? findLeader(committee.badge, members, representatives) : null;
        return (
          <Card key={i} className="p-6 flex flex-col gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-fg">{committee.title}</h3>
              <p className="text-sm text-fg-muted leading-relaxed">{committee.description}</p>
            </div>
            {committee.points.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-border">
                <h4 className="text-xs font-semibold text-fg">Responsabilidades clave</h4>
                <ul className="space-y-1.5 text-sm text-fg-muted">
                  {committee.points.map((point, j) => (
                    <li key={j} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-ceis-primary shrink-0 mt-0.5" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {committee.badge && (
              <div className="mt-auto flex items-center gap-3 pt-3 border-t border-border">
                <Avatar name={committee.badge} src={leader?.photo} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">Líder</p>
                  <p className="truncate text-sm font-semibold text-fg">{committee.badge}</p>
                  {leader?.detail && <p className="truncate text-sm text-fg-muted">{leader.detail}</p>}
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  </section>
);

/** Archivos publicados desde Gestión documental. Sin ninguno, la sección no aparece. */
export const DocumentsSection: React.FC<SectionProps & { documents: PublicDocument[] }> = ({ section, documents }) =>
  documents.length === 0 ? null : (
    <section className="space-y-6">
      <Heading title={section.title} subtitle={section.subtitle} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {documents.map((doc) => (
          <Card key={doc.id} className="p-6 flex flex-col justify-between hover:border-ceis-primary/40">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{doc.category}</Badge>
                <span className="text-xs text-fg-muted tabular-nums">{formatBytes(doc.size)}</span>
              </div>
              <h3 className="font-bold text-sm text-fg leading-snug break-words">{doc.name}</h3>
              {doc.description && <p className="text-sm text-fg-muted leading-relaxed">{doc.description}</p>}
            </div>
            <a
              href={mediaUrl(doc.url)}
              download={doc.name}
              aria-label={`Descargar ${doc.name}`}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-fg transition-colors hover:border-ceis-primary/40 hover:text-ceis-primary"
            >
              <Download className="w-3.5 h-3.5" aria-hidden /> Descargar documento
            </a>
          </Card>
        ))}
      </div>
    </section>
  );

/** Ubicación y contacto; `children` es el formulario. Se despliega desde la invitación a contactar. */
export const ContactSection: React.FC<SectionProps & { children: React.ReactNode }> = ({ section, children }) => (
  <section className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 border border-slate-800 shadow-2xl">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold">{section.title}</h2>
          {section.subtitle && <p className="text-sm text-slate-300 leading-relaxed">{section.subtitle}</p>}
        </div>
        <ul className="space-y-3 text-sm text-slate-300">
          {section.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <ContentIcon name={item.icon || 'pin'} className="w-5 h-5 text-ceis-secondary shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">{item.title}</strong>
                {item.description}
              </div>
            </li>
          ))}
        </ul>
      </div>
      {children}
    </div>
  </section>
);
