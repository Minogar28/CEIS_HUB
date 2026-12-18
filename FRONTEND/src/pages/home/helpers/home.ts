import type { SiteSection } from '@/types/site.types';

const HALF_WIDTH = ['events', 'news'];

/** Eventos y noticias comparten fila solo cuando quedan seguidos. */
export function pairNeighbours(sections: SiteSection[]): SiteSection[][] {
  const groups: SiteSection[][] = [];
  for (const section of sections) {
    const last = groups.at(-1);
    if (last?.length === 1 && HALF_WIDTH.includes(last[0].key) && HALF_WIDTH.includes(section.key)) last.push(section);
    else groups.push([section]);
  }
  return groups;
}
