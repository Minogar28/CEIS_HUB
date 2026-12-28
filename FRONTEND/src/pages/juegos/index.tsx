import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { JUEGOS } from './juegos.config';

export const Juegos: React.FC = () => (
  <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
    <PublicPageHeader title="Juegos" description="Una pausa entre clase y clase, hecha por estudiantes de Ingeniería de Sistemas." />
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {JUEGOS.map(({ id, nombre, descripcion, ruta, icono: Icon, portada }) => (
        <li key={id}>
          <Card className="relative h-full overflow-hidden p-0 hover:border-ceis-primary/40 sm:p-0">
            {portada && (
              <div aria-hidden className="flex h-44 items-center justify-center bg-cover bg-center [image-rendering:pixelated]" style={{ backgroundImage: `url(${portada.fondo})` }}>
                <img src={portada.personaje} alt="" width={108} height={108} />
              </div>
            )}
            <div className="flex items-start gap-3 p-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ceis-primary dark:text-ceis-secondary" aria-hidden />
              <div className="space-y-1">
                <h2 className="font-semibold text-fg">
                  <Link to={ruta} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ceis-primary">
                    {nombre}
                  </Link>
                </h2>
                <p className="text-sm leading-relaxed text-fg-muted">{descripcion}</p>
              </div>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  </div>
);

export default Juegos;
