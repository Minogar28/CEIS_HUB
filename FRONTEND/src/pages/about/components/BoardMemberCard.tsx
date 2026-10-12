import { ExternalLink, Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { BoardMember } from '@/types/ceis.types';

/** Tarjeta pública de un integrante de la Mesa Directiva. */
export const BoardMemberCard: React.FC<{ member: BoardMember }> = ({ member }) => (
  <Card className="p-6 flex flex-col justify-between hover:border-ceis-primary/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
    <div className="space-y-3">
      {/* Header Card */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-bold text-ceis-primary uppercase tracking-wider block">
            {member.role}
          </span>
          <h3 className="font-bold text-base text-fg mt-0.5">{member.name}</h3>
        </div>
        <span className="text-[10px] font-bold text-fg-muted bg-surface-3 px-2 py-1 rounded-md">
          Semestre {member.semester}
        </span>
      </div>

      <p className="text-xs text-fg-muted leading-relaxed">{member.bio}</p>
    </div>

    {/* Footer Card con contacto */}
    <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
      <a
        href={`mailto:${member.email}`}
        className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-ceis-primary font-medium"
      >
        <Mail className="w-3.5 h-3.5" />
        <span className="truncate max-w-[150px]">{member.email}</span>
      </a>

      <div className="flex items-center gap-2">
        {member.githubUrl && (
          <a
            href={member.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="text-fg-subtle hover:text-fg p-1 flex items-center gap-1 text-xs"
            title="GitHub"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="text-fg-subtle hover:text-blue-600 dark:hover:text-blue-300 p-1 flex items-center gap-1 text-xs"
            title="LinkedIn"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  </Card>
);
