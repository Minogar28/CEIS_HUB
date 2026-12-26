/** Elemento que recibe el foco con Tab (o Mayús+Tab) sin salir de `count` controles. */
export function nextTrapIndex(count: number, current: number, backwards: boolean): number {
  if (count === 0) return -1;
  if (current < 0) return backwards ? count - 1 : 0;
  return (current + (backwards ? -1 : 1) + count) % count;
}
