import { useMemo } from 'react';
import { DEFAULT_AREA_COLOR } from '@/data/curriculum';
import { useCatalog } from '@/hooks/useCatalogs';
import type { Subject } from '@/types/curriculum.types';

export interface AreaInfo {
  key: string;
  name: string;
  color: string;
}

/**
 * Áreas del catálogo con su color. `used` son solo las que aparecen en `subjects`, en el orden
 * del catálogo (para leyendas y filtros); un área que ya no esté en el catálogo usa el nombre
 * que trae la asignatura y el color neutro.
 */
export function useAreas(subjects: Subject[] = []) {
  const catalog = useCatalog('curriculum_areas');
  return useMemo(() => {
    const byKey = new Map<string, AreaInfo>(
      catalog.map((a) => [a.key, { key: a.key, name: a.name, color: a.color || DEFAULT_AREA_COLOR }])
    );
    subjects.forEach((s) => {
      if (!byKey.has(s.area)) byKey.set(s.area, { key: s.area, name: s.areaLabel || s.area, color: DEFAULT_AREA_COLOR });
    });
    const present = new Set(subjects.map((s) => s.area));
    const used = [...byKey.values()].filter((a) => present.has(a.key));
    return { byKey, used };
  }, [catalog, subjects]);
}
