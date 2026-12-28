import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ContentGrid } from '@/components/ui/ContentGrid';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import { BRAND } from '@/config/brand';
import { mediaUrl } from '@/helpers/media';
import { buildPath, ROUTES } from '@/routes/routes';
import { SEEDBED_STATUS_LABEL, type Seedbed } from '@/types/seedbeds.types';
import { STATUS_VARIANT } from '../helpers/seedbeds';

// El color sigue a la línea de investigación, no a la posición en la grilla
const ACCENTS = [BRAND.primary, BRAND.accent, BRAND.secondary, BRAND.dark, BRAND.amber];
const accentOf = (seedbed: Seedbed) =>
  ACCENTS[[...seedbed.researchLine].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % ACCENTS.length];

const SeedbedBody: React.FC<{ seedbed: Seedbed }> = ({ seedbed }) => (
  <>
    <h2 className="text-base font-semibold leading-snug text-fg">
      <Link
        to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })}
        className="after:absolute after:inset-x-0 after:-top-80 after:bottom-0 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ceis-primary"
      >
        {seedbed.name}
      </Link>
    </h2>
    <p className="mt-1 text-sm text-fg-muted">
      <span className="font-semibold text-ceis-dark dark:text-ceis-secondary">{seedbed.acronym}</span>
      {seedbed.researchLine && ` · ${seedbed.researchLine}`}
    </p>
    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-fg-muted">{seedbed.description}</p>
    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
      <ul className="min-w-0 space-y-1.5 text-sm text-fg-muted">
        <li className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 shrink-0" />
          {seedbed.members.length === 1 ? '1 integrante' : `${seedbed.members.length} integrantes`}
          {seedbed.capacity !== null && ` · ${seedbed.capacity} cupos`}
        </li>
        {seedbed.meetingSchedule && (
          <li className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{seedbed.meetingSchedule}</span>
          </li>
        )}
        {seedbed.meetingPlace && (
          <li className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{seedbed.meetingPlace}</span>
          </li>
        )}
      </ul>
      <ReactionHeart type="seedbeds" id={seedbed.id} title={seedbed.name} />
    </div>
  </>
);

/** Vitrina pública de semilleros: el logo (o la sigla) hace de portada. */
export const SeedbedsGrid: React.FC<{ seedbeds: Seedbed[] }> = ({ seedbeds }) => {
  useReactionsFor(
    'seedbeds',
    seedbeds.map((seedbed) => seedbed.id)
  );
  return (
    <ContentGrid
      aspectRatio="2 / 1"
      items={seedbeds.map((seedbed) => ({
        key: seedbed.id,
        image: mediaUrl(seedbed.logoUrl),
        fit: 'contain',
        placeholder: <span className="px-4 text-3xl font-bold tracking-tight">{seedbed.acronym}</span>,
        accent: accentOf(seedbed),
        overlay: (
          <Badge variant={STATUS_VARIANT[seedbed.status]} className="absolute right-2.5 top-2.5">
            {SEEDBED_STATUS_LABEL[seedbed.status]}
          </Badge>
        ),
        content: <SeedbedBody seedbed={seedbed} />,
      }))}
    />
  );
};

export default SeedbedsGrid;
