import { formatDate } from '@/helpers/utils';
import type { BoardPeriod } from '@/types/ceis.types';

export const periodDates = (period: BoardPeriod): string =>
  `${formatDate(period.startDate)} – ${period.endDate ? formatDate(period.endDate) : 'sin fecha de cierre'}`;
