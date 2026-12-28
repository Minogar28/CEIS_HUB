import { Cat, type LucideIcon } from 'lucide-react';
import { ROUTES } from '@/routes/routes';

export interface Juego {
  id: string;
  nombre: string;
  descripcion: string;
  ruta: string;
  icono: LucideIcon;
  /** Fondo de la tarjeta y personaje que va encima (rutas de public/). */
  portada?: { fondo: string; personaje: string };
}

/** Juegos que lista /juegos. Uno nuevo: su carpeta en pages/juegos, su ruta en routes/ y una fila aquí. */
export const JUEGOS: Juego[] = [
  {
    id: 'atrapa-al-gato',
    nombre: 'Atrapa al gato',
    descripcion: 'Llueven gatos en la Torre del Reloj: recíbelos en la canasta y no te dejes engañar por el que trae la bomba.',
    ruta: ROUTES.catGame,
    icono: Cat,
    portada: { fondo: '/juego-fondo.png', personaje: '/gato-caida.png' },
  },
];
