import React from 'react';

/** Un gato del grupo reutilizable: el bucle lo mueve (fuera) y le cambia dibujo y fase (dentro). */
export const Cat = React.forwardRef<HTMLDivElement>((_, ref) => (
  <div hidden className="absolute left-0 top-0 z-20 will-change-transform">
    <div ref={ref} data-fase="libre" className="juego-gato" />
  </div>
));

Cat.displayName = 'Cat';
