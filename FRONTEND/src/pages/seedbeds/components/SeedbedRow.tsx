import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ContentRow } from '@/components/ui/ContentRow';
import { buildPath, ROUTES } from '@/routes/routes';
import { SEEDBED_STATUS_LABEL, type Seedbed } from '@/types/seedbeds.types';
import { STATUS_VARIANT } from '../helpers/seedbeds';

export const SeedbedRow: React.FC<{ seedbed: Seedbed }> = ({ seedbed }) => (
  <ContentRow
    title={`${seedbed.acronym} — ${seedbed.name}`}
    description={seedbed.description}
    imageUrl={seedbed.logoUrl}
    icon={FlaskConical}
    badges={
      <>
        {seedbed.researchLine && <Badge variant="primary">{seedbed.researchLine}</Badge>}
        <Badge variant={STATUS_VARIANT[seedbed.status]}>{SEEDBED_STATUS_LABEL[seedbed.status]}</Badge>
      </>
    }
    meta={[`${seedbed.members.length} integrante(s)`, seedbed.meetingSchedule, seedbed.meetingPlace].filter(Boolean).join(' · ')}
    renderTitle={(title) => (
      <Link to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })} className="hover:text-ceis-primary">
        {title}
      </Link>
    )}
  />
);
