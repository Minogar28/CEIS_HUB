import { ExternalLink, Mail } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { BoardMember } from '@/types/ceis.types';

const socialLink =
  'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-3 hover:text-ceis-primary';

/** Tarjeta pública de un integrante de la Mesa Directiva, con foto de perfil. */
export const BoardMemberCard: React.FC<{ member: BoardMember }> = ({ member }) => (
  <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 transition-[box-shadow,border-color] duration-200 hover:border-ceis-primary/35 hover:shadow-[0_16px_36px_-18px_rgb(15_76_129/0.3)]">
    <div className="flex items-center gap-4">
      <Avatar name={member.name} src={member.avatar} size="lg" />
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-snug text-fg">{member.name}</h3>
        <p className="text-sm font-medium text-ceis-primary dark:text-ceis-secondary">{member.role}</p>
        <p className="mt-0.5 text-xs text-fg-muted">Semestre {member.semester}</p>
      </div>
      {member.isExecutive && (
        <Badge variant="primary" className="ml-auto self-start">
          Ejecutivo
        </Badge>
      )}
    </div>

    <p className="mt-4 flex-1 text-sm leading-relaxed text-fg-muted">{member.bio}</p>

    <div className="mt-5 flex flex-wrap items-center gap-1 border-t border-border pt-4">
      <a href={`mailto:${member.email}`} className={socialLink} title={member.email}>
        <Mail className="h-3.5 w-3.5" /> Correo
      </a>
      {member.githubUrl && (
        <a href={member.githubUrl} target="_blank" rel="noreferrer" className={socialLink}>
          <ExternalLink className="h-3.5 w-3.5" /> GitHub
        </a>
      )}
      {member.linkedinUrl && (
        <a href={member.linkedinUrl} target="_blank" rel="noreferrer" className={socialLink}>
          <ExternalLink className="h-3.5 w-3.5" /> LinkedIn
        </a>
      )}
    </div>
  </article>
);
