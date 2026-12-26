/**
 * Pila de capas abiertas (diálogos, menús, paneles). Solo la de arriba responde a Escape y
 * retiene el foco: un filtro abierto dentro de un modal se cierra sin llevarse el modal.
 */
export function createLayerStack<T>() {
  const layers: T[] = [];
  return {
    /** Añade una capa y devuelve cómo quitarla (se puede llamar más de una vez). */
    push(layer: T): () => void {
      layers.push(layer);
      return () => {
        const index = layers.lastIndexOf(layer);
        if (index >= 0) layers.splice(index, 1);
      };
    },
    top: (): T | undefined => layers.at(-1),
    size: (): number => layers.length,
  };
}
