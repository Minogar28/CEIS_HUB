/** Tope del eje que deja `ticks` marcas en números enteros y redondos. */
export function niceMax(value: number, ticks: number): number {
  const rough = Math.max(1, value / ticks);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].find((s) => s * magnitude >= rough)! * magnitude;
  return step * ticks;
}
