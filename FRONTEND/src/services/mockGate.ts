/**
 * Interruptor de la capa mock.
 *
 * Mientras el backend no exista, VITE_USE_MOCKS=true hace que los services
 * resuelvan contra src/mocks/ (persistido en localStorage) en vez de la red.
 *
 * CUANDO EL BACKEND ESTÉ LISTO:
 *   1. Poner VITE_USE_MOCKS=false (o borrar la variable) en el .env.
 *   2. Borrar la carpeta src/mocks/, este archivo y las importaciones de `withMock`
 *      en src/services/*.ts. Las llamadas HTTP quedan intactas.
 *
 * No hay fallback silencioso a mocks ante un error de red: si el backend está
 * caído con los mocks apagados, la app debe mostrar el error, no datos falsos.
 */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export function withMock<T>(real: () => Promise<T>, mock: () => Promise<T>): Promise<T> {
  return USE_MOCKS ? mock() : real();
}
