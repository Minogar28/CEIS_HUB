import { ExternalLink, Mail } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/helpers/utils';
import type { BoardMember } from '@/types/ceis.types';

const socialLink =
  'relative z-10 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-3 hover:text-ceis-primary';

interface BoardMemberCardProps {
  member: BoardMember;
  /** Su carné es el que cuelga de la cinta. */
  selected: boolean;
  onSelect: () => void;
}

/** Ficha pública de un integrante de la Junta Directiva; al elegirla se muestra su carné. */
export const BoardMemberCard: React.FC<BoardMemberCardProps> = ({ member, selected, onSelect }) => (
  <article
    className={cn(
      'relative flex h-full flex-col rounded-2xl border bg-surface p-5 transition-colors duration-200',
      selected ? 'border-ceis-primary' : 'border-border hover:border-ceis-primary/40'
    )}
  >
    <div className="flex items-center gap-4">
      <Avatar name={member.name} src={member.avatar} size="lg" />
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-snug text-fg">
          <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ceis-primary"
          >
            {member.name}
          </button>
        </h3>
        <p className="text-sm font-medium text-ceis-primary dark:text-ceis-secondary">{member.role}</p>
        <p className="mt-0.5 text-sm text-fg-muted">Semestre {member.semester}</p>
      </div>
    </div>

    {member.bio && <p className="mt-4 flex-1 text-sm leading-relaxed text-fg-muted">{member.bio}</p>}

    <div className="-ml-2 mt-3 flex flex-wrap items-center gap-1">
      <a href={`mailto:${member.email}`} className={socialLink} title={member.email}>
        <Mail className="h-3.5 w-3.5" /> Correo
      </a>
      {member.githubUrl && (
        <a href={member.githubUrl} target="_blank" rel="noopener noreferrer" className={socialLink}>
          <ExternalLink className="h-3.5 w-3.5" /> GitHub
        </a>
      )}
      {member.linkedinUrl && (
        <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" className={socialLink}>
          <ExternalLink className="h-3.5 w-3.5" /> LinkedIn
        </a>
      )}
    </div>
  </article>
);
