import { Link } from 'react-router-dom';
import { ArrowRight, Clock, FlaskConical, MapPin, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { buildPath, ROUTES } from '@/routes/routes';
import { SEEDBED_STATUS_LABEL, type Seedbed } from '@/types/seedbeds.types';
import { STATUS_VARIANT } from '../helpers/seedbeds';

/** Tarjeta de un semillero en la vitrina pública. */
export const SeedbedCard: React.FC<{ seedbed: Seedbed }> = ({ seedbed }) => (
  <Link to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })} className="group">
    <Card className="p-6 h-full flex flex-col hover:border-ceis-primary/40 hover:-translate-y-0.5 transition-all">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-ceis-primary to-ceis-accent flex items-center justify-center text-white shadow-md shrink-0 overflow-hidden">
          {seedbed.logoUrl ? (
            <img src={seedbed.logoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <FlaskConical className="w-6 h-6" />
          )}
        </div>
        <Badge variant={STATUS_VARIANT[seedbed.status]}>
          {SEEDBED_STATUS_LABEL[seedbed.status]}
        </Badge>
      </div>

      <Badge variant="primary" className="self-start mb-2.5">
        {seedbed.researchLine}
      </Badge>

      <h2 className="text-base font-bold text-fg leading-snug group-hover:text-ceis-primary transition-colors">
        {seedbed.acronym}
      </h2>
      <p className="text-xs text-fg-muted mt-0.5 line-clamp-1">{seedbed.name}</p>

      <p className="text-sm text-fg-muted mt-3 line-clamp-3 flex-1">{seedbed.description}</p>

      <div className="mt-4 pt-4 border-t border-border space-y-1.5 text-xs text-fg-muted">
        <p className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 shrink-0" />
          {seedbed.members.length} integrante(s)
          {seedbed.capacity !== null && ` · ${seedbed.capacity} cupos`}
        </p>
        <p className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{seedbed.meetingSchedule}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{seedbed.meetingPlace}</span>
        </p>
      </div>

      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-ceis-primary">
        Ver detalle y postularme
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
      </span>
    </Card>
  </Link>
);
