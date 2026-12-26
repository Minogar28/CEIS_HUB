import { useRestorableState } from '@/hooks/useRestorableState';
import { useMemo } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import { groupByDay, instantToDay, moveAnchor, toDay, visibleDays, type CalendarItem, type CalendarSpan } from '@/helpers/calendar';
import { PUBLIC_PAGE_SIZE } from '@/helpers/publicContent';
import { filterNews } from '@/pages/news/helpers/news';
import { listEvents } from '@/services/event.service';
import { listNews } from '@/services/news.service';
import type { AcademicEvent, EventType } from '@/types/events.types';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

export type CalendarKind = CalendarItem['kind'];

export interface CalendarFilters {
  kinds: CalendarKind[];
  eventType?: EventType;
  newsCategory?: NewsCategory;
  search?: string;
}

const SPANS: readonly CalendarSpan[] = ['month', 'week'];

/** Trae solo el periodo visible y lo reparte por día. */
export function useContentCalendar({ kinds, eventType = 'Todos', newsCategory = 'Todas', search = '' }: CalendarFilters) {
  const today = toDay(new Date());
  const [anchor, setAnchor] = useRestorableState('ceis_calendar_anchor', today);
  const [span, setSpan] = useStoredChoice('ceis_calendar_span', SPANS, 'month');
  const days = useMemo(() => visibleDays(anchor, span), [anchor, span]);
  const range = { from: days[0], to: days[days.length - 1], limit: PUBLIC_PAGE_SIZE };
  const withEvents = kinds.includes('event');
  const withNews = kinds.includes('news');

  const resource = useAsyncResource(
    () =>
      Promise.all([
        withEvents ? listEvents({ ...range, sortBy: 'startDate', sortDir: 'asc' }).then((r) => r.data) : Promise.resolve<AcademicEvent[]>([]),
        withNews ? listNews(range).then((r) => r.data) : Promise.resolve<NewsArticle[]>([]),
      ]),
    [range.from, range.to, withEvents, withNews]
  );

  const { events, news, byDay } = useMemo(() => {
    const visibleEvents = (resource.data?.[0] ?? []).filter((e) => eventType === 'Todos' || e.type === eventType);
    const visibleNews = filterNews(resource.data?.[1] ?? [], newsCategory, search);
    const items: CalendarItem[] = [
      ...visibleEvents.map((e) => ({ id: e.id, kind: 'event' as const, title: e.title, start: e.startDate, end: e.endDate || e.startDate, detail: e.time })),
      ...visibleNews.map((n) => {
        const day = instantToDay(n.publishedAt);
        return { id: n.id, kind: 'news' as const, title: n.title, start: day, end: day };
      }),
    ];
    return { events: visibleEvents, news: visibleNews, byDay: groupByDay(items, days) };
  }, [resource.data, eventType, newsCategory, search, days]);

  return {
    ...resource,
    today,
    anchor,
    setAnchor,
    span,
    setSpan,
    days,
    byDay,
    move: (delta: number) => setAnchor(moveAnchor(anchor, span, delta)),
    findEvent: (id: string) => events.find((e) => e.id === id) ?? null,
    findNews: (id: string) => news.find((n) => n.id === id) ?? null,
  };
}
