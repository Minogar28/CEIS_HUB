import React from 'react';
import { ArrowUpRight, BookOpen, Lightbulb, Link2, Play, Wrench, type LucideIcon } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/dusk/Accordion';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { STUDY_RESOURCE_TYPE_LABELS, type GuideSubject, type SemesterTip, type StudyResource, type StudyResourceType } from '@/types/studyGuide.types';

const TYPE_ICONS: Record<StudyResourceType, LucideIcon> = {
  video: Play,
  lectura: BookOpen,
  tip: Lightbulb,
  herramienta: Wrench,
  otro: Link2,
};

const TYPE_VARIANTS: Record<StudyResourceType, 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'> = {
  video: 'danger',
  lectura: 'primary',
  tip: 'warning',
  herramienta: 'info',
  otro: 'secondary',
};

const TypeBadge: React.FC<{ type: StudyResourceType }> = ({ type }) => (
  <Badge variant={TYPE_VARIANTS[type]}>{STUDY_RESOURCE_TYPE_LABELS[type]}</Badge>
);

const ResourceLink: React.FC<{ resource: StudyResource | SemesterTip; className?: string }> = ({ resource, className }) => {
  const Icon = TYPE_ICONS[resource.type];
  const body = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ceis-primary/10 text-ceis-primary">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 font-semibold text-fg">
          <span className="truncate">{resource.title}</span>
          {resource.url && <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-fg-subtle" aria-hidden />}
        </span>
        {resource.description && <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted">{resource.description}</span>}
      </span>
      <TypeBadge type={resource.type} />
    </>
  );
  const cls = `flex items-start gap-3 rounded-xl border border-border bg-surface-2/60 p-3 transition-colors ${className ?? ''}`;
  return resource.url ? (
    <a href={resource.url} target="_blank" rel="noreferrer" className={`${cls} hover:border-ceis-primary/40`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
};

/** Tips y recursos generales del semestre (sin asignatura concreta). */
export const SemesterTips: React.FC<{ tips: SemesterTip[]; semester: number }> = ({ tips, semester }) =>
  tips.length === 0 ? null : (
    <section aria-label={`Tips del semestre ${semester}`} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-fg">Tips del semestre {semester}</h2>
        <p className="text-sm text-fg-muted">Consejos y material general para sacar el mayor provecho del semestre.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {tips.map((tip) => (
          <ResourceLink key={tip.id} resource={tip} />
        ))}
      </div>
    </section>
  );

/** Recursos de apoyo agrupados por asignatura del semestre. */
export const SubjectResources: React.FC<{
  subjects: GuideSubject[];
  semester: number;
  /** Asignaturas que deja ver la búsqueda (null = todas). */
  visibleCodes: Set<string> | null;
}> = ({ subjects, semester, visibleCodes }) => {
  const withResources = subjects.filter((s) => s.resources.length > 0 && (!visibleCodes || visibleCodes.has(s.code)));
  return (
    <section aria-label={`Recursos del semestre ${semester}`} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-fg">Recursos por asignatura</h2>
        <p className="text-sm text-fg-muted">Videos, lecturas y herramientas recomendadas para cada materia del semestre {semester}.</p>
      </div>
      {withResources.length === 0 && visibleCodes ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Sin recursos que coincidan"
          description="Prueba con otro nombre o código de asignatura."
        />
      ) : withResources.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Aún no hay recursos para este semestre"
          description="La administración irá publicando videos, lecturas y tips por asignatura."
        />
      ) : (
        // Con búsqueda se abren todas las que coinciden; sin ella, solo la primera. La clave
        // vuelve a montar el acordeón cuando cambia la búsqueda para aplicar esa apertura.
        <Accordion
          key={visibleCodes ? [...visibleCodes].join(',') : 'all'}
          type="multiple"
          defaultValue={visibleCodes ? withResources.map((s) => s.code) : withResources.slice(0, 1).map((s) => s.code)}
          className="rounded-2xl border border-border bg-surface-2/40 p-2"
        >
          {withResources.map((subject) => (
            <AccordionItem key={subject.id} value={subject.code}>
              <AccordionTrigger>
                <span className="flex items-center gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-snug text-fg">{subject.name}</span>
                    <span className="mt-0.5 block text-xs text-fg-muted tabular-nums">
                      {subject.code} · {subject.credits} créditos
                    </span>
                  </span>
                  <Badge variant="secondary" className="shrink-0">
                    {subject.resources.length} {subject.resources.length === 1 ? 'recurso' : 'recursos'}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2">
                  {subject.resources.map((resource) => (
                    <li key={resource.id}>
                      <ResourceLink resource={resource} />
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </section>
  );
};

export default SubjectResources;
